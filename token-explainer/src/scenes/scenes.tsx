// Scenes for "Token listrik cuma 20 angka, kok bisa ngisi meteran?". Every cue is read from the voice timing.
// Layout rule: the object being explained sits left/centre, Tau stands to the right and never covers it.
// Text bands: title 200–440 · 3D/info 450–1360 · captions 1390–1540 · watermark 1650.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage } from "../three/Stage";
import { Lights } from "../three/parts";
import { Glow } from "../three/mcb";
import { Board, Dots, Envelope, Globe, Key3D, KEYS, Padlock, Phone, PrepaidMeter, Studio, V3 } from "../three/token";
import { C, SCENES, cue, eBack, eOut, eSoft, lerp, on, pop } from "../lib";
import { HeaderFade, Title } from "../fx";
import { Cam, Callout, Steps, camPath, project, vis } from "../ui";
import { TauSprite } from "../tauSprite";

type S = { t: number };
const TOKEN = "47210398551277402685";
const TOKEN_G = TOKEN.match(/.{4}/g)!.join(" ");
const METER_NO = "1423 5678 901";
const K = (t: number, a: number, b: number, from = 0, to = 1, e = eSoft) => lerp(t, [a, b], [from, to], e);
const mixV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const fmt = (x: number) => x.toFixed(2);

/* ---------------------------------------------------------------- shared bits */
const Set3: React.FC<{ cam: Cam; children?: React.ReactNode; dim?: number }> = ({ cam, children }) => (
  <Stage cam={cam} bg="#e9edf2">
    <Lights dir={[2.5, 6, 6]} />
    <Studio />
    {children}
  </Stage>
);
/** typing the 20 digits + enter on the keypad between t0 and t1 */
const typing = (t: number, t0: number, t1: number) => {
  const seq = TOKEN.split("").map((d) => KEYS.indexOf(d)).concat([11]);
  const dt = (t1 - t0) / seq.length;
  const n = Math.floor((t - t0) / dt);
  if (t < t0 || n >= seq.length) return { press: -1, pressK: 0, typed: t < t0 ? "" : TOKEN, done: t >= t1 };
  const u = (t - t0 - n * dt) / dt;
  return { press: seq[n], pressK: u < 0.5 ? 1 : 0, typed: TOKEN.slice(0, Math.min(n + 1, 20)), done: false };
};
const typedLcd = (typed: string): [string, string] => ["TOKEN", typed.length ? typed.slice(-7) : "-"];
/** HTML chip/pill */
const Tag: React.FC<{ x: number; y: number; k: number; bg?: string; color?: string; size?: number; children: React.ReactNode; anchor?: "c" | "l" | "r" }> = ({ x, y, k, bg = C.ink, color = "#fff", size = 34, children, anchor = "c" }) =>
  k <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${anchor === "c" ? "-50%" : anchor === "r" ? "-100%" : "0"},-50%) scale(${0.6 + 0.4 * Math.min(1, k)})`, opacity: Math.min(1, k * 1.5), padding: "10px 22px", borderRadius: 999, background: bg, color, fontFamily: "Rubik", fontWeight: 900, fontSize: size, whiteSpace: "nowrap", boxShadow: "0 10px 22px rgba(31,41,55,.18)" }}>{children}</div>
  );
/** big readable token number (HTML) */
const TokenDigits: React.FC<{ x: number; y: number; k: number; hi?: number; size?: number; scramble?: number; t?: number }> = ({ x, y, k, hi = -1, size = 54, scramble = 0, t = 0 }) => {
  if (k <= 0.001) return null;
  const sym = "#%&@?!*$";
  const groups = TOKEN.match(/.{4}/g)!;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * k})`, opacity: k, display: "flex", gap: 14, padding: "16px 22px", borderRadius: 24, background: "rgba(255,255,255,.97)", boxShadow: "0 14px 30px rgba(31,41,55,.16)", border: `4px solid ${C.ink}` }}>
      {groups.map((g, gi) => (
        <span key={gi} style={{ fontFamily: "Rubik", fontWeight: 900, fontSize: size, color: C.ink, letterSpacing: 2 }}>
          {g.split("").map((d, di) => {
            const idx = gi * 4 + di;
            const sc = scramble > 0 && Math.sin(idx * 12.9 + Math.floor(t * 12)) > 1 - 2 * scramble;
            return <span key={di} style={{ color: idx < hi ? C.teal : sc ? C.red : undefined }}>{sc ? sym[(idx + Math.floor(t * 12)) % sym.length] : d}</span>;
          })}
        </span>
      ))}
    </div>
  );
};
/** card with icon + text, used for the 3 contents of the token */
const InfoRow: React.FC<{ x: number; y: number; w: number; k: number; icon: string; title: string; sub?: string; color: string }> = ({ x, y, w, k, icon, title, sub, color }) =>
  k <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - Math.min(1, k)) * 40}px) scale(${0.85 + 0.15 * Math.min(1, k)})`, transformOrigin: "50% 100%", display: "flex", alignItems: "center", gap: 18, padding: "14px 20px", borderRadius: 22, background: "rgba(255,255,255,.97)", boxShadow: "0 12px 26px rgba(31,41,55,.15)", borderLeft: `10px solid ${color}` }}>
      <div style={{ width: 66, height: 66, borderRadius: 18, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, flexShrink: 0 }}>{icon}</div>
      <div>
        <div style={{ fontFamily: "Rubik", fontWeight: 900, fontSize: 36, color: C.ink, lineHeight: 1.05 }}>{title}</div>
        {sub && <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 26, color: C.slate, marginTop: 4 }}>{sub}</div>}
      </div>
    </div>
  );
/** round icon with an optional red strike */
const IconX: React.FC<{ x: number; y: number; k: number; icon: string; label: string; strike: number }> = ({ x, y, k, icon, label, strike }) =>
  k <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.5 + 0.5 * Math.min(1, k)})`, opacity: Math.min(1, k * 1.5), display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ position: "relative", width: 120, height: 120, borderRadius: 60, background: "#fff", boxShadow: "0 12px 26px rgba(31,41,55,.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64 }}>
        {icon}
        <div style={{ position: "absolute", left: 10, top: 56, width: 100 * strike, height: 10, borderRadius: 5, background: C.red, transform: "rotate(-40deg)", transformOrigin: "0 50%", marginLeft: 6, marginTop: 30 }} />
      </div>
      <div style={{ padding: "6px 14px", borderRadius: 12, background: C.ink, color: "#fff", fontFamily: "Rubik", fontWeight: 800, fontSize: 26, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
/** "A7F2 = A7F2" check-code comparison */
const CodeCheck: React.FC<{ x: number; y: number; k: number; a: string; b: string; ok: boolean; res: number }> = ({ x, y, k, a, b, ok, res }) =>
  k <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * Math.min(1, k)})`, opacity: Math.min(1, k * 1.5), display: "flex", alignItems: "center", gap: 16, padding: "14px 22px", borderRadius: 24, background: "rgba(255,255,255,.97)", boxShadow: "0 12px 26px rgba(31,41,55,.16)", border: `5px solid ${res > 0.5 ? (ok ? C.teal : C.red) : C.ink}` }}>
      <span style={{ fontFamily: "Rubik", fontWeight: 700, fontSize: 26, color: C.slate }}>kode pengecek</span>
      <span style={{ fontFamily: "Rubik", fontWeight: 900, fontSize: 44, color: C.ink }}>{a}</span>
      <span style={{ fontFamily: "Rubik", fontWeight: 900, fontSize: 48, color: res > 0.5 ? (ok ? C.teal : C.red) : C.slate }}>{res > 0.5 ? (ok ? "=" : "≠") : "?"}</span>
      <span style={{ fontFamily: "Rubik", fontWeight: 900, fontSize: 44, color: C.ink }}>{b}</span>
    </div>
  );
/** big verdict stamp */
const Stamp: React.FC<{ x: number; y: number; t: number; at: number; out?: number; ok: boolean; text: string }> = ({ x, y, t, at, out = 1e9, ok, text }) => {
  const k = vis(t, at, out, 0.2);
  if (k <= 0.001) return null;
  const s = pop(t, at, 0.35);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-6deg) scale(${0.4 + 0.6 * s})`, opacity: k, padding: "10px 34px", borderRadius: 22, border: `8px solid ${ok ? C.teal : C.red}`, color: ok ? C.teal : C.red, background: "rgba(255,255,255,.94)", fontFamily: "Rubik", fontWeight: 900, fontSize: 84, letterSpacing: 3, boxShadow: "0 16px 34px rgba(31,41,55,.2)" }}>{text}</div>
  );
};

