/**
 * Mutable input shared between the DOM and the WebGL scene. Written by event
 * listeners and ScrollTrigger, read inside useFrame, so pointer movement and
 * scrolling never trigger React re-renders.
 */
export const heroState = {
  /** Smoothed pointer position, -1..1 across the viewport. */
  pointerX: 0,
  pointerY: 0,
  /** Hero scroll progress, 0 at the top of the page and 1 once the hero has left. */
  scroll: 0,
  /** Progress through the whole page, 0..1. */
  page: 0,
  /** Signed scroll speed, roughly -1..1. Decays to 0 when scrolling stops. */
  velocity: 0,
  /**
   * Free band above the hero text on narrow screens, as fractions of the
   * viewport height (top, bottom). The sculpture sizes itself to fit it.
   */
  bandTop: 0.08,
  bandBottom: 0.45,
  /** DOM labels for the clickable hub nodes, positioned by the scene each frame. */
  hubEls: [] as (HTMLElement | null)[],
  /** Hub under the pointer or keyboard focus, -1 for none. Slows the spin and enlarges the node. */
  hoverHub: -1,
};

/** Number of labelled hub nodes on the sculpture. */
export const HUB_COUNT = 5;
