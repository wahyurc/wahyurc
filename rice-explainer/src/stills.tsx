// Companion images for posting: a 9:16 cover (TikTok / Reels) and a 4:5 Instagram carousel.
// Same procedural 3D rice cooker and palette as the video. Fixed, non-overlapping layout bands.
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFonts } from "./fonts";
import { C } from "./lib";
import { Stage } from "./three/Stage";
import { Lights } from "./three/parts";
import { Clock, DigitalCooker, LEVER, RiceBowl, RiceCooker } from "./three/rice";
import { TauSprite } from "./tauSprite";

loadFonts();
const font = "Rubik";
const T = 2.4;
type V3 = [number, number, number];
const Floor: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
    <planeGeometry args={[80, 80]} />
    <meshStandardMaterial color="#f1dfd0" />
  </mesh>
);
const Grain: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.05, backgroundImage: "radial-gradient(#000 0.7px, transparent 0.9px)", backgroundSize: "3px 3px" }} />
);
const Halftone: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.35, backgroundImage: "radial-gradient(#e2a27e 1.6px, transparent 2px)", backgroundSize: "10px 10px", WebkitMaskImage: "radial-gradient(ellipse 45% 25% at 0% 100%, #000 0%, transparent 100%), radial-gradient(ellipse 40% 20% at 100% 0%, #000 0%, transparent 100%)" }} />
);
const Chip2: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.orange }) => (
  <span style={{ display: "inline-block", padding: "10px 26px", borderRadius: 999, background: bg, color: "#fff", fontFamily: font, fontWeight: 800, fontSize: 32, letterSpacing: 2 }}>{children}</span>
);
const Pill2: React.FC<{ children: React.ReactNode; bg: string; color?: string; size?: number }> = ({ children, bg, color = "#fff", size = 40 }) => (
  <span style={{ display: "inline-block", padding: "12px 28px", borderRadius: 999, background: bg, color, fontFamily: font, fontWeight: 900, fontSize: size, boxShadow: "0 10px 22px rgba(120,60,20,.15)" }}>{children}</span>
);
const B: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => <b style={{ color: c, fontWeight: 800 }}>{children}</b>;
const Klik: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 110 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%) rotate(-6deg)", fontFamily: font, fontWeight: 900, fontSize: size, color: C.orange, WebkitTextStroke: "6px #fff", paintOrder: "stroke", textShadow: "0 10px 24px rgba(160,60,10,.3)" }}>KLIK!</div>
);
const cooked = { water: 0, rice: 0.695, swell: 1, cooked: 1 };

/* ===================== COVER 1080×1920 =====================
   Bands: chip 300 · headline 370–720 · 3D 760–1400 · answer pill 1440 · handle 1570 */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #fbf4ee 0%, #f6ece3 60%, #efd9c7 100%)" }}>
    <Stage width={1080} height={1920} cam={{ pos: [0.78, 1.45, 9.4], look: [0.78, 1.05, 0], fov: 40 }} bg="#f6ece3">
      <Lights dir={[3, 7, 6]} />
      <Floor />
      <RiceCooker t={T} cut={1} lever={LEVER.off} heat={0} warm={1} ferriteHeat={0.6} {...cooked} />
    </Stage>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(246,236,227,.97) 0%, rgba(246,236,227,.93) 36%, rgba(246,236,227,0) 42%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center" }}><Chip2>KOK BISA?</Chip2></div>
    <div style={{ position: "absolute", left: 50, right: 50, top: 380, textAlign: "center", fontFamily: font, fontWeight: 900, fontSize: 104, lineHeight: 1.0, letterSpacing: -3, color: C.ink, textShadow: "0 6px 0 #fff" }}>
      Rice cooker<br />tahu nasi <span style={{ color: C.orange }}>matang</span><br />dari mana?
    </div>
    <TauSprite t={0} talk={false} face="l" cam={{ pos: [0, 1.45, 6.0], look: [0, 1.3, 0], fov: 40 }} pos={[0.95, 0, 0.45]} scale={0.86} keys={[[0, "terkejut"]]} />
    <Klik x={300} y={850} size={96} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1630, textAlign: "center" }}>
      <span style={{ display: "inline-block", padding: "18px 34px", borderRadius: 28, background: C.ink, color: "#fff", fontFamily: font, fontWeight: 900, fontSize: 50 }}>
        Rahasianya: <span style={{ color: C.orangeL }}>🧲 magnet kecil</span>
      </span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1750, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 34, color: "#8a7a6d" }}>IG: @mau.tau.semua</div>
    <Halftone />
    <Grain />
  </AbsoluteFill>
);

