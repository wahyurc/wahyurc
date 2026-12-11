// Clay-styled, procedural 3D rice cooker with a true cut-away (lathe solids + section faces).
// Units: body radius 1.0, base at y = 0. In the cut-away the control panel sits on the +x side.
import React, { useMemo } from "react";
import * as THREE from "three";
import { C, rand } from "../lib";
import { RBox, softSprite } from "./parts";
import { canvasTex } from "./hw";

export type V3 = [number, number, number];
type P = { position?: V3; rotation?: V3; scale?: number | V3 };
type Prof = [number, number][];

/* ------------------------------------------------------------------ */
/* CutSolid: a closed (r, y) profile revolved around Y. k = 0 is the   */
/* full solid; k = 1 keeps only the back half (z <= 0) and shows the   */
/* section faces in the z = 0 plane, facing the camera.                */
/* ------------------------------------------------------------------ */
const geoCache = new Map<string, THREE.BufferGeometry>();
const latheGeo = (id: string, prof: Prof, ps: number, pl: number, seg: number) => {
  const key = `${id}|${ps.toFixed(3)}|${pl.toFixed(3)}|${seg}`;
  let g = geoCache.get(key);
  if (!g) {
    const pts = [...prof, prof[0]].map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
    g = new THREE.LatheGeometry(pts, seg, ps, pl);
    g.computeVertexNormals();
    geoCache.set(key, g);
  }
  return g;
};
const faceGeo = (id: string, prof: Prof) => {
  const key = "face|" + id;
  let g = geoCache.get(key);
  if (!g) {
    const sh = new THREE.Shape(prof.map(([r, y]) => new THREE.Vector2(r, y)));
    g = new THREE.ShapeGeometry(sh, 12);
    geoCache.set(key, g);
  }
  return g;
};
export const CutSolid: React.FC<P & {
  id: string; prof: Prof; k: number; color: string; cut?: string; opacity?: number; rough?: number; metal?: number;
  emissive?: string; ei?: number; seg?: number; shadow?: boolean;
}> = ({ id, prof, k, color, cut, opacity = 1, rough = 0.6, metal = 0, emissive = "#000", ei = 0, seg = 96, shadow = true, ...p }) => {
  const kq = Math.round(Math.min(1, Math.max(0, k)) * 50) / 50;
  const ps = (Math.PI / 2) * kq, pl = Math.PI * 2 - Math.PI * kq;
  const tr = opacity < 1;
  const mat = (c: string) => (
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} side={THREE.DoubleSide} transparent={tr} opacity={opacity}
      depthWrite={!tr} emissive={emissive} emissiveIntensity={ei} />
  );
  return (
    <group {...p}>
      <mesh geometry={latheGeo(id, prof, ps, pl, seg)} castShadow={shadow && !tr} receiveShadow>{mat(color)}</mesh>
      {kq > 0.01 && (
        <>
          <mesh geometry={faceGeo(id, prof)} rotation={[0, ps - Math.PI / 2, 0]}>{mat(cut ?? color)}</mesh>
          <mesh geometry={faceGeo(id, prof)} rotation={[0, ps + pl - Math.PI / 2, 0]}>{mat(cut ?? color)}</mesh>
        </>
      )}
    </group>
  );
};

