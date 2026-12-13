import { useLayoutEffect, useRef } from "react";
import { gsap, useReducedMotion } from "@/lib/motion";

/**
 * Fixed colour field behind the home page. Three soft light pools follow the
 * pointer at different depths (via --px / --py) and drift and change balance
 * as the page scrolls, so the background shifts from section to section.
 */
export default function Ambient() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { start: 0, end: "max", scrub: 1.2 },
      });
      tl.to("[data-pool='a']", { xPercent: -70, yPercent: 60, duration: 1 }, 0)
        .to("[data-pool='b']", { xPercent: 80, yPercent: -40, duration: 1 }, 0)
        .to("[data-pool='c']", { xPercent: -40, yPercent: -90, scale: 1.3, duration: 1 }, 0)
        .to("[data-pool='a']", { opacity: 0.55, duration: 0.5 }, 0.25)
        .to("[data-pool='c']", { opacity: 1, duration: 0.5 }, 0.5);
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
      <div data-depth style={{ "--d": -40 } as React.CSSProperties} className="absolute -right-[15%] -top-[10%] h-[80vmax] w-[80vmax]">
        <div data-pool="a" className="h-full w-full rounded-full bg-[radial-gradient(closest-side,rgba(77,124,255,0.26),transparent)]" />
      </div>
      <div data-depth style={{ "--d": 30 } as React.CSSProperties} className="absolute -bottom-[35%] -left-[20%] h-[75vmax] w-[75vmax]">
        <div data-pool="b" className="h-full w-full rounded-full bg-[radial-gradient(closest-side,rgba(160,107,255,0.2),transparent)]" />
      </div>
      <div data-depth style={{ "--d": -24 } as React.CSSProperties} className="absolute left-[35%] top-[60%] h-[55vmax] w-[55vmax]">
        <div data-pool="c" className="h-full w-full rounded-full bg-[radial-gradient(closest-side,rgba(62,231,244,0.12),transparent)] opacity-60" />
      </div>
    </div>
  );
}
