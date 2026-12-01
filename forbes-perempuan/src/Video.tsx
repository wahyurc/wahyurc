import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { board, C, FONT, TD, clamp01, prog, snappy } from "./theme";
import { RENDERERS } from "./el/Elements";
import { loadFonts } from "./fonts";
// @ts-ignore
import { tearPolygon } from "../lib/geom.mjs";

loadFonts();

const scenes: any[] = board.scenes;
const visEnd = (i: number) => (i + 1 < scenes.length ? Math.max(scenes[i].end, scenes[i + 1].start + TD) : scenes[i].end);

/** Lembar kertas latar: warna off-white + tekstur kertas + dot-grid */
const Paper: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <Img
      src={staticFile("img/paper-texture.jpg")}
      style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.3, mixBlendMode: "multiply", filter: "grayscale(0.6)" }}
    />
    <AbsoluteFill
      style={{
        backgroundImage: "radial-gradient(rgba(26,26,26,0.11) 2px, transparent 2.5px)",
        backgroundSize: "36px 36px",
        backgroundPosition: "18px 18px",
      }}
    />
  </AbsoluteFill>
);

/** Bayangan foto utama scene di latar (mengisi area bawah di luar safe-zone) */
const Ghost: React.FC<{ s: any }> = ({ s }) => {
  const src = s.elements.find((e: any) => (e.type === "photo" || e.type === "map") && !e.plain)?.src;
  if (!src)
    return board.meta.ghostText ? (
      <div
        style={{
          position: "absolute",
          left: -40,
          top: 1180,
          fontFamily: FONT.sans,
          fontWeight: 900,
          fontSize: 620,
          lineHeight: 1,
          letterSpacing: "-0.06em",
          color: "transparent",
          WebkitTextStroke: "3px rgba(26,26,26,0.12)",
          whiteSpace: "nowrap",
        }}
      >
        {board.meta.ghostText}
      </div>
    ) : null;
  return (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        filter: "grayscale(1) contrast(1.1)",
        mixBlendMode: "multiply",
        opacity: 0.2,
        WebkitMaskImage: "linear-gradient(to bottom, transparent 52%, black 85%)",
        maskImage: "linear-gradient(to bottom, transparent 52%, black 85%)",
      }}
    />
  );
};

const Scene: React.FC<{ s: any; i: number; t: number }> = ({ s, i, t }) => {
  const end = visEnd(i);
  if (t < s.start || t >= end) return null;

  // Transisi masuk
  const p = s.transition === "cut" ? 1 : prog(t, s.start, TD, snappy);
  let enter: React.CSSProperties = {};
  if (s.transition === "up") enter = { transform: `translateY(${(1 - p) * 1920}px) rotate(${(1 - p) * 3}deg)` };
  if (s.transition === "left") enter = { transform: `translateX(${(1 - p) * 1080}px) rotate(${(1 - p) * -3}deg)` };
  if (s.transition === "right") enter = { transform: `translateX(${(1 - p) * -1080}px) rotate(${(1 - p) * 3}deg)` };
  const tear = s.transition === "tear" ? prog(t, s.start, 0.7, snappy) : 1;

  // Efek saat scene berikutnya masuk
  const next = scenes[i + 1];
  const q = next && next.transition !== "cut" ? clamp01((t - next.start) / TD) : 0;

  // Kamera 2.5D: push-in lembut sepanjang scene
  const life = clamp01((t - s.start) / (s.end - s.start));
  const push = 1 + 0.035 * life;

  return (
    <AbsoluteFill style={{ filter: s.transition === "tear" ? "drop-shadow(0 -10px 18px rgba(0,0,0,.35))" : undefined }}>
      <AbsoluteFill
        style={{
          ...enter,
          clipPath: s.transition === "tear" && tear < 1 ? tearPolygon(tear) : undefined,
          boxShadow: p < 1 ? "0 0 70px rgba(0,0,0,.35)" : undefined,
          overflow: "hidden",
        }}
      >
        <Paper />
        <Ghost s={s} />
        <AbsoluteFill style={{ transform: `scale(${push * (1 - 0.06 * q)})`, transformOrigin: "50% 45%" }}>
          {s.elements.map((e: any, k: number) => {
            if (t < e.at - 0.001 && e.type !== "map") return null;
            const R = RENDERERS[e.type];
            if (!R) return null;
            const par = e.depth ? (0.5 - life) * e.depth * 70 : 0;
            return (
              <AbsoluteFill key={k} style={{ transform: `translateY(${par}px)` }}>
                <R e={e} t={t} scene={s} />
              </AbsoluteFill>
            );
          })}
        </AbsoluteFill>
        <AbsoluteFill style={{ background: C.ink, opacity: q * 0.3 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Subtitle: area bawah aman (x 120–780, y ≤ 1240) */
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const caps: any[] = board.captions;
  const idx = caps.findIndex((c, i) => {
    const nxt = caps[i + 1];
    const until = nxt && nxt.s - c.e < 0.7 ? nxt.s : c.e + 0.25;
    return t >= c.s - 0.05 && t < until;
  });
  if (idx < 0) return null;
  const c = caps[idx];
  const p = prog(t, c.s - 0.05, 0.25);
  return (
    <div style={{ position: "absolute", left: 120, width: 660, bottom: 1920 - 1240, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          background: "rgba(251,250,246,0.92)",
          boxShadow: "0 6px 18px rgba(0,0,0,.18)",
          borderBottom: `5px solid ${C.ink}`,
          padding: "12px 24px 14px",
          fontFamily: FONT.serif,
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 42,
          lineHeight: 1.22,
          color: C.ink,
          textAlign: "center",
          textWrap: "balance",
          opacity: p,
          transform: `translateY(${(1 - p) * 14}px)`,
        }}
      >
        {c.t}
      </div>
    </div>
  );
};

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity: 0.16 }}>
    <svg width="1080" height="1920">
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(frame / 2) % 12} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1080" height="1920" filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {scenes.map((s, i) => (
        <Scene key={s.id} s={s} i={i} t={t} />
      ))}
      <Captions t={t} />
      {/* Watermark kecil, tengah atas, di dalam safe-zone */}
      <div
        style={{
          position: "absolute",
          top: 296,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT.mono,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: "0.06em",
          color: C.ink,
          opacity: 0.55,
        }}
      >
        {board.meta.handle}
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(60,45,20,0.28) 100%)" }} />
      <Grain frame={frame} />
      <Audio src={staticFile(board.meta.vo)} />
      <Audio src={staticFile(board.meta.bed)} />
    </AbsoluteFill>
  );
};
