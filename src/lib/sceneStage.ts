import { useLayoutEffect } from "react";
import { STAGE_SECTIONS, heroState } from "@/components/three/heroState";
import { ScrollTrigger, useReducedMotion } from "@/lib/motion";

/** How visible the page-wide scene is in each chapter: full in the hero, a quiet backdrop behind reading. */
const OPACITY = [1, 0.42, 0.42, 0.24, 0.36, 0.55];
const OPACITY_REDUCED = [1, 0.12, 0.12, 0.12, 0.12, 0.12];

/**
 * Drives the sculpture's formation from the page position. Each story section
 * adds 0..1 to heroState.stage as its top edge travels from the bottom of the
 * viewport to just above the middle, so the sculpture finishes changing shape
 * as the section's heading settles. The scene layer's opacity follows the
 * same value.
 */
export function useSceneStage() {
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const scene = document.querySelector<HTMLElement>("[data-scene]");
    const levels = reduced ? OPACITY_REDUCED : OPACITY;
    const progress = STAGE_SECTIONS.map(() => 0);

    const apply = () => {
      const stage = progress.reduce((a, b) => a + b, 0);
      heroState.stage = stage;
      if (scene) {
        const a = Math.min(Math.floor(stage), levels.length - 1);
        const b = Math.min(a + 1, levels.length - 1);
        const f = stage - a;
        scene.style.opacity = (levels[a] + (levels[b] - levels[a]) * f).toFixed(3);
      }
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

    return () => {
      triggers.forEach((t) => t?.kill());
      heroState.stage = 0;
      if (scene) scene.style.opacity = "";
    };
  }, [reduced]);
}
