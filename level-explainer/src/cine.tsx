import React from "react";
import { eBack, eOut, lerp } from "./lib";

const SPARK = [0, 60, 120, 180, 240, 300];
/**
 * Cinematic reveal for key objects: blur→sharp focus pull, overshoot scale, soft glow burst,
 * light-sweep across the surface and a ring of sparkles. Pure function of `t`.
 */
export const Cine: React.FC<{
  t: number; at: number; out?: number; dur?: number; r?: number; base?: string; glow?: string;
  style?: React.CSSProperties; children: React.ReactNode;
}> = ({ t, at, out = 1e9, dur = 0.75, r = 24, base = "", glow = "255,180,90", style, children }) => {
  if (t < at - 0.02) return <div style={{ ...style, position: style?.position ?? "relative", visibility: "hidden" }}>{children}</div>;
  const p = Math.max(0, Math.min(1, (t - at) / dur));
  const ex = out < 1e8 ? lerp(t, [out - 0.25, out], [1, 0]) : 1;
  if (ex <= 0.001) return <div style={{ ...style, position: style?.position ?? "relative", visibility: "hidden" }}>{children}</div>;
  const eb = eBack(p), eo = eOut(p);
  const sc = 0.5 + 0.5 * eb;
  const blur = (1 - eo) * 16;
  const bright = 1 + (1 - p) * 0.8;
  const burst = p < 1 ? Math.pow(1 - p, 1.4) : 0;
  const sweep = lerp(t, [at + 0.12, at + 0.7], [-60, 160]);
  return (
    <div style={{ ...style, position: style?.position ?? "relative", opacity: Math.min(1, p * 5) * ex, transform: `${base} translateY(${(1 - eo) * 46}px) scale(${sc}) rotate(${(1 - p) * -3}deg)`, filter: blur > 0.3 || bright > 1.01 ? `blur(${blur}px) brightness(${bright})` : undefined }}>
      {p < 1 && (
        <div style={{ position: "absolute", left: "50%", top: "50%", width: "170%", aspectRatio: "1", borderRadius: "50%", transform: `translate(-50%,-50%) scale(${0.35 + 0.9 * eo})`, background: `radial-gradient(circle, rgba(${glow},${0.75 * burst}) 0%, rgba(${glow},${0.28 * burst}) 38%, rgba(${glow},0) 68%)`, pointerEvents: "none", zIndex: -1 }} />
      )}
      {children}
      {p < 1 && (
        <>
          <div style={{ position: "absolute", inset: 0, borderRadius: r, overflow: "hidden", pointerEvents: "none" }}>
            <div style={{ position: "absolute", top: "-20%", bottom: "-20%", left: `${sweep}%`, width: "38%", transform: "skewX(-20deg)", background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.85), rgba(255,255,255,0))" }} />
          </div>
          {SPARK.map((a, i) => {
            const rad = 50 + 90 * eo + (i % 2) * 24, ang = ((a + 20 * i) * Math.PI) / 180;
            return <div key={i} style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(calc(-50% + ${Math.cos(ang) * rad * 1.6}px), calc(-50% + ${Math.sin(ang) * rad}px)) scale(${0.6 + 0.6 * (1 - p)})`, fontSize: 26, color: "#ffd23a", opacity: Math.pow(1 - p, 1.3), pointerEvents: "none", textShadow: "0 0 10px rgba(255,200,60,.9)" }}>✦</div>;
          })}
        </>
      )}
    </div>
  );
};

/** warm light-leak flash at a scene cut + very slow push-in (call inside each Scene wrapper) */
export const LightLeak: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = lerp(t, [a, a + 0.15, a + 0.9], [0, 1, 0]);
  if (k <= 0.001) return null;
  const x = lerp(t, [a, a + 0.9], [-10, 110]);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: k * 0.55, background: `radial-gradient(ellipse 60% 40% at ${x}% 30%, rgba(255,190,110,.95), rgba(255,190,110,0) 70%), linear-gradient(115deg, rgba(255,255,255,0) ${x - 25}%, rgba(255,255,255,.45) ${x}%, rgba(255,255,255,0) ${x + 25}%)`, mixBlendMode: "screen" }} />
  );
};
