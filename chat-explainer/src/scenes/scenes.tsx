import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage } from "../three/Stage";
import { Lights } from "../three/parts";
import { RealBrain, Clock, Floor, Person, Puff, Wall, V3 } from "../three/mie";
import { Bubble, Phone, Ref, Typing } from "../chatui";
import { C, SCENES, cue, eIn, eSoft, lerp, on, pop } from "../lib";
import { HeaderFade, Halftone, Title } from "../fx";
import { Big, Callout, Pill, Steps, camPath, project, vis } from "../ui";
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


const BG = "#eadfd5";
const CAM0 = { pos: [0, 1.5, 8] as V3, look: [0, 1, 0] as V3, fov: 40 };
const Row: React.FC<{ x: number; y: number; w: number; gap?: number; dir?: "row" | "column"; children: React.ReactNode }> = ({ x, y, w, gap = 12, dir = "row", children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: dir, flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap }}>{children}</div>
);

/* ===================== 1 · HOOK — Tau left, full body; phone right ===================== */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const tKirim = k("kirim", 0, 0.2), tDibaca = k("dibaca", 1, 0.05), tSepi = k("sepi"), tJam = k("satu", 8), tDua = k("dua", 9), tDada = k("dadamu"), tMulas = k("perutmu"), tLebay = k("lebay"), tTern = k("ternyata"), tTiga = k("tiga", 16.5);
  const ticks = t < tKirim + 0.7 ? 1 : t < tDibaca ? 2 : 3;
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={0.15} chip="KENAPA YA?" title="Dibaca tapi tak dibalas" accent="tak dibalas" y={170} />
      <Phone t={t} at={0.4} x={510} y={640} w={500} h={690}>
        <Bubble t={t} at={tKirim} ticks={ticks}>Lagi sibuk nggak? 😊</Bubble>
        <div style={{ alignSelf: "flex-end", opacity: on(t, tDibaca + 0.1, 0.3), fontFamily: "Rubik", fontWeight: 800, fontSize: 24, color: "#1d8cff" }}>Dibaca ✓✓</div>
        <Typing t={t} at={tSepi - 0.1} out={tSepi + 0.1} />
        <div style={{ alignSelf: "center", marginTop: 40, fontSize: 90, opacity: on(t, tSepi, 0.5) * (1 - on(t, tLebay - 0.5, 0.3)) }}>🦗</div>
      </Phone>
      <Big t={t} at={tDibaca - 0.2} out={tSepi - 0.2} y={450} size={60}>muncul <span style={{ color: "#1d8cff" }}>“dibaca”</span> …</Big>
      <Big t={t} at={tSepi - 0.1} out={tJam - 0.2} y={450} size={60}>lalu… <span style={{ color: C.orange }}>sepi</span></Big>
      <Row x={30} y={450} w={1020} gap={14}>
        <div style={{ opacity: vis(t, tJam, tDada - 0.2, 0.25) }}><Chip t={t} at={tJam} bg={C.coldD} size={40}>⏱ 1 jam</Chip></div>
        <div style={{ opacity: vis(t, tDua, tDada - 0.2, 0.25) }}><Chip t={t} at={tDua} bg={C.coldD} size={40}>⏱ 2 jam</Chip></div>
      </Row>
      <Row x={30} y={450} w={1020} gap={14}>
        <div style={{ opacity: vis(t, tDada, tLebay - 0.2, 0.25) }}><Chip t={t} at={tDada} bg={C.red} size={34}>💔 dada sesak</Chip></div>
        <div style={{ opacity: vis(t, tMulas, tLebay - 0.2, 0.25) }}><Chip t={t} at={tMulas} bg={C.orangeD} size={34}>🌀 perut mulas</Chip></div>
      </Row>
      <Big t={t} at={tLebay - 0.2} out={tTern - 0.2} y={450} size={60}>apa kamu <span style={{ color: C.orange }}>lebay?</span></Big>
      <Big t={t} at={tTern - 0.1} out={tTiga - 0.3} y={450} size={60}>ternyata <span style={{ color: "#3aa56b" }}>tidak 🙅</span></Big>
      <Row x={30} y={450} w={1020} gap={12}>
        <div style={{ opacity: vis(t, tTiga, 1e9, 0.25) }}>
          <Chip t={t} at={tTiga} bg="#d9607b" size={30}>🧠 otak</Chip>
        </div>
        <div style={{ opacity: vis(t, tTiga + 0.5, 1e9, 0.25) }}><Chip t={t} at={tTiga + 0.5} bg={C.coldD} size={30}>🏕 leluhur</Chip></div>
        <div style={{ opacity: vis(t, tTiga + 1.0, 1e9, 0.25) }}><Chip t={t} at={tTiga + 1.0} bg={C.orangeD} size={30}>❓ tak pasti</Chip></div>
      </Row>
      <Tau t={t} side="l" keys={[[0, "penasaran"], [tDibaca - 0.2, "bingung"], [tSepi - 0.1, "kecewa"], [tJam - 0.2, "khawatir"], [tDada - 0.2, "takut"], [tMulas - 0.1, "frustrasi"], [tLebay - 0.2, "bingung"], [tTern - 0.1, "menemukan-ide"], [tTiga - 0.2, "penasaran"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 2 · OTAK — Tau right, half body; brain left ===================== */
export const Otak: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.otak[0], tEks = k("eksperimen", 19), tKuc = k("dikucilkan"), tArea = k("area"), tNyeri = k("nyeri", 26), tRasa = k("rasanya"), tPersis = k("persis"), tSerius = k("serius");
  const c = cam(t, [[t0, V(6.8, 0.9, 1, -0.14, 0.2, 235)]]);
  const glow = lerp(t, [tArea, tNyeri + 0.4], [0, 1]) * (1 - 0.35 * on(t, tRasa, 0.6)) + 0.1 * on(t, tSerius, 0.5);
  const brain = project(c, [0, 0.9, 0]);
  const hs = project(c, [-0.35, 1.15, 0.2]);
  const hp = vis(t, tArea, tRasa - 0.1, 0.3) * (0.7 + 0.3 * Math.sin(t * 8));
  return (
    <AbsoluteFill>
      <Stage cam={c} bg={BG}>
        <Lights dir={[3, 7, 6]} /><Floor color="#dccabb" />
        <group position={[0, 1.0, 0]} rotation={[0.05, -0.5, 0]} scale={1.55}><RealBrain glow={Math.min(1, glow)} hot={Math.min(1, glow)} /></group>
        <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.9, 40]} /><meshStandardMaterial color="#d9c4b0" /></mesh>
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="ALASAN 1" title="Otakmu menganggap serius" accent="serius" y={170} />
      <Row x={20} y={440} w={620} gap={12}>
        <div style={{ opacity: vis(t, tEks - 0.2, tArea - 0.2, 0.25) }}><Chip t={t} at={tEks - 0.2} bg={C.coldD} size={32}>🎮 permainan sederhana</Chip></div>
        <div style={{ opacity: vis(t, tKuc - 0.1, tArea - 0.2, 0.25) }}><Chip t={t} at={tKuc - 0.1} bg={C.red} size={32}>🚫 dikucilkan</Chip></div>
      </Row>
      <div style={{ position: "absolute", left: hs[0] - 110, top: hs[1] - 110, width: 220, height: 220, borderRadius: 110, background: "radial-gradient(circle, rgba(255,40,20,.75) 0%, rgba(255,60,30,.35) 45%, rgba(255,60,30,0) 70%)", opacity: hp }} />
      <Callout t={t} at={tArea} out={tRasa - 0.1} cam={c} anchor={[-0.35, 1.15, 0.2]} to={[610, 560]} side="r" color={C.red}>area nyeri aktif</Callout>
      <Em t={t} at={tNyeri} out={tRasa - 0.2} x={brain[0]} y={1090} size={120} bob={6}>💢</Em>
      <Row x={20} y={1120} w={620} gap={10}>
        <div style={{ opacity: vis(t, tPersis - 0.3, tSerius - 0.2, 0.25) }}><Chip t={t} at={tPersis - 0.3} bg="#8a7a6d" size={30}>≠ persis sama dgn luka fisik</Chip></div>
      </Row>
      <Row x={20} y={1120} w={620}>
        <div style={{ opacity: vis(t, tSerius - 0.2, 1e9, 0.25) }}><Chip t={t} at={tSerius - 0.2} bg={C.red} size={38}>⚠ ditanggapi serius</Chip></div>
      </Row>
      <Tau t={t} side="r" half keys={[[t0 - 0.3, "menemukan-ide"], [tEks - 0.2, "menganalisis"], [tArea - 0.4, "kagum"], [tRasa - 0.2, "berpikir"], [tSerius - 0.8, "khawatir"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 3 · NENEK MOYANG — Tau left, half body; person right ===================== */
export const Nenek: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.nenek[0], tTing = k("ditinggalkan"), tBert = k("bertahan"), tPeka = k("peka"), tAlarm = k("alarm", 42), tKort = k("kortisol"), tJan = k("jantung", 49), tPerut = k("perut", 50);
  const c = cam(t, [[t0, V(7.4, 0.95, -1, 0, 0.3, 245)]]);
  const alarm = on(t, tAlarm, 0.4);
  const horm = on(t, tKort, 0.5);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg={BG}>
        <Lights dir={[3, 7, 6]} /><Floor color="#dccabb" />
        <Person t={t} position={[0, 0.2, 0]} scale={0.62} glow={Math.max(alarm * 0.7, horm)} shiver={horm} />
        <Puff t={t} k={on(t, tAlarm, 0.5) * (1 - on(t, tKort, 0.6))} color="#ff7a5a" position={[0, 1.9, 0.4]} dir={[0, 1, 0]} count={26} len={1.2} spread={0.9} size={0.2} speed={0.5} seed={4} />
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="ALASAN 2" title="Warisan nenek moyang" accent="nenek moyang" y={170} />
      <Row x={420} y={440} w={640} gap={10}>
        <div style={{ opacity: vis(t, tTing - 0.5, tPeka - 0.3, 0.25) }}><Chip t={t} at={tTing - 0.5} bg={C.coldD} size={30}>🏕 ditinggal kelompok</Chip></div>
        <div style={{ opacity: vis(t, tBert - 0.2, tPeka - 0.3, 0.25) }}><Chip t={t} at={tBert - 0.2} bg={C.red} size={30}>⚠ sulit bertahan</Chip></div>
        <div style={{ opacity: vis(t, tPeka - 0.2, tKort - 0.4, 0.25) }}><Chip t={t} at={tPeka - 0.2} bg="#d9607b" size={30}>🧠 otak jadi peka</Chip></div>
      </Row>
      <Em t={t} at={tAlarm - 0.2} out={tKort - 0.3} x={960} y={700} size={120} bob={8}>🚨</Em>
      <Row x={420} y={1130} w={640} gap={12}>
        <div style={{ opacity: vis(t, tKort, 1e9, 0.25) }}><Chip t={t} at={tKort - 0.1} bg={C.orangeD} size={36}>🧪 kortisol ↑</Chip></div>
        <div style={{ opacity: vis(t, tJan, 1e9, 0.25) }}><Chip t={t} at={tJan - 0.1} bg={C.red} size={34}>💓 jantung berdebar</Chip></div>
        <div style={{ opacity: vis(t, tPerut, 1e9, 0.25) }}><Chip t={t} at={tPerut - 0.1} bg="#8a5a2a" size={34}>🌀 perut mulas</Chip></div>
      </Row>
      <Tau t={t} side="l" half keys={[[t0 - 0.3, "menemukan-ide"], [tTing - 0.5, "berpikir"], [tBert - 0.3, "khawatir"], [tPeka - 0.2, "menganalisis"], [tAlarm - 0.2, "terkejut"], [tKort - 0.2, "menganalisis"], [tJan - 0.2, "takut"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 4 · KETIDAKPASTIAN — Tau right, half body; phone left ===================== */
export const TidakPasti: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.tidakpasti[0], tEks = k("eksperimen", 55), tKej = k("kejutan"), tMakin = k("makin", 60), tTebak = k("menebak"), tBukan = k("bukan", 64), tMarah = k("marah", 69), tBosan = k("bosan", 71), tSalah = k("salah", 72);
  const unc = lerp(t, [tEks, tKej + 1.0, tMakin + 1.5], [0.1, 0.55, 0.9]);
  const stress = lerp(t, [tEks + 0.6, tMakin + 1.8], [0.08, 0.92]);
  const bar = (v: number, col: string, label: string, y: number) => (
    <div style={{ position: "absolute", left: 30, width: 610, top: y, opacity: on(t, tEks - 0.3, 0.3), fontFamily: "Rubik" }}>
      <div style={{ fontWeight: 800, fontSize: 28, color: C.ink }}>{label}</div>
      <div style={{ marginTop: 6, height: 30, borderRadius: 15, background: "#efe2d6", overflow: "hidden" }}><div style={{ width: `${v * 100}%`, height: "100%", background: col }} /></div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="ALASAN 3" title="Otak benci menebak-nebak" accent="menebak-nebak" y={170} />
      {bar(unc, C.coldD, "ketidakpastian ❓", 430)}
      {bar(stress, C.red, "stres 😰", 540)}
      <Phone t={t} at={t0 + 0.6} x={40} y={660} w={540} h={680}>
        <Bubble t={t} at={0} ticks={3}>Lagi sibuk nggak? 😊</Bubble>
        <div style={{ alignSelf: "center", fontFamily: "Rubik", fontWeight: 900, fontSize: 36, opacity: on(t, tBukan, 0.3), color: "#8a7a6d" }}>ya? … tidak? 🤷</div>
        <Bubble t={t} at={tMarah} me={false} size={30}>dia marah? 😠</Bubble>
        <Bubble t={t} at={tBosan} me={false} size={30}>dia bosan? 😒</Bubble>
        <Bubble t={t} at={tSalah} me={false} size={30}>aku salah apa? 😰</Bubble>
      </Phone>
      <Tau t={t} side="r" half keys={[[t0 - 0.3, "menemukan-ide"], [tEks - 0.2, "menganalisis"], [tMakin - 0.3, "khawatir"], [tTebak - 0.2, "frustrasi"], [tBukan - 0.2, "bingung"], [tMarah - 0.4, "berpikir"], [tSalah - 0.1, "takut"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 5 · JEBAKAN — Tau left, full body; phone right ===================== */
export const Jebakan: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.jebakan[0], tCek = k("mengecek"), tBal = k("balasan"), tHad = k("hadiah"), tKad = k("kadang"), tBerhenti = k("berhenti"), tMirip = k("mirip"), tLagi = k("lagi", 86);
  const seq = ["✕", "✕", "💬", "✕", "✕", "✕", "💬", "✕", "✕"];
  const n = Math.max(0, Math.floor((t - (tCek + 0.6)) / 0.9) + 1);
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="JEBAKAN" title="Kenapa terus mengecek?" accent="mengecek?" y={170} />
      <Phone t={t} at={t0 + 0.5} x={510} y={640} w={500} h={690} name="Dia 💬 (online)">
        <div style={{ alignSelf: "center", fontFamily: "Rubik", fontWeight: 900, fontSize: 34, color: C.ink, marginTop: 10 }}>cek layar…</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center", marginTop: 10 }}>
          {seq.map((s, i) => i < n ? (
            <div key={i} style={{ width: 120, height: 120, borderRadius: 28, background: s === "💬" ? "#ffe3c9" : "#ece3da", border: s === "💬" ? `5px solid ${C.orange}` : "none", display: "flex", alignItems: "center", justifyContent: "center", fontSize: s === "💬" ? 64 : 48, color: "#b9aa9c", fontFamily: "Rubik", fontWeight: 900, transform: `scale(${pop(t, tCek + 0.6 + i * 0.9, 0.3)})` }}>{s}</div>
          ) : <div key={i} style={{ width: 120, height: 120 }} />)}
        </div>
      </Phone>
      <Row x={30} y={450} w={1020}>
        <div style={{ opacity: vis(t, tBal - 0.4, tHad - 0.3, 0.25) }}><Chip t={t} at={tBal - 0.4} bg={C.coldD} size={36}>📱 mungkin ada balasan</Chip></div>
        <div style={{ opacity: vis(t, tHad, tMirip - 0.3, 0.25) }}><Chip t={t} at={tHad} bg="#c9902a" size={36}>🎰 hadiah kadang muncul</Chip></div>
        <div style={{ opacity: vis(t, tMirip, 1e9, 0.25) }}><Chip t={t} at={tMirip} bg={C.red} size={36}>🔁 ingin cek lagi, dan lagi</Chip></div>
      </Row>
      <Tau t={t} side="l" keys={[[t0 - 0.3, "menemukan-ide"], [tCek - 0.2, "penasaran"], [tHad - 0.2, "menganalisis"], [tBerhenti - 0.4, "khawatir"], [tMirip - 0.2, "oh-begitu"], [tLagi - 0.2, "frustrasi"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 6 · TIPS — Tau right, full body; objects left ===================== */
export const Tips: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.tips[0], tSatu = k("satu", 92), tNapas = k("napas"), tLetak = k("letakkan"), tDua = k("dua", 99), tSibuk = k("sibuk", 103), tBing = k("bingung", 103), tLupa = k("lupa", 103), tTiga = k("tiga", 105.5), tJelas = k("jelas"), tAlih = k("alihkan");
  const breath = 1 + 0.18 * Math.sin((t - tNapas) * 2.2);
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="APA YANG BISA DILAKUKAN" title="3 langkah menenangkan" accent="3" y={170} />
      <Steps t={t} y={395} items={[[tSatu, "1", "beri jeda"], [tDua, "2", "ingat: banyak kemungkinan"], [tTiga, "3", "1 pesan jelas, lalu alihkan"]]} />
      {/* 1 */}
      <div style={{ position: "absolute", left: 40, width: 580, top: 720, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: vis(t, tNapas - 0.3, tDua - 0.3, 0.3) }}>
        <div style={{ width: 250, height: 250, borderRadius: 125, background: "radial-gradient(circle,#bfe4ff,#5fb8ff)", transform: `scale(${breath})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 100 }}>🫁</div>
        <Chip t={t} at={tNapas - 0.2} bg={C.coldD} size={36}>🌬 tarik napas</Chip>
        <div style={{ opacity: on(t, tLetak, 0.3) }}><Chip t={t} at={tLetak} bg={C.ink} size={36}>📵 letakkan ponsel</Chip></div>
      </div>
      {/* 2 */}
      <div style={{ position: "absolute", left: 40, width: 580, top: 720, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: vis(t, tSibuk - 0.8, tTiga - 0.3, 0.3) }}>
        <Chip t={t} at={tSibuk - 0.1} bg={C.orangeD} size={42}>💼 sedang sibuk</Chip>
        <Chip t={t} at={tBing - 0.1} bg={C.coldD} size={42}>🤔 bingung jawab apa</Chip>
        <Chip t={t} at={tLupa - 0.1} bg="#8a7a6d" size={42}>😴 lupa</Chip>
      </div>
      {/* 3 */}
      <Phone t={t} at={tTiga - 0.4} x={60} y={700} w={520} h={560}>
        <Bubble t={t} at={tJelas - 0.3} ticks={2} size={27}>Aku mau bahas soal tadi. Kabari kalau sempat ya 🙂</Bubble>
        <div style={{ alignSelf: "center", marginTop: 30, opacity: on(t, tAlih - 0.1, 0.3), transform: `scale(${pop(t, tAlih - 0.1)})` }}><Pill bg="#3aa56b" size={34}>🌿 alihkan perhatian</Pill></div>
      </Phone>
      <Tau t={t} side="r" keys={[[t0 - 0.3, "menemukan-ide"], [tNapas - 0.3, "senyum"], [tDua - 0.1, "menemukan-ide"], [tSibuk - 0.4, "berpikir"], [tLupa - 0.1, "oh-begitu"], [tTiga - 0.1, "menemukan-ide"], [tAlih - 0.3, "lega"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 7 · SIMPUL — Tau left, full body; alarm right ===================== */
export const Simpul: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.simpul[0], tLebay = k("lebay", 111), tAlarm = k("alarm", 112), tKuno = k("kuno"), tZaman = k("zaman"), tPonsel = k("ponsel", 114);
  const c = cam(t, [[t0, V(6.4, 0.9, -1, 0, 0.5, 250)]]);
  const ring = on(t, tAlarm, 0.3);
  const shake = Math.sin(t * 46) * 0.06 * ring;
  return (
    <AbsoluteFill>
      <Stage cam={c} bg={BG}>
        <Lights dir={[3, 7, 6]} /><Floor color="#dccabb" />
        <group position={[0, 1.0, 0.3]} rotation={[0, 0, shake]} scale={1.15}>
          <Clock min={t * 22} />
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.34, 0.45, 0]}><sphereGeometry args={[0.15, 20, 14]} /><meshStandardMaterial color={C.orangeD} metalness={0.3} roughness={0.4} /></mesh>)}
          {[-1, 1].map((s) => <mesh key={"l" + s} position={[s * 0.32, -0.5, 0]} rotation={[0, 0, s * 0.3]}><cylinderGeometry args={[0.03, 0.03, 0.18, 8]} /><meshStandardMaterial color={C.ink} /></mesh>)}
        </group>
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="INTINYA" title="Bukan kamu yang lebay" accent="lebay" y={170} />
      <Em t={t} at={tAlarm} x={620} y={640} size={90} bob={6}>🔔</Em>
      <Em t={t} at={tAlarm + 0.4} x={880} y={620} size={90} bob={6}>🔔</Em>
      <Row x={420} y={1130} w={640} gap={12}>
        <div style={{ opacity: vis(t, tKuno - 0.2, 1e9, 0.25) }}><Chip t={t} at={tKuno - 0.2} bg={C.orangeD} size={36}>⏰ alarm kuno</Chip></div>
        <div style={{ opacity: vis(t, tPonsel - 0.8, 1e9, 0.25) }}><Chip t={t} at={tPonsel - 0.8} bg={C.coldD} size={36}>📱 zaman ponsel pintar</Chip></div>
      </Row>
      <Tau t={t} side="l" keys={[[t0 - 0.3, "senyum"], [tLebay - 0.1, "oh-begitu"], [tAlarm - 0.3, "menemukan-ide"], [tZaman - 0.3, "berpikir"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 8 · SUMBER — Tau right, half body; reference list left ===================== */
const REFS: [string, string, string, string, number][] = [
  ["Eisenberger dkk. (2003)", "Science · nyeri sosial di otak", "eisenberger", "", 0],
  ["Eisenberger & Lieberman (2004)", "Trends Cogn Sci · alarm sosial", "eisenberger", "", 0.9],
  ["Woo dkk. (2014)", "Nat Commun · nyeri sosial vs fisik", "woo", "", 0],
  ["Dickerson & Kemeny (2004)", "Psychol Bull · stres sosial & kortisol", "dickerson", "", 0],
  ["de Berker dkk. (2016)", "Nat Commun · ketidakpastian & stres", "berker", "", 0],
  ["Baumeister & Leary (1995)", "Psychol Bull · kebutuhan terhubung", "baumeister", "", 0],
  ["Ferster & Skinner (1957)", "Schedules of Reinforcement · hadiah acak", "skinner", "", 0],
];
export const Sumber: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.sumber[0], tIya = k("iya", 118), tDaftar = k("daftar"), tIngat = k("ingat", 132), tProf = k("profesional");
  const cols = [C.coldD, C.coldD, C.coldD, C.red, C.orange, "#3aa56b", "#8a5a2a"];
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="SUMBER" title="Dari penelitian ilmuwan" accent="ilmuwan" y={170} />
      <div style={{ position: "absolute", left: 20, width: 640, top: 430, display: "flex", flexDirection: "column", gap: 16, padding: "20px 18px", borderRadius: 26, background: "rgba(255,250,244,.93)", boxShadow: "0 14px 30px rgba(120,60,20,.16)", opacity: on(t, cue("eisenberger", 118) - 0.4, 0.4) }}>
        {REFS.map(([who, what, key, , dly], i) => (
          <Ref key={i} t={t} at={cue(key, 118) - 0.15 + dly} n={i + 1} who={who} what={what} color={cols[i]} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 20, width: 640, top: 1290, textAlign: "center", opacity: vis(t, tIngat - 0.2), transform: `scale(${pop(t, tIngat - 0.2)})` }}><Pill bg={C.ink} size={28}>ℹ info umum, bukan pengganti profesional</Pill></div>
      <Tau t={t} side="r" half keys={[[t0 - 0.3, "senyum"], [tIya + 0.5, "menganalisis"], [tDaftar - 0.2, "menemukan-ide"], [tIngat - 0.3, "ragu"], [tProf - 0.5, "senyum"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 9 · CTA — Tau left, full body ===================== */
export const Cta: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.cta[0], tLang = k("langsung"), tPura = k("pura"), tTulis = k("tulis", 139), tLike = k("like", 140), tFollow = k("follow", 141), tKimia = k("kimia");
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="KAMU TIM APA?" title="Langsung tanya atau pura-pura?" accent="pura-pura?" y={170} />
      <Row x={400} y={620} w={650} gap={18} dir="column">
        <Chip t={t} at={tLang - 0.3} bg={C.coldD} size={38}>💬 tim langsung tanya</Chip>
        <Chip t={t} at={tPura - 0.3} bg={C.orangeD} size={38}>😎 tim pura-pura santai</Chip>
        <Chip t={t} at={tTulis - 0.2} bg={C.ink} size={38}>✍ tulis di komentar</Chip>
        <Chip t={t} at={tLike - 0.3} bg="rgba(255,250,244,.97)" color={C.ink} size={44}><span style={{ color: C.red }}>♥</span> like</Chip>
        <Chip t={t} at={tFollow - 0.2} bg={C.orange} size={42}>+ Follow @mau.tau.semua</Chip>
      </Row>
      <Tau t={t} side="l" keys={[[t0 - 0.3, "penasaran"], [tLike - 0.4, "antusias"], [tFollow + 0.4, "senyum"], [tKimia - 0.2, "senang"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};
