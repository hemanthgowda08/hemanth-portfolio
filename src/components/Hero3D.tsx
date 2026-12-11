"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, ContactShadows } from "@react-three/drei";
import { S, BG, FG } from "@/lib/state";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { profile } from "@/data/profile";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const OBJ = { folio: V(14, 0, -4), shelter: V(26, 2, -10), saathi: V(38, -1, -4), mediai: V(50, 1, -6), skills: V(64, 0, -8) };
const at = (o: THREE.Vector3, dz: number, lx: number) => ({ cam: o.clone().add(V(0, 0.3, dz)), look: o.clone().add(V(lx, 0, 0)) });
// One camera station per [data-st] section, in page order.
const ST = [
  { cam: V(0, 0, 7.5), look: V(0, -0.2, 0) }, { cam: V(0, 0.5, 5.8), look: V(-2.3, 0, 0) }, { cam: V(0, 0.3, 6), look: V(2.3, 0, 0) },
  at(OBJ.folio, 6, -2.4), at(OBJ.shelter, 7, 2.6), at(OBJ.saathi, 6.5, -2.4), at(OBJ.mediai, 6, 2.6),
  { cam: OBJ.skills.clone().add(V(0, 0, 11)), look: OBJ.skills.clone() }, { cam: V(0, 1, 10), look: V(0, 0, 0) },
];
const COL = { folio: "#8B5CF6", shelter: "#FF4A1C", saathi: "#22D3A5", mediai: "#FF3D81" };
const CATC = ["#00D9FF", "#FF4A1C", "#8B5CF6", "#22D3A5", "#FF3D81", "#FFD23F"];
const gl = (c: string) => ({ color: c, emissive: c, emissiveIntensity: 1.3, metalness: 0.4, roughness: 0.3 });
const metal = { metalness: 1, roughness: 0.2, color: "#C0C0C0" };
const glow = { color: "#FF4A1C", emissive: "#FF4A1C", emissiveIntensity: 1.2, metalness: 0.4, roughness: 0.3 };

const D = [0, 0, 0, 0, 0, 0, 0, 1, 1], LIGHT = new THREE.Color("#ECE7DE"), INK = new THREE.Color("#0A0A0A");
function Rig({ still }: { still: boolean }) {
  const look = useRef(V(0, 0, 0)), light = useRef<THREE.PointLight>(null!);
  useFrame(({ camera, pointer, scene }, dt) => {
    const els = document.querySelectorAll<HTMLElement>("[data-st]");
    const y = window.scrollY; let i = 0;
    els.forEach((e, k) => { if (y >= e.offsetTop) i = k; });
    i = Math.min(i, ST.length - 2);
    const a = els[i]?.offsetTop ?? 0, b = els[i + 1]?.offsetTop ?? a + 1;
    const t = THREE.MathUtils.smoothstep((y - a) / (b - a), 0, 1);
    let c = ST[i].cam.clone().lerp(ST[i + 1].cam, t), l = ST[i].look.clone().lerp(ST[i + 1].look, t);
    const f = S.active ? OBJ[S.active as keyof typeof OBJ] : null;
    if (f) { c = f.clone().add(V(0, 0.2, 4.6)); l = f.clone().add(V(1.9, 0, 0)); }
    else if (!still) { c.x += pointer.x * 0.5; c.y += pointer.y * 0.3; }
    const k = 1 - Math.exp(-3.5 * dt);
    camera.position.lerp(c, k); look.current.lerp(l, k); camera.lookAt(look.current);
    const d = D[i] + (D[i + 1] - D[i]) * t;
    BG.copy(LIGHT).lerp(INK, d); FG.copy(INK).lerp(LIGHT, d);
    const st = document.documentElement.style; st.setProperty("--bg", "#" + BG.getHexString()); st.setProperty("--fg", "#" + FG.getHexString());
    (scene.fog as THREE.Fog).color.copy(BG);
    light.current.position.set(camera.position.x + pointer.x * 4, camera.position.y + pointer.y * 3, camera.position.z - 2);
  });
  return <pointLight ref={light} color="#FF4A1C" intensity={40} distance={12} />;
}

function Hit({ id, pos, children }: { id: string; pos: THREE.Vector3; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null!), h = useRef(false);
  useFrame((_, dt) => g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, h.current || S.active === id ? 1.12 : 1, 6, dt)));
  return (
    <group position={pos}>
      <group ref={g} onClick={(e) => { e.stopPropagation(); S.open(id); }}
        onPointerOver={() => { h.current = true; document.body.style.cursor = "pointer"; }} onPointerOut={() => { h.current = false; document.body.style.cursor = ""; }}>{children}</group>
      <ContactShadows position={[0, -2.5, 0]} opacity={0.55} scale={10} blur={2.6} far={4.5} resolution={256} />
    </group>
  );
}

