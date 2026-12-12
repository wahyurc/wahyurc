// Token-listrik props: prepaid kWh meter (big, readable keypad + LCD), its circuit board with the STS chip,
// a locked envelope (the encrypted token), padlock, keys, phone, globe. All procedural, same clay look as the MCB video.
import React, { useMemo } from "react";
import * as THREE from "three";
import { C } from "../lib";
import { RBox } from "./parts";
import { Glow, MiniMCB, labelTex } from "./mcb";

export type V3 = [number, number, number];
type P = { position?: V3; rotation?: V3; scale?: number | V3 };

const Mat: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number; o?: number }> = ({ c, r = 0.55, m = 0, e, ei = 0, o = 1 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000"} emissiveIntensity={ei} transparent={o < 1} opacity={o} depthWrite={o >= 1} />
);
const FONT = "Rubik, Arial, Helvetica, sans-serif";

/* ---------------------------------------------------------------- canvas textures */
const lcdTex = (lines: [string, string], mode: "ok" | "low" | "bad" | "off") =>
  labelTex(`lcd2-${mode}-${lines[0]}-${lines[1]}`, 640, 280, (g) => {
    const bg = mode === "bad" ? "#f3c2bd" : mode === "low" ? "#f6dcae" : mode === "off" ? "#9fb3ab" : "#c4ead9";
    g.fillStyle = bg; g.fillRect(0, 0, 640, 280);
    // subtle LCD segment ghosting
    g.fillStyle = "rgba(31,41,55,.06)"; g.font = `900 150px ${FONT}`; g.textAlign = "right"; g.fillText("88888", 612, 236);
    g.fillStyle = mode === "bad" ? "#7f1d1d" : "#1f2937";
    g.textAlign = "left"; g.font = `800 54px ${FONT}`; g.fillText(lines[0], 26, 70);
    g.textAlign = "right"; g.font = `900 ${lines[1].length > 7 ? 112 : 150}px ${FONT}`; g.fillText(lines[1], 612, 236);
  });
const keyTex = (txt: string, dark: boolean) =>
  labelTex(`key-${txt}-${dark}`, 160, 96, (g) => {
    g.clearRect(0, 0, 160, 96);
    g.fillStyle = dark ? "#ffffff" : "#1f2937"; g.font = `900 ${txt.length > 1 ? 44 : 64}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(txt, 80, 52);
  });
const textTex = (key: string, w: number, h: number, txt: string, size: number, color = "#1f2937", bg?: string, weight = 900) =>
  labelTex(key, w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
    g.fillStyle = color; g.font = `${weight} ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 2);
  });

/* ================================================================ PREPAID METER
   origin = body centre, 1.0 wide × 1.45 tall × 0.28 deep, front face at z = +0.14 */
