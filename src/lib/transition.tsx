import type { MouseEvent, ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { prefersReducedMotion } from "@/lib/motion";

type StartViewTransition = (update: () => Promise<void> | void) => { finished: Promise<void> };

/** Set while a page is arriving through a view transition, so it can skip its own title entrance. */
let arrivingViaTransition = false;

/** Read and clear the flag (call once, from the page that just mounted). */
export function consumeTransitionArrival() {
  const was = arrivingViaTransition;
  arrivingViaTransition = false;
  return was;
}

function waitFor(check: () => unknown, timeout: number) {
  return new Promise<void>((resolve) => {
    const start = performance.now();
    const poll = () => {
      if (check() || performance.now() - start > timeout) resolve();
      // A timer, not requestAnimationFrame: rendering is paused while a view transition waits for its update.
      else window.setTimeout(poll, 16);
    };
    poll();
  });
}

/**
 * Navigate to a project page with a View Transition: `titleEl` (the project's
 * title where the visitor clicked) morphs into the detail page heading.
 * Falls back to a plain navigation without browser support or with motion off.
 */
export function useProjectNavigate() {
  const navigate = useNavigate();
  return (to: string, titleEl?: HTMLElement | null) => {
    const start = (document as Document & { startViewTransition?: StartViewTransition }).startViewTransition;
    if (!start || prefersReducedMotion()) {
      navigate(to);
      return;
    }
    // Only one element may carry the name: release the current page heading first.
    document.querySelectorAll<HTMLElement>("[data-detail-title]").forEach((h) => h.style.setProperty("view-transition-name", "none"));
    titleEl?.style.setProperty("view-transition-name", "project-title");
    arrivingViaTransition = true;
    const previous = document.querySelector("[data-detail-title]");
    start.call(document, async () => {
      navigate(to);
      // The detail page is lazy-loaded: wait for the new page's heading (not the old one) before the new snapshot.
      await waitFor(() => {
        const h = document.querySelector("[data-detail-title]");
        return h && h !== previous;
      }, 1500);
    });
  };
}

/**
 * Link to a project page that uses the title transition. The title is the
 * element marked [data-vt-title] inside the nearest [data-project-card].
 */
export function ProjectLink({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  const go = useProjectNavigate();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const card = e.currentTarget.closest("[data-project-card]");
    go(to, card?.querySelector<HTMLElement>("[data-vt-title]") ?? null);
  };
  return (
    <Link to={to} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}
