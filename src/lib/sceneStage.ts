import { useLayoutEffect } from "react";
import { STAGE_SECTIONS, heroState } from "@/components/three/heroState";
import { ScrollTrigger } from "@/lib/motion";

/** Content that the sculpture must never cover: text, media, controls, and framed panels. */
const CONTENT =
  "h1,h2,h3,h4,p,li,a,button,img,svg,input,textarea,label,figure,table,[class*='border'],[class*='bg-panel'],.hairline";

/** Space kept clear around content, and under the fixed nav, in CSS pixels. */
const MARGIN = 24;
const NAV = 76;

type Column = { x: number; left: number; right: number };

/**
 * Columns the sculpture may travel in. Wide screens: the right side, with the
 * left side as a second choice. Phones: the full width, centred.
 */
function columns(width: number): Column[] {
  if (width < 900) return [{ x: 0, left: width * 0.05, right: width * 0.95 }];
  return [
    { x: 0.3, left: width * 0.67, right: width * 0.93 },
    { x: -0.31, left: width * 0.06, right: width * 0.32 },
  ];
}

/**
 * Drives the sculpture from the page.
 *
 * Formation: each story section adds 0..1 to heroState.stage as its top edge
 * travels from the bottom of the viewport to just above the middle, so the
 * sculpture finishes changing shape as the section's heading settles.
 *
 * Placement: on every scroll frame the content on screen is measured and the
 * largest empty area is written to heroState.free. The sculpture glides to it,
 * so it travels the whole page beside the content without covering it. It
 * stays in its current space while that space lasts, so it does not jump
 * around; when no space is big enough the scene fades back until one opens.
 */
export function useSceneStage() {
  useLayoutEffect(() => {
    const scene = document.querySelector<HTMLElement>("[data-scene]");
    const progress = STAGE_SECTIONS.map(() => 0);
    const apply = () => {
      heroState.stage = progress.reduce((a, b) => a + b, 0);
    };

    // Content elements, collected once per layout refresh with their page position.
    // Each scroll frame only measures the ones near the screen; elements in pinned
    // panels move independently of the page, so they are always measured.
    type Item = { el: Element; top: number; bottom: number; live: boolean };
    let content: Item[] = [];
    const collect = () => {
      const found = new Set<Element>();
      const keep = (el: Element | null) => {
        if (!el || found.has(el) || el.closest("[data-scene]")) return;
        if (getComputedStyle(el).position === "fixed") return;
        found.add(el);
      };
      document.querySelectorAll("section, footer").forEach((section) => {
        section.querySelectorAll(CONTENT).forEach(keep);
        // Any element that directly holds visible text, whatever its tag (dt, span, div...).
        const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT, {
          acceptNode: (node) => (node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
        });
        for (let node = walker.nextNode(); node; node = walker.nextNode()) keep(node.parentElement);
      });
      const y = window.scrollY;
      content = Array.from(found, (el) => {
        const r = el.getBoundingClientRect();
        return { el, top: r.top + y, bottom: r.bottom + y, live: !!el.closest(".pin-spacer") };
      });
    };

    const find = () => {
      const w = window.innerWidth;
      const vh = window.innerHeight;
      const narrow = w < 900;
      // Smallest empty area worth using; the sculpture shrinks to fit anything at least this tall.
      const minH = narrow ? 96 : 140;
      const cols = columns(w);
      const busy: [number, number][][] = cols.map(() => []);

      const y = window.scrollY;
      for (const item of content) {
        // Reveal animations move content by a few dozen pixels at most; a screen of slack covers it.
        if (!item.live && (item.bottom < y - vh || item.top > y + vh * 2)) continue;
        const r = item.el.getBoundingClientRect();
        // Skip off-screen and visually hidden (screen-reader-only) elements.
        if (r.bottom < NAV || r.top > vh || r.width <= 2 || r.height <= 2) continue;
        cols.forEach((c, i) => {
          if (r.right > c.left && r.left < c.right) busy[i].push([r.top - MARGIN, r.bottom + MARGIN]);
        });
      }

      // Empty stretches of each column, top to bottom.
      const spaces: { col: number; top: number; bottom: number }[] = [];
      busy.forEach((list, i) => {
        list.sort((a, b) => a[0] - b[0]);
        let cursor = NAV;
        for (const [t, b] of list) {
          if (t > cursor) spaces.push({ col: i, top: cursor, bottom: Math.min(t, vh) });
          cursor = Math.max(cursor, b);
          if (cursor >= vh) break;
        }
        if (cursor < vh) spaces.push({ col: i, top: cursor, bottom: vh - 12 });
      });
      const fits = spaces.filter((s) => s.bottom - s.top >= minH);

      const prev = heroState.free;
      const prevMid = (prev.top + prev.bottom) / 2;
      // The right side is home (it is where the hero sculpture stands), so it wins close calls.
      const size = (s: { col: number; top: number; bottom: number }) => (s.bottom - s.top) * (s.col === 0 ? 1 : 0.75);
      // Stay in the space the sculpture is already in while it lasts, unless a much larger one opens.
      const current = prev.ok
        ? fits.find((s) => cols[s.col].x === prev.x && s.top <= prevMid + 40 && s.bottom >= prevMid - 40)
        : undefined;
      const largest = fits.reduce<(typeof fits)[number] | undefined>((a, s) => (!a || size(s) > size(a) ? s : a), undefined);
      const pick = current && (!largest || size(largest) < size(current) * 1.6) ? current : largest;

      if (pick) {
        const c = cols[pick.col];
        heroState.free = { ok: true, x: c.x, top: pick.top, bottom: pick.bottom, width: c.right - c.left };
      } else {
        heroState.free = { ...prev, ok: false };
      }
      // In the hero the sculpture has its own place beside (or above) the name, so it is always shown in full.
      const inHero = window.scrollY < vh * 0.35;
      if (scene) scene.style.opacity = heroState.free.ok || inHero ? "1" : "0.14";
    };

    let raf = 0;
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        find();
      });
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
    const refresh = () => {
      collect();
      schedule();
    };
    apply();
    refresh();
    ScrollTrigger.addEventListener("refresh", refresh);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Reveal animations and pinned panels move content without a scroll event; check a few times a second.
    const tick = window.setInterval(schedule, 300);
    // Tabs, late images and other layout changes without a resize: re-collect now and then.
    const recollect = window.setInterval(collect, 2000);
    const late = window.setTimeout(refresh, 1200);

    return () => {
      triggers.forEach((t) => t?.kill());
      ScrollTrigger.removeEventListener("refresh", refresh);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.clearInterval(tick);
      window.clearInterval(recollect);
      window.clearTimeout(late);
      cancelAnimationFrame(raf);
      heroState.stage = 0;
      heroState.free = { ok: false, x: 0.3, top: 0, bottom: 0, width: 0 };
      if (scene) scene.style.opacity = "";
    };
  }, []);
}