export const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "↵"];
export const keyPos = (i: number): V3 => [-0.27 + (i % 3) * 0.27, 0.1 - Math.floor(i / 3) * 0.135, 0.15];
export const METER_LCD: V3 = [0, 0.43, 0.15];
export const PrepaidMeter: React.FC<P & {
  t?: number; lcd?: [string, string]; mode?: "ok" | "low" | "bad" | "off"; press?: number; pressK?: number;
  ledRed?: number; ledGreen?: number; tag?: string; tagColor?: string; mcbOn?: number;
}> = ({ t = 0, lcd = ["kWh", "12.40"], mode = "ok", press = -1, pressK = 0, ledRed = 0, ledGreen = 1, tag, tagColor = C.ink, mcbOn = 1, ...p }) => (
  <group {...p}>
    <RBox size={[1.0, 1.45, 0.28]} r={0.08} color="#eceff3" rough={0.5} />
    {/* top band */}
    <RBox size={[1.0, 0.1, 0.285]} r={0.04} color="#d5dbe2" position={[0, 0.66, 0]} rough={0.5} />
    {/* LCD */}
    <RBox size={[0.86, 0.36, 0.04]} r={0.03} color="#2f3743" position={[0, 0.43, 0.13]} />
    <mesh position={METER_LCD}><planeGeometry args={[0.78, 0.29]} /><meshBasicMaterial map={lcdTex(lcd, mode)} toneMapped={false} /></mesh>
    {/* LEDs */}
    <mesh position={[0.36, 0.64, 0.145]}><circleGeometry args={[0.022, 16]} /><meshBasicMaterial color={ledRed > 0.5 ? "#ff4d4d" : "#7a3b3b"} toneMapped={false} /></mesh>
    <mesh position={[0.28, 0.64, 0.145]}><circleGeometry args={[0.022, 16]} /><meshBasicMaterial color={ledGreen > 0.5 ? "#3ddc97" : "#2f5a48"} toneMapped={false} /></mesh>
    {ledRed > 0.5 && <Glow position={[0.36, 0.64, 0.16]} color="#ff4d4d" o={0.7} s={0.16} />}
    <mesh position={[-0.22, 0.64, 0.145]}><planeGeometry args={[0.44, 0.07]} /><meshBasicMaterial transparent map={textTex("mlabel", 440, 70, "kWh meter prabayar", 40, "#475569", undefined, 800)} /></mesh>
    {/* keypad */}
    {KEYS.map((k, i) => {
      const down = press === i ? pressK : 0;
      const kp = keyPos(i);
      const dark = i === 9 || i === 11;
      const col = i === 11 ? C.teal : i === 9 ? C.red : "#fbfbfc";
      return (
        <group key={i} position={[kp[0], kp[1], 0.135 - down * 0.02]}>
          <RBox size={[0.23, 0.11, 0.04]} r={0.02} color={down > 0.5 ? "#ffe08a" : col} rough={0.45} />
          <mesh position={[0, 0, 0.021]}><planeGeometry args={[0.16, 0.096]} /><meshBasicMaterial transparent map={keyTex(k, dark)} /></mesh>
        </group>
      );
    })}
    {/* limiter MCB window */}
    <RBox size={[0.5, 0.24, 0.04]} r={0.03} color="#2f3743" position={[0, -0.56, 0.12]} />
    <group position={[0, -0.56, 0.14]} scale={0.95}><MiniMCB on={mcbOn} t={t} /></group>
    {/* meter number plate */}
    {tag && (
      <group position={[0, -0.36 - 0.0, 0.145]}>
        <mesh><planeGeometry args={[0.7, 0.075]} /><meshBasicMaterial transparent map={textTex("tag-" + tag + tagColor, 700, 75, tag, 46, tagColor, undefined, 900)} /></mesh>
      </group>
    )}
  </group>
);

/* ================================================================ CIRCUIT BOARD + STS CHIP
   origin at board centre, 0.9 × 0.62, faces +z */
