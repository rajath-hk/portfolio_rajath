import { useLayoutEffect, useRef } from "react";
import { gsap, useReducedMotion } from "@/lib/motion";

const PATH = "M1 8 H150 L158 2 H232 L240 8 H311";

/**
 * Engineering rule under a section heading: a hairline with a small step in
 * it, like a dimension line on a technical drawing. It draws itself as the
 * heading scrolls into view and its end marks tick into place.
 */
export function SignalTrace({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg || reduced) return;
    const line = svg.querySelector<SVGPathElement>("[data-line]");
    if (!line) return;
    const len = line.getTotalLength();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 92%", end: "top 62%", scrub: 0.6 } });
      tl.fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: "none" }).fromTo(
        "[data-node]",
        { scaleY: 0, transformOrigin: "50% 50%" },
        { scaleY: 1, stagger: 0.1, ease: "power3.out" },
        0.4,
      );
    }, svg);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox="0 0 312 12"
      fill="none"
      className={`mt-6 block h-3 w-[min(312px,70vw)] overflow-visible text-paper ${className}`}
    >
      <path d={PATH} stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
      <path data-line d={PATH} stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" strokeLinecap="square" />
      <rect data-node x="0.5" y="4" width="1" height="8" fill="currentColor" fillOpacity="0.6" />
      <rect data-node x="157.5" y="0" width="1" height="5" fill="currentColor" fillOpacity="0.6" />
      <rect data-node x="310.5" y="4" width="1" height="8" fill="rgb(var(--c-steel))" />
    </svg>
  );
}