/* ------------------------------ profiles ------------------------------ */
export const BODY: Prof = [
  [0, 0], [0.9, 0], [0.97, 0.03], [1.0, 0.11], [1.0, 0.95], [0.985, 1.02], [0.94, 1.06],
  [0.87, 1.06], [0.925, 1.0], [0.95, 0.95], [0.95, 0.12], [0.93, 0.075], [0.88, 0.055], [0, 0.055],
];
export const LID: Prof = [
  [0, 1.385], [0.24, 1.378], [0.52, 1.335], [0.76, 1.25], [0.9, 1.125], [0.93, 1.05], [0.99, 1.05], [1.005, 1.085],
  [0.96, 1.16], [0.81, 1.29], [0.56, 1.388], [0.26, 1.435], [0, 1.442],
];
const KNOB: Prof = [[0, 1.43], [0.15, 1.425], [0.175, 1.47], [0.16, 1.515], [0.1, 1.54], [0, 1.545]];
export const POT: Prof = [
  [0, 0.42], [0.65, 0.42], [0.705, 0.445], [0.722, 0.5], [0.722, 0.99], [0.775, 0.998], [0.775, 1.025],
  [0.697, 1.025], [0.697, 0.505], [0.684, 0.465], [0.645, 0.446], [0, 0.446],
];
export const POT_IN = 0.694; // inner radius of the pot
export const POT_FLOOR = 0.446;
const PLATE: Prof = [[0.15, 0.33], [0.64, 0.33], [0.665, 0.35], [0.665, 0.42], [0.15, 0.42]];
const SLEEVE: Prof = [[0.1, 0.29], [0.128, 0.29], [0.128, 0.405], [0.1, 0.405]];

/* ------------------------------ labels on the panel ------------------------------ */
const panelTex = () => canvasTex("rc-panel", 512, 512, (g, w, h) => {
  g.fillStyle = "#efe1d2"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#6d5a4d"; g.font = "800 54px Rubik, Inter"; g.textAlign = "center";
  g.fillText("COOK", w * 0.3, h * 0.36); g.fillText("WARM", w * 0.7, h * 0.36);
  g.strokeStyle = "rgba(109,90,77,.35)"; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.5, h * 0.12); g.lineTo(w * 0.5, h * 0.4); g.stroke();
});

/* ------------------------------ springs ------------------------------ */
const springGeo = (len: number, r: number, tube: number, turns: number) => {
  const key = `spring|${len.toFixed(3)}|${r}|${tube}|${turns}`;
  let g = geoCache.get(key);
  if (!g) {
    class Helix extends THREE.Curve<THREE.Vector3> {
      getPoint(u: number, v = new THREE.Vector3()) { const a = u * turns * Math.PI * 2; return v.set(Math.cos(a) * r, u * len, Math.sin(a) * r); }
    }
    g = new THREE.TubeGeometry(new Helix(), Math.round(turns * 24), tube, 8, false);
    geoCache.set(key, g);
  }
  return g;
};
export const Spring: React.FC<P & { len: number; r?: number; tube?: number; turns?: number; color?: string }> = ({ len, r = 0.03, tube = 0.0065, turns = 8, color = "#9aa1a8", ...p }) => (
  <mesh geometry={springGeo(Math.max(0.02, Math.round(len * 400) / 400), r, tube, turns)} {...p}>
    <meshStandardMaterial color={color} roughness={0.35} metalness={0.6} />
  </mesh>
);

/* ------------------------------ thermostat geometry ------------------------------ */
export const LEVER = { pivot: [0.5, 0.12] as [number, number], on: -0.15, off: 0.15 };
const leverY = (x: number, a: number) => LEVER.pivot[1] + (x - LEVER.pivot[0]) * Math.sin(a);
/** world-space positions of the moving parts for a lever angle */
export const thermo = (a: number) => {
  const inner = leverY(0, a);
  const magBottom = inner + 0.065;
  return { inner, magBottom, magTop: magBottom + 0.1, knob: [1.085, leverY(1.085, a), 0] as V3, springTop: leverY(0.2, a) };
};
export const FERRITE: V3 = [0, 0.383, 0];

