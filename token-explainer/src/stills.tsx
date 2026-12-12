// Cover posting 1080×1920 (TikTok / Reels). Bagian penting di dalam potongan grid IG 3:4 (y 240–1680).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFonts } from "./fonts";
import { C } from "./lib";
import { Stage } from "./three/Stage";
import { Lights } from "./three/parts";
import { Glow } from "./three/mcb";
import { PrepaidMeter, Studio } from "./three/token";
import POSES from "./poses.json";

loadFonts();
const font = "Rubik";
const TAU = (POSES as Record<string, { w: number; h: number; foot: number; fx: number }>).terkejut;

export const Cover: React.FC = () => {
  const H = 1060, s = H / TAU.foot, fx = 800, fy = 1540;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Stage width={1080} height={1920} cam={{ pos: [0.35, 1.45, 5.0], look: [0.35, 1.3, 0], fov: 40 }} bg="#e9edf2">
        <Lights dir={[2.5, 6, 6]} />
        <Studio />
        <Glow position={[-0.45, 1.25, -0.1]} color={C.teal} o={0.5} s={2.2} />
        <PrepaidMeter position={[-0.45, 1.2, 0]} scale={1.05} lcd={["kWh", "+33.50"]} ledGreen={1} />
      </Stage>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(238,241,245,.98) 0%, rgba(238,241,245,.95) 34%, rgba(238,241,245,0) 41%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(238,241,245,.97) 0%, rgba(238,241,245,.9) 16%, rgba(238,241,245,0) 26%)" }} />

      {/* Tau: kanan, menoleh kaget ke meteran di kirinya */}
      <div style={{ position: "absolute", left: fx, top: fy - 22, width: 440, height: 56, transform: "translateX(-50%)", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(20,30,50,.28) 0%, rgba(20,30,50,0) 70%)" }} />
      <Img src={staticFile("tau/terkejut.png")} style={{ position: "absolute", left: fx - TAU.w * s * TAU.fx, top: fy - TAU.foot * s, width: TAU.w * s, height: TAU.h * s, filter: "drop-shadow(0 18px 24px rgba(20,30,50,.18))" }} />

      <div style={{ position: "absolute", left: 0, right: 0, top: 280, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "10px 28px", borderRadius: 999, background: C.yellow, color: C.ink, fontFamily: font, fontWeight: 800, fontSize: 34, letterSpacing: 2 }}>TANPA INTERNET?!</span>
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 348, textAlign: "center", fontFamily: font, fontWeight: 900, fontSize: 104, lineHeight: 1.02, letterSpacing: -3, color: C.ink, textShadow: "0 6px 0 #fff" }}>
        20 angka ini<br /><span style={{ color: C.red }}>bukan nomor acak</span>
      </div>
      {/* token */}
      <div style={{ position: "absolute", left: 540, top: 628, transform: "translateX(-50%) rotate(-2deg)", padding: "14px 26px", borderRadius: 22, background: "#fff", border: `5px solid ${C.ink}`, boxShadow: "0 14px 30px rgba(20,30,50,.18)", fontFamily: font, fontWeight: 900, fontSize: 50, letterSpacing: 2, color: C.ink, whiteSpace: "nowrap" }}>
        4721 0398 5512 7740 2685
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "16px 34px", borderRadius: 28, background: C.ink, color: "#fff", fontFamily: font, fontWeight: 900, fontSize: 46, boxShadow: "0 12px 26px rgba(20,30,50,.2)" }}>
          Ini <span style={{ color: C.yellowL }}>surat rahasia</span> untuk meteranmu 🔐
        </span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1660, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 30, color: "#7b8593" }}>IG: @mau.tau.semua</div>
    </AbsoluteFill>
  );
};
