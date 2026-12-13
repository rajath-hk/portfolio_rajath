/**
 * Mutable input shared between the DOM and the WebGL scene. Written by event
 * listeners and ScrollTrigger, read inside useFrame, so pointer movement and
 * scrolling never trigger React re-renders.
 */
export const heroState = {
  /** Pointer position normalised to -1..1 across the viewport. */
  pointerX: 0,
  pointerY: 0,
  /** Hero scroll progress, 0 at the top of the page and 1 once the hero has left. */
  scroll: 0,
};
