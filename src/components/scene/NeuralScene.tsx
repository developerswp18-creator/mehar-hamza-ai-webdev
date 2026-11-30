'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { BEAM, buildLatticeLines, buildParticleGeometry } from './geometry';
import { sceneState } from './sceneState';
import { beamFragment, beamVertex, particleFragment, particleVertex } from './shaders';

const CYAN = new THREE.Color('#22e5ff');
const VIOLET = new THREE.Color('#8b5cf6');

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

function World({ count }: { count: number }) {
  const world = useRef<THREE.Group>(null);
  const hero = useRef<THREE.Group>(null);
  const heroInit = useRef(false);
  const core = useRef<THREE.Group>(null);
  const beamOuter = useRef<THREE.Mesh>(null);
  const { gl } = useThree();

  const particleGeo = useMemo(() => buildParticleGeometry(count), [count]);
  const latticeGeo = useMemo(() => buildLatticeLines(), []);

  const particleMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uPixelRatio: { value: 1 },
          uSize: { value: 6 },
          uColorA: { value: CYAN },
          uColorB: { value: VIOLET },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const latticeMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: CYAN,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const coreWireMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: CYAN, wireframe: true, transparent: true, opacity: 0.35, depthWrite: false }),
    [],
  );
  const coreGlowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: VIOLET,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const beamMats = useMemo(() => {
    const make = (color: THREE.Color) =>
      new THREE.ShaderMaterial({
        vertexShader: beamVertex,
        fragmentShader: beamFragment,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: color } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
    return { inner: make(new THREE.Color('#e0fbff')), outer: make(CYAN) };
  }, []);

  useEffect(() => {
    particleMat.uniforms.uPixelRatio.value = gl.getPixelRatio();
  }, [gl, particleMat]);

  useEffect(
    () => () => {
      particleGeo.dispose();
      latticeGeo.dispose();
      particleMat.dispose();
      latticeMat.dispose();
      coreWireMat.dispose();
      coreGlowMat.dispose();
      beamMats.inner.dispose();
      beamMats.outer.dispose();
    },
    [particleGeo, latticeGeo, particleMat, latticeMat, coreWireMat, coreGlowMat, beamMats],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = sceneState.progress;
    const s1 = smooth(p);
    const s3 = smooth(p - 2);

    particleMat.uniforms.uTime.value = t;
    particleMat.uniforms.uProgress.value = p;

    // Grid lines: fade in for chapter 2, hold through chapter 3, fade out for the beam.
    latticeMat.opacity = 0.16 * s1 * (1 - s3);

    // Neural core shrinks away as the sphere dissolves into the grid.
    if (core.current) {
      const k = Math.max(0.0001, 1 - s1);
      core.current.scale.setScalar(k);
      core.current.rotation.y += delta * 0.25;
      core.current.rotation.x += delta * 0.1;
      core.current.visible = k > 0.01;
    }

    beamMats.inner.uniforms.uTime.value = t;
    beamMats.outer.uniforms.uTime.value = t;
    beamMats.inner.uniforms.uOpacity.value = s3;
    beamMats.outer.uniforms.uOpacity.value = s3 * 0.45;
    if (beamOuter.current) beamOuter.current.scale.x = beamOuter.current.scale.z = 1 + 0.15 * Math.sin(t * 4);

    // World rotation settles to face the camera as the beam forms.
    if (world.current) {
      const targetY = (t * 0.06 + p * 0.55) * (1 - s3);
      const targetX = (0.18 * Math.sin(p * 1.4)) * (1 - s3) + sceneState.pointerY * 0.08;
      world.current.rotation.y = THREE.MathUtils.damp(world.current.rotation.y, targetY + sceneState.pointerX * 0.15, 3, delta);
      world.current.rotation.x = THREE.MathUtils.damp(world.current.rotation.x, targetX, 3, delta);
    }

    // Chapter 1: centre the sphere in the open gap between the text and the
    // profile card, scaled to fit it; blend back to centre as the sphere morphs
    // into the grid (same s1 curve, so it rides the scroll scrub).
    if (hero.current) {
      let heroX = 0;
      let heroScale = 1;
      const cardFrac = sceneState.heroCardLeft;
      if (cardFrac > 0) {
        const vw = state.viewport.width;
        const cardLeft = (cardFrac - 0.5) * vw; // world x at z = 0
        const R = 2.1; // apparent sphere radius incl. breathing + perspective
        const margin = 0.25; // clearance for pointer parallax and the card's glow
        const textFrac = sceneState.heroTextRight;
        const gapL = (textFrac > 0 ? (textFrac - 0.5) * vw : -0.5 * vw) + margin;
        const gapR = cardLeft - margin;
        const half = Math.max(0, (gapR - gapL) / 2);
        heroScale = Math.min(0.9, Math.max(0.5, half / R));
        // Dead-centre when it fits; if the gap is narrower than the smallest
        // sphere, keep the right edge clear of the card and let it overlap the
        // (see-through) text side instead.
        heroX = R * heroScale <= half ? (gapL + gapR) / 2 : gapR - R * heroScale;
      }
      const k = 1 - s1;
      const tx = heroX * k;
      const ts = 1 + (heroScale - 1) * k;
      const g = hero.current;
      if (!heroInit.current) {
        g.position.x = tx;
        g.scale.setScalar(ts);
        heroInit.current = true;
      } else {
        g.position.x = THREE.MathUtils.damp(g.position.x, tx, 5, delta);
        g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, ts, 5, delta));
      }
    }

    // Camera dolly per chapter + pointer parallax.
    const dolly = [6, 7.6, 6.6, 6][Math.min(3, Math.round(p))];
    const cam = state.camera;
    cam.position.z = THREE.MathUtils.damp(cam.position.z, dolly, 1.5, delta);
    cam.position.x = THREE.MathUtils.damp(cam.position.x, sceneState.pointerX * 0.4, 2, delta);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, sceneState.pointerY * 0.25, 2, delta);
    cam.lookAt(0, 0, 0);
  });

  return (
    <group ref={hero}>
      <group ref={world}>
        <points geometry={particleGeo} material={particleMat} frustumCulled={false} />
        <lineSegments geometry={latticeGeo} material={latticeMat} />

        <group ref={core}>
          <mesh material={coreWireMat}>
            <icosahedronGeometry args={[1.25, 2]} />
          </mesh>
          <mesh material={coreGlowMat}>
            <sphereGeometry args={[0.85, 32, 32]} />
          </mesh>
        </group>

        <group position={[BEAM.x, 0, 0]} rotation={[0, 0, BEAM.angle]}>
          <mesh material={beamMats.inner}>
            <cylinderGeometry args={[0.035, 0.035, BEAM.length, 16, 1, true]} />
          </mesh>
          <mesh ref={beamOuter} material={beamMats.outer}>
            <cylinderGeometry args={[0.22, 0.22, BEAM.length, 24, 1, true]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function NeuralScene() {
  const count = useMemo(() => {
    if (typeof window === 'undefined') return 6000;
    return window.matchMedia('(max-width: 768px)').matches ? 3200 : 7000;
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 50, near: 0.1, far: 100 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
    >
      <World count={count} />
    </Canvas>
  );
}
