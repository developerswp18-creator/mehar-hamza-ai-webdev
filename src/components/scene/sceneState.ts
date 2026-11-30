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
  /**
   * Left edge of the Chapter 1 profile card as a fraction of viewport width
   * (0..1), or -1 when the hero is stacked (mobile) and no offset is needed.
   * Written by Story, read by NeuralScene to keep the sphere clear of the card.
   */
  heroCardLeft: -1,
  /** Right edge of the Chapter 1 text (widest line), same units as heroCardLeft. */
  heroTextRight: -1,
};
