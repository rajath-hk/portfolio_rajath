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
   * Free space between chapters, in page pixels: bands[k] is the gap above
   * section STAGE_SECTIONS[k - 1], measured in the column the sculpture uses,
   * between the last content of the previous section and the first content
   * of this one. bands[0] is unused (the hero places the sculpture itself).
   * Below the hero the sculpture lives in these gaps, so it never covers text.
   */
  bands: [] as { top: number; bottom: number }[],
};

/** Section ids in story order; the sculpture has one formation per entry, after the hero. */
export const STAGE_SECTIONS = ["about", "skills", "projects", "creative", "contact"] as const;
