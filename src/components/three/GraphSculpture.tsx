import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { heroState } from "./heroState";

/**
 * The hero centrepiece: a faceted metallic core inside a lattice of connected
 * nodes, with signals travelling along the edges. It stands for what the work
 * is about: software as connected systems, and MemoGraph's knowledge graph.
 */

type Quality = { nodes: number; particles: number; signals: number };

const PALETTE = ["#45E0EE", "#3D6BFF", "#8B5CF6", "#45E0EE", "#9aa6c4"];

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
  return { base, edges, adjacency, colors, scales };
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

function Sculpture({ quality, animate }: { quality: Quality; animate: boolean }) {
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
    grad.addColorStop(0, "rgba(61,107,255,0.55)");
    grad.addColorStop(0.45, "rgba(139,92,246,0.18)");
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
  const smooth = useRef({ rx: 0, ry: 0, scroll: 0 });
  const lastSpread = useRef(-1);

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
        dummy.scale.setScalar(graph.scales[i]);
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
    const dt = Math.min(delta, 1 / 30);
    const s = smooth.current;
    const k = 1 - Math.pow(0.002, dt);
    s.rx += (heroState.pointerY * 0.35 - s.rx) * k;
    s.ry += (heroState.pointerX * 0.5 - s.ry) * k;
    s.scroll += (heroState.scroll - s.scroll) * k;
    const t = state.clock.elapsedTime;

    const g = group.current;
    if (g) {
      const spin = animate ? t * 0.08 : 0;
      g.rotation.y = spin + s.ry + s.scroll * 1.6;
      g.rotation.x = s.rx * 0.6 + s.scroll * 0.5;
      g.position.y = s.scroll * 1.4 + (animate ? Math.sin(t * 0.6) * 0.06 : 0);
      g.scale.setScalar(1 - s.scroll * 0.28);
    }
    if (core.current) {
      core.current.rotation.x = t * 0.15;
      core.current.rotation.z = t * 0.1;
    }
    if (shell.current) shell.current.rotation.y = -t * 0.12;
    if (ringA.current) ringA.current.rotation.z = t * 0.18;
    if (ringB.current) ringB.current.rotation.z = -t * 0.12;
    if (particles.current) particles.current.rotation.y = t * 0.01 + s.ry * 0.2;
    if (shadow.current) {
      const m = shadow.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.9 * (1 - s.scroll);
    }

    const spread = s.scroll * 0.45;
    if (Math.abs(spread - lastSpread.current) > 0.002) {
      layout(spread);
      lastSpread.current = spread;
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
      <pointLight position={[-3, -1, 2.5]} intensity={14} color="#8B5CF6" distance={12} />
      <pointLight position={[2.5, -2, -1.5]} intensity={10} color="#45E0EE" distance={10} />

      <points ref={particles} geometry={particleGeo}>
        <pointsMaterial map={dotTex} alphaTest={0.01} size={0.05} color="#8B94AA" transparent opacity={0.6} sizeAttenuation depthWrite={false} />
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
          <meshBasicMaterial color="#45E0EE" wireframe transparent opacity={0.16} />
        </mesh>

        <mesh ref={ringA} rotation={[Math.PI / 2.3, 0.3, 0]}>
          <torusGeometry args={[1.5, 0.012, 12, 160]} />
          <meshStandardMaterial color="#cfd8ea" metalness={1} roughness={0.2} />
        </mesh>
        <mesh ref={ringB} rotation={[Math.PI / 1.7, -0.5, 0.4]}>
          <torusGeometry args={[1.78, 0.007, 12, 180]} />
          <meshStandardMaterial color="#8B5CF6" metalness={0.8} roughness={0.3} emissive="#3b1f7a" />
        </mesh>

        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial color="#45E0EE" transparent opacity={0.22} depthWrite={false} />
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
};

export default function GraphSculpture({ compact, animate, active, onFailure }: GraphSculptureProps) {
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
      <Sculpture quality={quality} animate={animate} />
    </Canvas>
  );
}
