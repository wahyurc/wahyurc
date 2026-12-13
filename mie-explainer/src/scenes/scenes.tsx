import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage } from "../three/Stage";
import { Lights } from "../three/parts";
import { Belt, Brain, Broccoli, Clock, Die, Egg, Floor, Fryer, NoodleBowl, Person, PoreBlock, Puff, RainWindow, SaltShaker, Steamer, Table, Wall, V3 } from "../three/mie";
import { C, SCENES, cue, eIn, eSoft, lerp, on, pop } from "../lib";
import { HeaderFade, Halftone, Title } from "../fx";
import { Big, Callout, Pill, Steps, Thermo, camPath, project, vis } from "../ui";
import { TauSprite, TauPose } from "../tauSprite";

/* ---------- camera helpers (portrait 1080×1920, fov 40) ---------- */
/** view of a target: dist from it, look height, side = where TAU stands (+1 right → objects slide left) */
const V = (dist: number, ly: number, side: number, lx = 0, h = 0.25, px = 250): [V3, V3] => {
  const dx = side * 0.205 * dist * (px / 540);
  return [[lx + dx, ly + h, dist], [lx + dx, ly, 0]];
};
const cam = (t: number, keys: [number, [V3, V3]][]) => {
  const c = camPath(t, keys.map(([k, [p, l]]) => [k, p, l] as [number, V3, V3]));
  return { pos: c.pos, look: c.look, fov: 40 };
};

/* ---------- Tau: own fixed camera, so close-ups of the props never resize him ---------- */
const TAU_CAM = { pos: [0, 1.45, 6.0] as V3, look: [0, 1.3, 0] as V3, fov: 40 };
type TK = [number, TauPose][];
const Tau: React.FC<{ t: number; side: "l" | "r"; keys: TK; half?: boolean }> = ({ t, side, keys, half }) => {
  const x = side === "r" ? 0.95 : -0.95;
  const inner = (
    <TauSprite
      t={t} face={side === "r" ? "l" : "r"} cam={TAU_CAM} keys={keys}
      pos={half ? [x * 1.05, -0.78, 0.45] : [x, 0, 0.45]} scale={half ? 1.12 : 0.86}
    />
  );
  if (!half) return inner;
  // half-body: fade out softly behind the caption so the cut-off looks intentional
  return <div style={{ position: "absolute", inset: 0, WebkitMaskImage: "linear-gradient(180deg,#000 0,#000 1290px,transparent 1385px)", maskImage: "linear-gradient(180deg,#000 0,#000 1290px,transparent 1385px)" }}>{inner}</div>;
};
const k = (w: string, after = 0, d = 0.1): number => cue(w, after) - d;

/** emoji chip that pops at `at` */
const Chip: React.FC<{ t: number; at: number; out?: number; bg: string; color?: string; size?: number; children: React.ReactNode }> = ({ t, at, out = 1e9, bg, color = "#fff", size = 38, children }) => (
  <div style={{ opacity: vis(t, at, out, 0.25), transform: `scale(${pop(t, at)})` }}><Pill bg={bg} color={color} size={size}>{children}</Pill></div>
);
const Em: React.FC<{ t: number; at: number; out?: number; x: number; y: number; size?: number; children: React.ReactNode; bob?: number }> = ({ t, at, out = 1e9, x, y, size = 120, children, bob = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y + Math.sin(t * 3) * bob, transform: `translate(-50%,-50%) scale(${pop(t, at)})`, opacity: vis(t, at, out, 0.25), fontSize: size, lineHeight: 1 }}>{children}</div>
);

