// Clay-style procedural 3D props for the instant-noodle explainer (no external models).
import React, { useMemo } from "react";
import * as THREE from "three";
import { C, rand } from "../lib";
import { RBox, softSprite } from "./parts";

export type V3 = [number, number, number];
type P = { position?: V3; rotation?: V3; scale?: number | V3 };
type Prof = [number, number][];

/* ---------- revolve a closed (r,y) profile around Y ---------- */
const cache = new Map<string, THREE.BufferGeometry>();
export const Lathe: React.FC<P & { id: string; prof: Prof; color: string; rough?: number; metal?: number; opacity?: number; emissive?: string; ei?: number; shadow?: boolean; seg?: number }> = ({
  id, prof, color, rough = 0.55, metal = 0, opacity = 1, emissive = "#000", ei = 0, shadow = true, seg = 64, ...p
}) => {
  let g = cache.get(id);
  if (!g) {
    g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y)), seg);
    g.computeVertexNormals();
    cache.set(id, g);
  }
  const tr = opacity < 1;
  return (
    <mesh geometry={g} {...p} castShadow={shadow && !tr} receiveShadow>
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} side={THREE.DoubleSide} transparent={tr} opacity={opacity} depthWrite={!tr} emissive={emissive} emissiveIntensity={ei} />
    </mesh>
  );
};

/* ---------- drifting soft particles (steam, aroma, dopamine ...) ---------- */
export const Puff: React.FC<P & { t: number; k?: number; count?: number; len?: number; spread?: number; size?: number; color?: string; speed?: number; sway?: number; seed?: number; dir?: V3 }> = ({
  t, k = 1, count = 40, len = 1.1, spread = 0.3, size = 0.22, color = "#ffffff", speed = 0.4, sway = 0.08, seed = 0, dir = [0, 1, 0], ...p
}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  const pa = geo.getAttribute("position") as THREE.BufferAttribute;
  const d = new THREE.Vector3(...dir).normalize();
  for (let i = 0; i < count; i++) {
    const u = (rand(i + seed) + t * speed) % 1;
    const sw = Math.sin(u * 5 + i + t) * sway * (0.3 + u);
    const sp = (rand(i + 3 + seed) - 0.5) * spread * (0.4 + u);
    const sq = (rand(i + 9 + seed) - 0.5) * spread * (0.4 + u);
    pa.setXYZ(i, d.x * u * len + sp + sw, d.y * u * len + (d.y === 0 ? sq : 0), d.z * u * len + (d.y === 0 ? 0 : sq));
  }
  pa.needsUpdate = true;
  return (
    <points geometry={geo} {...p}>
      <pointsMaterial map={softSprite()} color={color} size={size} transparent opacity={0.75 * k} depthWrite={false} sizeAttenuation />
    </points>
  );
};

/* ---------- noodle strands ---------- */
const noodleGeo = (pts: THREE.Vector3[], r: number, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), Math.max(12, pts.length * 5), r, 6, false);

/** one big wavy noodle path used as a tube */
const wavy = (len: number, amp: number, waves: number, y = 0, z = 0, ph = 0): THREE.Vector3[] => {
  const n = Math.max(8, Math.round(waves * 8));
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    return new THREE.Vector3((u - 0.5) * len, y, z + Math.sin(u * Math.PI * 2 * waves + ph) * amp);
  });
};

/** a mound of curly noodles (static, seeded) */
const MOUND_N = 46;
const moundGeos = (() => {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < MOUND_N; i++) {
    const a = rand(i * 3 + 1) * Math.PI * 2, rr = Math.sqrt(rand(i * 5 + 2)) * 0.42;
    const cx = Math.cos(a) * rr, cz = Math.sin(a) * rr;
    const top = 0.2 + (1 - rr / 0.42) * 0.16;
    const pts: THREE.Vector3[] = [];
    const L = 9, rot = rand(i + 11) * Math.PI * 2;
    for (let j = 0; j < L; j++) {
      const u = j / (L - 1) - 0.5;
      const w = Math.sin(j * 1.7 + i) * 0.045;
      pts.push(new THREE.Vector3(cx + Math.cos(rot) * u * 0.42 - Math.sin(rot) * w, top + Math.sin(j * 1.3 + i * 2) * 0.03 - Math.abs(u) * 0.08, cz + Math.sin(rot) * u * 0.42 + Math.cos(rot) * w));
    }
    out.push(noodleGeo(pts, 0.017));
  }
  return out;
})();

