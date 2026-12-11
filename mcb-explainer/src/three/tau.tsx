// Tau — host character (procedural clay 3D, built from the mau.tau.semua character sheet)
// Feet at y=0, facing +z, ~2.05 units tall. Pose + face are numeric presets blended over time.
import React, { useMemo } from "react";
import * as THREE from "three";
import ENV from "../vo_env.json";
import { C, FPS, eSoft, lerp, rand } from "../lib";
import { RBox, roundedBoxGeo } from "./parts";

type V3 = [number, number, number];
type P = { position?: V3; rotation?: V3; scale?: number | V3 };

/* ------------------------------------------------------------------ presets */
export type Pose = {
  lOut: number; lFwd: number; lTw: number; lBend: number; lEz: number; lPt: number;
  rOut: number; rFwd: number; rTw: number; rBend: number; rEz: number; rPt: number;
  tX: number; tY: number; tZ: number; hX: number; hY: number; hZ: number; wave: number;
};
const P0: Pose = { lOut: 0.14, lFwd: 0.08, lTw: 0, lBend: 0.25, lEz: 0, lPt: 0, rOut: 0.14, rFwd: 0.08, rTw: 0, rBend: 0.25, rEz: 0, rPt: 0, tX: 0, tY: 0, tZ: 0, hX: 0, hY: 0, hZ: 0, wave: 0 };
const mk = (o: Partial<Pose>): Pose => ({ ...P0, ...o });
export const POSES = {
  idle: P0,
  wave: mk({ lOut: 1.25, lFwd: 0.2, lBend: 0.15, lEz: 1.35, lTw: -0.3, wave: 1, hZ: -0.06 }),
  point: mk({ lOut: 2.75, lFwd: 0.25, lBend: 0.25, lPt: 1, hZ: -0.05, hX: -0.08 }),
  presentL: mk({ lOut: 1.05, lFwd: 0.6, lBend: 0.45, lTw: -0.9, lPt: 0, tY: 0.12, hY: 0.25 }), // left arm → screen right
  presentR: mk({ rOut: 1.05, rFwd: 0.6, rBend: 0.45, rTw: -0.9, tY: -0.12, hY: -0.25 }), // right arm → screen left
  pointL: mk({ lOut: 1.15, lFwd: 0.75, lBend: 0.15, lPt: 1, tY: 0.12, hY: 0.28 }),
  pointR: mk({ rOut: 1.15, rFwd: 0.75, rBend: 0.15, rPt: 1, tY: -0.12, hY: -0.28 }),
  think: mk({ rOut: 0.2, rFwd: 1.2, rBend: 2.35, rTw: 0.25, lOut: 0.02, lFwd: 0.75, lBend: 1.75, lTw: 0.45, hZ: 0.12, hY: 0.12, hX: -0.08 }),
  shock: mk({ lOut: 0.55, lFwd: 1.05, lBend: 2.15, rOut: 0.55, rFwd: 1.05, rBend: 2.15, tX: -0.05, hX: -0.06 }),
  magnify: mk({ rOut: 0.12, rFwd: 1.5, rBend: 1.35, rTw: 0, tX: 0.1, hX: 0.06, hY: -0.12 }),
  shrug: mk({ lOut: 0.7, lFwd: 0.45, lBend: 1.35, lTw: -1.2, rOut: 0.7, rFwd: 0.45, rBend: 1.35, rTw: -1.2, hZ: 0.14 }),
  cheer: mk({ lOut: 2.6, lFwd: 0.35, lBend: 1.1, hZ: -0.05 }),
  stop: mk({ lOut: 0.3, lFwd: 0.95, lBend: 1.25, lTw: -1.45, hX: 0.04 }), // palm out "jangan!"
  count: mk({ lOut: 0.35, lFwd: 0.8, lBend: 1.35, lTw: -0.3, lPt: 1, hY: 0.1, hX: 0.06 }),
};
export type Face = { bU: number; bA: number; bLR: number; eye: number; smile: number; O: number; lx: number; ly: number };
const F0: Face = { bU: 0, bA: 0, bLR: 0, eye: 1, smile: 0.45, O: 0, lx: 0, ly: 0 };
const mf = (o: Partial<Face>): Face => ({ ...F0, ...o });
export const FACES = {
  neutral: F0,
  happy: mf({ bU: 0.25, eye: 0.95, smile: 1 }),
  curious: mf({ bU: 0.3, bLR: 0.55, eye: 1.05, smile: 0.4, lx: 0.3, ly: 0.25 }),
  shock: mf({ bU: 1, bA: 0.35, eye: 1.3, smile: 0, O: 1 }),
  think: mf({ bU: 0.1, bA: 0.55, eye: 0.92, smile: 0.1, lx: 0.45, ly: 0.7 }),
  aha: mf({ bU: 0.6, eye: 1.15, smile: 1, O: 0.3 }),
  wow: mf({ bU: 0.9, eye: 1.28, smile: 0.5, O: 0.8 }),
  confused: mf({ bU: 0.2, bLR: 0.75, bA: 0.45, eye: 1, smile: -0.35, lx: -0.35, ly: 0.35 }),
  serious: mf({ bU: -0.25, bA: -0.55, eye: 0.95, smile: -0.1 }),
  excited: mf({ bU: 0.45, eye: 0.55, smile: 1, O: 0.25 }),
};

