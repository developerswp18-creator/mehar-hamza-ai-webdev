import * as THREE from 'three';

// Lattice used by both the particle "grid" state and the visible grid lines.
export const LATTICE = { nx: 9, ny: 5, nz: 5, spacing: 0.95 };

export const BEAM = { x: 1.7, angle: -0.32, length: 14 };

function latticeNode(i: number, j: number, k: number): [number, number, number] {
  const { nx, ny, nz, spacing } = LATTICE;
  return [(i - (nx - 1) / 2) * spacing, (j - (ny - 1) / 2) * spacing, (k - (nz - 1) / 2) * spacing];
}

function gaussian(): number {
  // Box–Muller
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Builds all four morph targets for `count` particles. */
export function buildParticleGeometry(count: number): THREE.BufferGeometry {
  const sphere = new Float32Array(count * 3);
  const grid = new Float32Array(count * 3);
  const stream = new Float32Array(count * 3);
  const beam = new Float32Array(count * 3);
  const rand = new Float32Array(count);
  const { nx, ny, nz, spacing } = LATTICE;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const lanes = 9;

  for (let n = 0; n < count; n++) {
    const i3 = n * 3;

    // 1. Fibonacci sphere with a thin noisy shell
    const y = 1 - (n / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * n;
    const radius = 1.9 + gaussian() * 0.05;
    sphere[i3] = Math.cos(theta) * r * radius;
    sphere[i3 + 1] = y * radius;
    sphere[i3 + 2] = Math.sin(theta) * r * radius;

    // 2. Particle sitting on a random lattice edge (or node)
    const gi = Math.floor(Math.random() * nx);
    const gj = Math.floor(Math.random() * ny);
    const gk = Math.floor(Math.random() * nz);
    const [bx, by, bz] = latticeNode(gi, gj, gk);
    const axis = Math.floor(Math.random() * 3);
    const t = Math.random() < 0.25 ? 0 : Math.random() * spacing;
    grid[i3] = bx + (axis === 0 && gi < nx - 1 ? t : 0);
    grid[i3 + 1] = by + (axis === 1 && gj < ny - 1 ? t : 0);
    grid[i3 + 2] = bz + (axis === 2 && gk < nz - 1 ? t : 0);

    // 3. Stream seeds: phase, lane angle, lane radius (animated in the shader)
    const lane = Math.floor(Math.random() * lanes);
    stream[i3] = Math.random();
    stream[i3 + 1] = (lane / lanes) * Math.PI * 2 + gaussian() * 0.06;
    stream[i3 + 2] = 0.45 + (lane % 3) * 0.7 + gaussian() * 0.05;

    // 4. Beam seeds: phase along the beam, tight radial offset (few outliers glow)
    const spread = Math.random() < 0.9 ? 0.05 : 0.35;
    beam[i3] = Math.random();
    beam[i3 + 1] = gaussian() * spread;
    beam[i3 + 2] = gaussian() * spread;

    rand[n] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(sphere, 3));
  geo.setAttribute('aGrid', new THREE.BufferAttribute(grid, 3));
  geo.setAttribute('aStream', new THREE.BufferAttribute(stream, 3));
  geo.setAttribute('aBeam', new THREE.BufferAttribute(beam, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
  // Positions move in the shader, so the CPU bounding sphere is meaningless.
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);
  return geo;
}

/** Line segments for every lattice edge. */
export function buildLatticeLines(): THREE.BufferGeometry {
  const { nx, ny, nz } = LATTICE;
  const pts: number[] = [];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++)
      for (let k = 0; k < nz; k++) {
        const a = latticeNode(i, j, k);
        if (i < nx - 1) pts.push(...a, ...latticeNode(i + 1, j, k));
        if (j < ny - 1) pts.push(...a, ...latticeNode(i, j + 1, k));
        if (k < nz - 1) pts.push(...a, ...latticeNode(i, j, k + 1));
      }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}
