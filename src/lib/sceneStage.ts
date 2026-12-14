import { useLayoutEffect } from "react";
import { STAGE_SECTIONS, heroState } from "@/components/three/heroState";
import { ScrollTrigger } from "@/lib/motion";

/** Content that the sculpture must never cover: text, media, controls, and framed panels. */
const CONTENT =
  "h1,h2,h3,h4,p,li,a,button,img,svg,input,textarea,label,figure,table,[class*='border'],[class*='bg-panel'],.hairline";

/**
 * The horizontal strip the sculpture uses below the hero, in CSS pixels.
 * Wide screens: a column on the right. Phones: the full width, centred.
 * Keep in step with BAND_X / BAND_W in KineticSculpture.
 */
export function sculptureColumn(width: number) {
  if (width < 900) return { left: 0, right: width };
  return { left: width * 0.67, right: width * 0.93 };
}

/**
 * Finds the free gap above a section inside the sculpture's column: from the
 * last piece of content of the previous section to the first piece of content
 * of this one. Measured in page pixels.
 */
function measureBand(section: HTMLElement, column: { left: number; right: number }) {
  const prev = section.previousElementSibling as HTMLElement | null;
  const y = window.scrollY;
  const vh = window.innerHeight;
  const top = section.getBoundingClientRect().top + y;

  const inColumn = (r: DOMRect) => r.width > 0 && r.height > 0 && r.right > column.left && r.left < column.right;
  const usable = (el: Element) => {
    if (el.closest("[data-scene]")) return false;
    const pos = getComputedStyle(el).position;
    return pos !== "fixed" && pos !== "sticky";
  };

  // Pinned panels: away from their pin they sit at the start of their spacer,
  // but they leave the screen from its end, so measure them there.
  const pinShift = (el: Element) => {
    const spacer = el.closest(".pin-spacer");
    const pinned = spacer?.firstElementChild;
    if (!spacer || !pinned) return 0;
    return spacer.getBoundingClientRect().bottom - pinned.getBoundingClientRect().bottom;
  };

  let upper = top - vh * 0.6;
  if (prev) {
    prev.querySelectorAll(CONTENT).forEach((el) => {
      if (!usable(el)) return;
      const r = el.getBoundingClientRect();
      const bottom = r.bottom + y + pinShift(el);
      if (inColumn(r) && bottom <= top + 4) upper = Math.max(upper, bottom);
    });
  }

  let lower = top + vh * 0.6;
  section.querySelectorAll(CONTENT).forEach((el) => {
    if (!usable(el)) return;
    const r = el.getBoundingClientRect();
    // Reveal animations start content 28px low; measure where it will settle.
    if (inColumn(r)) lower = Math.min(lower, r.top + y - 28);
  });

  // Breathing room so the sculpture never touches the text.
  return { top: upper + 28, bottom: Math.max(upper + 56, lower - 28) };
}

/**
 * Drives the sculpture from the page position.
 *
 * Formation: each story section adds 0..1 to heroState.stage as its top edge
 * travels from the bottom of the viewport to just above the middle, so the
 * sculpture finishes changing shape as the section's heading settles.
 *
 * Placement: the free gaps between chapters are measured on every refresh
 * (resize, font load, late images) and stored in heroState.bands. The
 * sculpture sits in the gap nearest the middle of the screen and scrolls away
 * with it, so it marks each new chapter and then steps aside for reading.
 */
export function useSceneStage() {
  useLayoutEffect(() => {
    const progress = STAGE_SECTIONS.map(() => 0);
    const apply = () => {
      heroState.stage = progress.reduce((a, b) => a + b, 0);
    };

    const measure = () => {
      const column = sculptureColumn(window.innerWidth);
      heroState.bands = [
        { top: 0, bottom: 0 },
        ...STAGE_SECTIONS.map((id) => {
          const el = document.getElementById(id);
          return el ? measureBand(el, column) : { top: -1e6, bottom: -1e6 };
        }),
      ];
    };

    const triggers = STAGE_SECTIONS.map((id, k) => {
      const el = document.getElementById(id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        end: "top 30%",
        onUpdate: (self) => {
          progress[k] = self.progress;
          apply();
        },
        onRefresh: (self) => {
          progress[k] = self.progress;
          apply();
        },
      });
    });
    apply();
    measure();
    ScrollTrigger.addEventListener("refresh", measure);
    // Fonts and lazy images settle a moment after first paint.
    const late = window.setTimeout(measure, 1200);

    return () => {
      triggers.forEach((t) => t?.kill());
      ScrollTrigger.removeEventListener("refresh", measure);
      window.clearTimeout(late);
      heroState.stage = 0;
      heroState.bands = [];
    };
  }, []);
}
