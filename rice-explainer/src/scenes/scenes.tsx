import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage } from "../three/Stage";
import { Lights } from "../three/parts";
import { RiceFill, Steam as SteamFx, CutSolid, Clock, DigitalCooker, FERRITE, Grain, HotPlate, LEVER, POT, PotAlone, RiceBowl, RiceCooker, thermo, V3 } from "../three/rice";
import { C, SCENES, cue, eIn, eSoft, lerp, on, pop } from "../lib";
import { HeaderFade, Halftone, Title } from "../fx";
import { Big, Callout, Lamps, Pill, Steps, Thermo, camPath, project, vis } from "../ui";
import { TauSprite } from "../tauSprite";

const Floor: React.FC<{ color?: string }> = ({ color = "#f1dfd0" }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
    <planeGeometry args={[80, 80]} />
    <meshStandardMaterial color={color} />
  </mesh>
);

/* camera set-ups (portrait 1080×1920, fov 40) */
const WIDE: [V3, V3] = [[0.12, 1.1, 7.0], [0.12, 0.54, 0]]; // whole cut-away incl. lever knob
const POTV: [V3, V3] = [[0.0, 1.25, 4.1], [0.0, 0.5, 0]]; // pot, water and rice
const SENS: [V3, V3] = [[0.1, 0.62, 2.35], [0.1, 0.3, 0]]; // thermostat close-up
/** zoom out (z) and slide the set-up sideways so the object sits in the half opposite Tau.
 *  side = +1 → Tau on the right (objects move left), -1 → Tau on the left. */
const mv = ([p, l]: [V3, V3], side: number, zz?: number, px = 245): [V3, V3] => {
  const d0 = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
  const z = zz ?? (d0 < 3 ? 1.25 : d0 < 5 ? 1.45 : 1.6); // wide shots need more room to fit in half the frame
  const d = [(p[0] - l[0]) * z, (p[1] - l[1]) * z, (p[2] - l[2]) * z];
  const dx = side * 0.2047 * Math.hypot(d[0], d[1], d[2]) * (px / 540);
  return [[l[0] + d[0] + dx, l[1] + d[1], l[2] + d[2]], [l[0] + dx, l[1], l[2]]];
};
/** Tau has his own fixed virtual camera, so close-ups of the cooker never blow him up */
const TAU_CAM = { pos: [0, 1.45, 6.0] as V3, look: [0, 1.3, 0] as V3, fov: 40 };
const TX = 0.95, TS = 0.86;
const TauR: React.FC<{ t: number; keys: [number, any][] }> = ({ t, keys }) => <TauSprite face="l" t={t} cam={TAU_CAM} pos={[TX, 0, 0.45]} scale={TS} keys={keys} />;
const TauL: React.FC<{ t: number; keys: [number, any][] }> = ({ t, keys }) => <TauSprite face="r" t={t} cam={TAU_CAM} pos={[-TX, 0, 0.45]} scale={TS} keys={keys} />;
const k = (w: string, after = 0, d = 0.1): number => cue(w, after) - d;
const cam = (t: number, keys: [number, [V3, V3]][], side = 0, z?: number, px?: number) => {
  const c = camPath(t, keys.map(([k, pl]) => { const [p, l] = side ? mv(pl, side, z, px) : pl; return [k, p, l] as [number, V3, V3]; }));
  return { pos: c.pos, look: c.look, fov: 40 };
};
const OFF = LEVER.off, ONA = LEVER.on;

