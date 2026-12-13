// 9:16 cover. Tau stands on the LEFT here (the token & rice covers had him on the right) and faces the bowl.
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFonts } from "./fonts";
import { C } from "./lib";
import { Stage } from "./three/Stage";
import { Lights } from "./three/parts";
import { Floor, NoodleBowl, RainWindow, Table, Wall } from "./three/mie";
import { TauSprite } from "./tauSprite";

loadFonts();
const font = "Rubik";
const Grain: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.05, backgroundImage: "radial-gradient(#000 0.7px, transparent 0.9px)", backgroundSize: "3px 3px" }} />
);
const Halftone: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.35, backgroundImage: "radial-gradient(#e2a27e 1.6px, transparent 2px)", backgroundSize: "10px 10px", WebkitMaskImage: "radial-gradient(ellipse 45% 25% at 0% 100%, #000 0%, transparent 100%), radial-gradient(ellipse 40% 20% at 100% 0%, #000 0%, transparent 100%)" }} />
);

/* Bands: chip 290 · headline 360–720 · 3D + Tau 740–1560 · answer pill 1630 · handle 1750 */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #fbf4ee 0%, #f6ece3 60%, #efd9c7 100%)" }}>
    <Stage width={1080} height={1920} cam={{ pos: [-0.55, 1.75, 7.4], look: [-0.55, 0.85, 0], fov: 40 }} bg="#e4dbd3">
      <Lights dir={[3, 7, 6]} />
      <Floor color="#dccabb" />
      <Wall color="#e7d3c3" />
      <RainWindow position={[0.05, 0.98, -1.6]} scale={0.45} t={2.4} />
      <Table w={14} />
      <group scale={1.25}><NoodleBowl t={2.4} steam={1} position={[0, 0, 0.3]} /></group>
    </Stage>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(246,236,227,.97) 0%, rgba(246,236,227,.93) 34%, rgba(246,236,227,0) 40%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center" }}>
      <span style={{ display: "inline-block", padding: "10px 26px", borderRadius: 999, background: C.orange, color: "#fff", fontFamily: font, fontWeight: 800, fontSize: 32, letterSpacing: 2 }}>KOK BISA?</span>
    </div>
    <div style={{ position: "absolute", left: 50, right: 50, top: 370, textAlign: "center", fontFamily: font, fontWeight: 900, fontSize: 108, lineHeight: 1.0, letterSpacing: -3, color: C.ink, textShadow: "0 6px 0 #fff" }}>
      Mi instan<br />lebih enak<br />saat <span style={{ color: C.orange }}>hujan?</span>
    </div>
    <TauSprite t={0} talk={false} face="r" cam={{ pos: [0, 1.45, 6.0], look: [0, 1.3, 0], fov: 40 }} pos={[-0.95, 0, 0.45]} scale={0.86} keys={[[0, "penasaran"]]} />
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
