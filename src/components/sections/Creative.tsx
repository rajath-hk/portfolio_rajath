import { useEffect, useRef, useState } from "react";
import { SignalTrace } from "@/components/ui-kit/SignalTrace";
import { X } from "lucide-react";
import { creativeWorks, disciplines, type CreativeWork, type DisciplineId } from "@/data/creative";
import { experience } from "@/data/profile";
import { useReveal, useSmoothScroll } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Abstract motif per discipline. Decorative only; it does not depict real work. */
function Motif({ id }: { id: DisciplineId }) {
  switch (id) {
    case "video":
      return (
        <div aria-hidden className="space-y-3">
          {[
            ["8%", "46%", "#4D7CFF"],
            ["20%", "30%", "#3EE7F4"],
            ["58%", "34%", "#3EE7F4"],
            ["4%", "70%", "#A06BFF"],
            ["30%", "22%", "#4D7CFF"],
            ["62%", "30%", "#A06BFF"],
          ].map(([l, w, c], i) => (
            <div key={i} className="relative h-5 rounded bg-white/[0.04] md:h-9">
              <div className="absolute inset-y-0 rounded transition-transform duration-700 [transition-timing-function:var(--ease-out)] group-hover:translate-x-3" style={{ left: l, width: w, background: `${c}55`, borderLeft: `2px solid ${c}` }} />
            </div>
          ))}
          <div className="relative h-px bg-white/10">
            <div className="absolute -top-[18rem] left-[38%] hidden h-[18.5rem] w-px bg-cyan/80 transition-[left] duration-1000 group-hover:left-[62%] md:block" />
          </div>
        </div>
      );
    case "animation":
      return (
        <div aria-hidden className="flex gap-1.5">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="relative aspect-[3/4] flex-1 overflow-hidden rounded bg-white/[0.04]">
              <div
                className="absolute h-3 w-3 rounded-full bg-cyan transition-transform duration-700 group-hover:-translate-y-2"
                style={{ left: `${20 + i * 9}%`, bottom: `${15 + Math.sin(i / 1.6) * 45}%`, transitionDelay: `${i * 40}ms` }}
              />
            </div>
          ))}
        </div>
      );
    case "photo":
      return (
        <div aria-hidden className="flex h-16 items-end gap-[3px]">
          {[12, 20, 34, 52, 70, 64, 48, 58, 76, 88, 70, 44, 28, 18, 10].map((h, i) => (
            <div key={i} className="flex-1 rounded-t-sm bg-gradient-to-t from-volt/40 to-cyan/70 transition-[height] duration-700 group-hover:h-[var(--h2)]" style={{ height: `${h}%`, ["--h2" as string]: `${Math.min(100, h * 1.15)}%` }} />
          ))}
        </div>
      );
    case "design":
      return (
        <div aria-hidden className="flex items-end gap-4">
          <span className="font-display text-6xl font-bold leading-none text-paper/90 transition-[font-variation-settings] duration-700 [font-variation-settings:'wdth'_75] group-hover:[font-variation-settings:'wdth'_100]">Aa</span>
          <div className="flex gap-1.5 pb-2">
            {["#3EE7F4", "#4D7CFF", "#A06BFF", "#EEF2FA"].map((c) => (
              <span key={c} className="h-6 w-6 rounded-full" style={{ background: c }} />
            ))}
          </div>
        </div>
      );
    case "writing":
      return (
        <div aria-hidden className="space-y-2.5">
          {["92%", "78%", "86%", "40%"].map((w, i) => (
            <div key={i} className="h-1.5 rounded-full bg-white/10">
              <div className="h-full w-0 rounded-full bg-paper/50 transition-[width] duration-700 group-hover:w-[var(--w)]" style={{ ["--w" as string]: w, transitionDelay: `${i * 90}ms` }} />
            </div>
          ))}
        </div>
      );
  }
}

