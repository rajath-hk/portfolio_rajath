import { Pause, Play } from "lucide-react";
import { setMotionEnabled, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Switches the site's animations off or on. The choice is remembered on this
 * device; without one, the system "reduce motion" setting decides.
 */
export function MotionToggle({
  variant = "icon",
  className,
  tabIndex,
}: {
  variant?: "icon" | "full";
  className?: string;
  tabIndex?: number;
}) {
  const reduced = useReducedMotion();
  const label = reduced ? "Turn animations on" : "Turn animations off";

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={() => setMotionEnabled(reduced)}
        aria-pressed={!reduced}
        tabIndex={tabIndex}
        className={cn("btn btn-ghost w-full justify-between", className)}
      >
        <span>Animations</span>
        <span className="flex items-center gap-2 text-sm text-haze">
          {reduced ? "Off" : "On"}
          {reduced ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setMotionEnabled(reduced)}
      aria-label={label}
      title={label}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full text-haze transition-colors hover:bg-white/5 hover:text-paper",
        className,
      )}
    >
      {reduced ? <Play className="h-[17px] w-[17px]" aria-hidden /> : <Pause className="h-[17px] w-[17px]" aria-hidden />}
    </button>
  );
}
