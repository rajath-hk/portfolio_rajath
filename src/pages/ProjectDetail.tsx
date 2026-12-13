import { useLayoutEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Github } from "lucide-react";
import { getProject, projects } from "@/data/projects";
import { PipelineDiagram, StackList, StatusBadge } from "@/components/projects/ProjectBits";
import { ScreenWalkthrough } from "@/components/projects/ScreenWalkthrough";
import { usePageMotion } from "@/lib/pageMotion";
import { gsap, useReducedMotion, useRefreshOnLoad, useReveal } from "@/lib/motion";
import { usePageMeta } from "@/lib/meta";
import { ProjectLink, consumeTransitionArrival } from "@/lib/transition";
import NotFound from "./NotFound";

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = getProject(slug);
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useReveal(root);
  usePageMotion();
  useRefreshOnLoad();
  usePageMeta({
    title: project ? `${project.title} | Rajath Hegde` : "Page not found | Rajath Hegde",
    description: project?.summary,
  });

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced || !project) return;
    // Arriving through a view transition, the title has already morphed into place.
    const morphed = consumeTransitionArrival();
    const ctx = gsap.context(() => {
      if (!morphed) gsap.from("[data-detail-title] > *", { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.08 });
      gsap.from("[data-detail-fade]", { opacity: 0, y: 20, duration: 1, ease: "expo.out", delay: 0.3, stagger: 0.08 });
      el.querySelectorAll("[data-shot]").forEach((shot) => {
        gsap.fromTo(
          shot,
          { clipPath: "inset(12% 6% 12% 6% round 16px)", scale: 0.96 },
          { clipPath: "inset(0% 0% 0% 0% round 16px)", scale: 1, ease: "none", scrollTrigger: { trigger: shot, start: "top 90%", end: "top 40%", scrub: true } },
        );
      });
      const diagram = el.querySelector("[role=figure]");
      if (diagram) {
        gsap.fromTo(diagram.querySelectorAll("[data-stage]"), { opacity: 0.2, y: 10 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: diagram, start: "top 75%" } });
      }
    }, el);
    return () => ctx.revert();
  }, [reduced, project]);

  if (!project) return <NotFound />;

  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];

  return (
    <article
      ref={root}
      className="relative overflow-x-clip pb-24 pt-28 md:pt-36"
      style={{ "--accent": project.accent } as React.CSSProperties}
    >
      {/* Ambient light in the project's own accent colour. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div data-depth style={{ "--d": -30 } as React.CSSProperties} className="absolute -right-[20vw] -top-[25vh] h-[80vh] w-[80vw]">
          <div
            data-accent-glow
            className="h-full w-full rounded-full opacity-[0.16] blur-[40px]"
            style={{ background: "radial-gradient(closest-side, var(--accent), transparent)" }}
          />
        </div>
        <div data-depth style={{ "--d": 20 } as React.CSSProperties} className="absolute -bottom-[30vh] -left-[25vw] h-[70vh] w-[70vw]">
          <div className="h-full w-full rounded-full opacity-[0.08] blur-[40px]" style={{ background: "radial-gradient(closest-side, var(--accent), transparent)" }} />
        </div>
      </div>
      <div className="container">
        <Link to="/#projects" className="inline-flex items-center gap-2 text-sm text-haze transition-colors hover:text-paper">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All projects
        </Link>

        <header className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1
              data-detail-title
              style={{ viewTransitionName: "project-title" } as React.CSSProperties}
              className="overflow-hidden font-display text-display-xl font-bold [font-variation-settings:'wdth'_88]"
            >
              <span className="block">{project.title}</span>
            </h1>
            <p data-detail-fade className="mt-6 max-w-[40rem] text-xl text-paper/85 md:text-2xl">
              {project.tagline}
            </p>
          </div>
          <dl data-detail-fade className="grid content-end gap-5 text-sm lg:col-span-4">
            <div>
              <dt className="text-haze">Status</dt>
              <dd className="mt-1.5">
                <StatusBadge status={project.status} />
              </dd>
            </div>
            <div>
              <dt className="text-haze">Type</dt>
              <dd className="mt-1 text-paper">
                {project.kind}, {project.year}
              </dd>
            </div>
            <div>
              <dt className="text-haze">Source</dt>
              <dd className="mt-1">
                {project.github ? (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-paper link-underline">
                    <Github className="h-4 w-4" aria-hidden /> github.com/{project.github.replace("https://github.com/", "")}
                  </a>
                ) : (
                  <span className="text-paper/70">{project.githubNote}</span>
                )}
              </dd>
            </div>
          </dl>
        </header>

        <div className="mt-16 grid gap-12 border-t border-white/[0.06] pt-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold" data-reveal>
              Overview
            </h2>
            <p className="mt-4 text-lg text-paper/75" data-reveal>
              {project.summary}
            </p>
            <p className="mt-4 text-paper/60" data-reveal>
              {project.statusNote}
            </p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9" data-reveal>
            <h2 className="font-display text-lg font-semibold">Built with</h2>
            <StackList stack={project.stack} className="mt-4" />
          </div>
        </div>

        <section className="mt-20" aria-labelledby="arch-title">
          <h2 id="arch-title" className="font-display text-2xl font-semibold" data-reveal>
            How it works
          </h2>
          <div className="mt-8 rounded-3xl border border-white/[0.07] bg-panel/60 p-6 md:p-10" data-reveal>
            <PipelineDiagram project={project} />
          </div>
        </section>

        {project.screenshots.length > 0 && (
          <section className="mt-20" aria-labelledby="shots-title">
            <h2 id="shots-title" className="font-display text-2xl font-semibold" data-reveal>
              Screens
            </h2>
            {project.screensNote && (
              <p className="mt-2 text-sm text-haze" data-reveal>
                {project.screensNote}
              </p>
            )}
            <ScreenWalkthrough project={project} />
          </section>
        )}

        <div className="mt-20 grid gap-14 lg:grid-cols-2">
          <section aria-labelledby="features-title">
            <h2 id="features-title" className="font-display text-2xl font-semibold" data-reveal>
              Key features
            </h2>
            <ul className="mt-6 divide-y divide-white/[0.06] border-y border-white/[0.06]">
              {project.features.map((f) => (
                <li key={f} className="flex gap-4 py-4 text-paper/80" data-reveal>
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: project.accent }} aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="eng-title">
            <h2 id="eng-title" className="font-display text-2xl font-semibold" data-reveal>
              Engineering notes
            </h2>
            <ul className="mt-6 divide-y divide-white/[0.06] border-y border-white/[0.06]">
              {project.engineering.map((f) => (
                <li key={f} className="flex gap-4 py-4 text-paper/80" data-reveal>
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/30" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div data-project-card data-reveal className="mt-24 border-t border-white/[0.06] pt-10">
          <ProjectLink to={`/projects/${next.slug}`} className="group block">
            <span className="text-sm text-haze">Next project</span>
            <span data-vt-title className="mt-2 block font-display text-display-lg font-bold transition-colors duration-500 group-hover:text-cyan">
              {next.title}
            </span>
          </ProjectLink>
        </div>
      </div>
    </article>
  );
}
