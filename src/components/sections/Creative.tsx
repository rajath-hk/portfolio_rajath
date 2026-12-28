import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Shout, Tear } from "@/components/ui-kit/Comic";
import { creativeWorks, disciplines, type CreativeWork, type DisciplineId } from "@/data/creative";
import { useReveal, useSmoothScroll } from "@/lib/motion";
import { cn } from "@/lib/utils";

const MOVE = "transition-transform duration-700 [transition-timing-function:var(--spring)]";

/** A drawing for each discipline. They show the craft, not samples of real work. */
function Drawing({ id }: { id: DisciplineId }) {
  switch (id) {
    case "video":
      // An edit in progress: the frame on top, clips on tracks below, and a playhead that sweeps across.
      return (
        <svg viewBox="0 0 640 500" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="640" height="500" fill="#2b1d5e" />
          <g className={cn(MOVE, "origin-[320px_140px] group-hover:scale-[1.03]")}>
            <rect x="136" y="26" width="368" height="212" rx="12" fill="#150f26" />
            <svg x="146" y="36" width="348" height="192" viewBox="0 0 348 192">
              <rect width="348" height="192" fill="#ff9650" />
              <circle cx="246" cy="66" r="30" fill="#ffe27a" />
              <path d="M0 128 L70 76 L134 122 L208 70 L348 142 V192 H0Z" fill="#c23fae" />
              <path d="M0 158 L108 118 L214 160 L348 124 V192 H0Z" fill="#4a1b72" />
            </svg>
            <circle cx="320" cy="132" r="31" fill="#fff3dd" />
            <path d="M311 116 L336 132 L311 148 Z" fill="#150f26" />
          </g>
          {[270, 326, 382, 438].map((y) => (
            <rect key={y} y={y} width="640" height="46" fill="#3a2a7a" />
          ))}
          {[
            [24, 270, 190, "#ffc93c"],
            [226, 270, 150, "#ff6b57"],
            [388, 270, 230, "#ffc93c"],
            [92, 326, 120, "#cbb8f5"],
            [318, 326, 200, "#cbb8f5"],
            [24, 382, 330, "#35c48f"],
            [370, 382, 180, "#35c48f"],
            [24, 438, 594, "#f2559b"],
          ].map(([x, y, w, c], i) => (
            <g key={i} className={cn(MOVE, i % 2 ? "group-hover:translate-x-3" : "group-hover:-translate-x-2")}>
              <rect x={x} y={(y as number) + 3} width={w} height="40" rx="7" fill={c as string} />
              {i === 7 &&
                Array.from({ length: 58 }, (_, k) => {
                  const h = 6 + Math.abs(Math.sin(k * 1.7) * Math.cos(k * 0.43)) * 26;
                  return <rect key={k} x={34 + k * 10} y={461 - h / 2} width="5" height={h} rx="2" fill="#150f26" />;
                })}
            </g>
          ))}
          <g className="transition-transform [transition-duration:1400ms] [transition-timing-function:var(--ease-in-out)] group-hover:translate-x-[260px]">
            <path d="M172 244 H200 V258 L186 272 L172 258 Z" fill="#fff3dd" />
            <rect x="184" y="264" width="4" height="236" fill="#fff3dd" />
          </g>
        </svg>
      );
    case "animation":
      // A ball bouncing through its key poses.
      return (
        <svg viewBox="0 0 420 230" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="420" height="230" fill="#0f6b4c" />
          <path d="M0 186 H420 V230 H0Z" fill="#150f26" />
          <path d="M-10 60 Q60 40 96 170 Q150 -30 214 170 Q262 40 306 170 Q350 90 440 150" fill="none" stroke="#fff3dd" strokeWidth="3" strokeDasharray="3 11" strokeLinecap="round" />
          {[
            [40, 72, 1, 1],
            [96, 168, 1.35, 0.68],
            [152, 60, 1, 1],
            [214, 168, 1.28, 0.74],
            [260, 92, 1, 1],
            [306, 169, 1.2, 0.8],
            [362, 128, 1, 1],
          ].map(([x, y, sx, sy], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
              <g className={MOVE} style={{ transitionDelay: `${i * 45}ms` }}>
                <circle r="21" fill={i === 6 ? "#ffc93c" : "#ff9a3c"} opacity={0.35 + i * 0.108} className={cn(MOVE, "group-hover:scale-125")} style={{ transitionDelay: `${i * 45}ms` }} />
              </g>
            </g>
          ))}
        </svg>
      );
    case "photo":
      // Before and after, with the slider between them.
      return (
        <svg viewBox="0 0 420 230" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="420" height="230" fill="#8d8798" />
          <circle cx="300" cy="78" r="34" fill="#b9b4c2" />
          <path d="M0 160 L96 84 L176 150 L262 74 L420 176 V230 H0Z" fill="#5d5868" />
          <path d="M0 196 L120 150 L250 200 L420 158 V230 H0Z" fill="#3d3948" />
          <g className="[clip-path:inset(0_0_0_48%)] transition-[clip-path] duration-700 [transition-timing-function:var(--ease-out)] group-hover:[clip-path:inset(0_0_0_16%)]">
            <rect width="420" height="230" fill="#ff8a5c" />
            <circle cx="300" cy="78" r="34" fill="#ffe27a" />
            <path d="M0 160 L96 84 L176 150 L262 74 L420 176 V230 H0Z" fill="#c23fae" />
            <path d="M0 196 L120 150 L250 200 L420 158 V230 H0Z" fill="#4a1b72" />
          </g>
          <g className="transition-transform duration-700 [transition-timing-function:var(--ease-out)] group-hover:-translate-x-[134px]">
            <rect x="199" width="5" height="230" fill="#fff3dd" />
            <circle cx="201.5" cy="115" r="19" fill="#fff3dd" />
            <path d="M196 107 L188 115 L196 123 M207 107 L215 115 L207 123" fill="none" stroke="#150f26" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );
    case "design":
      // Shapes snapping onto a grid.
      return (
        <svg viewBox="0 0 520 230" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="520" height="230" fill="#ffc93c" />
          <path d="M65 0V230M130 0V230M195 0V230M260 0V230M325 0V230M390 0V230M455 0V230M0 57H520M0 115H520M0 173H520" stroke="#e9ab16" strokeWidth="2" />
          <g className={cn(MOVE, "origin-center group-hover:-translate-x-2 group-hover:-translate-y-2")}>
            <circle cx="130" cy="115" r="58" fill="#6a45e6" />
          </g>
          <g className={cn(MOVE, "group-hover:translate-x-3")}>
            <path d="M195 173 L260 57 L325 173 Z" fill="#ff6b57" />
          </g>
          <g className={cn(MOVE, "origin-[422px_115px] group-hover:rotate-90")}>
            <path d="M390 57 H455 V173 H390 Z" fill="#150f26" />
            <circle cx="422" cy="115" r="22" fill="#fff3dd" />
          </g>
        </svg>
      );
    case "writing":
      // A script page writing itself.
      return (
        <svg viewBox="0 0 520 230" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="520" height="230" fill="#ff6b57" />
          <g className={cn(MOVE, "origin-center rotate-[-4deg] group-hover:rotate-0")}>
            <path d="M150 26 H370 V240 H150 Z" fill="#fff3dd" />
            {[
              [214, 54, 92],
              [178, 88, 164],
              [178, 108, 150],
              [178, 128, 158],
              [214, 162, 92],
              [178, 196, 140],
            ].map(([x, y, w], i) => (
              <rect key={i} x={x} y={y} width={w} height="9" rx="4.5" fill={i === 0 || i === 4 ? "#6a45e6" : "#150f26"} className="origin-left transition-transform duration-500 [transform-box:fill-box] group-hover:scale-x-[1.06]" style={{ transitionDelay: `${i * 60}ms` }} />
            ))}
          </g>
          <g className={cn(MOVE, "group-hover:-translate-x-8 group-hover:translate-y-3")}>
            <path d="M356 176 L436 96 L460 120 L380 200 L350 206 Z" fill="#ffc93c" />
            <path d="M356 176 L380 200 L350 206 Z" fill="#150f26" />
          </g>
        </svg>
      );
  }
}