/** blend numeric presets over time: keys [time, preset]; each change eases in over `dur` s */
export function blend<T extends Record<string, number>>(t: number, keys: [number, T][], dur = 0.45): T {
  let cur = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [ti, v] = keys[i];
    if (t < ti) break;
    const k = lerp(t, [ti, ti + dur], [0, 1], eSoft);
    const o = {} as Record<string, number>;
    for (const key in v) o[key] = (cur as Record<string, number>)[key] + ((v as Record<string, number>)[key] - (cur as Record<string, number>)[key]) * k;
    cur = o as T;
  }
  return cur;
}
/** VO loudness 0..1 at time t (video seconds) */
export const voEnv = (t: number) => {
  const f = Math.max(0, Math.min((ENV as number[]).length - 1, Math.round(t * FPS)));
  return (ENV as number[])[f];
};

/* ------------------------------------------------------------------ materials */
const Mat: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number; o?: number }> = ({ c, r = 0.75, m = 0, e, ei = 0, o = 1 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000"} emissiveIntensity={ei} transparent={o < 1} opacity={o} depthWrite={o >= 1} />
);
const HOOD = C.red, HOOD_D = "#a82020", PANTS = C.khaki, PANTS_D = "#9a7556", PACK = "#2a2e35";
const Cap: React.FC<P & { r: number; len: number; c: string; rough?: number }> = ({ r, len, c, rough = 0.85, ...p }) => (
  <mesh {...p} castShadow>
    <capsuleGeometry args={[r, len, 8, 18]} />
    <Mat c={c} r={rough} />
  </mesh>
);
const Ball: React.FC<P & { r: number; c: string; rough?: number; o?: number; e?: string; ei?: number }> = ({ r, c, rough = 0.7, o = 1, e, ei, ...p }) => (
  <mesh {...p} castShadow={o >= 1}>
    <sphereGeometry args={[r, 28, 20]} />
    <Mat c={c} r={rough} o={o} e={e} ei={ei} />
  </mesh>
);

/* ------------------------------------------------------------------ hair */
const HAIR_TILT = -0.7;
const hairBlobs = (() => {
  const out: { p: V3; r: number }[] = [];
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), HAIR_TILT);
  for (let i = 0; i < 64; i++) {
    const th = Math.sqrt(rand(i * 3 + 1)) * 1.5, ph = rand(i * 7 + 2) * Math.PI * 2;
    const d = new THREE.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)).applyQuaternion(q);
    if (d.z > 0.3 && d.y < 0.7) continue;
    if (d.y < -0.05 && d.z > -0.2) continue; // keep the face/forehead clear
    const r = 0.06 + rand(i * 5 + 3) * 0.04;
    const R = 0.262 + r * 0.25;
    out.push({ p: [d.x * R, d.y * R * 1.04, d.z * R], r });
  }
  return out;
})();
// fringe: wavy locks falling onto the forehead (sheet: swept, curly front)
const FRINGE: { p: V3; s: V3; rot: V3 }[] = [
  { p: [-0.15, 0.225, 0.17], s: [0.07, 0.085, 0.055], rot: [0.5, 0.2, 0.6] },
  { p: [-0.07, 0.25, 0.195], s: [0.075, 0.09, 0.055], rot: [0.55, 0.1, 0.35] },
  { p: [0.02, 0.262, 0.2], s: [0.08, 0.09, 0.055], rot: [0.6, 0, -0.1] },
  { p: [0.1, 0.25, 0.19], s: [0.075, 0.085, 0.055], rot: [0.55, -0.1, -0.45] },
  { p: [0.165, 0.22, 0.16], s: [0.065, 0.08, 0.055], rot: [0.5, -0.25, -0.7] },
  { p: [-0.02, 0.2, 0.235], s: [0.04, 0.06, 0.035], rot: [1.0, 0, 0.7] }, // curl falling on the forehead
];
const Hair: React.FC = () => {
  const cap = useMemo(() => new THREE.SphereGeometry(0.275, 40, 24, 0, Math.PI * 2, 0, 1.6), []);
  return (
    <group>
      <mesh geometry={cap} rotation={[HAIR_TILT, 0, 0]} scale={[1.05, 1.07, 1.04]} castShadow>
        <Mat c={C.hair} r={0.8} />
      </mesh>
      {hairBlobs.map((b, i) => <Ball key={i} r={b.r} c={i % 3 ? C.hair : "#4a2e1f"} rough={0.8} position={b.p} />)}
      {FRINGE.map((f, i) => (
        <mesh key={i} position={f.p} rotation={f.rot} scale={f.s} castShadow>
          <sphereGeometry args={[1, 20, 14]} />
          <Mat c={i % 2 ? "#4a2e1f" : C.hair} r={0.8} />
        </mesh>
      ))}
      {/* sideburns */}
      {[-1, 1].map((s) => <Ball key={s} r={0.06} c={C.hair} position={[s * 0.25, 0.04, -0.02]} scale={[0.5, 1.2, 0.9]} />)}
    </group>
  );
};

