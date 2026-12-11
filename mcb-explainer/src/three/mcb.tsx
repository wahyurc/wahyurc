// MCB explainer props: giant cut-away MCB with its working parts, a cut-away cable, and a small room
// (prepaid kWh meter with MCB, AC, iron, rice cooker, dispenser). All procedural, clay look.
import React, { useMemo } from "react";
import * as THREE from "three";
import { C, rand } from "../lib";
import { Flow, RBox, roundedBoxGeo, softSprite } from "./parts";

export type V3 = [number, number, number];
type P = { position?: V3; rotation?: V3; scale?: number | V3 };

const Mat: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number; o?: number; side?: THREE.Side }> = ({ c, r = 0.6, m = 0, e, ei = 0, o = 1, side }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000"} emissiveIntensity={ei} transparent={o < 1} opacity={o} depthWrite={o >= 1} side={side} />
);
const Tube: React.FC<{ pts: V3[]; r: number; c: string; m?: number; e?: string; ei?: number; seg?: number }> = ({ pts, r, c, m = 0.3, e, ei = 0, seg = 64 }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 12, false), [JSON.stringify(pts), r, seg]);
  return <mesh geometry={g} castShadow><Mat c={c} r={0.35} m={m} e={e} ei={ei} /></mesh>;
};
const glowMat = (color: string, o: number) => (
  <meshBasicMaterial map={softSprite()} color={color} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} />
);
/** additive glow billboard (always faces +z; scenes look roughly from +z) */
export const Glow: React.FC<P & { color: string; o: number; s?: number | V3 }> = ({ color, o, s = 1, ...p }) =>
  o <= 0.001 ? null : (
    <mesh {...p} scale={s}>
      <planeGeometry args={[1, 1]} />
      {glowMat(color, o)}
    </mesh>
  );

/* ---------------------------------------------------------------- canvas labels */
const texCache = new Map<string, THREE.CanvasTexture>();
export const labelTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  if (texCache.has(key)) return texCache.get(key)!;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!; draw(g);
  const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 8; tx.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tx); return tx;
};

/* ================================================================ GIANT CUT-AWAY MCB
   local frame: centre of the case at origin, 1.6 wide × 2.4 tall × 0.5 deep, front at +z.
   Current path: top terminal → coil → fixed contact → moving contact → braid → bimetal → bottom terminal. */
export const MCB_PTS = {
  topTerm: [0, 0.98, 0] as V3,
  coil: [-0.38, 0.5, 0] as V3,
  fixed: [-0.38, 0.22, 0] as V3,
  pivot: [0.12, 0.17, 0] as V3,
  chute: [-0.42, -0.36, 0] as V3,
  bimetalBase: [0.45, -0.72, 0] as V3,
  latch: [0.22, 0.2, 0] as V3,
  lever: [0.1, 0.68, 0.12] as V3,
  botTerm: [0.2, -0.93, 0] as V3,
};
const ARM_LEN = 0.5;
const BI_LEN = 0.62, BI_N = 10;
/** bimetal tip position for a bend amount 0..1 (chain of BI_N segments each rotated by bend*k) */
export const bimetalTip = (bend: number): V3 => {
  const [bx, by] = MCB_PTS.bimetalBase;
  let x = bx, y = by, a = 0;
  const seg = BI_LEN / BI_N;
  for (let i = 0; i < BI_N; i++) { a += bend * 0.075; x -= Math.sin(a) * seg; y += Math.cos(a) * seg; }
  return [x, y, 0];
};
const helixPts = (cx: number, cy: number, h: number, r: number, turns: number, n = 140): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n, a = u * turns * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + h / 2 - u * h, Math.sin(a) * r] as V3;
  });

export type McbState = {
  on: number; // lever 1 = up/ON, 0 = down/OFF
  open: number; // contact separation 0..1
  bend: number; // bimetal bend 0..1
  heat: number; // bimetal glow 0..1
  coil: number; // coil magnet strength 0..1
  plunger: number; // plunger travel 0..1
  latch: number; // latch released 0..1
  arc: number; // arc brightness 0..1
  arcMove: number; // arc travelling into the chute 0..1
  flow: number; // current particles 0..1
  over: number; // current colour: 0 normal (yellow) → 1 overload (red)
  hl: string; // highlighted part
  hlK: number; // highlight strength
};
export const MCB0: McbState = { on: 1, open: 0, bend: 0, heat: 0, coil: 0, plunger: 0, latch: 0, arc: 0, arcMove: 0, flow: 1, over: 0, hl: "", hlK: 0 };

