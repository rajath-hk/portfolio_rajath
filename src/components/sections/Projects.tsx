import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import { onChapter } from "@/components/world/state";
import { StatusBadge } from "@/components/projects/ProjectBits";
import { LaptopFrame, Shout, Tear } from "@/components/ui-kit/Comic";
import { archive, projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { useReveal, useSmoothScroll } from "@/lib/motion";
import { ProjectLink } from "@/lib/transition";
import { cn } from "@/lib/utils";

/** The pinned picker: the laptop turns to the chosen project and the sky changes with it. */
function Picker() {
  const root = useRef<HTMLElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const scroller = useSmoothScroll();
  const n = projects.length;

  useEffect(
    () =>
      onChapter("projects", (c) => {
        const at = c.p * n;
        setActive(Math.min(n - 1, Math.floor(at)));
        bars.current.forEach((b, i) => b?.style.setProperty("transform", `scaleX(${Math.max(0, Math.min(1, at - i))})`));
      }),
    [n],
  );

  const show = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scroller.scrollTo(top + ((i + 0.3) / n) * (el.offsetHeight - window.innerHeight));
  };

  return (
    <section ref={root} id="projects" data-chapter="projects" aria-labelledby="projects-title" className="relative h-[430svh]">
      <h2 id="projects-title" className="sr-only">
        Projects
      </h2>
      <div data-pin className="gutter sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-5 pt-[72px] short:pb-2 short:pt-14 wide:pb-9 wide:pt-24">
        <div className="flex min-h-0 flex-1 flex-col-reverse gap-3 wide:grid wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] wide:gap-8">
          <div className="grid wide:content-center">
            {projects.map((p, i) => {
              const on = i === active;
              return (
                <article
                  key={p.slug}
                  data-project-card
                  data-state={on ? "on" : i < active ? "past" : "next"}
                  className={cn("beat col-start-1 row-start-1 narrow:text-center", !on && "pointer-events-none")}
                >
                  <h3 data-vt-title className="shout text-title narrow:text-[clamp(2.6rem,min(12.5vw,8svh),6rem)] wide:max-w-[9ch] wide:text-[clamp(2.4rem,min(7.3vw,12svh),6.9rem)] short:max-w-none short:text-[2.1rem]">
                    {p.title}
                  </h3>
                  <p className="mt-2 max-w-[28rem] text-[1.05rem] font-semibold leading-snug narrow:mx-auto wide:mt-4 wide:text-xl wide:leading-snug short:mt-1 short:text-base">{p.tagline}</p>
                  <div className="mt-3 wide:mt-5 short:mt-2">
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2.5 narrow:justify-center wide:mt-7 short:mt-3">
                    <ProjectLink to={`/projects/${p.slug}`} className="btn btn-sun">
                      Read the case study
                    </ProjectLink>
                    {p.github && (
                      <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                        <Github className="h-4 w-4" aria-hidden /> Code
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          <div data-stage className="min-h-0 flex-1 wide:h-full">
            <LaptopFrame className="only-flat mx-auto w-[min(76%,620px)] wide:mt-[14svh]">
              <img src={projects[active].screenshots[0].src} alt="" className="aspect-[16/10] w-full object-cover object-top" />
            </LaptopFrame>
          </div>
        </div>

        <div className="on-light mt-4 short:mt-1 grid grid-cols-3 gap-1.5 rounded-[24px] bg-cream p-1.5 wide:mx-auto wide:w-full wide:max-w-[860px]" role="group" aria-label="Pick a project">
          {projects.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              aria-pressed={i === active}
              onClick={() => show(i)}
              className={cn(
                "relative flex min-h-[54px] items-center gap-3 overflow-hidden rounded-[19px] px-2.5 py-2 text-left text-ink transition-colors duration-300 narrow:justify-center narrow:text-center",
                i === active ? "bg-ink/[0.1]" : "hover:bg-ink/[0.06]",
              )}
            >
              <img src={p.screenshots[0].src} alt="" loading="lazy" className="hidden h-10 w-14 shrink-0 rounded-lg object-cover object-left-top wide:block" />
              <span className="text-[0.86rem] font-extrabold leading-tight wide:text-[1rem]">{p.title}</span>
              <span aria-hidden className="absolute inset-x-3 bottom-1 h-1 overflow-hidden rounded-full bg-ink/10">
                <span ref={(el) => (bars.current[i] = el)} className="block h-full origin-left rounded-full bg-violet" style={{ transform: "scaleX(0)" }} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const CARD = ["bg-sun text-ink cut-a md:-rotate-1", "bg-coral text-ink cut-c md:translate-y-8 md:rotate-1", "bg-lilac text-ink cut-b md:rotate-[0.6deg]", "bg-mint text-ink cut-d md:translate-y-8 md:-rotate-1"];

function Earlier() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section ref={root} data-solid aria-labelledby="earlier-title" className="tear-t relative z-[3] bg-ink py-20 md:py-28">
      <Tear side="top" seed={27} line="#fff3dd" className="text-ink" />
      <div className="gutter">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Shout id="earlier-title" text="Earlier" accent="builds" className="text-huge" />
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn btn-cream">
            <Github className="h-4 w-4" aria-hidden /> All repositories on GitHub
          </a>
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 md:pb-10 xl:grid-cols-4">
          {archive.map((a, i) => (
            <li key={a.title} data-reveal>
              <a
                href={a.github}
                target="_blank"
                rel="noopener noreferrer"
                className={cn("group flex h-full min-h-[290px] flex-col p-7 pb-9 transition-transform duration-500 [transition-timing-function:var(--spring)] hover:!rotate-0 hover:scale-[1.03]", CARD[i % CARD.length])}
              >
                <ArrowUpRight className="h-9 w-9 self-end transition-transform duration-500 [transition-timing-function:var(--spring)] group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={2.6} aria-hidden />
                <span className="shout mt-auto pt-6 text-[2.1rem] leading-[1.02]">{a.title}</span>
                <span className="mt-3 leading-snug">{a.detail}</span>
                <span className="mt-4 text-[0.92rem] font-bold leading-snug">{a.stack.join(", ")}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Projects() {
  return (
    <>
      <Picker />
      <Earlier />
    </>
  );
}
