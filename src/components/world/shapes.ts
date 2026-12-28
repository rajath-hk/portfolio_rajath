import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { skillGroups } from "@/data/skills";

/**
 * Everything in the 3D world is built here from simple solids, painted per
 * facet: each triangle gets its own slight shade, which together with stepped
 * (toon) lighting gives the hand-painted, low-poly look. Parts that move
 * together are merged into one mesh.
 */

/** Small repeatable random numbers, so the world looks the same on every visit. */
export function random(seed: number) {
  let s = seed * 16807 + 11;
  return () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
}

type Vec = [number, number, number];
type PaintOptions = { jitter?: number; at?: Vec; turn?: Vec; size?: Vec; top?: string; seed?: number };

/** Flattens a solid into separate facets, moves it into place and colours it. `top` colours facets that face up. */
export function paint(source: THREE.BufferGeometry, color: string, o: PaintOptions = {}) {
  const geo = source.index ? source.toNonIndexed() : source;
  if (geo !== source) source.dispose();
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...(o.at ?? [0, 0, 0])),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.turn ?? [0, 0, 0]))),
    new THREE.Vector3(...(o.size ?? [1, 1, 1])),
  );
  geo.applyMatrix4(m);
  geo.computeVertexNormals();
  for (const name of Object.keys(geo.attributes)) if (name !== "position" && name !== "normal") geo.deleteAttribute(name);
  const rnd = random(o.seed ?? 3);
  const base = new THREE.Color(color);
  const up = o.top ? new THREE.Color(o.top) : null;
  const c = new THREE.Color();
  const normal = geo.attributes.normal;
  const colors = new Float32Array(geo.attributes.position.count * 3);
  for (let i = 0; i < geo.attributes.position.count; i += 3) {
    c.copy(up && normal.getY(i) > 0.55 ? up : base);
    c.offsetHSL(0, 0, (rnd() - 0.5) * 2 * (o.jitter ?? 0.035));
    for (let k = 0; k < 3; k++) c.toArray(colors, (i + k) * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

export function merge(parts: THREE.BufferGeometry[]) {
  const out = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  return out;
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const round = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 2, r);

/** Four steps of light instead of a smooth falloff. */
export function toonRamp() {
  const tex = new THREE.DataTexture(new Uint8Array([105, 165, 218, 255]), 4, 1, THREE.RedFormat);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

/* ------------------------------------------------------------------ */
/* Laptop                                                               */
/* ------------------------------------------------------------------ */

export const SCREEN = { w: 3.86, h: 2.41 };

export function laptopBase() {
  const parts = [
    paint(round(4.3, 0.24, 2.95, 0.11), "#6a45e6", { jitter: 0.025, top: "#7f5cf2" }),
    paint(box(3.8, 0.03, 1.45), "#1e1440", { at: [0, 0.125, -0.42], jitter: 0 }),
    paint(round(1.25, 0.03, 0.78, 0.014), "#5a37cf", { at: [0, 0.125, 0.92], jitter: 0.01 }),
  ];
  const rnd = random(8);
  const bright = ["#ffc93c", "#ff6b57", "#35c48f", "#f2559b"];
  for (let r = 0; r < 5; r++) {
    // The last row has a space bar.
    const keys = r === 4 ? [1, 1, 1, 5, 1, 1, 1] : Array.from({ length: 12 }, () => 1);
    const unit = 3.62 / keys.reduce((a, b) => a + b, 0);
    let x = -1.81;
    keys.forEach((k, i) => {
      const w = unit * k;
      const loud = rnd() > 0.88;
      parts.push(
        paint(box(w - 0.05, 0.07, 0.215), loud ? bright[(i + r) % bright.length] : "#fff3dd", {
          at: [x + w / 2, 0.165, -1.0 + r * 0.272],
          jitter: 0.02,
          seed: i + r * 13,
        }),
      );
      x += w;
    });
  }
  return merge(parts);
}

/** The lid, with its hinge at the origin. */
export function laptopLid() {
  return merge([
    paint(round(4.3, 2.86, 0.15, 0.07), "#6a45e6", { at: [0, 1.43, 0], jitter: 0.03 }),
    paint(box(4.06, 2.62, 0.02), "#140d2b", { at: [0, 1.45, 0.075], jitter: 0 }),
    paint(new THREE.CylinderGeometry(0.09, 0.09, 3.4, 8), "#3b2590", { at: [0, 0.02, -0.01], turn: [0, 0, Math.PI / 2] }),
    // A plain round badge on the back.
    paint(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 14), "#ffc93c", { at: [0, 1.5, -0.085], turn: [Math.PI / 2, 0, 0], jitter: 0.02 }),
  ]);
}

/* ------------------------------------------------------------------ */
/* Hero: burst, clouds, stars, arrow                                    */
/* ------------------------------------------------------------------ */

/** A comic starburst: uneven spikes, each with a lit and a shaded side. Unlit colours. */
export function burst() {
  const rnd = random(21);
  const n = 13;
  const pos: number[] = [];
  const col: number[] = [];
  const push = (pts: Vec[], color: string) => {
    const c = new THREE.Color(color);
    pts.forEach((p) => {
      pos.push(...p);
      col.push(c.r, c.g, c.b);
    });
  };
  const ring = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.16;
    return [Math.cos(a) * 2.1, Math.sin(a) * 2.1, 0] as Vec;
  });
  for (let i = 0; i < n; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % n];
    const mid = Math.atan2(a[1] + b[1], a[0] + b[0]) + (rnd() - 0.5) * 0.14;
    // Long spikes to the sides, short ones above and below, where the page has text.
    const upright = Math.sin(mid);
    const reach = (3.5 + rnd() * 1.7) * (1 - (upright > 0 ? 0.52 : 0.36) * Math.abs(upright) ** 1.6);
    const tip: Vec = [Math.cos(mid) * reach, Math.sin(mid) * reach, 0];
    const ridge: Vec = [Math.cos(mid) * 1.7, Math.sin(mid) * 1.7, 0.7];
    push([a, tip, ridge], rnd() > 0.5 ? "#ffd65c" : "#ffc93c");
    push([ridge, tip, b], rnd() > 0.5 ? "#ff9d2e" : "#f98527");
    push([a, ridge, [0, 0, 0.7]], "#ffc93c");
    push([ridge, b, [0, 0, 0.7]], "#ffb52e");
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return geo;
}

