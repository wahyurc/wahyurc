import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage } from "../three/Stage";
import { Lights } from "../three/parts";
import { RealBrain, Floor, V3 } from "../three/mie";
import { Tower } from "../three/tower";
import { Cine } from "../cine";
import { Phone, Ref } from "../chatui";
import { C, SCENES, cue, eIn, eSoft, lerp, on, pop, eOut, eBack } from "../lib";
const eOut3 = eOut, eBack3 = eBack;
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
      pos={half ? [x * 1.05, -0.3, 0.45] : [x, 0, 0.45]} scale={half ? 0.8 : 0.62}
    />
  );
  if (!half) return inner;
  // half-body: fade out softly behind the caption so the cut-off looks intentional
  return <div style={{ position: "absolute", inset: 0, WebkitMaskImage: "linear-gradient(180deg,#000 0,#000 1290px,transparent 1385px)", maskImage: "linear-gradient(180deg,#000 0,#000 1290px,transparent 1385px)" }}>{inner}</div>;
};
const k = (w: string, after = 0, d = 0.1): number => cue(w, after) - d;

/** emoji chip that pops at `at` */
const Chip: React.FC<{ t: number; at: number; out?: number; bg: string; color?: string; size?: number; children: React.ReactNode }> = ({ t, at, out = 1e9, bg, color = "#fff", size = 38, children }) => (
  <Cine t={t} at={at} out={out} r={999} style={{ display: "inline-block" }}><Pill bg={bg} color={color} size={size}>{children}</Pill></Cine>
);
const Em: React.FC<{ t: number; at: number; out?: number; x: number; y: number; size?: number; children: React.ReactNode; bob?: number }> = ({ t, at, out = 1e9, x, y, size = 120, children, bob = 0 }) => (
  <Cine t={t} at={at} out={out} r={size / 2} base="translate(-50%,-50%)" glow="255,210,90" style={{ position: "absolute", left: x, top: y + Math.sin(t * 3) * bob, fontSize: size, lineHeight: 1 }}>{children}</Cine>
);