/* ------------------------------------------------------------------ face */
const Eye: React.FC<{ x: number; open: number; lx: number; ly: number }> = ({ x, open, lx, ly }) => (
  <group position={[x, 0.01, 0.205]} rotation={[0, x * 1.6, 0]} scale={[1, Math.max(0.06, open), 1]}>
    <Ball r={0.07} c="#ffffff" rough={0.35} scale={[0.95, 1.12, 0.55]} />
    <group position={[lx * 0.022, ly * 0.022, 0.03]}>
      <Ball r={0.046} c="#6b3e22" rough={0.4} scale={[1, 1.05, 0.35]} />
      <Ball r={0.025} c="#140c08" rough={0.3} position={[0, 0, 0.012]} scale={[1, 1, 0.4]} />
      <Ball r={0.013} c="#ffffff" rough={0.2} position={[0.016, 0.02, 0.02]} e="#ffffff" ei={0.6} />
    </group>
  </group>
);
const Mouth: React.FC<{ open: number; O: number }> = ({ open, O }) => {
  const w = 0.062 * (1 - 0.35 * O);
  const h = Math.max(0.003, 0.05 * open + 0.035 * O);
  return (
    <group position={[0, -0.135, 0.236]} rotation={[-0.3, 0, 0]}>
      {open + O > 0.04 && (
        <group position={[0, -0.006 - h * 0.45, 0.004]}>
          <Ball r={1} c="#5a1c1c" rough={0.6} scale={[w, h, 0.02]} />
          {open + O > 0.25 && <Ball r={1} c="#d65a55" rough={0.6} position={[0, -h * 0.55, 0.006]} scale={[w * 0.6, h * 0.35, 0.012]} />}
          {open + O > 0.2 && <mesh position={[0, h * 0.72, 0.012]}><boxGeometry args={[w * 1.2, Math.min(0.016, h * 0.3), 0.006]} /><Mat c="#ffffff" r={0.4} /></mesh>}
        </group>
      )}
    </group>
  );
};
// the smile curve itself: torus arc whose vertical scale is the curvature
const SmileLine: React.FC<{ smile: number; hide: number }> = ({ smile, hide }) => {
  const arc = Math.PI * 0.72;
  const k = Math.max(0.12, Math.abs(smile)) * Math.sign(smile || 1);
  return (
    <group position={[0, -0.118, 0.242]} rotation={[-0.3, 0, 0]}>
      <group scale={[1, k * 0.75, 1]}>
        <mesh rotation={[0, 0, -Math.PI / 2 - arc / 2]} position={[0, 0.065, 0]} visible={hide < 0.5}>
          <torusGeometry args={[0.065, 0.012, 8, 28, arc]} />
          <Mat c="#5b2a22" r={0.6} />
        </mesh>
      </group>
    </group>
  );
};
const Head: React.FC<{ f: Face; open: number; blink: number }> = ({ f, open, blink }) => {
  const eye = f.eye * blink;
  const mouthOpen = Math.max(open, f.O * 0.8);
  return (
    <group>
      <Ball r={0.27} c={C.skin} rough={0.62} scale={[1, 1.04, 0.96]} />
      {[-1, 1].map((s) => <Ball key={s} r={0.058} c={C.skin} rough={0.62} position={[s * 0.265, 0.0, -0.01]} scale={[0.55, 1, 0.85]} />)}
      <Eye x={-0.095} open={eye} lx={f.lx} ly={f.ly} />
      <Eye x={0.095} open={eye} lx={f.lx} ly={f.ly} />
      {[-1, 1].map((s) => {
        const up = f.bU * 0.04 + s * f.bLR * 0.03;
        return (
          <mesh key={s} position={[s * 0.1, 0.112 + up, 0.25]} rotation={[0.2, s * 0.35, Math.PI / 2 - s * f.bA * 0.38 + s * 0.08]} castShadow>
            <capsuleGeometry args={[0.019, 0.075, 6, 12]} />
            <Mat c={C.hair} r={0.8} />
          </mesh>
        );
      })}
      <Ball r={0.035} c="#e3a982" rough={0.6} position={[0, -0.05, 0.258]} scale={[1, 0.85, 0.8]} />
      {[-1, 1].map((s) => <Ball key={s} r={0.05} c="#f08a7a" o={0.38} position={[s * 0.165, -0.085, 0.2]} rotation={[0, s * 0.65, 0]} scale={[1, 0.6, 0.2]} />)}
      <SmileLine smile={f.smile} hide={mouthOpen > 0.08 ? 1 : 0} />
      <Mouth open={mouthOpen > 0.08 ? mouthOpen : 0} O={f.O} />
      <Hair />
    </group>
  );
};

