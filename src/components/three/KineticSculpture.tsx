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
 *   1 about     an architectural model of columns
 *   2 skills    a connected lattice of nodes
 *   3 projects  three floating device slabs
 *   4 creative  a curved wall of frames
 *   5 contact   a calm ring
 *
 * Every blade travels from one formation to the next with a slight delay
 * along the stack, so each change reads as one choreographed movement.
 */

type Pose = { p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3 };
type Quality = { blades: number };

const FORMATIONS = 6;

/** Where the sculpture sits in each formation: x and y as fractions of the viewport, then scale and tilt. */
const PLACEMENT = {
  wide: { x: [0.22, 0.4, 0, -0.33, 0.33, 0.33], y: [0, -0.02, 0, 0.02, 0, 0.2] },
  narrow: { x: [0, 0.3, 0, -0.26, 0.28, 0.3], y: [0, 0.08, 0, 0.1, 0.12, 0.34] },
  scale: [1, 0.64, 0.8, 0.82, 0.7, 0.6],
  pitch: [0.1, 0.52, 0.2, 0.06, 0.04, -0.42],
  yaw: [0, 0.72, 0, -0.28, 0, 0.58],
};

/** Material per formation: brushed silver, matte model, polished, graphite, silver, steel. */
const MATERIAL = {
  color: ["#cfd2d6", "#b8bbc1", "#d5d7da", "#4b5058", "#d2d4d7", "#a9b7c9"].map((c) => new THREE.Color(c)),
  roughness: [0.3, 0.5, 0.22, 0.16, 0.34, 0.22],
};

