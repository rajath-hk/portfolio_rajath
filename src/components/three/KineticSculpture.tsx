import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { heroState } from "./heroState";

/**
 * The page's one 3D object: a kinetic sculpture of brushed-metal blades.
 * The same blades rearrange themselves for each chapter of the page:
 *
 *   0 hero      a twisted tower that turns with the pointer
 *   1 about     a spiral of radial fins
 *   2 skills    a sliced orb
 *   3 projects  a fanned deck of screens
 *   4 creative  a curved wall of frames
 *   5 contact   a calm ring
 *
 * Every formation is one compact, solid silhouette, so the object reads as the
 * same sculpture all the way down. Blades travel from one formation to the
 * next with a slight delay along the stack, so each change reads as one
 * choreographed movement.
 *
 * In the hero the sculpture stands beside the name. Below it, the sculpture
 * lives in the measured gap between two chapters (heroState.bands) and
 * scrolls away with it, so it marks each chapter and never covers text.
 */

type Pose = { p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3 };
type Quality = { blades: number };

const FORMATIONS = 6;

/** Hero placement: x and y as fractions of the viewport. Below the hero the chapter gaps place it. */
const HERO_WIDE = { x: 0.22, y: 0 };

/** Tilt per formation, so each one settles facing the visitor. */
const POSE = {
  pitch: [0.1, 0.28, 0.18, 0.12, 0.06, -0.42],
  yaw: [0, 0, 0.3, 0.35, 0, 0.58],
};

/** Size of each formation at scale 1, in scene units, used to fit it inside a chapter gap. */
const EXTENT = {
  height: [3.4, 3.1, 3.0, 2.6, 2.6, 3.2],
  width: [2.2, 2.5, 3.0, 2.7, 2.6, 3.2],
};

/**
 * Centre and width of the sculpture's column below the hero, as fractions of
 * the viewport. Keep in step with sculptureColumn() in lib/sceneStage.
 */
const BAND_X = { wide: 0.3, narrow: 0 };
const BAND_W = { wide: 0.26, narrow: 0.86 };

/**
 * Material per formation, all from the warm-silver family of the palette.
 * The orb at the Skills chapter straddles the dark page and the light surface,
 * so it is a mid graphite that reads on both. The closing ring picks up the steel accent.
 */
const MATERIAL = {
  color: ["#d6d3cd", "#cbc8c1", "#8a8c91", "#bcc4d0", "#d0cdc6", "#93a8cc"].map((c) => new THREE.Color(c)),
  roughness: [0.28, 0.24, 0.2, 0.18, 0.3, 0.2],
};

const euler = new THREE.Euler();
function pose(x: number, y: number, z: number, rx: number, ry: number, rz: number, sx: number, sy: number, sz: number): Pose {
  return { p: new THREE.Vector3(x, y, z), q: new THREE.Quaternion().setFromEuler(euler.set(rx, ry, rz)), s: new THREE.Vector3(sx, sy, sz) };
}

/** Twist of the hero tower, in radians per blade. */
const TWIST = 0.19;

function towerPose(i: number, n: number, twist = TWIST, sway = 0, out?: Pose): Pose {
  const t = i / (n - 1);
  const width = 1.2 + 0.8 * Math.sin(t * Math.PI);
  if (!out) return pose(0, (t - 0.5) * 3.1, 0, 0, i * twist + sway, 0, width, 0.05, 0.42);
  out.p.set(0, (t - 0.5) * 3.1, 0);
  out.q.setFromEuler(euler.set(0, i * twist + sway, 0));
  out.s.set(width, 0.05, 0.42);
  return out;
}

