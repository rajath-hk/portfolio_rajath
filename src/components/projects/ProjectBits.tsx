import { forwardRef } from "react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

const TONE: Record<Project["status"]["tone"], string> = {
  live: "bg-emerald-400",
  progress: "bg-steel",
  pilot: "bg-amber-300",
};

export function StatusBadge({ status, className }: { status: Project["status"]; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border border-paper/10 px-3 py-1 text-[0.8rem] text-paper/85", className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", TONE[status.tone])} aria-hidden />
      {status.label}
    </span>
  );
}

export function StackList({ stack, className }: { stack: string[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label="Technologies">
      {stack.map((s) => (
        <li key={s} className="chip">
          {s}
        </li>
      ))}
    </ul>
  );
}

/**
 * Architecture diagram: the project's stages as connected nodes. Each stage has
 * data-stage and the connector has data-stage-line so callers can animate them.
 */
export const PipelineDiagram = forwardRef<
  HTMLDivElement,
  { project: Project; orientation?: "auto" | "vertical"; className?: string }
>(function PipelineDiagram({ project, orientation = "auto", className }, ref) {
  const horizontal = orientation === "auto";
  return (
    <div ref={ref} className={cn("relative", className)} role="figure" aria-label={`${project.title} architecture: ${project.pipeline.map((s) => s.label).join(", then ")}`}>
      <div
        aria-hidden
        className={cn(
          "absolute bg-paper/10",
          horizontal ? "left-[7px] top-2 h-[calc(100%-1rem)] w-px md:left-[10%] md:right-[10%] md:top-[9px] md:h-px md:w-auto" : "left-[7px] top-2 h-[calc(100%-1rem)] w-px",
        )}
      >
        <div
          data-stage-line
          className={cn("h-full w-full bg-paper/60", horizontal ? "origin-top md:origin-left md:bg-gradient-to-r" : "origin-top")}
        />
      </div>
      <ol className={cn("relative grid", horizontal ? "gap-7 md:grid-cols-5 md:gap-3" : "gap-4")}>
        {project.pipeline.map((stage, i) => (
          <li key={stage.label} data-stage className={cn("relative pl-10", horizontal && "md:pl-0 md:text-center")}>
            <span
              aria-hidden
              data-stage-dot
              className={cn(
                "absolute left-0 top-0.5 grid h-[15px] w-[15px] place-items-center rounded-full border border-steel/70 bg-night",
                horizontal && "md:relative md:left-auto md:top-auto md:mx-auto md:mb-5 md:h-5 md:w-5",
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: project.accent }} />
            </span>
            <p className="text-xs text-haze">Step {i + 1}</p>
            <p className="text-lg font-medium tracking-[-0.02em]">{stage.label}</p>
            <p className="mt-1 text-sm text-paper/65">{stage.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
});

export function BrowserFrame({ children, label, className }: { children: React.ReactNode; label: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-paper/10 bg-panel shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]", className)}>
      <div className="flex items-center gap-2 border-b border-paper/[0.06] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-paper/15" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-paper/15" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-paper/15" aria-hidden />
        <span className="ml-3 truncate text-xs text-haze">{label}</span>
      </div>
      {children}
    </div>
  );
}
