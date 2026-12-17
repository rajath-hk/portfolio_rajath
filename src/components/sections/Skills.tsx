import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SignalTrace } from "@/components/ui-kit/SignalTrace";
import { SkillSystem } from "./SkillSystem";
import { Link } from "react-router-dom";
import { skillGroups } from "@/data/skills";
import { projects } from "@/data/projects";
import { gsap, useMediaQuery, useReducedMotion, useReveal } from "@/lib/motion";
import { cn } from "@/lib/utils";

const usedId = (group: string, name: string) => `${group}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-used`;

type Focus = { kind: "skill"; name: string; usedIn: string[] } | { kind: "project"; slug: string } | null;

export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const [focus, setFocus] = useState<Focus>(null);
  // Phones show one group at a time behind tabs, so the list stays short.
  const tabbed = !useMediaQuery("(min-width: 768px)");
  const [tab, setTab] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReducedMotion();
  useReveal(root);

  // Mask transition: the light surface grows from an inset, rounded window to full bleed.
  useLayoutEffect(() => {
    const el = root.current?.querySelector("[data-skills-surface]");
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { clipPath: "inset(0% 5% 0% 5% round 40px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 20%", scrub: true } },
      );
    });
    return () => ctx.revert();
  }, [reduced]);

  // A panel that was hidden could not run its scroll reveal: show it fully when its tab opens.
  useEffect(() => {
    if (!tabbed) return;
    const panel = document.getElementById(`skills-panel-${skillGroups[tab].id}`);
    if (panel) gsap.set(panel, { opacity: 1, y: 0, clearProps: "transform" });
  }, [tab, tabbed]);

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const last = skillGroups.length - 1;
    const to = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (to < 0) return;
    e.preventDefault();
    setTab(to);
    tabRefs.current[to]?.focus();
  };

  const projectLit = (slug: string) =>
    focus?.kind === "skill" ? focus.usedIn.includes(slug) : focus?.kind === "project" ? focus.slug === slug : false;
  const skillLit = (usedIn: string[] | undefined) => focus?.kind === "project" && !!usedIn?.includes(focus.slug);
  const dimmed = focus !== null;

  return (
    <section ref={root} id="skills" aria-labelledby="skills-title" className="relative">
      {/* The light surface opens like a window as the section arrives. */}
      <div data-skills-surface className="surface-light section-pad relative">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="kicker" data-reveal>
              02 / Skills
            </p>
            <h2 id="skills-title" className="text-display-lg font-medium" data-reveal>
              A toolkit, <span className="serif-accent">wired</span> to real work
              <SignalTrace />
            </h2>
          </div>
          <p className="max-w-[34rem] self-end text-lg text-paper/70 lg:col-span-5 lg:col-start-8" data-reveal>
            No percentage bars. Every line below is a technology used in a project's own code. Point at a group or a
            project to trace its connections.
          </p>
        </div>

        <div className="mt-16 md:mt-20" data-reveal="fade">
          <SkillSystem />
        </div>

        {/* Project legend: the other end of every connection */}
        <div className="sticky-under-nav sticky z-10 -mx-5 mt-24 bg-night/85 px-5 py-3 md:py-4 backdrop-blur-md md:mx-0 md:rounded-2xl md:border md:border-paper/[0.06] md:px-6" data-reveal="fade">
          <ul className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden" aria-label="Projects">
            <li className="mr-2 shrink-0 text-sm text-haze">Projects</li>
            {projects.map((p) => (
              <li key={p.slug} className="shrink-0">
                <Link
                  to={`/projects/${p.slug}`}
                  onMouseEnter={() => setFocus({ kind: "project", slug: p.slug })}
                  onMouseLeave={() => setFocus(null)}
                  onFocus={() => setFocus({ kind: "project", slug: p.slug })}
                  onBlur={() => setFocus(null)}
                  className={cn(
                    "inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm transition-[border-color,background-color,opacity] md:min-h-[36px] duration-300",
                    projectLit(p.slug) ? "border-transparent bg-paper/10 text-paper" : "border-paper/10 text-paper/80",
                    dimmed && !projectLit(p.slug) && "opacity-50",
                  )}
                >
                  <span className="h-2 w-2 rounded-full ring-1 ring-paper/25" style={{ background: p.accent }} aria-hidden />
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {tabbed && (
          <div role="tablist" aria-label="Skill groups" className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {skillGroups.map((group, i) => (
              <button
                key={group.id}
                ref={(el) => (tabRefs.current[i] = el)}
                type="button"
                role="tab"
                id={`skills-tab-${group.id}`}
                aria-selected={tab === i}
                aria-controls={`skills-panel-${group.id}`}
                tabIndex={tab === i ? 0 : -1}
                onClick={() => setTab(i)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cn(
                  "min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 text-sm transition-colors duration-300",
                  tab === i ? "bg-paper text-night" : "border border-paper/10 text-paper/80",
                )}
              >
                {group.title}
              </button>
            ))}
          </div>
        )}

        <div className={cn("grid gap-x-10 gap-y-14 md:grid-cols-2 xl:grid-cols-3", tabbed ? "mt-8" : "mt-12")}>
          {skillGroups.map((group, gi) => (
            <div
              key={group.id}
              data-reveal
              {...(tabbed
                ? {
                    role: "tabpanel",
                    id: `skills-panel-${group.id}`,
                    "aria-labelledby": `skills-tab-${group.id}`,
                    hidden: tab !== gi,
                  }
                : {})}
            >
              <h3 className={cn("text-xl font-medium tracking-[-0.02em]", tabbed && "sr-only")}>{group.title}</h3>
              <p className="mt-2 text-[0.95rem] text-haze">{group.blurb}</p>
              <ul className="mt-6 border-t border-paper/[0.06]">
                {group.skills.map((skill) => {
                  const lit = focus?.kind === "skill" ? focus.name === skill.name : skillLit(skill.usedIn);
                  return (
                    <li key={skill.name} className="border-b border-paper/[0.06]">
                      <button
                        type="button"
                        onMouseEnter={() => setFocus({ kind: "skill", name: skill.name, usedIn: skill.usedIn ?? [] })}
                        onMouseLeave={() => setFocus(null)}
                        onFocus={() => setFocus({ kind: "skill", name: skill.name, usedIn: skill.usedIn ?? [] })}
                        onBlur={() => setFocus(null)}
                        aria-describedby={skill.usedIn?.length ? usedId(group.id, skill.name) : undefined}
                        className={cn(
                          "group flex w-full items-center justify-between gap-4 py-3 text-left transition-[opacity,color,padding] duration-300 [transition-timing-function:var(--ease-out)]",
                          lit ? "pl-2 text-paper" : "text-paper/85",
                          dimmed && !lit && "opacity-50",
                        )}
                      >
                        <span className="text-[1.05rem]">{skill.name}</span>
                        <span className="flex items-center gap-1.5" aria-hidden>
                          {projects.map((p) =>
                            skill.usedIn?.includes(p.slug) ? (
                              <span key={p.slug} className="h-1.5 w-1.5 rounded-full ring-1 ring-paper/25" style={{ background: p.accent }} />
                            ) : null,
                          )}
                        </span>
                        {skill.usedIn?.length ? (
                          <span id={usedId(group.id, skill.name)} className="sr-only">
                            Used in {skill.usedIn.map((s) => projects.find((p) => p.slug === s)?.title).join(", ")}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}