export function cloud(seed: number, color = "#7a5fd8") {
  const rnd = random(seed);
  const lumps = 5 + Math.floor(rnd() * 3);
  return merge(
    Array.from({ length: lumps }, (_, i) => {
      const t = i / (lumps - 1) - 0.5;
      const r = 0.5 + (0.5 - Math.abs(t)) * 0.9 + rnd() * 0.15;
      return paint(new THREE.IcosahedronGeometry(r, 1), color, {
        at: [t * 3.1, r * 0.32 + (rnd() - 0.5) * 0.2, (rnd() - 0.5) * 0.7],
        size: [1.1, 0.78, 0.8],
        turn: [rnd() * 3, rnd() * 3, rnd() * 3],
        seed: seed + i * 7,
        jitter: 0.03,
      });
    }),
  );
}

/** A four-pointed star. */
export function star() {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? 0.26 : 1;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.12, bevelSegments: 1 });
}

/** A mouse pointer as a solid object, its tip at the origin. */
export function arrow(grow = 0) {
  const pts: [number, number][] = [
    [0, 0],
    [0, -1.42],
    [0.33, -1.1],
    [0.57, -1.66],
    [0.84, -1.54],
    [0.6, -1.0],
    [1.02, -1.0],
  ];
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSize: 0.05 + grow,
    bevelThickness: 0.05 + grow * 0.4,
    bevelSegments: 1,
  });
}

/* ------------------------------------------------------------------ */
/* About: the island and the desk on it                                 */
/* ------------------------------------------------------------------ */

