import { useEffect } from "react";
import { world } from "@/components/world/state";
import { useReducedMotion } from "@/lib/motion";

/** Controls keep their own clicks and cursor; a press on one never reaches the world. */
const CONTROL = "a,button,input,textarea,select,label,[role='dialog'],[data-solid]";

/** Degrees of phone tilt that count as a full lean. */
const FULL_TILT = 22;

/**
 * Everything the visitor can do to the 3D world. The canvas sits behind the
 * page, so this listens on the window.
 *
 *   mouse   the arrow follows it and the scene leans with it; a click throws
 *           sparks; the laptop can be turned by dragging it
 *   touch   the scene follows a finger, also while it scrolls; a tap throws sparks
 *   tilt    leaning the phone leans the scene (where the browser allows it without asking)
 *
 * The eased pointer is also written to --px / --py for layers in the page.
 */
export function useWorldInput() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const root = document.documentElement;
    const passive = { passive: true } as const;
    const onControl = (t: EventTarget | null) => t instanceof Element && !!t.closest(CONTROL);
    const overLaptop = (x: number, y: number) => {
      const b = world.laptop;
      return b.rx > 0 && ((x - b.x) / b.rx) ** 2 + ((y - b.y) / b.ry) ** 2 <= 1;
    };

    let easedX = 0;
    let easedY = 0;
    let raf = 0;
    const ease = () => {
      easedX += (world.pointerX - easedX) * 0.08;
      easedY += (world.pointerY - easedY) * 0.08;
      root.style.setProperty("--px", easedX.toFixed(4));
      root.style.setProperty("--py", easedY.toFixed(4));
      raf = Math.abs(world.pointerX - easedX) + Math.abs(world.pointerY - easedY) > 0.002 ? requestAnimationFrame(ease) : 0;
    };
    const place = (x: number, y: number) => {
      world.pointerX = (x / window.innerWidth) * 2 - 1;
      world.pointerY = (y / window.innerHeight) * 2 - 1;
      world.touchedAt = performance.now();
      if (!raf) raf = requestAnimationFrame(ease);
    };

    let lastX = 0;
    let lastY = 0;
    let travelled = 0;
    const endDrag = () => {
      world.dragging = false;
      root.classList.remove("world-drag");
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      place(e.clientX, e.clientY);
      if (world.dragging) {
        if (!(e.buttons & 1)) return endDrag();
        world.dragX += e.clientX - lastX;
        world.dragY += e.clientY - lastY;
        travelled += Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY);
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }
      root.classList.toggle("world-hover", overLaptop(e.clientX, e.clientY) && !onControl(e.target));
    };
    const onDown = (e: PointerEvent) => {
      travelled = 0;
      if (e.pointerType === "touch" || e.button !== 0) return;
      if (!overLaptop(e.clientX, e.clientY) || onControl(e.target)) return;
      world.dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      root.classList.add("world-drag");
    };
    // Without this, turning the laptop would select the text behind it.
    const onMouseDown = (e: MouseEvent) => {
      if (world.dragging) e.preventDefault();
    };
    // "click" fires only for a real tap, never for a scroll.
    const onClick = (e: MouseEvent) => {
      if (e.detail === 0 || travelled > 6 || onControl(e.target) || !world.current) return;
      world.clicks.push({ x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 });
      if (world.clicks.length > 4) world.clicks.shift();
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) place(t.clientX, t.clientY);
    };
    const onLeave = () => {
      world.touchedAt = -Infinity;
      root.classList.remove("world-hover");
    };

    // Tilt is measured from a slowly moving rest position, so any way of holding the phone works.
    let restB: number | null = null;
    let restG = 0;
    const lean = (v: number) => Math.max(-1, Math.min(1, v / FULL_TILT));
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;
      // The angles wrap around when the phone turns over; start again from there.
      if (restB === null || Math.abs(e.beta - restB) > 80 || Math.abs(e.gamma - restG) > 80) {
        restB = e.beta;
        restG = e.gamma;
      }
      restB += (e.beta - restB) * 0.008;
      restG += (e.gamma - restG) * 0.008;
      world.tiltX = lean(e.gamma - restG);
      world.tiltY = lean(e.beta - restB);
    };
    const Orientation = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> })
      | undefined;
    const tilts = !!Orientation && !Orientation.requestPermission && window.matchMedia("(pointer: coarse)").matches;

    window.addEventListener("pointermove", onMove, passive);
    window.addEventListener("pointerdown", onDown, passive);
    window.addEventListener("pointerup", endDrag, passive);
    window.addEventListener("pointercancel", endDrag, passive);
    window.addEventListener("blur", endDrag);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("click", onClick, passive);
    window.addEventListener("touchstart", onTouch, passive);
    window.addEventListener("touchmove", onTouch, passive);
    root.addEventListener("mouseleave", onLeave);
    if (tilts) window.addEventListener("deviceorientation", onTilt, passive);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("blur", endDrag);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("click", onClick);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      root.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("deviceorientation", onTilt);
      root.classList.remove("world-hover", "world-drag");
      root.style.removeProperty("--px");
      root.style.removeProperty("--py");
      world.dragging = false;
      world.tiltX = world.tiltY = world.dragX = world.dragY = 0;
      world.touchedAt = -Infinity;
      world.clicks.length = 0;
    };
  }, [reduced]);
}
