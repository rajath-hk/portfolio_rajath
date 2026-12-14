import { useLayoutEffect, useRef } from "react";
import { SignalTrace } from "@/components/ui-kit/SignalTrace";
import { education, profile } from "@/data/profile";
import { gsap, useReducedMotion, useReveal } from "@/lib/motion";
import { cn } from "@/lib/utils";

export default function Education() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useReveal(root);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-edu-line]",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-edu-list]", start: "top 65%", end: "bottom 60%", scrub: true } },
      );
      el.querySelectorAll<HTMLElement>("[data-edu-item]").forEach((item) => {
        gsap.fromTo(
          item.querySelector("[data-edu-dot]"),
          { scale: 0.4, backgroundColor: "#08090B" },
          { scale: 1, backgroundColor: "#8FA8C8", ease: "back.out(2)", duration: 0.5, scrollTrigger: { trigger: item, start: "top 62%", toggleActions: "play none none reverse" } },
        );
      });
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} id="education" aria-labelledby="education-title" className="section-pad relative border-t border-paper/[0.06]">
      <div className="container grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="kicker" data-reveal>
              05 / Education
            </p>
            <h2 id="education-title" className="text-display-lg font-medium" data-reveal>
              Education
              <SignalTrace />
            </h2>
            <p className="mt-6 max-w-[24rem] text-paper/70" data-reveal>
              From a science stream in Kundapura to a master's in computer applications in Bengaluru.
            </p>
            <div className="mt-10" data-reveal>
              <h3 className="text-lg font-medium tracking-[-0.02em]">Languages I speak</h3>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-[0.95rem]">
                {profile.languages.map((l) => (
                  <div key={l.name}>
                    <dt className="text-paper">{l.name}</dt>
                    <dd className="text-sm text-haze">{l.level}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-7 lg:col-start-6">
          <div aria-hidden className="absolute bottom-4 left-[11px] top-4 w-px bg-paper/10">
            <div data-edu-line className="h-full w-full origin-top bg-paper/60" />
          </div>
          <ol data-edu-list className="space-y-6">
            {education.map((e, i) => (
              <li key={e.degree} data-edu-item className="relative pl-14" data-reveal>
                <span aria-hidden data-edu-dot className="absolute left-[5px] top-8 h-[13px] w-[13px] rounded-full border-2 border-steel bg-steel" />
                <div className={cn("rounded-2xl border p-6 md:p-8", e.current ? "border-steel/30 bg-steel/[0.04]" : "border-paper/[0.07]")}>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <p className="text-sm text-haze">
                      <span className="sr-only">Step {i + 1}: </span>
                      {e.period}
                    </p>
                    {e.current && <span className="rounded-full bg-steel/15 px-3 py-0.5 text-xs text-steel">Current</span>}
                  </div>
                  <h3 className="mt-2 text-2xl font-medium tracking-[-0.02em]">{e.degree}</h3>
                  <p className="mt-1 text-paper/80">{e.institution}</p>
                  {e.detail && <p className="mt-3 text-[0.95rem] text-paper/60">{e.detail}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
