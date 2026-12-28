import * as THREE from "three";
import { projects } from "@/data/projects";
import { between, clamp01, smoothstep, world, type Chapter } from "./state";
import {
  BLOCK,
  BLOCKS,
  DESK_Y,
  GROUP_COLORS,
  SCREEN,
  arrow,
  blockGeometry,
  burst,
  cloud,
  desk,
  emblems,
  grassBlade,
  island,
  laptopBase,
  laptopLid,
  paint,
  planCity,
  random,
  star,
  toonRamp,
} from "./shapes";

/**
 * The 3D world behind the page, in plain three.js. One fixed camera looks at
 * z = 0; every chapter has its own scene that arrives and leaves with the page
 * and sits in the free area the layout keeps for it (Chapter.stage). The laptop
 * is one object: it opens in the hero, lands on the desk, and comes back to
 * show the projects.
 */

const FOV = 30;
const DIST = 12;
/** World units between the top and bottom of the screen at z = 0. */
const H = 2 * DIST * Math.tan(((FOV / 2) * Math.PI) / 180);
const TAU = Math.PI * 2;

/** Frame-rate independent smoothing. */
const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

class Spring {
  v = 0;
  constructor(
    public x = 0,
    private k = 90,
    private c = 11,
  ) {}
  to(target: number, dt: number) {
    // Two half steps stay stable at low frame rates.
    for (let i = 0; i < 2; i++) {
      this.v += ((target - this.x) * this.k - this.v * this.c) * (dt / 2);
      this.x += this.v * (dt / 2);
    }
    return this.x;
  }
}

/** Screen heights a chapter's scene is away from its place: below while it arrives, above once it leaves. */
const travel = (c: Chapter) => (c.enter < 1 ? c.enter - 1 : c.p >= 1 ? 1 - c.seen : 0);

/** Cloud colours, by the sky they float in (data-sky). Dark enough for the page's text to read over them. */
const TINT: Record<string, string> = {
  hero: "#8468e0",
  about: "#2b8270",
  skills: "#c43f58",
  "project-0": "#4f66d2",
  "project-1": "#2a7f69",
  "project-2": "#b93b5a",
  contact: "#40539f",
};

/** What each part of the story looks at on the island: turn, zoom and the point kept in the middle. */
const BEATS = [
  { yaw: -0.5, zoom: 1, at: [0, 0.35, 0] },
  { yaw: -0.95, zoom: 1.75, at: [1.9, 1.35, 0.5] },
  { yaw: 0.12, zoom: 1.9, at: [0, 1.75, 0.2] },
  { yaw: 0.75, zoom: 0.94, at: [0, 0.6, 0] },
] as const;

const CLOUDS = [
  { x: -0.44, y: -0.06, z: -4.5, s: 1.15, seed: 4 },
  { x: 0.43, y: 0.02, z: -5.2, s: 1.35, seed: 9 },
  { x: -0.2, y: -0.62, z: -3.6, s: 0.8, seed: 13 },
  { x: 0.5, y: -0.5, z: -3.2, s: 0.95, seed: 17 },
  { x: -0.52, y: 0.62, z: -6, s: 1.2, seed: 22 },
  { x: 0.2, y: 0.78, z: -6.5, s: 1, seed: 27 },
];

export type WorldHandle = { setRunning: (on: boolean) => void; dispose: () => void };

