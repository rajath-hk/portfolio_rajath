import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { MousePointer2 } from "lucide-react";
import { onChapter, world } from "@/components/world/state";
import { LaptopFrame } from "@/components/ui-kit/Comic";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { useIntroReady } from "@/lib/intro";
import { useReducedMotion } from "@/lib/motion";
import { ProjectLink } from "@/lib/transition";

/** The poster line. The name comes first and stays longest. */
const LINES = [
  ["Rajath", "Hegde."],
  ["I build", "software."],
  ["Open to", "work."],
];
const HOLD_MS = 750;

function Letters({ text, from }: { text: string; from: number }) {
  return (
    <>
      {text.split("").map((ch, i) => (
        <span key={i} className="swap-letter" style={{ "--i": from + i } as React.CSSProperties}>
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </>
  );
}

function Poster({ line, out = false }: { line: string[]; out?: boolean }) {
  return (
    <span aria-hidden className={out ? "swap-out absolute inset-x-0 top-0" : "block"}>
      <span className="-mb-[0.06em] block overflow-hidden pt-[0.02em]">
        <Letters text={line[0]} from={0} />
      </span>
      <span className="block overflow-hidden pt-[0.02em] text-sun">
        <Letters text={line[1]} from={line[0].length} />
      </span>
    </span>
  );
}

export default function Hero() {
  const pin = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const ready = useIntroReady();
  const reduced = useReducedMotion();
  const [line, setLine] = useState(0);
  const [last, setLast] = useState<number | null>(null);
  const [shot, setShot] = useState(0);
  const holding = useRef(false);

  // The laptop opens once the intro lifts.
  useLayoutEffect(() => {
    world.introReady = ready;
    return () => {
      world.introReady = false;
    };
  }, [ready]);

  useEffect(() => {
    if (!ready || reduced) return;
    const t = window.setTimeout(
      () => {
        setLast(line);
        setLine((line + 1) % LINES.length);
      },
      line === 0 ? 5200 : 3000,
    );
    return () => window.clearTimeout(t);
  }, [line, ready, reduced]);

  // Leaving: the poster and the notes clear the way for the falling laptop.
  useEffect(
    () => onChapter("hero", (c) => pin.current?.style.setProperty("--gone", String(Math.min(1, c.p * 1.9)))),
    [],
  );

  const next = useCallback(() => setShot((s) => (s + 1) % projects.length), []);
  useEffect(() => {
    world.heroShot = shot;
  }, [shot]);

  /* Press and hold: the ring fills, the laptop shakes, and the next project lands on its screen. */
  const raf = useRef(0);
  const press = () => {
    if (holding.current) return;
    holding.current = true;
    cancelAnimationFrame(raf.current);
    let before = performance.now();
    const tick = (now: number) => {
      const dt = now - before;
      before = now;
      world.hold = Math.max(0, Math.min(1, world.hold + (holding.current ? dt / HOLD_MS : -dt / 260)));
      ring.current?.style.setProperty("stroke-dashoffset", String(1 - world.hold));
      if (world.hold >= 1) {
        holding.current = false;
        next();
        navigator.vibrate?.(18);
      }
      if (holding.current || world.hold > 0) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const release = () => {
    holding.current = false;
  };
  useEffect(() => {
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
      world.hold = 0;
    };
  }, []);

  const project = projects[shot];

  return (
    <section id="top" data-chapter="hero" aria-label="Introduction" className="relative h-[175svh]">
      <div ref={pin} data-pin className="gutter sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-5 pt-[76px] short:pb-3 short:pt-14 wide:pb-9 wide:pt-[84px]">
        <h1 className="shout relative text-center text-mega short:text-[3.4rem]" style={{ opacity: "calc(1 - var(--gone, 0))", transform: "translateY(calc(var(--gone, 0) * -22vh))" }}>
          <span className="sr-only">
            {profile.name}, {profile.role}
          </span>
          {/* Keeps its place, unseen, until the intro lifts and the letters spring in. */}
          <span key={ready ? "on" : "off"} className={ready ? "relative block" : "invisible relative block"}>
            {last !== null && last !== line && <Poster key={`out-${last}`} line={LINES[last]} out />}
            <Poster key={line} line={LINES[line]} />
          </span>
        </h1>

        {/* Room for the laptop. On wide screens it runs down behind the notes. */}
        <div data-stage className="mx-auto my-2 min-h-0 w-full max-w-[720px] flex-1 wide:-mb-10 wide:mt-0">
          <LaptopFrame className="only-flat mx-auto mt-4 w-[min(80%,560px)]">
            <img src={project.screenshots[0].src} alt="" className="aspect-[16/10] w-full object-cover object-top" />
          </LaptopFrame>
        </div>

        <div
          className="relative grid items-end gap-4 wide:grid-cols-[1fr_auto_1fr]"
          style={{ opacity: "calc(1 - var(--gone, 0) * 1.4)", transform: "translateY(calc(var(--gone, 0) * 60px))" }}
        >
          <div className="max-w-[23rem] narrow:mx-auto narrow:max-w-[30rem] narrow:text-center">
            <p className="text-lg font-bold">{profile.role}, Bengaluru</p>
            <p className="mt-0.5 text-[0.98rem] leading-snug">{profile.intro}</p>
          </div>

          <button
            type="button"
            onPointerDown={(e) => e.button === 0 && press()}
            onContextMenu={(e) => e.preventDefault()}
            // A keyboard or assistive click has no press to hold, so it moves on at once.
            onClick={(e) => e.detail === 0 && next()}
            className="btn btn-cream mx-auto touch-none select-none gap-3 pl-2 pr-5 [-webkit-touch-callout:none]"
          >
            <span className="relative grid h-9 w-9 place-items-center rounded-full bg-sun">
              <svg viewBox="0 0 36 36" className="absolute -inset-0.5 -rotate-90" aria-hidden>
                <circle ref={ring} cx="18" cy="18" r="16.4" fill="none" stroke="#6a45e6" strokeWidth="3.2" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              </svg>
              <MousePointer2 className="h-4 w-4 fill-current" aria-hidden />
            </span>
            Press and hold for the next project
          </button>

          <div className="on-light w-full max-w-[23rem] justify-self-end narrow:mx-auto narrow:justify-self-center [@media(max-height:700px)_and_(max-width:767px)]:hidden short:hidden" data-project-card>
            <ProjectLink to={`/projects/${project.slug}`} className="block">
              <span key={shot} className="relative block animate-[toast-in_0.6s_var(--spring)_both]">
                <span aria-hidden className="absolute inset-x-3 -top-2.5 bottom-3 rounded-[20px] bg-cream/55" />
                <span className="relative flex items-center gap-3 rounded-[20px] bg-cream p-3 text-ink">
                  <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-violet">
                    <img src={project.screenshots[0].src} alt="" className="h-full w-full object-cover object-left-top" />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="flex items-baseline justify-between gap-3">
                      <span data-vt-title className="truncate font-bold">
                        {project.title}
                      </span>
                      <span className="shrink-0 text-sm">
                        {shot + 1} of {projects.length}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[0.94rem]">{project.status.label}</span>
                  </span>
                </span>
              </span>
            </ProjectLink>
          </div>
        </div>
      </div>
    </section>
  );
}
