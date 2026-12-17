import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SignalTrace } from "@/components/ui-kit/SignalTrace";
import { ArrowUpRight, Github } from "lucide-react";
import { archive, projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { BrowserFrame, PipelineDiagram, StackList, StatusBadge } from "@/components/projects/ProjectBits";
import { TiltCard } from "@/components/ui-kit/TiltCard";
import { gsap, useReducedMotion, useReveal } from "@/lib/motion";
import { ProjectLink } from "@/lib/transition";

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
  const askShot = memograph.screenshots[0];
  return (
    <div data-featured data-project-card className="relative flex flex-col justify-center py-20 lg:min-h-[100svh] lg:py-16">
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="kicker">Featured / 2026</p>
            <h3 data-vt-title className="mt-3 text-display-lg font-medium">
              {memograph.title}
            </h3>
            <p className="mt-5 text-xl text-paper/85">{memograph.tagline}</p>
            <p className="mt-4 text-paper/65">{memograph.summary}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <StatusBadge status={memograph.status} />
              <span className="text-sm text-haze">
                {memograph.kind}, {memograph.year}
              </span>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ProjectLink to={`/projects/${memograph.slug}`} className="btn btn-primary">
                Read the case study
              </ProjectLink>
              {memograph.github && (
                <a href={memograph.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  <Github className="h-4 w-4" aria-hidden /> Source code
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            {/* On large screens the card turns over (in 3D) from the pipeline to the real app once the pipeline has drawn. */}
            <div data-flip className="relative [perspective:1800px]">
              <div data-flip-inner className="relative [transform-style:preserve-3d]">
                <div data-flip-front className="[backface-visibility:hidden]">
            <TiltCard className="rounded-[20px]" max={4}>
              <div className="relative overflow-hidden rounded-[20px] border border-paper/[0.08] bg-panel/80 p-6 md:p-10">
                <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-paper/25 to-transparent" />
                <p className="text-sm text-haze">How MemoGraph works, all on your own machine</p>
                <PipelineDiagram project={memograph} className="mt-10" />
                <div className="mt-12 grid gap-4 border-t border-paper/[0.06] pt-8 sm:grid-cols-3">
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
                </div>
                <figure data-flip-back className="mt-6 flex flex-col [backface-visibility:hidden]">
                  <BrowserFrame label="MemoGraph, Ask your archive" className="flex min-h-0 flex-1 flex-col">
                    <img
                      src={askShot.src}
                      alt={askShot.alt}
                      width={askShot.width}
                      height={askShot.height}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-full min-h-0 flex-1 object-cover object-top"
                    />
                  </BrowserFrame>
                  <figcaption className="mt-3 text-sm text-haze">{askShot.caption}</figcaption>
                </figure>
              </div>
            </div>
            <StackList stack={memograph.stack} className="mt-6" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * MemoGraph's knowledge graph as a full-width product shot. It starts as a
 * small inset window and grows to the full frame while it scrolls past, the
 * way a product page brings its hero image forward.
 */
function ProductShot() {
  const shot = memograph.screenshots[1];
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      // Created before the pinned feature above it, so refresh after the pins have added their spacing.
      const st = { trigger: el, start: "top bottom", end: "center center", scrub: true, refreshPriority: -1 };
      gsap.fromTo("[data-shot-frame]", { scale: 0.72, clipPath: "inset(0% 0% 0% 0% round 28px)", y: 60 }, { scale: 1, clipPath: "inset(0% 0% 0% 0% round 14px)", y: 0, ease: "none", scrollTrigger: st });
      gsap.fromTo("[data-shot-img]", { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: st });
      gsap.fromTo("[data-shot-caption] > *", { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.1, scrollTrigger: { trigger: el, start: "center 75%", toggleActions: "play none none reverse", refreshPriority: -1 } });
    }, el);
    return () => ctx.revert();
  }, [reduced]);
  return (
    <div ref={root} className="container pb-20 lg:pb-28">
      <figure>
        <div data-shot-frame className="overflow-hidden rounded-[14px] border border-paper/10 bg-panel shadow-[0_60px_120px_-40px_rgba(0,0,0,0.9)] will-change-transform">
          <img
            data-shot-img
            src={shot.src}
            alt={shot.alt}
            width={shot.width}
            height={shot.height}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full origin-center"
          />
        </div>
        <figcaption data-shot-caption className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
          <span className="text-paper/80">{shot.caption}</span>
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-haze">MemoGraph / Knowledge graph</span>
        </figcaption>
      </figure>
    </div>
  );
}

function RailPanel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <article
      data-project-card
      data-rail-panel
      className={`relative w-[86vw] max-w-[560px] shrink-0 snap-center lg:h-[min(640px,calc(100svh-8rem))] lg:w-[min(78vw,1080px)] lg:max-w-none ${className}`}
    >
      {children}
    </article>
  );
}

