/**
 * Mutable state shared between GSAP (writer) and the R3F render loop (reader).
 * Kept outside React so scroll updates never trigger re-renders.
 *
 * progress: 0 → 3 across the four story chapters
 *   0 = neural core sphere, 1 = architectural grid, 2 = data streams, 3 = energy beam
 */
export const sceneState = {
  progress: 0,
  pointerX: 0,
  pointerY: 0,
};
