import { useId, useLayoutEffect, useRef } from "react";
import { gsap, useReducedMotion } from "@/lib/motion";

const PATH = "M2 12 H92 L104 4 H170 L182 12 H238 L248 20 H306";

/**
 * Circuit-style line under a section heading. It draws itself as the heading
 * scrolls into view, then a signal dot keeps running along it.
 */
export function SignalTrace({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();
  const gid = `trace-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg || reduced) return;
    const line = svg.querySelector<SVGPathElement>("[data-line]");
    if (!line) return;
    const len = line.getTotalLength();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 92%", end: "top 60%", scrub: 0.6 } });
      tl.fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: "none" })
        .fromTo("[data-node]", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, stagger: 0.1, ease: "back.out(3)" }, 0.5);
    }, svg);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <svg
      ref={ref}
      aria-hidden
      // Pointer depth lives on the <svg> itself, which GSAP never transforms.
      data-depth
      style={{ "--d": 16 } as React.CSSProperties}
      viewBox="0 0 312 24"
      fill="none"
      className={`mt-5 block h-6 w-[min(312px,72vw)] overflow-visible ${className}`}
    >
      <defs>
        <linearGradient id={gid} x1="0" x2="1">
          <stop offset="0%" stopColor="#3EE7F4" />
          <stop offset="60%" stopColor="#4D7CFF" />
          <stop offset="100%" stopColor="#A06BFF" />
        </linearGradient>
      </defs>
      <path d={PATH} stroke="#EEF2FA" strokeOpacity="0.07" strokeWidth="1.5" />
      <path data-line d={PATH} stroke={`url(#${gid})`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle data-node cx="104" cy="4" r="2.5" fill="#3EE7F4" />
      <circle data-node cx="182" cy="12" r="2.5" fill="#4D7CFF" />
      <circle data-node cx="306" cy="20" r="3.5" fill="#A06BFF" />
      {!reduced && (
        <>
          <circle cx="306" cy="20" r="3.5" stroke="#A06BFF" strokeWidth="1">
            <animate attributeName="r" values="3.5;11" dur="2.4s" repeatCount="indefinite" />
            <animate attributeName="stroke-opacity" values="0.8;0" dur="2.4s" repeatCount="indefinite" />
          </circle>
          <circle r="3" fill="#EEF2FA">
            <animateMotion dur="3.2s" repeatCount="indefinite" path={PATH} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="3.2s" repeatCount="indefinite" />
          </circle>
        </>
      )}
    </svg>
  );
}
