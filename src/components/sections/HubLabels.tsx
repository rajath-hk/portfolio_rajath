import { useEffect } from "react";
import { HUB_COUNT, heroState } from "@/components/three/heroState";
import { projects } from "@/data/projects";
import { useMediaQuery, useReducedMotion, useSmoothScroll } from "@/lib/motion";
import { useProjectNavigate } from "@/lib/transition";

type Hub = { label: string; hint: string; color: string; to?: string; section?: string };

const HUBS: Hub[] = [
  ...projects.map((p) => ({ label: p.title, hint: "Open the case study", color: p.accent, to: `/projects/${p.slug}` })),
  { label: "Skills", hint: "Jump to skills", color: "#EEF2FA", section: "skills" },
  { label: "Creative work", hint: "Jump to creative work", color: "#EEF2FA", section: "creative" },
].slice(0, HUB_COUNT);

/**
 * Clickable labels pinned to hub nodes of the 3D sculpture. The scene moves
 * them every frame (see GraphSculpture); they are ordinary buttons, so they
 * work with a keyboard and screen readers too. Shown on tablet and desktop
 * with motion on, and only while the WebGL scene is running.
 */
export function HubLabels() {
  const wide = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotion();
  const scroller = useSmoothScroll();
  const go = useProjectNavigate();

  useEffect(
    () => () => {
      heroState.hubEls = [];
      heroState.hoverHub = -1;
    },
    [],
  );

  if (!wide || reduced) return null;

  return (
    <nav aria-label="Explore from the sculpture" className="pointer-events-none fixed inset-0 z-[5]">
      {HUBS.map((hub, i) => (
        <div
          key={hub.label}
          ref={(el) => {
            heroState.hubEls[i] = el;
          }}
          data-hub
          data-side="right"
          className="absolute left-0 top-0"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          <button
            type="button"
            onPointerEnter={() => (heroState.hoverHub = i)}
            onPointerLeave={() => (heroState.hoverHub = -1)}
            onFocus={() => (heroState.hoverHub = i)}
            onBlur={() => (heroState.hoverHub = -1)}
            onClick={(e) => {
              heroState.hoverHub = -1;
              if (hub.to) go(hub.to, e.currentTarget.querySelector<HTMLElement>("[data-hub-name]"));
              else if (hub.section) scroller.scrollTo(hub.section);
            }}
            title={hub.hint}
            className="group pointer-events-auto absolute -left-[14px] -top-[14px] flex items-center gap-2 rounded-full py-1 pl-1 pr-1 outline-offset-2"
          >
            <span className="relative grid h-[20px] w-[20px] place-items-center" aria-hidden>
              <span className="absolute inset-0 rounded-full border opacity-60 transition-transform duration-500 group-hover:scale-150" style={{ borderColor: hub.color }} />
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: hub.color }} />
            </span>
            <span
              data-hub-name
              className="whitespace-nowrap rounded-full border border-white/10 bg-night/70 px-3 py-1 text-[0.8rem] font-medium text-paper/85 backdrop-blur-sm transition-colors duration-300 group-hover:border-white/25 group-hover:text-paper group-focus-visible:text-paper"
            >
              {hub.label}
              <span className="sr-only">: {hub.hint}</span>
            </span>
          </button>
        </div>
      ))}
    </nav>
  );
}