export const Board: React.FC<P & { t?: number; glow?: number; keyO?: number; keyColor?: string }> = ({ t = 0, glow = 0, keyO = 0, keyColor = C.teal, ...p }) => {
  const traces = useMemo(() => {
    const out: { x: number; y: number; w: number; h: number }[] = [];
    for (let i = 0; i < 9; i++) out.push({ x: -0.36 + i * 0.09, y: 0.2, w: 0.012, h: 0.12 });
    for (let i = 0; i < 9; i++) out.push({ x: -0.36 + i * 0.09, y: -0.2, w: 0.012, h: 0.12 });
    out.push({ x: 0, y: 0.26, w: 0.74, h: 0.012 }, { x: 0, y: -0.26, w: 0.74, h: 0.012 }, { x: -0.38, y: 0, w: 0.012, h: 0.5 }, { x: 0.38, y: 0, w: 0.012, h: 0.5 });
    return out;
  }, []);
  return (
    <group {...p}>
      <RBox size={[0.9, 0.62, 0.035]} r={0.03} color="#1f7a5c" rough={0.6} />
      {traces.map((q, i) => <mesh key={i} position={[q.x, q.y, 0.019]}><planeGeometry args={[q.w, q.h]} /><meshStandardMaterial color="#d9b25a" metalness={0.6} roughness={0.35} /></mesh>)}
      {/* small parts */}
      {[[-0.3, 0.12], [-0.3, -0.1], [0.3, 0.12]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.035, 0.035, 0.07, 20]} /><Mat c={i === 1 ? "#2f6fd6" : "#1f2937"} r={0.4} /></mesh>
      ))}
      <RBox size={[0.1, 0.05, 0.03]} r={0.01} color="#c9a227" position={[0.3, -0.1, 0.035]} />
      {/* the chip */}
      <group position={[0, 0, 0.035]}>
        {Array.from({ length: 7 }, (_, i) => [-1, 1].map((s) => (
          <mesh key={i + "" + s} position={[-0.105 + i * 0.035, s * 0.135, 0]}><boxGeometry args={[0.014, 0.04, 0.008]} /><meshStandardMaterial color="#c9ced6" metalness={0.8} roughness={0.25} /></mesh>
        )))}
        {Array.from({ length: 7 }, (_, i) => [-1, 1].map((s) => (
          <mesh key={"v" + i + s} position={[s * 0.135, -0.105 + i * 0.035, 0]}><boxGeometry args={[0.04, 0.014, 0.008]} /><meshStandardMaterial color="#c9ced6" metalness={0.8} roughness={0.25} /></mesh>
        )))}
        <RBox size={[0.25, 0.25, 0.04]} r={0.015} color="#232a33" rough={0.35} position={[0, 0, 0.012]} />
        <mesh position={[0, 0.07, 0.034]}><planeGeometry args={[0.2, 0.06]} /><meshBasicMaterial transparent map={textTex("chipl", 200, 60, "STS", 50, "#cbd5e1")} /></mesh>
        {keyO > 0.01 && <Key3D position={[0, -0.03, 0.045]} scale={0.42 * keyO} color={keyColor} rotation={[0, 0, 0]} />}
      </group>
      {glow > 0.01 && <Glow position={[0, 0, 0.12]} color={keyColor} o={glow * (0.75 + 0.25 * Math.sin(t * 7))} s={0.9} />}
    </group>
  );
};

/* ================================================================ KEY  (origin at bow centre, shaft along +x) */
const TEETH: Record<string, number[]> = { a: [0.05, 0.03, 0.06, 0.02, 0.05], b: [0.02, 0.06, 0.03, 0.06, 0.02] };
export const Key3D: React.FC<P & { color?: string; cut?: "a" | "b" }> = ({ color = C.yellow, cut = "a", ...p }) => (
  <group {...p}>
    <mesh castShadow><torusGeometry args={[0.07, 0.024, 14, 36]} /><Mat c={color} r={0.3} m={0.45} /></mesh>
    <mesh position={[0.21, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.018, 0.018, 0.28, 14]} /><Mat c={color} r={0.3} m={0.45} /></mesh>
    {TEETH[cut].map((h, i) => (
      <mesh key={i} position={[0.17 + i * 0.045, -0.018 - h / 2, 0]} castShadow><boxGeometry args={[0.03, h, 0.024]} /><Mat c={color} r={0.3} m={0.45} /></mesh>
    ))}
  </group>
);

/* ================================================================ PADLOCK  (origin at body centre) */
export const Padlock: React.FC<P & { open?: number; color?: string; bad?: number }> = ({ open = 0, color = C.yellow, bad = 0, ...p }) => (
  <group {...p}>
    <group position={[0.045 * open, 0.11 + 0.07 * open, 0]} rotation={[0, open * 0.9, 0]}>
      <group position={[-0.045 * open, 0, 0]}>
        <mesh castShadow><torusGeometry args={[0.075, 0.02, 12, 30, Math.PI]} /><Mat c="#c9ced6" r={0.25} m={0.8} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.075, -0.035, 0]} castShadow><cylinderGeometry args={[0.02, 0.02, 0.07, 12]} /><Mat c="#c9ced6" r={0.25} m={0.8} /></mesh>)}
      </group>
    </group>
    <RBox size={[0.24, 0.2, 0.09]} r={0.035} color={bad > 0.5 ? C.red : color} rough={0.35} />
    <mesh position={[0, 0.01, 0.047]}><circleGeometry args={[0.022, 20]} /><meshBasicMaterial color="#1f2937" /></mesh>
    <mesh position={[0, -0.03, 0.047]}><planeGeometry args={[0.016, 0.05]} /><meshBasicMaterial color="#1f2937" /></mesh>
  </group>
);