export function island(radius: number, depth: number, seed: number, grass = "#2fae78", rock = "#6b3d2c", edge = "#1f7d58") {
  const rnd = random(seed);
  const n = 20;
  const levels: [number, number][] = [
    [0, 1],
    [-0.09, 1.03],
    [-0.3, 0.86],
    [-0.62, 0.52],
    [-0.86, 0.22],
  ];
  const wobble = Array.from({ length: n }, () => 0.88 + rnd() * 0.2);
  const rings = levels.map(([y, r], l) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const rr = radius * r * wobble[i] * (l > 1 ? 0.86 + rnd() * 0.28 : 1);
      return [Math.cos(a) * rr, y * depth + (l > 1 ? (rnd() - 0.5) * depth * 0.12 : (rnd() - 0.5) * 0.06), Math.sin(a) * rr] as Vec;
    }),
  );
  const inner = rings[0].map(([x, , z]) => [x * 0.55, 0.03 + rnd() * 0.07, z * 0.55] as Vec);
  const pos: number[] = [];
  const col: number[] = [];
  const c = new THREE.Color();
  const tri = (a: Vec, b: Vec, d: Vec, color: string, jitter = 0.03) => {
    c.set(color).offsetHSL(0, 0, (rnd() - 0.5) * 2 * jitter);
    for (const v of [a, b, d]) {
      pos.push(...v);
      col.push(c.r, c.g, c.b);
    }
  };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tri([0, 0.05, 0], inner[j], inner[i], grass);
    tri(inner[i], inner[j], rings[0][i], grass);
    tri(inner[j], rings[0][j], rings[0][i], grass);
    for (let l = 0; l < levels.length - 1; l++) {
      const color = l === 0 ? edge : l === 1 ? rock : "#43264a";
      tri(rings[l][i], rings[l][j], rings[l + 1][i], color, 0.045);
      tri(rings[l][j], rings[l + 1][j], rings[l + 1][i], color, 0.045);
    }
    tri(rings[levels.length - 1][i], rings[levels.length - 1][j], [0, -depth, 0], "#2d1b45");
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Height of the desk top above the island's grass. */
export const DESK_Y = 1.42;

const tube = (r: number, h: number, sides = 7) => new THREE.CylinderGeometry(r, r, h, sides);

export function desk() {
  const wood = "#c97a43";
  const parts = [
    paint(round(3.6, 0.17, 1.7, 0.05), wood, { at: [0, DESK_Y - 0.085, 0], top: "#e2965a" }),
    ...[-1.6, 1.6].flatMap((x) =>
      [-0.65, 0.65].map((z) => paint(box(0.15, DESK_Y - 0.1, 0.15), "#9a5730", { at: [x, (DESK_Y - 0.1) / 2, z] })),
    ),
    // Mug
    paint(new THREE.CylinderGeometry(0.17, 0.15, 0.34, 10), "#ff6b57", { at: [1.28, DESK_Y + 0.17, 0.42] }),
    paint(new THREE.TorusGeometry(0.1, 0.03, 5, 9), "#ff6b57", { at: [1.47, DESK_Y + 0.18, 0.42] }),
    paint(tube(0.14, 0.02, 10), "#3a1d14", { at: [1.28, DESK_Y + 0.335, 0.42], jitter: 0 }),
    // Lamp
    paint(tube(0.24, 0.06, 10), "#2b1d5e", { at: [-1.45, DESK_Y + 0.03, -0.35] }),
    paint(tube(0.035, 0.95), "#2b1d5e", { at: [-1.6, DESK_Y + 0.48, -0.35], turn: [0, 0, 0.32] }),
    paint(tube(0.035, 0.8), "#2b1d5e", { at: [-1.42, DESK_Y + 1.18, -0.35], turn: [0, 0, -0.95] }),
    paint(new THREE.ConeGeometry(0.34, 0.42, 10, 1, true), "#ffc93c", { at: [-1.02, DESK_Y + 1.33, -0.35], turn: [0, 0, 0.5] }),
    // Stool
    paint(tube(0.48, 0.14, 12), "#f2559b", { at: [0.35, 0.82, 1.55], top: "#ff7ab5" }),
    paint(tube(0.07, 0.72), "#2b1d5e", { at: [0.35, 0.4, 1.55] }),
    paint(tube(0.36, 0.07, 10), "#2b1d5e", { at: [0.35, 0.06, 1.55] }),
    // Film camera on a tripod
    ...[0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      return paint(tube(0.035, 1.6), "#1e1440", { at: [2.85 + Math.cos(a) * 0.28, 0.75, 0.55 + Math.sin(a) * 0.28], turn: [Math.sin(a) * 0.36, 0, -Math.cos(a) * 0.36] });
    }),
    paint(round(0.78, 0.5, 0.42, 0.05), "#322266", { at: [2.85, 1.75, 0.55], turn: [0, 0.6, 0] }),
    paint(tube(0.17, 0.42, 10), "#120d24", { at: [2.46, 1.75, 0.82], turn: [0, 0.6, Math.PI / 2] }),
    paint(tube(0.2, 0.09, 12), "#ff6b57", { at: [2.74, 2.1, 0.62], turn: [Math.PI / 2, 0, 0.6] }),
    paint(tube(0.2, 0.09, 12), "#ff6b57", { at: [3.1, 2.1, 0.38], turn: [Math.PI / 2, 0, 0.6] }),
    // Clapperboard leaning on the desk leg
    paint(box(0.82, 0.56, 0.05), "#1e1440", { at: [-2.05, 0.34, 1.1], turn: [-0.25, 0.4, 0.05], jitter: 0 }),
    paint(box(0.82, 0.12, 0.06), "#fff3dd", { at: [-2.05, 0.7, 1.02], turn: [-0.25, 0.4, 0.24], jitter: 0 }),
    // Rocks and a bush
    paint(new THREE.DodecahedronGeometry(0.42), "#33507a", { at: [-2.9, 0.15, 0.2], size: [1, 0.8, 1], jitter: 0.05 }),
    paint(new THREE.DodecahedronGeometry(0.24), "#33507a", { at: [-2.55, 0.08, 0.72], jitter: 0.05 }),
    paint(new THREE.DodecahedronGeometry(0.3), "#33507a", { at: [2.2, 0.08, -1.7], jitter: 0.05 }),
    paint(new THREE.IcosahedronGeometry(0.55, 1), "#1f8a5f", { at: [-2.2, 0.35, -1.6], size: [1, 0.9, 1], jitter: 0.04 }),
    paint(new THREE.IcosahedronGeometry(0.36, 1), "#2fae78", { at: [-1.6, 0.25, -1.85], jitter: 0.04 }),
  ];
  return merge(parts);
}

