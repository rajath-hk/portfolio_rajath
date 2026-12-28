import { useEffect, useRef, useState } from "react";
import { world } from "@/components/world/state";
import { prefersReducedMotion } from "@/lib/motion";

const SEEN_KEY = "rh-intro-seen";
/** Never hold a visitor longer than this; the world joins the page when it is ready. */
const LONGEST = 4500;

/**
 * The first screen of a visit: the hero's world as line art that draws itself
 * while the fonts and the 3D world load, with a true percentage. Project pages
 * and repeat visits in the same session skip it.
 */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"in" | "out" | "gone">(() => {
    try {
      const home = window.location.pathname.replace(/\/$/, "") === import.meta.env.BASE_URL.replace(/\/$/, "");
      if (!home || prefersReducedMotion() || sessionStorage.getItem(SEEN_KEY)) return "gone";
    } catch {
      /* storage blocked: show the intro */
    }
    return "in";
  });
  const root = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (phase === "gone") {
      onDone();
      return;
    }
    if (phase !== "in") return;
    let fonts = 0;
    document.fonts?.ready.then(() => (fonts = 1));
    const start = performance.now();
    let shown = 0;
    let raf = 0;
    let timer = 0;
    const leave = () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      setPhase("out");
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* ignore */
      }
    };
    const tick = () => {
      const late = performance.now() - start > LONGEST;
      const real = late || (world.ready && fonts) ? 1 : Math.min(0.96, fonts * 0.25 + world.loaded * 0.75);
      shown += Math.min((real - shown) * 0.12 + 0.002, 0.035);
      shown = Math.min(shown, real);
      root.current?.style.setProperty("--done", shown.toFixed(3));
      if (number.current) number.current.textContent = String(Math.round(shown * 100));
      if (shown >= 0.999) leave();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Animation frames stop in a background tab; the page must still open.
    timer = window.setTimeout(leave, LONGEST + 1500);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [phase, onDone]);

  useEffect(() => {
    if (phase !== "out") return;
    onDone();
    const t = window.setTimeout(() => setPhase("gone"), 850);
    return () => window.clearTimeout(t);
  }, [phase, onDone]);

  if (phase === "gone") return null;

  return (
    <div
      ref={root}
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[90] overflow-hidden bg-ink text-cream transition-[clip-path] [transition-duration:800ms] [transition-timing-function:cubic-bezier(0.76,0,0.24,1)]"
      style={{
        clipPath:
          phase === "out"
            ? "polygon(0 0, 100% 0, 100% -14%, 82% -4%, 64% -16%, 47% -3%, 29% -15%, 13% -5%, 0 -12%)"
            : "polygon(0 0, 100% 0, 100% 102%, 82% 112%, 64% 101%, 47% 114%, 29% 102%, 13% 111%, 0 103%)",
      }}
    >
      <svg
        aria-hidden
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        style={{ strokeDasharray: 1, strokeDashoffset: "calc(1 - var(--done, 0))" }}
      >
        {[
          // Hills
          "M-20 500 L110 460 L250 512 L420 440 L560 486 L720 452 L880 516 L1050 446 L1230 492",
          "M-20 610 L160 566 L330 622 L520 572 L700 618 L910 566 L1080 612 L1230 578",
          // Clouds
          "M90 260 q-46 -4 -44 -40 q4 -36 44 -34 q14 -46 62 -40 q30 -34 72 -8 q46 -8 52 32 q44 4 40 46 q-6 38 -52 44 Z",
          "M892 214 q-40 -2 -38 -36 q4 -30 40 -30 q14 -38 56 -32 q34 -28 68 2 q42 -4 44 32 q34 8 30 38 q-6 28 -44 26 Z",
          // Laptop: lid, screen, base, keys
          "M452 236 L760 236 q14 0 15 14 L786 436 L428 436 L438 250 q0 -14 14 -14 Z",
          "M462 254 L752 254 L762 420 L451 420 Z",
          "M428 436 L786 436 L846 512 q6 14 -12 14 L380 526 q-18 0 -12 -14 Z",
          "M440 454 L774 454 M428 470 L787 470 M416 486 L800 486 M540 504 L680 504",
          // Code on the screen
          "M488 292 L560 292 M488 318 L620 318 M514 344 L668 344 M514 370 L596 370 M488 396 L530 396",
          // Arrow
          "M826 330 L826 420 L848 400 L862 434 L880 426 L866 393 L894 392 Z",
          // Stars
          "M360 120 l8 24 l24 8 l-24 8 l-8 24 l-8 -24 l-24 -8 l24 -8 Z",
          "M820 90 l6 18 l18 6 l-18 6 l-6 18 l-6 -18 l-18 -6 l18 -6 Z",
          "M1070 330 l7 21 l21 7 l-21 7 l-7 21 l-7 -21 l-21 -7 l21 -7 Z",
        ].map((d, i) => (
          <path key={i} d={d} pathLength={1} opacity={i < 2 ? 0.35 : 1} />
        ))}
      </svg>
      <div className="gutter absolute inset-x-0 bottom-0 pb-8 md:pb-10">
        <p className="shout text-huge text-sun">
          <span ref={number} className="tabular-nums">
            0
          </span>
          %
        </p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-cream/20">
          <div className="h-full origin-left rounded-full bg-cream" style={{ transform: "scaleX(var(--done, 0))" }} />
        </div>
      </div>
    </div>
  );
}