/* ===================== 1 · HOOK — Tau right, full body ===================== */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const tMi = k("mi", 6, 0.1), tSama = k("mi", 7.5), tTapi = k("tapi", 10), tEnak = k("enak"), tTiga = k("tiga", 14), tAla = k("alasan");
  const c = cam(t, [[0, V(7.8, 0.95, 1, 0, 0.9)], [tMi, V(7.8, 0.95, 1, 0, 0.9)], [tTiga + 1, V(7.4, 0.95, 1, 0, 0.9)]]);
  const rainy = lerp(t, [tTapi, tTapi + 1], [0.7, 1]);
  const pulse = 1 + 0.06 * Math.sin(lerp(t, [tMi, tMi + 0.5], [0, Math.PI]));
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#e4dbd3">
        <Lights dir={[3, 7, 6]} />
        <Floor color="#dccabb" />
        <Wall color="#e7d3c3" />
        <RainWindow position={[-0.1, 1.5, -1.6]} scale={0.6} t={t * rainy} />
        <Table w={14} position={[0, 0, 0]} />
        <group scale={pulse * 1.15}><NoodleBowl t={t} steam={on(t, 0.5, 1.2)} position={[0, 0, 0.3]} /></group>
      </Stage>
      <HeaderFade />
      <Title t={t} at={0.15} chip="KOK BISA?" title="Mi instan lebih enak saat hujan" accent="hujan" y={170} />
      <Big t={t} at={tSama} out={tTapi - 0.2} y={450} size={60}>mi yang sama,<br />bumbu yang sama</Big>
      <Big t={t} at={tTapi} out={tTiga - 0.2} y={450} size={60}>pas hujan kok <span style={{ color: C.orange }}>lebih enak?</span></Big>
      <div style={{ position: "absolute", left: 30, right: 30, top: 450, display: "flex", justifyContent: "center", gap: 14, opacity: vis(t, tTiga, 1e9, 0.2) }}>
        <Chip t={t} at={tTiga} bg={C.coldD} size={34}>🧍 tubuh</Chip>
        <Chip t={t} at={tTiga + 0.5} bg={C.orange} size={34}>👃 hidung</Chip>
        <Chip t={t} at={tTiga + 1.0} bg="#d9607b" size={34}>🧠 otak</Chip>
      </div>
      <Tau t={t} side="r" keys={[[0, "senyum"], [k("tiba-tiba"), "berpikir"], [tMi, "senang"], [tSama, "menganalisis"], [tTapi, "bingung"], [k("rasanya"), "penasaran"], [tAla - 1.2, "menemukan-ide"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 2 · TUBUH — Tau left, half body ===================== */
export const Tubuh: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.tubuh[0], tDing = k("dingin", 18, 0.2), tEner = k("energi"), t37 = k("tujuh"), tOtak = k("otak", 24), tCari = k("cari"), tHangat = k("hangat", 26), tLemak = k("berlemak"), tKal = k("kalori"), tMi = k("mi", 29), tSem = k("semuanya");
  const c = cam(t, [[t0, V(7.4, 0.95, -1, 0, 0.3, 245)]]);
  const temp = 37;
  const shiver = lerp(t, [tDing, tDing + 0.5, tEner + 1.5, tEner + 2.2], [0, 1, 1, 0]);
  const glow = lerp(t, [tEner, tEner + 1.2, tOtak - 0.2, tOtak + 0.6], [0, 1, 1, 0.5]) * (t < tCari ? 1 : 0.6) + lerp(t, [tMi, tSem], [0, 0.6]);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#e8e0d8">
        <Lights dir={[3, 7, 6]} />
        <Floor color="#dccabb" />
        <Person t={t} position={[0, 0.5, 0]} scale={0.62} glow={Math.min(1, glow)} shiver={shiver} />
        <Puff t={t} k={on(t, tDing, 0.6) * (1 - on(t, tCari, 0.6))} color="#8fc9ff" position={[2.6, 0.9, 0.4]} dir={[-1, 0.1, 0]} count={46} len={4.2} spread={2.2} size={0.34} speed={0.3} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="ALASAN 1" title="Tubuhmu butuh energi" accent="energi" y={170} />
      <Thermo t={t} at={tEner - 0.8} value={temp} mark={37} y={430} l={430} r={30} label={<span style={{ color: C.orangeD }}>suhu tubuh</span>} />
      <div style={{ position: "absolute", left: 420, right: 20, top: 1150, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
        <Chip t={t} at={tHangat - 0.2} bg={C.red} size={32}>🔥 hangat</Chip>
        <Chip t={t} at={tLemak - 0.1} bg={C.orangeD} size={32}>🧈 berlemak</Chip>
        <Chip t={t} at={tKal - 0.2} bg="#c9902a" size={32}>⚡ kalori tinggi</Chip>
      </div>
      <div style={{ position: "absolute", left: 420, right: 20, top: 1290, textAlign: "center", opacity: on(t, tMi, 0.3), transform: `scale(${pop(t, tMi)})` }}>
        <Pill bg="#3aa56b" size={36}>🍜 mi instan: lengkap ✓</Pill>
      </div>
      <Tau t={t} side="l" half keys={[[t0 - 0.3, "menemukan-ide"], [tDing - 0.4, "menganalisis"], [t37 - 0.8, "oh-begitu"], [tOtak - 0.1, "berpikir"], [tCari - 0.1, "penasaran"], [tMi - 0.1, "senyum"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 3 · HIDUNG — Tau right, half body ===================== */
export const Hidung: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.hidung[0], tAro = k("aroma", 35), tKuah = k("kuah"), tUap = k("uap", 37.5), tMol = k("molekul"), tBawang = k("bawang"), tKaldu = k("kaldu"), tMinyak = k("minyak"), tMakin = k("makin"), tDingin = k("dingin", 46), tHambar = k("hambar");
  const cold = on(t, tDingin, 0.8);
  const c = cam(t, [[t0, V(6.6, 0.8, 1, 0, 0.7, 255)]]);
  const bowl = project(c, [0, 0.55, 0.3]);
  const nose: [number, number] = [bowl[0], 700];
  // drifting aroma emojis from the bowl to the nose
  const ems: [number, string, number][] = [[tBawang, "🧅", -50], [tKaldu, "🍖", 50], [tMinyak, "🫒", 0], [tBawang + 1.2, "🧅", 30], [tKaldu + 1.2, "🍖", -30], [tMinyak + 1.2, "🫒", 60]];
  const aroma = (i: number, at: number, ex: number) => {
    const u = ((t - at) * 0.28 + i * 0.17) % 1;
    const a = t >= at ? Math.min(1, (t - at) * 3) * (1 - cold) * (u < 0.85 ? 1 : (1 - u) / 0.15) : 0;
    return { x: bowl[0] + ex + Math.sin(u * 7 + i) * 40 * u, y: bowl[1] - 60 - u * (bowl[1] - nose[1] - 150), a };
  };
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#eadfd5">
        <Lights dir={[3, 7, 6]} />
        <Floor color="#dccabb" />
        <Table w={14} />
        <NoodleBowl t={t} steam={on(t, tKuah - 0.4, 0.8) * (1 - cold)} cold={cold} position={[0, 0, 0.3]} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="ALASAN 2" title="Hidungmu yang menikmati" accent="hidungmu" y={170} />
      <Em t={t} at={t0 + 0.8} x={nose[0]} y={nose[1] + 40} size={200} bob={6}>{cold > 0.5 ? "😕" : "👃"}</Em>
      {ems.map(([at, e, ex], i) => {
        const p = aroma(i, at, ex);
        return p.a > 0.02 ? <div key={i} style={{ position: "absolute", left: p.x, top: p.y, transform: "translate(-50%,-50%)", fontSize: 96, opacity: p.a }}>{e}</div> : null;
      })}
      <Big t={t} at={k("sebagian")} out={tKuah - 0.2} y={450} size={54}>sebagian besar &ldquo;rasa&rdquo;<br />datang dari <span style={{ color: C.orange }}>aroma</span></Big>
      <div style={{ position: "absolute", left: 30, right: 30, top: 450, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: vis(t, tKuah - 0.1, tMakin - 0.2, 0.25) }}>
        <Chip t={t} at={tKuah} bg={C.red} size={36}>🔥 kuah panas</Chip>
        <div style={{ fontFamily: "Rubik", fontWeight: 900, fontSize: 44, color: C.ink, opacity: on(t, tUap, 0.3) }}>→</div>
        <Chip t={t} at={tUap - 0.1} bg={C.coldD} size={36}>💨 uap</Chip>
      </div>
      <Big t={t} at={tMakin - 0.1} out={tDingin - 0.3} y={450} size={54}>makin panas →<br />makin <span style={{ color: C.orange }}>banyak aroma</span></Big>
      <div style={{ position: "absolute", left: 20, right: 20, top: 1000, textAlign: "center", opacity: vis(t, tHambar - 1.0), transform: `scale(${pop(t, tHambar - 1.0)})` }}><Pill bg={C.coldD} size={38}>❄ mi dingin = hambar</Pill></div>
      <Tau t={t} side="r" half keys={[[t0 - 0.3, "menemukan-ide"], [k("sebagian") - 0.1, "menganalisis"], [tKuah - 0.1, "oh-begitu"], [tMakin - 0.1, "menemukan-ide"], [tDingin - 0.1, "kecewa"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 4 · OTAK — Tau left, half body ===================== */
export const Otak: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.otak[0], tGurih = k("gurih"), tUm = k("umami"), tGaram = k("garam", 52), tLemak = k("lemak", 53), tPusat = k("pusat"), tDop = k("dopamin"), tSenang = k("senang", 57), tMendung = k("mendung"), tOtak2 = k("otak", 60), tHadiah = k("hadiah"), tKenang = k("kenangan"), tRumah = k("rumah"), tComf = k("comfort");
  const c = cam(t, [[t0, V(6.8, 0.9, -1, 0, 0.2, 235)]]);
  const glow = lerp(t, [tPusat, tPusat + 0.6, tSenang + 1, tMendung], [0, 1, 1, 0.35]) + lerp(t, [tHadiah - 0.3, tHadiah + 0.4], [0, 0.65]);
  const brain = project(c, [0, 0.9, 0]);
  const spark = on(t, tDop, 0.4) * (1 - 0.0 * on(t, tMendung, 0.5));
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#eadfd5">
        <Lights dir={[3, 7, 6]} />
        <Floor color="#dccabb" />
        <group position={[0, 0.9, 0]} rotation={[0.1, -0.4, 0]} scale={0.85}>
          <Brain glow={Math.min(1, glow)} />
        </group>
        <Puff t={t} k={spark} color="#ffd23a" position={[0.05, 0.9, 0.65]} dir={[0.2, 1, 0.4]} count={34} len={1.4} spread={1.0} size={0.17} speed={0.6} seed={5} />
        <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.9, 40]} /><meshStandardMaterial color="#d9c4b0" /></mesh>
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="ALASAN 3" title="Otakmu memberi hadiah" accent="hadiah" y={170} />
      <div style={{ position: "absolute", left: 420, right: 20, top: 440, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
        <Chip t={t} at={tUm - 0.5} out={tPusat - 0.2} bg="#c9902a" size={32}>😋 umami</Chip>
        <Chip t={t} at={tGaram - 0.1} out={tPusat - 0.2} bg={C.coldD} size={32}>🧂 garam</Chip>
        <Chip t={t} at={tLemak - 0.1} out={tPusat - 0.2} bg={C.orangeD} size={32}>🧈 lemak</Chip>
      </div>
      <Callout t={t} at={tPusat} out={tSenang + 0.3} cam={c} anchor={[-0.23, 0.93, 0.55]} to={[1040, 560]} side="l" color="#e0a500">pusat penghargaan</Callout>
      <Callout t={t} at={tDop + 0.2} out={tMendung - 0.2} cam={c} anchor={[0.35, 1.3, 0.4]} to={[1040, 1130]} side="l" color="#e0a500">dopamin ✨</Callout>
      <Em t={t} at={tSenang} out={tMendung - 0.3} x={brain[0] + 20} y={640} size={130} bob={6}>😊</Em>
      <Em t={t} at={tMendung} out={tHadiah + 0.5} x={brain[0] + 20} y={640} size={150} bob={8}>🌧️</Em>
      <div style={{ position: "absolute", left: 420, right: 20, top: 1090, display: "flex", justifyContent: "center", gap: 6, opacity: vis(t, tKenang, tComf - 0.2, 0.25), transform: `scale(${pop(t, tKenang)})`, fontSize: 90 }}>
        <span>🍜</span><span style={{ opacity: on(t, tRumah - 0.6, 0.3) }}>＋</span><span style={{ opacity: on(t, tRumah - 0.6, 0.3) }}>🏠</span>
      </div>
      <div style={{ position: "absolute", left: 420, right: 20, top: 1210, textAlign: "center", opacity: vis(t, tComf - 0.2), transform: `scale(${pop(t, tComf - 0.2)})` }}><Pill bg={C.orange} size={40}>comfort food 🤗</Pill></div>
      <Tau t={t} side="l" half keys={[[t0 - 0.3, "menemukan-ide"], [tGurih - 0.2, "menganalisis"], [tPusat - 0.3, "oh-begitu"], [tDop - 0.2, "kagum"], [tMendung - 0.2, "berpikir"], [tOtak2 - 0.1, "penasaran"], [tKenang - 0.1, "senyum"], [tComf - 0.2, "senang"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 5 · KERITING — Tau right, half body ===================== */
export const Keriting: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.keriting[0], tAdon = k("adonan"), tPot = k("dipotong"), tJatuh = k("jatuh"), tBan = k("ban"), tLambat = k("lambat"), tUntai = k("untaiannya"), tBerg = k("bergelombang"), tSet = k("setelah"), tKukus = k("dikukus"), tGoreng = k("digoreng"), tAir = k("air", 82), tMenguap = k("menguap"), tPori = k("pori-pori"), tPori2 = k("pori", 85.4), tSerap = k("menyerap"), tMatang = k("matang"), tTiga = k("tiga", 89), tMenit = k("menit");
  const DIE = 0, STM = 3.9, FRY = 6.6, POR = 10.5;
  const c = cam(t, [
    [t0, V(9.4, 0.95, 1, DIE + 0.1, 0.3, 255)],
    [tSet - 0.6, V(9.4, 0.95, 1, DIE + 0.1, 0.3, 255)],
    [tKukus - 0.1, V(8.6, 0.7, 1, STM, 0.3, 255)],
    [tGoreng - 0.2, V(8.6, 0.7, 1, STM, 0.3, 255)],
    [tGoreng + 0.7, V(8.2, 0.6, 1, FRY, 0.4, 255)],
    [tAir - 0.8, V(8.2, 0.6, 1, FRY, 0.4, 255)],
    [tAir + 0.2, V(7.6, 1.0, 1, POR, 0.1, 255)],
  ]);
  const fall = lerp(t, [tPot, tJatuh + 0.6], [0, 1]);
  const waves = t > tUntai ? 1 : 0;
  const belt = Math.max(0, lerp(t, [tJatuh, tJatuh + 0.5], [0, 1]));
  const pores = lerp(t, [tMenguap, tPori + 0.4], [0.2, 1]);
  const vapor = vis(t, tMenguap - 0.2, tPori2 - 0.2, 0.3);
  const water = vis(t, tPori2 + 0.3, tTiga + 1.2, 0.3);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#eadfd5">
        <Lights dir={[3, 7, 6]} />
        <Floor color="#dccabb" />
        <Die position={[DIE, 1.45, 0]} fall={fall} t={t} />
        <Belt t={t} speed={0.35 * belt} show={lerp(t, [tJatuh + 0.3, tJatuh + 0.8], [0, 1])} waves={waves} len={6.4} position={[STM - 0.4 - 3.2 + 0.1, 0.48, 0]} />
        <Steamer t={t} on={vis(t, tKukus - 0.2, tGoreng - 0.2, 0.3)} position={[STM, 0, 0]} />
        <Fryer t={t} hot={vis(t, tGoreng - 0.2, tAir + 0.5, 0.3)} position={[FRY, 0.0, 0]} />
        <PoreBlock t={t} scale={0.85} position={[POR, 1.0, 0]} pores={pores} vapor={vapor} water={water} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="FAKTA UNIK" title="Kenapa mi instan keriting?" accent="keriting?" y={170} />
      <Big t={t} at={t0 + 0.9} out={tAdon - 0.2} y={450} size={56}>dari <span style={{ color: C.orange }}>adonan</span> ke mangkuk</Big>
      <div style={{ position: "absolute", left: 20, right: 420, top: 450, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: vis(t, tAdon, tKukus - 0.2, 0.25) }}>
        <Chip t={t} at={tPot - 0.2} bg={C.orangeD} size={32}>✂ dipotong panjang</Chip>
        <Chip t={t} at={tLambat - 0.8} bg={C.coldD} size={32}>🐢 ban lebih lambat</Chip>
        <Chip t={t} at={tBerg - 0.4} bg={C.red} size={32}>〰 terlipat bergelombang</Chip>
      </div>
      <div style={{ position: "absolute", left: 20, right: 420, top: 450, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: vis(t, tKukus - 0.2, tAir - 0.2, 0.25) }}>
        <Chip t={t} at={tKukus - 0.2} bg={C.coldD} size={34}>💨 dikukus</Chip>
        <Chip t={t} at={tGoreng - 0.2} bg={C.orangeD} size={34}>🍳 digoreng</Chip>
      </div>
      <div style={{ position: "absolute", left: 20, right: 420, top: 450, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: vis(t, tAir - 0.2, tTiga - 0.3, 0.25) }}>
        <Chip t={t} at={tMenguap - 0.2} bg={C.coldD} size={34}>💨 air menguap</Chip>
        <Chip t={t} at={tPori - 0.2} bg="#8a5a2a" size={34}>⚪ pori-pori kecil</Chip>
        <Chip t={t} at={tSerap - 0.1} bg={C.coldD} size={34}>💧 serap air panas</Chip>
      </div>
      <div style={{ position: "absolute", left: 20, right: 420, top: 450, textAlign: "center", opacity: vis(t, tMatang - 0.2, 1e9, 0.25), transform: `scale(${pop(t, tMatang - 0.2)})` }}>
        <Pill bg="#3aa56b" size={42}>⏱ matang ±3 menit</Pill>
      </div>
      <Tau t={t} side="r" half keys={[[t0 - 0.3, "penasaran"], [tAdon - 0.2, "menganalisis"], [tUntai - 0.2, "oh-begitu"], [tSet - 0.2, "menganalisis"], [tAir - 0.2, "menemukan-ide"], [tPori2 - 0.2, "oh-begitu"], [tMatang - 0.2, "takjub"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 6 · TIPS — Tau left, full body ===================== */
export const Tips: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.tips[0], tSatu = k("satu", 91), tGaram = k("garam", 94), tSec = k("secukupnya"), tDua = k("dua", 97), tTelur = k("telur"), tSayur = k("sayur"), tSerat = k("serat"), tTiga = k("tiga", 101), tHari = k("hari", 103);
  const S1 = 0, S2 = 5, S3 = 10;
  const c = cam(t, [
    [t0, V(6.6, 0.6, -1, S1, 0.5, 235)],
    [tDua - 0.7, V(6.6, 0.6, -1, S1, 0.5, 235)],
    [tDua + 0.3, V(6.6, 0.3, -1, S2, 0.8, 235)],
    [tTiga - 0.7, V(6.6, 0.3, -1, S2, 0.8, 235)],
    [tTiga + 0.3, V(6.6, 0.3, -1, S3, 0.8, 235)],
  ]);
  const meter = lerp(t, [tGaram - 0.4, tGaram + 0.8], [0, 0.5]);
  const days = ["S", "S", "R", "K", "J", "S", "M"];
  const cal = (i: number) => on(t, tHari - 1.0 + i * 0.07, 0.25);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#eadfd5">
        <Lights dir={[3, 8, 6]} />
        <Floor color="#dccabb" />
        <SaltShaker position={[S1, 0, 0.2]} scale={1.1} />
        <NoodleBowl t={t} steam={0.5} position={[S2 - 0.35, 0, 0.3]} scale={0.8} egg={false} veg={false} />
        <Egg position={[S2 + 0.12, 0.2, 0.6]} scale={0.7} />
        <Broccoli position={[S2 + 0.5, 0, 0.1]} scale={0.8} />
        <NoodleBowl t={t} steam={0.15} position={[S3, 0, 0.3]} scale={0.85} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="BIAR SEHAT" title="3 hal penting" accent="3" y={170} />
      <Steps t={t} y={395} items={[
        [tSatu, "1", "pakai bumbu secukupnya"],
        [tDua, "2", "tambah telur + sayur"],
        [tTiga, "3", "jangan tiap hari"],
      ]} />
      {/* 1 · salt meter */}
      <div style={{ position: "absolute", left: 420, right: 30, top: 680, opacity: vis(t, tGaram - 0.6, tDua - 0.4, 0.3), transform: `scale(${pop(t, tGaram - 0.6)})` }}>
        <div style={{ padding: "16px 22px", borderRadius: 24, background: "rgba(255,250,244,.97)", boxShadow: "0 12px 26px rgba(120,60,20,.15)", fontFamily: "Rubik" }}>
          <div style={{ fontWeight: 900, fontSize: 32, color: C.ink }}>🧂 garam 1 bungkus</div>
          <div style={{ marginTop: 10, height: 30, borderRadius: 15, background: "#efe2d6", overflow: "hidden" }}><div style={{ width: `${meter * 100}%`, height: "100%", background: meter > 0.45 ? C.red : C.orange }} /></div>
          <div style={{ marginTop: 8, fontWeight: 800, fontSize: 28, color: C.red }}>≈ ½ batas harian</div>
        </div>
      </div>
      {/* 2 · protein + fibre */}
      <div style={{ position: "absolute", left: 420, right: 20, top: 680, display: "flex", flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 12, opacity: vis(t, tTelur - 0.5, tTiga - 0.4, 0.3) }}>
        <Chip t={t} at={tTelur - 0.1} bg={C.orangeD} size={34}>🥚 protein</Chip>
        <Chip t={t} at={tSayur} bg="#3aa56b" size={34}>🥦 serat</Chip>
      </div>
      {/* 3 · week */}
      <div style={{ position: "absolute", left: 420, right: 20, top: 680, opacity: vis(t, tTiga + 0.2, 1e9, 0.3) }}>
        <div style={{ padding: "14px 16px", borderRadius: 24, background: "rgba(255,250,244,.97)", boxShadow: "0 12px 26px rgba(120,60,20,.15)", fontFamily: "Rubik", textAlign: "center" }}>
          <div style={{ fontWeight: 900, fontSize: 30, color: C.ink, marginBottom: 8 }}>seminggu</div>
          <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
            {days.map((d, i) => (
              <div key={i} style={{ width: 62, textAlign: "center", opacity: cal(i), transform: `scale(${0.7 + 0.3 * cal(i)})` }}>
                <div style={{ fontWeight: 800, fontSize: 22, color: "#8a7a6d" }}>{d}</div>
                <div style={{ fontSize: 34 }}>{i === 0 ? "🍜" : "✕"}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Tau t={t} side="l" keys={[[t0 - 0.3, "menemukan-ide"], [tGaram - 1.0, "khawatir"], [tSec - 0.6, "oh-begitu"], [tDua - 0.1, "menemukan-ide"], [tSerat - 0.3, "senyum"], [tTiga - 0.1, "menemukan-ide"], [tHari - 1.0, "ragu"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 7 · SIMPUL — Tau right, full body ===================== */
export const Simpul: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.simpul[0], tBukan = k("bukan"), tBerubah = k("berubah"), tTubuh = k("tubuh", 106), tHid = k("hidung", 107), tOtak = k("otakmu"), tLapar = k("lapar");
  const c = cam(t, [[t0, V(7.0, 0.5, 1, 0, 0.9, 270)]]);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#eadfd5">
        <Lights dir={[3, 7, 6]} />
        <Floor color="#dccabb" />
        <group scale={0.85}><NoodleBowl t={t} steam={0.8} position={[0, 0, 0.3]} /></group>
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="KESIMPULAN" title="Mi-nya sama saja" accent="sama" y={170} />
      <Big t={t} at={tBukan} out={tTubuh - 0.3} y={450} size={54}>yang berubah <span style={{ color: C.orange }}>bukan mi-nya</span></Big>
      <div style={{ position: "absolute", left: 20, right: 420, top: 450, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: vis(t, tTubuh - 0.3, 1e9, 0.25) }}>
        <Chip t={t} at={tTubuh} bg={C.coldD} size={40}>🧍 tubuh</Chip>
        <Chip t={t} at={tHid} bg={C.orange} size={40}>👃 hidung</Chip>
        <Chip t={t} at={tOtak - 0.2} bg="#d9607b" size={40}>🧠 otak</Chip>
      </div>
      <div style={{ position: "absolute", left: 20, right: 420, top: 1140, textAlign: "center", opacity: vis(t, tLapar - 0.3), transform: `scale(${pop(t, tLapar - 0.3)})` }}><Pill bg={C.ink} size={38}>lebih lapar 😋</Pill></div>
      <Tau t={t} side="r" keys={[[t0 - 0.3, "menemukan-ide"], [tTubuh - 0.2, "oh-begitu"], [tLapar - 0.2, "senyum"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 8 · OUTRO / CTA — Tau left, full body ===================== */
export const Outro: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.outro[0], tTulis = k("tulis"), tKuah = k("kuah", 112), tGoreng = k("goreng"), tLike = k("like"), tFollow = k("follow", 114);
  const c = cam(t, [[t0, V(8.0, 0.0, -1, 0, 0.9, 200)]]);
  const wob = Math.sin((t - t0) * 2.4) * 0.03;
  return (
    <AbsoluteFill>
      <Stage cam={c} bg="#eadfd5">
        <Lights dir={[3, 7, 6]} />
        <Floor color="#dccabb" />
        <group position={[-0.52, 0, 0.2]} rotation={[0, wob, 0]}><NoodleBowl t={t} steam={0.9} scale={0.72} position={[0, 0, 0]} /></group>
        <group position={[0.52, 0, 0.2]} rotation={[0, -wob, 0]}><NoodleBowl t={t} steam={0.0} broth="#7a4520" noodle="#d9a24a" egg scale={0.72} position={[0, 0, 0]} /></group>
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="KAMU TIM APA?" title="Mi kuah atau mi goreng?" accent="goreng?" y={170} />
      <Em t={t} at={tKuah - 0.3} x={640} y={640} size={90}>🍲</Em>
      <Em t={t} at={tGoreng - 0.3} x={900} y={640} size={90}>🍝</Em>
      <div style={{ position: "absolute", left: 400, right: 10, top: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ display: "flex", gap: 12 }}>
          <Chip t={t} at={tKuah - 0.2} bg={C.ink} size={36}>💬 tim <span style={{ color: on(t, tKuah, 0.2) > 0.5 ? C.orangeL : "#fff" }}>kuah</span></Chip>
          <Chip t={t} at={tGoreng - 0.2} bg={C.ink} size={36}>atau tim <span style={{ color: on(t, tGoreng, 0.2) > 0.5 ? C.orangeL : "#fff" }}>goreng</span>?</Chip>
        </div>
        <Chip t={t} at={tLike - 0.3} bg="rgba(255,250,244,.97)" color={C.ink} size={44}><span style={{ color: C.red }}>♥</span> like</Chip>
        <Chip t={t} at={tFollow - 0.2} bg={C.orange} size={42}>+ Follow @mau.tau.semua</Chip>
      </div>
      <Tau t={t} side="l" keys={[[t0 - 0.3, "penasaran"], [tLike - 0.3, "antusias"], [tFollow + 0.3, "senyum"], [k("paham", 115) - 0.1, "senang"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};
