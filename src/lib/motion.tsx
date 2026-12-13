import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/* ------------------------------------------------------------------ */
/* Motion preference                                                    */
/* ------------------------------------------------------------------ */

/**
 * Visitors can switch animations off (or back on) from the nav. The choice is
 * stored as "off" / "on" under MOTION_KEY; with no choice the system setting
 * (prefers-reduced-motion) decides. index.html reads the same key before first
 * paint, so there is no flash of animated content.
 */
export const MOTION_KEY = "rh-motion";
const motionListeners = new Set<() => void>();

function storedMotion(): "on" | "off" | null {
  try {
    const v = window.localStorage.getItem(MOTION_KEY);
    return v === "on" || v === "off" ? v : null;
  } catch {
    return null;
  }
}

export const prefersReducedMotion = () => {
  if (typeof window === "undefined") return false;
  const stored = storedMotion();
  if (stored) return stored === "off";
  return window.matchMedia(REDUCED_QUERY).matches;
};

export function setMotionEnabled(on: boolean) {
  try {
    const systemReduced = window.matchMedia(REDUCED_QUERY).matches;
    // Store only a choice that differs from the system setting.
    if (on === !systemReduced) window.localStorage.removeItem(MOTION_KEY);
    else window.localStorage.setItem(MOTION_KEY, on ? "on" : "off");
  } catch {
    /* storage blocked: the change still applies to this visit */
  }
  document.documentElement.classList.toggle("motion-off", !on);
  motionListeners.forEach((fn) => fn());
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    const mq = window.matchMedia(REDUCED_QUERY);
    const onChange = () => setReduced(prefersReducedMotion());
    mq.addEventListener("change", onChange);
    motionListeners.add(onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      motionListeners.delete(onChange);
    };
  }, []);
  return reduced;
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

/* ------------------------------------------------------------------ */
/* Smooth scrolling                                                     */
/* ------------------------------------------------------------------ */

type ScrollApi = {
  /** Scroll to an element id or a y position, using Lenis when it is active. */
  scrollTo: (target: string | number, opts?: { immediate?: boolean }) => void;
  stop: () => void;
  start: () => void;
};

const NAV_OFFSET = -72;

const ScrollContext = createContext<ScrollApi>({
  scrollTo: () => undefined,
  stop: () => undefined,
  start: () => undefined,
});

export const useSmoothScroll = () => useContext(ScrollContext);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("motion-off", reduced);
    if (reduced) {
      root.classList.remove("motion-ok");
      return;
    }
    root.classList.add("motion-ok");

    // Touch devices keep native scrolling; Lenis only smooths wheel input.
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true, syncTouch: false });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      root.classList.remove("motion-ok");
    };
  }, [reduced]);

  const api = useRef<ScrollApi>({
    scrollTo: (target, opts) => {
      const lenis = lenisRef.current;
      if (typeof target === "string") {
        const el = document.getElementById(target);
        if (!el) return;
        if (lenis) lenis.scrollTo(el, { offset: NAV_OFFSET, immediate: opts?.immediate, force: true });
        else {
          const y = el.getBoundingClientRect().top + window.scrollY + NAV_OFFSET;
          window.scrollTo({ top: y, behavior: opts?.immediate || prefersReducedMotion() ? "auto" : "smooth" });
        }
        return;
      }
      if (lenis) lenis.scrollTo(target, { immediate: opts?.immediate, force: true });
      else window.scrollTo({ top: target, behavior: opts?.immediate ? "auto" : "smooth" });
    },
    stop: () => lenisRef.current?.stop(),
    start: () => lenisRef.current?.start(),
  });

  return <ScrollContext.Provider value={api.current}>{children}</ScrollContext.Provider>;
}

/* ------------------------------------------------------------------ */
/* Scroll reveals                                                       */
/* ------------------------------------------------------------------ */

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Reveals every [data-reveal] element inside `scope` as it scrolls into view.
 * `data-reveal="fade"` skips the vertical movement. Cleans up with the component.
 */
export function useReveal(scope: RefObject<HTMLElement>) {
  const reduced = useReducedMotion();
  useIsoLayoutEffect(() => {
    const root = scope.current;
    if (!root || reduced) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!targets.length) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.batch(targets, {
        start: "top 88%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.08,
            overwrite: true,
          }),
      });
    }, root);
    return () => ctx.revert();
  }, [scope, reduced]);
}

/** Calls ScrollTrigger.refresh once fonts and images have settled, so pinned sections measure correctly. */
export function useRefreshOnLoad() {
  useEffect(() => {
    let cancelled = false;
    const refresh = () => !cancelled && ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      cancelled = true;
      window.removeEventListener("load", refresh);
    };
  }, []);
}