/* ------------------------------------------------------------------ limbs */
const Arm: React.FC<{ side: 1 | -1; out: number; fwd: number; tw: number; bend: number; ez: number; pt: number; watch?: boolean; children?: React.ReactNode }> = ({ side, out, fwd, tw, bend, ez, pt, watch, children }) => (
  <group position={[side * 0.235, 0.43, 0]} rotation={[-fwd, tw * side, side * out]}>
    <Ball r={0.078} c={HOOD} rough={0.85} position={[0, -0.01, 0]} />
    <Cap r={0.072} len={0.2} c={HOOD} position={[0, -0.15, 0]} />
    <group position={[0, -0.29, 0]} rotation={[-bend, 0, side * ez]}>
      <Ball r={0.07} c={HOOD} rough={0.85} />
      <Cap r={0.066} len={0.17} c={HOOD} position={[0, -0.13, 0]} />
      <mesh position={[0, -0.255, 0]} castShadow><cylinderGeometry args={[0.064, 0.06, 0.05, 20]} /><Mat c={HOOD_D} r={0.9} /></mesh>
      {watch && (
        <group position={[0, -0.3, 0]}>
          <mesh><cylinderGeometry args={[0.047, 0.047, 0.035, 20]} /><Mat c="#15171b" r={0.5} /></mesh>
          <RBox size={[0.05, 0.045, 0.07]} r={0.012} color="#15171b" position={[side * 0.0, 0, 0.035]} rough={0.3} />
          <mesh position={[0, 0, 0.071]}><planeGeometry args={[0.035, 0.03]} /><meshBasicMaterial color="#2b3a55" /></mesh>
        </group>
      )}
      <group position={[0, -0.355, 0]}>
        <Ball r={0.064} c={C.skin} rough={0.6} scale={[0.85, 1.05, 0.62]} />
        <Cap r={0.022} len={0.04} c={C.skin} rough={0.6} position={[-side * 0.04, -0.005, 0.03]} rotation={[0.3, 0, side * 0.8]} />
        {pt > 0.5 && <Cap r={0.02} len={0.07} c={C.skin} rough={0.6} position={[0, -0.085, 0.01]} />}
        {children}
      </group>
    </group>
  </group>
);
const Leg: React.FC<{ side: 1 | -1; lift?: number }> = ({ side, lift = 0 }) => (
  <group position={[side * 0.11, 0.88, 0]} rotation={[-lift, 0, side * 0.03]}>
    <Cap r={0.098} len={0.3} c={PANTS} position={[0, -0.2, 0]} />
    {/* cargo pocket with flap */}
    <RBox size={[0.04, 0.14, 0.13]} r={0.015} color={PANTS_D} position={[side * 0.095, -0.28, 0]} rough={0.9} />
    <RBox size={[0.045, 0.04, 0.135]} r={0.012} color={PANTS} position={[side * 0.1, -0.2, 0]} rough={0.9} />
    <Cap r={0.09} len={0.3} c={PANTS} position={[0, -0.52, 0]} />
    <mesh position={[0, -0.69, 0]} castShadow><cylinderGeometry args={[0.07, 0.075, 0.06, 20]} /><Mat c={PANTS_D} r={0.9} /></mesh>
    {/* high-top sneaker (generic, no brand marks) */}
    <group position={[0, -0.88, 0.04]}>
      <RBox size={[0.165, 0.05, 0.32]} r={0.02} color="#f5f5f5" position={[0, 0.025, 0]} rough={0.6} />
      <RBox size={[0.15, 0.12, 0.27]} r={0.05} color="#fbfbfb" position={[0, 0.1, -0.005]} rough={0.6} />
      <RBox size={[0.155, 0.11, 0.1]} r={0.04} color={C.red} position={[0, 0.1, -0.09]} rough={0.6} />
      <RBox size={[0.156, 0.045, 0.12]} r={0.02} color={C.red} position={[0, 0.085, 0.07]} rough={0.6} />
      <mesh position={[0, 0.17, -0.04]} castShadow><cylinderGeometry args={[0.078, 0.08, 0.07, 20]} /><Mat c={C.red} r={0.6} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.155 - i * 0.002, 0.03 + i * 0.035]} rotation={[0.35, 0, 0]}><boxGeometry args={[0.07, 0.008, 0.012]} /><Mat c="#ffffff" r={0.5} /></mesh>)}
    </group>
  </group>
);