const BOWL_OUT: Prof = [[0, 0], [0.3, 0], [0.34, 0.04], [0.62, 0.4], [0.6, 0.42], [0.32, 0.07], [0, 0.07]];
export const NoodleBowl: React.FC<P & { t?: number; steam?: number; cold?: number; broth?: string; noodle?: string; egg?: boolean; veg?: boolean; mound?: number }> = ({
  t = 0, steam = 0, cold = 0, broth = "#d99a3c", noodle = "#f2cf74", egg = true, veg = true, mound = 1, ...p
}) => {
  const noodleCol = new THREE.Color(noodle).lerp(new THREE.Color("#d8c58b"), cold * 0.6).getStyle();
  const brothCol = new THREE.Color(broth).lerp(new THREE.Color("#a98862"), cold * 0.6).getStyle();
  return (
    <group {...p}>
      <Lathe id="mie-bowl" prof={BOWL_OUT} color="#fff6ee" rough={0.4} />
      <Lathe id="mie-band" prof={[[0.585, 0.34], [0.612, 0.34], [0.62, 0.4], [0.594, 0.4]]} color={C.orange} />
      <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.52, 48]} />
        <meshStandardMaterial color={brothCol} roughness={0.25} />
      </mesh>
      {/* oil sheen spots */}
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[Math.cos(i * 2.4) * (0.2 + (i % 3) * 0.1), 0.302, Math.sin(i * 2.4) * (0.2 + (i % 3) * 0.1)]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.035 + (i % 4) * 0.012, 16]} />
          <meshStandardMaterial color="#f4c15a" roughness={0.1} transparent opacity={0.8} />
        </mesh>
      ))}
      <group position={[0, 0.1, 0]} scale={[1, mound, 1]}>
        {moundGeos.map((g, i) => (
          <mesh key={i} geometry={g} castShadow>
            <meshStandardMaterial color={noodleCol} roughness={0.55} />
          </mesh>
        ))}
      </group>
      {egg && (
        <group position={[0.3, 0.33, 0.14]} rotation={[0.1, 0.4, 0.2]}>
          <mesh scale={[1, 0.62, 0.8]} castShadow><sphereGeometry args={[0.13, 24, 16]} /><meshStandardMaterial color="#fffaf0" roughness={0.5} /></mesh>
          <mesh position={[0, 0.045, 0]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.065, 20, 14]} /><meshStandardMaterial color="#ffb21f" roughness={0.35} /></mesh>
        </group>
      )}
      {veg && Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[-0.28 + Math.cos(i * 1.9) * 0.12, 0.35 + (i % 2) * 0.02, -0.12 + Math.sin(i * 1.9) * 0.1]} rotation={[Math.PI / 2, 0, i]}>
          <cylinderGeometry args={[0.028, 0.028, 0.03, 12]} />
          <meshStandardMaterial color="#58b24a" roughness={0.6} />
        </mesh>
      ))}
      {steam > 0.01 && <Puff t={t} k={steam} position={[0, 0.45, 0]} count={48} len={1.0} spread={0.5} size={0.26} speed={0.35} />}
      {steam > 0.01 && <Puff t={t + 0.5} k={steam * 0.7} position={[0.1, 0.45, 0.05]} count={30} len={1.3} spread={0.4} size={0.34} speed={0.28} seed={50} />}
    </group>
  );
};