/* ===================== CAROUSEL 1080×1350 =====================
   Bands: chip 70 · title 130–330 · 3D 330–1040 · text card 1060–1250 · footer 1280 */
const SW = 1080, SH = 1350;
const Slide: React.FC<{ n: number; chip: string; title: React.ReactNode; card: React.ReactNode; scene: React.ReactNode; cam: { pos: V3; look: V3 }; chipBg?: string; overlay?: React.ReactNode }> = ({ n, chip, title, card, scene, cam, chipBg, overlay }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #fbf4ee 0%, #f6ece3 60%, #efd9c7 100%)" }}>
    <Stage width={SW} height={SH} cam={{ ...cam, fov: 40 }} bg="#f6ece3">
      <Lights dir={[3, 8, 6]} />
      <Floor />
      {scene}
    </Stage>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(246,236,227,.97) 0%, rgba(246,236,227,.88) 22%, rgba(246,236,227,0) 30%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(246,236,227,.97) 0%, rgba(246,236,227,.85) 20%, rgba(246,236,227,0) 30%)" }} />
    {overlay}
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center" }}><Chip2 bg={chipBg}>{chip}</Chip2></div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 140, textAlign: "center", fontFamily: font, fontWeight: 900, fontSize: 74, lineHeight: 1.02, letterSpacing: -2, color: C.ink, textShadow: "0 4px 0 #fff" }}>{title}</div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 1060, padding: "22px 30px", borderRadius: 28, background: "rgba(255,250,244,.97)", boxShadow: "0 14px 30px rgba(120,60,20,.15)", fontFamily: "Inter", fontWeight: 600, fontSize: 35, lineHeight: 1.3, color: "#3b322c", textAlign: "center" }}>{card}</div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 1280, display: "flex", justifyContent: "space-between", fontFamily: font, fontWeight: 800, fontSize: 28, color: "#8a7a6d" }}>
      <span>IG: @mau.tau.semua</span><span>{n}/6 {n < 6 ? "→" : ""}</span>
    </div>
    <Halftone />
    <Grain />
  </AbsoluteFill>
);

