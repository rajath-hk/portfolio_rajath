import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { useMediaQuery, useReducedMotion } from "@/lib/motion";

const GraphSculpture = lazy(() => import("./GraphSculpture"));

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

/** Static drawing of the sculpture, used without WebGL and while the 3D chunk loads. */
export function StaticSculpture() {
  const nodes = [
    [200, 70], [290, 105], [330, 190], [300, 285], [205, 330], [110, 290], [72, 195], [112, 105],
    [200, 150], [255, 205], [195, 255], [145, 200],
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0],
    [0, 8], [1, 9], [2, 9], [3, 10], [4, 10], [5, 11], [6, 11], [7, 8],
    [8, 9], [9, 10], [10, 11], [11, 8],
  ];
  const colors = ["#45E0EE", "#3D6BFF", "#8B5CF6", "#E7EBF3"];
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="sculpt-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3D6BFF" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#3D6BFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sculpt-core" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3a4870" />
          <stop offset="100%" stopColor="#10162a" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="190" fill="url(#sculpt-glow)" />
      <ellipse cx="200" cy="200" rx="165" ry="58" fill="none" stroke="#cfd8ea" strokeOpacity="0.35" transform="rotate(-18 200 200)" />
      <ellipse cx="200" cy="200" rx="178" ry="80" fill="none" stroke="#8B5CF6" strokeOpacity="0.4" transform="rotate(24 200 200)" />
      {edges.map(([a, b], i) => (
        <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke="#45E0EE" strokeOpacity="0.35" />
      ))}
      <polygon points="200,150 250,200 200,250 150,200" fill="url(#sculpt-core)" stroke="#45E0EE" strokeOpacity="0.4" />
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i > 7 ? 4 : 6} fill={colors[i % colors.length]} />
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

  useEffect(() => setSupported(hasWebGL()), []);

  // Stop rendering when the hero is off screen; saves battery and keeps scrolling smooth.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fallback = (
    <div className="h-full w-full p-[8%] opacity-80">
      <StaticSculpture />
    </div>
  );

  return (
    <div ref={box} className="h-full w-full">
      {supported && !failed ? (
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <GraphSculpture compact={compact} animate={!reduced} active={visible} onFailure={() => setFailed(true)} />
          </Suspense>
        </SceneBoundary>
      ) : supported === null ? null : (
        fallback
      )}
    </div>
  );
}