/* ---------- window with rain, wall, table ---------- */
export const Wall: React.FC<{ color?: string }> = ({ color = "#e9d3c2" }) => (
  <mesh position={[0, 3, -1.8]} receiveShadow><planeGeometry args={[30, 14]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
);
export const RainWindow: React.FC<P & { t: number; fog?: number }> = ({ t, fog = 1, ...p }) => {
  const N = 70;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    return g;
  }, []);
  const pa = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < N; i++) {
    const u = (rand(i) * 3 + t * (0.6 + rand(i + 5) * 0.6)) % 1;
    pa.setXYZ(i, (rand(i + 1) - 0.5) * 1.9, 0.95 - u * 1.9, 0.02);
  }
  pa.needsUpdate = true;
  return (
    <group {...p}>
      <mesh><boxGeometry args={[2.3, 2.5, 0.12]} /><meshStandardMaterial color="#fff6ee" roughness={0.5} /></mesh>
      <mesh position={[0, 0, 0.065]}><planeGeometry args={[2.0, 2.2]} /><meshStandardMaterial color="#8fa6bd" roughness={0.3} emissive="#6f8aa6" emissiveIntensity={0.25} /></mesh>
      <mesh position={[0, 0, 0.07]}><planeGeometry args={[2.0, 2.2]} /><meshBasicMaterial color="#dfe8f0" transparent opacity={0.28 * fog} /></mesh>
      <mesh position={[0, 0, 0.1]}><boxGeometry args={[0.07, 2.2, 0.05]} /><meshStandardMaterial color="#fff6ee" /></mesh>
      <mesh position={[0, 0, 0.1]}><boxGeometry args={[2.0, 0.07, 0.05]} /><meshStandardMaterial color="#fff6ee" /></mesh>
      <points geometry={geo} position={[0, 0, 0.09]}>
        <pointsMaterial map={softSprite()} color="#ffffff" size={0.06} transparent opacity={0.85} depthWrite={false} sizeAttenuation />
      </points>
      {/* grey cloud */}
      {[[-0.45, 0.65, 0.35], [0.0, 0.78, 0.45], [0.5, 0.62, 0.38], [0.2, 0.55, 0.3]].map(([x, y, r], i) => (
        <mesh key={i} position={[x, y, 0.075]} scale={[1, 0.7, 0.05]}><sphereGeometry args={[r, 24, 16]} /><meshStandardMaterial color="#aab4c0" roughness={0.9} /></mesh>
      ))}
    </group>
  );
};