function buildFormations(n: number) {
  const range = Array.from({ length: n }, (_, i) => i);

  const tower = range.map((i) => towerPose(i, n));

  // A spiral of radial fins climbing a central axis, like a spiral stair seen as one solid.
  const spiral = range.map((i) => {
    const t = i / (n - 1);
    const a = t * Math.PI * 2 * 1.6;
    const r = 0.62;
    return pose(Math.cos(a) * r, (t - 0.5) * 2.7, Math.sin(a) * r, 0, -a, 0, 0.95, 0.05, 0.3);
  });

  // A sliced orb: square slabs whose width follows a sphere, with a slight twist up the stack.
  const orb = range.map((i) => {
    const t = i / (n - 1);
    const R = 1.4;
    const y = (t - 0.5) * 2 * R * 0.94;
    const w = Math.max(0.3, 2 * Math.sqrt(Math.max(0, R * R - y * y)));
    return pose(0, y, 0, 0, i * 0.022, 0, w, 0.05, w * 0.92);
  });

  // A fanned deck of screens, pivoting from one corner like cards held in a hand:
  // each blade is a thin portrait panel, so the stack reads as layered app windows.
  const cards = 6;
  const devices = range.map((i) => {
    const card = i % cards;
    const layer = Math.floor(i / cards);
    const t = card / (cards - 1) - 0.5;
    const rz = -t * 1.35;
    const arm = 1.05;
    // Each card is a few sheets thick; the sheets step back slightly, giving it a machined edge.
    return pose(-Math.sin(rz) * arm, -1.05 + Math.cos(rz) * arm + 0.35, t * 0.9 - layer * 0.022, 0, 0, rz, 0.92 - layer * 0.02, 1.36 - layer * 0.02, 0.014);
  });

  // A tight, concave wall of portrait frames: a small spatial gallery.
  const gCols = 6;
  const gRows = Math.ceil(n / gCols);
  const R = 2.6;
  const gallery = range.map((i) => {
    const c = i % gCols;
    const r = Math.floor(i / gCols);
    const a = (c - (gCols - 1) / 2) * 0.16;
    return pose(Math.sin(a) * R, ((gRows - 1) / 2 - r) * 0.5, R - Math.cos(a) * R, 0, -a, 0, 0.36, 0.44, 0.03);
  });

  // Radial fins forming a ring.
  const ring = range.map((i) => {
    const a = (i / n) * Math.PI * 2;
    return pose(Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0, 0, 0, a, 0.5, 0.045, 0.34);
  });

  return { list: [tower, spiral, orb, devices, gallery, ring] };
}

const smoothstep = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerpAt = (arr: number[], s: number) => {
  const a = Math.min(Math.floor(s), arr.length - 1);
  const b = Math.min(a + 1, arr.length - 1);
  const f = smoothstep(clamp01(s - a));
  return arr[a] + (arr[b] - arr[a]) * f;
};

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.85;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
      room.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose?.();
      });
    };
  }, [gl, scene]);
  return null;
}