function CampusQuizPanel() {
  const [, hero, second] = campusquiz.screenshots;
  return (
    <RailPanel>
      <TiltCard className="h-full rounded-[20px]" max={3}>
        <div className="grid h-full gap-8 overflow-hidden rounded-[20px] border border-paper/[0.08] bg-panel/80 backdrop-blur-[2px] p-6 md:p-10 lg:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={campusquiz.status} />
            </div>
            <h3 data-vt-title className="mt-5 text-display-md font-medium">
              {campusquiz.title}
            </h3>
            <p className="mt-3 text-lg text-paper/85">{campusquiz.tagline}</p>
            <ul className="mt-6 hidden space-y-2 text-[0.95rem] text-paper/70 sm:block">
              {campusquiz.features.slice(3, 6).map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-silver" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <StackList stack={campusquiz.stack.slice(0, 6)} />
              <ProjectLink to={`/projects/${campusquiz.slug}`} className="btn btn-ghost mt-6">
                Read the case study
              </ProjectLink>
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
  const [vplEditor, vplTeacher] = vpl.screenshots;
  return (
    <RailPanel>
      <TiltCard className="h-full rounded-[20px]" max={3}>
        <div className="grid h-full gap-8 overflow-hidden rounded-[20px] border border-paper/[0.08] bg-panel/80 backdrop-blur-[2px] p-6 md:p-10 lg:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col">
            <StatusBadge status={vpl.status} className="self-start" />
            <h3 data-vt-title className="mt-5 text-display-md font-medium">
              {vpl.title}
            </h3>
            <p className="mt-3 text-lg text-paper/85">{vpl.tagline}</p>
            <p className="mt-4 text-[0.95rem] text-paper/65">
              Monaco editor in the browser, code runs in Python, JavaScript, TypeScript, Java, C, C++, Rust and Go.
            </p>
            <div className="mt-auto pt-8">
              <StackList stack={vpl.stack.slice(0, 4)} />
              <div className="mt-6 flex flex-wrap gap-3">
                <ProjectLink to={`/projects/${vpl.slug}`} className="btn btn-ghost">
                  Read the case study
                </ProjectLink>
                {vpl.github && (
                  <a href={vpl.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                    <Github className="h-4 w-4" aria-hidden /> Source
                  </a>
                )}
              </div>
            </div>
          </div>
          <div className="relative min-h-[200px] lg:min-h-0">
            <figure data-img-reveal className="relative z-10 [transform:translateZ(40px)]">
              <BrowserFrame label="Student workspace">
                <img src={vplEditor.src} alt={vplEditor.alt} width={vplEditor.width} height={vplEditor.height} loading="lazy" decoding="async" className="block h-auto w-full" />
              </BrowserFrame>
            </figure>
            <figure data-img-reveal className="absolute -bottom-2 -right-4 z-20 hidden w-[62%] xl:block [transform:translateZ(80px)]">
              <BrowserFrame label="Teacher view">
                <img src={vplTeacher.src} alt={vplTeacher.alt} width={vplTeacher.width} height={vplTeacher.height} loading="lazy" decoding="async" className="block h-auto w-full" />
              </BrowserFrame>
            </figure>
          </div>
        </div>
      </TiltCard>
    </RailPanel>
  );
}

const RAIL_LABELS = [campusquiz.title, vpl.title, "Earlier work"];

/** Position dots for the swipeable project carousel on small screens. */
function RailDots() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const track = document.querySelector<HTMLElement>("[data-track]");
    if (!track) return;
    const onScroll = () => {
      const panels = Array.from(track.querySelectorAll<HTMLElement>("[data-rail-panel]"));
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      panels.forEach((p, i) => {
        if (Math.abs(p.offsetLeft + p.offsetWidth / 2 - mid) < Math.abs(panels[best].offsetLeft + panels[best].offsetWidth / 2 - mid)) best = i;
      });
      setActive(best);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);
  const show = (i: number) => {
    const track = document.querySelector<HTMLElement>("[data-track]");
    const panel = track?.querySelectorAll<HTMLElement>("[data-rail-panel]")[i];
    if (track && panel) track.scrollTo({ left: panel.offsetLeft - (track.clientWidth - panel.offsetWidth) / 2, behavior: "smooth" });
  };
  return (
    <div className="mt-6 flex justify-center gap-1 lg:hidden">
      {RAIL_LABELS.map((label, i) => (
        <button
          key={label}
          type="button"
          onClick={() => show(i)}
          aria-label={`Show ${label}`}
          aria-current={active === i ? "true" : undefined}
          className="grid h-11 w-11 place-items-center"
        >
          <span
            aria-hidden
            className={`block h-2 rounded-full transition-all duration-500 ${active === i ? "w-7 bg-steel" : "w-2 bg-paper/45"}`}
          />
        </button>
      ))}
    </div>
  );
}

function ArchivePanel() {
  return (
    <RailPanel className="lg:w-[min(60vw,760px)]">
      <div className="flex h-full flex-col overflow-hidden rounded-[20px] border border-paper/[0.08] p-6 md:p-10">
        <h3 className="text-2xl font-medium tracking-[-0.02em]">Earlier work</h3>
        <ul className="mt-6 divide-y divide-white/[0.06] border-y border-paper/[0.06]">
          {archive.map((a) => (
            <li key={a.title}>
              <a href={a.github} target="_blank" rel="noopener noreferrer" className="group flex items-start justify-between gap-6 py-5">
                <span>
                  <span className="text-lg font-medium tracking-[-0.02em] transition-colors group-hover:text-steel">{a.title}</span>
                  <span className="mt-1 block text-sm text-paper/60">{a.detail}</span>
                  <span className="mt-2 block text-xs text-haze">{a.stack.join(", ")}</span>
                </span>
                <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-haze transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-steel" aria-label="Opens GitHub" />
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
      const inner = featured.querySelector("[data-flip-inner]")!;
      const back = featured.querySelector("[data-flip-back]")!;
      // Put the screenshot on the back of the card.
      gsap.set(back, { position: "absolute", inset: 0, marginTop: 0, rotateY: 180 });
      const tl = pipelineTimeline(diagram, "x");
      gsap
        .timeline({
          scrollTrigger: { trigger: featured, start: "top top", end: "+=170%", pin: true, scrub: 0.6 },
        })
        .add(tl)
        .to(inner, { rotateY: 180, duration: 0.9, ease: "power2.inOut" }, "+=0.2")
        .to({}, { duration: 0.3 });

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
    <section ref={root} id="projects" aria-labelledby="projects-title" className="relative pt-28 md:pt-40">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="kicker" data-reveal>
              03 / Projects
            </p>
            <h2 id="projects-title" className="text-display-lg font-medium" data-reveal>
              Software, <span className="serif-accent">built to be used</span>
              <SignalTrace />
            </h2>
          </div>
          <p className="max-w-[34rem] self-end text-lg text-paper/70 lg:col-span-5 lg:col-start-8" data-reveal>
            Three recent projects, each solving a problem I could see around me. Every claim here is checked against the
            project's own code and tests.
          </p>
        </div>
      </div>

      <FeaturedMemoGraph />
      <ProductShot />

      <div data-rail className="relative overflow-hidden py-16 lg:flex lg:h-[100svh] lg:items-center lg:py-0">
        <div
          data-track
          aria-label="More projects"
          className="flex snap-x snap-mandatory items-start gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] sm:scroll-px-8 sm:px-8 lg:w-max lg:snap-none lg:items-stretch lg:gap-10 lg:overflow-visible lg:pb-0 lg:pl-[max(2.5rem,calc((100vw-1320px)/2+2.5rem))] lg:pr-[10vw] [&::-webkit-scrollbar]:hidden"
        >
          <CampusQuizPanel />
          <VplPanel />
          <ArchivePanel />
        </div>
        <RailDots />
      </div>
    </section>
  );
}