export function grassBlade() {
  return paint(new THREE.ConeGeometry(0.055, 0.5, 3), "#3cc78c", { at: [0, 0.25, 0], jitter: 0.03 });
}

/* ------------------------------------------------------------------ */
/* Skills: one block per tool                                           */
/* ------------------------------------------------------------------ */

export const GROUP_COLORS = ["#6d47ea", "#b0319c", "#ef4f6b", "#ff7a45", "#ffa634", "#ffd34d"];

/** One entry per tool, in the order they are stacked. */
export const BLOCKS = skillGroups.flatMap((g, gi) => g.skills.map((s) => ({ group: gi, name: s.name })));

export const BLOCK = { w: 1.2, h: 0.66 };

export const blockGeometry = () => new RoundedBoxGeometry(BLOCK.w - 0.05, BLOCK.h - 0.05, BLOCK.w - 0.05, 1, 0.07);

/* ------------------------------------------------------------------ */
/* Projects: an object for each one, floating by the laptop             */
/* ------------------------------------------------------------------ */

/** MemoGraph: a small knowledge graph. */
function graphEmblem() {
  const nodes: [Vec, number, string][] = [
    [[0, 0, 0], 0.42, "#ffc93c"],
    [[1.05, 0.55, 0.2], 0.27, "#7fd4ff"],
    [[-0.95, 0.65, -0.1], 0.3, "#f2559b"],
    [[-0.7, -0.85, 0.25], 0.24, "#35c48f"],
    [[0.8, -0.8, -0.2], 0.3, "#a78bff"],
    [[0.15, 1.2, 0], 0.2, "#fff3dd"],
  ];
  const parts = nodes.map(([p, r, c], i) => paint(new THREE.IcosahedronGeometry(r, 1), c, { at: p, seed: i + 2 }));
  const up = new THREE.Vector3(0, 1, 0);
  for (const [a, b] of [[0, 1], [0, 2], [0, 3], [0, 4], [2, 5], [1, 5], [3, 4]]) {
    const from = new THREE.Vector3(...nodes[a][0]);
    const to = new THREE.Vector3(...nodes[b][0]);
    const dir = to.clone().sub(from);
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize()));
    const mid = from.add(to).multiplyScalar(0.5);
    parts.push(paint(tube(0.045, dir.length(), 5), "#fff3dd", { at: mid.toArray() as Vec, turn: [e.x, e.y, e.z], jitter: 0 }));
  }
  return merge(parts);
}

