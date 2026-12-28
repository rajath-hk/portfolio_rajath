import { useEffect, useLayoutEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Github } from "lucide-react";
import Sky from "@/components/layout/Sky";
import { PipelineStrip, StatusBadge } from "@/components/projects/ProjectBits";
import { ScreenWalkthrough } from "@/components/projects/ScreenWalkthrough";
import { Burst, LaptopFrame, Shout, Tear } from "@/components/ui-kit/Comic";
import { getProject, projects } from "@/data/projects";
import { usePageMeta } from "@/lib/meta";
import { gsap, useReducedMotion, useRefreshOnLoad, useReveal } from "@/lib/motion";
import { ProjectLink, consumeTransitionArrival } from "@/lib/transition";
import { useWorldInput } from "@/lib/worldInput";
import NotFound from "./NotFound";

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = getProject(slug);
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const index = project ? projects.indexOf(project) : -1;
  useReveal(root);
  useWorldInput();
  useRefreshOnLoad();
  usePageMeta({
    title: project ? `${project.title} | Rajath Hegde` : "Page not found | Rajath Hegde",
    description: project?.summary,
  });

  // The same sky this project has in the picker on the home page.
  useEffect(() => {
    if (index < 0) return;
    document.documentElement.dataset.sky = `project-${index}`;
    return () => {
      delete document.documentElement.dataset.sky;
    };
  }, [index]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced || !project) return;
    // Arriving through a view transition, the title has already moved into place.
    const morphed = consumeTransitionArrival();
    const ctx = gsap.context(() => {
      if (!morphed) gsap.from("[data-detail-title] > *", { yPercent: 112, rotate: 5, transformOrigin: "0 100%", duration: 0.9, ease: "back.out(1.4)" });
      gsap.from("[data-detail-fade]", { opacity: 0, y: 26, duration: 0.7, ease: "back.out(1.5)", delay: 0.2, stagger: 0.07 });
      gsap.from("[data-detail-laptop]", { y: 140, rotate: 7, opacity: 0, duration: 1.1, ease: "back.out(1.3)", delay: 0.15 });
      gsap.to("[data-detail-laptop-drift]", { yPercent: -9, ease: "none", scrollTrigger: { trigger: el, start: 0, end: "+=900", scrub: true } });
    }, el);
    return () => ctx.revert();
  }, [reduced, project]);

  if (!project) return <NotFound />;

  const next = projects[(index + 1) % projects.length];
  const cover = project.screenshots[0];

  return (
    <article ref={root} className="relative overflow-x-clip">
      <Sky />
      <header className="gutter relative z-[2] grid items-center gap-x-10 gap-y-24 pb-32 pt-24 md:pt-32 lg:min-h-[96svh] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:pb-40">
        <div>
          <Link to="/#projects" className="link inline-flex min-h-[44px] items-center gap-2 font-bold">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All projects
          </Link>
          <h1
            data-detail-title
            style={{ viewTransitionName: "project-title" } as React.CSSProperties}
            className="shout mt-3 overflow-hidden pt-[0.03em] text-title"
          >
            <span className="block">{project.title}</span>
          </h1>
          <p data-detail-fade className="mt-4 max-w-[34rem] text-xl font-semibold leading-snug md:text-2xl md:leading-snug">
            {project.tagline}
          </p>
          <div data-detail-fade className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <StatusBadge status={project.status} />
            <span className="font-semibold">
              {project.kind}, {project.year}
            </span>
          </div>
          <div data-detail-fade className="mt-7">
            {project.github ? (
              <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn btn-sun">
                <Github className="h-4 w-4" aria-hidden /> Read the code
              </a>
            ) : (
              <p className="max-w-[28rem]">{project.githubNote}</p>
            )}
          </div>
        </div>
        <div data-detail-laptop-drift className="relative">
          <div data-detail-laptop className="relative mx-auto w-[92%] max-w-[680px]">
            <Burst className="absolute left-1/2 top-1/2 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 [&>svg]:scale-y-[0.86]" spikes={15} />
            <LaptopFrame className="relative rotate-[-3deg]">
              <img src={cover.src} alt={cover.alt} width={cover.width} height={cover.height} decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
            </LaptopFrame>
          </div>
        </div>
      </header>

      <div className="on-light relative z-[3] bg-cream py-16 text-ink md:py-24">
        <Tear side="top" seed={index + 51} className="text-cream" />
        <div className="gutter">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
            <div>
              <h2 className="sr-only">Overview</h2>
              <p className="text-[clamp(1.35rem,2vw,1.75rem)] font-bold leading-[1.3]" data-reveal>
                {project.summary}
              </p>
              <p className="mt-5 max-w-[40rem] text-lg" data-reveal>
                {project.statusNote}
              </p>
            </div>
            <div data-reveal>
              <h2 className="text-lg font-extrabold">Built with</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.stack.map((s) => (
                  <li key={s} className="rounded-full bg-ink px-3.5 py-1.5 text-[0.95rem] font-bold text-cream">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <section className="mt-20 md:mt-28" aria-labelledby="arch-title">
            <Shout id="arch-title" text="How it" accent="works" accentClass="text-violet" className="text-big" />
            <PipelineStrip project={project} className="mt-8 lg:pb-6" />
          </section>

          {project.screenshots.length > 0 && (
            <section className="mt-20 md:mt-28" aria-labelledby="shots-title">
              <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
                <Shout id="shots-title" text="On" accent="screen" accentClass="text-violet" className="text-big" />
                {project.screensNote && <p data-reveal>{project.screensNote}</p>}
              </div>
              <ScreenWalkthrough project={project} />
            </section>
          )}
        </div>
      </div>

      <div className="relative z-[3] bg-ink py-20 md:py-28">
        <Tear side="top" seed={index + 61} line="#fff3dd" className="text-ink" />
        <div className="gutter grid gap-16 lg:grid-cols-2 lg:gap-14">
          {(
            [
              ["features-title", "Key", "features", project.features, "#ffc93c"],
              ["eng-title", "Engineering", "notes", project.engineering, "#35c48f"],
            ] as const
          ).map(([id, text, accent, list, color]) => (
            <section key={id} aria-labelledby={id}>
              <Shout id={id} text={text} accent={accent} className="text-big" />
              <ul className="mt-7 space-y-4">
                {list.map((f) => (
                  <li key={f} className="flex gap-4 text-lg leading-snug" data-reveal>
                    <svg viewBox="-10 -10 20 20" className="mt-1 h-5 w-5 shrink-0" aria-hidden>
                      <path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z" fill={color} />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <div data-project-card className="relative z-[3] bg-ink pb-16 md:pb-20">
        <div className="gutter">
          <ProjectLink
            to={`/projects/${next.slug}`}
            className="cut-c group grid items-center gap-8 overflow-hidden bg-violet p-8 md:grid-cols-[1fr_minmax(0,340px)] md:p-12"
          >
            <span>
              <span className="text-lg font-bold">Next project</span>
              <span data-vt-title className="shout mt-1 block text-title transition-colors duration-300 group-hover:text-sun">
                {next.title}
              </span>
            </span>
            <LaptopFrame className="mx-3 rotate-3 transition-transform duration-700 [transition-timing-function:var(--spring)] group-hover:-rotate-2 group-hover:scale-105 [&>div:first-child]:bg-ink [&>div:last-child]:bg-[#2b1d5e]">
              <img src={next.screenshots[0].src} alt="" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
            </LaptopFrame>
          </ProjectLink>
        </div>
      </div>
    </article>
  );
}
