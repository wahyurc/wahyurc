// 9:16 cover. Tau stands on the LEFT here and faces the tower on the right.
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFonts } from "./fonts";
import { C } from "./lib";
import { Stage } from "./three/Stage";
import { Lights } from "./three/parts";
import { Floor } from "./three/mie";
import { Tower } from "./three/tower";
import { project } from "./ui";
import { TauSprite } from "./tauSprite";

loadFonts();
const font = "Rubik";
const Grain: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.05, backgroundImage: "radial-gradient(#000 0.7px, transparent 0.9px)", backgroundSize: "3px 3px" }} />
);
const Halftone: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.35, backgroundImage: "radial-gradient(#e2a27e 1.6px, transparent 2px)", backgroundSize: "10px 10px", WebkitMaskImage: "radial-gradient(ellipse 45% 25% at 0% 100%, #000 0%, transparent 100%), radial-gradient(ellipse 40% 20% at 100% 0%, #000 0%, transparent 100%)" }} />
);

const CAM = { pos: [-1.0, 1.9, 9.2] as [number, number, number], look: [-1.0, 1.1, 0] as [number, number, number], fov: 40 };
const COL = ["#d9784a", "#e8a13a", "#f2c94c", "#7fc47f", "#4fb0c6", "#6a7fd6", "#a06ad6"];
const at = (lvl: number, x: number) => project(CAM, [x * 0.8, ((lvl - 1) * 0.36 + 0.15) * 0.8, 0.56 * 0.8]);
const CoverLabels = (
  <>
    {COL.map((col, i) => { const [x, y] = at(i + 1, -0.72); return <div key={i} style={{ position: "absolute", left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: 26, background: col, border: "4px solid #fff", color: "#fff", fontFamily: "Rubik", fontWeight: 900, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>; })}
    {[0, 1, 2, 3, 4].map((j) => { const [x, y] = at(3, -0.4 + j * 0.28); return <div key={"c" + j} style={{ position: "absolute", left: x - 30, top: y - 62, fontSize: 62, lineHeight: 1 }}>🧍</div>; })}
  </>
);

/* Bands: chip 290 · headline 360–720 · tower + Tau 740–1560 · pill 1630 · handle 1750 */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #fbf4ee 0%, #f6ece3 60%, #efd9c7 100%)" }}>
    <Stage width={1080} height={1920} cam={CAM} bg="#e4dbd3">
      <Lights dir={[3, 7, 6]} />
      <Floor color="#dccabb" />
      <Tower t={2} scale={0.8} active={3} mutedK={0.3} />
    </Stage>
    {CoverLabels}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(246,236,227,.97) 0%, rgba(246,236,227,.93) 34%, rgba(246,236,227,0) 40%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center" }}>
      <span style={{ display: "inline-block", padding: "10px 26px", borderRadius: 999, background: "#a06ad6", color: "#fff", fontFamily: font, fontWeight: 800, fontSize: 32, letterSpacing: 2 }}>7 LEVEL KESADARAN</span>
    </div>
    <div style={{ position: "absolute", left: 50, right: 50, top: 370, textAlign: "center", fontFamily: font, fontWeight: 900, fontSize: 112, lineHeight: 1.0, letterSpacing: -3, color: C.ink, textShadow: "0 6px 0 #fff" }}>
      Kamu stuck<br />di level <span style={{ color: C.orange }}>berapa?</span>
    </div>
    <TauSprite t={0} talk={false} face="r" cam={{ pos: [0, 1.45, 6.0], look: [0, 1.3, 0], fov: 40 }} pos={[-0.95, 0, 0.45]} scale={0.68} keys={[[0, "penasaran"]]} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1630, textAlign: "center" }}>
      <span style={{ display: "inline-block", padding: "18px 34px", borderRadius: 28, background: C.ink, color: "#fff", fontFamily: font, fontWeight: 900, fontSize: 48 }}>
        Kebanyakan orang berhenti di <span style={{ color: C.orangeL }}>level 3</span>
      </span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1750, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 34, color: "#8a7a6d" }}>IG: @mau.tau.semua</div>
    <Halftone />
    <Grain />
  </AbsoluteFill>
);
