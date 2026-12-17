import { useLayoutEffect, useRef } from "react";
import portrait from "@/assets/profile.jpg";
import { gsap, useReducedMotion } from "@/lib/motion";
import { profile } from "@/data/profile";

/**
 * Portrait as an editorial plate: the original photo, exactly as taken (no
 * filters, tints or fades), in front of a drawn frame with dimension marks, like a figure on an
 * architectural drawing. Scroll opens a mask over it and draws the frame;
 * the layers sit at different depths, so the plate turns in 3D with the
 * pointer on desktop.
 */
export function PortraitStage() {
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      const st = { trigger: el, start: "top 85%", end: "top 30%", scrub: true };
      gsap.fromTo("[data-plate]", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: st });
      gsap.fromTo("[data-portrait]", { yPercent: 12, scale: 1.08 }, { yPercent: 0, scale: 1, ease: "none", scrollTrigger: st });
      el.querySelectorAll<SVGGeometryElement>("[data-draw]").forEach((p) => {
        const len = p.getTotalLength();
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: "none", scrollTrigger: st });
      });
      gsap.fromTo(
        "[data-stage-turn]",
        { rotateY: -10, rotateX: 4 },
        { rotateY: 8, rotateX: -3, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
      );
    }, el);

    // Pointer tilt on top of the scroll turn (mouse and pen only).
    const fine = window.matchMedia("(pointer: fine)").matches;
    const tilt = el.querySelector<HTMLElement>("[data-stage-tilt]");
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (!fine || !tilt) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 8}deg)`;
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      if (tilt) tilt.style.transform = "";
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      ctx.revert();
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  return (
    <figure ref={stage} className="relative mx-auto w-full max-w-[380px] [perspective:1200px] lg:mx-0">
      <div data-stage-turn className="[transform-style:preserve-3d]">
        <div
          data-stage-tilt
          className="relative aspect-[4/5] transition-transform duration-700 [transform-style:preserve-3d] [transition-timing-function:var(--ease-out)]"
        >

          {/* Drawn frame with dimension marks */}
          <svg aria-hidden viewBox="0 0 400 500" className="absolute inset-0 h-full w-full overflow-visible text-paper [transform:translateZ(-10px)]" fill="none">
            <rect data-draw x="0.5" y="0.5" width="399" height="499" stroke="currentColor" strokeOpacity="0.18" />
            <path data-draw d="M -18 0 V 500" stroke="currentColor" strokeOpacity="0.25" />
            <path d="M -24 0 H -12 M -24 500 H -12" stroke="currentColor" strokeOpacity="0.35" />
            <path data-draw d="M 0 522 H 400" stroke="currentColor" strokeOpacity="0.25" />
            <path d="M 0 516 V 528 M 400 516 V 528" stroke="currentColor" strokeOpacity="0.35" />
            <path data-draw d="M 200 40 V 470 M 40 260 H 360" stroke="currentColor" strokeOpacity="0.06" />
            <circle data-draw cx="200" cy="200" r="132" stroke="currentColor" strokeOpacity="0.08" />
          </svg>

          {/* The portrait: the original photo, unfiltered */}
          <div data-plate className="absolute inset-0 overflow-hidden rounded-[2px] [transform:translateZ(30px)]">
            <img
              data-portrait
              src={portrait}
              alt="Portrait of Rajath Hegde"
              width={768}
              height={1239}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          </div>
        </div>
      </div>

      <figcaption className="mt-10 flex items-center justify-between font-mono text-[0.72rem] uppercase tracking-[0.14em] text-haze">
        <span>{profile.name}</span>
        <span>Fig. 01</span>
      </figcaption>
    </figure>
  );
}