export function createWorld(canvas: HTMLCanvasElement, opts: { compact: boolean; onSlow: () => void }): WorldHandle {
  const { compact } = opts;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const ratios = [Math.min(window.devicePixelRatio || 1, compact ? 2 : 1.75), 1.25, 1, 0.75];
  let ratio = 0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 40);
  camera.position.z = DIST;
  let W = H;

  /* Light: one warm key from the top left, a pink rim from behind, a cool fill. */
  const key = new THREE.DirectionalLight("#fff0d6", 2.5);
  key.position.set(-5, 8, 7);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(compact ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });
  key.shadow.bias = -0.0015;
  key.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight("#ff6ea8", 0.9);
  rim.position.set(6, 2, -4);
  scene.add(key, rim, new THREE.HemisphereLight("#cbb8ff", "#3a2a7a", 1.35));

  /* Paint: stepped light, facet colours, and soft streaks like dry brush strokes. */
  const ramp = toonRamp();
  const makePaint = (o: THREE.MeshToonMaterialParameters = {}) => {
    const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, ...o });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vPaint;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPaint = position;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vPaint;")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          {
            vec3 q = vPaint * vec3(2.6, 7.5, 2.6);
            float n = sin(q.x + sin(q.y * 1.3 + q.z) * 1.7) * sin(q.y * 0.9 + sin(q.x * 0.7) * 2.0 + q.z);
            diffuseColor.rgb *= 0.965 + 0.075 * smoothstep(0.02, 0.22, n);
          }`,
        );
    };
    return m;
  };
  const paintMat = makePaint();
  const cloudMat = makePaint({ transparent: true, opacity: 0.92 });
  const solid = (geo: THREE.BufferGeometry, mat: THREE.Material = paintMat, shadows = true) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = mesh.receiveShadow = shadows;
    return mesh;
  };

  /* ---------------------------------------------------------------- */
  /* Laptop                                                             */
  /* ---------------------------------------------------------------- */

  const loader = new THREE.TextureLoader();
  let pending = projects.length;
  const shots = projects.map((p) => {
    const shot = p.screenshots[0].src === projects[1].screenshots[0].src ? p.screenshots[1] : p.screenshots[0];
    const done = () => {
      pending--;
      world.loaded = Math.max(world.loaded, 0.3 + 0.7 * (1 - pending / projects.length));
    };
    const tex = loader.load(shot.src, done, undefined, done);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    // Fill the screen's width and keep the top of the screenshot.
    const seen = Math.min(1, shot.width / shot.height / (SCREEN.w / SCREEN.h));
    tex.repeat.set(1, seen);
    tex.offset.set(0, 1 - seen);
    return tex;
  });
  world.loaded = Math.max(world.loaded, 0.3);

  const screenMat = new THREE.MeshBasicMaterial({ map: shots[0], toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), screenMat);
  screen.position.set(0, 1.45, 0.09);
  const lid = new THREE.Group();
  lid.position.set(0, 0.1, -1.42);
  lid.add(solid(laptopLid()), screen);
  const body = new THREE.Group();
  // Turn around the middle of the open laptop instead of its base.
  body.position.set(0, -1.15, 0.3);
  body.add(solid(laptopBase()), lid);
  const laptop = new THREE.Group();
  laptop.add(body);
  scene.add(laptop);

  /* ---------------------------------------------------------------- */
  /* Hero: burst and arrow                                              */
  /* ---------------------------------------------------------------- */

  const boom = new THREE.Mesh(burst(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }));
  scene.add(boom);

  const pointer = new THREE.Group();
  const arrowFace = solid(paint(arrow(), "#fff3dd", { jitter: 0.012 }));
  const arrowEdge = new THREE.Mesh(arrow(0.09), new THREE.MeshBasicMaterial({ color: "#150f26" }));
  arrowEdge.position.z = -0.14;
  arrowEdge.scale.z = 0.7;
  pointer.add(arrowFace, arrowEdge);
  scene.add(pointer);

  /* ---------------------------------------------------------------- */
  /* About: the island                                                  */
  /* ---------------------------------------------------------------- */

  const isle = new THREE.Group();
  const seat = new THREE.Object3D();
  seat.position.set(0, DESK_Y + 1.15 * 0.42, -0.12);
  seat.scale.setScalar(0.42);
  isle.add(solid(island(3.9, 3.5, 5)), solid(desk()), seat);
  {
    const rnd = random(31);
    const count = compact ? 70 : 130;
    const blades = new THREE.InstancedMesh(grassBlade(), paintMat, count);
    const m = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = rnd() * TAU;
      const r = 2.1 + rnd() * 1.35;
      m.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r);
      m.rotation.set((rnd() - 0.5) * 0.5, rnd() * 3, (rnd() - 0.5) * 0.5);
      m.scale.setScalar(0.5 + rnd() * 0.75);
      m.updateMatrix();
      blades.setMatrixAt(i, m.matrix);
    }
    blades.receiveShadow = true;
    isle.add(blades);
  }
  const islets = [
    { at: [-5.2, 1.3, -2.5], s: 0.26, seed: 41 },
    { at: [5.3, -0.6, -2], s: 0.32, seed: 43 },
    { at: [3.9, 2.9, -4], s: 0.18, seed: 47 },
  ].map((o) => {
    const mesh = solid(island(3.4, 3.2, o.seed), paintMat, false);
    mesh.position.set(o.at[0], o.at[1], o.at[2]);
    isle.add(mesh);
    mesh.userData.size = o.s;
    return mesh;
  });
  scene.add(isle);

  /* The project objects: they circle the island at the end of the story and stand by the laptop in Projects. */
  const tokens = emblems().map((geo) => {
    const mesh = solid(geo);
    scene.add(mesh);
    return { mesh, size: new Spring(0, 120, 13) };
  });

  /* ---------------------------------------------------------------- */
  /* Skills: the tower                                                  */
  /* ---------------------------------------------------------------- */

  const tower = new THREE.Group();
  const N = BLOCKS.length;
  const blockMat = new THREE.MeshToonMaterial({ gradientMap: ramp });
  const blocks = new THREE.InstancedMesh(blockGeometry(), blockMat, N);
  blocks.castShadow = blocks.receiveShadow = true;
  blocks.frustumCulled = false;
  BLOCKS.forEach((b, i) => blocks.setColorAt(i, new THREE.Color(GROUP_COLORS[b.group])));

  // Every tool's name, drawn once into one texture: one cell per block.
  const COLS = 4;
  const ROWS = Math.ceil(N / COLS);
  const names = document.createElement("canvas");
  names.width = COLS * 256;
  names.height = ROWS * 128;
  const nameTex = new THREE.CanvasTexture(names);
  nameTex.colorSpace = THREE.SRGBColorSpace;
  nameTex.anisotropy = 8;
  const drawNames = () => {
    const c = names.getContext("2d")!;
    c.clearRect(0, 0, names.width, names.height);
    c.textAlign = "center";
    c.textBaseline = "middle";
    BLOCKS.forEach((b, i) => {
      c.fillStyle = b.group < 3 ? "#fff3dd" : "#1b1233";
      // Long names are set on two lines.
      const words = b.name.split(" ");
      const lines = b.name.length > 11 && words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [b.name];
      let size = lines.length > 1 ? 40 : 56;
      const fit = () => {
        c.font = `700 ${size}px Figtree, system-ui, sans-serif`;
        return Math.max(...lines.map((l) => c.measureText(l).width)) <= 218;
      };
      while (!fit() && size > 20) size -= 2;
      const x = ((i % COLS) + 0.5) * 256;
      const y = (Math.floor(i / COLS) + 0.5) * 128;
      lines.forEach((l, k) => c.fillText(l, x, y + (k - (lines.length - 1) / 2) * size * 1.02));
    });
    nameTex.needsUpdate = true;
  };
  drawNames();
  document.fonts?.load("700 40px Figtree").then(drawNames, () => undefined);

  const nameGeo = new THREE.PlaneGeometry(BLOCK.w * 0.92, BLOCK.w * 0.46);
  nameGeo.translate(0, 0, (BLOCK.w - 0.05) / 2 + 0.006);
  const cells = new Float32Array(N * 2);
  BLOCKS.forEach((_, i) => cells.set([(i % COLS) / COLS, 1 - (Math.floor(i / COLS) + 1) / ROWS], i * 2));
  nameGeo.setAttribute("aCell", new THREE.InstancedBufferAttribute(cells, 2));
  const nameMat = new THREE.MeshBasicMaterial({ map: nameTex, transparent: true, depthWrite: false, toneMapped: false });
  nameMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 aCell;")
      .replace("#include <uv_vertex>", `#include <uv_vertex>\nvMapUv = uv * vec2(${(1 / COLS).toFixed(6)}, ${(1 / ROWS).toFixed(6)}) + aCell;`);
  };
  const labels = new THREE.InstancedMesh(nameGeo, nameMat, N);
  labels.frustumCulled = false;
  labels.renderOrder = 2;
  const base = solid(island(2.5, 2.2, 61, "#ffc06a", "#a3423a", "#d9723f"));
  tower.add(base, blocks, labels);
  scene.add(tower);

  const lay = random(19);
  const places = BLOCKS.map((_, i) => {
    const layer = Math.floor(i / 2);
    return {
      x: (i % 2 ? 0.5 : -0.5) * BLOCK.w + (layer % 2 ? 0.17 : -0.17) + (lay() - 0.5) * 0.08,
      y: (layer + 0.5) * BLOCK.h + 0.08,
      z: (lay() - 0.5) * 0.16,
      yaw: (lay() - 0.5) * 0.16,
      from: (lay() - 0.5) * 2.4,
    };
  });
  const TOWER_H = Math.ceil(N / 2) * BLOCK.h;

  /* ---------------------------------------------------------------- */
  /* Contact: the city and the moon                                     */
  /* ---------------------------------------------------------------- */

  const city = new THREE.Group();
  scene.add(city);
  const moon = new THREE.Group();
  const moonBall = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshBasicMaterial({ color: "#ffe9b0" }));
  moon.add(moonBall);
  for (const [x, y, r] of [
    [-0.35, 0.3, 0.2],
    [0.25, -0.2, 0.28],
    [0.4, 0.42, 0.12],
    [-0.3, -0.45, 0.13],
  ]) {
    const crater = new THREE.Mesh(new THREE.CircleGeometry(r, 12), new THREE.MeshBasicMaterial({ color: "#f3cf86" }));
    crater.position.set(x, y, 1.02);
    moon.add(crater);
  }
  scene.add(moon);

  const CITY = 0.62;
  let lights: THREE.InstancedMesh | null = null;
  let order: number[] = [];
  let shown: number[] = [];
  const boxGeo = paint(new THREE.BoxGeometry(1, 1, 1), "#ffffff", { at: [0, 0.5, 0], jitter: 0.02 });
  const paneGeo = new THREE.PlaneGeometry(0.13, 0.19);
  const paneMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const buildCity = () => {
    city.children.slice().forEach((c) => {
      city.remove(c);
      (c as THREE.InstancedMesh).dispose();
    });
    const plan = planCity((W * 1.25) / CITY, Math.max(6, Math.round(W * 1.5)));
    const m = new THREE.Object3D();
    const walls = new THREE.InstancedMesh(boxGeo, paintMat, plan.buildings.length);
    const shade = ["#3f3690", "#322c7c", "#292566"];
    plan.buildings.forEach((b, i) => {
      m.position.set(b.x, 0, b.z);
      m.scale.set(b.w, b.h, b.d);
      m.updateMatrix();
      walls.setMatrixAt(i, m.matrix);
      walls.setColorAt(i, new THREE.Color(shade[Math.min(2, Math.round((-b.z - 1.2) / 2.4))]));
    });
    lights = new THREE.InstancedMesh(paneGeo, paneMat, plan.windows.length);
    m.scale.setScalar(1);
    plan.windows.forEach((w, i) => {
      m.position.set(w.x, w.y, w.z);
      m.updateMatrix();
      lights!.setMatrixAt(i, m.matrix);
      lights!.setColorAt(i, new THREE.Color("#1d1850"));
    });
    order = plan.windows.map((w) => w.order);
    shown = order.map(() => 0);
    walls.frustumCulled = lights.frustumCulled = false;
    city.add(walls, lights);
  };

  /* ---------------------------------------------------------------- */
  /* Sky: clouds, stars and sparks                                      */
  /* ---------------------------------------------------------------- */

  const clouds = CLOUDS.slice(0, compact ? 4 : 6).map((c) => {
    const mesh = new THREE.Mesh(cloud(c.seed, "#ffffff"), cloudMat);
    mesh.scale.setScalar(c.s * (compact ? 0.62 : 1));
    scene.add(mesh);
    return { ...c, mesh };
  });
  const tint = new THREE.Color(TINT.hero);
  const goal = new THREE.Color();

  const starGeo = star();
  const starMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const STARS = compact ? 16 : 26;
  const stars = new THREE.InstancedMesh(starGeo, starMat, STARS);
  stars.frustumCulled = false;
  const starRnd = random(52);
  const starList = Array.from({ length: STARS }, (_, i) => {
    stars.setColorAt(i, new THREE.Color(["#fff3dd", "#ffc93c", "#cbb8f5", "#ff8a6b"][Math.floor(starRnd() * 4)]));
    return { x: starRnd() - 0.5, y: starRnd() - 0.5, s: 0.045 + starRnd() * 0.09, ph: starRnd() * TAU, sp: 0.7 + starRnd() * 1.4 };
  });
  scene.add(stars);
  let starSize = 1;

  const SPARKS = 56;
  const sparks = new THREE.InstancedMesh(starGeo, starMat, SPARKS);
  sparks.frustumCulled = false;
  const sparkList = Array.from({ length: SPARKS }, (_, i) => {
    sparks.setColorAt(i, new THREE.Color(["#ffc93c", "#ff6b57", "#fff3dd", "#f2559b"][i % 4]));
    return { x: 0, y: 0, vx: 0, vy: 0, life: 0, spin: 0, s: 0 };
  });
  scene.add(sparks);
  let nextSpark = 0;
  const throwSparks = (x: number, y: number, count: number, power = 1) => {
    for (let i = 0; i < count; i++) {
      const s = sparkList[nextSpark++ % SPARKS];
      const a = (i / count) * TAU + Math.random() * 0.5;
      const v = (2.4 + Math.random() * 3) * power;
      Object.assign(s, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, life: 1, spin: Math.random() * 8 - 4, s: 0.08 + Math.random() * 0.11 });
    }
  };

  /* ---------------------------------------------------------------- */
  /* Frame                                                              */
  /* ---------------------------------------------------------------- */

  const obj = new THREE.Object3D();
  const color = new THREE.Color();
  const v3 = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const quat2 = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const size = new THREE.Vector3();
  const pos2 = new THREE.Vector3();
  const smooth = { hero: 0, about: 0, skills: 0, projects: 0, contact: 0 };
  let px = 0;
  let py = 0;
  let yaw = 0;
  let pitch = 0;
  let yawV = 0;
  let pitchV = 0;
  let open = 0;
  let shot = 0;
  let wasProject = 0;
  const spin = new Spring(0, 46, 9);
  let turns = 0;
  const pop = new Spring(0, 130, 10);
  const arrowX = new Spring(0, 60, 9);
  const arrowY = new Spring(0, 60, 9);
  const arrowZ = new Spring(0, 160, 12);
  let lit = 0;
  let sentAt = -1;

  /** Middle of a chapter's stage in world units, and the scale at which a w x h object fits it. */
  const place = (c: Chapter, w: number, h: number) => ({
    x: c.stage.x * W,
    y: c.stage.y * H + travel(c) * H,
    s: Math.min((c.stage.w * W) / w, (c.stage.h * H) / h),
  });

  const frame = (t: number, dt: number) => {
    const { hero, about, skills, projects: work, contact } = world.chapters;
    for (const id of Object.keys(smooth) as (keyof typeof smooth)[]) {
      const c = world.chapters[id];
      // Off-screen chapters jump straight to their state, so nothing replays when they come back.
      smooth[id] = c.seen > 0 ? damp(smooth[id], c.p, 9, dt) : c.p;
    }
    const idle = performance.now() - world.touchedAt > 2600;
    px = damp(px, idle ? world.tiltX : world.pointerX, 4, dt);
    py = damp(py, idle ? world.tiltY : world.pointerY, 4, dt);

    /* Laptop turning by hand: it follows the drag, then swings back. */
    if (world.dragging || world.dragX || world.dragY) {
      yawV = (world.dragX * 0.009) / Math.max(dt, 0.008);
      pitchV = (world.dragY * 0.005) / Math.max(dt, 0.008);
      yaw += world.dragX * 0.009;
      pitch = Math.max(-0.5, Math.min(0.7, pitch + world.dragY * 0.005));
      world.dragX = world.dragY = 0;
    } else {
      yawV += (-yaw * 26 - yawV * 5.2) * dt;
      pitchV += (-pitch * 40 - pitchV * 9) * dt;
      yaw += yawV * dt;
      pitch += pitchV * dt;
    }

    /* The project on the screen changes halfway through a full turn. */
    const wanted = work.seen > 0.02 ? world.project : world.heroShot;
    if (wanted !== wasProject) {
      wasProject = wanted;
      turns++;
      pop.v += 3.4;
    }
    const spun = spin.to(turns * TAU, dt);
    if (shot !== wanted && turns * TAU - spun < Math.PI) {
      shot = wanted;
      screenMat.map = shots[shot];
    }
    pop.to(0, dt);
    open = damp(open, world.introReady ? 1 : 0, 2.6, dt);

    const inWork = work.seen > 0 && about.seen === 0 && hero.seen === 0;
    const inOpening = hero.seen > 0 || about.seen > 0;
    laptop.visible = inWork || inOpening;

    /* Hero ---------------------------------------------------------- */
    const h = place(hero, 4.9, 4.2);
    const hp = smooth.hero;
    const arrive = smoothstep(open);
    if (inOpening) {
      const hold = world.hold;
      const shake = hold * hold * 0.05;
      pos.set(
        h.x + Math.sin(t * 61) * shake,
        h.y - (1 - arrive) * 2.4 + Math.sin(t * 1.3) * 0.06 + Math.cos(t * 53) * shake,
        hp * 1.6,
      );
      euler.set(0.3 + py * 0.16 + pitch + hp * 0.35, -0.34 + px * 0.4 + yaw + spun + hp * 1.7 + (1 - arrive) * 2.2, Math.sin(t * 0.9) * 0.025);
      quat.setFromEuler(euler);
      size.setScalar(h.s * (0.55 + 0.45 * arrive) * (1 + hold * 0.07 + pop.x * 0.35));
    }

    /* About --------------------------------------------------------- */
    isle.visible = about.seen > 0;
    let circle = 0;
    if (isle.visible) {
      const a = place(about, 8.2, 6.4);
      const at = smooth.about * (BEATS.length - 1);
      const i = Math.min(BEATS.length - 2, Math.floor(at));
      // Rest on every part of the story, then move to the next.
      const k = between(at - i, 0.28, 0.82);
      const A = BEATS[i];
      const B = BEATS[i + 1];
      const zoom = a.s * mix(A.zoom, B.zoom, k);
      isle.scale.setScalar(zoom);
      isle.rotation.set(0.36 + py * 0.06, mix(A.yaw, B.yaw, k) + px * 0.14 + Math.sin(t * 0.4) * 0.03, 0);
      v3.set(mix(A.at[0], B.at[0], k), mix(A.at[1], B.at[1], k), mix(A.at[2], B.at[2], k)).multiplyScalar(zoom).applyEuler(isle.rotation);
      isle.position.set(a.x - v3.x, a.y - v3.y + Math.sin(t * 0.8) * 0.05, -v3.z - 0.6);
      islets.forEach((m, n) => {
        m.position.y += Math.sin(t * (0.7 + n * 0.2) + n * 2) * 0.0016;
        m.rotation.y = t * 0.12 * (n % 2 ? -1 : 1);
        // Small islands shrink away when the turn would carry them behind the text.
        isle.updateMatrixWorld();
        isle.localToWorld(v3.copy(m.position)).project(camera);
        const c = about.stage;
        const clear = W > H ? (v3.x / 2 - (c.x - c.w / 2)) * W : (c.y + c.h / 2 - v3.y / 2 + travel(about)) * H;
        const radius = 3.6 * m.userData.size * zoom;
        m.scale.setScalar(m.userData.size * between(clear - radius, -0.1, 0.6));
      });
      circle = between(smooth.about, 0.78, 0.95);

      // The laptop leaves the hero and lands on the desk.
      const land = between(about.enter, 0.25, 1);
      if (land > 0) {
        isle.updateMatrixWorld();
        seat.matrixWorld.decompose(pos2, quat2, v3);
        if (land >= 1) {
          pos.copy(pos2);
          quat.copy(quat2);
          size.copy(v3);
        } else {
          pos.lerp(pos2, land);
          pos.y += Math.sin(land * Math.PI) * 0.5;
          quat.slerp(quat2, land);
          size.lerp(v3, land);
        }
      }
    }
    if (inOpening) {
      laptop.position.copy(pos);
      laptop.quaternion.copy(quat);
      laptop.scale.copy(size);
    }

    /* Projects ------------------------------------------------------ */
    const w = place(work, 5.4, 4);
    if (inWork) {
      const arriving = 1 - work.enter;
      laptop.position.set(w.x - 0.22 * w.s, w.y - 0.25 * w.s + Math.sin(t * 1.2) * 0.05, 0);
      laptop.rotation.set(0.24 + py * 0.14 + pitch, -0.3 + px * 0.36 + yaw + spun + arriving * 1.4, Math.sin(t * 0.8) * 0.02);
      laptop.scale.setScalar(w.s * (1 + pop.x * 0.3));
    }
    lid.rotation.x = mix(1.52, -0.3, inWork ? 1 : between(open, 0.35, 1)) + world.hold * 0.12;

    tokens.forEach(({ mesh, size: grow }, i) => {
      const own = inWork && world.project === i && work.enter > 0.7;
      const s = grow.to(own ? 1 : circle, dt);
      mesh.visible = s > 0.01 && (inWork || isle.visible);
      if (!mesh.visible) return;
      if (inWork) {
        mesh.position.set(Math.min(w.x + 2.1 * w.s, W / 2 - 1.05 * w.s), w.y + 1.62 * w.s + Math.sin(t * 1.5 + i) * 0.08, 1.1 * w.s);
        mesh.rotation.set(0.15 + py * 0.3, Math.sin(t * 0.8) * 0.5 + px * 0.5, 0.08);
        mesh.scale.setScalar(s * 0.52 * w.s);
      } else {
        const a = t * 0.45 + (i / 3) * TAU;
        const r = 4.1 * isle.scale.x;
        mesh.position.set(isle.position.x + Math.cos(a) * r * 0.86, isle.position.y + (2.5 + Math.sin(a * 2) * 0.25) * isle.scale.x, isle.position.z + Math.sin(a) * r * 0.55);
        mesh.rotation.set(0.1, Math.sin(t + i) * 0.5, 0);
        mesh.scale.setScalar(s * 0.5 * isle.scale.x);
      }
    });

    /* Burst and arrow ------------------------------------------------ */
    const leaving = 1 - between(hp, 0.25, 0.85);
    boom.visible = hero.seen > 0 && arrive * leaving > 0.01;
    if (boom.visible) {
      // Redrawn a few times a second, like a hand-inked animation.
      const beat = Math.floor(t * 5);
      const jump = Math.sin(beat * 12.9898) * 43758.5453;
      const r = jump - Math.floor(jump);
      const narrow = W < H;
      boom.position.set(h.x, h.y - (narrow ? 0.05 : 0.35) * h.s, -2.4);
      boom.rotation.set(py * 0.1, px * 0.16, (r - 0.5) * 0.05 + hp * 0.8);
      boom.scale.setScalar(h.s * 1.02 * arrive * leaving * (1 + r * 0.025 + world.hold * 0.3 + pop.x * 0.9));
      if (narrow) boom.scale.y *= 0.84;
    }
    pointer.visible = hero.seen > 0 && open > 0.5;
    if (pointer.visible) {
      const reach = h.s * 2.3;
      const toX = idle ? h.x + Math.cos(t * 0.55) * reach : mix(h.x, world.pointerX * W * 0.5, 0.62);
      const toY = idle ? h.y + 0.35 * h.s + Math.sin(t * 1.1) * h.s * 0.8 : mix(h.y, -world.pointerY * H * 0.5 + travel(hero) * H, 0.62);
      arrowX.to(toX, dt);
      // It keeps level with the laptop, so it never washes out the headline or the notes below.
      const near = 1 - 2.6 / 12;
      arrowY.to(Math.max((h.y - 0.9 * h.s) * near, Math.min((h.y + 1.9 * h.s) * near, toY)), dt);
      arrowZ.to(world.hold, dt);
      pointer.position.set(arrowX.x, arrowY.x + hp * 3, 2.6 - arrowZ.x * 0.5);
      pointer.rotation.set(-0.15 - arrowY.v * 0.05, 0.35 + arrowX.v * 0.09, 0.18 - arrowX.v * 0.045);
      pointer.scale.setScalar(Math.min(0.62, h.s * 0.58) * (1 - arrowZ.x * 0.18) * between(open, 0.5, 1));
    }

    /* Skills --------------------------------------------------------- */
    tower.visible = skills.seen > 0;
    if (tower.visible) {
      const c = skills.stage;
      const areaH = c.h * H;
      const sp = smooth.skills;
      const grown = clamp01(sp / 0.86) * (N + 2);
      const close = Math.min((c.w * W) / 3.5, 1.15);
      const whole = (areaH * 0.9) / (TOWER_H + 1.6);
      const out = between(sp, 0.88, 0.98);
      const s = mix(close, Math.min(close, whole), out);
      const top = Math.min(TOWER_H, (grown / 2) * BLOCK.h);
      // Follow the top of the tower while it grows, then step back to show all of it.
      const follow = Math.max(0, top - (areaH * 0.7) / close + 0.9);
      const baseY = c.y * H - areaH * 0.42;
      // While it steps back, the top stays inside the free area, below the headline.
      const ceiling = c.y * H + areaH * 0.46 - (top + 0.35) * s;
      tower.position.set(c.x * W, Math.min(baseY - follow * s * (1 - out), ceiling) + travel(skills) * H, -1);
      tower.scale.setScalar(s);
      tower.rotation.set(0.13 + py * 0.05, px * 0.3 + Math.sin(t * 0.5) * 0.06 + out * 0.35, Math.sin(t * 0.7) * 0.006 * (1 + top * 0.12));
      for (let i = 0; i < N; i++) {
        const b = places[i];
        const k = clamp01((grown - i) / 2);
        const fall = (1 - k) * (1 - k);
        const thud = k > 0.8 ? Math.sin((k - 0.8) * 5 * Math.PI) * 0.1 : 0;
        // Blocks drop from the top of the free area, never from behind the headline.
        const room = Math.max(1.4, Math.min(5, (c.y * H + areaH * 0.5 + travel(skills) * H - tower.position.y) / s - b.y - 0.5));
        obj.position.set(b.x + b.from * fall, b.y + fall * room, b.z);
        obj.rotation.set(fall * b.from, b.yaw + fall * 2 * Math.sign(b.from), fall * -b.from);
        obj.scale.set(1 + thud * 0.5, 1 - thud, 1 + thud * 0.5).multiplyScalar(k <= 0 ? 0 : Math.min(1, 0.3 + k * 2));
        obj.updateMatrix();
        blocks.setMatrixAt(i, obj.matrix);
        labels.setMatrixAt(i, obj.matrix);
      }
      blocks.instanceMatrix.needsUpdate = labels.instanceMatrix.needsUpdate = true;
    }

    /* Contact -------------------------------------------------------- */
    city.visible = moon.visible = contact.seen > 0;
    if (city.visible) {
      const y = travel(contact) * H;
      city.scale.setScalar(CITY);
      // The city rises as the visitor passes the form, so it never sits behind the contact details.
      const rise = 1 - between(smooth.contact, 0.3, 0.95);
      city.position.set(-px * 0.12, -H * (0.5 + rise * 0.62) - 0.62 + y, 0);
      city.rotation.y = px * 0.03;
      const wide = W > H;
      // On phones the headline needs the whole width, so the moon rises later, with the city.
      moon.position.set(W * (wide ? 0.42 : 0.36) - px * 0.2, H * (wide ? 0.3 : 0.1 - rise * 1.1) + y * 0.7, -5);
      moon.scale.setScalar(wide ? 1.05 : 0.5);
      moon.rotation.z = 0.2;
      if (world.lit > 1 && sentAt < 0) sentAt = t;
      if (world.lit <= 1) sentAt = -1;
      lit = damp(lit, clamp01(world.lit), 3, dt);
      const level = 0.2 + lit * 0.72 + (sentAt >= 0 ? 1 : 0);
      if (lights) {
        let changed = false;
        for (let i = 0; i < order.length; i++) {
          const on = order[i] < level ? 1 : 0;
          const next = damp(shown[i], on, 7, dt);
          if (Math.abs(next - shown[i]) < 0.002) continue;
          shown[i] = next;
          color.set("#1d1850").lerp(goal.set(i % 5 ? "#ffc93c" : "#ff9a6b"), next);
          lights.setColorAt(i, color);
          changed = true;
        }
        if (changed && lights.instanceColor) lights.instanceColor.needsUpdate = true;
      }
    }

    /* Sky ------------------------------------------------------------ */
    const now = world.current ?? "hero";
    tint.lerp(goal.set(TINT[now === "projects" ? `project-${world.project}` : now]), 1 - Math.exp(-3 * dt));
    cloudMat.color.copy(tint);
    clouds.forEach((c, i) => {
      const depth = (DIST - c.z) / DIST;
      const span = 1.7;
      // Drift up as the page scrolls and come round again from below.
      const raw = c.y + world.scroll * (0.34 + i * 0.05) + span / 2;
      const y = (raw - Math.floor(raw / span) * span - span / 2) * H * depth;
      c.mesh.position.set((c.x * W + Math.sin(t * 0.12 + i * 2) * 0.35 - px * (0.12 + i * 0.05)) * depth, y + py * 0.08, c.z);
      c.mesh.rotation.y = Math.sin(t * 0.2 + i) * 0.08;
    });
    starSize = damp(starSize, now === "skills" ? 0.55 : 1, 3, dt);
    starList.forEach((s, i) => {
      const raw = s.y + 0.5 + world.scroll * (0.12 + s.s * 0.8);
      const depth = 1.35;
      obj.position.set((s.x * W * 1.05 - px * s.s * 1.8) * depth, (raw - Math.floor(raw) - 0.5) * H * 1.15 * depth, -4.2);
      obj.rotation.set(0, Math.sin(t * s.sp * 0.6 + s.ph) * 0.9, 0);
      obj.scale.setScalar(s.s * starSize * (0.55 + 0.45 * Math.sin(t * s.sp + s.ph)) * (compact ? 0.8 : 1.15));
      obj.updateMatrix();
      stars.setMatrixAt(i, obj.matrix);
    });
    stars.instanceMatrix.needsUpdate = true;

    while (world.clicks.length) {
      const c = world.clicks.shift()!;
      throwSparks((c.x * W) / 2, (-c.y * H) / 2, 12);
      pop.v += 1.2;
    }
    sparks.visible = sparkList.some((s) => s.life > 0);
    if (sparks.visible) {
      sparkList.forEach((s, i) => {
        s.life = Math.max(0, s.life - dt * 1.25);
        s.vy -= 7 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        obj.position.set(s.x * 0.8, s.y * 0.8, 2.4);
        obj.rotation.set(0, 0, s.spin * (1 - s.life) * 2);
        obj.scale.setScalar(s.s * smoothstep(s.life * 1.6));
        obj.updateMatrix();
        sparks.setMatrixAt(i, obj.matrix);
      });
      sparks.instanceMatrix.needsUpdate = true;
    }

    /* Where the laptop is, so the page can tell when the mouse is over it. */
    const box = world.laptop;
    if (laptop.visible && (inWork || about.enter < 0.3)) {
      v3.copy(laptop.position).project(camera);
      const unit = (canvas.clientHeight / H) * laptop.scale.x;
      box.x = ((v3.x + 1) / 2) * canvas.clientWidth;
      box.y = ((1 - v3.y) / 2) * canvas.clientHeight;
      box.rx = 2.3 * unit;
      box.ry = 1.7 * unit;
    } else box.rx = box.ry = 0;
  };

  /* ---------------------------------------------------------------- */
  /* Loop, size and quality                                             */
  /* ---------------------------------------------------------------- */

  let cityFor = 0;
  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(ratios[ratio]);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    W = H * camera.aspect;
    if (Math.abs(W - cityFor) > 0.4) {
      cityFor = W;
      buildCity();
    }
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let raf = 0;
  let last = 0;
  let clock = 0;
  let running = true;
  let dead = false;
  let frames = 0;
  let spent = 0;
  let slowRuns = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const gap = now - last;
    last = now;
    const dt = Math.min(gap / 1000, 1 / 24);
    clock += dt;
    frame(clock, dt);
    renderer.render(scene, camera);
    if (!world.ready && pending <= 0) world.ready = true;

    // Drop the resolution when the device can't keep up, and give up on 3D if that isn't enough.
    if (gap > 250 || !world.introReady) return;
    frames++;
    spent += gap;
    if (frames < 50) return;
    const avg = spent / frames;
    frames = spent = 0;
    if (avg > 26 && ratio < ratios.length - 1) {
      ratio++;
      while (ratio < ratios.length - 1 && ratios[ratio] >= ratios[ratio - 1]) ratio++;
      resize();
    } else if (avg > 75) {
      if (++slowRuns >= 3) opts.onSlow();
    } else slowRuns = 0;
  };
  const sync = () => {
    const on = running && !document.hidden && !dead;
    if (on && !raf) {
      last = performance.now();
      frames = spent = 0;
      raf = requestAnimationFrame(loop);
    } else if (!on && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  document.addEventListener("visibilitychange", sync);

  // Prepare every shader and texture now, so no chapter stutters when it first appears.
  scene.traverse((o) => (o.visible = true));
  renderer.compile(scene, camera);
  shots.forEach((s) => s.image && renderer.initTexture(s));
  sync();

  return {
    setRunning: (on) => {
      running = on;
      sync();
    },
    dispose: () => {
      dead = true;
      sync();
      document.removeEventListener("visibilitychange", sync);
      ro.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((x) => x.dispose());
        if (o instanceof THREE.InstancedMesh) o.dispose();
      });
      [...shots, nameTex, ramp].forEach((x) => x.dispose());
      renderer.dispose();
      world.ready = false;
      world.laptop.rx = world.laptop.ry = 0;
    },
  };
}
