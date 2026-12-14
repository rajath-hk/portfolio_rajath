import { useLayoutEffect, useRef } from "react";
import { gsap, useReducedMotion } from "@/lib/motion";

/**
 * The lighting behind the home page, in place of coloured glows: a soft
 * overhead key light on the sculpture, a faint steel rim light low on the
 * opposite side, and a vignette. The key light follows the pointer a little
 * (via --px / --py) and swings across the page as you scroll, the way a
 * stage light would follow a moving object.
 */
export default function Ambient() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "none" }, scrollTrigger: { start: 0, end: "max", scrub: 1.2 } })
        .to("[data-light='key']", { xPercent: -95, duration: 0.35 }, 0)
        .to("[data-light='key']", { xPercent: -10, opacity: 0.7, duration: 0.35 }, 0.35)
        .to("[data-light='key']", { xPercent: -30, opacity: 1, duration: 0.3 }, 0.7)
        .to("[data-light='rim']", { xPercent: 70, yPercent: -30, duration: 1 }, 0);
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-night">
      <div data-depth style={{ "--d": -26 } as React.CSSProperties} className="absolute -top-[30vh] right-[-10vw] h-[110vh] w-[70vw]">
        <div
          data-light="key"
          className="h-full w-full bg-[radial-gradient(closest-side,rgba(245,245,242,0.085),rgba(245,245,242,0.03)_55%,transparent)]"
        />
      </div>
      <div data-depth style={{ "--d": 18 } as React.CSSProperties} className="absolute -bottom-[35vh] -left-[15vw] h-[80vh] w-[70vw]">
        <div data-light="rim" className="h-full w-full bg-[radial-gradient(closest-side,rgba(143,168,200,0.07),transparent)]" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_55%,rgba(0,0,0,0.55))]" />
    </div>
  );
}
