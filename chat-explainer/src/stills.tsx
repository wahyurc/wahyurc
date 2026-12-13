// 9:16 cover. Tau stands on the RIGHT here and faces the phone on the left.
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFonts } from "./fonts";
import { C } from "./lib";
import { Stage } from "./three/Stage";
import { Lights } from "./three/parts";
import { Floor } from "./three/mie";
import { Bubble, Phone } from "./chatui";
import { TauSprite } from "./tauSprite";

loadFonts();
const font = "Rubik";
const Grain: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.05, backgroundImage: "radial-gradient(#000 0.7px, transparent 0.9px)", backgroundSize: "3px 3px" }} />
);
const Halftone: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.35, backgroundImage: "radial-gradient(#e2a27e 1.6px, transparent 2px)", backgroundSize: "10px 10px", WebkitMaskImage: "radial-gradient(ellipse 45% 25% at 0% 100%, #000 0%, transparent 100%), radial-gradient(ellipse 40% 20% at 100% 0%, #000 0%, transparent 100%)" }} />
);

/* Bands: chip 290 · headline 360–720 · phone + Tau 740–1560 · pill 1630 · handle 1750 */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #fbf4ee 0%, #f6ece3 60%, #efd9c7 100%)" }}>
    <Stage width={1080} height={1920} cam={{ pos: [0, 1.5, 8], look: [0, 1, 0], fov: 40 }} bg="#e4dbd3">
      <Lights dir={[3, 7, 6]} />
      <Floor color="#dccabb" />
    </Stage>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(246,236,227,.97) 0%, rgba(246,236,227,.93) 34%, rgba(246,236,227,0) 40%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center" }}>
      <span style={{ display: "inline-block", padding: "10px 26px", borderRadius: 999, background: "#1d8cff", color: "#fff", fontFamily: font, fontWeight: 800, fontSize: 32, letterSpacing: 2 }}>KOK BISA?</span>
    </div>
    <div style={{ position: "absolute", left: 50, right: 50, top: 370, textAlign: "center", fontFamily: font, fontWeight: 900, fontSize: 104, lineHeight: 1.0, letterSpacing: -3, color: C.ink, textShadow: "0 6px 0 #fff" }}>
      Chat <span style={{ color: "#1d8cff" }}>dibaca</span><br />tak dibalas<br />kok <span style={{ color: C.orange }}>sakit?</span>
    </div>
    <Phone t={5} x={40} y={830} w={520} h={720} tilt={-3}>
      <Bubble t={5} at={0} ticks={3}>Lagi sibuk nggak? 😊</Bubble>
      <div style={{ alignSelf: "flex-end", fontFamily: font, fontWeight: 800, fontSize: 24, color: "#1d8cff" }}>Dibaca ✓✓</div>
      <div style={{ alignSelf: "center", marginTop: 50, fontSize: 130 }}>🦗</div>
    </Phone>
    <TauSprite t={0} talk={false} face="l" cam={{ pos: [0, 1.45, 6.0], look: [0, 1.3, 0], fov: 40 }} pos={[0.95, 0, 0.45]} scale={0.86} keys={[[0, "khawatir"]]} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1630, textAlign: "center" }}>
      <span style={{ display: "inline-block", padding: "18px 34px", borderRadius: 28, background: C.ink, color: "#fff", fontFamily: font, fontWeight: 900, fontSize: 50 }}>
        Ada <span style={{ color: C.orangeL }}>3 alasan</span> ilmiahnya 🧠
      </span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1750, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 34, color: "#8a7a6d" }}>IG: @mau.tau.semua</div>
    <Halftone />
    <Grain />
  </AbsoluteFill>
);