const LAYOUT: Record<DisciplineId, { box: string; cut: string; text: string }> = {
  video: { box: "lg:col-span-7 lg:row-span-2", cut: "cut-c", text: "bg-cream text-ink" },
  animation: { box: "lg:col-span-5", cut: "cut-a", text: "bg-mint text-ink" },
  photo: { box: "lg:col-span-5", cut: "cut-d", text: "bg-lilac text-ink" },
  design: { box: "lg:col-span-6", cut: "cut-b", text: "bg-violet text-cream" },
  writing: { box: "lg:col-span-6", cut: "cut-a", text: "bg-sun text-ink" },
};

function Lightbox({ work, onClose }: { work: CreativeWork; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const scroller = useSmoothScroll();
  useEffect(() => {
    scroller.stop();
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      scroller.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, scroller]);
  return (
    <div role="dialog" aria-modal="true" aria-label={work.title} className="fixed inset-0 z-[70] grid place-items-center bg-ink/95 p-4 md:p-10" onClick={onClose}>
      <button ref={closeBtn} type="button" onClick={onClose} className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-cream text-ink" aria-label="Close preview">
        <X className="h-5 w-5" />
      </button>
      <figure className="max-h-full w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        {work.video ? (
          <video src={work.video} poster={work.image} controls autoPlay playsInline className="max-h-[80vh] w-full rounded-xl" />
        ) : (
          <img src={work.image} alt={work.title} className="max-h-[80vh] w-full rounded-xl object-contain" />
        )}
        <figcaption className="mt-4 text-cream">
          <span className="font-bold">{work.title}</span>
          {work.description && <span className="mt-1 block text-sm">{work.description}</span>}
        </figcaption>
      </figure>
    </div>
  );
}