/* ---------- clay human figure ---------- */
export const Person: React.FC<P & { glow?: number; shiver?: number; t?: number }> = ({ glow = 0, shiver = 0, t = 0, ...p }) => {
  const sx = Math.sin(t * 38) * 0.012 * shiver;
  const skin = "#f2c7a5", shirt = "#5aa3d6", pants = "#4b5d78";
  return (
    <group {...p} position={[(p.position?.[0] ?? 0) + sx, p.position?.[1] ?? 0, p.position?.[2] ?? 0]}>
      <mesh position={[0, 1.98, 0]} castShadow><sphereGeometry args={[0.36, 32, 24]} /><meshStandardMaterial color={skin} roughness={0.6} /></mesh>
      <mesh position={[0, 2.1, -0.03]} scale={[1, 0.62, 1.02]} castShadow><sphereGeometry args={[0.37, 32, 20]} /><meshStandardMaterial color="#3a2a22" roughness={0.8} /></mesh>
      <mesh position={[-0.12, 1.96, 0.31]}><sphereGeometry args={[0.04, 12, 12]} /><meshStandardMaterial color="#2b211d" /></mesh>
      <mesh position={[0.12, 1.96, 0.31]}><sphereGeometry args={[0.04, 12, 12]} /><meshStandardMaterial color="#2b211d" /></mesh>
      <mesh position={[0, 1.82, 0.33]} scale={[1.4, 0.5, 0.5]}><sphereGeometry args={[0.07, 14, 10]} /><meshStandardMaterial color="#d97a6c" /></mesh>
      <mesh position={[0, 1.74, 0]}><cylinderGeometry args={[0.12, 0.14, 0.14, 16]} /><meshStandardMaterial color={skin} /></mesh>
      <mesh position={[0, 1.22, 0]} castShadow><capsuleGeometry args={[0.38, 0.5, 12, 24]} /><meshStandardMaterial color={shirt} roughness={0.65} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.56, 1.2, 0]} rotation={[0, 0, s * 0.16]} castShadow><capsuleGeometry args={[0.12, 0.62, 8, 16]} /><meshStandardMaterial color={shirt} roughness={0.65} /></mesh>
          <mesh position={[s * 0.62, 0.74, 0]}><sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color={skin} /></mesh>
          <mesh position={[s * 0.2, 0.36, 0]} castShadow><capsuleGeometry args={[0.15, 0.62, 8, 16]} /><meshStandardMaterial color={pants} roughness={0.7} /></mesh>
          <mesh position={[s * 0.2, -0.05, 0.08]} scale={[1, 0.6, 1.5]}><sphereGeometry args={[0.16, 14, 10]} /><meshStandardMaterial color="#e8e2da" /></mesh>
        </group>
      ))}
      {/* warm core */}
      <mesh position={[0, 1.22, 0.28]}><sphereGeometry args={[0.22 + 0.06 * glow, 24, 16]} /><meshStandardMaterial color="#ff8a3a" emissive="#ff5a1a" emissiveIntensity={0.15 + 1.1 * glow} transparent opacity={0.25 + 0.7 * glow} depthWrite={false} /></mesh>
    </group>
  );
};