function Core({ still }: { still: boolean }) {
  const g = useRef<THREE.Group>(null!), r = useRef<THREE.Group>(null!), m = useRef<THREE.MeshStandardMaterial>(null!), w = useRef<THREE.MeshBasicMaterial>(null!);
  const tgt = useMemo(() => new THREE.Color(), []);
  useFrame(({ pointer }, dt) => {
    tgt.set(S.hue); m.current.emissive.lerp(tgt, 0.08); w.current.color.lerp(tgt, 0.08);
    S.burst *= Math.exp(-3 * dt); g.current.scale.setScalar(1 + S.burst * 0.25);
    if (still) return;
    g.current.rotation.y += dt * (0.15 + S.burst * 2); g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, -pointer.y * 0.3, 3, dt);
    r.current.children.forEach((c, i) => { c.rotation.x += dt * 0.2 * (i + 1); c.rotation.y += dt * 0.12 * (i % 2 ? -1 : 1); });
  });
  return (
    <group onClick={() => (S.burst = 1)}>
      <group ref={g}>
        <mesh><sphereGeometry args={[1.05, 64, 64]} /><meshStandardMaterial ref={m} color="#C0C0C0" metalness={1} roughness={0.15} emissive="#00D9FF" emissiveIntensity={0.4} /></mesh>
        <mesh scale={1.7}><icosahedronGeometry args={[1, 1]} /><meshBasicMaterial ref={w} color="#00D9FF" wireframe transparent opacity={0.45} /></mesh>
      </group>
      <group ref={r}>
        {[1.6, 2.1, 2.7].map((R, i) => (
          <mesh key={R} rotation={[i * 1.1, i * 0.7, 0]}><torusGeometry args={[R, 0.025 + i * 0.008, 24, 200]} />
            <meshStandardMaterial {...gl(["#00D9FF", "#FF4A1C", "#8B5CF6"][i])} /></mesh>
        ))}
      </group>
    </group>
  );
}

function Mediai({ still }: { still: boolean }) {
  const g = useRef<THREE.Group>(null!);
  useFrame(({ clock }, dt) => { if (still) return; g.current.rotation.y += dt * 0.4; g.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.04); });
  return (
    <group><group ref={g}>
      <mesh><boxGeometry args={[0.6, 2, 0.6]} /><meshStandardMaterial {...gl(COL.mediai)} /></mesh>
      <mesh><boxGeometry args={[2, 0.6, 0.6]} /><meshStandardMaterial {...gl(COL.mediai)} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.7, 0.04, 24, 160]} /><meshStandardMaterial {...metal} /></mesh>
    </group></group>
  );
}

function Folio({ still }: { still: boolean }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((_, dt) => { if (!still) { g.current.rotation.y += dt * 0.25; g.current.rotation.x += dt * 0.1; } });
  return (
    <group><group ref={g}>
      <mesh><torusKnotGeometry args={[1, 0.3, 220, 28]} /><meshStandardMaterial {...metal} /></mesh>
      <mesh scale={1.5}><torusKnotGeometry args={[1, 0.3, 80, 8]} /><meshBasicMaterial color={COL.folio} wireframe transparent opacity={0.3} /></mesh>
    </group></group>
  );
}

function Shelter({ still }: { still: boolean }) {
  const g = useRef<THREE.Group>(null!);
  const { pts, shel, lines } = useMemo(() => {
    const shel = [V(-1.6, 0.8, 0), V(1.7, 1, 0.5), V(0, -1.6, -0.4)], pts: THREE.Vector3[] = [], seg: number[] = [];
    for (let i = 0; i < 24; i++) {
      const a = i * 2.399, r = 1.2 + (i % 5) * 0.35, p = V(Math.cos(a) * r * 1.4, Math.sin(a) * r, ((i * 37) % 10) / 10 - 0.5);
      const s = shel.reduce((m, q) => (q.distanceTo(p) < m.distanceTo(p) ? q : m));
      pts.push(p); seg.push(p.x, p.y, p.z, s.x, s.y, s.z);
    }
    return { pts, shel, lines: new Float32Array(seg) };
  }, []);
  useFrame((_, dt) => { if (!still) g.current.rotation.y += dt * 0.15; });
  return (
    <group><group ref={g}>
      {shel.map((p, i) => <mesh key={i} position={p}><octahedronGeometry args={[0.38]} /><meshStandardMaterial {...metal} /></mesh>)}
      {pts.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.07, 12, 12]} /><meshStandardMaterial {...gl(COL.shelter)} /></mesh>)}
      <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" array={lines} count={lines.length / 3} itemSize={3} /></bufferGeometry>
        <lineBasicMaterial color="#C0C0C0" transparent opacity={0.4} /></lineSegments>
    </group></group>
  );
}