function Gallery() {
  const [filter, setFilter] = useState<DisciplineId | "all">("all");
  const [open, setOpen] = useState<CreativeWork | null>(null);
  if (!creativeWorks.length) return null;
  const shown = creativeWorks.filter((w) => filter === "all" || w.discipline === filter);
  const used = disciplines.filter((d) => creativeWorks.some((w) => w.discipline === d.id));
  return (
    <div className="mt-20">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter work">
        {[{ id: "all" as const, title: "All" }, ...used].map((d) => (
          <button key={d.id} type="button" aria-pressed={filter === d.id} onClick={() => setFilter(d.id)} className={cn("btn min-h-[44px] px-5", filter === d.id ? "bg-sun text-ink" : "btn-line")}>
            {d.title}
          </button>
        ))}
      </div>
      <ul className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
        {shown.map((w) => (
          <li key={w.title} className="mb-5 break-inside-avoid">
            <button type="button" onClick={() => setOpen(w)} className="group relative block w-full overflow-hidden rounded-2xl text-left">
              <img src={w.image} alt={w.title} loading="lazy" className="w-full transition-transform duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 flex items-end bg-gradient-to-t from-ink/90 to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="font-bold">{w.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open && <Lightbox work={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

export default function Creative() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} data-solid id="creative" aria-labelledby="creative-title" className="relative z-[3] bg-[#a51f5f] py-24 md:py-32">
      <Tear side="top" seed={33} className="text-[#a51f5f]" line="#fff3dd" />
      <div className="gutter">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <Shout id="creative-title" text="Beyond" accent="code" className="text-huge" />
          <p className="max-w-[32rem] text-lg" data-reveal>
            Editing, motion and design came before programming, and they still feed into it. This is the studio side of my
            work.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          {disciplines.map((d) => {
            const l = LAYOUT[d.id];
            const big = d.id === "video";
            return (
              <li key={d.id} data-reveal className={cn("group", l.box, big && "md:col-span-2")}>
                <div className={cn("flex h-full flex-col", l.cut, l.text)}>
                  <div aria-hidden className={cn("min-h-[190px] flex-1 overflow-hidden", big && "lg:min-h-[320px]")}>
                    <Drawing id={d.id} />
                  </div>
                  {/* The text panel is torn along the drawing. */}
                  <div className={cn("relative -mt-6 px-7 pb-9 pt-10 [clip-path:polygon(0_22px,16%_4px,33%_24px,52%_2px,71%_20px,86%_6px,100%_18px,100%_100%,0_100%)] md:px-9", l.text)}>
                    <h3 className={cn("shout", big ? "text-big" : "text-mid")}>{d.title}</h3>
                    <p className="mt-2 max-w-[34rem] leading-snug">{d.description}</p>
                    {d.tools.length > 0 && <p className="mt-3 text-[0.95rem] font-extrabold">{d.tools.join(", ")}</p>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <Gallery />
      </div>
    </section>
  );
}
