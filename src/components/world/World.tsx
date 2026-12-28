import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/motion";
import { world } from "./state";
import type { WorldHandle } from "./scene";

const SLOW_KEY = "rh-3d-slow";

/** Skip 3D without WebGL, on very low-memory devices, with Data Saver on, or after this visit already proved too slow. */
function lightModePreferred() {
  try {
    if (sessionStorage.getItem(SLOW_KEY) === "1") return true;
  } catch {
    /* storage blocked */
  }
  // Checked before the 3D code is downloaded. The test context is released straight away.
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return true;
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || nav.connection?.saveData === true;
}

/**
 * The canvas for the 3D world, fixed behind the page. Without WebGL (or when
 * the device is too slow) <html> gets the class "flat": the page then shows
 * its own flat drawings and screenshots in the same places (see .only-flat).
 */
const World = forwardRef<{ setRunning: (on: boolean) => void }>(function World(_, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<WorldHandle | null>(null);
  const running = useRef(true);
  const compact = useMediaQuery("(max-width: 900px)");
  const [flat, setFlat] = useState(lightModePreferred);

  useImperativeHandle(ref, () => ({
    setRunning: (on) => {
      running.current = on;
      handle.current?.setRunning(on);
    },
  }));

  useEffect(() => {
    if (!flat) return;
    document.documentElement.classList.add("flat");
    world.loaded = 1;
    world.ready = true;
    return () => document.documentElement.classList.remove("flat");
  }, [flat]);

  useEffect(() => {
    const el = canvas.current;
    if (flat || !el) return;
    let gone = false;
    import("./scene")
      .then(({ createWorld }) => {
        if (gone) return;
        handle.current = createWorld(el, {
          compact,
          onSlow: () => {
            try {
              sessionStorage.setItem(SLOW_KEY, "1");
            } catch {
              /* storage blocked */
            }
            setFlat(true);
          },
        });
        handle.current.setRunning(running.current);
      })
      .catch((error) => {
        console.warn("The 3D world could not start; showing the flat version.", error);
        if (!gone) setFlat(true);
      });
    const onLost = () => setFlat(true);
    el.addEventListener("webglcontextlost", onLost);
    return () => {
      gone = true;
      el.removeEventListener("webglcontextlost", onLost);
      handle.current?.dispose();
      handle.current = null;
    };
  }, [flat, compact]);

  // A canvas keeps its first WebGL context, so a new size class gets a new canvas.
  return flat ? null : <canvas key={compact ? "small" : "large"} ref={canvas} aria-hidden data-world className="pointer-events-none fixed inset-0 z-[1] h-full w-full" />;
});

export default World;
