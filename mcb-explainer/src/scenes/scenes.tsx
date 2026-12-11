// Scenes for "Listrik rumah jeglek: siapa yang matiin?" — host: Tau.
// Layout bands (1080×1920): title 170–400 · pills/cards 430–660 · 3D middle · bottom pills 1110–1330 · captions 1390 · watermark 1650
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Stage } from "../three/Stage";
import { Lights } from "../three/parts";
import { FACES, POSES, Pose, Face, Tau, blend, Bulb } from "../three/tau";
import { ACUnit, Cable, Cord, Dispenser, GiantMCB, Iron, MCB0, McbState, Meter, RiceCookerS, RoomSet, Socket, Table, V3, bimetalTip, Glow } from "../three/mcb";
import { C, SCENES, cue, eBack, eIn, eOut, eSoft, lerp, on, pop } from "../lib";
import { HeaderFade, Title } from "../fx";
import { Cam, Callout, Pill, Steps, camPath, project, vis } from "../ui";
import { TauSprite } from "../tauSprite";

type S = { t: number };
const K = (t: number, a: number, b: number, from = 0, to = 1, e = eSoft) => lerp(t, [a, b], [from, to], e);

/* ---------------------------------------------------------------- shared bits */
const Studio: React.FC = () => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#e2e7ee" roughness={0.9} /></mesh>
    <mesh position={[0, 6, -6]}><planeGeometry args={[60, 14]} /><meshStandardMaterial color={C.bg} roughness={1} /></mesh>
  </>
);
const Room: React.FC<{ t: number; ac: number; iron: number; rice: number; disp: number; meterOn: number; meterGlow?: number; lcd?: string; acPos?: V3 }> = ({ t, ac, iron, rice, disp, meterOn, meterGlow = 0, lcd, acPos = ROOM.ac }) => (
  <>
    <RoomSet />
    <ACUnit on={ac} position={acPos} />
    <Table position={ROOM.table} />
    <Iron on={iron} position={ROOM.iron} rotation={[0, 0.5, 0]} />
    <RiceCookerS on={rice} position={ROOM.rice} />
    <Dispenser on={disp} position={ROOM.disp} />
    <Meter on={meterOn} position={ROOM.meter} glow={meterGlow} t={t} lcd={lcd} />
    <Socket position={[0.05, 0.38, -1.58]} />
    <Cord pts={[[0.05, 0.38, -1.54], [0.0, 0.05, -1.4], [-0.3, 0.02, -1.2], [-0.55, 0.3, -1.25], [-0.6, 0.79, -1.25]]} />
    <Cord pts={[[0.05, 0.38, -1.54], [0.2, 0.03, -1.45], [0.38, 0.1, -1.45]]} />
    {/* wire from the meter up into the ceiling */}
    <mesh position={[ROOM.meter[0], 2.8, -1.53]}><cylinderGeometry args={[0.025, 0.025, 1.9, 10]} /><meshStandardMaterial color="#cfd5dc" /></mesh>
  </>
);
const ROOM = {
  ac: [-0.45, 2.5, -1.42] as V3,
  table: [-0.6, 0, -1.05] as V3,
  iron: [-0.88, 0.79, -1.0] as V3,
  rice: [-0.3, 0.78, -1.05] as V3,
  disp: [0.45, 0, -1.25] as V3,
  meter: [1.25, 1.55, -1.45] as V3,
};
const meterMCB: V3 = [ROOM.meter[0], ROOM.meter[1] - 0.36, ROOM.meter[2] + 0.17];

/** big "JEGLEK!" burst */
const Jeglek: React.FC<{ t: number; at: number; out?: number; y?: number; x?: number; size?: number }> = ({ t, at, out = at + 1.4, y = 820, x = 540, size = 150 }) => {
  const k = vis(t, at, out, 0.12);
  if (k <= 0) return null;
  const s = pop(t, at, 0.3);
  const sh = t < at + 0.4 ? Math.sin(t * 90) * 10 * (1 - (t - at) / 0.4) : 0;
  return (
    <div style={{ position: "absolute", left: x + sh, top: y, transform: `translate(-50%,-50%) rotate(-7deg) scale(${s})`, opacity: k, fontFamily: "Rubik", fontWeight: 900, fontStyle: "italic", fontSize: size, color: C.yellow, WebkitTextStroke: "10px " + C.ink, paintOrder: "stroke", letterSpacing: 2, textShadow: "0 14px 30px rgba(0,0,0,.35)" }}>
      JEGLEK!
    </div>
  );
};
/** dark room overlay with an optional spotlight hole (screen px) */
const Dark: React.FC<{ k: number; hole?: [number, number, number] }> = ({ k, hole }) =>
  k <= 0.001 ? null : (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: k, background: hole ? `radial-gradient(circle at ${hole[0]}px ${hole[1]}px, rgba(14,20,32,0) 0px, rgba(14,20,32,0) ${hole[2] * 0.55}px, rgba(14,20,32,.78) ${hole[2]}px)` : "rgba(14,20,32,.74)" }} />
  );
