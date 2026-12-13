import { useLayoutEffect, useRef } from "react";
import portrait from "@/assets/profile-cutout.webp";
import { gsap, useReducedMotion } from "@/lib/motion";
import { profile } from "@/data/profile";

/** Orbit ellipse used by both halves of the front ring and its travelling dot. */
const ORBIT = "M 20 300 A 180 54 0 1 1 380 300 A 180 54 0 1 1 20 300";

/**
 * Portrait on a lit stage: the cut-out photo stands between SVG orbit rings,
 * with a floor grid and a glow behind. Layers sit at different depths, so the
 * stage turns in 3D with the pointer (desktop) and with scroll (all screens).
 */
export function PortraitStage() {
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      // Scroll turns the stage and lifts the portrait into place.
      gsap.fromTo(
        "[data-stage-turn]",
        { rotateY: -16, rotateX: 8 },
        { rotateY: 10, rotateX: -4, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
      );
      gsap.fromTo(
        "[data-portrait]",
        { z: 30, yPercent: 14, opacity: 0, filter: "brightness(0.4)" },
        {
          z: 30,
          yPercent: 0,
          opacity: 1,
          filter: "brightness(1)",
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%", end: "top 35%", scrub: true },
        },
      );
      gsap.fromTo("[data-ring]", { scale: 0.6, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, stagger: 0.1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%", end: "top 40%", scrub: true } });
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
        tilt.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 12}deg)`;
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
    <figure ref={stage} className="relative mx-auto w-full max-w-[380px] [perspective:1100px] lg:mx-0">
      <div data-stage-turn className="[transform-style:preserve-3d]">
        <div
          data-stage-tilt
          className="relative aspect-[4/5] transition-transform duration-700 [transform-style:preserve-3d] [transition-timing-function:var(--ease-out)]"
        >
          {/* Back glow */}
          <div
            aria-hidden
            className="absolute inset-[4%] rounded-full bg-[radial-gradient(closest-side,rgba(77,124,255,0.45),rgba(160,107,255,0.18)_55%,transparent)] [transform:translateZ(-80px)]"
          />

          {/* Floor grid in perspective */}
          <svg aria-hidden viewBox="0 0 400 500" className="absolute inset-0 h-full w-full [transform:translateZ(-40px)]" fill="none">
            <defs>
              <radialGradient id="stage-floor" cx="50%" cy="86%" r="50%">
                <stop offset="0%" stopColor="#3EE7F4" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#3EE7F4" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="200" cy="440" rx="190" ry="44" fill="url(#stage-floor)" />
            {[0.35, 0.6, 0.85, 1].map((k) => (
              <ellipse key={k} cx="200" cy="440" rx={190 * k} ry={44 * k} stroke="#3EE7F4" strokeOpacity={0.28 - k * 0.15} />
            ))}
            {Array.from({ length: 9 }, (_, i) => {
              const a = (Math.PI * (i + 1)) / 10;
              return <line key={i} x1="200" y1="440" x2={200 - Math.cos(a) * 190} y2={440 + Math.sin(a) * 44} stroke="#3EE7F4" strokeOpacity="0.1" />;
            })}
          </svg>

          {/* Back half of the orbits (behind the portrait) */}
          <svg aria-hidden viewBox="0 0 400 500" className="absolute inset-0 h-full w-full overflow-visible [transform:translateZ(-20px)]" fill="none">
            <defs>
              <clipPath id="orbit-back">
                <rect x="-20" y="0" width="440" height="300" />
              </clipPath>
              <linearGradient id="orbit-stroke" x1="0" x2="1">
                <stop offset="0%" stopColor="#3EE7F4" />
                <stop offset="55%" stopColor="#4D7CFF" />
                <stop offset="100%" stopColor="#A06BFF" />
              </linearGradient>
            </defs>
            <g data-ring style={{ transformOrigin: "200px 300px" }}>
              <g clipPath="url(#orbit-back)">
                <path d={ORBIT} stroke="url(#orbit-stroke)" strokeOpacity="0.55" strokeWidth="1.4" />
                {!reduced && (
                  <circle r="4" fill="#A06BFF">
                    <animateMotion dur="7s" repeatCount="indefinite" path={ORBIT} />
                  </circle>
                )}
              </g>
            </g>
            <g data-ring style={{ transformOrigin: "200px 220px" }}>
              <g className="motion-safe:animate-[orbit-spin_40s_linear_infinite]" style={{ transformOrigin: "200px 220px" }}>
                <circle cx="200" cy="220" r="176" stroke="#EEF2FA" strokeOpacity="0.14" strokeDasharray="2 10" />
                <circle cx="376" cy="220" r="3" fill="#3EE7F4" />
                <circle cx="24" cy="220" r="2" fill="#EEF2FA" fillOpacity="0.6" />
              </g>
            </g>
          </svg>

          {/* The portrait */}
          <div data-portrait className="absolute inset-x-[4%] bottom-0 top-[2%] [transform:translateZ(30px)]">
            <img
              src={portrait}
              alt="Portrait of Rajath Hegde"
              width={640}
              height={1032}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain object-bottom [filter:drop-shadow(0_0_1px_rgba(62,231,244,0.55))_drop-shadow(-10px_0_28px_rgba(77,124,255,0.35))_drop-shadow(10px_0_28px_rgba(160,107,255,0.25))] [mask-composite:intersect] [mask-image:linear-gradient(to_bottom,black_70%,transparent),linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]"
            />
          </div>

          {/* Front half of the orbit (in front of the portrait) */}
          <svg aria-hidden viewBox="0 0 400 500" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible [transform:translateZ(70px)]" fill="none">
            <defs>
              <clipPath id="orbit-front">
                <rect x="-20" y="300" width="440" height="200" />
              </clipPath>
            </defs>
            <g data-ring style={{ transformOrigin: "200px 300px" }}>
              <g clipPath="url(#orbit-front)">
                <path d={ORBIT} stroke="url(#orbit-stroke)" strokeWidth="1.8" />
                {!reduced && (
                  <circle r="5" fill="#3EE7F4">
                    <animateMotion dur="7s" repeatCount="indefinite" path={ORBIT} />
                  </circle>
                )}
              </g>
            </g>
          </svg>
        </div>
      </div>

      <figcaption className="relative mt-4 flex flex-wrap items-center justify-center gap-2 text-sm lg:justify-start">
        <span className="chip">{profile.location}</span>
        <span className="chip gap-2 border-cyan/30 text-paper">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inset-0 rounded-full bg-cyan motion-safe:animate-ping" />
            <span className="relative h-2 w-2 rounded-full bg-cyan" />
          </span>
          Open to roles
        </span>
      </figcaption>
    </figure>
  );
}
