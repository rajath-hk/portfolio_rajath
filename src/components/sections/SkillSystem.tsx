import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { skillGroups } from "@/data/skills";
import { projects } from "@/data/projects";
import { gsap, useMediaQuery, useReducedMotion } from "@/lib/motion";

type Node = { id: string; label: string; x: number; y: number };
type Link = { from: string; to: string; weight: number; names: string[] };

/**
 * A wiring diagram of the toolkit: each skill group on the left is connected
 * to every project on the right that uses at least one of its technologies,
 * with a heavier line for more shared technologies. The links come straight
 * from the `usedIn` data, so the drawing is the evidence, not decoration.
 * Lines draw themselves as the diagram scrolls in, and a pulse travels each
 * link; pointing at a node isolates its connections.
 */
export function SkillSystem() {
  const wide = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotion();
  const root = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<string | null>(null);

  const geo = wide
    ? { W: 1000, H: 380, xL: 250, xR: 750, font: 15, pad: 40 }
    : { W: 360, H: 460, xL: 128, xR: 236, font: 12.5, pad: 26 };

  const { left, right, links } = useMemo(() => {
    const targets = [...projects.map((p) => ({ id: p.slug, label: p.title })), { id: "studio", label: "Creative work" }];
    const lStep = (geo.H - geo.pad * 2) / (skillGroups.length - 1);
    const rStep = (geo.H - geo.pad * 4) / (targets.length - 1);
    const left: Node[] = skillGroups.map((g, i) => ({ id: g.id, label: g.title, x: geo.xL, y: geo.pad + i * lStep }));
    const right: Node[] = targets.map((t, i) => ({ id: t.id, label: t.label, x: geo.xR, y: geo.pad * 2 + i * rStep }));
    const links: Link[] = [];
    skillGroups.forEach((g) => {
      if (g.id === "creative") {
        links.push({ from: g.id, to: "studio", weight: g.skills.length, names: g.skills.map((s) => s.name) });
        return;
      }
      projects.forEach((p) => {
        const names = g.skills.filter((s) => s.usedIn?.includes(p.slug)).map((s) => s.name);
        if (names.length) links.push({ from: g.id, to: p.slug, weight: names.length, names });
      });
    });
    return { left, right, links };
  }, [geo.H, geo.pad, geo.xL, geo.xR]);

  const pos = (id: string) => [...left, ...right].find((n) => n.id === id)!;
  const path = (l: Link) => {
    const a = pos(l.from);
    const b = pos(l.to);
    const mid = (a.x + b.x) / 2;
    return `M ${a.x} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x} ${b.y}`;
  };
  const active = (l: Link) => !hover || l.from === hover || l.to === hover;
  const nodeActive = (id: string) => !hover || id === hover || links.some((l) => active(l) && (l.from === id || l.to === id));

  useLayoutEffect(() => {
    const svg = root.current;
    if (!svg || reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 80%", end: "center 55%", scrub: 0.8 } });
      tl.fromTo("[data-node]", { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, stagger: 0.03, duration: 0.3 }, 0);
      svg.querySelectorAll<SVGPathElement>("[data-link]").forEach((p, i) => {
        const len = p.getTotalLength();
        tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.6, ease: "none" }, 0.2 + i * 0.03);
      });
      tl.fromTo("[data-label]", { opacity: 0 }, { opacity: 1, stagger: 0.03, duration: 0.3 }, 0.3);
      // Signals start travelling only once every line is drawn.
      tl.fromTo("[data-pulse]", { opacity: 0 }, { opacity: 1, duration: 0.2 });
    }, svg);
    return () => ctx.revert();
  }, [reduced, wide]);

  const textX = (n: Node, side: "l" | "r") => (side === "l" ? n.x - 16 : n.x + 16);

  return (
    <figure className="relative">
      <svg
        ref={root}
        viewBox={`0 0 ${geo.W} ${geo.H}`}
        className="h-auto w-full overflow-visible text-paper"
        role="img"
        aria-label={`Diagram connecting skill groups to projects. ${links
          .map((l) => `${skillGroups.find((g) => g.id === l.from)?.title} to ${pos(l.to).label}: ${l.names.join(", ")}`)
          .join(". ")}.`}
      >
        {/* Faint construction grid */}
        <g stroke="currentColor" strokeOpacity="0.06">
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={(geo.W / 8) * i} y1={0} x2={(geo.W / 8) * i} y2={geo.H} />
          ))}
        </g>

        {links.map((l, i) => (
          <g key={`${l.from}-${l.to}`} style={{ opacity: active(l) ? 1 : 0.12, transition: "opacity 0.5s var(--ease-out)" }}>
            <path
              data-link
              id={`link-${i}`}
              d={path(l)}
              fill="none"
              stroke={l.to === "studio" ? "rgb(var(--c-steel))" : "currentColor"}
              strokeOpacity={0.35 + l.weight * 0.08}
              strokeWidth={0.8 + l.weight * 0.45}
            />
            {!reduced && (
              <circle data-pulse r={wide ? 3 : 2.4} fill="currentColor">
                <animateMotion dur={`${3.2 + (i % 4) * 0.6}s`} begin={`${(i * 0.37) % 2.5}s`} repeatCount="indefinite" path={path(l)} />
              </circle>
            )}
          </g>
        ))}

        {[
          ["l", left],
          ["r", right],
        ].map(([side, nodes]) =>
          (nodes as Node[]).map((n) => (
            <g
              key={n.id}
              onPointerEnter={() => setHover(n.id)}
              onPointerLeave={() => setHover(null)}
              style={{ opacity: nodeActive(n.id) ? 1 : 0.3, transition: "opacity 0.5s var(--ease-out)", cursor: "default" }}
            >
              <rect x={side === "l" ? 0 : n.x - 10} y={n.y - 20} width={side === "l" ? n.x + 10 : geo.W - n.x + 10} height={40} fill="transparent" />
              <g data-node>
                <circle cx={n.x} cy={n.y} r={wide ? 6 : 5} fill="rgb(var(--c-night))" stroke="currentColor" strokeWidth="1.2" />
                <circle cx={n.x} cy={n.y} r={2} fill={hover === n.id ? "rgb(var(--c-steel))" : "currentColor"} />
              </g>
              <text
                data-label
                x={textX(n, side as "l" | "r")}
                y={n.y}
                dominantBaseline="middle"
                textAnchor={side === "l" ? "end" : "start"}
                fontSize={geo.font}
                fill="currentColor"
                className="font-sans"
                style={{ letterSpacing: "-0.01em" }}
              >
                {n.label}
              </text>
            </g>
          )),
        )}
      </svg>
      <figcaption className="mt-6 flex flex-wrap justify-between gap-3 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-haze">
        <span>Skill groups</span>
        <span className="hidden sm:inline">Line weight: technologies shared</span>
        <span>Where they are used</span>
      </figcaption>
    </figure>
  );
}