/** Small deterministic PRNG so the sculpture looks the same on every visit. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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
  const rand = mulberry32(5);
  const range = Array.from({ length: n }, (_, i) => i);

  const tower = range.map((i) => towerPose(i, n));

  // Columns on a grid, taller towards the middle, like an architect's massing model.
  const cols = 6;
  const rows = Math.ceil(n / cols);
  const architecture = range.map((i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = (c - (cols - 1) / 2) * 0.46;
    const z = (r - (rows - 1) / 2) * 0.46;
    const centre = 1 - Math.min(1, Math.hypot(x, z) / 1.6) * 0.55;
    const h = 0.35 + 2.1 * centre * (0.45 + 0.55 * rand());
    return pose(x, h / 2 - 1.2, z, 0, 0, 0, 0.3, h, 0.3);
  });

  // Nodes spread evenly on a sphere.
  const golden = Math.PI * (3 - Math.sqrt(5));
  const lattice = range.map((i) => {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const R = 1.55 * (0.86 + rand() * 0.28);
    return pose(Math.cos(th) * r * R, y * R, Math.sin(th) * r * R, rand() * 3, rand() * 3, rand() * 3, 0.17, 0.17, 0.17);
  });

  // Three device-like slabs, each built from thin layered sheets.
  const slabs = [
    { x: -0.55, y: 0.2, z: -0.5, w: 2.3, h: 1.45, ry: 0.32 },
    { x: 1.0, y: -0.25, z: 0.3, w: 1.1, h: 1.5, ry: -0.3 },
    { x: 0.15, y: -0.6, z: 0.95, w: 0.56, h: 1.12, ry: -0.08 },
  ];
  const devices = range.map((i) => {
    const s = slabs[i % 3];
    const j = Math.floor(i / 3);
    const back = j * 0.02;
    const k = 1 - j * 0.012;
    return pose(s.x - Math.sin(s.ry) * back, s.y, s.z - Math.cos(s.ry) * back, 0, s.ry, 0, s.w * k, s.h * k, 0.016);
  });

  // A concave wall of frames: a small spatial gallery.
  const gRows = 3;
  const gCols = Math.ceil(n / gRows);
  const R = 3.3;
  const gallery = range.map((i) => {
    const c = i % gCols;
    const r = Math.floor(i / gCols);
    const a = (c - (gCols - 1) / 2) * 0.25;
    return pose(Math.sin(a) * R, (r - (gRows - 1) / 2) * 0.62, R - 0.4 - Math.cos(a) * R, 0, -a, 0, 0.5, 0.38, 0.03);
  });

  // Radial fins forming a ring.
  const ring = range.map((i) => {
    const a = (i / n) * Math.PI * 2;
    return pose(Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0, 0, 0, a, 0.5, 0.045, 0.34);
  });

  // Lattice edges: each node to its three nearest neighbours.
  const keys = new Set<string>();
  const edges: [number, number][] = [];
  lattice.forEach((a, i) => {
    lattice
      .map((b, j) => ({ j, d: a.p.distanceToSquared(b.p) }))
      .filter((o) => o.j !== i)
      .sort((x, y) => x.d - y.d)
      .slice(0, 3)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!keys.has(key)) {
          keys.add(key);
          edges.push([i, j]);
        }
      });
  });

  return { list: [tower, architecture, lattice, devices, gallery, ring], edges };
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

function Sculpture({ quality, animate, onSlow }: { quality: Quality; animate: boolean; onSlow?: () => void }) {
  const n = quality.blades;
  const perf = useRef({ frames: 0, time: 0, warm: 0, slowWindows: 0, done: false });
  const group = useRef<THREE.Group>(null);
  const blades = useRef<THREE.InstancedMesh>(null);
  const material = useRef<THREE.MeshPhysicalMaterial>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const lines = useRef<THREE.LineSegments>(null);

  const formations = useMemo(() => buildFormations(n), [n]);
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.06), []);

  const linePositions = useMemo(() => new Float32Array(formations.edges.length * 6), [formations]);
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    return g;
  }, [linePositions]);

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
      lineGeo.dispose();
      shadowTex.dispose();
    },
    [geometry, lineGeo, shadowTex],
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
    const place = narrow ? PLACEMENT.narrow : PLACEMENT.wide;
    let x = lerpAt(place.x, stage) * vw;
    let y = lerpAt(place.y, stage) * vh;
    let scale = lerpAt(PLACEMENT.scale, stage) * Math.min(1, vh / 5.4, vw / 8.5);
    if (narrow) {
      // On phones the hero sculpture fits the free band above the name.
      const band = Math.max(heroState.bandBottom - heroState.bandTop, 0.22);
      const bandMid = (heroState.bandTop + heroState.bandBottom) / 2;
      const heroScale = Math.min((band * vh) / 3.9, (vw * 0.9) / 2.2, 0.95);
      const heroY = (0.5 - bandMid) * vh;
      const h = 1 - smoothstep(clamp01(stage));
      y = y * (1 - h) + heroY * h;
      scale = scale * (1 - h) + heroScale * h;
      x *= 1 - h;
    }
    // Each change of formation pulls the sculpture back in depth, then forward again.
    const dip = Math.sin(f * Math.PI) * (stage < FORMATIONS - 1 ? 1 : 0);
    g.position.set(x + s.ry * 0.18, y - s.rx * 0.12 + (animate ? Math.sin(t * 0.55) * 0.05 : 0), -dip * 1.4);
    g.scale.setScalar(scale);
    g.rotation.x = lerpAt(PLACEMENT.pitch, stage) + s.rx * 0.22 + s.vel * 0.2;
    // A slow, bounded sway after the hero, calmer at the closing ring, so every formation settles facing the visitor.
    const sway = Math.sin(s.idle * 2) * 0.35 * Math.min(1, stage) * (1 - clamp01(stage - 4) * 0.7);
    g.rotation.y = lerpAt(PLACEMENT.yaw, stage) + s.ry * 0.45 + sway + s.spin;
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

    // Lattice lines fade in around the skills formation.
    const ln = lines.current;
    if (ln) {
      const o = clamp01(1 - Math.abs(stage - 2) * 1.4) * 0.45;
      (ln.material as THREE.LineBasicMaterial).opacity = o;
      ln.visible = o > 0.01;
      if (ln.visible) {
        formations.edges.forEach(([a, b], e) => {
          work.positions[a].toArray(linePositions, e * 6);
          work.positions[b].toArray(linePositions, e * 6 + 3);
        });
        lineGeo.attributes.position.needsUpdate = true;
      }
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
      <directionalLight position={[-4, -2, -3]} intensity={0.9} color="#8fa8c8" />
      <pointLight position={[-2.5, 1.5, 3]} intensity={6} color="#f5f5f2" distance={10} />

      <mesh ref={shadow} rotation={[-Math.PI / 2.4, 0, 0]}>
        <planeGeometry args={[4, 4]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      <group ref={group}>
        <instancedMesh ref={blades} args={[geometry, undefined, n]} frustumCulled={false}>
          <meshPhysicalMaterial
            ref={material}
            color="#cfd2d6"
            metalness={1}
            roughness={0.3}
            clearcoat={0.5}
            clearcoatRoughness={0.25}
            envMapIntensity={1.15}
          />
        </instancedMesh>
        <lineSegments ref={lines} geometry={lineGeo} frustumCulled={false}>
          <lineBasicMaterial color="#d5d7da" transparent opacity={0} depthWrite={false} />
        </lineSegments>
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
      <Sculpture quality={quality} animate={animate} onSlow={onSlow} />
    </Canvas>
  );
}