const LAYOUT: Record<DisciplineId, string> = {
  video: "md:col-span-7 md:row-span-2",
  animation: "md:col-span-5",
  photo: "md:col-span-5",
  design: "md:col-span-6",
  writing: "md:col-span-6",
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
    <div role="dialog" aria-modal="true" aria-label={work.title} className="fixed inset-0 z-[70] grid place-items-center bg-night/95 p-4 backdrop-blur-md md:p-10" onClick={onClose}>
      <button ref={closeBtn} type="button" onClick={onClose} className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-white/15" aria-label="Close preview">
        <X className="h-5 w-5" />
      </button>
      <figure className="max-h-full w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        {work.video ? (
          <video src={work.video} poster={work.image} controls autoPlay playsInline className="max-h-[80vh] w-full rounded-xl" />
        ) : (
          <img src={work.image} alt={work.title} className="max-h-[80vh] w-full rounded-xl object-contain" />
        )}
        <figcaption className="mt-4 text-paper/80">
          <span className="font-display font-semibold">{work.title}</span>
          {work.description && <span className="mt-1 block text-sm text-haze">{work.description}</span>}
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
          <button key={d.id} type="button" aria-pressed={filter === d.id} onClick={() => setFilter(d.id)} className={cn("chip transition-colors", filter === d.id && "border-cyan text-cyan")}>
            {d.title}
          </button>
        ))}
      </div>
      <ul className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
        {shown.map((w) => (
          <li key={w.title} className="mb-5 break-inside-avoid">
            <button type="button" onClick={() => setOpen(w)} className="group relative block w-full overflow-hidden rounded-2xl text-left">
              <img src={w.image} alt={w.title} loading="lazy" className="w-full transition-transform duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 flex items-end bg-gradient-to-t from-night/90 to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="font-display font-semibold">{w.title}</span>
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
    <section ref={root} id="creative" aria-labelledby="creative-title" className="section-pad relative border-t border-white/[0.06]">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[60%] bg-[radial-gradient(ellipse_at_80%_0%,rgba(160,107,255,0.12),transparent_60%)]" />
      <div className="container relative">
        <div className="grid gap-8 lg:grid-cols-12">
          <h2 id="creative-title" className="font-display text-display-lg font-semibold lg:col-span-7" data-reveal>
            Beyond code
              <SignalTrace />
            </h2>
          <p className="max-w-[32rem] self-end text-lg text-paper/70 lg:col-span-5" data-reveal>
            Editing, motion and design came before programming, and they still feed into it. This is the studio side of my
            work.
          </p>
        </div>

        <ul className="mt-16 grid auto-rows-[minmax(220px,auto)] gap-4 md:grid-cols-12">
          {disciplines.map((d) => (
            <li key={d.id} className={cn("group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.07] bg-panel/60 p-7 transition-colors duration-500 hover:border-white/15 md:p-9", LAYOUT[d.id])} data-reveal>
              <div className={cn(d.id === "video" && "md:pt-6")}>
                <Motif id={d.id} />
              </div>
              <div className="mt-10">
                <h3 className={cn("font-display font-semibold", d.id === "video" ? "text-3xl md:text-4xl" : "text-2xl")}>{d.title}</h3>
                <p className="mt-3 max-w-[30rem] text-[0.95rem] text-paper/65">{d.description}</p>
                {d.tools.length > 0 && (
                  <p className="mt-4 text-sm text-haze transition-colors duration-300 group-hover:text-cyan">{d.tools.join(", ")}</p>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-16 grid gap-6 md:grid-cols-2" data-reveal>
          {experience.map((x) => (
            <div key={x.org} className="border-t border-white/10 pt-6">
              <p className="text-sm text-haze">{x.period}</p>
              <h3 className="mt-1 font-display text-xl font-semibold">
                {x.role}, {x.org}
              </h3>
              <p className="mt-2 max-w-[34rem] text-paper/65">{x.summary}</p>
            </div>
          ))}
        </div>

        <Gallery />
      </div>
    </section>
  );
}