export const GiantMCB: React.FC<P & { t: number; s: McbState; caseO?: number; cover?: number; wires?: number }> = ({ t, s, caseO = 1, cover = 0, wires = 1.45, ...p }) => {
  const hl = (k: string) => (s.hl === k ? s.hlK * (0.55 + 0.45 * Math.sin(t * 7)) : 0);
  const tip = bimetalTip(s.bend);
  const armA = 0.5 * s.open; // + = tip moves down (towards the chute)
  const [px, py] = MCB_PTS.pivot;
  const armTip: V3 = [px - Math.cos(armA) * ARM_LEN, py - Math.sin(armA) * ARM_LEN, 0];
  const coilPts = useMemo(() => helixPts(-0.38, 0.5, 0.42, 0.15, 7), []);
  const path = useMemo(() => {
    const pts: V3[] = [[0, wires, 0.0], [0, 1.2, 0], [0, 0.98, 0.0], [-0.18, 0.86, 0], [-0.3, 0.76, 0.1], ...coilPts.slice(6, -6), [-0.38, 0.26, 0.05], [-0.38, 0.2, 0.03],
      [-0.36, 0.15, 0.03], [-0.1, 0.16, 0.03], [px, py, 0.03], [0.3, 0.05, 0.05], [tip[0], tip[1] + 0.02, 0.04], [MCB_PTS.bimetalBase[0], -0.45, 0.04], [MCB_PTS.bimetalBase[0], -0.76, 0.03], [0.3, -0.88, 0], [0.2, -0.95, 0], [0.2, -1.2, 0], [0.2, -wires, 0]];
    return new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, "centripetal");
  }, [coilPts, tip[0].toFixed(3), tip[1].toFixed(3)]);
  const flowCol = new THREE.Color(C.yellow).lerp(new THREE.Color("#ff4a1c"), s.over).getStyle();
  const plY = -s.plunger * 0.17;
  const caseMat = (c: string) => <Mat c={c} r={0.55} o={caseO} />;
  return (
    <group {...p}>
      {/* ---- case (front cover removed) ---- */}
      <mesh geometry={roundedBoxGeo(1.5, 2.3, 0.06, 0.05)} position={[0, 0, -0.22]} receiveShadow>{caseMat("#e4e8ee")}</mesh>
      {[-1, 1].map((k) => <mesh key={k} geometry={roundedBoxGeo(0.1, 2.4, 0.5, 0.05)} position={[k * 0.75, 0, 0]} castShadow receiveShadow>{caseMat("#f4f5f7")}</mesh>)}
      {[-1, 1].map((k) => <mesh key={k} geometry={roundedBoxGeo(1.6, 0.1, 0.5, 0.05)} position={[0, k * 1.15, 0]} castShadow receiveShadow>{caseMat("#f4f5f7")}</mesh>)}
      {/* printed rating on the back plate */}
      <mesh position={[0.45, 0.62, -0.185]}>
        <planeGeometry args={[0.42, 0.24]} />
        <meshBasicMaterial transparent map={labelTex("rating", 420, 240, (g) => {
          g.fillStyle = "#1f2937"; g.font = "900 120px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.fillText("C6", 210, 125);
          g.font = "700 46px Arial, Helvetica, sans-serif"; g.fillStyle = "#64748b"; g.fillText("230V~  6A", 210, 205);
        })} />
      </mesh>

      {/* ---- incoming / outgoing wires (fase) ---- */}
      <Tube pts={[[0, wires, 0], [0, 1.08, 0]]} r={0.07} c={C.red} m={0} seg={4} />
      <Tube pts={[[0.2, -1.04, 0], [0.2, -wires, 0]]} r={0.07} c={C.red} m={0} seg={4} />
      {/* terminals */}
      <RBox size={[0.42, 0.2, 0.3]} r={0.04} color="#d6b25e" position={MCB_PTS.topTerm} rough={0.35} />
      <mesh position={[0, 1.09, 0]}><cylinderGeometry args={[0.085, 0.085, 0.04, 24]} /><Mat c="#c3c9d1" m={0.6} r={0.3} /></mesh>
      <RBox size={[0.42, 0.2, 0.3]} r={0.04} color="#d6b25e" position={MCB_PTS.botTerm} rough={0.35} />
      <mesh position={[0.2, -1.03, 0]}><cylinderGeometry args={[0.085, 0.085, 0.04, 24]} /><Mat c="#c3c9d1" m={0.6} r={0.3} /></mesh>

      {/* ---- magnetic trip: coil + plunger ---- */}
      <Tube pts={[[0, 0.9, 0], [-0.15, 0.86, 0.02], [-0.3, 0.76, 0.1], coilPts[0]]} r={0.028} c={C.copper} />
      <Tube pts={coilPts} r={0.03} c={C.copper} e={C.yellow} ei={s.coil * 0.9 + hl("coil") * 0.6} seg={420} />
      <mesh position={[-0.38, 0.5 + plY, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.5, 24]} /><Mat c="#8b949e" m={0.6} r={0.35} e={C.yellow} ei={hl("coil") * 0.3} /></mesh>
      <mesh position={[-0.38, 0.24 + plY, 0]}><cylinderGeometry args={[0.035, 0.035, 0.08, 16]} /><Mat c="#6b7280" m={0.6} r={0.35} /></mesh>
      {[0.73, 0.27].map((y) => <RBox key={y} size={[0.42, 0.03, 0.34]} r={0.01} color="#9aa3ad" position={[-0.38, y, 0]} rough={0.4} />)}
      {/* magnetic field rings while the coil is strong */}
      {s.coil > 0.02 && [0, 1, 2].map((i) => {
        const u = (t * 1.2 + i / 3) % 1;
        return (
          <mesh key={i} position={[-0.38, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1 + u * 1.2, 1 + u * 1.2, 1]}>
            <torusGeometry args={[0.2, 0.012, 8, 48]} />
            <meshBasicMaterial color={C.yellow} transparent opacity={s.coil * (1 - u) * 0.8} depthWrite={false} />
          </mesh>
        );
      })}
      {/* fixed contact hanging under the coil */}
      <Tube pts={[[-0.38 + 0.15, 0.29, 0], [-0.25, 0.25, 0.05], [-0.36, 0.25, 0.05]]} r={0.022} c={C.copper} seg={12} />
      <RBox size={[0.12, 0.05, 0.12]} r={0.015} color="#d7dbe0" position={[-0.38, 0.215, 0]} rough={0.25} />

      {/* ---- moving contact arm (pivot right, contact tip left) ---- */}
      <group position={[px, py, 0]} rotation={[0, 0, armA]}>
        <RBox size={[ARM_LEN + 0.04, 0.05, 0.1]} r={0.02} color={C.copper} position={[-ARM_LEN / 2, 0, 0]} rough={0.35} />
        <RBox size={[0.11, 0.045, 0.11]} r={0.015} color="#d7dbe0" position={[-ARM_LEN + 0.02, 0.045, 0]} rough={0.25} />
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.16, 20]} /><Mat c="#6b7280" m={0.5} r={0.4} /></mesh>
      </group>
      {/* flexible braid: arm pivot → bimetal tip */}
      <Tube pts={[[px, py - 0.02, 0.04], [0.28, 0.05, 0.08], [tip[0] + 0.02, tip[1] + 0.06, 0.06], [tip[0], tip[1], 0.05]]} r={0.022} c="#b8743f" seg={40} />

      {/* ---- arc chute: stack of steel splitter plates ---- */}
      <RBox size={[0.04, 0.6, 0.32]} r={0.01} color="#4b5563" position={[-0.61, -0.36, 0]} rough={0.5} />
      {Array.from({ length: 7 }, (_, i) => (
        <RBox key={i} size={[0.36, 0.022, 0.28]} r={0.006} color="#8a939e" position={[-0.42, -0.1 - i * 0.075, 0]} rough={0.35} />
      ))}
      <mesh position={[-0.42, -0.36, 0.15]}><planeGeometry args={[0.42, 0.56]} /><meshBasicMaterial color={C.yellow} transparent opacity={hl("chute") * 0.35} depthWrite={false} /></mesh>

      {/* ---- thermal trip: bimetal strip (left layer steel, right layer copper alloy expands more → bends left) ---- */}
      <RBox size={[0.16, 0.08, 0.16]} r={0.02} color="#d6b25e" position={[0.45, -0.76, 0]} rough={0.35} />
      <Tube pts={[[0.38, -0.78, 0], [0.3, -0.86, 0]]} r={0.03} c={C.copper} seg={4} />
      <group position={MCB_PTS.bimetalBase}>
        <BimetalChain bend={s.bend} heat={s.heat} glow={hl("bimetal")} />
      </group>
      {/* pusher knob on the bimetal tip */}
      <mesh position={[tip[0] - 0.05, tip[1] - 0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.07, 12]} /><Mat c="#f4f5f7" r={0.5} /></mesh>

      {/* ---- latch / trip bar (pengunci): rotates about MCB_PTS.latch when tripped ---- */}
      <group position={MCB_PTS.latch} rotation={[0, 0, -s.latch * 0.28]}>
        <RBox size={[0.07, 0.62, 0.08]} r={0.03} color="#334155" position={[0, 0.0, 0.06]} rough={0.5} />
        <RBox size={[0.16, 0.07, 0.08]} r={0.025} color="#334155" position={[-0.06, 0.3, 0.06]} rough={0.5} />
        <mesh position={[0, 0, 0.1]}><cylinderGeometry args={[0.03, 0.03, 0.12, 12]} /><Mat c="#9aa3ad" m={0.5} /></mesh>
        <mesh position={[0, 0, 0.13]} scale={[0.16, 0.7, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color={C.yellow} transparent opacity={hl("latch") * 0.55} depthWrite={false} /></mesh>
      </group>
      {/* toggle linkage lever-hub → latch */}
      <Tube pts={[[0.12, 0.6, 0.06], [0.16, 0.56, 0.06], [0.2, 0.5 - s.open * 0.06, 0.06]]} r={0.016} c="#9aa3ad" seg={10} />

      {/* ---- toggle lever (sticks out of the front, up = ON) ---- */}
      <group position={MCB_PTS.lever}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.11, 0.11, 0.34, 28]} /><Mat c="#334155" r={0.5} /></mesh>
        <group rotation={[0.55 - 1.1 * s.on, 0, 0]}>
          <RBox size={[0.26, 0.13, 0.5]} r={0.05} color={C.ink} position={[0, 0, 0.27]} rough={0.45} />
          <RBox size={[0.27, 0.035, 0.18]} r={0.015} color={s.on > 0.5 ? C.teal : C.red} position={[0, 0.068, 0.36]} rough={0.5} />
        </group>
      </group>

      {/* ---- arc between the contacts, driven into the chute and split ---- */}
      {s.arc > 0.01 && <Arc t={t} k={s.arc} move={s.arcMove} />}

      {/* ---- front cover (slides off when we "open it up") ---- */}
      {cover > 0.01 && (
        <group position={[0, (1 - cover) * 0.5, 0.29 + (1 - cover) * 1.2]}>
          <mesh geometry={roundedBoxGeo(1.6, 2.4, 0.07, 0.05)} castShadow><Mat c="#f7f8fa" r={0.5} o={cover} /></mesh>
          <mesh position={[0.42, -0.62, 0.037]}>
            <planeGeometry args={[0.5, 0.29]} />
            <meshBasicMaterial transparent opacity={cover} map={labelTex("rating", 420, 240, () => {})} />
          </mesh>
          <mesh position={[0, 0.38, 0.037]}><planeGeometry args={[0.42, 0.6]} /><meshBasicMaterial color="#2f3743" transparent opacity={cover} /></mesh>
        </group>
      )}
      {/* ---- current ---- */}
      {s.flow > 0.01 && (
        <Flow curve={path} t={t} count={110} speed={0.18 + s.over * 0.35} size={0.15 + s.over * 0.04} jitter={0.02} colorAt={() => flowCol} opacity={s.flow} />
      )}
    </group>
  );
};
const BimetalChain: React.FC<{ bend: number; heat: number; glow: number }> = ({ bend, heat, glow }) => {
  const seg = BI_LEN / BI_N;
  const hot = new THREE.Color("#ff4a1c");
  const build = (i: number): React.ReactNode => (
    <group position={[0, i === 0 ? 0 : seg, 0]} rotation={[0, 0, bend * 0.075]}>
      <mesh position={[-0.022, seg / 2, 0]} castShadow><boxGeometry args={[0.044, seg + 0.004, 0.12]} /><Mat c="#9aa3ad" m={0.5} r={0.35} e={hot.getStyle()} ei={heat * 0.7 + glow * 0.3} /></mesh>
      <mesh position={[0.022, seg / 2, 0]} castShadow><boxGeometry args={[0.044, seg + 0.004, 0.12]} /><Mat c="#d08a4f" m={0.4} r={0.35} e={hot.getStyle()} ei={heat * 0.7 + glow * 0.3} /></mesh>
      {i < BI_N - 1 && build(i + 1)}
    </group>
  );
  return <>{build(0)}<mesh position={[0, BI_LEN / 2, 0.075]} scale={[0.2, BI_LEN + 0.1, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color={C.yellow} transparent opacity={glow * 0.4} depthWrite={false} /></mesh></>;
};
const Arc: React.FC<{ t: number; k: number; move: number }> = ({ t, k, move }) => {
  // single arc at the contact gap; as `move` grows it slides down the runners and splits into short arcs between plates
  const cx = -0.4, top = 0.19 - move * 0.32, bot = 0.06 - move * 0.66;
  const pts = (seed: number, y0: number, y1: number, x: number, n = 7) =>
    Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3(x + (i === 0 || i === n ? 0 : (rand(seed + i + Math.floor(t * 20) * 13) - 0.5) * 0.09), y0 + ((y1 - y0) * i) / n, 0.12));
  const lines: THREE.Vector3[][] = [];
  if (move < 0.6) lines.push(pts(1, top, bot, cx));
  else for (let i = 0; i < 6; i++) lines.push(pts(10 + i * 7, -0.1 - i * 0.075 - 0.011, -0.1 - (i + 1) * 0.075 + 0.011, cx + (rand(i) - 0.5) * 0.15, 3));
  const o = k * (move < 0.6 ? 1 : 1 - (move - 0.6) / 0.4 * 0.7);
  return (
    <group>
      {lines.map((l, i) => (
        // @ts-expect-error three line element
        <line key={i} geometry={new THREE.BufferGeometry().setFromPoints(l)}>
          <lineBasicMaterial color="#fffbe6" transparent opacity={o} />
        </line>
      ))}
      {lines.map((l, i) => {
        const m = l[Math.floor(l.length / 2)];
        return <Glow key={"g" + i} position={[m.x, m.y, 0.14]} color={C.yellow} o={o * 0.9} s={move < 0.6 ? 0.55 : 0.22} />;
      })}
    </group>
  );
};

/* ================================================================ CUT-AWAY CABLE (along x) */
export const Cable: React.FC<P & { t: number; len?: number; flow: number; amps: number; heat: number; melt: number; fire: number }> = ({ t, len = 4.2, flow, amps, heat, melt, fire, ...p }) => {
  const R = 0.24, core = 0.16;
  const shell = useMemo(() => new THREE.CylinderGeometry(R, R, len, 48, 1, true, Math.PI * 0.15, Math.PI * 1.7), [len]); // open slot facing the camera
  const ins = new THREE.Color(C.red).lerp(new THREE.Color("#3a1d17"), melt).getStyle();
  const hot = new THREE.Color("#ff6a1a");
  const strands: [number, number][] = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos((i * Math.PI) / 3) * 0.105, Math.sin((i * Math.PI) / 3) * 0.105] as [number, number])];
  const path = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(-len / 2, 0, 0.0), new THREE.Vector3(len / 2, 0, 0.0)]), [len]);
  const col = new THREE.Color(C.yellow).lerp(new THREE.Color("#ff4a1c"), Math.min(1, amps)).getStyle();
  return (
    <group {...p}>
      <group rotation={[0, 0, Math.PI / 2]}>
        {/* insulation shell (sags + darkens as it melts) */}
        <mesh geometry={shell} scale={[1 + melt * 0.06, 1, 1 - melt * 0.18]} castShadow>
          <Mat c={ins} r={0.55} side={THREE.DoubleSide} e="#ff3b1f" ei={heat * 0.25} />
        </mesh>
        {/* end caps (ring) */}
        {[-1, 1].map((k) => (
          <mesh key={k} position={[0, (k * len) / 2, 0]} rotation={[Math.PI / 2, 0, 0]}><ringGeometry args={[core + 0.01, R, 40]} /><Mat c={ins} r={0.55} side={THREE.DoubleSide} /></mesh>
        ))}
        {strands.map(([a, b], i) => (
          <mesh key={i} position={[a, 0, b]} castShadow>
            <cylinderGeometry args={[0.052, 0.052, len + 0.12, 16]} />
            <Mat c={C.copper} m={0.5} r={0.3} e={hot.getStyle()} ei={heat * 0.9} />
          </mesh>
        ))}
      </group>
      {flow > 0.01 && (
        <group position={[0, 0, 0.17]}>
          <Flow curve={path} t={t} count={Math.round(30 + amps * 90)} speed={0.12 + amps * 0.25} size={0.11} jitter={0.22} colorAt={() => col} opacity={flow} />
        </group>
      )}
      {/* melted drips */}
      {melt > 0.05 && Array.from({ length: 6 }, (_, i) => {
        const x = -0.9 + i * 0.36 + rand(i) * 0.1;
        const u = ((t * 0.5 + rand(i + 4)) % 1) * melt;
        return <mesh key={i} position={[x, -R - 0.02 - u * 0.5, 0.05]} scale={[1, 1.4, 1]}><sphereGeometry args={[0.035 * melt, 12, 10]} /><Mat c={ins} r={0.4} /></mesh>;
      })}
      {fire > 0.01 && <Flames t={t} k={fire} position={[0, R * 0.8, 0]} w={1.3} />}
      {heat > 0.05 && <Glow position={[0, 0, 0.3]} color="#ff6a1a" o={heat * 0.45} s={[2.6, 0.9, 1]} />}
    </group>
  );
};
/** sprite flames rising from a line of width w */
export const Flames: React.FC<P & { t: number; k: number; w?: number }> = ({ t, k, w = 1, ...p }) => (
  <group {...p}>
    {Array.from({ length: 26 }, (_, i) => {
      const u = (t * 1.6 + rand(i * 3)) % 1;
      const x = (rand(i * 5 + 1) - 0.5) * w * (1 - u * 0.5);
      const s = (0.34 - u * 0.25) * k * (0.7 + rand(i) * 0.6);
      const c = u < 0.35 ? "#fff1a8" : u < 0.65 ? C.yellow : "#ff5a1f";
      return <Glow key={i} position={[x, u * 0.85 * k, 0.05 + rand(i + 2) * 0.1]} color={c} o={k * (1 - u) * 0.95} s={s} />;
    })}
  </group>
);

