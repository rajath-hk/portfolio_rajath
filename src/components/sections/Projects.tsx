import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Github } from "lucide-react";
import { archive, projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { BrowserFrame, PipelineDiagram, StackList, StatusBadge } from "@/components/projects/ProjectBits";
import { TiltCard } from "@/components/ui-kit/TiltCard";
import { gsap, useReducedMotion, useReveal } from "@/lib/motion";

const [memograph, campusquiz, vpl] = projects;

/** Animate a PipelineDiagram's stages inside `scope`; returns the timeline for scrubbing. */
function pipelineTimeline(scope: Element, axis: "x" | "y") {
  const tl = gsap.timeline({ defaults: { ease: "none" } });
  const stages = scope.querySelectorAll("[data-stage]");
  tl.fromTo(scope.querySelector("[data-stage-line]"), axis === "x" ? { scaleX: 0 } : { scaleY: 0 }, axis === "x" ? { scaleX: 1, duration: 1 } : { scaleY: 1, duration: 1 }, 0);
  stages.forEach((stage, i) => {
    tl.fromTo(stage, { opacity: 0.25 }, { opacity: 1, duration: 0.15 }, (i / Math.max(stages.length - 1, 1)) * 0.9);
  });
  return tl;
}

function FeaturedMemoGraph() {
  return (
    <div data-featured className="relative flex flex-col justify-center py-20 lg:min-h-[100svh] lg:py-16">
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="text-sm text-cyan">Featured project</p>
            <h3 className="mt-3 font-display text-display-lg font-bold">{memograph.title}</h3>
            <p className="mt-5 text-xl text-paper/85">{memograph.tagline}</p>
            <p className="mt-4 text-paper/65">{memograph.summary}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <StatusBadge status={memograph.status} />
              <span className="text-sm text-haze">
                {memograph.kind}, {memograph.year}
              </span>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/projects/${memograph.slug}`} className="btn btn-primary">
                Read the case study
              </Link>
              {memograph.github && (
                <a href={memograph.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  <Github className="h-4 w-4" aria-hidden /> Source code
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <TiltCard className="rounded-3xl" max={4}>
              <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-panel/80 p-6 md:p-10">
                <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(69,224,238,0.18),transparent)]" />
                <p className="text-sm text-haze">How MemoGraph works, all on your own machine</p>
                <PipelineDiagram project={memograph} className="mt-10" />
                <div className="mt-12 grid gap-4 border-t border-white/[0.06] pt-8 sm:grid-cols-3">
                  {[
                    ["Local only", "No cloud calls, no telemetry"],
                    ["Cited answers", "Every answer links to its source"],
                    ["Reviewed memory", "Nothing is saved without your approval"],
                  ].map(([t, d]) => (
                    <div key={t}>
                      <p className="font-display font-semibold">{t}</p>
                      <p className="mt-1 text-sm text-paper/60">{d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </TiltCard>
            <StackList stack={memograph.stack} className="mt-6" />
          </div>
        </div>
      </div>
    </div>
  );
}

function RailPanel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <article className={`relative w-full shrink-0 lg:h-[min(640px,calc(100svh-8rem))] lg:w-[min(78vw,1080px)] ${className}`}>{children}</article>;
}

function CampusQuizPanel() {
  const [, hero, second] = campusquiz.screenshots;
  return (
    <RailPanel>
      <TiltCard className="h-full rounded-3xl" max={3}>
        <div className="grid h-full gap-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-panel/70 p-6 md:p-10 lg:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={campusquiz.status} />
            </div>
            <h3 className="mt-5 font-display text-display-md font-bold">{campusquiz.title}</h3>
            <p className="mt-3 text-lg text-paper/85">{campusquiz.tagline}</p>
            <ul className="mt-6 space-y-2 text-[0.95rem] text-paper/70">
              {campusquiz.features.slice(3, 6).map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-volt" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <StackList stack={campusquiz.stack.slice(0, 6)} />
              <Link to={`/projects/${campusquiz.slug}`} className="btn btn-ghost mt-6">
                Read the case study
              </Link>
            </div>
          </div>
          <div className="relative min-h-[300px] lg:min-h-0">
            <figure data-img-reveal className="relative z-10 [transform:translateZ(40px)]">
              <BrowserFrame label="CampusQuiz, question import">
                <img src={hero.src} alt={hero.alt} width={hero.width} height={hero.height} loading="lazy" decoding="async" className="block h-auto w-full" />
              </BrowserFrame>
            </figure>
            <figure data-img-reveal className="absolute -bottom-2 -left-6 z-20 hidden w-[58%] xl:block [transform:translateZ(80px)]">
              <BrowserFrame label="Staff sign-in">
                <img src={second.src} alt={second.alt} width={second.width} height={second.height} loading="lazy" decoding="async" className="block h-auto w-full" />
              </BrowserFrame>
            </figure>
          </div>
        </div>
      </TiltCard>
    </RailPanel>
  );
}

function VplPanel() {
  return (
    <RailPanel>
      <TiltCard className="h-full rounded-3xl" max={3}>
        <div className="grid h-full gap-10 overflow-hidden rounded-3xl border border-white/[0.08] bg-panel/70 p-6 md:p-10 lg:grid-cols-[1fr_1fr]">
          <div className="flex flex-col">
            <StatusBadge status={vpl.status} className="self-start" />
            <h3 className="mt-5 font-display text-display-md font-bold">{vpl.title}</h3>
            <p className="mt-3 text-lg text-paper/85">{vpl.tagline}</p>
            <p className="mt-4 text-[0.95rem] text-paper/65">{vpl.summary}</p>
            <div className="mt-auto pt-8">
              <StackList stack={vpl.stack.slice(0, 6)} />
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to={`/projects/${vpl.slug}`} className="btn btn-ghost">
                  Read the case study
                </Link>
                {vpl.github && (
                  <a href={vpl.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                    <Github className="h-4 w-4" aria-hidden /> Source
                  </a>
                )}
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-night/60 p-6">
            <p className="text-sm text-haze">Assignment flow</p>
            <PipelineDiagram project={vpl} orientation="vertical" className="mt-6" />
            <p className="mt-8 border-t border-white/[0.06] pt-5 text-sm text-paper/60">
              Runs Python, JavaScript, TypeScript, Java, C, C++, Rust and Go.
            </p>
          </div>
        </div>
      </TiltCard>
    </RailPanel>
  );
}

function ArchivePanel() {
  return (
    <RailPanel className="lg:w-[min(60vw,760px)]">
      <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] p-6 md:p-10">
        <h3 className="font-display text-2xl font-semibold">Earlier work</h3>
        <ul className="mt-6 divide-y divide-white/[0.06] border-y border-white/[0.06]">
          {archive.map((a) => (
            <li key={a.title}>
              <a href={a.github} target="_blank" rel="noopener noreferrer" className="group flex items-start justify-between gap-6 py-5">
                <span>
                  <span className="font-display text-lg font-semibold transition-colors group-hover:text-cyan">{a.title}</span>
                  <span className="mt-1 block text-sm text-paper/60">{a.detail}</span>
                  <span className="mt-2 block text-xs text-haze">{a.stack.join(", ")}</span>
                </span>
                <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-haze transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan" aria-label="Opens GitHub" />
              </a>
            </li>
          ))}
        </ul>
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-auto self-start">
          <Github className="h-4 w-4" aria-hidden /> All repositories on GitHub
        </a>
      </div>
    </RailPanel>
  );
}

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useReveal(root);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const mm = gsap.matchMedia();

    // Desktop: pin the MemoGraph feature while its pipeline draws, then run the rail sideways.
    mm.add("(min-width: 1024px)", () => {
      const featured = el.querySelector("[data-featured]")!;
      const diagram = featured.querySelector("[role=figure]")!;
      const tl = pipelineTimeline(diagram, "x");
      gsap.timeline({
        scrollTrigger: { trigger: featured, start: "top top", end: "+=90%", pin: true, scrub: 0.6 },
      }).add(tl);

      const rail = el.querySelector<HTMLElement>("[data-rail]")!;
      const track = el.querySelector<HTMLElement>("[data-track]")!;
      const distance = () => track.scrollWidth - window.innerWidth;
      gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: rail,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      // Screenshots unmask as the rail arrives.
      gsap.fromTo(
        rail.querySelectorAll("[data-img-reveal]"),
        { clipPath: "inset(0 0 100% 0)" },
        { clipPath: "inset(0 0 0% 0)", duration: 1.2, ease: "expo.out", stagger: 0.2, scrollTrigger: { trigger: rail, start: "top 70%" } },
      );
    });

    // Small screens: no pinning; the diagrams draw as they pass.
    mm.add("(max-width: 1023px)", () => {
      el.querySelectorAll("[role=figure]").forEach((diagram) => {
        const tl = pipelineTimeline(diagram, "y");
        gsap.timeline({ scrollTrigger: { trigger: diagram, start: "top 80%", end: "bottom 55%", scrub: 0.5 } }).add(tl);
      });
    });

    return () => mm.revert();
  }, [reduced]);

  return (
    <section ref={root} id="projects" aria-labelledby="projects-title" className="relative border-t border-white/[0.06] pt-24 md:pt-36">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-12">
          <h2 id="projects-title" className="font-display text-display-lg font-semibold lg:col-span-6" data-reveal>
            What I have built
          </h2>
          <p className="max-w-[34rem] self-end text-lg text-paper/70 lg:col-span-5 lg:col-start-8" data-reveal>
            Three recent projects, each solving a problem I could see around me. Every claim here is checked against the
            project's own code and tests.
          </p>
        </div>
      </div>

      <FeaturedMemoGraph />

      <div data-rail className="relative overflow-hidden py-16 lg:flex lg:h-[100svh] lg:items-center lg:py-0">
        <div data-track className="container flex flex-col gap-8 lg:w-max lg:max-w-none lg:flex-row lg:items-stretch lg:gap-10 lg:pl-[max(2.5rem,calc((100vw-1320px)/2+2.5rem))] lg:pr-[10vw]">
          <CampusQuizPanel />
          <VplPanel />
          <ArchivePanel />
        </div>
      </div>
    </section>
  );
}