/** CampusQuiz: an answer sheet with one box ticked. */
function sheetEmblem() {
  const parts = [paint(round(1.8, 2.3, 0.12, 0.05), "#fff3dd", { jitter: 0.01 })];
  for (let i = 0; i < 4; i++) {
    const y = 0.75 - i * 0.5;
    const marked = i === 1;
    parts.push(paint(box(0.3, 0.3, 0.06), marked ? "#35c48f" : "#cbb8f5", { at: [-0.58, y, 0.08], jitter: 0 }));
    parts.push(paint(box(0.85, 0.12, 0.05), "#8f7ac9", { at: [0.18, y, 0.075], jitter: 0 }));
  }
  parts.push(paint(box(0.1, 0.42, 0.1), "#1e1440", { at: [-0.5, 0.3, 0.16], turn: [0, 0, -0.62], jitter: 0 }));
  parts.push(paint(box(0.1, 0.22, 0.1), "#1e1440", { at: [-0.68, 0.22, 0.16], turn: [0, 0, 0.75], jitter: 0 }));
  // Pencil
  parts.push(paint(tube(0.12, 1.7, 6), "#ffc93c", { at: [1.2, -0.1, 0.45], turn: [0, 0, -0.5] }));
  parts.push(paint(new THREE.ConeGeometry(0.12, 0.32, 6), "#1e1440", { at: [0.72, -0.98, 0.45], turn: [0, 0, Math.PI - 0.5] }));
  parts.push(paint(tube(0.125, 0.22, 6), "#ff6b57", { at: [1.65, 0.74, 0.45], turn: [0, 0, -0.5] }));
  return merge(parts);
}

/** Virtual Programming Lab: a code tag made of keys. */
function codeEmblem() {
  const bar = (x: number, y: number, r: number, l: number, c: string) => paint(round(0.26, l, 0.32, 0.06), c, { at: [x, y, 0], turn: [0, 0, r] });
  return merge([
    bar(-0.95, 0.33, -0.75, 0.98, "#ff8a5c"),
    bar(-0.95, -0.33, 0.75, 0.98, "#ff6b57"),
    bar(0.95, 0.33, 0.75, 0.98, "#ff8a5c"),
    bar(0.95, -0.33, -0.75, 0.98, "#ff6b57"),
    bar(0, 0, -0.32, 1.9, "#ffc93c"),
  ]);
}

export const emblems = () => [graphEmblem(), sheetEmblem(), codeEmblem()];

/* ------------------------------------------------------------------ */
/* Contact: the city                                                    */
/* ------------------------------------------------------------------ */

export type CityPlan = {
  buildings: { x: number; z: number; w: number; h: number; d: number }[];
  windows: { x: number; y: number; z: number; order: number }[];
};

/** Three streets of buildings, lower in the middle so the page's text has room, and a window list with a lighting order. */
export function planCity(width: number, count: number): CityPlan {
  const rnd = random(77);
  const buildings: CityPlan["buildings"] = [];
  const windows: CityPlan["windows"] = [];
  for (let row = 0; row < 3; row++) {
    const z = -1.2 - row * 2.4;
    const spread = width * (1 + row * 0.22);
    const n = Math.round(count * (0.8 + row * 0.2));
    for (let i = 0; i < n; i++) {
      const w = (spread / n) * (0.62 + rnd() * 0.3);
      const x = ((i + 0.5) / n - 0.5) * spread + (rnd() - 0.5) * 0.25;
      const h = (1.1 + row * 0.95 + rnd() * 1.9) * (0.62 + 0.55 * Math.min(1, Math.abs(x) / (width / 2)));
      buildings.push({ x, z, w, h, d: 0.9 });
      const cols = Math.max(2, Math.floor(w / 0.24));
      const rows = Math.floor((h - 0.3) / 0.33);
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          if (rnd() < 0.16) continue;
          windows.push({ x: x + ((c + 0.5) / cols - 0.5) * (w - 0.12), y: h - 0.3 - r * 0.33, z: z + 0.46, order: rnd() });
        }
      }
    }
  }
  return { buildings, windows };
}