/* ---------- head profile with nose (faces -x) ---------- */
export const Head: React.FC<P & { sniff?: number }> = ({ sniff = 0, ...p }) => (
  <group {...p}>
    <mesh castShadow><sphereGeometry args={[0.62, 40, 28]} /><meshStandardMaterial color="#f2c7a5" roughness={0.6} /></mesh>
    <mesh position={[0, 0.2, -0.02]} scale={[1.02, 0.7, 1.02]} castShadow><sphereGeometry args={[0.63, 32, 20]} /><meshStandardMaterial color="#3a2a22" roughness={0.8} /></mesh>
    <mesh position={[-0.68 - 0.03 * sniff, -0.05, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><coneGeometry args={[0.12, 0.3, 24]} /><meshStandardMaterial color="#eeb592" roughness={0.6} /></mesh>
    <mesh position={[-0.55, 0.12, 0.2]}><sphereGeometry args={[0.055, 14, 14]} /><meshStandardMaterial color="#2b211d" /></mesh>
    <mesh position={[-0.55, 0.12, -0.2]}><sphereGeometry args={[0.055, 14, 14]} /><meshStandardMaterial color="#2b211d" /></mesh>
    <mesh position={[-0.5, -0.3, 0]} scale={[0.4, 0.15, 0.9]}><sphereGeometry args={[0.2, 16, 12]} /><meshStandardMaterial color="#d97a6c" roughness={0.5} /></mesh>
    <mesh position={[0.05, -0.05, 0.62]} scale={[0.6, 1, 0.4]}><sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color="#eeb592" roughness={0.6} /></mesh>
  </group>
);

/* ---------- brain ---------- */
/** brain: cluster of rounded lumps (gyri) on two hemispheres + cerebellum + stem */
const LUMPS = (() => {
  const out: { p: V3; r: number; c: string }[] = [];
  const cols = ["#f4a9bd", "#ee93ab", "#f7b8c8", "#e98aa3"];
  const N = 170;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 1.6 - 0.1; // upper 80 % of the sphere
    const rad = Math.sqrt(Math.max(0, 1 - y * y)), ph = i * 2.399963;
    let x = Math.cos(ph) * rad, z = Math.sin(ph) * rad;
    const side = x >= 0 ? 1 : -1;
    x = x * 0.92 + side * 0.05; // gap for the fissure
    const r = 0.105 + rand(i * 7 + 1) * 0.05;
    out.push({ p: [x * 0.7, y * 0.5, z * 0.52], r, c: cols[i % 4] });
  }
  return out;
})();
export const Brain: React.FC<P & { glow?: number; core?: string; coreE?: string }> = ({ glow = 0, core = "#ffd23a", coreE = "#ffb300", ...p }) => (
  <group {...p}>
    <mesh scale={[0.66, 0.46, 0.5]} castShadow><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color="#d9708c" roughness={0.6} emissive="#ff6b8a" emissiveIntensity={0.08 + 0.2 * glow} /></mesh>
    {LUMPS.map((l, i) => (
      <mesh key={i} position={l.p} castShadow><sphereGeometry args={[l.r, 14, 10]} /><meshStandardMaterial color={l.c} roughness={0.5} emissive="#ff6b8a" emissiveIntensity={0.06 + 0.18 * glow} /></mesh>
    ))}
    {/* fissure between the hemispheres */}
    <mesh position={[0, 0.17, 0]} scale={[0.012, 0.36, 0.52]}><sphereGeometry args={[1, 12, 12]} /><meshStandardMaterial color="#b3566f" roughness={0.8} /></mesh>
    {/* cerebellum + stem */}
    {[[-0.12, -0.33, -0.3], [0.12, -0.33, -0.3], [0, -0.38, -0.26]].map(([x, y, z], i) => (
      <mesh key={i} position={[x, y, z]}><sphereGeometry args={[0.15, 14, 10]} /><meshStandardMaterial color="#d9708c" roughness={0.6} /></mesh>
    ))}
    <mesh position={[0, -0.45, -0.08]} rotation={[0.25, 0, 0]}><cylinderGeometry args={[0.07, 0.09, 0.3, 14]} /><meshStandardMaterial color="#e3a0b0" roughness={0.6} /></mesh>
    {/* reward centre */}
    <mesh position={[0, 0.02, 0.7]}>
      <sphereGeometry args={[0.11 + 0.04 * glow, 24, 16]} />
      <meshStandardMaterial color={core} emissive={coreE} emissiveIntensity={0.2 + 1.6 * glow} />
    </mesh>
  </group>
);

/* ---------- conveyor belt + noodle die + steamer + fryer ---------- */
export const Belt: React.FC<P & { t: number; speed?: number; waves?: number; len?: number; show?: number }> = ({ t, speed = 0.5, waves = 0, len = 3.6, show = 1, ...p }) => {
  const per = 0.5;
  const off = (t * speed) % per;
  const geos = useMemo(() => Array.from({ length: 5 }, (_, i) => noodleGeo(wavy(len + per * 2, 0.0, 1, 0, 0), 0.024).clone()), [len]);
  // wavy strands: amplitude grows with `waves`
  const strands = useMemo(() => {
    const arr: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) {
      const pts: THREE.Vector3[] = [];
      const n = Math.round((len + per * 2) / 0.06);
      for (let j = 0; j <= n; j++) {
        const x = -len / 2 - per + (j / n) * (len + per * 2);
        pts.push(new THREE.Vector3(x, 0, (i - 2) * 0.17));
      }
      arr.push(noodleGeo(pts, 0.024));
    }
    return arr;
  }, [len]);
  void geos;
  const zig = useMemo(() => {
    const arr: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) {
      const n = Math.round((len + per * 2) / 0.05);
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j <= n; j++) {
        const x = -len / 2 - per + (j / n) * (len + per * 2);
        pts.push(new THREE.Vector3(x, 0, (i - 2) * 0.17 + Math.sin((x / per) * Math.PI * 2 + i * 0.7) * 0.07));
      }
      arr.push(noodleGeo(pts, 0.024));
    }
    return arr;
  }, [len]);
  return (
    <group {...p}>
      <RBox size={[len, 0.12, 1.0]} r={0.04} color="#8a8f98" rough={0.5} position={[0, -0.08, 0]} />
      {/* belt stripes */}
      {Array.from({ length: Math.ceil(len / 0.3) + 1 }).map((_, i) => (
        <mesh key={i} position={[-len / 2 + ((i * 0.3 + t * speed) % (len + 0.3)), -0.015, 0]}>
          <boxGeometry args={[0.05, 0.012, 0.94]} /><meshStandardMaterial color="#6c717a" />
        </mesh>
      ))}
      <group position={[off - 0.0, 0.03, 0]} scale={[1, show, show]}>
        {(waves > 0.5 ? zig : strands).map((g, i) => (
          <mesh key={i} geometry={g} castShadow><meshStandardMaterial color="#f2cf74" roughness={0.55} /></mesh>
        ))}
      </group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (len / 2 + 0.05), -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 1.04, 24]} /><meshStandardMaterial color="#a3a9b2" roughness={0.4} /></mesh>
      ))}
    </group>
  );
};