/* ------------------------------ rice grains ------------------------------ */
const grainGeo = new THREE.CapsuleGeometry(0.016, 0.042, 4, 8);
export const RiceFill: React.FC<{ n?: number; level: number; swell: number; cooked: number; r?: number; floor?: number; yellow?: number; seed?: number; full?: boolean }> = ({
  n = 650, level, swell, cooked, r = POT_IN - 0.03, floor = POT_FLOOR + 0.012, yellow = 0, seed = 1, full = false,
}) => {
  const mesh = useMemo(() => new THREE.InstancedMesh(grainGeo, new THREE.MeshStandardMaterial({ roughness: 0.55 }), n), [n]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const raw = new THREE.Color("#eadcbf"), done = new THREE.Color("#fffcf4"), yel = new THREE.Color("#ecd08a");
  const col = raw.clone().lerp(done, cooked).lerp(yel, yellow);
  (mesh.material as THREE.MeshStandardMaterial).color = col;
  const sc = 1 + swell * 0.38;
  for (let i = 0; i < n; i++) {
    const rr = Math.sqrt(rand(i * 3 + seed)) * r;
    const ph = full ? rand(i * 5 + seed) * Math.PI * 2 : Math.PI / 2 + rand(i * 5 + seed) * Math.PI; // back half only
    const y = floor + rand(i * 7 + seed) * Math.max(0, level - floor);
    v.set(Math.sin(ph) * rr, y, Math.cos(ph) * rr);
    e.set(rand(i + 11) * 6.28, rand(i + 13) * 6.28, rand(i + 17) * 6.28); q.setFromEuler(e);
    s.setScalar(level > floor + 0.01 ? sc : 0);
    m.compose(v, q, s); mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = false;
  return <primitive object={mesh} />;
};

/* ------------------------------ bubbles & steam ------------------------------ */
const bubbleGeo = new THREE.SphereGeometry(1, 12, 10);
export const Bubbles: React.FC<{ t: number; k: number; top: number; n?: number; r?: number; floor?: number }> = ({ t, k, top, n = 46, r = POT_IN - 0.05, floor = POT_FLOOR }) => {
  const mesh = useMemo(() => new THREE.InstancedMesh(bubbleGeo, new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.75, roughness: 0.1 }), n), [n]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const h = Math.max(0, top - floor);
  for (let i = 0; i < n; i++) {
    const u = (rand(i * 9) + t * (0.35 + rand(i) * 0.4)) % 1;
    const rr = Math.sqrt(rand(i * 4 + 1)) * r, ph = Math.PI / 2 + rand(i * 2 + 5) * Math.PI;
    v.set(Math.sin(ph) * rr + Math.sin(t * 5 + i) * 0.01, floor + u * h, Math.min(-0.03, Math.cos(ph) * rr));
    s.setScalar(k * h > 0.02 ? (0.012 + rand(i + 3) * 0.016) * (0.6 + u * 0.8) * k : 0);
    m.compose(v, q, s); mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
export const Steam: React.FC<P & { t: number; k: number; count?: number; len?: number; spread?: number; size?: number }> = ({ t, k, count = 40, len = 1.1, spread = 0.18, size = 0.22, ...p }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  const pa = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < count; i++) {
    const u = (rand(i) + t * 0.45) % 1;
    const sw = Math.sin(u * 5 + i + t) * 0.07 * (0.3 + u);
    pa.setXYZ(i, (rand(i + 3) - 0.5) * spread * (0.4 + u) + sw, u * len, (rand(i + 9) - 0.5) * spread * (0.4 + u));
  }
  pa.needsUpdate = true;
  return (
    <points geometry={geo} {...p}>
      <pointsMaterial map={softSprite()} color="#ffffff" size={size} transparent opacity={0.75 * k} depthWrite={false} sizeAttenuation />
    </points>
  );
};

/* ------------------------------ water ------------------------------ */
export const Water: React.FC<{ level: number; k?: number }> = ({ level, k = 1 }) => {
  const lv = Math.round(level * 200) / 200;
  if (lv <= POT_FLOOR + 0.004) return null;
  const prof: Prof = [[0, POT_FLOOR], [POT_IN - 0.002, POT_FLOOR], [POT_IN - 0.002, lv], [0, lv]];
  return <CutSolid id={`water${lv}`} prof={prof} k={k} color="#79c3f2" cut="#8fcdf5" opacity={0.5} rough={0.15} shadow={false} />;
};

/* ------------------------------------------------------------------ */
/* Classic rice cooker                                                 */
/* ------------------------------------------------------------------ */
export type CookerState = {
  cut: number; // 0 full -> 1 cut-away
  turn?: number; // 0 = panel on +x (side), 1 = panel facing the camera (+z)
  lever: number; // lever angle (LEVER.on .. LEVER.off)
  heat: number; // heater glow 0..1
  ferriteHeat?: number; // 0..1 (glows when hot)
  cook?: number; warm?: number; // lamps
  water?: number; // water level (y); <= POT_FLOOR = none
  rice?: number; swell?: number; cooked?: number;
  bubbles?: number; steam?: number; t: number;
  lidOpen?: number; showGuts?: number; magnetGlow?: number; ricePot?: boolean;
};
export const RiceCooker: React.FC<P & CookerState> = ({
  cut, turn = 0, lever, heat, ferriteHeat = 0, cook = 0, warm = 0, water = 0, rice = 0, swell = 0, cooked = 0, bubbles = 0, steam = 0, t,
  lidOpen = 0, showGuts = 1, magnetGlow = 0, ricePot = true, ...p
}) => {
  const th = thermo(lever);
  const hot = new THREE.Color("#9aa0a7").lerp(new THREE.Color("#ff5a1f"), ferriteHeat);
  const rot = -Math.PI / 2 * turn;
  const kBody = cut;
  return (
    <group {...p}>
      {/* shell, rim, lid */}
      <CutSolid id="body" prof={BODY} k={kBody} color="#f8efe5" cut="#f0cdb0" rough={0.5} />
      <CutSolid id="body-band" prof={[[0.996, 0.9], [1.012, 0.9], [1.012, 0.97], [0.99, 0.97]]} k={kBody} color={C.orange} cut="#e2500c" rough={0.45} />
      <group position={[0, 1.06, -0.98]} rotation={[-lidOpen * 1.0, 0, 0]}>
        <group position={[0, -1.06, 0.98]}>
          <CutSolid id="lid" prof={LID} k={kBody} color="#fbf5ee" cut="#f0cdb0" rough={0.45} />
          <CutSolid id="knob" prof={KNOB} k={kBody} color={C.orange} cut="#e2500c" rough={0.45} />
          {/* steam vent (back-left, so it stays visible in the cut-away) */}
          <mesh position={[-0.42, 1.37, -0.32]} rotation={[0.28, 0, 0.32]}><cylinderGeometry args={[0.07, 0.08, 0.06, 24]} /><meshStandardMaterial color="#e9ddd0" roughness={0.5} /></mesh>
          <mesh position={[-0.42, 1.405, -0.32]} rotation={[0.28, 0, 0.32]}><cylinderGeometry args={[0.035, 0.035, 0.02, 20]} /><meshStandardMaterial color="#6d5a4d" /></mesh>
          <Steam position={[-0.44, 1.43, -0.33]} t={t} k={steam} />
        </group>
      </group>
      {/* hinge block at the back */}
      <RBox size={[0.34, 0.1, 0.12]} r={0.03} color="#efe2d4" position={[0, 1.05, -0.99]} />
      {/* feet */}
      {[45, 135, 225, 315].map((d, i) => (
        <mesh key={i} position={[Math.sin((d * Math.PI) / 180) * 0.72, -0.03, Math.cos((d * Math.PI) / 180) * 0.72]}><cylinderGeometry args={[0.08, 0.09, 0.06, 20]} /><meshStandardMaterial color="#6d5a4d" roughness={0.7} /></mesh>
      ))}
      {/* side-specific parts turn with the cooker */}
      <group rotation={[0, rot, 0]}>
        {/* control panel on +x */}
        <RBox size={[0.09, 0.5, 0.46]} r={0.04} color="#efe1d2" position={[1.03, 0.29, 0]} />
        <mesh position={[1.077, 0.38, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.4, 0.4]} /><meshStandardMaterial map={panelTex()} roughness={0.6} /></mesh>
        {[[0.1, "#ff3b24", cook], [-0.1, "#ffc21f", warm]].map(([z, c, v], i) => (
          <mesh key={i} position={[1.075, 0.43, z as number]}><sphereGeometry args={[0.028, 20, 16]} />
            <meshStandardMaterial color={(v as number) > 0.5 ? (c as string) : "#bba99a"} emissive={c as string} emissiveIntensity={(v as number) * 1.6} /></mesh>
        ))}
        {/* carry handles (hidden in the cut-away so nothing floats in front of the section) */}
        {[1, -1].map((s) => (
          <group key={s} position={[0, 0.98, s * 0.985]} scale={1 - cut}>
            <RBox size={[0.42, 0.06, 0.12]} r={0.03} color="#efe1d2" position={[0, 0, s * 0.04]} />
          </group>
        ))}
        {/* lever: seesaw through the base; orange knob sticks out of the panel */}
        <group position={[LEVER.pivot[0], LEVER.pivot[1], 0]} rotation={[0, 0, lever]} scale={showGuts}>
          <mesh position={[0.03, 0, 0]}><boxGeometry args={[1.1, 0.03, 0.06]} /><meshStandardMaterial color="#b9bcc0" roughness={0.4} metalness={0.5} /></mesh>
          <RBox size={[0.13, 0.07, 0.16]} r={0.025} color={C.orange} position={[0.585, 0, 0]} />
        </group>
      </group>
      {/* ---------------- inside ---------------- */}
      <group scale={showGuts}>
        <CutSolid id="plate" prof={PLATE} k={1} color="#c4bdb5" cut="#d3cbc2" rough={0.4} metal={0.3} emissive={C.orange} ei={heat * 0.55} />
        {/* heating element cross-sections (glow with heat) */}
        {[-0.48, -0.3, 0.3, 0.48].map((x, i) => (
          <mesh key={i} position={[x, 0.362, 0.002]}><circleGeometry args={[0.026, 24]} />
            <meshStandardMaterial color={new THREE.Color("#7b6f66").lerp(new THREE.Color("#ff5a1f"), heat)} emissive="#ff4a10" emissiveIntensity={heat * 1.4} side={THREE.DoubleSide} /></mesh>
        ))}
        {/* thermostat: sleeve, contact cap, ferrite ("keping logam khusus"), magnet, rod, spring, fulcrum */}
        <CutSolid id="sleeve" prof={SLEEVE} k={1} color="#d8d1c9" cut="#e7ddd2" rough={0.4} metal={0.2} seg={48} />
        <mesh position={[0, 0.4125, 0]}><cylinderGeometry args={[0.12, 0.12, 0.015, 36]} /><meshStandardMaterial color="#c9c3bb" roughness={0.35} metalness={0.5} /></mesh>
        <mesh position={FERRITE}><cylinderGeometry args={[0.095, 0.095, 0.045, 36]} />
          <meshStandardMaterial color={hot} roughness={0.5} emissive="#ff3a10" emissiveIntensity={ferriteHeat * 0.9} /></mesh>
        <group position={[0, th.magBottom, 0]}>
          <mesh position={[0, 0.075, 0]}><cylinderGeometry args={[0.085, 0.085, 0.05, 36]} /><meshStandardMaterial color="#e8402a" roughness={0.45} /></mesh>
          <mesh position={[0, 0.025, 0]}><cylinderGeometry args={[0.085, 0.085, 0.05, 36]} /><meshStandardMaterial color="#3d6fb5" roughness={0.45} /></mesh>
          {magnetGlow > 0 && (
            <sprite position={[0, 0.06, 0.05]} scale={[0.34 * magnetGlow, 0.34 * magnetGlow, 1]}>
              <spriteMaterial map={softSprite()} color={C.yellow} transparent opacity={0.5 * magnetGlow} depthWrite={false} />
            </sprite>
          )}
        </group>
        <mesh position={[0, (th.inner + th.magBottom) / 2, 0]}><cylinderGeometry args={[0.018, 0.018, Math.max(0.01, th.magBottom - th.inner), 16]} /><meshStandardMaterial color="#9aa1a8" metalness={0.6} roughness={0.35} /></mesh>
        <Spring position={[0.2, 0.055, 0]} len={th.springTop - 0.055} color="#7f8790" />
        <RBox size={[0.07, 0.07, 0.1]} r={0.015} color="#b9b2aa" position={[LEVER.pivot[0], 0.088, 0]} />
        <mesh position={[LEVER.pivot[0], LEVER.pivot[1], 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.12, 16]} /><meshStandardMaterial color="#6d5a4d" /></mesh>
        {/* inner pot, water, rice */}
        {ricePot && (
          <>
            <CutSolid id="pot" prof={POT} k={1} color="#d9dce0" cut="#eceef1" rough={0.35} metal={0.25} />
            <Water level={water} />
            <RiceFill level={rice} swell={swell} cooked={cooked} />
            <Bubbles t={t} k={bubbles} top={Math.max(water, POT_FLOOR)} />
          </>
        )}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Digital rice cooker (front view) with LCD                           */
/* ------------------------------------------------------------------ */
const DIG_BODY: Prof = [[0, 0], [0.86, 0], [0.97, 0.06], [1.02, 0.25], [1.03, 0.6], [1.0, 0.9], [0.9, 1.04], [0, 1.04]];
const DIG_LID: Prof = [[0, 1.02], [0.9, 1.02], [0.97, 1.08], [0.9, 1.22], [0.6, 1.3], [0, 1.32]];
const lcdTex = (txt: string) => canvasTex("lcd-" + txt, 512, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a2522"); gr.addColorStop(1, "#1d1917");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#ffb54a"; g.font = "900 120px Rubik, Inter"; g.textAlign = "center"; g.fillText(txt, w * 0.42, h * 0.66);
  g.font = "800 40px Rubik, Inter"; g.fillStyle = "#ffc21f"; g.fillText("WARM", w * 0.84, h * 0.4);
  g.fillStyle = "rgba(255,181,74,.35)"; g.fillText("COOK", w * 0.84, h * 0.75);
});
export const DigitalCooker: React.FC<P & { t: number; lcd?: string }> = ({ t, lcd = "65°", ...p }) => (
  <group {...p}>
    <CutSolid id="dig-body" prof={DIG_BODY} k={0} color="#f6f1ec" rough={0.4} />
    <CutSolid id="dig-band" prof={[[1.024, 0.55], [1.04, 0.55], [1.034, 0.68], [1.02, 0.68]]} k={0} color="#9aa0a7" rough={0.3} metal={0.5} />
    <CutSolid id="dig-lid" prof={DIG_LID} k={0} color="#4a413c" rough={0.35} metal={0.2} />
    <mesh position={[0, 1.31, 0.35]} rotation={[-0.25, 0, 0]}><boxGeometry args={[0.5, 0.05, 0.16]} /><meshStandardMaterial color={C.orange} roughness={0.4} /></mesh>
    {/* front control face: LCD + buttons */}
    <group position={[0, 0.36, 1.0]} rotation={[-0.06, 0, 0]}>
      <RBox size={[0.86, 0.46, 0.08]} r={0.06} color="#efe6dd" />
      <mesh position={[0, 0.06, 0.045]}><planeGeometry args={[0.6, 0.24]} /><meshStandardMaterial map={lcdTex(lcd)} emissive="#ffb54a" emissiveMap={lcdTex(lcd)} emissiveIntensity={0.35} /></mesh>
      {[-0.27, -0.09, 0.09, 0.27].map((x, i) => (
        <RBox key={i} size={[0.13, 0.06, 0.04]} r={0.02} color={i === 3 ? C.orange : "#d9cdc1"} position={[x, -0.15, 0.05]} />
      ))}
      <mesh position={[0.35, 0.15, 0.046]}><circleGeometry args={[0.018, 16]} /><meshStandardMaterial color="#ffc21f" emissive="#ffc21f" emissiveIntensity={0.8 + 0.4 * Math.sin(t * 4)} /></mesh>
    </group>
    {[45, 135, 225, 315].map((d, i) => (
      <mesh key={i} position={[Math.sin((d * Math.PI) / 180) * 0.7, -0.03, Math.cos((d * Math.PI) / 180) * 0.7]}><cylinderGeometry args={[0.08, 0.09, 0.06, 20]} /><meshStandardMaterial color="#6d5a4d" /></mesh>
    ))}
  </group>
);

/* ------------------------------------------------------------------ */
/* Tip props                                                           */
/* ------------------------------------------------------------------ */
/** inner pot alone, cut-away, with water marks on the back wall */
export const PotAlone: React.FC<P & { water: number; rice: number }> = ({ water, rice, ...p }) => (
  <group {...p}>
    <CutSolid id="pot" prof={POT} k={1} color="#d9dce0" cut="#eceef1" rough={0.35} metal={0.25} />
    {[0.62, 0.72, 0.82].map((y, i) => (
      <mesh key={i} position={[0, y, -POT_IN + 0.004]}><boxGeometry args={[0.2, 0.012, 0.006]} /><meshStandardMaterial color="#6d5a4d" /></mesh>
    ))}
    <Water level={water} />
    <RiceFill level={rice} swell={0} cooked={0} seed={7} n={420} />
  </group>
);
/** measuring cup (gelas takar) */
const CUP: Prof = [[0, 0], [0.26, 0], [0.3, 0.42], [0.285, 0.42], [0.248, 0.02], [0, 0.02]];
export const MeasuringCup: React.FC<P> = (p) => (
  <group {...p}>
    <CutSolid id="cup" prof={CUP} k={0} color="#f2f5f8" opacity={0.55} rough={0.15} shadow={false} />
    <CutSolid id="cup-water" prof={[[0, 0.025], [0.25, 0.025], [0.275, 0.3], [0, 0.3]]} k={0} color="#79c3f2" opacity={0.55} rough={0.15} shadow={false} />
    {[0.12, 0.22, 0.32].map((y, i) => <mesh key={i} position={[0.06, y, 0.275 + (y / 0.42) * 0.03]}><boxGeometry args={[0.12, 0.008, 0.004]} /><meshStandardMaterial color="#6d5a4d" /></mesh>)}
    <mesh position={[0.36, 0.3, 0]} rotation={[0, 0, 0.2]}><torusGeometry args={[0.08, 0.02, 10, 24, Math.PI]} /><meshStandardMaterial color="#f2f5f8" transparent opacity={0.7} /></mesh>
  </group>
);
/** heater plate seen from above with an uneven glow (left hot, right cold) */
export const HotPlate: React.FC<P & { heat: number; uneven: number }> = ({ heat, uneven, ...p }) => (
  <group {...p}>
    <CutSolid id="plate-full" prof={PLATE} k={0} color="#c4bdb5" rough={0.4} metal={0.3} />
    <mesh position={[0, 0.4225, 0]}><cylinderGeometry args={[0.12, 0.12, 0.015, 36]} /><meshStandardMaterial color="#c9c3bb" metalness={0.5} roughness={0.35} /></mesh>
    {[[Math.PI / 2, 1], [-Math.PI / 2, 1 - uneven]].map(([ph, g], i) => (
      <mesh key={i} position={[0, 0.423, 0]} rotation={[-Math.PI / 2, 0, ph as number]}>
        <ringGeometry args={[0.16, 0.64, 64, 1, 0, Math.PI]} />
        <meshBasicMaterial color={C.orange} transparent opacity={0.55 * heat * (g as number)} depthWrite={false} />
      </mesh>
    ))}
  </group>
);
/** a single rice grain */
export const Grain: React.FC<P & { color?: string }> = ({ color = "#fffcf4", ...p }) => (
  <mesh geometry={grainGeo} {...p} castShadow><meshStandardMaterial color={color} roughness={0.5} /></mesh>
);
/** rice bowl with a mound of grains */
const BOWL: Prof = [[0, 0], [0.32, 0], [0.36, 0.04], [0.62, 0.36], [0.6, 0.38], [0.34, 0.08], [0, 0.07]];
export const RiceBowl: React.FC<P & { yellow: number }> = ({ yellow, ...p }) => (
  <group {...p}>
    <CutSolid id="bowl" prof={BOWL} k={0} color="#f8efe5" rough={0.4} />
    <CutSolid id="bowl-band" prof={[[0.6, 0.3], [0.625, 0.3], [0.632, 0.34], [0.607, 0.34]]} k={0} color={C.orange} />
    <group position={[0, 0.0, 0]}>
      <CutSolid id="mound" prof={[[0, 0.08], [0.56, 0.36], [0.4, 0.5], [0.2, 0.56], [0, 0.58]]} k={0}
        color={new THREE.Color("#efe6d6").lerp(new THREE.Color("#e9c676"), yellow).getStyle()} rough={0.7} />
      <MoundGrains yellow={yellow} />
    </group>
  </group>
);
const MoundGrains: React.FC<{ yellow: number }> = ({ yellow }) => {
  const mesh = useMemo(() => new THREE.InstancedMesh(grainGeo, new THREE.MeshStandardMaterial({ roughness: 0.55 }), 520), []);
  (mesh.material as THREE.MeshStandardMaterial).color = new THREE.Color("#fffcf4").lerp(new THREE.Color("#e6c070"), yellow);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(1.3, 1.3, 1.3);
  for (let i = 0; i < 520; i++) {
    const rr = Math.sqrt(rand(i * 3 + 2)) * 0.5, ph = rand(i * 5 + 3) * Math.PI * 2;
    const P = [[0, 0.58], [0.2, 0.56], [0.4, 0.5], [0.56, 0.36]];
    let y = 0.36;
    for (let j = 0; j < 3; j++) if (rr <= P[j + 1][0]) { y = P[j][1] + ((rr - P[j][0]) / (P[j + 1][0] - P[j][0])) * (P[j + 1][1] - P[j][1]); break; }
    y += 0.012 + rand(i * 7 + 1) * 0.02;
    v.set(Math.sin(ph) * rr, y, Math.cos(ph) * rr);
    e.set(rand(i + 1) * 6, rand(i + 2) * 6, rand(i + 3) * 6); q.setFromEuler(e);
    m.compose(v, q, s); mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
/** wall clock with moving hands */
export const Clock: React.FC<P & { hours: number }> = ({ hours, ...p }) => (
  <group {...p}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.5, 0.08, 64]} /><meshStandardMaterial color={C.orange} roughness={0.45} /></mesh>
    <mesh position={[0, 0, 0.041]}><circleGeometry args={[0.43, 64]} /><meshStandardMaterial color="#fffaf4" roughness={0.6} /></mesh>
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <mesh key={i} position={[Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0.045]} rotation={[0, 0, -a]}><boxGeometry args={[0.022, i % 3 ? 0.04 : 0.07, 0.01]} /><meshStandardMaterial color="#3b3431" /></mesh>;
    })}
    <group position={[0, 0, 0.055]} rotation={[0, 0, -(hours / 12) * Math.PI * 2]}><mesh position={[0, 0.1, 0]}><boxGeometry args={[0.04, 0.22, 0.012]} /><meshStandardMaterial color="#3b3431" /></mesh></group>
    <group position={[0, 0, 0.065]} rotation={[0, 0, -hours * Math.PI * 2]}><mesh position={[0, 0.15, 0]}><boxGeometry args={[0.025, 0.32, 0.012]} /><meshStandardMaterial color={C.orangeD} /></mesh></group>
    <mesh position={[0, 0, 0.075]}><cylinderGeometry args={[0.03, 0.03, 0.02, 16]} /><meshStandardMaterial color="#3b3431" /></mesh>
  </group>
);