/* ------------------------------------------------------------------ props */
export const Magnifier: React.FC<P> = (p) => (
  <group {...p}>
    <Cap r={0.022} len={0.13} c={C.ink} rough={0.5} position={[0, 0, 0]} />
    <group position={[0, 0.17, 0]}>
      <mesh castShadow><torusGeometry args={[0.085, 0.017, 12, 32]} /><Mat c={C.ink} r={0.4} m={0.3} /></mesh>
      <mesh><circleGeometry args={[0.085, 32]} /><meshStandardMaterial color="#cfe6ff" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    </group>
  </group>
);
export const Bulb: React.FC<P & { glow: number }> = ({ glow, ...p }) => (
  <group {...p}>
    <Ball r={0.13} c={C.yellow} e={C.yellow} ei={0.4 + glow * 0.8} rough={0.3} />
    <mesh position={[0, -0.15, 0]}><cylinderGeometry args={[0.055, 0.06, 0.08, 16]} /><Mat c="#9aa3ad" m={0.5} r={0.4} /></mesh>
    {Array.from({ length: 7 }, (_, i) => {
      const a = -Math.PI * 0.9 + i * (Math.PI * 0.8 / 6) + Math.PI * 0.5;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0]} rotation={[0, 0, a - Math.PI / 2]} scale={glow}>
          <capsuleGeometry args={[0.012, 0.05, 4, 8]} />
          <meshBasicMaterial color={C.yellow} />
        </mesh>
      );
    })}
  </group>
);