/** dough die that drops long noodle strands (strands = 0..1 how far they've fallen) */
export const Die: React.FC<P & { fall: number; t: number }> = ({ fall, t, ...p }) => (
  <group {...p}>
    <RBox size={[1.0, 0.5, 0.9]} r={0.08} color="#e0c9a6" rough={0.5} position={[0, 0.25, 0]} />
    <RBox size={[1.1, 0.12, 1.0]} r={0.04} color="#c9b08a" position={[0, -0.04, 0]} />
    {Array.from({ length: 7 }).map((_, i) => (
      <mesh key={i} position={[(i - 3) * 0.13, -0.05 - fall * 0.5, 0]} scale={[1, Math.max(0.01, fall), 1]}>
        <cylinderGeometry args={[0.02, 0.02, 1.0, 8]} />
        <meshStandardMaterial color="#f2cf74" roughness={0.55} />
      </mesh>
    ))}
  </group>
);

export const Steamer: React.FC<P & { t: number; on?: number }> = ({ t, on = 0, ...p }) => (
  <group {...p}>
    <RBox size={[1.5, 0.9, 1.15]} r={0.1} color="#dfe6ee" rough={0.45} position={[0, 0.45, 0]} />
    <mesh position={[0, 0.42, 0.58]}><planeGeometry args={[0.7, 0.35]} /><meshStandardMaterial color="#6b7a8a" roughness={0.3} transparent opacity={0.85} /></mesh>
    {on > 0.01 && <Puff t={t} k={on} position={[0, 0.9, 0]} count={36} len={0.9} spread={0.9} size={0.3} speed={0.4} />}
  </group>
);

export const Fryer: React.FC<P & { t: number; hot?: number }> = ({ t, hot = 0, ...p }) => (
  <group {...p}>
    <Lathe id="fryer-pan" prof={[[0, 0], [0.55, 0], [0.62, 0.35], [0.6, 0.37], [0.52, 0.06], [0, 0.06]]} color="#4b4f57" rough={0.4} metal={0.3} />
    <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.57, 40]} /><meshStandardMaterial color="#e8a22a" roughness={0.15} emissive="#ff8a00" emissiveIntensity={0.25 * hot} /></mesh>
    <mesh position={[0, 0.33, 0]} castShadow><boxGeometry args={[0.55, 0.1, 0.4]} /><meshStandardMaterial color="#f2cf74" roughness={0.6} /></mesh>
    {Array.from({ length: 14 }).map((_, i) => {
      const u = (rand(i) + t * 0.7 * (0.6 + hot)) % 1;
      return <mesh key={i} position={[(rand(i + 3) - 0.5) * 0.9, 0.3 + u * 0.12, (rand(i + 7) - 0.5) * 0.7]} scale={hot > 0.05 ? 1 - u * 0.5 : 0.001}><sphereGeometry args={[0.03, 10, 10]} /><meshStandardMaterial color="#ffe3a0" transparent opacity={0.9} /></mesh>;
    })}
    {hot > 0.05 && <Puff t={t} k={hot * 0.7} position={[0, 0.4, 0]} count={26} len={0.9} spread={0.7} size={0.22} speed={0.5} />}
    <mesh position={[0.78, 0.2, 0]} rotation={[0, 0, 0.1]}><boxGeometry args={[0.5, 0.06, 0.1]} /><meshStandardMaterial color="#2b2b30" /></mesh>
  </group>
);