/** "KLIK!" burst at a screen position */
const Klik: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const k = lerp(t, [at, at + 0.35], [0, 1], eSoft), o = lerp(t, [at + 0.9, at + 1.4], [1, 0]);
  if (t < at || o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: o }}>
      <svg width={420} height={420} style={{ position: "absolute", left: -210, top: -210 }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2, r0 = 60 + 40 * k, r1 = 90 + 110 * k;
          return <line key={i} x1={210 + Math.cos(a) * r0} y1={210 + Math.sin(a) * r0} x2={210 + Math.cos(a) * r1} y2={210 + Math.sin(a) * r1} stroke={C.orange} strokeWidth={10} strokeLinecap="round" />;
        })}
      </svg>
      <div style={{ position: "relative", fontFamily: "Rubik", fontWeight: 900, fontSize: 120, color: C.orange, WebkitTextStroke: "6px #fff", paintOrder: "stroke", transform: `scale(${pop(t, at, 0.35)}) rotate(-6deg)`, whiteSpace: "nowrap", textShadow: "0 10px 24px rgba(160,60,10,.3)" }}>KLIK!</div>
    </div>
  );
};

/* ===================== 1 · HOOK ===================== */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const tTimer = cue("timer"), tKam = cue("kamera"), tOtak = cue("otak"), tTahu = cue("tahu", 6), tRah = cue("rahasianya"), tMag = cue("magnet", 10);
  const opening = lerp(t, [tRah, tRah + 1.6], [0, 1], eSoft);
  const c = cam(t, [[0, [[0.35, 1.7, 7.4], [0, 0.62, 0]]], [tRah - 0.3, [[-0.2, 1.6, 7.2], [0, 0.62, 0]]], [tRah + 1.6, WIDE], [tMag + 0.2, WIDE], [tMag + 1.3, SENS]], 1);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#f6ece3">
        <Lights dir={[3, 7, 6]} />
        <Floor />
        <RiceCooker t={t} cut={opening} turn={1 - opening} lever={OFF} heat={0} water={0.66} rice={0.585} rotation={[0, (1 - opening) * Math.sin(t * 0.6) * 0.12, 0]} magnetGlow={on(t, tMag, 0.4)} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={0.15} chip="KOK BISA?" title="Rice cooker tahu nasi matang dari mana?" accent="matang" y={170} />
      <TauR t={t} keys={[[0, "penasaran"], [k("apalagi"), "bingung"], [k("tapi"), "penasaran"], [k("rahasianya"), "menemukan-ide"], [k("magnet", 10), "menganalisis"]]} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 560, display: "flex", justifyContent: "center", gap: 18, opacity: vis(t, tTimer - 0.2, tRah) }}>
        {[[tTimer, "⏱ timer"], [tKam, "📷 kamera"], [tOtak, "🧠 otak"]].map(([at, s], i) => (
          <div key={i} style={{ opacity: on(t, at as number, 0.3), transform: `scale(${pop(t, at as number)})` }}>
            <Pill bg="rgba(255,250,244,.97)" color={C.ink} size={38}>{s as string} <span style={{ color: C.red }}>✕</span></Pill>
          </div>
        ))}
      </div>
      <Big t={t} at={tTahu} out={tRah} y={440} size={70}><span style={{ color: C.orange }}>tapi selalu tahu?</span></Big>
      <Callout t={t} at={tMag + 0.4} cam={c} anchor={[0, thermo(OFF).magBottom + 0.05, 0.09]} to={[70, 1230]} side="r" color={C.red}>🧲 magnet kecil</Callout>
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 2 · PRESS: lever, magnet, ferrite ===================== */
export const Press: React.FC<{ t: number }> = ({ t }) => {
  const tTekan = cue("menekan"), tTuas = cue("tuas"), tMag = cue("magnet", 15.5), tNempel = cue("menempel"), tKeping = cue("keping"), tSaklar = cue("saklar"), tPemanas = cue("pemanas", 23);
  const a = lerp(t, [tTuas - 0.1, tTuas + 0.35], [OFF, ONA], eSoft);
  const heat = lerp(t, [tPemanas - 0.2, tPemanas + 0.8], [0, 1]);
  const c = cam(t, [[SCENES.press[0], WIDE], [tMag - 0.3, WIDE], [tMag + 0.7, SENS], [tSaklar - 0.9, SENS], [tSaklar + 0.1, WIDE]], -1);
  const knob = project(c, thermo(a).knob);
  const hand = vis(t, tTekan - 0.3, tTuas + 0.9);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#f6ece3">
        <Lights dir={[3, 7, 6]} />
        <Floor />
        <RiceCooker t={t} cut={1} lever={a} heat={heat} water={0.66} rice={0.585} magnetGlow={vis(t, tNempel, tSaklar) * 0.9} cook={on(t, tTuas, 0.2)} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={SCENES.press[0] + 0.2} chip="MULAI MASAK" title="Tuas ditekan, magnet naik" accent="magnet" y={170} />
      <TauL t={t} keys={[[SCENES.press[0] - 0.3, "menganalisis"], [k("selama", 20), "menemukan-ide"], [k("saklar", 22), "oh-begitu"], [k("pemanas", 23), "senyum"]]} />
      {/* finger pressing the lever */}
      <div style={{ position: "absolute", left: knob[0] - 45, top: knob[1] - 150 + lerp(t, [tTekan, tTuas + 0.35], [-40, 0], eSoft), fontSize: 90, opacity: hand }}>👇</div>
      <Callout t={t} at={tTuas + 0.2} out={tMag - 0.2} cam={c} anchor={thermo(a).knob} to={[1040, 1250]} side="l" color={C.orange}>tuas masak</Callout>
      <Callout t={t} at={tMag + 0.7} out={tSaklar - 0.9} cam={c} anchor={[0, thermo(a).magBottom + 0.05, 0.09]} to={[1040, 1250]} side="l" color={C.red}>🧲 magnet naik</Callout>
      <Callout t={t} at={tKeping} out={tSaklar - 0.9} cam={c} anchor={[0, FERRITE[1], 0.1]} to={[1030, 540]} side="l" color="#6d5a4d">keping logam khusus</Callout>
      <div style={{ position: "absolute", left: 420, right: 20, top: 1150, textAlign: "center", opacity: vis(t, tNempel, tSaklar - 0.9), transform: `scale(${pop(t, tNempel)})` }}>
        <Pill bg="#3aa56b" size={40}>✓ menempel</Pill>
      </div>
      <Callout t={t} at={tSaklar + 0.1} cam={c} anchor={[LEVER.pivot[0] + 0.25, thermo(a).knob[1] + 0.06, 0.04]} to={[1040, 1250]} side="l" color={C.orange}>saklar tertahan ✓</Callout>
      <Callout t={t} at={tPemanas} cam={c} anchor={[-0.4, 0.4, 0.01]} to={[1040, 1340]} side="l" color={C.red}>🔥 pemanas</Callout>
      <Lamps t={t} at={tSaklar + 0.2} warm={0} y={490} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 3 · BOIL: held at 100 °C ===================== */
export const Boil: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.boil[0], tDidih = cue("mendidih"), tTahan = cue("tertahan", 31), tPanas = cue("panas", 34), tUap = cue("uap"), tBukan = cue("bukan"), tBeras = cue("beras", 40), tNasi = cue("nasi", 42);
  const temp = lerp(t, [t0, tDidih + 0.3], [72, 100]);
  const boil = on(t, tDidih - 0.3, 1.2);
  const swell = lerp(t, [tBeras, tNasi + 0.8], [0, 1]);
  const c = cam(t, [[t0, [[0.0, 1.35, 4.4], [0, 0.52, 0]]], [tBeras, POTV], [SCENES.boil[1], [[0.0, 1.2, 3.8], [0, 0.52, 0]]]], 1);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#f6ece3">
        <Lights dir={[3, 7, 6]} />
        <Floor />
        <RiceCooker t={t} cut={1} lever={ONA} heat={1} cook={1} water={0.66 + swell * 0.035} rice={0.585 + swell * 0.11} swell={swell} cooked={swell * 0.75} bubbles={boil} steam={on(t, tDidih + 0.4, 1.5)} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="SAAT MENDIDIH" title="Suhu tertahan di 100°C" accent="100°C" y={170} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", gap: 16, alignItems: "center" }}>
        <div style={{ opacity: on(t, tPanas, 0.3), transform: `scale(${pop(t, tPanas)})` }}><Pill bg={C.red} size={40}>🔥 panas</Pill></div>
        <div style={{ opacity: on(t, tUap - 0.2, 0.3), fontFamily: "Rubik", fontWeight: 900, fontSize: 48, color: C.ink }}>→</div>
        <div style={{ opacity: on(t, tUap - 0.2, 0.3), transform: `scale(${pop(t, tUap - 0.2)})` }}><Pill bg={C.coldD} size={40}>💨 uap</Pill></div>
        <div style={{ opacity: on(t, tBukan, 0.3), transform: `scale(${pop(t, tBukan)})` }}><Pill bg="rgba(255,250,244,.97)" color={C.ink} size={36}>bukan suhu <span style={{ color: C.red }}>✕</span></Pill></div>
      </div>
      <TauR t={t} keys={[[t0 - 0.3, "menganalisis"], [k("di", 28.5), "menemukan-ide"], [k("selama", 29.7), "berpikir"], [k("suhunya"), "oh-begitu"], [k("panas", 34), "menganalisis"], [k("bukan", 37), "menemukan-ide"], [k("sementara"), "oh-begitu"], [k("nasi", 42.5), "senyum"]]} />
      <Thermo t={t} at={t0 + 0.4} value={temp} y={1215} l={30} r={440} label={t > tTahan ? <span>🔒 tertahan</span> : t > tDidih ? "mendidih" : "memanas"} />
      <Callout t={t} at={tBeras} cam={c} anchor={[-0.25, 0.62, 0.0]} to={[50, 1110]} side="r" color={C.orange}>beras menyerap air</Callout>
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 4 · CLICK: water gone -> Curie -> klik ===================== */
export const Click: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.click[0], tHabis = cue("habis", 45), tMenguap = cue("menguap"), tMakin = cue("makin"), tDerajat = cue("derajat", 52), tKeping = cue("keping", 53), tBerhenti = cue("berhenti");
  const tMagnet = cue("magnet", 58), tCurie = cue("curie"), tLepas = cue("lepas"), tPegas = cue("pegas"), tKlik = cue("klik", 64), tTuas = cue("tuas", 65), tPemanas = cue("pemanas", 66.5), tLampu = cue("lampu"), tWarm = cue("warm", 68.5);
  const water = lerp(t, [tHabis - 0.4, tMenguap + 0.7], [0.695, 0.43]);
  const bar = lerp(t, [tMakin - 0.4, tDerajat + 0.4], [100, 122]);
  const fh = lerp(t, [tMakin, tBerhenti], [0, 1]);
  const a = t < tLepas ? ONA : t < tPegas ? lerp(t, [tLepas, tLepas + 0.3], [ONA, ONA + 0.035]) : lerp(t, [tPegas, tKlik], [ONA + 0.035, OFF], eIn);
  const heat = lerp(t, [tPemanas - 0.2, tPemanas + 0.6], [1, 0]);
  const shake = t > tKlik && t < tKlik + 0.35 ? Math.sin(t * 90) * 0.012 * (1 - (t - tKlik) / 0.35) : 0;
  const c0 = cam(t, [[t0, POTV], [tKeping - 0.4, POTV], [tKeping + 0.6, SENS], [tPegas - 0.5, SENS], [tPegas + 0.6, WIDE]], -1);
  const c = { ...c0, pos: [c0.pos[0] + shake, c0.pos[1] + shake, c0.pos[2]] as V3 };
  const knob = project(c, thermo(a).knob);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#f6ece3">
        <Lights dir={[3, 7, 6]} />
        <Floor />
        <RiceCooker t={t} cut={1} lever={a} heat={heat} cook={t < tWarm ? 1 : 0} warm={t < tWarm ? 0 : 1} ferriteHeat={fh} water={water} rice={0.695} swell={1} cooked={lerp(t, [t0, tMenguap], [0.75, 1])}
          bubbles={lerp(t, [tHabis, tMenguap + 0.5], [1, 0])} steam={lerp(t, [tMenguap, tMakin + 1], [1, 0])} magnetGlow={vis(t, t0, tLepas) * 0.7} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="SAAT AIR HABIS" title="Magnet lepas, klik!" accent="klik!" y={170} />
      <TauL t={t} keys={[[t0 - 0.3, "menganalisis"], [k("tidak", 47), "menemukan-ide"], [k("makin"), "terkejut"], [k("dan", 53.3), "penasaran"], [k("kalau", 55.5), "berpikir"], [k("titik", 58.3), "menemukan-ide"], [k("magnetnya"), "menganalisis"], [k("klik", 64.5), "terkejut"], [k("tuas", 65.5), "oh-begitu"], [k("lampu", 68), "senyum"]]} />
      <Thermo t={t} at={t0 + 0.3} out={tPegas - 0.4} value={Math.max(100, bar)} over={bar > 100.5} y={1215} l={420} r={30} label={t > tMakin ? <span style={{ color: C.red }}>naik terus ↑</span> : "air habis"} />
      <Callout t={t} at={tHabis} out={tKeping - 0.4} cam={c} anchor={[-0.3, 0.47, 0.0]} to={[625, 1110]} side="r" color={C.coldD}>💧 air habis</Callout>
      <Callout t={t} at={tKeping + 0.6} out={tPegas - 0.5} cam={c} anchor={[0, FERRITE[1], 0.1]} to={[1030, 540]} side="l" color={C.red}>keping logam makin panas</Callout>
      <div style={{ position: "absolute", left: 400, right: 10, top: 1100, textAlign: "center", opacity: vis(t, tBerhenti - 0.2, tPegas - 0.5), transform: `scale(${pop(t, tBerhenti - 0.2)})` }}>
        <Pill bg={C.ink} size={34}>🧲 tak bisa ditarik magnet <span style={{ color: C.red }}>✕</span></Pill>
      </div>
      <div style={{ position: "absolute", left: 400, right: 10, top: 640, textAlign: "center", opacity: vis(t, tCurie - 0.3, tPegas - 0.5), transform: `scale(${pop(t, tCurie - 0.3)})` }}><Pill bg={C.red} size={56}>🔥 titik Curie</Pill></div>
      <Callout t={t} at={tPegas + 0.3} out={tPemanas} cam={c} anchor={[0.2, 0.09, 0.03]} to={[1040, 1330]} side="l" color="#6d5a4d">pegas menarik ↓</Callout>
      <Klik t={t} at={tKlik} x={knob[0] - 120} y={knob[1] - 150} />
      <Callout t={t} at={tTuas} cam={c} anchor={thermo(a).knob} to={[1040, 1190]} side="l" color={C.orange}>tuas terangkat ↑</Callout>
      <Callout t={t} at={tPemanas} cam={c} anchor={[-0.4, 0.4, 0.01]} to={[1040, 1330]} side="l" color="#6d5a4d">pemanas mati</Callout>
      <Lamps t={t} at={tLampu - 0.3} warm={on(t, tWarm, 0.2)} y={490} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 5 · REVEAL ===================== */
export const Reveal: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.reveal[0], tYang = cue("yang", 73), tAir = cue("airnya", 75);
  const c = cam(t, [[t0, WIDE]], 1);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#f6ece3">
        <Lights dir={[3, 7, 6]} />
        <Floor />
        <RiceCooker t={t} cut={1} lever={OFF} heat={0} warm={1} water={0} rice={0.695} swell={1} cooked={1} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="JADI SEBENARNYA" title="Dia nggak tahu" accent="nggak" y={170} />
      <TauR t={t} keys={[[t0 - 0.3, "menemukan-ide"], [k("yang", 73), "penasaran"], [k("airnya", 75), "menemukan-ide"]]} />
      <Big t={t} at={tYang} y={415} size={46}>Yang dia tahu cuma satu:</Big>
      <Big t={t} at={tAir - 0.1} y={470} size={76}><span style={{ color: C.coldD }}>💧</span> <span style={{ color: C.orange }}>airnya habis</span></Big>
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 6 · WARM + DIGITAL ===================== */
export const Warm: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.warm[0], t65 = cue("65"), tDig = cue("digital"), tSensor = cue("sensor"), tChip = cue("chip"), tPrinsip = cue("prinsip");
  const temp = lerp(t, [t0 + 0.6, t65 + 0.2], [100, 65]);
  const DX = 4.4;
  const c = cam(t, [[t0, WIDE], [tDig - 1.1, WIDE], [tDig + 0.2, [[DX, 1.25, 6.4], [DX, 0.42, 0]]]], -1);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#f6ece3">
        <Lights dir={[3, 7, 6]} />
        <Floor />
        <RiceCooker t={t} cut={1} lever={OFF} heat={0.18 + 0.1 * Math.sin(t * 2.2)} warm={1} water={0} rice={0.695} swell={1} cooked={1} />
        <DigitalCooker t={t} position={[DX, 0.03, 0]} rotation={[0, -0.15, 0]} lcd="65°" />
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} out={tDig - 0.8} chip="MODE WARM" title="Hangat di ±65°C" accent="±65°C" y={170} />
      <Title t={t} at={tDig - 0.6} chip="VERSI DIGITAL" title="Pakai sensor + chip" accent="chip" y={170} />
      <TauL t={t} keys={[[t0 - 0.3, "oh-begitu"], [k("beralih"), "menganalisis"], [k("sekitar", 82), "senyum"], [k("digital") - 0.2, "kagum"], [k("pakai", 86), "menganalisis"], [k("tapi", 89), "menemukan-ide"]]} />
      <Thermo t={t} at={t0 + 0.5} out={tDig - 0.8} value={temp} mark={65} y={1215} l={420} r={30} label={<span style={{ color: C.orangeD }}>daya kecil</span>} />
      <Lamps t={t} at={t0 + 0.4} out={tDig - 0.8} warm={1} y={490} />
      <div style={{ position: "absolute", left: 400, right: 20, top: 1180, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ opacity: on(t, tSensor - 0.1, 0.3), transform: `scale(${pop(t, tSensor - 0.1)})` }}><Pill bg={C.coldD} size={40}>🌡 sensor suhu</Pill></div>
        <div style={{ opacity: on(t, tChip - 0.1, 0.3), transform: `scale(${pop(t, tChip - 0.1)})` }}><Pill bg={C.ink} size={40}>▦ chip pengatur</Pill></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", opacity: on(t, tPrinsip, 0.35), transform: `scale(${pop(t, tPrinsip)})` }}>
        <Pill bg="rgba(255,250,244,.97)" color={C.ink} size={38}>prinsipnya sama: <span style={{ color: C.orangeD }}>pantau suhu</span></Pill>
      </div>
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 7 · TIPS ===================== */
export const Tips: React.FC<{ t: number }> = ({ t }) => {
  const tSatu = cue("satu", 94), tPas = cue("pas", 96), tBanyak = cue("kebanyakan"), tKurang = cue("kurang", 99), tKeras = cue("keras", 102);
  const tDua = cue("dua", 103), tBersih = cue("bersih"), tSebutir = cue("sebutir"), tRata = cue("rata"), tTiga = cue("tiga", 110.5), tLama = cue("lama", 112), tKuning = cue("menguning");
  const S1 = -4.6, S3 = 4.6;
  const water = t < tBanyak - 0.2 ? lerp(t, [tPas - 0.6, tPas], [0.6, 0.72]) : t < tKurang - 0.2 ? lerp(t, [tBanyak - 0.2, tBanyak + 0.5], [0.72, 0.86]) : t < tKeras + 0.4 ? lerp(t, [tKurang - 0.2, tKurang + 0.5], [0.86, 0.62]) : lerp(t, [tKeras + 0.4, tKeras + 1.0], [0.62, 0.72]);
  const state = t < tBanyak - 0.2 ? 0 : t < tKurang - 0.2 ? 1 : t < tKeras + 0.4 ? 2 : 0;
  const potY = lerp(t, [tBersih + 0.3, tSebutir + 1.2], [0.6, 0.035], eSoft);
  const grain = pop(t, tSebutir);
  const tilt = lerp(t, [tSebutir + 0.8, tSebutir + 1.3], [0, 0.09]);
  const c = cam(t, [
    [SCENES.tips[0], [[S1, 1.0, 4.5], [S1, 0.135, 0]]],
    [tDua - 0.4, [[S1, 1.0, 4.5], [S1, 0.135, 0]]],
    [tDua + 0.6, [[0, 1.7, 6.4], [0, 0.42, 0]]],
    [tTiga - 0.4, [[0, 1.6, 6.0], [0, 0.42, 0]]],
    [tTiga + 0.6, [[S3, 1.3, 4.6], [S3, 0.35, 0]]],
  ], 1, 1.6, 200);
  const st = [["✓ pas", "#3aa56b"], ["kebanyakan → lembek", C.coldD], ["kurang → keras", C.red]][state];
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#f6ece3">
        <Lights dir={[3, 8, 6]} />
        <Floor />
        {/* 1 · water measure */}
        <PotAlone position={[S1, -0.48, 0]} water={water} rice={0.6} />
        {/* 2 · clean plate & pot */}
        <group position={[0, -0.33, 0]}>
          <HotPlate heat={on(t, tDua, 0.5)} uneven={on(t, tRata - 0.3, 0.6)} />
          <group scale={grain}><Grain position={[0.56, 0.44, 0.3]} rotation={[0, 0.6, Math.PI / 2]} scale={2.0} /></group>
          <group position={[0, potY, 0]} rotation={[0, 0, tilt]}>
            <CutSolid id="pot" prof={POT} k={0} color="#d9dce0" rough={0.35} metal={0.25} />
          </group>
        </group>
        {/* 3 · warm too long */}
        <RiceBowl position={[S3 - 0.35, -0.06, 0.3]} scale={0.8} yellow={lerp(t, [tLama, tKuning + 0.6], [0, 1])} />
        <Clock position={[S3 + 0.55, 0.9, -0.5]} scale={0.8} hours={lerp(t, [tTiga, tKuning + 0.6], [0, 9])} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={SCENES.tips[0] + 0.2} chip="BIAR NASI PAS" title="3 hal penting" accent="3" y={170} />
      <TauR t={t} keys={[[SCENES.tips[0] - 0.3, "menemukan-ide"], [k("kebanyakan"), "ragu"], [k("kurang", 99), "ragu"], [k("nasinya", 101.5), "kecewa"], [k("dua", 103), "menemukan-ide"], [k("sebutir"), "ragu"], [k("tiga", 110.5), "menemukan-ide"], [k("nasi", 114), "ragu"]]} />
      <Steps t={t} y={395} items={[
        [tSatu, "1", "takaran air pas"],
        [tDua, "2", "panci & pelat bersih, kering"],
        [tTiga, "3", "jangan kelamaan di warm"],
      ]} />
      <div style={{ position: "absolute", left: 20, right: 440, top: 1270, textAlign: "center", opacity: vis(t, tPas - 0.3, tDua - 0.4) }}>
        <Pill bg={st[1]} size={40}>{st[0]}</Pill>
      </div>
      <div style={{ position: "absolute", left: 20, right: 440, top: 1270, textAlign: "center", opacity: vis(t, tBersih, tSebutir - 0.2) }}><Pill bg="#3aa56b" size={40}>✓ bersih & kering</Pill></div>
      <div style={{ position: "absolute", left: 20, right: 440, top: 1270, textAlign: "center", opacity: vis(t, tRata - 0.3, tTiga - 0.4) }}><Pill bg={C.red} size={40}>panas tidak rata</Pill></div>
      <Callout t={t} at={tSebutir + 0.1} out={tTiga - 0.4} cam={c} anchor={[0.56, 0.11, 0.3]} to={[40, 1170]} side="r" color={C.red}>sebutir nasi nyelip</Callout>
      <div style={{ position: "absolute", left: 20, right: 440, top: 1270, textAlign: "center", opacity: vis(t, tKuning - 0.3) }}><Pill bg={C.orangeD} size={40}>kering & menguning</Pill></div>
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 8 · OUTRO / CTA ===================== */
export const Outro: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.outro[0], tKlik = cue("klik", 117), tLike = cue("like"), tKomen = cue("komentar"), tPulen = cue("pulen"), tPera = cue("pera"), tFollow = cue("follow");
  const lid = lerp(t, [t0 + 0.6, t0 + 2.0], [0, 1], eSoft);
  const [cp, cl] = mv([[0, 3.2, 8.6], [0, -0.05, 0]], -1, 1.25, 230);
  const c = { pos: cp, look: cl, fov: 40 };
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#f6ece3">
        <Lights dir={[3, 7, 6]} />
        <Floor />
        <group rotation={[0, -0.5 + (t - t0) * 0.07, 0]}>
          <RiceCooker t={t} cut={0} turn={1} lever={OFF} heat={0} warm={1} water={0} rice={0} lidOpen={lid} steam={0} />
          {/* cooked rice surface visible through the open lid */}
          <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.69, 0.69, 0.02, 64]} /><meshStandardMaterial color="#fffaf0" roughness={0.8} /></mesh>
          <RiceTop />
        </group>
        <Steam t={t} k={lid} />
      </Stage>
      
      <Title t={t} at={t0 + 0.2} chip="MATANG!" title="Otakmu ikut klik?" accent="klik?" y={170} />
      <TauL t={t} keys={[[t0 - 0.3, "senyum"], [k("tekan", 118.5), "antusias"], [k("tulis"), "penasaran"], [k("dan", 124), "senyum"], [k("tepat", 127) + 0.4, "senang"]]} />
      <div style={{ position: "absolute", left: 400, right: 10, top: 1100, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div style={{ opacity: on(t, tLike - 0.3, 0.3), transform: `scale(${pop(t, tLike - 0.3)})` }}><Pill bg="rgba(255,250,244,.97)" color={C.ink} size={44}><span style={{ color: C.red }}>♥</span> tekan like</Pill></div>
        <div style={{ opacity: on(t, tKomen - 0.2, 0.3), transform: `scale(${pop(t, tKomen - 0.2)})`, display: "flex", gap: 14 }}>
          <Pill bg={C.ink} size={36}>💬 tim <span style={{ color: on(t, tPulen, 0.2) > 0.5 ? C.orangeL : "#fff" }}>pulen</span></Pill>
          <Pill bg={C.ink} size={36}>atau tim <span style={{ color: on(t, tPera, 0.2) > 0.5 ? C.orangeL : "#fff" }}>pera</span>?</Pill>
        </div>
        <div style={{ opacity: on(t, tFollow - 0.2, 0.3), transform: `scale(${pop(t, tFollow - 0.2)})` }}><Pill bg={C.orange} size={44}>+ Follow @mau.tau.semua</Pill></div>
      </div>
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};
const RiceTop: React.FC = () => <RiceFill n={360} level={0.725} swell={1} cooked={1} full floor={0.705} r={0.66} seed={3} />;
const Steam: React.FC<{ t: number; k: number }> = ({ t, k }) => <SteamFx position={[0, 0.75, 0]} t={t} k={k} count={60} len={1.4} spread={0.7} size={0.3} />;
