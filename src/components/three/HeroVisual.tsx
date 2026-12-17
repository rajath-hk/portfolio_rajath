import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { useMediaQuery, useReducedMotion } from "@/lib/motion";

const KineticSculpture = lazy(() => import("./KineticSculpture"));

const SLOW_KEY = "rh-3d-slow";

/** Skip 3D up front on very low-memory devices, with Data Saver on, or after this visit already proved too slow. */
function lightModePreferred() {
  try {
    if (sessionStorage.getItem(SLOW_KEY) === "1") return true;
  } catch {
    /* storage blocked */
  }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || nav.connection?.saveData === true;
}

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const ok = !!gl;
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("3D scene failed, showing the static version instead.", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Static drawing of the sculpture's hero formation (a twisted stack of blades), used without WebGL and while the 3D chunk loads. */
export function StaticSculpture() {
  const n = 22;
  const blades = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const width = 1.2 + 0.8 * Math.sin(t * Math.PI);
    const angle = i * 0.19;
    // Projected width of a turned blade: its face plus its side.
    const w = (Math.abs(Math.cos(angle)) * width + Math.abs(Math.sin(angle)) * 0.42) * 70;
    const shade = 0.35 + 0.65 * Math.abs(Math.cos(angle));
    return { y: 330 - t * 260, w, shade };
  });
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="blade-metal" x1="0" x2="1">
          <stop offset="0%" stopColor="#6e6b66" />
          <stop offset="45%" stopColor="#e6e3dd" />
          <stop offset="100%" stopColor="#807c76" />
        </linearGradient>
        <radialGradient id="blade-floor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="362" rx="120" ry="16" fill="url(#blade-floor)" />
      {blades.map((b, i) => (
        <rect key={i} x={200 - b.w / 2} y={b.y} width={b.w} height="5" rx="2" fill="url(#blade-metal)" opacity={b.shade} />
      ))}
    </svg>
  );
}

export default function HeroVisual() {
  const reduced = useReducedMotion();
  const compact = useMediaQuery("(max-width: 900px)");
  const [supported, setSupported] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(true);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setSupported(!lightModePreferred() && hasWebGL()), []);

  // Stop rendering when the hero is off screen; saves battery and keeps scrolling smooth.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fallback = (
    <div className="relative h-full w-full">
      <div className="absolute left-1/2 top-[8%] w-[70vw] max-w-[360px] -translate-x-1/2 opacity-90 md:left-auto md:right-[8%] md:top-1/2 md:w-[min(40vw,520px)] md:max-w-none md:-translate-x-0 md:-translate-y-1/2">
        <StaticSculpture />
      </div>
    </div>
  );

  return (
    <div ref={box} className="h-full w-full">
      {supported && !failed ? (
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <KineticSculpture
              compact={compact}
              animate={!reduced}
              active={visible}
              onFailure={() => setFailed(true)}
              onSlow={() => {
                try {
                  sessionStorage.setItem(SLOW_KEY, "1");
                } catch {
                  /* storage blocked */
                }
                setFailed(true);
              }}
            />
          </Suspense>
        </SceneBoundary>
      ) : supported === null ? null : (
        fallback
      )}
    </div>
  );
}
