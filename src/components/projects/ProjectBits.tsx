import { forwardRef } from "react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

const TONE: Record<Project["status"]["tone"], string> = {
  live: "bg-mint",
  progress: "bg-violet",
  pilot: "bg-[#e08a00]",
};

export function StatusBadge({ status, className }: { status: Project["status"]; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-1 text-[0.94rem] font-bold text-ink", className)}>
      <span className={cn("h-2.5 w-2.5 rounded-full", TONE[status.tone])} aria-hidden />
      {status.label}
    </span>
  );
}

const PANEL = ["bg-sun cut-a", "bg-coral cut-d", "bg-lilac cut-b", "bg-mint cut-c", "bg-pink cut-a"];

/** The project's stages, in order, as a strip of comic panels. */
export const PipelineStrip = forwardRef<HTMLOListElement, { project: Project; className?: string }>(function PipelineStrip({ project, className }, ref) {
  return (
    <ol ref={ref} className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-5", className)}>
      {project.pipeline.map((stage, i) => (
        <li key={stage.label} data-reveal className={cn("h-full", i % 2 && "lg:translate-y-6", i === 4 && "sm:col-span-2 lg:col-span-1")}>
          <div className={cn("flex h-full min-h-[150px] flex-col p-6 pb-7 text-ink lg:min-h-[230px]", PANEL[i % PANEL.length])}>
            <span className="shout text-[2.6rem] leading-none">{i + 1}</span>
            <span className="shout mt-auto pt-5 text-[1.9rem] leading-none">{stage.label}</span>
            <span className="mt-2 leading-snug">{stage.detail}</span>
          </div>
        </li>
      ))}
    </ol>
  );
});
