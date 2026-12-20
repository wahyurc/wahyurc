import React from "react";
import { C, lerp, on, pop } from "./lib";
import { vis } from "./ui";
import { Cine } from "./cine";

/** flat phone mock-up. x,y = top-left; screen content goes in children (positioned relative to the screen). */
export const Phone: React.FC<{ t: number; at?: number; out?: number; x: number; y: number; w?: number; h?: number; name?: string; dim?: number; children?: React.ReactNode; tilt?: number }> = ({ t, at = 0, out = 1e9, x, y, w = 480, h = 700, name = "Dia 💬", dim = 0, children, tilt = 0 }) => {
  return (
    <Cine t={t} at={at} out={out} r={64} dur={0.9} base={`rotate(${tilt}deg)`} style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 64, background: "#2a2320", padding: 14, boxShadow: "0 30px 50px rgba(80,40,10,.28)", boxSizing: "border-box" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 52, overflow: "hidden", background: "#f4ede6" }}>
        <div style={{ height: 96, background: "#fff", display: "flex", alignItems: "center", gap: 14, padding: "20px 24px 0", borderBottom: "2px solid #eadfd5", fontFamily: "Rubik", fontWeight: 800, fontSize: 30, color: C.ink }}>
          <div style={{ width: 46, height: 46, borderRadius: 23, background: "#f3b27a" }} />{name}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 96, bottom: 0, padding: "18px 18px", display: "flex", flexDirection: "column", gap: 12 }}>{children}</div>
        <div style={{ position: "absolute", inset: 0, background: "#1f1a17", opacity: dim }} />
      </div>
    </div>
    </Cine>
  );
};

/** chat bubble; ticks: 0 none · 1 grey sent · 2 grey delivered · 3 blue = read */
export const Bubble: React.FC<{ t: number; at: number; me?: boolean; ticks?: number; children: React.ReactNode; size?: number }> = ({ t, at, me = true, ticks = 0, children, size = 28 }) => {
  const k = pop(t, at, 0.35);
  if (t < at) return null;
  return (
    <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "82%", padding: "12px 18px 10px", borderRadius: 24, borderBottomRightRadius: me ? 6 : 24, borderBottomLeftRadius: me ? 24 : 6, background: me ? "#ffe3c9" : "#fff", boxShadow: "0 4px 10px rgba(120,60,20,.12)", fontFamily: "Inter", fontWeight: 600, fontSize: size, color: C.ink, transform: `scale(${k})`, transformOrigin: me ? "right bottom" : "left bottom" }}>
      {children}
      {me && ticks > 0 && <span style={{ marginLeft: 10, fontWeight: 900, fontSize: size - 4, color: ticks >= 3 ? "#1d8cff" : "#a99a8c", letterSpacing: -4 }}>{ticks === 1 ? "✓" : "✓✓"}</span>}
    </div>
  );
};

/** three bouncing dots */
export const Typing: React.FC<{ t: number; at: number; out: number }> = ({ t, at, out }) => (
  <div style={{ alignSelf: "flex-start", opacity: vis(t, at, out, 0.2), padding: "14px 22px", borderRadius: 24, background: "#fff", display: "flex", gap: 8 }}>
    {[0, 1, 2].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: "#b9aa9c", transform: `translateY(${Math.sin(t * 9 - i * 0.8) * 5}px)` }} />)}
  </div>
);

/** reference card line */
export const Ref: React.FC<{ t: number; at: number; n: number; who: string; what: string; color: string }> = ({ t, at, n, who, what, color }) => {
  const k = on(t, at, 0.4);
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", opacity: k, transform: `translateX(${(1 - k) * -40}px)` }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: color, color: "#fff", fontFamily: "Rubik", fontWeight: 900, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
      <div style={{ fontFamily: "Rubik", color: C.ink, lineHeight: 1.12 }}>
        <div style={{ fontWeight: 900, fontSize: 29 }}>{who}</div>
        <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 22, color: "#6d5a4d" }}>{what}</div>
      </div>
    </div>
  );
};
export { lerp };
