/**
 * Mutable state shared between the page and the 3D world. Written by scroll,
 * pointer and form handlers, read inside useFrame, so nothing here causes a
 * React render.
 */

/** The parts of the page where the 3D world is visible, in page order. */
export const CHAPTERS = ["hero", "about", "skills", "projects", "contact"] as const;
export type ChapterId = (typeof CHAPTERS)[number];

export type Chapter = {
  /** Progress while the chapter's sticky screen is held, 0..1. */
  p: number;
  /** 0 when the chapter's top edge is at the bottom of the screen, 1 once it reaches the top. */
  enter: number;
  /** How much of the screen it covers, 0..1. */
  seen: number;
  /**
   * The empty area the page keeps free for this chapter's 3D (its data-stage
   * element): centre from the middle of the screen (y up) and size, all as a
   * fraction of the viewport.
   */
  stage: { x: number; y: number; w: number; h: number };
};

const chapter = (): Chapter => ({ p: 0, enter: 0, seen: 0, stage: { x: 0, y: 0, w: 1, h: 1 } });

export const world = {
  chapters: { hero: chapter(), about: chapter(), skills: chapter(), projects: chapter(), contact: chapter() } as Record<ChapterId, Chapter>,
  /** The chapter covering most of the screen, or null while only flat sections show. */
  current: "hero" as ChapterId | null,
  /** Page scroll in screen heights; clouds and stars drift past with it. */
  scroll: 0,

  /** Pointer position, -1..1 across the viewport, not smoothed. */
  pointerX: 0,
  pointerY: 0,
  /** performance.now() of the last pointer activity; -Infinity once the pointer has left. */
  touchedAt: -Infinity,
  /** Phone tilt relative to how it is being held, -1..1. */
  tiltX: 0,
  tiltY: 0,
  /** Clicks and taps waiting for the world, same units as the pointer. */
  clicks: [] as { x: number; y: number }[],
  /** The laptop can be turned with the mouse; dragX collects CSS pixels since the last frame. */
  dragging: false,
  dragX: 0,
  dragY: 0,
  /** Where the laptop is on screen (CSS pixels), written by the world for hit tests. */
  laptop: { x: 0, y: 0, rx: 0, ry: 0 },

  /** Press-and-hold progress in the hero, 0..1. */
  hold: 0,
  /** Index of the project on the laptop's screen in the hero, and in the project picker. */
  heroShot: 0,
  project: 0,
  /** How much of the contact form is filled in, 0..1; lights the city. 2 once the message is sent. */
  lit: 0,

  /** Loading progress of the 3D world, 0..1. */
  loaded: 0,
  /** True after the first frame has been drawn with its textures, or once the page goes on without 3D. */
  ready: false,
  /** True once the loader has lifted. */
  introReady: false,
};

type Listener = (c: Chapter) => void;
const listeners: Record<ChapterId, Set<Listener>> = {
  hero: new Set(),
  about: new Set(),
  skills: new Set(),
  projects: new Set(),
  contact: new Set(),
};

/** Runs `fn` with the chapter's state now and on every scroll frame. Returns the unsubscribe function. */
export function onChapter(id: ChapterId, fn: Listener) {
  listeners[id].add(fn);
  fn(world.chapters[id]);
  return () => {
    listeners[id].delete(fn);
  };
}

export function emitChapter(id: ChapterId) {
  listeners[id].forEach((fn) => fn(world.chapters[id]));
}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smoothstep = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
/** 0..1 progress of `x` between `a` and `b`, eased at both ends. */
export const between = (x: number, a: number, b: number) => smoothstep((x - a) / (b - a));
