import { useEffect } from "react";
import { heroState } from "@/components/three/heroState";
import { ScrollTrigger, useReducedMotion } from "@/lib/motion";

/**
 * Page-wide motion input (home and project pages).
 *
 * - Pointer (mouse or pen): eased in one rAF loop and written to the CSS
 *   variables --px / --py (-1..1) on <html>, which [data-depth] layers use for
 *   parallax, and to heroState for the 3D scene.
 * - Scroll: page progress and velocity go to heroState.
 *
 * Nothing here causes a React render. With reduced motion only the scroll
 * progress is tracked.
 */
export function usePageMotion() {
  const reduced = useReducedMotion();
  useEffect(() => {
    const root = document.documentElement;

    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        heroState.page = self.progress;
        if (!reduced) heroState.velocity = Math.max(-1, Math.min(1, self.getVelocity() / 2500));
      },
    });

    if (reduced) return () => st.kill();

    const fine = window.matchMedia("(pointer: fine)").matches;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 20);
      last = now;
      const k = 1 - Math.pow(0.0025, dt);
      x += (tx - x) * k;
      y += (ty - y) * k;
      heroState.pointerX = x;
      heroState.pointerY = y;
      root.style.setProperty("--px", x.toFixed(4));
      root.style.setProperty("--py", y.toFixed(4));
      // Velocity settles back to rest between scroll events.
      heroState.velocity *= Math.pow(0.04, dt);
      const settled = Math.abs(tx - x) < 0.0005 && Math.abs(ty - y) < 0.0005 && Math.abs(heroState.velocity) < 0.001;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      wake();
    };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });

    return () => {
      st.kill();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", wake);
      root.style.removeProperty("--px");
      root.style.removeProperty("--py");
      heroState.pointerX = heroState.pointerY = heroState.velocity = heroState.page = 0;
    };
  }, [reduced]);
}