/** pill anchored over a 3D point */
const Tag: React.FC<{ t: number; at: number; out?: number; cam: Cam; p: V3; dy?: number; bg?: string; color?: string; size?: number; children: React.ReactNode }> = ({ t, at, out = 1e9, cam, p, dy = -60, bg = C.ink, color = "#fff", size = 32, children }) => {
  const k = vis(t, at, out, 0.3);
  if (k <= 0.001) return null;
  const [x, y] = project(cam, p);
  return (
    <div style={{ position: "absolute", left: x, top: y + dy, transform: `translate(-50%,-50%) scale(${pop(t, at, 0.35)})`, opacity: k }}>
      <Pill bg={bg} color={color} size={size}>{children}</Pill>
    </div>
  );
};
const Row: React.FC<{ y: number; children: React.ReactNode; o?: number; left?: number }> = ({ y, children, o = 1, left = 40 }) => (
  <div style={{ position: "absolute", left, right: 40, top: y, display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap", opacity: o }}>{children}</div>
);
const PopPill: React.FC<{ t: number; at: number; out?: number; bg: string; color?: string; size?: number; children: React.ReactNode }> = ({ t, at, out = 1e9, bg, color, size = 36, children }) => {
  const k = vis(t, at, out, 0.3);
  return <div style={{ opacity: k, transform: `scale(${pop(t, at, 0.35)})` }}><Pill bg={bg} color={color} size={size}>{children}</Pill></div>;
};
/** horizontal meter bar: value vs limit */
const Bar: React.FC<{ t: number; at: number; out?: number; value: number; max: number; limit: number; label: React.ReactNode; unit: string; limitLabel: string; y?: number; fmt?: (v: number) => string }> = ({ t, at, out = 1e9, value, max, limit, label, unit, limitLabel, y = 440, fmt = (v) => Math.round(v).toLocaleString("id-ID") }) => {
  const k = vis(t, at, out);
  if (k <= 0.001) return null;
  const over = value > limit;
  const f = Math.min(1, value / max);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, opacity: k, transform: `translateY(${(1 - k) * 20}px)`, padding: "18px 26px 30px", borderRadius: 24, background: "rgba(255,255,255,.96)", boxShadow: "0 14px 30px rgba(31,41,55,.15)", fontFamily: "Rubik" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontWeight: 800, fontSize: 32, color: C.ink }}>{label}</span>
        <span style={{ fontWeight: 900, fontSize: 46, color: over ? C.red : C.ink }}>{fmt(value)} <span style={{ fontSize: 30 }}>{unit}</span></span>
      </div>
      <div style={{ position: "relative", height: 30, marginTop: 12, borderRadius: 15, background: "#e5e9ef" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${f * 100}%`, borderRadius: 15, background: over ? `linear-gradient(90deg, ${C.yellow}, ${C.red} ${(limit / value) * 100}%)` : C.yellow }} />
        <div style={{ position: "absolute", left: `${(limit / max) * 100}%`, top: -10, bottom: -10, width: 5, borderRadius: 3, background: C.ink }} />
        <div style={{ position: "absolute", left: `${(limit / max) * 100}%`, top: 40, transform: "translateX(-50%)", fontWeight: 800, fontSize: 24, color: C.slate, whiteSpace: "nowrap" }}>{limitLabel}</div>
      </div>
    </div>
  );
};
const posePick = (keys: [number, keyof typeof POSES][]) => keys.map(([a, n]) => [a, POSES[n]] as [number, Pose]);
const facePick = (keys: [number, keyof typeof FACES][]) => keys.map(([a, n]) => [a, FACES[n]] as [number, Face]);

/* ================================================================ 1 · HOOK — jeglek in the room */
export const Hook: React.FC<S> = ({ t }) => {
  const [, b] = SCENES.hook;
  const tAC = cue("ac"), tIron = cue("setrika"), tRice = cue("rice"), tJ = cue("jeglek"), tPLN = cue("bukan", 9), tSak = cue("saklar"), tMCB = cue("mcb", 13), tSel = cue("menyelamatkan");
  const cam = camPath(t, [
    [0, [0.2, 1.5, 7.3], [0.2, 1.15, -0.8]],
    [tJ - 0.2, [0.2, 1.45, 6.8], [0.2, 1.15, -0.8]],
    [tSak - 0.3, [0.25, 1.4, 6.6], [0.25, 1.15, -0.8]],
    [tSak + 1.1, [1.45, 1.3, 2.5], [1.25, 1.22, -1.45]],
    [b, [1.45, 1.3, 2.25], [1.25, 1.22, -1.45]],
  ]);
  const off = t >= tJ ? 0 : 1;
  const dark = Math.min(K(t, tJ, tJ + 0.08), 1 - K(t, tSel, tSel + 0.8) * 0.35);
  const hole = project(cam, meterMCB);
  const spot = K(t, tSak, tSak + 0.6);
  const pose = blend(t, posePick([[0, "presentR"], [tJ - 0.05, "shock"], [tPLN, "shrug"], [tSak + 0.2, "presentL"]]), 0.25);
  const face = blend(t, facePick([[0, "happy"], [tJ - 0.05, "shock"], [tPLN, "confused"], [tSak, "curious"], [tSel, "happy"]]), 0.25);
  return (
    <AbsoluteFill>
      <Stage cam={cam} bg={C.bg}>
        <Lights dir={[2, 6, 6]} />
        <Room t={t} ac={K(t, tAC, tAC + 0.3) * off} iron={K(t, tIron, tIron + 0.3) * off} rice={K(t, tRice, tRice + 0.3) * off} disp={off} meterOn={off} meterGlow={spot} />
      </Stage>
      <TauSprite t={t} cam={cam} pos={[0.55, 0, 0.45]} scale={0.85} keys={[[0, "senyum"], [tJ - 0.05, "terkejut"], [tPLN, "penasaran"], [tSak + 0.2, "menunjuk", true]]} />
      <Dark k={dark} hole={spot > 0 ? [hole[0], hole[1], 120 + 260 * (1 - spot) + 120] : undefined} />
      <Tag t={t} at={tAC} out={tJ} cam={cam} p={[ROOM.ac[0], ROOM.ac[1] - 0.2, ROOM.ac[2]]} dy={70} bg={C.yellow} color={C.ink}>⚡ AC</Tag>
      <Tag t={t} at={tIron} out={tJ} cam={cam} p={ROOM.iron} dy={-70} bg={C.yellow} color={C.ink}>⚡ setrika</Tag>
      <Tag t={t} at={tRice} out={tJ} cam={cam} p={[ROOM.rice[0], ROOM.rice[1] + 0.3, ROOM.rice[2]]} dy={-110} bg={C.yellow} color={C.ink}>⚡ rice cooker</Tag>
      <Jeglek t={t} at={tJ} out={tJ + 2.8} y={760} />
      <Title t={t} at={0.2} out={tSak} chip="KOK BISA?" title="Listrik jeglek, siapa yang matiin?" accent="jeglek," y={200} color={dark > 0.5 ? "#fff" : C.ink} />
      <Row y={1160} o={vis(t, tPLN, tSak)}><PopPill t={t} at={tPLN} out={tSak} bg={C.red}>bukan PLN ✕</PopPill></Row>
      <Callout t={t} at={tMCB} out={b} cam={cam} anchor={[meterMCB[0], meterMCB[1], meterMCB[2] + 0.05]} to={[300, 640]} color={C.yellow} size={44}>MCB</Callout>
      <Row y={1190} o={vis(t, tSel, b)}><PopPill t={t} at={tSel} bg={C.teal}>🛡 penyelamat rumahmu</PopPill></Row>
    </AbsoluteFill>
  );
};

/* ================================================================ 2 · INTRO — Tau says hi, MCB is opened */
export const Intro: React.FC<S> = ({ t }) => {
  const [a, b] = SCENES.intro;
  const tYuk = cue("yuk"), tBon = cue("bongkar");
  const cam = camPath(t, [
    [a, [0, 1.5, 4.4], [0, 1.22, 0]],
    [tYuk - 0.2, [0, 1.5, 4.6], [0, 1.22, 0]],
    [tYuk + 0.9, [0.6, 1.55, 6.8], [0.6, 1.2, 0]],
  ]);
  const rise = K(t, tYuk - 0.1, tYuk + 0.7, 0, 1, eOut);
  const s: McbState = { ...MCB0, flow: K(t, tBon + 0.5, tBon + 1.2) };
  const pose = blend(t, posePick([[a, "wave"], [tYuk - 0.1, "presentL"]]), 0.4);
  const face = blend(t, facePick([[a, "excited"], [a + 1.6, "happy"], [tBon, "wow"]]), 0.3);
  return (
    <AbsoluteFill>
      <Stage cam={cam} bg={C.bg}>
        <Lights dir={[2, 6, 6]} />
        <Studio />
        {rise > 0.001 && <GiantMCB t={t} s={s} cover={1 - K(t, tBon, tBon + 0.8)} position={[0.9, 1.2 - (1 - rise) * 3, -0.2]} scale={0.85} rotation={[0, -0.3, 0]} />}
      </Stage>
      <TauSprite t={t} cam={cam} pos={[-0.5, 0, 0.3]} scale={1} keys={[[a, "senyum"], [tYuk - 0.1, "menunjuk", true]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.15} out={tYuk} chip="MAU.TAU.SEMUA" title="Halo, aku Tau! 👋" y={200} />
      <Title t={t} at={tYuk} chip="YUK!" title="Kita bongkar MCB" accent="MCB" y={200} />
    </AbsoluteFill>
  );
};

/* ================================================================ 3 · CABLE — MCB protects the cable */
export const CableScene: React.FC<S> = ({ t }) => {
  const [a, b] = SCENES.cable;
  const tAlat = cue("alat"), tDia = cue("dia", 26), tBatas = cue("batas"), tKeb = cue("kebanyakan"), tPan = cue("panas", 31), tMel = cue("meleleh"), tKeb2 = cue("kebakaran");
  const cam = camPath(t, [
    [a, [0.0, 1.4, 6.3], [0.0, 1.2, 0]],
    [b, [0.0, 1.4, 5.9], [0.0, 1.2, 0]],
  ]);
  const amps = lerp(t, [tBatas, tBatas + 0.8, tKeb, tKeb + 1.2], [0.15, 0.35, 0.35, 1]);
  const heat = K(t, tPan - 0.3, tMel);
  const melt = K(t, tMel, tKeb2);
  const fire = K(t, tKeb2, tKeb2 + 0.6);
  const val = lerp(t, [tBatas, tBatas + 0.8, tKeb, tKeb + 1.2], [2, 4.5, 4.5, 9.5]);
  const pose = blend(t, posePick([[a, "presentL"], [tDia, "magnify"], [tMel, "shock"]]), 0.4);
  const face = blend(t, facePick([[a, "neutral"], [tAlat, "serious"], [tDia, "curious"], [tKeb, "think"], [tMel, "shock"]]), 0.3);
  return (
    <AbsoluteFill>
      <Stage cam={cam} bg={C.bg}>
        <Lights dir={[2, 6, 6]} />
        <Studio />
        <Cable t={t} len={4.4} flow={1} amps={amps} heat={heat} melt={melt} fire={fire} position={[0.2, 1.3, -0.4]} />
      </Stage>
      <TauSprite t={t} cam={cam} pos={[-0.72, 0, 1.6]} scale={0.62} keys={[[a, "menunjuk", true], [tDia, "penasaran"], [tKeb, "mikir"], [tMel, "terkejut"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} chip="PERTAMA" title="MCB melindungi apa?" accent="apa?" y={200} />
      <Row y={430} o={vis(t, tAlat, tBatas - 0.1)}>
        <PopPill t={t} at={tAlat} bg="#fff" color={C.slate}>alat elektronik <span style={{ color: C.red }}>✕</span></PopPill>
        <PopPill t={t} at={tDia} bg={C.teal}>kabel ✓</PopPill>
      </Row>
      <Bar t={t} at={tBatas} value={val} max={10} limit={6} label="arus di kabel" unit="A" limitLabel="batas kabel" fmt={(v) => v.toFixed(1).replace(".", ",")} y={420} />
      <Row y={1040} left={330} o={vis(t, tPan, b)}>
        <PopPill t={t} at={tPan} bg={C.red}>🔥 panas</PopPill>
        <PopPill t={t} at={tMel} bg={C.ink}>isolasi meleleh</PopPill>
        <PopPill t={t} at={tKeb2} bg={C.red}>kebakaran!</PopPill>
      </Row>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- MCB stage (scenes 4 & 5) */
const MPOS: V3 = [0, 1.3, 0];
const W = (p: V3): V3 => [MPOS[0] + p[0], MPOS[1] + p[1], MPOS[2] + p[2]];
const WIDE: [V3, V3] = [[0.5, 1.85, 7.0], [0.4, 1.38, 0]];
const McbStage: React.FC<{ t: number; cam: Cam; s: McbState; pose: Pose; face: Face; extra?: React.ReactNode }> = ({ t, cam, s, pose, face, extra }) => (
  <Stage cam={cam} bg={C.bg}>
    <Lights dir={[2, 6, 6]} />
    <Studio />
    <GiantMCB t={t} s={s} position={MPOS} wires={1.25} />
    {extra}
  </Stage>
);

/* ================================================================ 4 · BIMETAL — thermal trip */
export const Bimetal: React.FC<S> = ({ t }) => {
  const [a, b] = SCENES.bimetal;
  const tNah = cue("nah"), tP1 = cue("pertama", 39), tKep = cue("keping", 40), tDua = cue("dua", 41.5), tSaat = cue("saat", 44), tMem = cue("memuai"), tLeng = cue("melengkung"), tKal = cue("kalau", 48), tArus = cue("arus", 49.5), tBer = cue("beberapa"), tDor = cue("mendorong"), tJ = cue("jeglek", 56);
  const ZOOM: [V3, V3] = [[0.3, 1.1, 3.2], [0.36, 0.95, 0]];
  const cam = camPath(t, [
    [a, ...WIDE],
    [tKep - 0.4, ...WIDE],
    [tKep + 0.5, ...ZOOM],
    [tKal, ...ZOOM],
    [tKal + 0.9, ...WIDE],
    [tBer, ...WIDE],
    [tDor - 0.2, [0.75, 1.2, 3.4], [0.3, 1.05, 0]],
    [b, [0.75, 1.2, 3.5], [0.3, 1.05, 0]],
  ]);
  const demo = lerp(t, [tLeng, tLeng + 0.9, tKal, tKal + 0.6], [0, 0.6, 0.6, 0]);
  const slow = lerp(t, [tArus, tDor + 0.35], [0, 1], (x) => x);
  const bend = Math.max(demo, slow);
  const heat = Math.max(lerp(t, [tSaat, tSaat + 0.6, tKal, tKal + 0.6], [0, 0.8, 0.8, 0]), slow * 0.95);
  const trip = K(t, tJ - 0.05, tJ + 0.12, 0, 1, eIn);
  const s: McbState = {
    ...MCB0, bend: bend * (1 - trip * 0.15), heat: heat * (1 - K(t, tJ + 0.1, tJ + 0.7)), latch: trip, open: trip, on: 1 - trip, flow: 1 - trip, over: K(t, tKal, tArus + 0.5),
    hl: t < tKal ? "bimetal" : "latch", hlK: t < tKal ? vis(t, tKep, tKal) : vis(t, tDor, tJ + 0.8),
  };
  const pose = blend(t, posePick([[a, "pointR"], [tSaat, "think"], [tLeng, "pointR"], [tKal, "count"], [tBer, "think"], [tJ, "cheer"]]), 0.4);
  const face = blend(t, facePick([[a, "happy"], [tSaat, "think"], [tLeng, "aha"], [tKal, "serious"], [tBer, "think"], [tJ - 0.1, "wow"]]), 0.3);
  const tip = bimetalTip(s.bend);
  const base = W([0.45, -0.72, 0]);
  return (
    <AbsoluteFill>
      <McbStage t={t} cam={cam} s={s} pose={pose} face={face} />
      <TauSprite t={t} cam={cam} pos={[1.25, 0, 0.75]} scale={0.92} keys={[[a, "menunjuk"], [tSaat, "mikir"], [tLeng, "menunjuk"], [tKal, "penasaran"], [tBer, "mikir"], [tJ - 0.1, "terkejut"]]} />
      <HeaderFade />
      <Title t={t} at={tNah - 0.1} out={tKep - 0.2} chip="NAH!" title="Ada 2 penjaga di dalam MCB" accent="2" y={200} />
      <Row y={470} o={vis(t, tNah + 0.8, tKep - 0.2)}>
        <PopPill t={t} at={tNah + 0.8} bg={C.ink}>① keping bimetal</PopPill>
        <PopPill t={t} at={tNah + 1.2} bg={C.ink}>② magnet</PopPill>
      </Row>
      <Title t={t} at={tKep} chip="PENJAGA 1" title="Keping bimetal" accent="bimetal" y={200} />
      <Callout t={t} at={tDua} out={tKal} cam={cam} anchor={[base[0] - 0.022, base[1] + 0.2, 0.07]} to={[330, 1180]} color={C.slate} side="l">logam A</Callout>
      <Callout t={t} at={tDua + 0.3} out={tKal} cam={cam} anchor={[base[0] + 0.022, base[1] + 0.25, 0.07]} to={[760, 1180]} color={C.copper} side="r">logam B</Callout>
      <Row y={460} o={vis(t, tMem, tKal)}>
        <PopPill t={t} at={tMem} bg={C.red} size={34}>🔥 B memuai lebih banyak</PopPill>
        <PopPill t={t} at={tLeng} bg={C.yellow} color={C.ink} size={34}>↶ melengkung</PopPill>
      </Row>
      <Row y={460} o={vis(t, tKal, tDor - 0.2)}>
        <PopPill t={t} at={tKal} bg={C.ink} size={34}>terlalu banyak alat → arus berlebih</PopPill>
        <PopPill t={t} at={tBer} bg={C.yellow} color={C.ink} size={34}>⏱ beberapa detik–menit</PopPill>
      </Row>
      <Callout t={t} at={tDor} out={tJ + 1.2} cam={cam} anchor={W([0.22, 0.05, 0.12])} to={[1030, 560]} color={C.yellow} side="l">pengunci</Callout>
      <Jeglek t={t} at={tJ} out={b + 0.5} y={1180} />
      {/* faint glow where bimetal touches the latch */}
      <div style={{ display: "none" }}>{tip[0]}</div>
    </AbsoluteFill>
  );
};

/* ================================================================ 5 · MAGNET — short circuit, coil, arc chute */
export const Magnet: React.FC<S> = ({ t }) => {
  const [a, b] = SCENES.magnet;
  const tKor = cue("korsleting"), tFase = cue("fase"), tBers = cue("bersentuhan"), tMel = cue("melonjak"), tTer = cue("terlalu", 64.5), tKum = cue("kumparan"), tMag = cue("magnet", 69), tSen = cue("menyentak"), tDal = cue("dalam", 72), tPerc = cue("percikan"), tPec = cue("dipecah"), tRu = cue("ruang");
  const COIL: [V3, V3] = [[-0.1, 1.9, 3.7], [-0.22, 1.5, 0]];
  const ARC: [V3, V3] = [[-0.1, 1.35, 3.3], [-0.3, 1.0, 0]];
  const cam = camPath(t, [
    [a, ...WIDE],
    [tKum - 0.5, ...WIDE],
    [tKum + 0.4, ...COIL],
    [tDal + 0.3, ...COIL],
    [tDal + 1.4, ...WIDE],
    [tPerc - 0.2, ...WIDE],
    [tPerc + 0.6, ...ARC],
    [b, ...ARC],
  ]);
  const spike = K(t, tBers, tBers + 0.25, 0, 1, eOut);
  const trip = K(t, tSen, tSen + 0.1, 0, 1, eIn);
  const s: McbState = {
    ...MCB0,
    flow: (1 - trip) * 1, over: spike, coil: Math.max(spike * 0.4, K(t, tKum, tMag + 0.3)) * (1 - K(t, tSen + 0.4, tSen + 1.2)),
    plunger: trip * (1 - K(t, tSen + 1.5, tSen + 2.5) * 0.4), latch: trip, open: trip, on: 1 - trip,
    arc: Math.max(lerp(t, [tSen + 0.02, tSen + 0.08, tSen + 0.35], [0, 1, 0]), lerp(t, [tPerc, tPerc + 0.3, tPec + 0.9, tRu + 0.6], [0, 1, 1, 0])),
    arcMove: K(t, tPec, tPec + 1.0, 0, 1, (x) => x),
    hl: t < tSen + 1 ? "coil" : "chute", hlK: t < tSen + 1 ? vis(t, tKum, tSen + 0.6) : vis(t, tRu, b),
  };
  const shortK = vis(t, tFase - 0.2, tKum - 0.3);
  const pose = blend(t, posePick([[a, "pointR"], [tBers, "shock"], [tTer, "shrug"], [tKum, "pointR"], [tSen + 0.2, "cheer"], [tPerc, "pointR"]]), 0.3);
  const face = blend(t, facePick([[a, "serious"], [tBers, "shock"], [tTer, "confused"], [tKum, "curious"], [tSen, "wow"], [tPerc, "curious"], [tRu, "aha"]]), 0.25);
  return (
    <AbsoluteFill>
      <McbStage t={t} cam={cam} s={s} pose={pose} face={face} extra={shortK > 0.01 ? <ShortWires t={t} k={shortK} touch={K(t, tBers - 0.25, tBers + 0.1)} /> : null} />
      <TauSprite t={t} cam={cam} pos={[1.25, 0, 0.75]} scale={0.92} keys={[[a, "menunjuk"], [tBers, "terkejut"], [tTer, "penasaran"], [tKum, "menunjuk"], [tSen, "terkejut"], [tPerc, "menunjuk"], [tRu, "senyum"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.2} out={tKum - 0.2} chip="PENJAGA 2" title="Untuk korsleting" accent="korsleting" y={200} />
      <Row y={470} o={vis(t, tFase, tMel - 0.1)}>
        <PopPill t={t} at={tFase} bg={C.red} size={34}>kabel fase</PopPill>
        <PopPill t={t} at={tFase + 0.3} bg={C.blue} size={34}>kabel netral</PopPill>
        <PopPill t={t} at={tBers} bg={C.yellow} color={C.ink} size={34}>⚡ bersentuhan!</PopPill>
      </Row>
      <Row y={470} o={vis(t, tMel, tKum - 0.2)}>
        <PopPill t={t} at={tMel} bg={C.red} size={34}>arus melonjak berlipat-lipat</PopPill>
        <PopPill t={t} at={tTer} bg="#fff" color={C.ink} size={34}>🐢 bimetal terlalu lambat</PopPill>
      </Row>
      <Title t={t} at={tKum} out={tPerc - 0.2} chip="PENJAGA 2" title="Kumparan jadi magnet" accent="magnet" y={200} />
      <Callout t={t} at={tKum + 0.2} out={tSen + 1.2} cam={cam} anchor={W([-0.53, 0.55, 0.1])} to={[90, 640]} color={C.yellow} side="r">kumparan</Callout>
      <Callout t={t} at={tSen} out={tPerc - 0.3} cam={cam} anchor={W([-0.38, 0.22, 0.1])} to={[1010, 700]} color={C.ink} side="l">pendorong</Callout>
      <Row y={470} o={vis(t, tDal, tPerc - 0.2)}><PopPill t={t} at={tDal} bg={C.ink} size={44}>⏱ &lt; 0,1 detik</PopPill></Row>
      <Jeglek t={t} at={tSen} out={tSen + 1.3} y={1180} size={130} />
      <Title t={t} at={tPerc} chip="PERCIKAN API" title="Dipecah & dipadamkan" accent="dipadamkan" y={200} />
      <Callout t={t} at={tRu} out={b + 0.5} cam={cam} anchor={W([-0.24, -0.36, 0.15])} to={[1030, 1180]} color={C.yellow} side="l" size={32}>ruang pemadam busur api</Callout>
    </AbsoluteFill>
  );
};
/** fase (red) and netral (blue) wires whose bare ends touch → spark */
const ShortWires: React.FC<{ t: number; k: number; touch: number }> = ({ t, k, touch }) => {
  const gap = (1 - touch) * 0.35;
  const y = 1.0, z = 1.4, x0 = -0.1;
  return (
    <group scale={k} position={[x0, y, z]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (0.42 + gap / 2), 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.055, 0.055, 0.7, 16]} /><meshStandardMaterial color={s < 0 ? C.red : C.blue} roughness={0.5} /></mesh>
          <mesh position={[-s * 0.39, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.1, 12]} /><meshStandardMaterial color={C.copper} metalness={0.5} roughness={0.3} /></mesh>
        </group>
      ))}
      {touch > 0.9 && <Glow position={[0, 0, 0.1]} color={C.yellow} o={0.6 + 0.4 * Math.sin(t * 40)} s={0.9 + 0.3 * Math.sin(t * 23)} />}
      {touch > 0.9 && <Glow position={[0, 0, 0.12]} color="#ffffff" o={0.7} s={0.35} />}
    </group>
  );
};

/* ================================================================ 6 · POWER — household limit */
const AC2: V3 = [-0.5, 2.05, -1.42];
export const Power: React.FC<S> = ({ t }) => {
  const [a, b] = SCENES.power;
  const tMCB = cue("mcb", 81), tPem = cue("pembatas"), tRum = cue("rumah", 84), tSet = cue("setrika", 88), tRice = cue("rice", 90), tDisp = cue("dispenser"), tAC = cue("ac", 94), tTot = cue("totalnya"), tApa = cue("apalagi"), tMel = cue("melonjak", 102);
  const tTrip = tMel + 0.75;
  const cam = camPath(t, [
    [a, [1.7, 1.35, 2.6], [1.25, 1.25, -1.45]],
    [tRum - 0.3, [1.7, 1.35, 2.5], [1.25, 1.25, -1.45]],
    [tSet - 0.2, [0.1, 1.45, 6.4], [0.1, 1.25, -0.9]],
    [b, [0.1, 1.45, 6.2], [0.1, 1.25, -0.9]],
  ]);
  const watts = lerp(t, [tSet, tSet + 0.4], [0, 350]) + lerp(t, [tRice, tRice + 0.4], [0, 400]) + lerp(t, [tDisp, tDisp + 0.4], [0, 350]) + lerp(t, [tAC, tAC + 0.4], [0, 400]);
  const surge = lerp(t, [tMel, tMel + 0.25, tMel + 0.6], [0, 700, 0]);
  const off = t >= tTrip ? 0 : 1;
  const pose = blend(t, posePick([[a, "presentL"], [tRum, "count"], [tTot, "shrug"], [tApa, "think"], [tTrip, "shock"]]), 0.35);
  const face = blend(t, facePick([[a, "curious"], [tRum, "think"], [tTot, "confused"], [tApa, "serious"], [tTrip, "shock"]]), 0.3);
  return (
    <AbsoluteFill>
      <Stage cam={cam} bg={C.bg}>
        <Lights dir={[2, 6, 6]} />
        <Room t={t} ac={K(t, tAC, tAC + 0.3) * off} iron={K(t, tSet, tSet + 0.3) * off} rice={K(t, tRice, tRice + 0.3) * off} disp={K(t, tDisp, tDisp + 0.3) * off} meterOn={off} meterGlow={vis(t, tMCB, tRum)} acPos={AC2} />
      </Stage>
      <TauSprite t={t} cam={cam} pos={[0.8, 0, 1.85]} scale={0.5} keys={[[a, "penasaran"], [tRum, "mikir"], [tTot, "penasaran"], [tApa, "mikir"], [tTrip, "terkejut"]]} o={K(t, tSet - 0.4, tSet)} />
      <Dark k={K(t, tTrip, tTrip + 0.08) * 0.75} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} chip="DI RUMAH" title="MCB juga pembatas daya" accent="pembatas" y={200} />
      <Callout t={t} at={tPem} out={tRum + 0.2} cam={cam} anchor={[meterMCB[0], meterMCB[1], meterMCB[2] + 0.05]} to={[260, 1180]} color={C.yellow} size={36}>MCB pembatas</Callout>
      <Bar t={t} at={tRum} value={watts + surge} max={2400} limit={1300} label="dipakai bersamaan" unit="W" limitLabel="1.300 VA ≈ 1.300 W" y={440} />
      <Tag t={t} at={tSet} out={tTrip} cam={cam} p={ROOM.iron} dy={-80} bg={C.ink}>350 W</Tag>
      <Tag t={t} at={tRice} out={tTrip} cam={cam} p={[ROOM.rice[0], ROOM.rice[1] + 0.45, ROOM.rice[2]]} dy={-60} bg={C.ink}>400 W</Tag>
      <Tag t={t} at={tDisp} out={tTrip} cam={cam} p={[ROOM.disp[0], 1.5, ROOM.disp[2]]} dy={-40} bg={C.ink}>350 W</Tag>
      <Tag t={t} at={tAC} out={tTrip} cam={cam} p={AC2} dy={70} bg={C.ink}>AC ½ PK ±400 W</Tag>
      <Row y={1185} o={vis(t, tTot, tTrip)}>
        <PopPill t={t} at={tTot} bg={C.red}>1.500 W &gt; 1.300 ✕</PopPill>
        <PopPill t={t} at={tMel} bg={C.yellow} color={C.ink}>⚡ lonjakan kompresor</PopPill>
      </Row>
      <Jeglek t={t} at={tTrip} out={b + 0.5} y={1060} />
    </AbsoluteFill>
  );
};

/* ================================================================ 7 · TIPS */
export const Tips: React.FC<S> = ({ t }) => {
  const [a, b] = SCENES.tips;
  const t1 = cue("satu", 105), tNaik = cue("naikkan"), t2 = cue("dua", 109), tTur = cue("turun", 112), tKor = cue("korsleting", 114), tJan = cue("jangan", 115), tPang = cue("panggil"), t3 = cue("tiga", 117), tGan = cue("mengganjal"), tLeb = cue("lebih", 121), tBut = cue("butuh"), tAju = cue("ajukan");
  const cam = camPath(t, [
    [a, [1.0, 1.55, 3.8], [1.15, 1.45, -1.45]],
    [b, [1.0, 1.55, 3.5], [1.15, 1.45, -1.45]],
  ]);
  // lever: off → up at "naikkan" → (case 2) up at t2+1 then drops at "turun"
  const lever = Math.max(K(t, tNaik, tNaik + 0.3), 0) * (1 - K(t, t2 - 0.2, t2)) + K(t, t2 + 1.0, t2 + 1.3) * (1 - K(t, tTur, tTur + 0.08)) + K(t, t3, t3 + 0.4);
  const lightsOn = Math.max(K(t, tNaik, tNaik + 0.3) * (1 - K(t, t2 - 0.2, t2)), K(t, t3, t3 + 0.4));
  const pose = blend(t, posePick([[a, "presentL"], [t2, "pointL"], [tKor, "shock"], [tJan, "stop"], [tPang, "presentR"], [t3, "stop"], [tBut, "point"]]), 0.35);
  const face = blend(t, facePick([[a, "happy"], [t2, "curious"], [tKor, "shock"], [tJan, "serious"], [t3, "serious"], [tBut, "aha"]]), 0.3);
  const tape = vis(t, tGan, tLeb + 0.6);
  return (
    <AbsoluteFill>
      <Stage cam={cam} bg={C.bg}>
        <Lights dir={[2, 6, 6]} />
        <Room t={t} ac={0} iron={0} rice={0} disp={0} meterOn={lever} meterGlow={vis(t, tNaik - 0.6, tNaik + 1) + vis(t, tTur - 0.4, tKor + 0.4)} />
        <MeterTape tape={tape} />
        {t >= tBut && <Bulb glow={K(t, tBut, tBut + 0.4)} position={[0.5, 2.0, -0.15]} scale={pop(t, tBut, 0.4) * 0.8} />}
      </Stage>
      <TauSprite t={t} cam={cam} pos={[1.6, 0, -0.25]} scale={0.8} keys={[[a, "menunjuk"], [tKor, "terkejut"], [tJan, "menunjuk"], [tPang, "senyum"], [t3, "mikir"], [tBut, "menunjuk"]]} />
      <Dark k={0.7 * (1 - lightsOn)} />
      <HeaderFade />
      <Title t={t} at={a + 0.1} chip="TIPS" title="Kalau listrik jeglek" accent="jeglek" y={200} />
      <Steps t={t} y={420} items={[
        [t1, "1", <>Matikan sebagian alat, baru naikkan MCB</>, C.teal],
        [t2, "2", <>Langsung turun lagi? Korsleting → panggil teknisi</>, C.red],
        [t3, "3", <>Jangan ganjal / ganti MCB lebih besar</>, C.ink],
      ]} />
      <Jeglek t={t} at={tTur} out={tKor + 0.6} y={1270} size={120} />
      <Row y={1270} o={vis(t, tPang, t3 - 0.1)}><PopPill t={t} at={tPang} bg={C.ink}>📞 panggil teknisi listrik</PopPill></Row>
      <Row y={1270} o={vis(t, tGan + 0.2, tBut - 0.1)}>
        <PopPill t={t} at={tGan + 0.2} bg={C.red}>diganjal ✕</PopPill>
        <PopPill t={t} at={tLeb} bg={C.red}>MCB lebih besar ✕</PopPill>
      </Row>
      <Row y={1270} o={vis(t, tAju, b)}><PopPill t={t} at={tAju} bg={C.teal}>✓ tambah daya resmi</PopPill></Row>
    </AbsoluteFill>
  );
};
/** tape wedge stuck over the meter MCB lever ("diganjal") */
const MeterTape: React.FC<{ tape: number }> = ({ tape }) => (
  <group position={[meterMCB[0], meterMCB[1], meterMCB[2] + 0.005]}>
    {tape > 0.01 && (
      <mesh position={[0, 0.06, 0.1]} rotation={[0, 0, 0.25]} scale={[tape, 1, 1]}>
        <boxGeometry args={[0.24, 0.05, 0.02]} />
        <meshStandardMaterial color="#e8d36a" roughness={0.7} />
      </mesh>
    )}
  </group>
);

/* ================================================================ 8 · OUTRO */
export const Outro: React.FC<S> = ({ t }) => {
  const [a] = SCENES.outro;
  const tItu = cue("itu", 128.5), tRum = cue("rumahmu", 131), tSim = cue("simpan"), tFol = cue("follow");
  const cam = { pos: [0.5, 1.55, 6.8] as V3, look: [0.5, 1.05, 0] as V3 };
  const pose = blend(t, posePick([[a, "presentL"], [tRum, "count"], [tFol, "wave"]]), 0.4);
  const face = blend(t, facePick([[a, "happy"], [tRum, "curious"], [tSim, "happy"], [tFol, "excited"]]), 0.3);
  return (
    <AbsoluteFill>
      <Stage cam={cam} bg={C.bg}>
        <Lights dir={[2, 6, 6]} />
        <Studio />
        <GiantMCB t={t} s={{ ...MCB0, flow: 1 }} position={[1.0, 1.3, -0.3]} scale={0.75} rotation={[0, -0.35, 0]} />
        <Glow position={[1.0, 1.3, 0.3]} color={C.teal} o={vis(t, tItu, 1e9) * 0.2} s={2.4} />
      </Stage>
      <TauSprite t={t} cam={cam} pos={[-0.2, 0, 0.5]} scale={1} keys={[[a, "menunjuk", true], [tRum, "penasaran"], [tFol, "senyum"]]} />
      <HeaderFade />
      <Title t={t} at={a + 0.15} chip="INGAT!" title="Jeglek bukan musuhmu" accent="Jeglek" y={200} />
      <Row y={445} o={vis(t, tItu, tRum - 0.1)}><PopPill t={t} at={tItu} bg={C.teal} size={40}>✓ tanda MCB sedang bekerja</PopPill></Row>
      <div style={{ position: "absolute", left: 400, right: 30, top: 1120, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <PopPill t={t} at={tRum} bg="#fff" color={C.ink}>💬 rumahmu berapa VA?</PopPill>
        <PopPill t={t} at={tSim} bg={C.yellow} color={C.ink}>💾 simpan buat jaga-jaga</PopPill>
        <PopPill t={t} at={tFol} bg={C.red} size={32}>+ Follow @mau.tau.semua</PopPill>
      </div>
    </AbsoluteFill>
  );
};

// keep tree-shaking quiet about helpers only used in some builds
export const _unused = { eBack, on, THREE };