/** With motion reduced the canvas only draws on demand; the sculpture still follows the page, so redraw on scroll and resize. */
function RedrawOnScroll() {
  const invalidate = useThree((st) => st.invalidate);
  useEffect(() => {
    const on = () => invalidate();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [invalidate]);
  return null;
}

function Sculpture({ quality, animate, onSlow }: { quality: Quality; animate: boolean; onSlow?: () => void }) {
  const n = quality.blades;
  const perf = useRef({ frames: 0, time: 0, warm: 0, slowWindows: 0, done: false });
  const group = useRef<THREE.Group>(null);
  const blades = useRef<THREE.InstancedMesh>(null);
  const material = useRef<THREE.MeshPhysicalMaterial>(null);
  const shadow = useRef<THREE.Mesh>(null);

  const formations = useMemo(() => buildFormations(n), [n]);
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.06), []);

  const shadowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(0,0,0,0.75)");
    grad.addColorStop(0.5, "rgba(0,0,0,0.25)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  // Objects created in useMemo are not owned by JSX, so dispose them here.
  useEffect(
    () => () => {
      geometry.dispose();
      shadowTex.dispose();
    },
    [geometry, shadowTex],
  );

  const work = useMemo(
    () => ({
      dummy: new THREE.Object3D(),
      positions: Array.from({ length: n }, () => new THREE.Vector3()),
      hero: Array.from({ length: n }, (_, i) => towerPose(i, n)),
      color: new THREE.Color(),
    }),
    [n],
  );
  const smooth = useRef({ rx: 0, ry: 0, stage: 0, vel: 0, spin: 0, idle: 0, py: 0, ring: 0 });

  useFrame((state, delta) => {
    const pf = perf.current;
    if (animate && onSlow && !pf.done && document.visibilityState === "visible") {
      pf.warm += delta;
      if (pf.warm > 1.5 && delta < 0.5) {
        pf.frames += 1;
        pf.time += delta;
        if (pf.time >= 3) {
          const fps = pf.frames / pf.time;
          pf.slowWindows = fps < 24 ? pf.slowWindows + 1 : 0;
          pf.frames = 0;
          pf.time = 0;
          if (pf.slowWindows >= 2) {
            pf.done = true;
            onSlow();
          }
        }
      }
    }

    const dt = Math.min(delta, 1 / 30);
    const s = smooth.current;
    const k = 1 - Math.pow(0.004, dt);
    s.rx += (heroState.pointerY - s.rx) * k;
    s.ry += (heroState.pointerX - s.ry) * k;
    s.py += (heroState.pointerY - s.py) * (1 - Math.pow(0.02, dt));
    s.stage += (heroState.stage - s.stage) * (animate ? 1 - Math.pow(0.012, dt) : 1);
    s.vel += (heroState.velocity - s.vel) * (1 - Math.pow(0.02, dt));
    // Scroll speed adds spin that carries on briefly, like a flywheel, then eases back to rest.
    s.spin += s.vel * dt * 1.6;
    s.spin *= Math.pow(0.35, dt);
    if (animate) s.idle += dt * 0.06;
    const t = animate ? state.clock.elapsedTime : 0;

    const g = group.current;
    const mesh = blades.current;
    if (!g || !mesh) return;

    const stage = Math.min(Math.max(s.stage, 0), FORMATIONS - 1);
    const from = Math.min(Math.floor(stage), FORMATIONS - 2);
    const f = stage - from;

    // Placement of the whole sculpture.
    const { width: vw, height: vh } = state.viewport;
    const narrow = state.size.width < 900;

    // Hero: beside the name on wide screens, in the free band above it on phones.
    let heroX = HERO_WIDE.x * vw;
    let heroY = HERO_WIDE.y * vh;
    let heroScale = Math.min(1, vh / 5.4, vw / 8.5);
    if (narrow) {
      const band = Math.max(heroState.bandBottom - heroState.bandTop, 0.22);
      const bandMid = (heroState.bandTop + heroState.bandBottom) / 2;
      heroX = 0;
      heroY = (0.5 - bandMid) * vh;
      heroScale = Math.min((band * vh) / 3.9, (vw * 0.9) / 2.2, 0.95);
    }

    // Below the hero: the chapter gap nearest the middle of the screen. While the
    // first chapter arrives, the sculpture glides from the hero into its gap.
    const bands = heroState.bands;
    const px = vh / state.size.height; // scene units per CSS pixel
    const scroll = window.scrollY;
    let bandIndex = 1;
    if (stage >= 1 && bands.length > 2) {
      let best = Infinity;
      for (let b = 1; b < bands.length; b++) {
        const mid = (bands[b].top + bands[b].bottom) / 2 - scroll;
        const d = Math.abs(mid - state.size.height / 2);
        if (d < best) {
          best = d;
          bandIndex = b;
        }
      }
    }
    const band = bands[bandIndex];
    let x = heroX;
    let y = heroY;
    let scale = heroScale;
    if (band) {
      const mid = (band.top + band.bottom) / 2 - scroll;
      const bandY = (state.size.height / 2 - mid) * px;
      const bandX = (narrow ? BAND_X.narrow : BAND_X.wide) * vw;
      // The formation being shown in that gap, so the size fits the shape that will settle there.
      const shape = Math.min(bandIndex, FORMATIONS - 1);
      const fit = Math.min(
        ((band.bottom - band.top) * px * 0.9) / EXTENT.height[shape],
        ((narrow ? BAND_W.narrow : BAND_W.wide) * vw) / EXTENT.width[shape],
        0.62,
      );
      const w = smoothstep(clamp01(stage));
      x = heroX + (bandX - heroX) * w;
      y = heroY + (bandY - heroY) * w;
      scale = heroScale + (Math.max(fit, 0.12) - heroScale) * w;
    }
    const settled = clamp01(stage);
    // Each change of formation pulls the sculpture back in depth, then forward again.
    // Pointer drift is smaller once the sculpture sits in a chapter gap, so it stays inside the gap.
    const dip = Math.sin(f * Math.PI) * (stage < FORMATIONS - 1 ? 1 : 0);
    const drift = 1 - settled * 0.6;
    g.position.set(x + s.ry * 0.18 * drift, y - s.rx * 0.12 * drift + (animate ? Math.sin(t * 0.55) * 0.05 * drift : 0), -dip * 0.9);
    g.scale.setScalar(scale);
    g.rotation.x = lerpAt(POSE.pitch, stage) + s.rx * 0.22 + s.vel * 0.2;
    // A slow, bounded sway after the hero, calmer at the closing ring, so every formation settles facing the visitor.
    const sway = Math.sin(s.idle * 2) * 0.3 * Math.min(1, stage) * (1 - clamp01(stage - 4) * 0.7);
    g.rotation.y = lerpAt(POSE.yaw, stage) + s.ry * 0.45 + sway + s.spin;
    // The closing ring turns slowly on its own axis.
    const ringWeight = clamp01((stage - 4) * 1.5);
    if (animate) s.ring += dt * 0.1 * ringWeight;
    g.rotation.z = s.ring * ringWeight;

    // The hero tower is live: the pointer changes its twist, and blades near the pointer reach outwards.
    const twist = TWIST + s.ry * 0.06 + s.vel * 0.08;
    const pointerLocalY = (-s.py * vh * 0.5 - g.position.y) / Math.max(scale, 0.001);
    for (let i = 0; i < n; i++) {
      const sway = animate ? Math.sin(t * 0.5 + i * 0.22) * 0.07 : 0;
      const hp = towerPose(i, n, twist, sway, work.hero[i]);
      const near = Math.exp(-Math.pow((hp.p.y - pointerLocalY) / 0.45, 2));
      hp.s.x *= 1 + near * 0.28 * (animate ? 1 : 0);
    }

    const list = formations.list;
    const A = from === 0 ? work.hero : list[from];
    const B = list[from + 1];
    const { dummy } = work;
    for (let i = 0; i < n; i++) {
      // Blades leave in order along the stack, so the change ripples through.
      const delay = (i / n) * 0.35;
      const fi = smoothstep(clamp01((f - delay) / 0.65));
      dummy.position.lerpVectors(A[i].p, B[i].p, fi);
      dummy.quaternion.slerpQuaternions(A[i].q, B[i].q, fi);
      dummy.scale.lerpVectors(A[i].s, B[i].s, fi);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      work.positions[i].copy(dummy.position);
    }
    mesh.instanceMatrix.needsUpdate = true;

    // Material follows the chapter.
    const m = material.current;
    if (m) {
      const a = Math.min(Math.floor(stage), FORMATIONS - 1);
      const b = Math.min(a + 1, FORMATIONS - 1);
      const mf = smoothstep(clamp01(stage - a));
      m.color.copy(MATERIAL.color[a]).lerp(MATERIAL.color[b], mf);
      m.roughness = lerpAt(MATERIAL.roughness, stage);
    }

    if (shadow.current) {
      const o = clamp01(1 - stage * 1.5);
      shadow.current.visible = o > 0.01;
      shadow.current.position.set(g.position.x, g.position.y - 1.95 * scale, -0.6);
      shadow.current.scale.set(scale * 1.25, scale * 0.6, 1);
      (shadow.current.material as THREE.MeshBasicMaterial).opacity = o * 0.85;
    }
  });

  return (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#ffffff" />
      <directionalLight position={[-4, -2, -3]} intensity={0.9} color="#7d9bcb" />
      <pointLight position={[-2.5, 1.5, 3]} intensity={6} color="#f2f0eb" distance={10} />

      <mesh ref={shadow} rotation={[-Math.PI / 2.4, 0, 0]}>
        <planeGeometry args={[4, 4]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      <group ref={group}>
        <instancedMesh ref={blades} args={[geometry, undefined, n]} frustumCulled={false}>
          <meshPhysicalMaterial
            ref={material}
            color="#d6d3cd"
            metalness={1}
            roughness={0.3}
            clearcoat={0.5}
            clearcoatRoughness={0.25}
            envMapIntensity={1.15}
          />
        </instancedMesh>
      </group>
    </>
  );
}

export type KineticSculptureProps = {
  compact: boolean;
  animate: boolean;
  active: boolean;
  onFailure: () => void;
  /** Called when the frame rate stays too low; the caller swaps in the static drawing. */
  onSlow?: () => void;
};

export default function KineticSculpture({ compact, animate, active, onFailure, onSlow }: KineticSculptureProps) {
  const quality: Quality = compact ? { blades: 24 } : { blades: 30 };

  return (
    <Canvas
      dpr={compact ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 0, 7], fov: 40 }}
      gl={{ antialias: !compact, powerPreference: "high-performance", alpha: true }}
      frameloop={!active ? "never" : animate ? "always" : "demand"}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onFailure();
        });
      }}
      aria-hidden
    >
      <Environment />
      {!animate && <RedrawOnScroll />}
      <Sculpture quality={quality} animate={animate} onSlow={onSlow} />
    </Canvas>
  );
}