/* ------------------------------------------------------------------ Tau */
export const Tau: React.FC<P & { t: number; pose: Pose; face: Face; talk?: number; magnifier?: number; pack?: boolean; turn?: number }> = ({
  t, pose: q, face, talk = 1, magnifier = 0, pack = true, turn = 0, ...p
}) => {
  const env = voEnv(t) * talk;
  const open = Math.min(1, env * 0.9);
  // blink every ~3.4 s (deterministic)
  const bt = (t + 0.7) % 3.4;
  const blink = bt < 0.16 ? Math.max(0.05, Math.abs(Math.cos((bt / 0.16) * Math.PI))) : 1;
  const breathe = Math.sin(t * 2.1) * 0.006;
  const nod = env * 0.05 * Math.sin(t * 7.3) + Math.sin(t * 0.8) * 0.015;
  const sway = Math.sin(t * 0.7) * 0.04;
  const waveZ = q.wave * Math.sin(t * 9) * 0.45;
  return (
    <group {...p}>
      <group rotation={[0, turn, 0]}>
        {/* soft contact shadow */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <circleGeometry args={[0.36, 32]} />
          <meshBasicMaterial color="#1f2937" transparent opacity={0.12} depthWrite={false} />
        </mesh>
        <Leg side={1} />
        <Leg side={-1} />
        <RBox size={[0.37, 0.17, 0.235]} r={0.07} color={PANTS} position={[0, 0.9, 0]} rough={0.9} />
        <group position={[0, 0.92, 0]} rotation={[q.tX, q.tY + sway * 0.4, q.tZ]} scale={[1, 1 + breathe, 1]}>
          <Torso />
          {pack && <Backpack />}
          <mesh position={[0, 0.52, 0]} castShadow><cylinderGeometry args={[0.062, 0.068, 0.12, 20]} /><Mat c={C.skin} r={0.6} /></mesh>
          <group position={[0, 0.56, 0]} rotation={[q.hX + nod, q.hY + sway, q.hZ]}>
            <group position={[0, 0.24, 0]}>
              <Head f={face} open={open} blink={blink} />
            </group>
          </group>
          <Arm side={1} out={q.lOut} fwd={q.lFwd} tw={q.lTw} bend={q.lBend} ez={q.lEz + waveZ} pt={q.lPt} watch />
          <Arm side={-1} out={q.rOut} fwd={q.rFwd} tw={q.rTw} bend={q.rBend} ez={q.rEz} pt={q.rPt}>
            {magnifier > 0.01 && <Magnifier position={[0, -0.03, 0.03]} rotation={[-1.2, 0, 0]} scale={magnifier} />}
          </Arm>
        </group>
      </group>
    </group>
  );
};

const torsoGeo = (() => {
  const pts = [[0, -0.05], [0.205, -0.05], [0.218, 0.04], [0.222, 0.22], [0.226, 0.36], [0.205, 0.44], [0.14, 0.5], [0.06, 0.53], [0, 0.535]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 40);
  g.computeVertexNormals();
  return g;
})();
const Torso: React.FC = () => (
  <group>
    <mesh geometry={torsoGeo} scale={[1, 1, 0.74]} castShadow receiveShadow><Mat c={HOOD} r={0.88} /></mesh>
    {/* ribbed hem */}
    <mesh position={[0, -0.03, 0]} scale={[1, 1, 0.74]} castShadow><cylinderGeometry args={[0.214, 0.208, 0.07, 40]} /><Mat c={HOOD_D} r={0.9} /></mesh>
    {/* kangaroo pocket */}
    <mesh geometry={roundedBoxGeo(0.27, 0.14, 0.03, 0.03)} position={[0, 0.1, 0.158]} castShadow><Mat c={HOOD_D} r={0.9} /></mesh>
    {/* hood around the neck + hood mass behind */}
    <mesh position={[0, 0.47, -0.01]} rotation={[Math.PI / 2 + 0.25, 0, 0]} scale={[1.1, 0.9, 1]} castShadow><torusGeometry args={[0.105, 0.055, 14, 32]} /><Mat c={HOOD} r={0.88} /></mesh>
    <Ball r={0.15} c={HOOD} rough={0.88} position={[0, 0.5, -0.11]} scale={[1, 0.75, 0.7]} />
    {/* drawstrings */}
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.04, 0.36, 0.152]} rotation={[0.12, 0, s * 0.06]}>
        <Cap r={0.009} len={0.15} c="#f4f4f4" rough={0.6} />
        <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.013, 0.013, 0.03, 10]} /><Mat c="#e6e6e6" r={0.5} /></mesh>
      </group>
    ))}
  </group>
);
const Backpack: React.FC = () => (
  <group>
    <RBox size={[0.36, 0.44, 0.17]} r={0.07} color={PACK} position={[0, 0.24, -0.245]} rough={0.7} />
    <RBox size={[0.27, 0.17, 0.05]} r={0.04} color="#33373f" position={[0, 0.11, -0.34]} rough={0.7} />
    {/* straps over the shoulders and down the chest */}
    {[-1, 1].map((s) => (
      <group key={s}>
        <RBox size={[0.055, 0.04, 0.3]} r={0.015} color={PACK} position={[s * 0.13, 0.465, -0.02]} rough={0.7} />
        <RBox size={[0.05, 0.38, 0.03]} r={0.014} color={PACK} position={[s * 0.135, 0.26, 0.158]} rotation={[0.08, 0, s * 0.05]} rough={0.7} />
      </group>
    ))}
  </group>
);