/** noodle cross-section: cream disc face with air pores; `vapor` k leaves pores, `water` k flows in */
export const PoreBlock: React.FC<P & { t: number; pores?: number; vapor?: number; water?: number }> = ({ t, pores = 1, vapor = 0, water = 0, ...p }) => {
  const holes = useMemo(() => Array.from({ length: 46 }, (_, i) => {
    const a = rand(i * 3 + 1) * Math.PI * 2, r = Math.sqrt(rand(i * 5 + 2)) * 0.62;
    return [Math.cos(a) * r, Math.sin(a) * r, 0.03 + rand(i + 9) * 0.05] as V3;
  }), []);
  return (
    <group {...p}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.78, 0.78, 0.4, 48]} /><meshStandardMaterial color="#f2cf74" roughness={0.6} /></mesh>
      <mesh position={[0, 0, 0.201]}><circleGeometry args={[0.7, 48]} /><meshStandardMaterial color="#f7e3a6" roughness={0.7} /></mesh>
      {holes.map(([x, y, r], i) => (
        <mesh key={i} position={[x, y, 0.205]} scale={pores}>
          <circleGeometry args={[r, 20]} />
          <meshStandardMaterial color={water > 0.5 ? "#8cc8f0" : "#8a5a2a"} roughness={0.6} />
        </mesh>
      ))}
      {vapor > 0.01 && <Puff t={t} k={vapor} position={[0, 0, 0.25]} count={36} len={0.9} spread={1.0} size={0.2} speed={0.4} dir={[0, 0, 1]} />}
      {water > 0.01 && <Puff t={t} k={water} color="#5fb8ff" position={[0, 0, 1.0]} count={34} len={-0.75} spread={1.0} size={0.16} speed={0.5} dir={[0, 0, 1]} />}
    </group>
  );
};

/* ---------- misc props ---------- */
export const Clock: React.FC<P & { min: number }> = ({ min, ...p }) => (
  <group {...p}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.5, 0.08, 64]} /><meshStandardMaterial color={C.orange} roughness={0.45} /></mesh>
    <mesh position={[0, 0, 0.041]}><circleGeometry args={[0.43, 64]} /><meshStandardMaterial color="#fffaf4" roughness={0.6} /></mesh>
    {Array.from({ length: 12 }).map((_, i) => (
      <mesh key={i} position={[Math.sin((i / 12) * Math.PI * 2) * 0.37, Math.cos((i / 12) * Math.PI * 2) * 0.37, 0.05]}><boxGeometry args={[0.03, 0.07, 0.01]} /><meshStandardMaterial color={C.ink} /></mesh>
    ))}
    <group position={[0, 0, 0.06]} rotation={[0, 0, -(min / 60) * Math.PI * 2]}>
      <mesh position={[0, 0.18, 0]}><boxGeometry args={[0.035, 0.38, 0.015]} /><meshStandardMaterial color={C.red} /></mesh>
    </group>
    <mesh position={[0, 0, 0.065]}><sphereGeometry args={[0.04, 16, 12]} /><meshStandardMaterial color={C.ink} /></mesh>
  </group>
);

export const SaltShaker: React.FC<P> = (p) => (
  <group {...p}>
    <Lathe id="shaker" prof={[[0, 0], [0.2, 0], [0.22, 0.04], [0.2, 0.5], [0.14, 0.58], [0, 0.58]]} color="#e8f4fb" rough={0.15} opacity={0.75} shadow={false} />
    <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.18, 0.2, 0.4, 24]} /><meshStandardMaterial color="#ffffff" roughness={0.9} /></mesh>
    <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.15, 0.15, 0.1, 24]} /><meshStandardMaterial color="#b9c2cc" metalness={0.5} roughness={0.3} /></mesh>
  </group>
);

