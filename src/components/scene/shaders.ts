import { BEAM } from './geometry';

export const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uProgress;
uniform float uPixelRatio;
uniform float uSize;

attribute vec3 aGrid;
attribute vec3 aStream;
attribute vec3 aBeam;
attribute float aRand;

varying float vAlpha;
varying float vHue;

// Staggered 0..1 transition for chapter n, so particles don't move in lockstep.
float phase(float p, float n) {
  float local = clamp(p - n, 0.0, 1.0);
  float start = aRand * 0.35;
  return smoothstep(start, start + 0.65, local);
}

vec3 streamPos(vec3 s) {
  float t = fract(s.x + uTime * (0.04 + aRand * 0.05));
  float x = mix(-5.5, 5.5, t);
  float ang = s.y + x * 0.32 + uTime * 0.25;
  return vec3(x, sin(ang) * s.z * 0.8, cos(ang) * s.z * 0.55);
}

vec3 beamPos(vec3 b) {
  float t = fract(b.x + uTime * (0.12 + aRand * 0.18));
  vec3 p = vec3(b.y, mix(-${(BEAM.length / 2).toFixed(1)}, ${(BEAM.length / 2).toFixed(1)}, t), b.z);
  float c = cos(${BEAM.angle.toFixed(3)});
  float s = sin(${BEAM.angle.toFixed(3)});
  return vec3(p.x * c - p.y * s + ${BEAM.x.toFixed(2)}, p.x * s + p.y * c, p.z);
}

void main() {
  float p1 = phase(uProgress, 0.0);
  float p2 = phase(uProgress, 1.0);
  float p3 = phase(uProgress, 2.0);

  vec3 sphere = position * (1.0 + 0.035 * sin(uTime * 1.6 + aRand * 6.2831));
  vec3 grid = aGrid + 0.02 * vec3(sin(uTime + aRand * 10.0));

  vec3 pos = mix(sphere, grid, p1);
  pos = mix(pos, streamPos(aStream), p2);
  pos = mix(pos, beamPos(aBeam), p3);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float size = uSize * (0.5 + aRand) * mix(1.0, 0.75, p3);
  gl_PointSize = size * uPixelRatio * (8.0 / -mv.z);

  float twinkle = 0.65 + 0.35 * sin(uTime * 3.0 + aRand * 40.0);
  vAlpha = twinkle * mix(0.85, 1.0, p3);
  vHue = clamp(aRand * 0.6 + uProgress / 3.0 * 0.6, 0.0, 1.0);
}
`;

export const particleFragment = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;

varying float vAlpha;
varying float vHue;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float alpha = 1.0 - smoothstep(0.0, 0.5, d);
  alpha *= alpha;
  vec3 color = mix(uColorA, uColorB, vHue);
  gl_FragColor = vec4(color, alpha * vAlpha);
}
`;

export const beamVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const beamFragment = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  // Bright core across the cylinder, fading towards both ends, with travelling pulses.
  float edge = 1.0 - abs(vUv.x - 0.5) * 2.0;
  float ends = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
  float pulse = 0.6 + 0.4 * sin(vUv.y * 40.0 - uTime * 8.0);
  float a = pow(edge, 2.0) * ends * pulse * uOpacity;
  gl_FragColor = vec4(uColor, a);
}
`;