/* ================================================================ ENVELOPE (the encrypted token)
   origin = envelope centre, 1.0 × 0.64, front +z. flap: 0 closed … 1 open */
export const Envelope: React.FC<P & { flap?: number; lockOpen?: number; lockO?: number; bad?: number; scramble?: number; t?: number }> = ({ flap = 0, lockOpen = 0, lockO = 1, bad = 0, scramble = 0, t = 0, ...p }) => {
  const tri = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, -0.36); s.lineTo(-0.5, 0);
    return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
  }, []);
  const back = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-0.5, -0.32); s.lineTo(0.5, -0.32); s.lineTo(0, 0.04); s.lineTo(-0.5, -0.32);
    return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
  }, []);
  const paper = bad > 0.5 ? "#f6d5d1" : "#f8e9c6";
  const jitter = scramble > 0 ? Math.sin(t * 60) * 0.012 * scramble : 0;
  return (
    <group {...p} position={[(p.position?.[0] ?? 0) + jitter, p.position?.[1] ?? 0, p.position?.[2] ?? 0]}>
      <RBox size={[1.0, 0.64, 0.05]} r={0.04} color={paper} rough={0.85} shadow={false} />
      <mesh geometry={back} position={[0, 0, 0.026]}><Mat c={bad > 0.5 ? "#efc3bd" : "#f6e7c8"} r={0.9} /></mesh>
      {/* flap hinged at the top edge */}
      <group position={[0, 0.32, 0.03]} rotation={[-flap * Math.PI * 0.9, 0, 0]}>
        <mesh geometry={tri}><Mat c={bad > 0.5 ? "#f3cbc6" : "#fbeccd"} r={0.85} /></mesh>
      </group>
      {lockO > 0.01 && <Padlock position={[0, -0.02, 0.1]} open={lockOpen} scale={lockO} bad={bad} />}
    </group>
  );
};

/* ================================================================ PHONE  (screen shows the token) */
export const Phone: React.FC<P & { lines: string[]; title?: string }> = ({ lines, title = "Token listrik", ...p }) => {
  const scr = labelTex("ph-" + title + lines.join("|"), 420, 820, (g) => {
    g.fillStyle = "#f8fafc"; g.fillRect(0, 0, 420, 820);
    g.fillStyle = C.teal; g.fillRect(0, 0, 420, 120);
    g.fillStyle = "#fff"; g.font = `800 40px ${FONT}`; g.textAlign = "center"; g.fillText(title, 210, 78);
    g.fillStyle = "#64748b"; g.font = `700 30px ${FONT}`; g.fillText("TOKEN 20 ANGKA", 210, 200);
    g.fillStyle = "#1f2937"; g.font = `900 52px ${FONT}`;
    lines.forEach((l, i) => g.fillText(l, 210, 290 + i * 78));
    g.fillStyle = "#e2e8f0"; g.fillRect(40, 640, 340, 4);
    g.fillStyle = "#64748b"; g.font = `700 28px ${FONT}`; g.fillText("Berhasil dibeli ✓", 210, 710);
  });
  return (
    <group {...p}>
      <RBox size={[0.56, 1.06, 0.06]} r={0.07} color="#1f2937" rough={0.35} />
      <mesh position={[0, 0, 0.032]}><planeGeometry args={[0.5, 0.97]} /><meshBasicMaterial map={scr} toneMapped={false} /></mesh>
    </group>
  );
};