export const Broccoli: React.FC<P> = (p) => (
  <group {...p}>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.06, 0.08, 0.26, 12]} /><meshStandardMaterial color="#8cc152" roughness={0.7} /></mesh>
    {[[0, 0.34, 0, 0.17], [-0.12, 0.28, 0.04, 0.12], [0.12, 0.28, -0.03, 0.12], [0.02, 0.28, 0.12, 0.11]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow><sphereGeometry args={[r, 16, 12]} /><meshStandardMaterial color="#3f9a43" roughness={0.75} /></mesh>
    ))}
  </group>
);

export const Egg: React.FC<P> = (p) => (
  <group {...p}>
    <mesh scale={[1, 1.3, 1]} castShadow><sphereGeometry args={[0.18, 28, 20]} /><meshStandardMaterial color="#f6dcc0" roughness={0.45} /></mesh>
  </group>
);

export const Floor: React.FC<{ color?: string }> = ({ color = "#f1dfd0" }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
    <planeGeometry args={[80, 80]} />
    <meshStandardMaterial color={color} />
  </mesh>
);

export const Table: React.FC<P & { w?: number }> = ({ w = 4.2, ...p }) => (
  <group {...p}>
    <RBox size={[w, 0.14, 1.9]} r={0.05} color="#c98e5b" rough={0.6} position={[0, -0.07, 0]} />
  </group>
);


/* ---------- realistic brain: FreeSurfer cortex mesh (dfsp-spirit/scimesh, MIT), decimated to ~54k triangles ---------- */
import { continueRender, delayRender, staticFile } from "remotion";
let _brain: THREE.BufferGeometry[] | null = null;
const loadBrain = async () => {
  if (_brain) return _brain;
  const buf = await (await fetch(staticFile("brain.bin"))).arrayBuffer();
  const dv = new DataView(buf);
  let o = 4;
  const n = dv.getUint32(0, true);
  const geos: THREE.BufferGeometry[] = [];
  for (let h = 0; h < n; h++) {
    const nv = dv.getUint32(o, true), nf = dv.getUint32(o + 4, true); o += 8;
    const pos = new Float32Array(buf.slice(o, o + nv * 12)); o += nv * 12;
    o += nv; // per-vertex sulcal colour (unused)
    const idx = new Uint32Array(buf.slice(o, o + nf * 12)); o += nf * 12;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals();
    geos.push(g);
  }
  _brain = geos;
  return geos;
};
const _h = delayRender("brain mesh");
loadBrain().then(() => continueRender(_h)).catch((e) => { console.error("brain load failed", e); continueRender(_h); });
export const RealBrain: React.FC<P & { glow?: number; hot?: number }> = ({ glow = 0, hot = 0, ...p }) => {
  const geos = _brain;
  if (!geos) return null;
  return (
    <group {...p}>
      <group rotation={[-Math.PI / 2, 0, 0]}>
        {geos.map((g, i) => (
          <mesh key={i} geometry={g} castShadow>
            <meshStandardMaterial color="#f0a3b8" roughness={0.55} emissive="#ff4a5a" emissiveIntensity={0.05 + 0.35 * glow} />
          </mesh>
        ))}
      </group>
      {/* pain hot-spot on the cortex surface */}
      <mesh position={[-0.2, 0.08, -0.12]} scale={1 + 0.15 * hot}>
        <sphereGeometry args={[0.07, 24, 16]} />
        <meshStandardMaterial color="#ff4030" emissive="#ff2010" emissiveIntensity={0.1 + 2 * hot} transparent opacity={0.15 + 0.8 * hot} depthWrite={false} />
      </mesh>
    </group>
  );
};