const MPOS: V3 = [-0.42, 1.72, -0.45];
const WIDE: [V3, V3] = [[0.12, 1.5, 6.1], [0.12, 1.33, 0]];

/* ================================================================ 1 · HOOK */
export const Hook: React.FC<S> = ({ t }) => {
  const [, b] = SCENES.hook;
  const tDik = cue("diketik"), tKwh = cue("kwh"), tPad = cue("padahal"), tKab = cue("kabel"), tKok = cue("kok");
  const cam = camPath(t, [
    [0, [-0.2, 1.55, 5.2], [-0.2, 1.4, 0]],
    [tDik, [-0.2, 1.55, 5.2], [-0.2, 1.4, 0]],
    [tDik + 1.2, [-0.35, 1.7, 4.2], [-0.4, 1.55, 0]],
    [tPad - 0.2, [-0.35, 1.7, 4.2], [-0.4, 1.55, 0]],
    [tPad + 0.9, ...WIDE],
  ]);
  const ty = typing(t, tDik + 0.6, tKwh - 0.15);
  const add = K(t, tKwh, tKwh + 1.4, 0, 1, eOut);
  const lcd: [string, string] = t < tDik + 0.6 ? ["kWh", "12.40"] : !ty.done ? typedLcd(ty.typed) : ["kWh", fmt(12.4 + 33.5 * add)];
  const phoneK = 1 - K(t, tDik + 0.2, tDik + 1.0);
  return (
    <AbsoluteFill>
      <Set3 cam={cam}>
        <PrepaidMeter position={MPOS} t={t} lcd={lcd} press={ty.press} pressK={ty.pressK} ledGreen={1} />
        {phoneK > 0.01 && <Phone position={[0.3, 1.45, 0.6]} rotation={[0, -0.25, 0]} scale={0.8 * (0.6 + 0.4 * phoneK)} lines={TOKEN.match(/.{4}/g)!} />}
        {add > 0.01 && add < 0.99 && <Glow position={[MPOS[0], MPOS[1] + 0.43, MPOS[2] + 0.3]} color={C.teal} o={0.5 * Math.sin(add * Math.PI)} s={1.2} />}
      </Set3>
      <TauSprite face="l" t={t} cam={cam} pos={[1.0, 0, 0.45]} keys={[[0, "netral"], [tPad - 0.1, "penasaran"], [cue("nggak", 9.7) - 0.1, "berpikir"], [tKok - 0.1, "bingung"]]} o={K(t, tPad - 0.2, tPad + 0.5)} />
      <HeaderFade />
      <Title t={t} at={0.2} chip="KOK BISA?" title="20 angka bisa ngisi kWh?" accent="20|kWh?" y={200} />
      <TokenDigits x={540} y={1290} k={vis(t, 0.5, tDik + 0.6, 0.3)} size={46} />
      <IconX x={190} y={1250} k={on(t, cue("internet") - 0.2, 0.35) * (1 - on(t, b - 0.4, 0.3))} icon="📶" label="tanpa internet" strike={K(t, cue("internet"), cue("internet") + 0.4)} />
      <IconX x={500} y={1250} k={on(t, tKab - 0.2, 0.35) * (1 - on(t, b - 0.4, 0.3))} icon="🔌" label="tanpa kabel ke PLN" strike={K(t, tKab + 0.4, tKab + 0.8)} />
      <Tag x={540} y={1300} k={vis(t, tKwh, tPad - 0.2) * 1} bg={C.teal}>+ kWh bertambah</Tag>
    </AbsoluteFill>
  );
};