/* ================================================================ GLOBE with prepaid meters popping up */
const fib = (n: number) => Array.from({ length: n }, (_, i) => {
  const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
  return [Math.cos(th) * r, y, Math.sin(th) * r] as V3;
});
const PINS = fib(46).filter((v) => v[2] > -0.15 && Math.abs(v[1]) < 0.85);
export const Globe: React.FC<P & { t: number; k: number; spin?: number }> = ({ t, k, spin = 0, ...p }) => (
  <group {...p}>
    <group rotation={[0.25, spin, 0]}>
      <mesh castShadow><sphereGeometry args={[1, 48, 32]} /><Mat c="#8fd0e8" r={0.6} /></mesh>
      {[-0.6, -0.3, 0, 0.3, 0.6].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[Math.sqrt(1 - y * y) * 1.003, 0.006, 6, 64]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5} /></mesh>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={"m" + i} rotation={[0, (i * Math.PI) / 4, 0]}><torusGeometry args={[1.003, 0.006, 6, 64]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5} /></mesh>
      ))}
      {/* blobby continents */}
      {[[0.5, 0.45, 0.74, 0.34], [-0.45, 0.2, 0.87, 0.3], [0.2, -0.35, 0.92, 0.28], [-0.75, -0.3, 0.6, 0.26], [0.85, -0.05, 0.52, 0.24]].map(([x, y, z, s], i) => (
        <mesh key={"c" + i} position={[x * 0.985, y * 0.985, z * 0.985]} scale={[s, s * 0.7, 0.05]} onUpdate={(m) => m.lookAt(x * 2, y * 2, z * 2)}>
          <sphereGeometry args={[1, 20, 12]} /><Mat c="#a7d99b" r={0.7} />
        </mesh>
      ))}
      {PINS.map((v, i) => {
        const a = Math.max(0, Math.min(1, k * PINS.length * 1.2 - i));
        if (a <= 0) return null;
        const s = 0.07 * (a < 1 ? 0.6 + 0.6 * a : 1);
        return (
          <group key={i} position={[v[0] * 1.03, v[1] * 1.03, v[2] * 1.03]} onUpdate={(g) => g.lookAt(v[0] * 3, v[1] * 3, v[2] * 3)}>
            <RBox size={[s, s * 1.35, s * 0.5]} r={s * 0.15} color="#f1f5f9" position={[0, 0, s * 0.25]} />
            <mesh position={[0, s * 0.3, s * 0.51]}><planeGeometry args={[s * 0.75, s * 0.32]} /><meshBasicMaterial color="#9fe0c4" toneMapped={false} /></mesh>
          </group>
        );
      })}
    </group>
    <Glow position={[0, 0, -0.3]} color="#bfe9ff" o={0.35} s={3.2} />
  </group>
);

/* ================================================================ STUDIO (wall + floor) */
export const Studio: React.FC<{ wall?: string; floor?: string }> = ({ wall = "#e6eaf0", floor = "#dde2e9" }) => (
  <>
    <mesh position={[0, 4, -0.6]} receiveShadow><planeGeometry args={[60, 14]} /><Mat c={wall} r={0.95} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[60, 40]} /><Mat c={floor} r={0.95} /></mesh>
    <mesh position={[0, 0.06, -0.58]}><boxGeometry args={[60, 0.12, 0.03]} /><Mat c="#ffffff" r={0.6} /></mesh>
  </>
);

/* dotted flow particles between two points (token travelling) */
export const Dots: React.FC<{ a: V3; b: V3; t: number; k: number; color?: string; n?: number }> = ({ a, b, t, k, color = C.yellow, n = 9 }) =>
  k <= 0.01 ? null : (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = ((t * 0.9 + i / n) % 1);
        const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 0.25, z = a[2] + (b[2] - a[2]) * u;
        return (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[0.035, 14, 10]} />
            <meshBasicMaterial color={color} transparent opacity={k * Math.sin(u * Math.PI)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
