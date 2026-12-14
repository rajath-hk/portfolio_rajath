/**
 * Mutable input shared between the DOM and the WebGL scene. Written by event
 * listeners and ScrollTrigger, read inside useFrame, so pointer movement and
 * scrolling never trigger React re-renders.
 */
export const heroState = {
  /** Smoothed pointer position, -1..1 across the viewport. */
  pointerX: 0,
  pointerY: 0,
  /** Progress through the whole page, 0..1. */
  page: 0,
  /** Signed scroll speed, roughly -1..1. Decays to 0 when scrolling stops. */
  velocity: 0,
  /**
   * Which formation the sculpture is in, as a continuous value: 0 hero,
   * 1 about, 2 skills, 3 projects, 4 creative, 5 contact. 2.5 means halfway
   * from the skills formation to the projects one.
   */
  stage: 0,
  /**
   * Free band above the hero text on narrow screens, as fractions of the
   * viewport height (top, bottom). The sculpture sizes itself to fit it.
   */
  bandTop: 0.08,
  bandBottom: 0.45,
  /**
   * Where the sculpture should be right now: the largest empty area on
   * screen, found live from the content's position as the page scrolls.
   * x is the column centre as a fraction of the viewport width from the
   * middle (-0.5..0.5); top/bottom and width are CSS pixels in the viewport.
   * ok is false when no empty area is big enough; the scene then fades back
   * so it never sits on top of text.
   */
  free: { ok: false, x: 0.3, top: 0, bottom: 0, width: 0 },
};

/** Section ids in story order; the sculpture has one formation per entry, after the hero. */
export const STAGE_SECTIONS = ["about", "skills", "projects", "creative", "contact"] as const;
