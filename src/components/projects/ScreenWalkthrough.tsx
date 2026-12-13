import { useLayoutEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";
import { BrowserFrame } from "@/components/projects/ProjectBits";
import { ScrollTrigger, useMediaQuery, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The project's screens as a guided walkthrough. On large screens the frame
 * stays pinned while the captions scroll past, and each caption brings its
 * screen forward with a small turn in 3D. On smaller screens the screens are
 * a simple list.
 */
export function ScreenWalkthrough({ project }: { project: Project }) {
  const wide = useMediaQuery("(min-width: 1024px)");
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const steps = useRef<HTMLDivElement>(null);
  const shots = project.screenshots;

  useLayoutEffect(() => {
    const el = steps.current;
    if (!wide || !el) return;
    const triggers = Array.from(el.querySelectorAll<HTMLElement>("[data-step]")).map((step, i) =>
      ScrollTrigger.create({
        trigger: step,
        start: "top 60%",
        end: "bottom 60%",
        onToggle: (self) => self.isActive && setActive(i),
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, [wide, shots.length]);

  if (!wide) {
    return (
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        {shots.map((s) => (
          <figure key={s.caption}>
            <div data-shot>
              <BrowserFrame label={project.title}>
                <img src={s.src} alt={s.alt} width={s.width} height={s.height} loading="lazy" decoding="async" className="block h-auto w-full" />
              </BrowserFrame>
            </div>
            <figcaption className="mt-3 text-sm text-haze">{s.caption}</figcaption>
          </figure>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-10 grid grid-cols-12 gap-10 overflow-x-clip">
      <div ref={steps} className="col-span-4">
        {shots.map((s, i) => (
          <div key={s.caption} data-step className="flex min-h-[70vh] items-center first:min-h-[45vh] first:items-start last:min-h-[60vh]">
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={active === i}
              className={cn(
                "group relative w-full rounded-2xl border p-6 text-left transition-colors duration-500",
                active === i ? "border-white/15 bg-panel/80" : "border-transparent hover:border-white/[0.06]",
              )}
            >
              <span
                aria-hidden
                className="absolute left-0 top-6 h-[calc(100%-3rem)] w-[2px] origin-top rounded-full transition-transform duration-700"
                style={{ background: "var(--accent)", transform: `scaleY(${active === i ? 1 : 0})` }}
              />
              <span className="text-sm text-haze">
                Screen {i + 1} of {shots.length}
              </span>
              <span className={cn("mt-2 block text-lg leading-snug transition-colors duration-500", active === i ? "text-paper" : "text-paper/55")}>
                {s.caption}
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="col-span-8">
        <div className="sticky top-0 flex h-[100svh] items-center [perspective:1600px]">
          <div className="relative grid w-full">
            {shots.map((s, i) => {
              const offset = i - active;
              return (
                <figure
                  key={s.caption}
                  aria-hidden={offset !== 0}
                  className="col-start-1 row-start-1 transition-[opacity,transform,filter] [transition-duration:900ms] [transition-timing-function:var(--ease-out)]"
                  style={{
                    opacity: offset === 0 ? 1 : 0,
                    transform: reduced
                      ? undefined
                      : `translate3d(${offset * 6}%, ${offset * 4}%, ${-Math.abs(offset) * 120}px) rotateY(${offset * -10}deg)`,
                    filter: offset === 0 ? undefined : "blur(4px)",
                    zIndex: shots.length - Math.abs(offset),
                    pointerEvents: offset === 0 ? undefined : "none",
                  }}
                >
                  <BrowserFrame label={`${project.title}, ${s.caption.split(":")[0]}`}>
                    <img
                      src={s.src}
                      alt={s.alt}
                      width={s.width}
                      height={s.height}
                      loading={i === 0 ? "lazy" : "eager"}
                      decoding="async"
                      className="block aspect-[16/10] h-auto w-full object-cover object-top"
                    />
                  </BrowserFrame>
                </figure>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
