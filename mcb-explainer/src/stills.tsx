// Posting cover 1080×1920 (TikTok / Reels). Same 3D MCB + PNG Tau + palette as the video.
// Layout bands are fixed and kept inside the IG grid 3:4 crop (y 240–1680) so nothing important is cut.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFonts } from "./fonts";
import { C } from "./lib";
import { Stage } from "./three/Stage";
import { Lights } from "./three/parts";
import { GiantMCB, Glow, MCB0, McbState } from "./three/mcb";

loadFonts();
const font = "Rubik";

const Studio: React.FC = () => (
  <>
    <mesh position={[0, 3, -0.6]} receiveShadow><planeGeometry args={[40, 12]} /><meshStandardMaterial color="#e6eaf0" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#dde2e9" /></mesh>
  </>
);

const tripped: McbState = { ...MCB0, on: 0, open: 1, latch: 1, bend: 0.55, heat: 0.6, coil: 0.4, plunger: 0.6, arc: 0.35, flow: 0 };

export const Cover: React.FC<{ s?: number }> = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Stage width={1080} height={1920} cam={{ pos: [0.95, 1.5, 7.2], look: [0.95, 1.18, 0], fov: 40 }} bg="#e9edf2">
      <Lights dir={[2, 6, 6]} />
      <Studio />
      <Glow position={[0.2, 1.0, -0.3]} color={C.yellow} o={0.45} s={2.0} />
      <GiantMCB t={2.2} s={tripped} position={[0.2, 1.02, 0]} scale={0.6} wires={1.1} />
    </Stage>
    {/* calm the top band so the headline reads cleanly */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(238,241,245,.98) 0%, rgba(238,241,245,.95) 33%, rgba(238,241,245,0) 40%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(238,241,245,.96) 0%, rgba(238,241,245,.9) 16%, rgba(238,241,245,0) 26%)" }} />

    {/* Tau: right side, pointing left at the MCB */}
    <div style={{ position: "absolute", left: 790, top: 1505, width: 420, height: 60, transform: "translateX(-50%)", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(20,30,50,.28) 0%, rgba(20,30,50,0) 70%)" }} />
    <Img src={staticFile("tau/menunjuk.png")} style={{ position: "absolute", left: 790 - 360, top: 1505 - 1020 * (1 - 0.075), height: 1020, width: 1020 * (2121 / 3000), filter: "drop-shadow(0 18px 24px rgba(20,30,50,.18))" }} />

    {/* JEGLEK burst over the tripped MCB */}
    <div style={{ position: "absolute", left: 300, top: 1430, transform: "translate(-50%,-50%) rotate(-8deg)", fontFamily: font, fontWeight: 900, fontStyle: "italic", fontSize: 112, color: C.yellow, WebkitTextStroke: "10px " + C.ink, paintOrder: "stroke", letterSpacing: 2, textShadow: "0 14px 30px rgba(0,0,0,.3)" }}>JEGLEK!</div>

    <div style={{ position: "absolute", left: 0, right: 0, top: 285, textAlign: "center" }}>
      <span style={{ display: "inline-block", padding: "10px 28px", borderRadius: 999, background: C.yellow, color: C.ink, fontFamily: font, fontWeight: 800, fontSize: 34, letterSpacing: 2 }}>KOK BISA?</span>
    </div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 355, textAlign: "center", fontFamily: font, fontWeight: 900, fontSize: 112, lineHeight: 1.0, letterSpacing: -3, color: C.ink, textShadow: "0 6px 0 #fff" }}>
      Listrik <span style={{ color: C.red }}>jeglek</span>,<br />siapa yang<br />matiin?
    </div>

    <div style={{ position: "absolute", left: 0, right: 0, top: 1545, textAlign: "center" }}>
      <span style={{ display: "inline-block", padding: "16px 34px", borderRadius: 28, background: C.ink, color: "#fff", fontFamily: font, fontWeight: 900, fontSize: 48, boxShadow: "0 12px 26px rgba(20,30,50,.2)" }}>
        Pelakunya <span style={{ color: C.yellowL }}>bukan PLN</span> 👀
      </span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1652, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 30, color: "#7b8593" }}>IG: @mau.tau.semua</div>
  </AbsoluteFill>
);
