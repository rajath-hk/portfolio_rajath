import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { HUB_COUNT, heroState } from "./heroState";

/** Outer radius of the sculpture (outer ring plus nodes) at scale 1, in world units. */
const RADIUS = 1.95;

/**
 * The hero centrepiece: a faceted metallic core inside a lattice of connected
 * nodes, with signals travelling along the edges. It stands for what the work
 * is about: software as connected systems, and MemoGraph's knowledge graph.
 */

type Quality = { nodes: number; particles: number; signals: number };

const PALETTE = ["#3EE7F4", "#4D7CFF", "#A06BFF", "#3EE7F4", "#9aa6c4"];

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

function buildGraph(count: number) {
  const rand = mulberry32(7);
  const base: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const radius = 2.05 * (0.82 + rand() * 0.36);
    base.push(new THREE.Vector3(Math.cos(theta) * r * radius, y * radius * 0.92, Math.sin(theta) * r * radius));
  }
  // Connect each node to its three nearest neighbours.
  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  base.forEach((p, i) => {
    base
      .map((q, j) => ({ j, d: p.distanceToSquared(q) }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([i, j]);
        }
      });
  });
  const adjacency: number[][] = base.map(() => []);
  edges.forEach(([a, b], e) => {
    adjacency[a].push(e);
    adjacency[b].push(e);
  });
  const colors = base.map((_, i) => new THREE.Color(PALETTE[Math.floor(mulberry32(i + 11)() * PALETTE.length)]));
  const scales = base.map(() => 0.018 + rand() * 0.03);

  // Hubs: nodes spread evenly around the vertical axis near the middle band, so labels never bunch up.
  const hubs: number[] = [];
  for (let k = 0; k < HUB_COUNT; k++) {
    const target = (k / HUB_COUNT) * Math.PI * 2 + 0.4;
    let best = -1;
    let bestDiff = Infinity;
    base.forEach((p, i) => {
      if (hubs.includes(i) || Math.abs(p.y) > 1.1) return;
      const az = Math.atan2(p.z, p.x);
      const diff = Math.abs(Math.atan2(Math.sin(az - target), Math.cos(az - target)));
      if (diff < bestDiff) {
        bestDiff = diff;
        best = i;
      }
    });
    if (best >= 0) hubs.push(best);
  }
  return { base, edges, adjacency, colors, scales, hubs };
}

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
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
  // Frame-rate watch: if the device cannot keep the scene smooth, hand over to the static drawing.
  const perf = useRef({ frames: 0, time: 0, warm: 0, slowWindows: 0, done: false });
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const shadow = useRef<THREE.Mesh>(null);

  const graph = useMemo(() => buildGraph(quality.nodes), [quality.nodes]);
  const current = useMemo(() => graph.base.map((p) => p.clone()), [graph]);

  const linePositions = useMemo(() => new Float32Array(graph.edges.length * 6), [graph]);
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    return g;
  }, [linePositions]);

  const signals = useMemo(() => {
    const rand = mulberry32(99);
    return Array.from({ length: quality.signals }, () => ({
      edge: Math.floor(rand() * graph.edges.length),
      t: rand(),
      dir: 1,
      speed: 0.25 + rand() * 0.45,
    }));
  }, [graph, quality.signals]);
  const signalPositions = useMemo(() => new Float32Array(quality.signals * 3), [quality.signals]);
  const signalGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(signalPositions, 3));
    return g;
  }, [signalPositions]);

  const particleGeo = useMemo(() => {
    const rand = mulberry32(3);
    const arr = new Float32Array(quality.particles * 3);
    for (let i = 0; i < quality.particles; i++) {
      const r = 4.5 + rand() * 9;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      arr[i * 3] = r * Math.sin(ph) * Math.cos(th);
      arr[i * 3 + 1] = r * Math.cos(ph) * 0.7;
      arr[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, [quality.particles]);
  const particles = useRef<THREE.Points>(null);

  const shadowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(77, 124, 255,0.55)");
    grad.addColorStop(0.45, "rgba(160, 107, 255,0.18)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  /** Round sprite so points render as soft dots instead of squares. */
  const dotTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.85)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  // Geometries and textures created in useMemo are not owned by JSX, so dispose them here.
  useEffect(
    () => () => {
      lineGeo.dispose();
      signalGeo.dispose();
      particleGeo.dispose();
      shadowTex.dispose();
      dotTex.dispose();
    },
    [lineGeo, signalGeo, particleGeo, shadowTex, dotTex],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const smooth = useRef({ rx: 0, ry: 0, scroll: 0, page: 0, vel: 0, spin: 0, idle: 0 });
  const lastSpread = useRef(-1);

  const hoverDrawn = useRef(-2);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  const layout = (spread: number) => {
    graph.base.forEach((p, i) => current[i].copy(p).multiplyScalar(1 + spread));
    graph.edges.forEach(([a, b], e) => {
      current[a].toArray(linePositions, e * 6);
      current[b].toArray(linePositions, e * 6 + 3);
    });
    lineGeo.attributes.position.needsUpdate = true;
    const mesh = nodesRef.current;
    if (mesh) {
      current.forEach((p, i) => {
        dummy.position.copy(p);
        const hub = graph.hubs.indexOf(i);
        const boost = hub < 0 ? 1 : hub === heroState.hoverHub ? 3.2 : 1.8;
        dummy.scale.setScalar(graph.scales[i] * boost);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  };

  useEffect(() => {
    const mesh = nodesRef.current;
    if (mesh) graph.colors.forEach((c, i) => mesh.setColorAt(i, c));
    if (mesh?.instanceColor) mesh.instanceColor.needsUpdate = true;
    layout(0);
    lastSpread.current = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graph]);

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
    const k = 1 - Math.pow(0.002, dt);
    s.rx += (heroState.pointerY * 0.35 - s.rx) * k;
    s.ry += (heroState.pointerX * 0.5 - s.ry) * k;
    s.scroll += (heroState.scroll - s.scroll) * k;
    s.page += (heroState.page - s.page) * k;
    s.vel += (heroState.velocity - s.vel) * (1 - Math.pow(0.02, dt));
    // Scroll speed adds spin that carries on briefly, like a flywheel.
    s.spin += s.vel * dt * 2.4;
    const t = state.clock.elapsedTime;

    const g = group.current;
    if (g) {
      const { width: vw, height: vh } = state.viewport;
      const narrow = state.size.width < 900;
      // Hero: beside the name on wide screens, above it on phones.
      // On phones it fits the free band above the text that the hero reports.
      const band = Math.max(heroState.bandBottom - heroState.bandTop, 0.22);
      const bandMid = (heroState.bandTop + heroState.bandBottom) / 2;
      const heroX = narrow ? 0 : vw * 0.23;
      const heroY = narrow ? (0.5 - bandMid) * vh : 0;
      const heroScale = narrow ? Math.min((band * vh) / 2 / RADIUS, (vw * 0.48) / RADIUS, 0.9) : Math.min(1, vh / 6.4, vw / 9);
      // After the hero it drifts from side to side behind the sections.
      // Shaped so it rests near the page edges (beside the text) and crosses quickly.
      const raw = Math.sin(s.page * Math.PI * 5 - Math.PI / 2);
      const wave = Math.sign(raw) * Math.pow(Math.abs(raw), 0.3);
      const journeyX = wave * vw * (narrow ? 0.34 : 0.4);
      const journeyY = Math.cos(s.page * Math.PI * 3) * vh * 0.08;
      const journeyScale = heroScale * (narrow ? 0.8 : 0.72);
      const m = s.scroll;
      g.position.x = heroX + (journeyX - heroX) * m + s.ry * 0.25;
      g.position.y = heroY + (journeyY - heroY) * m - s.rx * 0.15 + (animate ? Math.sin(t * 0.6) * 0.06 : 0);
      g.scale.setScalar(heroScale + (journeyScale - heroScale) * m);
      // Idle spin, almost paused while a hub is hovered so its label stays put.
      if (animate) s.idle += dt * 0.08 * (heroState.hoverHub >= 0 ? 0.06 : 1);
      g.rotation.y = s.idle + s.ry + s.page * Math.PI * 3 + s.spin;
      g.rotation.x = s.rx * 0.6 + s.page * 1.4 + s.vel * 0.35;
      g.rotation.z = s.vel * 0.12;
      if (shadow.current) {
        shadow.current.visible = !narrow;
        shadow.current.position.x = g.position.x;
        shadow.current.position.y = g.position.y - 2.75 * g.scale.x;
        shadow.current.scale.setScalar(g.scale.x);
      }
    }
    if (core.current) {
      core.current.rotation.x = t * 0.15;
      core.current.rotation.z = t * 0.1;
    }
    if (shell.current) shell.current.rotation.y = -t * 0.12;
    if (ringA.current) ringA.current.rotation.z = t * 0.18;
    if (ringB.current) ringB.current.rotation.z = -t * 0.12;
    if (particles.current) {
      particles.current.rotation.y = t * 0.01 + s.ry * 0.2 + s.page * 1.2;
      particles.current.rotation.x = s.rx * 0.1 - s.page * 0.6;
    }
    if (shadow.current) {
      const m = shadow.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.9 * (1 - s.scroll);
    }

    // The graph opens up as the page scrolls and breathes out with scroll speed.
    const spread = s.scroll * 0.18 + Math.min(Math.abs(s.vel), 1) * 0.35;
    if (Math.abs(spread - lastSpread.current) > 0.002 || hoverDrawn.current !== heroState.hoverHub) {
      layout(spread);
      lastSpread.current = spread;
      hoverDrawn.current = heroState.hoverHub;
    }

    // Move each hub label to its node on screen; fade it as the node turns away or the hero scrolls off.
    if (g && heroState.hubEls.length) {
      g.updateMatrixWorld();
      const reach = Math.max(g.scale.x * RADIUS, 0.001);
      const heroFade = Math.max(0, 1 - s.scroll * 4);
      // Screen x of the sculpture's centre: labels right of it open leftwards, so they stay on screen.
      tmp.copy(g.position).project(state.camera);
      const centreX = ((tmp.x + 1) / 2) * state.size.width;
      graph.hubs.forEach((nodeIndex, h) => {
        const el = heroState.hubEls[h];
        if (!el) return;
        tmp.copy(current[nodeIndex]).applyMatrix4(g.matrixWorld);
        const facing = (tmp.z - g.position.z) / reach;
        tmp.project(state.camera);
        const x = ((tmp.x + 1) / 2) * state.size.width;
        const y = ((1 - tmp.y) / 2) * state.size.height;
        const front = Math.min(1, Math.max(0, (facing + 0.2) / 0.5));
        const o = (h === heroState.hoverHub ? 1 : front) * heroFade;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o < 0.08 ? "hidden" : "visible";
        el.style.zIndex = String(Math.round(front * 10));
        const side = x > centreX ? "left" : "right";
        if (el.dataset.side !== side) el.dataset.side = side;
      });
    }

    // Signals walk the graph edge by edge.
    if (animate) {
      signals.forEach((sig, i) => {
        sig.t += sig.speed * dt;
        if (sig.t >= 1) {
          const [a, b] = graph.edges[sig.edge];
          const arrived = sig.dir === 1 ? b : a;
          const options = graph.adjacency[arrived];
          sig.edge = options[Math.floor(Math.random() * options.length)];
          sig.dir = graph.edges[sig.edge][0] === arrived ? 1 : -1;
          sig.t = 0;
        }
        const [a, b] = graph.edges[sig.edge];
        const from = current[sig.dir === 1 ? a : b];
        const to = current[sig.dir === 1 ? b : a];
        signalPositions[i * 3] = from.x + (to.x - from.x) * sig.t;
        signalPositions[i * 3 + 1] = from.y + (to.y - from.y) * sig.t;
        signalPositions[i * 3 + 2] = from.z + (to.z - from.z) * sig.t;
      });
      signalGeo.attributes.position.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight position={[3, 4, 5]} intensity={1.5} color="#d6ecff" />
      <pointLight position={[-3, -1, 2.5]} intensity={14} color="#A06BFF" distance={12} />
      <pointLight position={[2.5, -2, -1.5]} intensity={10} color="#3EE7F4" distance={10} />

      <points ref={particles} geometry={particleGeo}>
        <pointsMaterial map={dotTex} alphaTest={0.01} size={0.05} color="#939DB8" transparent opacity={0.6} sizeAttenuation depthWrite={false} />
      </points>

      <group ref={group}>
        <mesh ref={core}>
          <icosahedronGeometry args={[0.82, 0]} />
          <meshPhysicalMaterial
            color="#202a44"
            metalness={1}
            roughness={0.24}
            clearcoat={1}
            clearcoatRoughness={0.15}
            flatShading
            envMapIntensity={1.4}
          />
        </mesh>
        <mesh ref={shell}>
          <icosahedronGeometry args={[1.12, 1]} />
          <meshBasicMaterial color="#3EE7F4" wireframe transparent opacity={0.16} />
        </mesh>

        <mesh ref={ringA} rotation={[Math.PI / 2.3, 0.3, 0]}>
          <torusGeometry args={[1.5, 0.012, 12, 160]} />
          <meshStandardMaterial color="#cfd8ea" metalness={1} roughness={0.2} />
        </mesh>
        <mesh ref={ringB} rotation={[Math.PI / 1.7, -0.5, 0.4]}>
          <torusGeometry args={[1.78, 0.007, 12, 180]} />
          <meshStandardMaterial color="#A06BFF" metalness={0.8} roughness={0.3} emissive="#3b1f7a" />
        </mesh>

        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial color="#3EE7F4" transparent opacity={0.22} depthWrite={false} />
        </lineSegments>

        <instancedMesh ref={nodesRef} args={[undefined, undefined, graph.base.length]}>
          <sphereGeometry args={[1, 14, 14]} />
          <meshStandardMaterial metalness={0.5} roughness={0.3} emissive="#1a2a55" emissiveIntensity={0.8} />
        </instancedMesh>

        <points geometry={signalGeo}>
          <pointsMaterial
            map={dotTex}
            size={0.14}
            color="#9ff6ff"
            transparent
            opacity={animate ? 1 : 0}
            sizeAttenuation
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      <mesh ref={shadow} position={[0, -2.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 6]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>
    </>
  );
}

export type GraphSculptureProps = {
  compact: boolean;
  animate: boolean;
  active: boolean;
  onFailure: () => void;
  /** Called when the frame rate stays too low; the caller swaps in the static drawing. */
  onSlow?: () => void;
};

export default function GraphSculpture({ compact, animate, active, onFailure, onSlow }: GraphSculptureProps) {
  const quality: Quality = compact
    ? { nodes: 38, particles: 220, signals: 8 }
    : { nodes: 64, particles: 650, signals: 16 };

  return (
    <Canvas
      dpr={compact ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 0, 7], fov: 40 }}
      gl={{ antialias: !compact, powerPreference: "high-performance", alpha: true }}
      frameloop={!active ? "never" : animate ? "always" : "demand"}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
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