/* ================================================================ 2 · INTRO */
export const Intro: React.FC<S> = ({ t }) => {
  const [a] = SCENES.intro;
  const tYuk = cue("yuk"), tBon = cue("bongkar");
  const cam = camPath(t, [[a, [0.1, 1.45, 6.0], [0.1, 1.3, 0]], [tYuk, [0.1, 1.45, 6.0], [0.1, 1.3, 0]], [tBon + 0.8, [-0.1, 1.6, 5.2], [-0.15, 1.45, 0]]]);
  const out = K(t, tBon, tBon + 0.9, 0, 1, eOut);
  return (
    <AbsoluteFill>
      <Set3 cam={cam}>
        <PrepaidMeter position={[0.5, 1.72, -0.45]} t={t} lcd={["kWh", "45.90"]} />
        {out > 0.01 && <Board position={mixV([0.5, 1.72, -0.35], [0.5, 1.55, 0.6], out)} scale={0.6 + 0.5 * out} t={t} glow={out * 0.4} />}
      </Set3>
      <TauSprite face="r" t={t} cam={cam} pos={[-0.55, 0, 0.45]} keys={[[a - 0.3, "senyum"], [tYuk - 0.1, "antusias"], [tBon - 0.3, "menemukan-ide"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.15} out={tYuk} chip="MAU.TAU.SEMUA" title="Halo, aku Tau! 👋" y={200} />
      <Title t={t} at={tYuk} chip="YUK!" title="Bongkar token listrik" accent="token" y={200} />
    </AbsoluteFill>
  );
};

/* ================================================================ 3 · PESAN RAHASIA */
export const Pesan: React.FC<S> = ({ t }) => {
  const [a, b] = SCENES.pesan;
  const tPes = cue("pesan", 22), tDik = cue("dikunci", 23), tIsi = cue("isinya"), tBer = cue("berapa", 25), tKap = cue("kapan"), tSeb = cue("sebuah");
  const cam = { pos: [0.05, 1.5, 5.6] as V3, look: [0.05, 1.32, 0] as V3 };
  const env = pop(t, tPes - 0.1, 0.5);
  const flap = K(t, tIsi - 0.3, tIsi + 0.4);
  const ENV_P: V3 = [-0.38, 1.0, 0.3];
  return (
    <AbsoluteFill>
      <Set3 cam={cam}>
        {env > 0.01 && <Envelope position={ENV_P} scale={1.05 * env} flap={flap} lockO={pop(t, tDik - 0.1, 0.4)} t={t} />}
      </Set3>
      <TauSprite face="l" t={t} cam={cam} pos={[0.95, 0, 0.45]} keys={[[a - 0.3, "menganalisis"], [tPes - 0.35, "menemukan-ide"], [tIsi - 0.1, "oh-begitu"], [tSeb - 0.4, "menemukan-ide"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} chip="RAHASIANYA" title="Pesan yang dikunci" accent="dikunci" y={200} />
      <TokenDigits x={540} y={720} k={vis(t, a + 0.2, tPes + 0.2, 0.3)} size={50} hi={K(t, a + 0.4, tPes - 0.3) * 20} />
      <Tag x={540} y={840} k={vis(t, cue("bukan", 20), tPes + 0.2)} bg={C.red}>bukan nomor acak ✕</Tag>
      <InfoRow x={60} y={470} w={620} k={on(t, tBer, 0.45)} icon="⚡" title="berapa kWh" sub="yang kamu beli" color={C.yellow} />
      <InfoRow x={60} y={580} w={620} k={on(t, tKap, 0.45)} icon="🕐" title="kapan dibuat" sub="sampai hitungan menit" color={C.blue} />
      <InfoRow x={60} y={690} w={620} k={on(t, tSeb, 0.45)} icon="✓" title="kode pengecek" sub="untuk mengecek isinya" color={C.teal} />
      <Tag x={project(cam, [ENV_P[0], ENV_P[1] - 0.45, ENV_P[2]])[0]} y={project(cam, [ENV_P[0], ENV_P[1] - 0.45, ENV_P[2]])[1]} k={vis(t, tDik, tIsi - 0.2)} bg={C.yellow} color={C.ink}>🔒 dikunci</Tag>
      {t > b + 10 && null}
    </AbsoluteFill>
  );
};

/* ================================================================ 4 · KUNCI UNIK */
export const Kunci: React.FC<S> = ({ t }) => {
  const [a] = SCENES.kunci;
  const tSatu = cue("satu", 35), tKun = cue("kunci", 37.5), tChip = cue("chip", 39), tPab = cue("pabrik"), tMak = cue("makanya"), tNom = cue("nomor", 44), tDari = cue("dari", 45), tSis = cue("sistem", 46);
  const cam = camPath(t, [[a, [-0.05, 1.5, 5.6], [-0.05, 1.32, 0]], [tKun - 0.3, [-0.05, 1.5, 5.6], [-0.05, 1.32, 0]], [tKun + 0.8, [-0.05, 1.55, 5.8], [-0.05, 1.38, 0]]]);
  const phase2 = K(t, tMak - 0.3, tMak + 0.4);
  const keyIn = pop(t, cue("kunci", 32.4) - 0.1, 0.5);
  const boardK = pop(t, tKun - 0.1, 0.5);
  const ENV_P: V3 = [0.45, 1.85, 0.3];
  const BRD_P: V3 = [0.25, 0.95, 0.3];
  const PH_P: V3 = [0.55, 1.3, 0.4];
  const envO = 1 - phase2;
  return (
    <AbsoluteFill>
      <Set3 cam={cam}>
        {envO > 0.01 && <Envelope position={ENV_P} scale={0.8 * envO} lockO={1} t={t} />}
        {envO > 0.01 && keyIn > 0.01 && <Key3D position={[ENV_P[0] - 0.55, ENV_P[1] - 0.05, ENV_P[2] + 0.1]} rotation={[0, 0, 0]} scale={1.1 * keyIn * envO} color={C.teal} />}
        {envO > 0.01 && boardK > 0.01 && <Board position={BRD_P} scale={0.85 * boardK * envO} t={t} keyO={on(t, tChip, 0.5)} glow={on(t, tChip, 0.5) * 0.6} />}
        {phase2 > 0.01 && <Phone position={PH_P} scale={0.85 * phase2} lines={["Nomor meter:", METER_NO]} title="Beli token" />}
        {phase2 > 0.01 && <Key3D position={[-0.15, 1.3, 0.4]} scale={1.2 * pop(t, tDari, 0.5)} color={C.teal} rotation={[0, 0, Math.PI]} />}
        <Dots a={[PH_P[0] - 0.3, PH_P[1], PH_P[2]]} b={[-0.12, 1.3, 0.4]} t={t} k={vis(t, tDari, 1e9)} color={C.teal} />
      </Set3>
      <TauSprite face="r" t={t} cam={cam} pos={[-0.95, 0, 0.45]} keys={[[a - 0.3, "oh-begitu"], [tSatu - 0.1, "menemukan-ide"], [tKun - 0.1, "menganalisis"], [tMak - 0.1, "menemukan-ide"], [tDari - 0.1, "oh-begitu"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} out={tMak - 0.2} chip="KUNCINYA" title="Cuma untuk 1 meteran" accent="1" y={200} />
      <Title t={t} at={tMak} chip="NOMOR METER" title="Penunjuk kuncinya" accent="kuncinya" y={200} />
      <Tag x={project(cam, [ENV_P[0] - 0.62, ENV_P[1] + 0.24, ENV_P[2]])[0]} y={project(cam, [ENV_P[0] - 0.62, ENV_P[1] + 0.24, ENV_P[2]])[1]} k={vis(t, tSatu, tMak - 0.3)} bg={C.teal}>🔑 khusus meteranmu</Tag>
      <Callout t={t} at={tChip} out={tPab - 0.15} cam={cam} anchor={[BRD_P[0], BRD_P[1] - 0.05, BRD_P[2] + 0.06]} to={[930, 1330]} side="l" color={C.teal}>kunci yang sama di chip</Callout>
      <Tag x={715} y={1330} k={vis(t, tPab, tMak - 0.3)} bg={C.ink}>🏭 sejak dari pabrik</Tag>
      <Tag x={project(cam, [0.02, 1.0, 0.4])[0]} y={project(cam, [0.02, 1.0, 0.4])[1]} k={vis(t, tSis, 1e9)} bg={C.teal}>kunci meteran ini</Tag>
      <Tag x={project(cam, [PH_P[0], PH_P[1] - 0.55, PH_P[2]])[0]} y={project(cam, [PH_P[0], PH_P[1] - 0.55, PH_P[2]])[1]} k={vis(t, tNom, 1e9)} bg={C.yellow} color={C.ink}>No. {METER_NO}</Tag>
    </AbsoluteFill>
  );
};

/* ================================================================ 5 · METER MEMBUKA */
export const Buka: React.FC<S> = ({ t }) => {
  const [a] = SCENES.buka;
  const tKet = cue("ketik", 49), tChip = cue("chip", 50.5), tMem = cue("membuka"), tLal = cue("lalu", 52), tCoc = cue("cocok", 54), tKwh = cue("kwh", 57);
  const cam = camPath(t, [[a, ...WIDE], [tChip - 0.2, ...WIDE], [tChip + 0.7, [0.05, 1.5, 5.6], [0.05, 1.32, 0]]]);
  const ty = typing(t, tKet, tChip - 0.3);
  const brd = K(t, tChip - 0.2, tChip + 0.5) * (1 - K(t, tKwh - 0.3, tKwh + 0.3));
  const add = K(t, tKwh, tKwh + 1.2, 0, 1, eOut);
  const lcd: [string, string] = t < tKet ? ["kWh", "12.40"] : !ty.done ? typedLcd(ty.typed) : t < tKwh ? ["TOKEN", "CEK..."] : ["kWh", fmt(12.4 + 33.5 * add)];
  const BRD_P: V3 = [-0.3, 1.25, 0.6];
  return (
    <AbsoluteFill>
      <Set3 cam={cam}>
        <PrepaidMeter position={MPOS} t={t} lcd={lcd} press={ty.press} pressK={ty.pressK} />
        {brd > 0.01 && <Board position={BRD_P} scale={0.95 * brd} t={t} keyO={1} glow={on(t, tMem, 0.4) * 0.6} />}
        {brd > 0.01 && <Envelope position={[BRD_P[0], BRD_P[1] + 0.62, BRD_P[2] + 0.1]} scale={0.55 * brd} lockOpen={K(t, tMem, tMem + 0.5, 0, 1, eBack)} flap={K(t, tMem + 0.4, tMem + 0.9)} t={t} />}
        {add > 0.01 && add < 0.99 && <Glow position={[MPOS[0], MPOS[1] + 0.43, MPOS[2] + 0.3]} color={C.teal} o={0.6 * Math.sin(add * Math.PI)} s={1.2} />}
      </Set3>
      <TauSprite face="l" t={t} cam={cam} pos={[0.95, 0, 0.45]} keys={[[a - 0.3, "oh-begitu"], [tChip - 0.4, "menganalisis"], [tCoc - 0.1, "senang"], [cue("berarti", 55) - 0.1, "senyum"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} chip="DI DALAM METERAN" title="Chip buka kunci" accent="kunci" y={200} />
      <TokenDigits x={400} y={1290} k={vis(t, tKet, tChip + 0.2, 0.3)} size={40} hi={ty.typed.length} />
      <CodeCheck x={400} y={1300} k={vis(t, tLal, tCoc + 0.6)} a="A7F2" b="A7F2" ok res={t >= tCoc ? 1 : 0} />
      <Stamp x={400} y={1300} t={t} at={tCoc + 0.5} out={tKwh - 0.1} ok text="COCOK ✓" />
      <Tag x={540} y={1310} k={vis(t, tKwh, 1e9)} bg={C.teal}>+ 33,5 kWh masuk</Tag>
    </AbsoluteFill>
  );
};

/* ================================================================ 6 · METERAN TETANGGA */
export const Tetangga: React.FC<S> = ({ t }) => {
  const [a] = SCENES.tetangga;
  const tTok = cue("token", 59.5), tDik = cue("diketik", 60.5), tKun = cue("kuncinya", 62), tPes = cue("pesannya"), tKod = cue("kode", 64.5), tTol = cue("ditolak");
  const cam = { pos: [0.0, 1.5, 6.6] as V3, look: [0.0, 1.38, 0] as V3 };
  const L: V3 = [-0.78, 1.8, -0.45], R: V3 = [0.22, 1.8, -0.45];
  const move = K(t, tTok, tDik + 0.6);
  const envP = mixV([-0.78, 0.95, 0.4], [0.22, 0.95, 0.4], move);
  const bad = t >= tTol ? 1 : 0;
  const shake = t >= tTol && t < tTol + 0.5 ? Math.sin(t * 70) * 0.025 : 0;
  return (
    <AbsoluteFill>
      <Set3 cam={cam}>
        <PrepaidMeter position={L} scale={0.8} t={t} lcd={["kWh", "45.90"]} tag="meteranmu" tagColor={C.teal} />
        <PrepaidMeter position={[R[0] + shake, R[1], R[2]]} scale={0.8} t={t} lcd={bad ? ["TOKEN", "REJECT"] : ["kWh", "08.15"]} mode={bad ? "bad" : "ok"} ledRed={bad && Math.sin(t * 12) > 0 ? 1 : 0} tag="tetangga" tagColor={C.red} />
        <Envelope position={envP} scale={0.62} lockO={1} bad={t >= tKod ? 1 : 0} scramble={t >= tPes ? 1 : 0} t={t} />
        {t >= tKun - 0.1 && <Key3D position={[envP[0] + 0.45, envP[1] + 0.02 + Math.sin(t * 8) * 0.01, envP[2] + 0.1]} rotation={[0, 0, Math.PI]} scale={0.9 * pop(t, tKun - 0.1, 0.4)} color={C.red} cut="b" />}
      </Set3>
      <TauSprite face="l" t={t} cam={cam} pos={[1.05, 0, 0.5]} scale={0.92} keys={[[a - 0.3, "penasaran"], [tKun - 0.1, "ragu"], [tTol - 0.1, "kecewa"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} chip="KALAU DI METERAN LAIN?" title="Kunci beda = ditolak" accent="ditolak" y={200} />
      <TokenDigits x={540} y={1300} k={vis(t, tPes, tKod)} size={42} scramble={1} t={t} />
      <CodeCheck x={540} y={1300} k={vis(t, tKod, 1e9)} a="A7F2" b="93C1" ok={false} res={t >= tKod + 0.4 ? 1 : 0} />
      <Stamp x={460} y={1120} t={t} at={tTol} ok={false} text="DITOLAK" />
    </AbsoluteFill>
  );
};

/* ================================================================ 7 · TIDAK BISA DIPAKAI DUA KALI */
const LOG = [["03-11-2026", "07:41"], ["21-11-2026", "19:02"], ["12-12-2026", "18:04"]];
export const Ulang: React.FC<S> = ({ t }) => {
  const [a] = SCENES.ulang;
  const tIng = cue("ingat"), tCap = cue("cap", 71.5), tMet = cue("meteran", 73), tKal = cue("kalau", 75.5), tIni = cue("ini", 77.5);
  const cam = { pos: [-0.1, 1.5, 6.0] as V3, look: [-0.1, 1.33, 0] as V3 };
  const UP: V3 = [-MPOS[0], MPOS[1], MPOS[2]];
  const ty = typing(t, tKal, tKal + 1.6);
  const lcd: [string, string] = t < tKal ? ["kWh", "45.90"] : !ty.done ? typedLcd(ty.typed) : t < tIni ? ["TOKEN", "CEK..."] : ["TOKEN", "REJECT"];
  const dup = t >= tIni - 0.3;
  return (
    <AbsoluteFill>
      <Set3 cam={cam}>
        <PrepaidMeter position={UP} t={t} lcd={lcd} mode={t >= tIni ? "bad" : "ok"} press={ty.press} pressK={ty.pressK} ledRed={t >= tIni && Math.sin(t * 12) > 0 ? 1 : 0} />
      </Set3>
      <TauSprite face="r" t={t} cam={cam} pos={[-0.98, 0, 0.45]} keys={[[a - 0.3, "penasaran"], [tIng - 0.1, "menemukan-ide"], [tMet - 0.1, "menganalisis"], [tKal - 0.1, "berpikir"], [tIni - 0.1, "ragu"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} chip="DIPAKAI 2 KALI?" title="Token punya cap waktu" accent="cap|waktu" y={200} />
      {/* token card with its timestamp */}
      <div style={{ position: "absolute", right: 60, top: 365, opacity: vis(t, tCap - 0.2, 1e9), transform: `scale(${0.8 + 0.2 * on(t, tCap - 0.2)})`, transformOrigin: "100% 0", padding: "14px 22px", borderRadius: 22, background: "#fff", boxShadow: "0 12px 26px rgba(31,41,55,.15)", borderLeft: `10px solid ${C.blue}`, fontFamily: "Rubik" }}>
        <div style={{ fontWeight: 700, fontSize: 26, color: C.slate }}>token ini dibuat</div>
        <div style={{ fontWeight: 900, fontSize: 40, color: C.ink }}>🕐 12-12-2026 · 18:04</div>
      </div>
      {/* the meter's log of used timestamps */}
      <div style={{ position: "absolute", left: 420, top: 1100, width: 600, opacity: vis(t, tMet, 1e9), padding: "16px 20px", borderRadius: 22, background: "#fff", boxShadow: "0 12px 26px rgba(31,41,55,.15)", borderTop: `10px solid ${C.ink}`, fontFamily: "Rubik" }}>
        <div style={{ fontWeight: 900, fontSize: 30, color: C.ink, marginBottom: 6 }}>📒 catatan chip: sudah masuk</div>
        {LOG.map(([d, h], i) => {
          const k = on(t, tMet + 0.5 + i * 0.35, 0.3);
          const hit = i === 2 && dup;
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 12px", marginTop: 6, borderRadius: 12, opacity: k, background: hit ? (Math.sin(t * 10) > 0 ? "#fde2df" : "#fbd0cb") : "#f1f5f9", fontWeight: 800, fontSize: 30, color: hit ? C.red : C.ink }}>
              <span>{d} · {h}</span><span>{hit ? "sudah ada!" : "✓"}</span>
            </div>
          );
        })}
      </div>
      <Stamp x={750} y={830} t={t} at={tIni} ok={false} text="DITOLAK" />
    </AbsoluteFill>
  );
};

/* ================================================================ 8 · STS, SATU ARAH */
export const Sts: React.FC<S> = ({ t }) => {
  const [a] = SCENES.sts;
  const tSts = cue("sts"), tJut = cue("jutaan"), tInf = cue("informasinya"), tDar = cue("dari", 87), tKe = cue("ke", 88), tMak = cue("makanya", 89);
  const swap = K(t, tInf - 0.4, tInf + 0.3);
  const cam = camPath(t, [[a, [0.05, 1.55, 5.4], [0.05, 1.45, 0]], [tInf - 0.4, [0.05, 1.55, 5.4], [0.05, 1.45, 0]], [tInf + 0.4, [0.1, 1.5, 6.0], [0.1, 1.33, 0]]]);
  const glob = 1 - swap;
  const PH: V3 = [-0.62, 1.45, 0.5];
  return (
    <AbsoluteFill>
      <Set3 cam={cam}>
        {glob > 0.01 && <Globe position={[-0.4, 1.7, -0.3]} scale={0.5 * glob * pop(t, a, 0.6)} t={t} k={K(t, tJut - 0.3, tJut + 2.0, 0, 1, eOut)} spin={t * 0.25} />}
        {swap > 0.01 && <PrepaidMeter position={[-0.05, 1.72, -0.45]} scale={0.75} t={t} lcd={["kWh", "45.90"]} />}
        {swap > 0.01 && <Phone position={PH} scale={0.6 * swap} lines={TOKEN.match(/.{4}/g)!} />}
        <Dots a={[PH[0] + 0.2, PH[1] + 0.1, PH[2]]} b={[-0.36, 1.8, -0.3]} t={t} k={vis(t, tDar, 1e9)} color={C.yellow} n={11} />
      </Set3>
      <TauSprite face="l" t={t} cam={cam} pos={[1.05, 0, 0.45]} scale={0.88} keys={[[a - 0.3, "menemukan-ide"], [cue("standar", 81.5) - 0.1, "oh-begitu"], [tJut - 0.1, "kagum"], [cue("negara", 84) - 0.05, "oh-begitu"], [tMak - 0.1, "menemukan-ide"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} out={tInf - 0.3} chip="NAMANYA" title="STS" accent="STS" y={200} />
      <Title t={t} at={tInf} chip="RAHASIA TANPA INTERNET" title="Cuma satu arah" accent="satu|arah" y={200} />
      <Tag x={540} y={1300} k={vis(t, tJut, tInf - 0.4)} bg={C.ink}>🌍 jutaan meteran, banyak negara</Tag>
      <Tag x={330} y={1300} k={vis(t, tKe, 1e9)} bg={C.yellow} color={C.ink}>kamu ➜ meteran</Tag>
      <IconX x={474} y={445} k={on(t, tMak - 0.1, 0.35)} icon="📶" label="nggak perlu internet" strike={K(t, tMak + 0.2, tMak + 0.6)} />
    </AbsoluteFill>
  );
};

/* ================================================================ 9 · TIPS */
export const Tips: React.FC<S> = ({ t }) => {
  const [a, b] = SCENES.tips;
  const t1 = cue("satu", 92), tTok = cue("token", 94.5), t2 = cue("dua", 97.5), t3 = cue("tiga", 101), tTit = cue("tit-tit"), tSeg = cue("segera"), tPad = cue("padam");
  const cam = { pos: [-0.1, 1.5, 6.0] as V3, look: [-0.1, 1.33, 0] as V3 };
  const low = t >= t3;
  const lcdV = low ? fmt(Math.max(1.2, 3.6 - (t - t3) * 0.3)) : "45.90";
  const beep = low && t >= tTit - 0.2 && Math.sin(t * 9) > 0.3;
  const TP: V3 = [-MPOS[0], MPOS[1] - 0.36, MPOS[2]];
  return (
    <AbsoluteFill>
      <Set3 cam={cam}>
        <PrepaidMeter position={TP} t={t} lcd={["kWh", lcdV]} mode={low ? "low" : "ok"} ledRed={beep ? 1 : 0} ledGreen={low ? 0 : 1} />
        {beep && <Glow position={[TP[0], TP[1] + 0.45, TP[2] + 0.4]} color="#ff9f43" o={0.5} s={1.4} />}
      </Set3>
      <TauSprite face="r" t={t} cam={cam} pos={[-0.98, 0, 0.45]} keys={[[a - 0.3, "menemukan-ide"], [tTok - 0.1, "ragu"], [t2 - 0.1, "menemukan-ide"], [cue("kalau", 102.5) - 0.1, "penasaran"], [cue("itu", 105) - 0.1, "ragu"], [tSeg - 0.1, "menemukan-ide"], [cue("sebelum", 107.5) - 0.1, "ragu"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} chip="TIPS" title="Biar token aman" accent="aman" y={200} />
      <Steps t={t} y={430} out={b} items={[
        [t1, "1", "Cek nomor meter sebelum bayar", C.teal],
        [t2, "2", "Simpan 20 angkanya sampai masuk", C.blue],
        [t3, "3", "Bunyi tit-tit = kWh menipis", C.red],
      ]} />
      <Tag x={750} y={1300} k={vis(t, t1 + 0.4, tTok - 0.15)} bg={C.yellow} color={C.ink}>No. meter: {METER_NO}</Tag>
      <Tag x={720} y={1300} size={30} k={vis(t, tTok, t2 - 0.2)} bg={C.red}>salah nomor = token tak bisa masuk</Tag>
      <div style={{ position: "absolute", right: 40, top: 1245, opacity: vis(t, t2 + 0.3, t3 - 0.2), transform: `scale(${0.85 + 0.15 * on(t, t2 + 0.3)})`, transformOrigin: "100% 50%", padding: "14px 22px", borderRadius: 22, background: "#fff", boxShadow: "0 12px 26px rgba(31,41,55,.15)", border: `4px dashed ${C.blue}`, fontFamily: "Rubik" }}>
        <div style={{ fontWeight: 800, fontSize: 26, color: C.slate }}>📸 screenshot / catat</div>
        <div style={{ fontWeight: 900, fontSize: 38, color: C.ink, letterSpacing: 1 }}>{TOKEN_G}</div>
      </div>
      <Tag x={750} y={1300} k={vis(t, tSeg, b)} bg={C.yellow} color={C.ink}>⚡ isi sebelum padam</Tag>
      {beep && t < tSeg - 0.1 && <div style={{ position: "absolute", left: 620, top: 1255, fontFamily: "Rubik", fontWeight: 900, fontSize: 56, color: C.red, transform: "rotate(-8deg)", textShadow: "0 3px 0 #fff" }}>tit-tit!</div>}
      {t > tPad + 10 && null}
    </AbsoluteFill>
  );
};

/* ================================================================ 10 · OUTRO + CTA */
export const Outro: React.FC<S> = ({ t }) => {
  const [a] = SCENES.outro;
  const tSur = cue("surat"), tSat = cue("satu", 114.5), tPun = cue("punyamu"), tKam = cue("kamu", 117.5), tTul = cue("tulis"), tKir = cue("kirim"), tFol = cue("follow");
  const cam = { pos: [0.05, 1.5, 5.8] as V3, look: [0.05, 1.35, 0] as V3 };
  const openK = K(t, tPun - 0.2, tPun + 0.5, 0, 1, eBack);
  const fadeObj = 1 - K(t, tKam - 0.3, tKam + 0.4);
  return (
    <AbsoluteFill>
      <Set3 cam={cam}>
        {fadeObj > 0.01 && <Envelope position={[-0.35, 1.75, 0.2]} scale={1.0 * fadeObj * pop(t, a, 0.5)} lockOpen={openK} flap={K(t, tPun + 0.3, tPun + 0.9)} t={t} />}
        {fadeObj > 0.01 && <Key3D position={[-0.62, 0.95, 0.4]} scale={1.3 * fadeObj * pop(t, tSat - 0.1, 0.5)} color={C.teal} />}
        <PrepaidMeter position={[-0.35, 1.72, -0.45]} scale={0.0001 + 0.85 * (1 - fadeObj)} t={t} lcd={["kWh", "45.90"]} />
        {openK > 0.01 && fadeObj > 0.01 && <Glow position={[-0.35, 1.75, 0.5]} color={C.yellow} o={0.45 * openK * fadeObj} s={1.6} />}
      </Set3>
      <TauSprite face="l" t={t} cam={cam} pos={[0.95, 0, 0.45]} keys={[[a - 0.3, "menemukan-ide"], [cue("yang", 112.9) - 0.1, "oh-begitu"], [tPun - 0.1, "senyum"], [tKam - 0.1, "penasaran"], [tTul - 0.1, "senyum"], [cue("semua", 129) + 0.6, "senang"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} out={tKam - 0.3} chip="INTINYA" title="Surat rahasia untuk 1 meteran" accent="rahasia|1" y={200} />
      <Title t={t} at={tKam} chip="GILIRANMU" title="Beli token berapa?" accent="berapa?" y={200} />
      <Tag x={330} y={1300} k={vis(t, tPun, tKam - 0.3)} bg={C.teal}>🔓 cuma meteranmu</Tag>
      <Tag x={60} y={1060} anchor="l" k={on(t, tTul, 0.35)} bg="#fff" color={C.ink}>💬 20 ribu atau langsung gede?</Tag>
      <Tag x={60} y={1150} anchor="l" k={on(t, tKir, 0.35)} bg={C.yellow} color={C.ink}>📤 kirim ke teman yang suka panik</Tag>
      <Tag x={60} y={1240} anchor="l" k={on(t, tFol, 0.35)} bg={C.red}>+ Follow @mau.tau.semua</Tag>
    </AbsoluteFill>
  );
};

export const _unused = { Padlock, eOut };
