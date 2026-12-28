import { useEffect } from "react";
import { CHAPTERS, clamp01, emitChapter, world, type ChapterId } from "@/components/world/state";
import { projects } from "@/data/projects";

/**
 * Follows the page's 3D chapters (elements marked data-chapter) while it
 * scrolls: how far each one is, which one is on screen, and which sky colours
 * go with it (data-sky on <html>, see index.css).
 */
export function useChapters(onVisible?: (visible: boolean) => void) {
  useEffect(() => {
    const root = document.documentElement;
    const els = CHAPTERS.map((id) => [id, document.querySelector<HTMLElement>(`[data-chapter="${id}"]`)] as const).filter(
      (x): x is [ChapterId, HTMLElement] => !!x[1],
    );
    let raf = 0;
    let visible: boolean | null = null;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const vw = root.clientWidth;
      world.scroll = window.scrollY / vh;
      let best: ChapterId | null = null;
      let most = 0;
      for (const [id, el] of els) {
        const r = el.getBoundingClientRect();
        const c = world.chapters[id];
        c.p = clamp01(-r.top / Math.max(r.height - vh, 1));
        c.enter = clamp01((vh - r.top) / vh);
        c.seen = clamp01((Math.min(r.bottom, vh) - Math.max(r.top, 0)) / vh);
        if (id === "projects") world.project = Math.min(projects.length - 1, Math.floor(c.p * projects.length));
        // The stage is measured inside the chapter's pinned screen, so it holds still while the chapter scrolls.
        const stage = el.querySelector("[data-stage]");
        const frame = stage?.closest("[data-pin]");
        if (stage && frame) {
          const a = stage.getBoundingClientRect();
          const f = frame.getBoundingClientRect();
          c.stage.x = (a.left + a.width / 2) / vw - 0.5;
          c.stage.y = 0.5 - (a.top - f.top + a.height / 2) / vh;
          c.stage.w = a.width / vw;
          c.stage.h = a.height / vh;
        }
        if (c.seen > most) {
          most = c.seen;
          best = id;
        }
      }
      world.current = best;
      if (best) root.dataset.sky = best === "projects" ? `project-${world.project}` : best;
      if (!!best !== visible) {
        visible = !!best;
        onVisible?.(visible);
      }
      for (const [id] of els) emitChapter(id);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Late images and fonts change the layout without a scroll event.
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    document.querySelectorAll("[data-stage]").forEach((el) => ro.observe(el));
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
      cancelAnimationFrame(raf);
      delete root.dataset.sky;
      world.current = "hero";
    };
  }, [onVisible]);
}