export const Carousel: React.FC<{ index: number }> = ({ index }) => {
  if (index === 1)
    return (
      <Slide n={1} chip="KOK BISA?" title={<>Nggak punya timer, kok tahu nasi <span style={{ color: C.orange }}>matang</span>?</>}
        cam={{ pos: [0.5, 1.9, 5.4], look: [0, 0.55, 0] }}
        scene={<RiceCooker t={T} cut={0} turn={1} lever={LEVER.on} heat={0} cook={1} water={0.66} rice={0.585} rotation={[0, -0.25, 0]} />}
        overlay={<div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", gap: 14 }}>
          {["⏱ timer", "📷 kamera", "🧠 otak"].map((s) => <Pill2 key={s} bg="rgba(255,250,244,.97)" color={C.ink} size={34}>{s} <span style={{ color: C.red }}>✕</span></Pill2>)}
        </div>}
        card={<>Rice cooker nggak punya timer, kamera, apalagi otak. Tapi selalu tahu kapan nasimu matang. <B c={C.orangeD}>Rahasianya ada di bawah panci.</B> Geser →</>} />
    );
  if (index === 2)
    return (
      <Slide n={2} chip="SAAT TUAS DITEKAN" title={<><span style={{ color: C.red }}>Magnet</span> naik & menempel</>}
        cam={{ pos: [0.1, 0.62, 2.35], look: [0.1, 0.34, 0] }}
        scene={<RiceCooker t={T} cut={1} lever={LEVER.on} heat={1} cook={1} water={0.66} rice={0.585} magnetGlow={0.8} />}
        overlay={<div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", gap: 14 }}>
          <Pill2 bg={C.red} size={34}>magnet</Pill2><Pill2 bg="#6d5a4d" size={34}>keping logam khusus</Pill2>
        </div>}
        card={<>Tuas ditekan → magnet naik dan <B c={C.red}>menempel</B> ke keping logam khusus di bawah panci. Selama menempel, saklar tertahan dan <B c={C.orangeD}>pemanas terus bekerja</B>.</>} />
    );
  if (index === 3)
    return (
      <Slide n={3} chip="TRIK FISIKA" title={<>Suhu tertahan di <span style={{ color: C.orange }}>100°C</span></>}
        cam={{ pos: [0, 1.25, 4.1], look: [0, 0.62, 0] }}
        scene={<RiceCooker t={T} cut={1} lever={LEVER.on} heat={1} cook={1} water={0.68} rice={0.64} swell={0.5} cooked={0.4} bubbles={1} steam={1} />}
        overlay={<div style={{ position: "absolute", left: 0, right: 0, top: 940, display: "flex", justifyContent: "center", gap: 12, alignItems: "center" }}>
          <Pill2 bg={C.red} size={34}>🔥 panas</Pill2><span style={{ fontFamily: font, fontWeight: 900, fontSize: 40 }}>→</span><Pill2 bg={C.coldD} size={34}>💨 uap</Pill2>
        </div>}
        card={<>Selama masih ada air, suhunya tertahan sekitar <B c={C.orangeD}>100°C</B>. Panasnya dipakai untuk mengubah air jadi <B c={C.coldD}>uap</B>, bukan untuk menaikkan suhu.</>} />
    );
  if (index === 4)
    return (
      <Slide n={4} chip="SAAT AIR HABIS" title={<>Magnet lepas, <span style={{ color: C.orange }}>klik!</span></>}
        cam={{ pos: [0.12, 1.1, 6.0], look: [0.12, 0.55, 0] }}
        scene={<RiceCooker t={T} cut={1} lever={LEVER.off} heat={0} warm={1} ferriteHeat={0.8} {...cooked} />}
        overlay={<><Klik x={800} y={880} size={92} />
          <div style={{ position: "absolute", left: 60, top: 350 }}><Pill2 bg={C.red} size={36}>🔥 titik Curie</Pill2></div></>}
        card={<>Air habis → suhu naik melewati 100°C. Keping logam tadi sampai di <B c={C.red}>titik Curie</B>: tidak bisa ditarik magnet lagi. Pegas menarik magnet turun, <B c={C.orangeD}>klik!</B> Lampu pindah ke warm.</>} />
    );
  if (index === 5)
    return (
      <Slide n={5} chip="JADI SEBENARNYA" title={<>Yang dia tahu cuma: <span style={{ color: C.coldD }}>air habis</span></>}
        cam={{ pos: [1.2, 2.0, 9.5], look: [1.2, 0.65, 0] }}
        scene={<>
          <RiceCooker t={T} cut={1} lever={LEVER.off} heat={0.2} warm={1} {...cooked} />
          <DigitalCooker t={T} position={[2.7, 0.03, -0.2]} rotation={[0, -0.35, 0]} lcd="65°" />
        </>}
        overlay={<div style={{ position: "absolute", left: 60, right: 60, top: 940, display: "flex", justifyContent: "space-between" }}>
          <Pill2 bg={C.red} size={32}>klasik: magnet</Pill2><Pill2 bg={C.coldD} size={32}>digital: sensor + chip</Pill2>
        </div>}
        card={<>Rice cooker <B c={C.ink}>tidak tahu</B> nasimu matang. Di mode warm, ia jaga nasi sekitar <B c={C.orangeD}>65°C</B>. Versi digital pakai <B c={C.coldD}>sensor suhu + chip</B>, tapi prinsipnya sama.</>} />
    );
  return (
    <Slide n={6} chip="BIAR NASI PAS" title={<><span style={{ color: C.orange }}>3</span> hal penting</>}
      cam={{ pos: [0, 2.1, 4.3], look: [0, 0.45, 0] }}
      scene={<>
        <RiceBowl scale={0.8} yellow={0} />
        <Clock position={[0.55, 0.9, -0.5]} scale={0.8} hours={2.3} />
      </>}
      card={<><B c={C.orangeD}>①</B> takaran air pas · <B c={C.orangeD}>②</B> panci & pelat bersih, kering<br /><B c={C.orangeD}>③</B> jangan kelamaan di mode warm<br /><b style={{ fontWeight: 800 }}>💬 Kamu tim nasi pulen atau tim pera?</b></>} />
  );
};