/* ================================================================ ROOM + APPLIANCES */
export const RoomSet: React.FC<{ dark?: number }> = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 30]} /><Mat c="#dcc9ae" r={0.85} /></mesh>
    {/* floor planks */}
    {Array.from({ length: 22 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-11 + i, 0.002, 2]}><planeGeometry args={[0.015, 30]} /><meshBasicMaterial color="#c9b08f" /></mesh>)}
    <mesh position={[0, 3, -1.6]} receiveShadow><planeGeometry args={[40, 6]} /><Mat c="#e8ecf1" r={0.9} /></mesh>
    <mesh position={[0, 0.07, -1.58]}><boxGeometry args={[40, 0.14, 0.04]} /><Mat c="#ffffff" r={0.6} /></mesh>
  </group>
);
/** wall split-AC indoor unit, front at +z */
export const ACUnit: React.FC<P & { on: number }> = ({ on, ...p }) => (
  <group {...p}>
    <RBox size={[1.3, 0.38, 0.32]} r={0.1} color="#fbfbfc" rough={0.45} />
    <RBox size={[1.12, 0.05, 0.05]} r={0.02} color="#cfd5dc" position={[0, -0.12, 0.15]} />
    <mesh position={[0.48, 0.05, 0.165]}><circleGeometry args={[0.018, 16]} /><meshBasicMaterial color={on > 0.5 ? C.teal : "#9aa3ad"} /></mesh>
    {on > 0.01 && Array.from({ length: 5 }, (_, i) => <Glow key={i} position={[-0.45 + i * 0.22, -0.32, 0.3]} color="#bfe4ff" o={on * 0.12} s={0.25} />)}
  </group>
);
/** clothes iron (setrika) */
export const Iron: React.FC<P & { on: number }> = ({ on, ...p }) => {
  const sole = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.26, -0.13); s.lineTo(0.12, -0.13); s.quadraticCurveTo(0.3, -0.06, 0.32, 0); s.quadraticCurveTo(0.3, 0.06, 0.12, 0.13); s.lineTo(-0.26, 0.13); s.lineTo(-0.26, -0.13);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4 });
    g.rotateX(-Math.PI / 2); return g;
  }, []);
  return (
    <group {...p}>
      <mesh geometry={sole} castShadow><Mat c="#c3c9d1" m={0.6} r={0.3} e="#ff5a1f" ei={on * 0.08} /></mesh>
      <mesh geometry={sole} position={[0.01, 0.07, 0]} scale={[0.92, 1.2, 0.9]} castShadow><Mat c={C.blue} r={0.4} /></mesh>
      <Tub pts={[[-0.2, 0.17, 0], [-0.17, 0.33, 0], [0.08, 0.33, 0], [0.16, 0.17, 0]]} r={0.04} c="#f4f5f7" />
      <mesh position={[-0.05, 0.2, 0.09]}><circleGeometry args={[0.02, 12]} /><meshBasicMaterial color={on > 0.5 ? C.red : "#9aa3ad"} /></mesh>
    </group>
  );
};
const Tub: React.FC<{ pts: V3[]; r: number; c: string }> = ({ pts, r, c }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 24, r, 10, false), [JSON.stringify(pts), r]);
  return <mesh geometry={g} castShadow><Mat c={c} r={0.45} /></mesh>;
};
export const RiceCookerS: React.FC<P & { on: number }> = ({ on, ...p }) => (
  <group {...p}>
    <mesh position={[0, 0.17, 0]} castShadow><cylinderGeometry args={[0.28, 0.26, 0.34, 40]} /><Mat c="#fbfbfc" r={0.45} /></mesh>
    <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.283, 0.283, 0.03, 40]} /><Mat c={C.ink} r={0.5} /></mesh>
    <mesh position={[0, 0.34, 0]} scale={[1, 0.38, 1]} castShadow><sphereGeometry args={[0.28, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat c="#f4f5f7" r={0.45} /></mesh>
    <RBox size={[0.12, 0.04, 0.06]} r={0.015} color={C.ink} position={[0, 0.45, 0]} />
    <RBox size={[0.12, 0.08, 0.05]} r={0.02} color="#e5e7eb" position={[0, 0.12, 0.27]} />
    <mesh position={[-0.025, 0.12, 0.296]}><circleGeometry args={[0.014, 12]} /><meshBasicMaterial color={on > 0.5 ? C.red : "#9aa3ad"} /></mesh>
    <mesh position={[0.025, 0.12, 0.296]}><circleGeometry args={[0.014, 12]} /><meshBasicMaterial color={on > 0.5 ? "#9aa3ad" : C.yellow} /></mesh>
  </group>
);
export const Dispenser: React.FC<P & { on: number }> = ({ on, ...p }) => (
  <group {...p}>
    <RBox size={[0.42, 0.95, 0.4]} r={0.06} color="#fbfbfc" position={[0, 0.475, 0]} rough={0.45} />
    <RBox size={[0.3, 0.22, 0.03]} r={0.02} color="#e5e7eb" position={[0, 0.62, 0.2]} />
    {[[-0.07, C.red], [0.07, C.blue]].map(([x, c]) => <RBox key={x as number} size={[0.06, 0.07, 0.06]} r={0.015} color={c as string} position={[x as number, 0.58, 0.23]} />)}
    <mesh position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.17, 0.17, 0.45, 32]} /><meshStandardMaterial color="#9fd3f5" transparent opacity={0.55} roughness={0.1} /></mesh>
    <mesh position={[0, 0.82, 0.205]}><circleGeometry args={[0.015, 12]} /><meshBasicMaterial color={on > 0.5 ? C.red : "#9aa3ad"} /></mesh>
  </group>
);
/** a simple table */
export const Table: React.FC<P & { w?: number; d?: number; h?: number }> = ({ w = 1.4, d = 0.7, h = 0.75, ...p }) => (
  <group {...p}>
    <RBox size={[w, 0.06, d]} r={0.02} color="#c49a6c" position={[0, h, 0]} rough={0.7} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <RBox key={i} size={[0.06, h, 0.06]} r={0.02} color="#a87e54" position={[a * (w / 2 - 0.08), h / 2, b * (d / 2 - 0.08)]} />)}
  </group>
);
/** prepaid kWh meter (wall box) with the limiter MCB in the lower window. Front at +z, origin at box centre. */
export const Meter: React.FC<P & { on: number; lcd?: string; glow?: number; t?: number }> = ({ on, lcd = "23.75", glow = 0, t = 0, ...p }) => {
  const scr = labelTex("lcd-" + lcd, 512, 200, (g) => {
    g.fillStyle = "#bfe3d6"; g.fillRect(0, 0, 512, 200);
    g.fillStyle = "#1f2937"; g.font = "700 46px Arial, Helvetica, sans-serif"; g.fillText("kWh", 24, 60);
    g.font = "900 110px Arial, Helvetica, sans-serif"; g.textAlign = "right"; g.fillText(lcd, 490, 170);
  });
  return (
    <group {...p}>
      <RBox size={[0.82, 1.1, 0.24]} r={0.06} color="#e2e6eb" rough={0.5} />
      <mesh position={[0, 0.3, 0.122]}><planeGeometry args={[0.6, 0.235]} /><meshBasicMaterial map={scr} /></mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <RBox key={i} size={[0.13, 0.065, 0.03]} r={0.015} color={i === 11 ? C.teal : i === 9 ? C.red : "#f8f9fa"} position={[-0.17 + (i % 3) * 0.17, 0.1 - Math.floor(i / 3) * 0.085, 0.125]} />
      ))}
      <mesh position={[0.33, 0.47, 0.122]}><circleGeometry args={[0.018, 12]} /><meshBasicMaterial color={on > 0.5 ? C.teal : C.red} /></mesh>
      {/* MCB window */}
      <RBox size={[0.42, 0.26, 0.04]} r={0.03} color="#2f3743" position={[0, -0.36, 0.11]} />
      <group position={[0, -0.36, 0.13]}>
        <MiniMCB on={on} glow={glow} t={t} />
      </group>
    </group>
  );
};
/** front view of a small MCB (white body, lever up = ON). origin at body centre, front face at +z. */
export const MiniMCB: React.FC<P & { on: number; glow?: number; t?: number }> = ({ on, glow = 0, t = 0, ...p }) => (
  <group {...p}>
    <RBox size={[0.15, 0.22, 0.08]} r={0.02} color="#fbfbfc" rough={0.45} />
    <group position={[0, 0.0, 0.04]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.08, 16]} /><Mat c="#334155" r={0.5} /></mesh>
      <group rotation={[0.6 - 1.2 * on, 0, 0]}>
        <RBox size={[0.07, 0.035, 0.1]} r={0.012} color={C.ink} position={[0, 0, 0.05]} rough={0.45} />
      </group>
    </group>
    <mesh position={[0, -0.075, 0.041]}><planeGeometry args={[0.1, 0.035]} /><meshBasicMaterial transparent map={labelTex("c6s", 200, 70, (g) => { g.fillStyle = "#1f2937"; g.font = "900 54px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.fillText("C6", 100, 55); })} /></mesh>
    {glow > 0.01 && <Glow position={[0, 0, 0.12]} color={C.yellow} o={glow * (0.6 + 0.4 * Math.sin(t * 6))} s={0.55} />}
  </group>
);
/** wall socket with a plug */
export const Socket: React.FC<P> = (p) => (
  <group {...p}>
    <RBox size={[0.16, 0.16, 0.04]} r={0.03} color="#fbfbfc" />
    <mesh position={[0, 0, 0.021]}><circleGeometry args={[0.05, 24]} /><Mat c="#e5e7eb" /></mesh>
  </group>
);
/** generic power cord from a to b sagging on the floor */
export const Cord: React.FC<{ pts: V3[]; c?: string }> = ({ pts, c = "#2a2e35" }) => <Tub pts={pts} r={0.018} c={c} />;
