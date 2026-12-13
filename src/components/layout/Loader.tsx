import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const SEEN_KEY = "rh-intro-seen";

/**
 * Short intro shown once per browser session. It waits for the display font
 * (at most ~1.1 s) so the hero type never swaps visibly, then lifts away.
 * Skipped entirely for reduced motion and repeat visits in the same session.
 */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"in" | "out" | "gone">(() => {
    try {
      if (prefersReducedMotion() || sessionStorage.getItem(SEEN_KEY)) return "gone";
    } catch {
      /* storage blocked: show the intro */
    }
    return "in";
  });

  useEffect(() => {
    if (phase === "gone") {
      onDone();
      return;
    }
    if (phase !== "in") return;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setPhase("out");
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* ignore */
      }
    };
    const minimum = new Promise((r) => setTimeout(r, 650));
    const fonts = document.fonts?.ready ?? Promise.resolve();
    Promise.all([minimum, fonts]).then(finish);
    const cap = setTimeout(finish, 1100);
    return () => clearTimeout(cap);
  }, [phase, onDone]);

  useEffect(() => {
    if (phase !== "out") return;
    onDone();
    const t = setTimeout(() => setPhase("gone"), 900);
    return () => clearTimeout(t);
  }, [phase, onDone]);

  if (phase === "gone") return null;

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[90] flex items-end bg-night transition-[clip-path] [transition-duration:900ms] [transition-timing-function:cubic-bezier(0.76,0,0.24,1)]"
      style={{ clipPath: phase === "out" ? "inset(0 0 100% 0)" : "inset(0 0 0% 0)" }}
    >
      <div className="container pb-12">
        <div className="h-px w-full overflow-hidden bg-white/10">
          <div className="h-full w-full origin-left animate-[loader-bar_1s_cubic-bezier(0.65,0,0.35,1)_forwards] bg-gradient-to-r from-cyan via-volt to-violet" />
        </div>
        <p className="mt-4 font-display text-lg text-haze">Rajath Hegde</p>
      </div>
      <style>{`@keyframes loader-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
    </div>
  );
}