function Saathi({ still }: { still: boolean }) {
  const g = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    if (still) return;
    g.current.children.forEach((m, i) => { m.position.z = Math.sin(clock.elapsedTime * 1.2 + i) * 0.25; });
    g.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.4;
  });
  return (
    <group><group ref={g}>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[(i % 3 - 1) * 1.05, (1 - Math.floor(i / 3)) * 1.05, 0]}><boxGeometry args={[0.9, 0.9, 0.14]} />
          <meshStandardMaterial {...(i === 4 ? gl("#FFD23F") : i % 2 ? gl(COL.saathi) : metal)} /></mesh>
      ))}
    </group></group>
  );
}

function Skills({ cats, onHover, still }: { cats: Record<string, string[]>; onHover: (s: string) => void; still: boolean }) {
  const g = useRef<THREE.Group>(null!);
  const { nodes, lines } = useMemo(() => {
    const ks = Object.keys(cats), nodes: { p: THREE.Vector3; n: string; c: number }[] = [], seg: number[] = [];
    const hubs = ks.map((_, i) => { const a = (i / ks.length) * Math.PI * 2; return V(Math.cos(a) * 3.4, Math.sin(a * 2) * 1.2, Math.sin(a) * 3.4); });
    ks.forEach((k, i) => {
      cats[k].forEach((n, j) => {
        const a = j * 2.4, p = hubs[i].clone().add(V(Math.cos(a) * 1.1, Math.sin(a * 1.3) * 1.1, Math.sin(a) * 1.1));
        nodes.push({ p, n, c: i }); seg.push(p.x, p.y, p.z, hubs[i].x, hubs[i].y, hubs[i].z);
      });
      const h = hubs[(i + 1) % ks.length]; seg.push(hubs[i].x, hubs[i].y, hubs[i].z, h.x, h.y, h.z);
    });
    return { nodes, lines: new Float32Array(seg) };
  }, [cats]);
  useFrame((_, dt) => { if (!still) g.current.rotation.y += dt * 0.12; });
  return (
    <group position={OBJ.skills}><group ref={g}>
      <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" array={lines} count={lines.length / 3} itemSize={3} /></bufferGeometry>
        <lineBasicMaterial color="#C0C0C0" transparent opacity={0.35} /></lineSegments>
      {nodes.map(({ p, n, c }) => (
        <mesh key={n} position={p} onPointerOver={() => onHover(n)} onPointerOut={() => onHover("")}><sphereGeometry args={[0.14, 16, 16]} /><meshStandardMaterial {...gl(CATC[c % 6])} /></mesh>
      ))}
    </group></group>
  );
}

function Dust({ count }: { count: number }) {
  const dm = useRef<THREE.PointsMaterial>(null!);
  useFrame(() => dm.current.color.copy(FG));
  const pos = useMemo(() => Float32Array.from({ length: count * 3 }, (_, i) => [Math.random() * 90 - 8, (Math.random() - 0.5) * 14, Math.random() * 18 - 14][i % 3]), [count]);
  return <points><bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={count} itemSize={3} /></bufferGeometry>
    <pointsMaterial ref={dm} size={0.035} color="#C0C0C0" transparent opacity={0.7} sizeAttenuation /></points>;
}

export default function Hero3D({ onHover }: { onHover: (s: string) => void }) {
  const [ok, setOk] = useState<boolean | null>(null), [low, setLow] = useState(false), [still, setStill] = useState(false);
  useEffect(() => {
    try { const c = document.createElement("canvas"); setOk(!!(c.getContext("webgl2") || c.getContext("webgl"))); } catch { setOk(false); }
    setLow(window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4);
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  if (ok === null) return null;
  if (!ok) return <div className="h-full w-full bg-[radial-gradient(circle_at_50%_45%,#00D9FF55,transparent_45%)]" aria-hidden />;
  return (
    <Canvas aria-hidden eventSource={document.body} eventPrefix="client" style={{ pointerEvents: "none" }} dpr={low ? 1 : [1, 1.75]} camera={{ position: [0, 0, 7.5], fov: 42 }} gl={{ antialias: !low, alpha: true }}>
      <fog attach="fog" args={["#ECE7DE", 13, 34]} />
      <ambientLight intensity={0.5} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={6} position={[0, 5, 3]} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={3} position={[-6, 1, -3]} scale={[2, 8, 1]} />
        <Lightformer form="ring" color="#FF4A1C" intensity={3} position={[5, 0, -3]} scale={4} />
      </Environment>
      <Rig still={still} /><Core still={still} />
      <Hit id="folio" pos={OBJ.folio}><Folio still={still} /></Hit><Hit id="shelter" pos={OBJ.shelter}><Shelter still={still} /></Hit><Hit id="saathi" pos={OBJ.saathi}><Saathi still={still} /></Hit><Hit id="mediai" pos={OBJ.mediai}><Mediai still={still} /></Hit>
      <Skills cats={profile.skills} onHover={onHover} still={still} /><Dust count={low ? 500 : 1500} />
    </Canvas>
  );
}
