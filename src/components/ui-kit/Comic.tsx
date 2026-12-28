import { Fragment, useEffect, useMemo, useRef, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A poster headline. `accent` words are marigold; words spring up from their
 * baseline when the headline comes into view.
 */
export function Shout({
  as: Tag = "h2",
  text,
  accent,
  id,
  className,
  accentClass = "text-sun",
  still = false,
}: {
  as?: ElementType;
  text: string;
  accent?: string;
  id?: string;
  className?: string;
  accentClass?: string;
  /** Skip the entrance, for headlines inside pinned scenes that already animate. */
  still?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("seen");
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [still]);

  const words = [...text.split(" ").map((w) => [w, false] as const), ...(accent ? accent.split(" ").map((w) => [w, true] as const) : [])];
  return (
    <Tag ref={ref} id={id} data-pop={still ? undefined : ""} className={cn("shout", className)}>
      {words.map(([w, loud], i) => (
        <Fragment key={i}>
          {/* The padding keeps descenders and commas inside the mask. */}
          <span className={cn("-mb-[0.16em] -mt-[0.04em] inline-block overflow-hidden pb-[0.16em] pt-[0.04em] align-top", loud && accentClass)}>
            <span className="pop-word inline-block origin-bottom-left" style={{ "--i": i } as React.CSSProperties}>
              {w}
            </span>
          </span>
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </Tag>
  );
}

function jagged(seed: number, count: number) {
  let s = seed * 9301 + 7;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = i === 0 ? 0 : i === count ? 1440 : (i + (rnd() - 0.5) * 0.7) * (1440 / count);
    return [Math.round(x), Math.round(8 + (i % 2 ? 0.55 + rnd() * 0.45 : rnd() * 0.4) * 78)] as const;
  });
}

/**
 * The torn edge between a flat section and the scene next to it, with an inked
 * line that breaks away from it. Takes the section's colour through currentColor.
 */
export function Tear({ side, seed, line = "#150f26", className }: { side: "top" | "bottom"; seed: number; line?: string; className?: string }) {
  const [edge, crack] = useMemo(() => [jagged(seed, 11), jagged(seed + 3, 11)], [seed]);
  const path = (pts: readonly (readonly [number, number])[], dy = 0) => pts.map(([x, y]) => `${x},${y + dy}`).join(" ");
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 96"
      preserveAspectRatio="none"
      className={cn(
        "pointer-events-none absolute inset-x-0 block h-[var(--tear)] w-full",
        side === "top" ? "bottom-[calc(100%-1px)]" : "top-[calc(100%-1px)] -scale-y-100",
        className,
      )}
    >
      <polygon points={`0,96 ${path(edge)} 1440,96`} fill="currentColor" />
      <polyline points={path(crack, -4)} fill="none" stroke={line} strokeWidth="4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A comic burst with something in the middle. */
export function Burst({ children, className, color = "#ffc93c", edge = "#f98527", spikes = 14 }: { children?: ReactNode; className?: string; color?: string; edge?: string; spikes?: number }) {
  const points = (scale: number) => {
    let s = spikes * 131;
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    return Array.from({ length: spikes * 2 }, (_, i) => {
      const a = (i / (spikes * 2)) * Math.PI * 2 + (rnd() - 0.5) * 0.1;
      const r = (i % 2 ? 62 : 84 + rnd() * 16) * scale;
      return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`;
    }).join(" ");
  };
  return (
    <div className={cn("relative grid place-items-center", className)}>
      <svg viewBox="0 0 200 200" className="boil absolute inset-0 h-full w-full" aria-hidden>
        <polygon points={points(1)} fill={edge} />
        <polygon points={points(0.86)} fill={color} />
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}

/** Screenshot in the site's laptop, drawn flat. */
export function LaptopFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div className="rounded-t-[18px] bg-violet p-[2.2%] pb-[2.6%]">
        <div className="overflow-hidden rounded-[8px] bg-ink">{children}</div>
      </div>
      <div className="relative -mx-[4%] h-[14px] rounded-b-[14px] rounded-t-[3px] bg-[#7f5cf2] md:h-[18px]">
        <span className="absolute left-1/2 top-0 h-[5px] w-[16%] -translate-x-1/2 rounded-b-md bg-[#5a37cf]" />
      </div>
    </div>
  );
}
