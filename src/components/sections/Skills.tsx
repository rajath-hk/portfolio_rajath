import { useEffect, useMemo, useRef, useState } from "react";
import { onChapter } from "@/components/world/state";
import { Shout, Tear } from "@/components/ui-kit/Comic";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { useReveal } from "@/lib/motion";
import { cn } from "@/lib/utils";

const TOTAL = skillGroups.reduce((n, g) => n + g.skills.length, 0);
/** Same colours as the blocks in the tower (GROUP_COLORS in world/shapes.ts), with readable text on each. */
const GROUP_STYLE = ["bg-[#6d47ea] text-cream", "bg-[#b0319c] text-cream", "bg-[#ef4f6b] text-ink", "bg-[#ff7a45] text-ink", "bg-[#ffa634] text-ink", "bg-[#ffd34d] text-ink"];
const FLAT_BLOCKS = skillGroups.flatMap((g, i) => g.skills.map((s) => ({ name: s.name, style: GROUP_STYLE[i] })));
const PROJECT_DOT = ["#6a45e6", "#1f9a6d", "#e0452f"];

/** The pinned tower: one block for every tool, laid as the visitor scrolls. */
function Tower() {
  const [count, setCount] = useState(0);
  // Matches the block timing in scene.ts: a block counts once it has landed.
  useEffect(() => onChapter("skills", (c) => setCount(Math.max(0, Math.min(TOTAL, Math.floor(Math.min(1, c.p / 0.86) * (TOTAL + 2)) - 1)))), []);

  const group = useMemo(() => {
    let left = Math.max(1, count);
    for (const g of skillGroups) {
      if (left <= g.skills.length) return g;
      left -= g.skills.length;
    }
    return skillGroups[skillGroups.length - 1];
  }, [count]);
  const done = count >= TOTAL;

  return (
    <section id="skills" data-chapter="skills" aria-labelledby="skills-title" className="relative h-[400svh]">
      <div data-pin className="gutter sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-6 pt-[76px] short:pb-2 short:pt-14 wide:grid wide:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] wide:gap-x-8 wide:pb-10">
        <div className="flex flex-col narrow:items-center narrow:text-center wide:justify-center">
          <Shout id="skills-title" text="Block by" accent="block." className="text-huge short:text-[2.5rem]" />
          <p className="shout mt-1 flex items-baseline gap-3 text-[clamp(1.5rem,3vw,2.4rem)] leading-none wide:mt-4 short:mt-1 short:text-[1.2rem]" aria-hidden>
            <span className="text-[2em] tabular-nums wide:text-[3.2em]">{count}</span> of {TOTAL} tools
          </p>
          <p className="sr-only">{TOTAL} tools and languages, listed by group in the next section.</p>
          <div className="caption mt-6 hidden max-w-[26rem] wide:block short:mt-3" aria-hidden>
            <p className="text-lg font-extrabold">{done ? "That's the whole stack" : group.title}</p>
            <p className="mt-0.5 leading-snug">{done ? "Every block comes from a project's own code or from my resume." : group.blurb}</p>
          </div>
        </div>
        <div data-stage className="min-h-0 flex-1">
          {/* Without 3D, the same tower as a flat stack. */}
          <div className="only-flat h-full py-4 wide:pt-10" aria-hidden>
            <div className="mx-auto flex h-full max-w-[34rem] flex-wrap-reverse content-start justify-center gap-1 overflow-hidden wide:gap-1.5">
              {FLAT_BLOCKS.slice(0, count).map((b) => (
                <span key={b.name} className={cn("animate-[toast-in_0.45s_var(--spring)_both] rounded-lg px-2.5 py-1 text-[0.82rem] font-extrabold wide:px-4 wide:py-2 wide:text-base", b.style)}>
                  {b.name}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="caption mx-auto w-full max-w-[26rem] text-center wide:hidden" aria-hidden>
          <p className="font-extrabold">{done ? "That's the whole stack" : group.title}</p>
          <p className="mt-0.5 text-[0.95rem] leading-snug">{done ? "Every block comes from a project's own code or from my resume." : group.blurb}</p>
        </div>
      </div>
    </section>
  );
}

function Wired() {
  const root = useRef<HTMLElement>(null);
  const [only, setOnly] = useState<string | null>(null);
  useReveal(root);
  return (
    <section ref={root} data-solid aria-labelledby="wired-title" className="on-light tear-y relative z-[3] bg-cream py-20 text-ink md:py-28">
      <Tear side="top" seed={14} className="text-cream" />
      <div className="gutter">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <Shout id="wired-title" text="A toolkit, wired to" accent="real work" accentClass="text-[#d8402b]" className="max-w-[12ch] text-huge" />
          <p className="max-w-[32rem] text-lg" data-reveal>
            No percentage bars. A dot means the tool is in that project's own code. Pick a project to see what it was built
            with.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-2.5" role="group" aria-label="Highlight the tools of a project" data-reveal>
          {projects.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              aria-pressed={only === p.slug}
              onClick={() => setOnly((v) => (v === p.slug ? null : p.slug))}
              className={cn("btn min-h-[46px] px-5", only === p.slug ? "bg-ink text-cream" : "bg-ink/[0.08] text-ink hover:bg-ink/[0.14]")}
            >
              <span aria-hidden className="h-3 w-3 rounded-full ring-2 ring-cream" style={{ background: PROJECT_DOT[i] }} />
              {p.title}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {skillGroups.map((g, gi) => (
            <div key={g.id} data-reveal className={cn("p-7 pb-9 md:p-8 md:pb-10", ["cut-a", "cut-b", "cut-c", "cut-d"][gi % 4], GROUP_STYLE[gi])}>
              <h3 className="shout text-mid">{g.title}</h3>
              <p className="mt-2 max-w-[24rem] leading-snug">{g.blurb}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {g.skills.map((s) => {
                  const off = only !== null && !s.usedIn?.includes(only);
                  return (
                    <li
                      key={s.name}
                      className={cn(
                        "flex items-center gap-2 rounded-full bg-cream px-3.5 py-1.5 text-[0.95rem] font-bold text-ink transition-[opacity,transform] duration-300 [transition-timing-function:var(--spring)]",
                        off && "scale-95 opacity-35",
                        only !== null && !off && "scale-105",
                      )}
                    >
                      {s.name}
                      {projects.map((p, i) =>
                        s.usedIn?.includes(p.slug) ? (
                          <span key={p.slug} className="-ml-0.5 h-2.5 w-2.5 rounded-full" style={{ background: PROJECT_DOT[i] }}>
                            <span className="sr-only">, used in {p.title}</span>
                          </span>
                        ) : null,
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <Tear side="bottom" seed={19} className="text-cream" />
    </section>
  );
}

export default function Skills() {
  return (
    <>
      <Tower />
      <Wired />
    </>
  );
}