const BG = "#eadfd5";
const CAM0 = { pos: [0, 1.5, 8] as V3, look: [0, 1, 0] as V3, fov: 40 };
const Row: React.FC<{ x: number; y: number; w: number; gap?: number; dir?: "row" | "column"; children: React.ReactNode }> = ({ x, y, w, gap = 12, dir = "row", children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: dir, flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap }}>{children}</div>
);
const Slot: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => (
  <div style={{ position: "absolute", left: 30, right: 30, top: y, display: "flex", justifyContent: "center" }}>{children}</div>
);
const Card: React.FC<{ t: number; at: number; out?: number; x: number; y: number; w: number; h?: number; bg?: string; children?: React.ReactNode; border?: string }> = ({ t, at, out = 1e9, x, y, w, h, bg = "rgba(255,250,244,.96)", border, children }) => (
  <Cine t={t} at={at} out={out} r={30} style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <div style={{ width: "100%", height: h ? "100%" : undefined, borderRadius: 30, background: bg, boxShadow: "0 16px 34px rgba(80,40,10,.2)", overflow: "hidden", border, fontFamily: "Rubik" }}>{children}</div>
  </Cine>
);
/** labelled progress bar */
const Meter: React.FC<{ t: number; at: number; out?: number; x: number; y: number; w: number; v: number; color: string; label: React.ReactNode; big: string }> = ({ t, at, out = 1e9, x, y, w, v, color, label, big }) => (
  <Cine t={t} at={at} out={out} r={18} style={{ position: "absolute", left: x, top: y, width: w, fontFamily: "Rubik" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontWeight: 900, color: C.ink }}>
      <span style={{ fontSize: 28 }}>{label}</span><span style={{ fontSize: 50, color }}>{big}</span>
    </div>
    <div style={{ marginTop: 6, height: 30, borderRadius: 15, background: "#efe2d6", overflow: "hidden" }}><div style={{ width: `${v * 100}%`, height: "100%", background: color, borderRadius: 15 }} /></div>
  </Cine>
);
const LV = ["#d9784a", "#e8a13a", "#f2c94c", "#7fc47f", "#4fb0c6", "#6a7fd6", "#a06ad6"];
const LevelTag: React.FC<{ t: number; at: number; n: number; text: string; y?: number }> = ({ t, at, n, text, y = 440 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
    <Cine t={t} at={at} r={999} dur={0.85} glow="255,150,60" style={{ display: "inline-block" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 26px 8px 10px", borderRadius: 999, background: C.ink, fontFamily: "Rubik", fontWeight: 900, fontSize: 38, color: "#fff" }}>
        <span style={{ width: 56, height: 56, borderRadius: 28, background: LV[n - 1], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34 }}>{n}</span>{text}
      </div>
    </Cine>
  </div>
);
const Sky: React.FC<{ t: number; at: number; out?: number; x: number; y: number; w: number; h: number; top: string; bot: string; children?: React.ReactNode }> = ({ t, at, out, x, y, w, h, top, bot, children }) => (
  <Card t={t} at={at} out={out} x={x} y={y} w={w} h={h} bg={`linear-gradient(180deg,${top},${bot})`}>{children}</Card>
);
/** HTML labels pinned to the 3D tower: level numbers, the crowd on one level, and the marker (🧒) on the active level */
const TOWER_S = 0.82;
const TowerLabels: React.FC<{ t: number; c: { pos: V3; look: V3; fov: number }; active?: number; crowd?: { at: number; n: number }; build?: number; tCrowd?: number }> = ({ t, c, active = 0, crowd, build = -9, tCrowd = -9 }) => {
  const at = (lvl: number, x: number): [number, number] => project(c, [x * TOWER_S, ((lvl - 1) * 0.36 + 0.15) * TOWER_S, 0.56 * TOWER_S]);
  return (
    <>
      {LV.map((col, i) => {
        const [x, y] = at(i + 1, -0.72);
        return <div key={i} style={{ position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: 22, background: col, border: "3px solid #fff", color: "#fff", fontFamily: "Rubik", fontWeight: 900, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(t, build + i * 0.14, 0.35)})`, opacity: on(t, build + i * 0.14, 0.15) }}>{i + 1}</div>;
      })}
      {crowd && Array.from({ length: crowd.n }).map((_, j) => {
        const [x, y] = at(crowd.at, -0.4 + j * 0.28);
        return <div key={j} style={{ position: "absolute", left: x - 26, top: y - 52 + Math.abs(Math.sin(t * 3 + j * 1.7)) * -6, fontSize: 52, lineHeight: 1, transform: `scale(${pop(t, tCrowd + j * 0.12, 0.35)})` }}>🧍</div>;
      })}
      {active > 0 && (() => {
        const lo = Math.floor(active), f = active - lo;
        const [x1, y1] = at(lo, 0.5), [x2, y2] = at(Math.min(7, lo + 1), 0.5);
        const x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f;
        return <div style={{ position: "absolute", left: x - 40, top: y - 84, fontSize: 78, lineHeight: 1, filter: "drop-shadow(0 6px 6px rgba(0,0,0,.25))" }}>🧒</div>;
      })()}
    </>
  );
};
const cloudX = (t: number, i: number, w: number) => ((t * (60 + i * 25) + i * 210) % (w + 260)) - 130;

/* ===================== 1 · HOOK — Tau left, full body; tower right ===================== */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const tTujuh = k("tujuh", 0, 0.3), tTiga = k("tiga", 3), tBukan = k("bukan", 5), tPuncak = k("puncak"), tKerangka = k("kerangka"), tYuk = k("yuk");
  const c = cam(t, [[0, V(8.6, 1.25, -1, 0, 0.3, 200)]]);
  const act = t < tTiga ? 0 : 3;
  return (
    <AbsoluteFill>
      <Stage cam={c} bg={BG}>
        <Lights dir={[3, 7, 6]} /><Floor color="#dccabb" />
        <Tower t={t} scale={0.82} active={act} build={t - 0.3} mutedK={lerp(t, [tTujuh, tTujuh + 1], [0.7, 0.45])} />
      </Stage>
      <TowerLabels t={t} c={c} build={0.45} tCrowd={tTiga} crowd={t > tTiga ? { at: 3, n: 5 } : undefined} />
      <HeaderFade />
      <Title t={t} at={0.15} chip="KESADARAN" title="7 level kesadaran" accent="7 level" y={170} />
      <>
        <Slot y={450}><div style={{ opacity: vis(t, tTiga - 0.2, tBukan - 0.2, 0.25) }}><Chip t={t} at={tTiga - 0.2} bg={LV[2]} color={C.ink} size={38}>kebanyakan orang berhenti di level 3</Chip></div></Slot>
        <Slot y={450}><div style={{ opacity: vis(t, tBukan, tPuncak + 0.6, 0.25) }}><Chip t={t} at={tBukan} bg={C.coldD} size={38}>bukan karena kurang pintar</Chip></div></Slot>
        <Slot y={450}><div style={{ opacity: vis(t, tPuncak + 0.7, tKerangka - 0.2, 0.25) }}><Chip t={t} at={tPuncak + 0.7} bg={C.red} size={38}>🏔 level 3 terasa seperti puncak</Chip></div></Slot>
        <Slot y={450}><div style={{ opacity: vis(t, tKerangka, 1e9, 0.25) }}><Chip t={t} at={tKerangka} bg="#8a7a6d" size={34}>ℹ kerangka populer, bukan teori baku</Chip></div></Slot>
      </>
      <Tau t={t} side="l" keys={[[0, "penasaran"], [tTiga - 0.4, "menemukan-ide"], [tBukan - 0.2, "senyum"], [tPuncak - 0.5, "bingung"], [tKerangka - 0.2, "ragu"], [tYuk - 0.1, "antusias"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 2 · LEVEL 1 AUTOPILOT — Tau right, half ===================== */
export const L1: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.l1[0], tAuto = k("autopilot"), tBangun = k("bangun"), tJempol = k("jempol"), tOtak = k("otak", 20), tKebiasaan = k("kebiasaan", 20), tWood = k("wendy"), tPersen = k("persen");
  const scroll = (t - tJempol) * 160;
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="LEVEL 1" title="Autopilot" accent="Autopilot" y={170} />
      <LevelTag t={t} at={t0 + 0.4} n={1} text="hidup terjadi padamu" />
      <Phone t={t} at={tBangun - 0.4} x={110} y={540} w={400} h={500} name="Feed 📱">
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, opacity: on(t, tJempol, 0.3) }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: 18, right: 18, top: ((i * 150 - scroll) % 1350 + 1350) % 1350 - 150, height: 130, borderRadius: 22, background: LV[i % 7], opacity: 0.85 }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", fontSize: 110, opacity: 1 - on(t, tJempol, 0.3) }}>⏰</div>
      </Phone>
      <Em t={t} at={tJempol} x={560} y={900} size={100} bob={10}>👍</Em>
      <Row x={20} y={1060} w={620} gap={10} dir="column">
        <Chip t={t} at={tOtak - 0.2} bg={C.coldD} size={34}>🔋 otak hemat energi</Chip>
        <Chip t={t} at={tKebiasaan - 0.1} bg={C.orangeD} size={34}>🔁 diulang → jadi kebiasaan</Chip>
      </Row>
      <Meter t={t} at={tWood - 0.2} x={40} y={1235} w={580} v={lerp(t, [tPersen - 0.3, tPersen + 0.8], [0, 0.43])} color={C.orange} label="aktivitas harian = kebiasaan" big={`±${Math.round(lerp(t, [tPersen - 0.3, tPersen + 0.8], [0, 43]))}%`} />
      <Tau t={t} side="r" half keys={[[t0 - 0.3, "menemukan-ide"], [tBangun - 0.2, "menganalisis"], [tJempol - 0.1, "senyum"], [tOtak - 0.2, "menganalisis"], [tWood - 0.2, "kagum"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 3 · LEVEL 2 IDENTITAS PINJAMAN — Tau left, half ===================== */
export const L2: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.l2[0], tIdent = k("identitas"), tPend = k("pendapatmu"), tTuj = k("tujuanmu"), tAsch = k("asch", 30), tTiga = k("tiga", 35), tSalah = k("salah", 36), tJelas = k("jelas", 38), tTanya = k("pertanyaannya"), tKata = k("kata", 42);
  const lines = [["X", 0.42], ["A", 0.3], ["B", 0.55], ["C", 0.7]] as const;
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="LEVEL 2" title="Identitas pinjaman" accent="pinjaman" y={170} />
      <LevelTag t={t} at={t0 + 0.4} n={2} text="dibentuk orang lain" />
      <Row x={420} y={540} w={640} gap={10}>
        <div style={{ opacity: vis(t, tPend - 0.2, tAsch - 0.4, 0.25) }}><Chip t={t} at={tPend - 0.2} bg={C.coldD} size={32}>👯 opini = opini teman</Chip></div>
        <div style={{ opacity: vis(t, tTuj - 0.2, tAsch - 0.4, 0.25) }}><Chip t={t} at={tTuj - 0.2} bg={C.orangeD} size={32}>👪 tujuan = tujuan orang tua</Chip></div>
      </Row>
      <Card t={t} at={tAsch - 0.3} x={450} y={560} w={590} h={330}>
        <div style={{ padding: "12px 20px", fontWeight: 900, fontSize: 28, color: C.ink }}>eksperimen Asch · garis mana sama dengan ini?</div>
        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", height: 210, padding: "0 20px" }}>
          {lines.map(([n, h]) => (
            <div key={n} style={{ textAlign: "center", fontWeight: 900, fontSize: 30, color: n === "B" && t > tSalah ? C.red : C.ink }}>
              <div style={{ width: 16, height: 200 * h, borderRadius: 8, background: n === "A" && t > tJelas ? "#3aa56b" : "#3b3431", margin: "0 auto 4px" }} />{n}
            </div>
          ))}
        </div>
      </Card>
      <Em t={t} at={tSalah - 0.2} out={tTanya - 0.2} x={760} y={980} size={80}>🧑‍🤝‍🧑🧑‍🤝‍🧑🧑‍🤝‍🧑</Em>
      <Row x={430} y={1050} w={620} gap={10}>
        <div style={{ opacity: vis(t, tSalah - 0.2, tTanya - 0.2, 0.25) }}><Chip t={t} at={tSalah - 0.2} bg={C.red} size={32}>🗣 kelompok: “B!” (salah)</Chip></div>
      </Row>
      <Meter t={t} at={tTiga - 0.3} out={tTanya - 0.2} x={450} y={1160} w={590} v={lerp(t, [tTiga, tTiga + 1], [0, 0.75])} color={C.red} label="ikut jawaban salah ≥ 1×" big="3 dari 4" />
      <Big t={t} at={tKata - 0.4} y={1150} size={56}><span style={{ marginLeft: 380, display: "inline-block" }}>“apa kata orang?” <span style={{ color: C.orange }}>👀</span></span></Big>
      <Tau t={t} side="l" half keys={[[t0 - 0.3, "menemukan-ide"], [tPend - 0.4, "berpikir"], [tAsch - 0.3, "menganalisis"], [tSalah - 0.3, "bingung"], [tTanya - 0.2, "penasaran"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 4 · LEVEL 3 TERJEBAK PIKIRAN — Tau right, half ===================== */
export const L3: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.l3[0], tSuara = k("suara", 46), tBanding = k("membandingkan"), tCemas = k("mencemaskan"), tPikir = k("pikiranmu"), tHarvard = k("harvard"), tMelayang = k("melayang"), tBahagia = k("bahagia"), tJebak = k("jebakannya"), tPintar = k("pintar", 59);
  const c = cam(t, [[t0, V(6.8, 0.9, 1, -0.14, 0.2, 235)]]);
  const bx = project(c, [0, 1.1, 0]);
  const clouds: [number, string, number, number][] = [[tSuara, "💭", -250, -70], [tBanding, "😞", 170, -40], [tCemas, "😰", -200, 150], [tPikir, "🔁", 220, 190]];
  return (
    <AbsoluteFill>
      <Stage cam={c} bg={BG}>
        <Lights dir={[3, 7, 6]} /><Floor color="#dccabb" />
        <group position={[0, 1.0, 0]} rotation={[0.05, -0.5 - (1 - eOut3(on(t, t0 + 0.3, 1.1))) * 1.6, 0]} scale={1.55 * (0.2 + 0.8 * eBack3(on(t, t0 + 0.3, 1.1)))}><RealBrain glow={lerp(t, [tSuara, tPikir], [0.1, 0.8])} hot={0} /></group>
        <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.9, 40]} /><meshStandardMaterial color="#d9c4b0" /></mesh>
      </Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="LEVEL 3" title="Terjebak pikiran" accent="pikiran" y={170} />
      <LevelTag t={t} at={t0 + 0.4} n={3} text="kamu = pikiranmu" />
      {clouds.map(([at, e, dx, dy], i) => (
        <Em key={i} t={t} at={at - 0.1} x={Math.max(80, Math.min(600, bx[0] + dx * 0.6))} y={bx[1] + dy * 0.8 - 80} size={96} bob={8}>{e}</Em>
      ))}
      <Meter t={t} at={tHarvard - 0.3} out={tBahagia + 3} x={30} y={1010} w={600} v={lerp(t, [tMelayang - 0.4, tMelayang + 0.6], [0, 0.47])} color={C.coldD} label="pikiran melayang" big={`±${Math.round(lerp(t, [tMelayang - 0.4, tMelayang + 0.6], [0, 47]))}%`} />
      <Row x={30} y={1130} w={600} gap={10}>
        <div style={{ opacity: vis(t, tBahagia - 0.4, tJebak - 0.3, 0.25) }}><Chip t={t} at={tBahagia - 0.4} bg={C.red} size={34}>😔 jadi kurang bahagia</Chip></div>
        <div style={{ opacity: vis(t, tJebak - 0.1, 1e9, 0.25) }}><Chip t={t} at={tJebak - 0.1} bg={C.ink} size={34}>⚠ terasa pintar & produktif</Chip></div>
      </Row>
      <Tau t={t} side="r" half keys={[[t0 - 0.3, "menemukan-ide"], [tSuara - 0.2, "khawatir"], [tPikir - 0.2, "frustrasi"], [tHarvard - 0.2, "menganalisis"], [tBahagia - 0.5, "kecewa"], [tJebak - 0.2, "bingung"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 5 · LEVEL 4 PENGAMAT — Tau left, half ===================== */
export const L4: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.l4[0], tTanya = k("tanyakan"), tSiapa = k("siapa"), tBukan = k("bukan", 69), tMeng = k("mendengarnya"), tUcla = k("ucla"), tMenamai = k("menamai"), tCemas = k("cemas"), tAlarm = k("alarm", 72);
  const W_ = 590;
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="LEVEL 4" title="Sang pengamat" accent="pengamat" y={170} />
      <LevelTag t={t} at={t0 + 0.4} n={4} text="kamu yang mendengar" />
      <Sky t={t} at={t0 + 0.6} x={450} y={560} w={W_} h={380} top="#8fd0ff" bot="#e6f4ff">
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: cloudX(t, i, W_), top: 40 + i * 95, fontSize: 110, opacity: 0.95 }}>☁️</div>
        ))}
        <div style={{ position: "absolute", right: 24, top: 18, fontSize: 90 }}>☀️</div>
        <div style={{ position: "absolute", left: 18, bottom: 14, padding: "6px 18px", borderRadius: 18, background: "rgba(31,26,23,.8)", color: "#fff", fontWeight: 900, fontSize: 30, opacity: on(t, tBukan - 0.2, 0.3) }}>pikiran = awan · kamu = langit</div>
      </Sky>
      <Big t={t} at={tTanya - 0.2} out={tBukan - 0.4} y={980} size={42}><span style={{ marginLeft: 390, display: "inline-block" }}>“siapa yang <span style={{ color: C.coldD }}>mendengarkan?</span>” 👂</span></Big>
      <Row x={430} y={1030} w={620} gap={10} dir="column">
        <div style={{ opacity: vis(t, tBukan - 0.2, tUcla - 0.3, 0.25) }}><Chip t={t} at={tBukan - 0.2} bg={C.coldD} size={34}>🧍 bukan suaranya, tapi pendengarnya</Chip></div>
        <div style={{ opacity: vis(t, tMenamai - 0.3, 1e9, 0.25) }}><Chip t={t} at={tMenamai - 0.3} bg="#6a7fd6" size={34}>🏷 beri nama: “aku cemas”</Chip></div>
        <div style={{ opacity: vis(t, tAlarm - 0.3, 1e9, 0.25) }}><Chip t={t} at={tAlarm - 0.3} bg="#3aa56b" size={34}>🔔 → 🔕 alarm otak mereda</Chip></div>
      </Row>
      <Tau t={t} side="l" half keys={[[t0 - 0.3, "menemukan-ide"], [tTanya - 0.3, "penasaran"], [tBukan - 0.2, "oh-begitu"], [tUcla - 0.3, "menganalisis"], [tAlarm - 0.3, "lega"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 6 · LEVEL 5 MEMILIH RESPONS — Tau right, half ===================== */
export const L5: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.l5[0], tMemilih = k("memilih"), tJeda = k("jeda"), tReaksi = k("reaksi"), tViktor = k("viktor"), tBos = k("bos"), tSakit = k("sakit"), tBerguna = k("berguna");
  const gap = lerp(t, [tJeda - 0.2, tJeda + 1.2], [0, 1]);
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="LEVEL 5" title="Memilih respons" accent="respons" y={170} />
      <LevelTag t={t} at={t0 + 0.4} n={5} text="ada jeda di antaranya" />
      <Card t={t} at={tJeda - 0.4} x={30} y={560} w={610} h={250}>
        <div style={{ position: "relative", height: "100%" }}>
          <div style={{ position: "absolute", left: 24, top: 40, textAlign: "center", fontWeight: 900, fontSize: 30, color: C.ink }}><div style={{ fontSize: 80 }}>⚡</div>kejadian</div>
          <div style={{ position: "absolute", right: 24, top: 40, textAlign: "center", fontWeight: 900, fontSize: 30, color: C.ink, opacity: on(t, tReaksi - 0.2, 0.3) }}><div style={{ fontSize: 80 }}>😤</div>reaksi</div>
          <div style={{ position: "absolute", left: 175, right: 175, top: 95, height: 70, borderRadius: 35, border: "5px dashed #a06ad6", background: "rgba(160,106,214,.15)", transform: `scaleX(${0.2 + 0.8 * gap})`, opacity: gap, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 34, color: "#7a4aa6" }}>JEDA</div>
        </div>
      </Card>
      <Row x={30} y={840} w={610} gap={10} dir="column">
        <div style={{ opacity: vis(t, tViktor - 0.2, tBos - 0.3, 0.25) }}><Chip t={t} at={tViktor - 0.2} bg="#8a7a6d" size={30}>💬 sering dikaitkan dgn Viktor Frankl</Chip></div>
        <div style={{ opacity: vis(t, tBos - 0.3, 1e9, 0.25) }}><Chip t={t} at={tBos - 0.3} bg={C.red} size={34}>👔 bos mengkritik · sakit ✔</Chip></div>
        <div style={{ opacity: vis(t, tBerguna - 1.0, 1e9, 0.25) }}><Chip t={t} at={tBerguna - 1.0} bg="#3aa56b" size={34}>🤔 “apa yang berguna sekarang?”</Chip></div>
      </Row>
      <Tau t={t} side="r" half keys={[[t0 - 0.3, "menemukan-ide"], [tJeda - 0.3, "menganalisis"], [tViktor - 0.3, "senyum"], [tBos - 0.3, "khawatir"], [tBerguna - 0.8, "berpikir"], [tBerguna, "lega"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 7 · LEVEL 6 KETERHUBUNGAN — Tau left, half ===================== */
export const L6: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.l6[0], tTembok = k("tembok"), tMenipis = k("menipis"), tPeng = k("pengemudi"), tBatin = k("batin"), tFlow = k("flow"), tAstro = k("astronaut"), tBumi = k("bumi"), tTerhub = k("terhubung");
  const wall = lerp(t, [tMenipis - 0.3, tMenipis + 1.5], [54, 6]);
  const earth = on(t, tAstro - 0.3, 0.5);
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="LEVEL 6" title="Keterhubungan" accent="Keterhubungan" y={170} />
      <LevelTag t={t} at={t0 + 0.4} n={6} text="tembok makin tipis" />
      <Card t={t} at={tTembok - 0.3} out={tFlow - 0.3} x={450} y={560} w={590} h={250}>
        <div style={{ position: "relative", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 0 }}>
          <div style={{ width: 230, textAlign: "center", fontWeight: 900, fontSize: 36, color: C.ink }}><div style={{ fontSize: 90 }}>🧍</div>aku</div>
          <div style={{ width: wall, height: 190, background: "repeating-linear-gradient(0deg,#b9845f 0 22px,#9a6b4a 22px 26px)", borderRadius: 6 }} />
          <div style={{ width: 230, textAlign: "center", fontWeight: 900, fontSize: 36, color: C.ink }}><div style={{ fontSize: 90 }}>🌍</div>dunia</div>
        </div>
      </Card>
      <Row x={430} y={850} w={620} gap={10} dir="column">
        <div style={{ opacity: vis(t, tPeng - 0.3, tFlow - 0.3, 0.25) }}><Chip t={t} at={tPeng - 0.3} bg={C.coldD} size={34}>🚗 pengemudi di sebelahmu</Chip></div>
        <div style={{ opacity: vis(t, tBatin - 0.2, tFlow - 0.3, 0.25) }}><Chip t={t} at={tBatin - 0.2} bg="#d9607b" size={34}>💭 dunia batin yang ramai</Chip></div>
        <div style={{ opacity: vis(t, tFlow - 0.2, tAstro - 0.4, 0.25) }}><Chip t={t} at={tFlow - 0.2} bg={C.orangeD} size={34}>🌊 flow · Csikszentmihalyi</Chip></div>
      </Row>
      <Card t={t} at={tAstro - 0.3} x={470} y={540} w={550} h={560} bg="linear-gradient(180deg,#0b1030,#1a2455)">
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }}>
          {Array.from({ length: 24 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i * 97) % 540, top: (i * 61) % 300, width: 4, height: 4, borderRadius: 2, background: "#fff", opacity: 0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i)) }} />)}
          <div style={{ position: "absolute", left: 95, top: 190, width: 360, height: 360, borderRadius: 180, background: "radial-gradient(circle at 35% 30%, #6fc3ff, #1d5fb8 60%, #0d2f66)", transform: `scale(${0.7 + 0.3 * earth})`, boxShadow: "0 0 50px rgba(111,195,255,.5)" }}>
            <div style={{ position: "absolute", left: 70, top: 90, width: 120, height: 90, borderRadius: "50% 40% 55% 45%", background: "#4caf50", transform: "rotate(-20deg)" }} />
            <div style={{ position: "absolute", left: 210, top: 170, width: 100, height: 120, borderRadius: "45% 55% 40% 60%", background: "#4caf50", transform: "rotate(15deg)" }} />
          </div>
        </div>
      </Card>
      <Row x={430} y={1130} w={620} gap={10}>
        <div style={{ opacity: vis(t, tAstro - 0.2, 1e9, 0.25) }}><Chip t={t} at={tAstro - 0.2} bg="#1a2455" size={32}>👨‍🚀 melihat Bumi dari luar angkasa</Chip></div>
        <div style={{ opacity: vis(t, tTerhub - 0.4, 1e9, 0.25) }}><Chip t={t} at={tTerhub - 0.4} bg="#3aa56b" size={34}>🔗 semuanya terhubung</Chip></div>
      </Row>
      <Tau t={t} side="l" half keys={[[t0 - 0.3, "menemukan-ide"], [tTembok - 0.2, "menganalisis"], [tPeng - 0.3, "oh-begitu"], [tFlow - 0.3, "kagum"], [tAstro - 0.3, "takjub"], [tTerhub - 0.3, "senyum"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 8 · LEVEL 7 KESADARAN MURNI — Tau right, half ===================== */
export const L7: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.l7[0], tMurni = k("murni"), tDatang = k("datang", 106), tSaksi = k("menyaksikannya"), tSama = k("sama", 110), tSekilas = k("sekilas"), tSenja = k("senja"), tHalte = k("halte"), tHujan = k("hujan");
  const W_ = 610;
  const dusk = on(t, tSenja - 0.5, 1.0);
  const rain = on(t, tHalte - 0.3, 0.5);
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="LEVEL 7" title="Kesadaran murni" accent="murni" y={170} />
      <LevelTag t={t} at={t0 + 0.4} n={7} text="yang menyaksikan" />
      <Sky t={t} at={tMurni + 0.2} x={20} y={560} w={W_} h={420} top={dusk > 0.5 ? "#ff9a62" : "#8fd0ff"} bot={dusk > 0.5 ? "#6a3f8a" : "#e6f4ff"}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: cloudX(t, i, W_), top: 30 + i * 95, fontSize: 100, opacity: 0.9 * (1 - 0.0 * rain) }}>{rain > 0.5 ? "🌧️" : "☁️"}</div>
        ))}
        <div style={{ position: "absolute", left: 250, top: 150 + 140 * dusk, fontSize: 110, opacity: 0.4 + 0.6 * on(t, tMurni + 0.2, 0.5) }}>{dusk > 0.5 ? "🌇" : "☀️"}</div>
        {rain > 0.1 && Array.from({ length: 22 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i * 53) % W_, top: ((t * 520 + i * 83) % 460) - 30, width: 3, height: 26, background: "rgba(200,225,255,.85)", opacity: rain }} />)}
        <div style={{ position: "absolute", left: 18, bottom: 14, padding: "6px 18px", borderRadius: 18, background: "rgba(31,26,23,.8)", color: "#fff", fontWeight: 900, fontSize: 30, opacity: on(t, tSaksi - 0.2, 0.3) }}>awan lewat · langit tetap</div>
      </Sky>
      <Row x={20} y={1010} w={610} gap={10}>
        <div style={{ opacity: vis(t, tDatang - 0.2, tSekilas - 0.3, 0.25) }}><Chip t={t} at={tDatang - 0.2} bg={C.coldD} size={32}>💭 pikiran datang & pergi</Chip></div>
        <div style={{ opacity: vis(t, tSama - 0.5, tSekilas - 0.3, 0.25) }}><Chip t={t} at={tSama - 0.5} bg="#a06ad6" size={32}>👁 yang menyaksikan: tetap sama</Chip></div>
        <div style={{ opacity: vis(t, tSekilas - 0.2, 1e9, 0.25) }}><Chip t={t} at={tSekilas - 0.2} bg={C.orangeD} size={32}>⚡ dirasakan hanya sekilas</Chip></div>
        <div style={{ opacity: vis(t, tHalte - 0.2, 1e9, 0.25) }}><Chip t={t} at={tHalte - 0.2} bg="#4fb0c6" size={32}>🚏 halte · hujan</Chip></div>
      </Row>
      <Tau t={t} side="r" half keys={[[t0 - 0.3, "menemukan-ide"], [tMurni - 0.2, "oh-begitu"], [tSekilas - 0.3, "berpikir"], [tSenja - 0.3, "senyum"], [tHalte - 0.2, "lega"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 9 · SIMPUL — Tau left, full body; tower right ===================== */
export const Simpul: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.simpul[0], tTangga = k("tangga"), tFajar = k("fajar"), tSiang = k("siang"), tScroll = k("scroll", 124), tPuncak = k("puncak", 129), tMeny = k("menyadari", 129), tLima = k("lima", 133), tSuara = k("suara", 134), tSelamat = k("selamat");
  const c = cam(t, [[t0, V(8.6, 1.25, -1, 0, 0.3, 200)]]);
  const act = lerp(t, [tTangga, tFajar, tFajar + 0.8, tSiang - 0.2, tSiang + 0.8], [3, 3, 6, 6, 1]);
  const act2 = t < tLima ? act : lerp(t, [tSuara, tSelamat - 0.6, tSelamat], [3, 3, 4]);
  return (
    <AbsoluteFill>
      <Stage cam={c} bg={BG}>
        <Lights dir={[3, 7, 6]} /><Floor color="#dccabb" />
        <Tower t={t} scale={0.82} active={act2} mutedK={0.5} />
      </Stage>
      <TowerLabels t={t} c={c} active={act2} />
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="INTINYA" title="Naik-turun, bukan puncak" accent="bukan puncak" y={170} />
      <>
        <Slot y={450}><div style={{ opacity: vis(t, tTangga, tFajar - 0.2, 0.25) }}><Chip t={t} at={tTangga} bg="#8a7a6d" size={38}>bukan tangga sekali panjat</Chip></div></Slot>
        <Slot y={450}><div style={{ opacity: vis(t, tFajar - 0.2, tSiang - 0.3, 0.25) }}><Chip t={t} at={tFajar - 0.2} bg={LV[5]} size={38}>🌅 fajar → level 6</Chip></div></Slot>
        <Slot y={450}><div style={{ opacity: vis(t, tSiang - 0.2, tPuncak - 0.3, 0.25) }}><Chip t={t} at={tSiang - 0.2} bg={LV[0]} size={38}>☀ siang → level 1 (scroll)</Chip></div></Slot>
        <Slot y={450}><div style={{ opacity: vis(t, tPuncak - 0.2, tLima - 0.5, 0.25) }}><Chip t={t} at={tPuncak - 0.2} bg={C.ink} size={38}>🎯 tujuan: menyadari kamu di mana</Chip></div></Slot>
        <Slot y={450}><div style={{ opacity: vis(t, tLima - 0.4, tSelamat - 0.3, 0.25) }}><Chip t={t} at={tLima - 0.4} bg={C.red} size={34}>“aku pasti level 5” = suara level 3</Chip></div></Slot>
        <Slot y={450}><div style={{ opacity: vis(t, tSelamat - 0.1, 1e9, 0.25) }}><Chip t={t} at={tSelamat - 0.1} bg="#3aa56b" size={40}>🎉 selamat datang di level 4</Chip></div></Slot>
      </>
      <Tau t={t} side="l" keys={[[t0 - 0.3, "menemukan-ide"], [tFajar - 0.2, "senyum"], [tSiang - 0.2, "kecewa"], [tPuncak - 0.3, "menemukan-ide"], [tLima - 0.4, "bingung"], [tSelamat - 0.3, "senang"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 10 · SUMBER — Tau right, half ===================== */
const REFS: [string, string, string][] = [
  ["Wood, Quinn & Kashy (2002)", "JPSP · kebiasaan sehari-hari", "wood"],
  ["Asch (1956)", "Psychol Monographs · konformitas", "asch"],
  ["Killingsworth & Gilbert (2010)", "Science · pikiran melayang", "killingsworth"],
  ["Lieberman dkk. (2007)", "Psychol Sci · menamai emosi", "lieberman"],
  ["Csikszentmihalyi (1990)", "Flow: psikologi pengalaman optimal", "csikszentmihalyi"],
  ["Yaden dkk. (2016)", "Psychol Consciousness · overview effect", "csikszentmihalyi"],
];
export const Sumber: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.sumber[0], tIya = k("iya", 140), tDaftar = k("daftar"), tIngat = k("ingat", 148), tBaku = k("baku");
  const cols = [LV[0], LV[1], LV[2], LV[3], LV[4], LV[5]];
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="SUMBER" title="Dari penelitian psikologi" accent="penelitian" y={170} />
      <div style={{ position: "absolute", left: 20, width: 640, top: 430, display: "flex", flexDirection: "column", gap: 18, padding: "20px 18px", borderRadius: 26, background: "rgba(255,250,244,.93)", boxShadow: "0 14px 30px rgba(120,60,20,.16)", opacity: on(t, cue("wood", 140) - 0.4, 0.4) }}>
        {REFS.map(([who, what, key], i) => (
          <Ref key={i} t={t} at={cue(key, 140) - 0.15 + (i === 5 ? 0.9 : 0)} n={i + 1} who={who} what={what} color={cols[i]} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 20, width: 640, top: 1210, textAlign: "center", opacity: vis(t, tIngat - 0.2), transform: `scale(${pop(t, tIngat - 0.2)})` }}><Pill bg={C.ink} size={28}>ℹ 7 level = metafora populer, bukan teori baku</Pill></div>
      <Tau t={t} side="r" half keys={[[t0 - 0.3, "senyum"], [tIya + 0.5, "menganalisis"], [tDaftar - 0.2, "menemukan-ide"], [tIngat - 0.3, "ragu"], [tBaku - 0.4, "senyum"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ===================== 11 · CTA — Tau left, full body ===================== */
export const Cta: React.FC<{ t: number }> = ({ t }) => {
  const t0 = SCENES.cta[0], tBerapa = k("berapa"), tTulis = k("tulis", 155), tLike = k("like", 155), tFollow = k("follow", 156), tJelajahi = k("jelajahi");
  return (
    <AbsoluteFill>
      <Stage cam={CAM0} bg={BG}><Lights dir={[3, 7, 6]} /><Floor color="#dccabb" /></Stage>
      <HeaderFade />
      <Title t={t} at={t0 + 0.2} chip="KAMU DI MANA?" title="Level berapa kamu hari ini?" accent="Level berapa" y={170} />
      <div style={{ position: "absolute", left: 420, width: 620, top: 440, display: "flex", flexDirection: "column", gap: 8 }}>
        {["autopilot", "identitas pinjaman", "terjebak pikiran", "sang pengamat", "memilih respons", "keterhubungan", "kesadaran murni"].map((n, i) => (
          <div key={i} style={{ opacity: on(t, t0 + 0.8 + i * 0.12, 0.3), transform: `translateX(${(1 - on(t, t0 + 0.8 + i * 0.12, 0.3)) * 40}px)`, display: "flex", alignItems: "center", gap: 12, padding: "6px 18px 6px 8px", borderRadius: 999, background: "rgba(255,250,244,.96)", fontFamily: "Rubik", fontWeight: 800, fontSize: 30, color: C.ink, boxShadow: "0 6px 14px rgba(120,60,20,.12)" }}>
            <span style={{ width: 44, height: 44, borderRadius: 22, background: LV[i], color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900 }}>{i + 1}</span>{n}
          </div>
        ))}
      </div>
      <Row x={400} y={1000} w={650} gap={12} dir="column">
        <Chip t={t} at={tTulis - 0.2} bg={C.ink} size={38}>✍ tulis di komentar</Chip>
        <Chip t={t} at={tLike - 0.3} bg="rgba(255,250,244,.97)" color={C.ink} size={44}><span style={{ color: C.red }}>♥</span> like</Chip>
        <Chip t={t} at={tFollow - 0.2} bg={C.orange} size={42}>+ Follow @mau.tau.semua</Chip>
      </Row>
      <Tau t={t} side="l" keys={[[t0 - 0.3, "penasaran"], [tTulis - 0.4, "antusias"], [tFollow + 0.4, "senyum"], [tJelajahi - 0.2, "senang"]]} />
      <Halftone opacity={0.3} />
    </AbsoluteFill>
  );
};
