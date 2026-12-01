import React from "react";
import { Img, staticFile, interpolate } from "remotion";
import { C, FONT, colorOf, prog, outP, inOut, clamp01, board } from "../theme";
// @ts-ignore – modul geometri bersama (JS murni)
import { handCircle, polyD, polyLen, arrowHead } from "../../lib/geom.mjs";

type P = { e: any; t: number; scene: any };
const SAFE = board.meta.safe;

/* ---------- util ---------- */

const hlStyle = (p: number, color = C.yellow): React.CSSProperties => ({
  backgroundImage: `linear-gradient(${color}, ${color})`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "0 82%",
  backgroundSize: `${p * 100}% 58%`,
  WebkitBoxDecorationBreak: "clone",
  boxDecorationBreak: "clone",
});

const FILTERS: Record<string, string> = {
  bw: "grayscale(1) contrast(1.08) brightness(1.02)",
  sepia: "sepia(0.35) contrast(1.05)",
  dark: "grayscale(1) contrast(1.3) brightness(0.78)",
  faded: "grayscale(0.85) sepia(0.15) contrast(0.9) brightness(1.08)",
  none: "none",
};

const KIND: Record<string, { name: string; bg: string; fg: string; border?: string }> = {
  arsip: { name: "ARSIP", bg: C.ink, fg: C.ivory },
  ilustrasi: { name: "ILUSTRASI", bg: C.brick, fg: C.ivory },
  modern: { name: "FOTO MODERN", bg: C.yellow, fg: C.ink },
  skema: { name: "SKEMA", bg: C.ivory, fg: C.ink, border: C.ink },
  data: { name: "DATA", bg: C.ink, fg: C.yellow },
};

/** Label sumber gambar – selalu di dalam safe-zone horizontal */
export const SourceLabel: React.FC<{ label: any; x: number; y: number; w: number; p: number }> = ({ label, x, y, w, p }) => {
  if (!label) return null;
  const k = KIND[label.kind] ?? KIND.arsip;
  const left = Math.max(18, SAFE.left - x + 6);
  const right = Math.min(x + w - 18, y + 18 > SAFE.lowFrom ? SAFE.rightLow : SAFE.right);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: 18,
        maxWidth: right - (x + left),
        background: k.bg,
        color: k.fg,
        border: k.border ? `2px solid ${k.border}` : undefined,
        fontFamily: FONT.mono,
        fontWeight: 700,
        fontSize: 26,
        lineHeight: 1.25,
        padding: "6px 12px",
        letterSpacing: "0.02em",
        opacity: p,
        transform: `translateX(${(1 - p) * -20}px)`,
        zIndex: 5,
      }}
    >
      {k.name} · {label.text}
    </div>
  );
};

const sheet = (e: any, t: number, extra: React.CSSProperties = {}): React.CSSProperties => {
  const p = prog(t, e.at, 0.7);
  const o = outP(t, e.out);
  return {
    position: "absolute",
    left: e.x,
    top: e.y,
    width: e.w,
    height: e.h,
    opacity: clamp01(p * 2.5) * o,
    transform: `translateY(${(1 - p) * 90}px) rotate(${(e.rot ?? 0) + (1 - p) * 4}deg) scale(${0.92 + 0.08 * p})`,
    ...extra,
  };
};

const frameStyle = (plain?: boolean): React.CSSProperties =>
  plain
    ? { overflow: "hidden" }
    : {
        background: C.ivory,
        padding: 12,
        boxShadow: "0 22px 44px rgba(26,26,26,0.28), 0 3px 8px rgba(26,26,26,0.18)",
      };

const Tape: React.FC<{ w: number }> = ({ w }) => (
  <div
    style={{
      position: "absolute",
      top: -22,
      left: w / 2 - 80,
      width: 160,
      height: 44,
      background: C.mustard,
      opacity: 0.85,
      transform: "rotate(-4deg)",
      boxShadow: "0 2px 4px rgba(0,0,0,.15)",
      zIndex: 6,
    }}
  />
);

/* ---------- elemen ---------- */

export const Photo: React.FC<P> = ({ e, t, scene }) => {
  const kbP = inOut(clamp01((t - scene.start) / (scene.end - scene.start)));
  const s = e.kb ? e.kb.s0 + (e.kb.s1 - e.kb.s0) * kbP : 1;
  const lp = prog(t, e.at + 0.35, 0.5);
  return (
    <div style={sheet(e, t, frameStyle(e.plain))}>
      {e.tape && <Tape w={e.w} />}
      <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
        <Img
          src={staticFile(e.src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `${e.kb?.ox ?? 50}% ${e.kb?.oy ?? 50}%`,
            transform: `scale(${s})`,
            transformOrigin: `${e.kb?.ox ?? 50}% ${e.kb?.oy ?? 50}%`,
            filter: FILTERS[e.filter ?? "none"],
            opacity: e.filter === "faded" && e.plain ? 0.42 : 1,
          }}
        />
        <SourceLabel label={e.label} x={e.x} y={e.y} w={e.w} p={lp} />
      </div>
    </div>
  );
};

export const Card: React.FC<P> = ({ e, t }) => {
  const lp = prog(t, e.at + 0.35, 0.5);
  const bg =
    e.tone === "map"
      ? {
          background: C.paperDeep,
          backgroundImage:
            "linear-gradient(rgba(26,26,26,.07) 2px, transparent 2px), linear-gradient(90deg, rgba(26,26,26,.07) 2px, transparent 2px)",
          backgroundSize: "60px 60px",
          border: `3px solid ${C.ink}`,
        }
      : {
          background: "#EFEADF",
          borderTop: `8px double ${C.ink}`,
          borderBottom: `8px double ${C.ink}`,
        };
  return (
    <div style={sheet(e, t, { ...bg, boxShadow: "0 22px 44px rgba(26,26,26,0.22)" })}>
      <SourceLabel label={e.label} x={e.x} y={e.y} w={e.w} p={lp} />
    </div>
  );
};

export const MapEl: React.FC<P> = ({ e, t }) => {
  const [c0, c1] = e.cam;
  const k = inOut(clamp01((t - c0.t) / (c1.t - c0.t)));
  const cx = c0.cx + (c1.cx - c0.cx) * k;
  const cy = c0.cy + (c1.cy - c0.cy) * k;
  const s = c0.s + (c1.s - c0.s) * k;
  const m = 1 / c1.s; // ukuran tanda dalam px layar
  const lp = prog(t, e.at + 0.35, 0.5);
  return (
    <div style={sheet(e, t, frameStyle(false))}>
      <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: C.paper }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: e.iw,
            height: e.ih,
            transformOrigin: "0 0",
            transform: `translate(${(e.w - 24) / 2 - cx * s}px, ${(e.h - 24) / 2 - cy * s}px) scale(${s})`,
          }}
        >
          <Img src={staticFile(e.src)} style={{ width: e.iw, height: e.ih, filter: FILTERS.sepia }} />
          <svg width={e.iw} height={e.ih} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {e.marks.map((mk: any, i: number) => {
              if (mk.type === "circle") return <HandEllipse key={i} mk={mk} t={t} sw={7 * m} />;
              if (mk.type === "route") return <Route key={i} mk={mk} t={t} sw={7 * m} />;
              return null;
            })}
          </svg>
          {e.marks.map((mk: any, i: number) => {
            const p = prog(t, mk.at, 0.45);
            if (mk.type === "pin")
              return (
                <div key={i} style={{ position: "absolute", left: mk.x, top: mk.y, opacity: clamp01(p * 3) }}>
                  <div
                    style={{
                      position: "absolute",
                      left: -12 * m,
                      top: -12 * m,
                      width: 24 * m,
                      height: 24 * m,
                      borderRadius: "50%",
                      background: C.brick,
                      border: `${4 * m}px solid ${C.ivory}`,
                      transform: `scale(${p})`,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: -20 * m,
                      [mk.side === "left" ? "right" : "left"]: 22 * m,
                      fontFamily: FONT.sans,
                      fontWeight: 800,
                      fontSize: 30 * m,
                      lineHeight: 1.3,
                      background: C.ivory,
                      padding: `0 ${8 * m}px`,
                      whiteSpace: "nowrap",
                      color: C.ink,
                    }}
                  >
                    {mk.label}
                  </div>
                </div>
              );
            if (mk.type === "maplabel")
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: mk.x,
                    top: mk.y,
                    transform: `translate(-50%, -50%) translateY(${(1 - p) * 12 * m}px)`,
                    opacity: p,
                    fontFamily: FONT.mono,
                    fontWeight: 700,
                    fontSize: 28 * m,
                    letterSpacing: "0.08em",
                    background: C.ink,
                    color: C.ivory,
                    padding: `${2 * m}px ${10 * m}px`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {mk.text}
                </div>
              );
            return null;
          })}
        </div>
        <SourceLabel label={e.label} x={e.x} y={e.y} w={e.w} p={lp} />
      </div>
    </div>
  );
};

const HandEllipse: React.FC<{ mk: any; t: number; sw: number }> = ({ mk, t, sw }) => {
  const { d, len } = handCircle(mk.cx, mk.cy, mk.rx, mk.ry, mk.cx % 7);
  const p = prog(t, mk.at, mk.dur ?? 0.6, inOut);
  const o = outP(t, mk.out);
  return (
    <path
      d={d}
      fill="none"
      stroke={colorOf(mk.color ?? "brick")}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeDasharray={len}
      strokeDashoffset={len * (1 - p)}
      opacity={(p > 0 ? 1 : 0) * o}
    />
  );
};

const Route: React.FC<{ mk: any; t: number; sw: number }> = ({ mk, t, sw }) => {
  const len = polyLen(mk.points);
  const p = prog(t, mk.at, mk.dur ?? 1, inOut);
  const hp = prog(t, mk.at + (mk.dur ?? 1) - 0.1, 0.3);
  return (
    <g opacity={p > 0 ? 1 : 0}>
      <path d={polyD(mk.points)} fill="none" stroke={C.ivory} strokeWidth={sw * 2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      <path d={polyD(mk.points)} fill="none" stroke={colorOf(mk.color)} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      <path d={arrowHead(mk.points, sw * 3.2)} fill="none" stroke={colorOf(mk.color)} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" opacity={hp} />
    </g>
  );
};

/** Elemen vektor layar penuh: circle, arrow, line */
export const Vector: React.FC<P> = ({ e, t }) => {
  const o = outP(t, e.out);
  if (e.type === "circle")
    return (
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
        <HandEllipse mk={e} t={t} sw={8} />
      </svg>
    );
  const len = polyLen(e.points);
  const p = prog(t, e.at, e.dur ?? 0.5, inOut);
  const col = colorOf(e.color);
  const id = `m${Math.round(e.points[0][0])}_${Math.round(e.points[0][1])}_${Math.round(e.at * 100)}`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: (p > 0 ? 1 : 0) * o }}>
      {e.dash ? (
        <>
          <mask id={id} maskUnits="userSpaceOnUse">
            <path d={polyD(e.points)} fill="none" stroke="#fff" strokeWidth={14} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
          </mask>
          <path d={polyD(e.points)} fill="none" stroke={col} strokeWidth={6} strokeDasharray="16 14" mask={`url(#${id})`} />
        </>
      ) : (
        <path d={polyD(e.points)} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      )}
      {e.type === "arrow" && (
        <path d={arrowHead(e.points, 30)} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={prog(t, e.at + (e.dur ?? 0.5) - 0.1, 0.25)} />
      )}
    </svg>
  );
};

export const Kicker: React.FC<P> = ({ e, t }) => {
  const p = prog(t, e.at, 0.55);
  const o = outP(t, e.out);
  return (
    <div style={{ position: "absolute", left: e.x, top: e.y, display: "flex", alignItems: "center", gap: 14, opacity: o }}>
      <div style={{ width: 44 * p, height: 8, background: C.brick }} />
      <div
        style={{
          fontFamily: FONT.mono,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: "0.12em",
          color: C.ink,
          clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
          whiteSpace: "nowrap",
        }}
      >
        {e.text}
      </div>
    </div>
  );
};

export const Headline: React.FC<P> = ({ e, t }) => {
  const o = outP(t, e.out, 0.25);
  const up = e.out != null ? (1 - o) * -30 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        width: e.w,
        fontFamily: FONT.sans,
        fontWeight: 900,
        fontSize: e.size,
        lineHeight: 1.06,
        letterSpacing: "-0.025em",
        color: C.ink,
        textAlign: e.align ?? "left",
        opacity: o,
        transform: `translateY(${up}px)`,
      }}
    >
      {e.lines.map((line: any[], li: number) => (
        <div key={li}>
          {line.map((seg, si) => {
            const p = prog(t, seg.at ?? e.at, 0.45);
            const hp = seg.hl != null ? prog(t, seg.hl, 0.4) : 0;
            const sp = seg.strike != null ? prog(t, seg.strike, 0.35) : 0;
            return (
              <span
                key={si}
                style={{
                  position: "relative",
                  display: "inline",
                  whiteSpace: "pre",
                  opacity: clamp01(p * 2),
                  color: colorOf(seg.color),
                  ...(seg.hl != null ? hlStyle(hp) : {}),
                }}
              >
                <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 0.35}em)` }}>{seg.t}</span>
                {seg.strike != null && (
                  <span
                    style={{
                      position: "absolute",
                      left: -8,
                      top: "50%",
                      height: "0.11em",
                      width: `calc(${sp * 100}% + 16px)`,
                      background: C.brick,
                      transform: "rotate(-2deg)",
                    }}
                  />
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Year: React.FC<P> = ({ e, t }) => {
  const p = e.instant ? 0.6 + 0.4 * prog(t, e.at, 0.6) : prog(t, e.at, 0.55);
  const hp = e.hl != null ? prog(t, e.hl, 0.45) : 0;
  const o = outP(t, e.out, 0.25);
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        transform: `translate(-50%, -50%) scale(${1.25 - 0.25 * p})`,
        opacity: (e.instant ? 1 : clamp01(p * 2)) * o,
        fontFamily: FONT.sans,
        fontWeight: 900,
        fontSize: e.size,
        lineHeight: 1,
        letterSpacing: "-0.045em",
        color: C.ink,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ padding: "0 0.06em", ...hlStyle(hp) }}>{e.text}</span>
    </div>
  );
};

const TEXT_FONT: Record<string, React.CSSProperties> = {
  serif: { fontFamily: FONT.serif, fontStyle: "italic", fontWeight: 600, lineHeight: 1.28 },
  serifBold: { fontFamily: FONT.serif, fontWeight: 900, lineHeight: 1.1, letterSpacing: "0.01em" },
  mono: { fontFamily: FONT.mono, fontWeight: 400, lineHeight: 1.45 },
  monoBold: { fontFamily: FONT.mono, fontWeight: 700, lineHeight: 1.3 },
  sans: { fontFamily: FONT.sans, fontWeight: 700, lineHeight: 1.15 },
  sansBlack: { fontFamily: FONT.sans, fontWeight: 900, lineHeight: 1.05, letterSpacing: "-0.02em" },
};

export const Text: React.FC<P> = ({ e, t }) => {
  const p = prog(t, e.at, 0.55);
  const o = outP(t, e.out, 0.25);
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        width: e.w,
        fontSize: e.size,
        color: colorOf(e.color),
        textAlign: e.align ?? "left",
        opacity: p * o,
        transform: `translateY(${(1 - p) * 24}px)`,
        ...TEXT_FONT[e.font ?? "sans"],
      }}
    >
      {e.text}
    </div>
  );
};

export const Typewriter: React.FC<P> = ({ e, t, scene }) => {
  const k = clamp01((t - e.at) / e.dur);
  const n = Math.floor(k * e.text.length);
  const caretOn = t >= e.at && (k < 1 || Math.floor(t * 2.5) % 2 === 0) && t < scene.end;
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        width: e.w,
        fontFamily: FONT.serif,
        fontStyle: "italic",
        fontWeight: 700,
        fontSize: e.size,
        lineHeight: 1.12,
        color: C.ink,
        opacity: t >= e.at ? 1 : 0,
      }}
    >
      {e.text.slice(0, n)}
      <span style={{ color: C.brick, opacity: caretOn ? 1 : 0, fontStyle: "normal", fontWeight: 400 }}>|</span>
      {/* sisa teks tak terlihat menjaga tata letak tetap stabil */}
      <span style={{ opacity: 0 }}>{e.text.slice(n)}</span>
    </div>
  );
};

export const Stamp: React.FC<P> = ({ e, t }) => {
  const k = clamp01((t - e.at) / 0.22);
  const sc = k < 1 ? 2.2 - 1.25 * k : 1 - 0.05 * Math.exp(-(t - e.at - 0.22) * 14) * Math.cos((t - e.at) * 40);
  const o = outP(t, e.out);
  const col = colorOf(e.color);
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        transform: `translate(-50%, -50%) rotate(${e.rot}deg) scale(${sc})`,
        opacity: (t >= e.at ? Math.min(1, k * 1.6) : 0) * 0.92 * o,
        border: `6px solid ${col}`,
        outline: `2px solid ${col}`,
        outlineOffset: 5,
        color: col,
        fontFamily: FONT.sans,
        fontWeight: 900,
        fontSize: e.size,
        letterSpacing: "0.08em",
        lineHeight: 1,
        padding: "12px 22px 10px",
        whiteSpace: "nowrap",
        background: "rgba(244,241,234,0.55)",
        mixBlendMode: "multiply",
      }}
    >
      {e.text}
    </div>
  );
};

export const Node: React.FC<P> = ({ e, t }) => {
  const k = clamp01((t - e.at) / 0.4);
  const sc = interpolate(k, [0, 0.6, 1], [0.2, 1.12, 1]);
  const o = outP(t, e.out);
  const vis = t >= e.at ? 1 : 0;
  if (e.primary || e.chip) {
    return (
      <div
        style={{
          position: "absolute",
          left: e.x,
          top: e.y,
          transform: `translate(-50%, -50%) scale(${sc})`,
          opacity: vis * o,
          background: e.primary ? C.ink : C.ivory,
          color: e.primary ? C.ivory : C.ink,
          border: `4px solid ${C.ink}`,
          boxShadow: e.primary ? `8px 8px 0 ${C.yellow}` : "0 10px 22px rgba(0,0,0,.2)",
          padding: e.minor ? "6px 16px" : "10px 22px",
          fontFamily: e.minor ? FONT.serif : FONT.sans,
          fontStyle: e.minor ? "italic" : "normal",
          fontWeight: e.minor ? 700 : 900,
          fontSize: e.primary ? 56 : e.minor ? 38 : 42,
          letterSpacing: e.minor ? 0 : "0.03em",
          whiteSpace: "nowrap",
        }}
      >
        {e.text}
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: e.x, top: e.y, opacity: vis * o }}>
      <div
        style={{
          position: "absolute",
          left: -16,
          top: -16,
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: C.brick,
          border: `5px solid ${C.ivory}`,
          boxShadow: "0 0 0 3px " + C.ink,
          transform: `scale(${sc})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: -40,
          transform: `translate(-50%, -100%) scale(${sc})`,
          fontFamily: FONT.sans,
          fontWeight: 900,
          fontSize: 50,
          color: C.ink,
          whiteSpace: "nowrap",
          background: C.ivory,
          padding: "2px 14px",
        }}
      >
        {e.text}
      </div>
    </div>
  );
};

export const Tag: React.FC<P> = ({ e, t }) => {
  const p = prog(t, e.at, 0.45);
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        transform: `translate(-50%, 0) rotate(-3deg) scale(${0.7 + 0.3 * p})`,
        opacity: p * outP(t, e.out),
        fontFamily: FONT.serif,
        fontStyle: "italic",
        fontWeight: 700,
        fontSize: 42,
        color: C.ink,
        background: C.yellow,
        padding: "4px 18px",
        whiteSpace: "nowrap",
        boxShadow: "0 8px 18px rgba(0,0,0,.2)",
      }}
    >
      {e.text}
    </div>
  );
};

export const LowerThird: React.FC<P> = ({ e, t }) => {
  const p = prog(t, e.at, 0.55);
  const tp = prog(t, e.at + 0.15, 0.5);
  const hp = e.hlTitle != null ? prog(t, e.hlTitle, 0.45) : 0;
  const o = outP(t, e.out, 0.25);
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        maxWidth: e.w,
        opacity: o,
        clipPath: `inset(-20px ${(1 - p) * 100}% -20px 0)`,
        background: C.ivory,
        borderLeft: `12px solid ${C.brick}`,
        padding: "14px 24px 16px 22px",
        boxShadow: "0 14px 30px rgba(0,0,0,.25)",
      }}
    >
      <div style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 46, lineHeight: 1.08, color: C.ink, transform: `translateX(${(1 - tp) * -30}px)` }}>
        <span style={hlStyle(hp)}>{e.title}</span>
      </div>
      <div style={{ fontFamily: FONT.mono, fontSize: 28, lineHeight: 1.3, color: C.muted, marginTop: 6, opacity: tp }}>{e.sub}</div>
    </div>
  );
};

export const Compass: React.FC<P> = ({ e, t }) => {
  const p = prog(t, e.at, 0.6);
  return (
    <div style={{ position: "absolute", left: e.x, top: e.y, transform: `translate(-50%,-50%) rotate(${(1 - p) * -90}deg)`, opacity: p }}>
      <svg width={90} height={120} viewBox="-45 -60 90 120">
        <path d="M0 -40 L14 10 L0 2 L-14 10 Z" fill={C.ink} />
        <circle r={30} cx={0} cy={0} fill="none" stroke={C.ink} strokeWidth={3} />
        <text x={0} y={-46} textAnchor="middle" fontFamily="Space Mono" fontWeight={700} fontSize={28} fill={C.ink}>
          U
        </text>
      </svg>
    </div>
  );
};

export const Rule: React.FC<P> = ({ e, t }) => {
  const p = prog(t, e.at, 0.7);
  return <div style={{ position: "absolute", left: e.x + (e.w * (1 - p)) / 2, top: e.y, width: e.w * p, height: 4, background: C.brick }} />;
};

/** Keterangan sumber (ARSIP/ILUSTRASI/…) – diletakkan di luar gambar, di atas/bawah bingkai */
export const Source: React.FC<P> = ({ e, t }) => {
  const k = KIND[e.kind] ?? KIND.arsip;
  const p = prog(t, e.at, 0.5);
  const o = outP(t, e.out);
  const right = e.y > SAFE.lowFrom ? SAFE.rightLow : SAFE.right;
  const pos: React.CSSProperties =
    e.align === "right" ? { right: 1080 - e.x, maxWidth: e.x - SAFE.left } : { left: e.x, maxWidth: right - e.x };
  return (
    <div
      style={{
        position: "absolute",
        top: e.y,
        ...pos,
        display: "flex",
        alignItems: "stretch",
        fontFamily: FONT.mono,
        fontWeight: 700,
        fontSize: 26,
        lineHeight: 1.25,
        letterSpacing: "0.02em",
        whiteSpace: "nowrap",
        opacity: p * o,
        transform: `translateY(${(1 - p) * -12}px)`,
        boxShadow: "0 4px 10px rgba(0,0,0,.12)",
      }}
    >
      <span style={{ background: k.bg, color: k.fg, border: k.border ? `2px solid ${k.border}` : undefined, padding: "6px 12px" }}>{k.name}</span>
      <span style={{ background: C.ivory, color: C.ink, padding: "6px 12px", borderTop: `2px solid ${C.ink}`, borderBottom: `2px solid ${C.ink}`, borderRight: `2px solid ${C.ink}` }}>
        {e.text}
      </span>
    </div>
  );
};

/* ---------- elemen tambahan: portrait, stat, bars, waffle ---------- */

const TONE: Record<string, { bg: string; fg: string }> = {
  yellow: { bg: C.yellow, fg: C.ink },
  brick: { bg: C.brick, fg: C.ivory },
  mustard: { bg: C.mustard, fg: C.ink },
  ink: { bg: C.ink, fg: C.ivory },
};

/** Kartu potret: foto (jika `photo` diisi) atau monogram tipografis */
export const Portrait: React.FC<P> = ({ e, t }) => {
  const tone = TONE[e.tone] ?? TONE.yellow;
  return (
    <div style={sheet(e, t, frameStyle(false))}>
      <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: tone.bg }}>
        {e.photo ? (
          <Img src={staticFile(e.photo)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: FILTERS.bw }} />
        ) : (
          <>
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `radial-gradient(${tone.fg === C.ink ? "rgba(26,26,26,.16)" : "rgba(251,250,246,.16)"} 2.5px, transparent 3px)`,
                backgroundSize: "16px 16px",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT.serif,
                fontWeight: 900,
                fontSize: e.size ?? 150,
                color: tone.fg,
                letterSpacing: "-0.02em",
                paddingBottom: e.name ? e.size * 0.35 : 0,
              }}
            >
              {e.initials}
            </div>
          </>
        )}
        {e.name && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              background: C.ivory,
              color: C.ink,
              fontFamily: FONT.mono,
              fontWeight: 700,
              fontSize: 28,
              textAlign: "center",
              padding: "4px 0",
            }}
          >
            {e.name}
          </div>
        )}
      </div>
    </div>
  );
};

const fmtID = (n: number) => Math.round(n).toLocaleString("id-ID");

/** Angka besar yang menghitung naik + label */
export const Stat: React.FC<P> = ({ e, t }) => {
  const p = e.instant ? 1 : prog(t, e.at, 0.45);
  const k = e.instant ? 1 : prog(t, e.at, e.countDur ?? 0.8, inOut);
  const hp = e.hl != null ? prog(t, e.hl, 0.45) : 0;
  const o = outP(t, e.out);
  return (
    <div style={{ position: "absolute", left: e.x, top: e.y, opacity: (t >= e.at || e.instant ? 1 : 0) * clamp01(p * 2) * o, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: e.size, lineHeight: 0.95, letterSpacing: "-0.045em", color: colorOf(e.color), whiteSpace: "nowrap" }}>
        <span style={{ padding: "0 0.04em", ...(e.hl != null ? hlStyle(hp) : {}) }}>
          {e.prefix ?? ""}
          {fmtID(e.value * k)}
        </span>
      </div>
      <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontWeight: 600, fontSize: Math.max(34, e.size * 0.28), lineHeight: 1.2, color: C.ink, marginTop: 4 }}>{e.label}</div>
    </div>
  );
};

/** Grafik batang horizontal */
export const Bars: React.FC<P> = ({ e, t }) => {
  const rowH = 130;
  return (
    <div style={{ position: "absolute", left: e.x, top: e.y, width: e.w }}>
      {e.items.map((it: any, i: number) => {
        const p = prog(t, it.at, 0.9);
        const vis = t >= it.at ? 1 : 0;
        const bw = (e.w - 10) * (it.value / e.max) * p;
        const tone = TONE[it.color] ?? TONE.ink;
        return (
          <div key={i} style={{ position: "absolute", top: i * rowH, left: 0, width: e.w, opacity: vis }}>
            <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 40, lineHeight: 1.1, color: C.ink, opacity: clamp01(p * 3) }}>{it.label}</div>
            <div style={{ marginTop: 8, height: 60, width: bw, background: tone.bg, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "flex-end", boxShadow: `6px 6px 0 rgba(26,26,26,.15)` }}>
              <span style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 40, color: tone.fg, padding: "0 16px", opacity: clamp01((p - 0.6) * 3) }}>{Math.round(it.value * p)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Grafik titik (waffle): `fill` sel pertama diwarnai bergiliran */
export const Waffle: React.FC<P> = ({ e, t }) => {
  const n = e.cols * e.rows;
  const cells = [];
  for (let i = 0; i < n; i++) {
    const c = i % e.cols;
    const r = Math.floor(i / e.cols);
    const ap = prog(t, e.at + (i / n) * 0.8, 0.35);
    const filled = i < e.fill && t >= e.fillAt + (i / e.fill) * e.fillDur;
    const fp = filled ? prog(t, e.fillAt + (i / e.fill) * e.fillDur, 0.25) : 0;
    cells.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: c * (e.cell + e.gap),
          top: r * (e.cell + e.gap),
          width: e.cell,
          height: e.cell,
          borderRadius: "50%",
          background: filled ? C.brick : "transparent",
          border: `4px solid ${filled ? C.brick : C.ink}`,
          opacity: ap,
          transform: `scale(${(0.4 + 0.6 * ap) * (1 + 0.25 * Math.sin(fp * Math.PI))})`,
        }}
      />,
    );
  }
  return <div style={{ position: "absolute", left: e.x, top: e.y, opacity: outP(t, e.out) }}>{cells}</div>;
};

export const RENDERERS: Record<string, React.FC<P>> = {
  portrait: Portrait,
  stat: Stat,
  bars: Bars,
  waffle: Waffle,
  source: Source,
  photo: Photo,
  card: Card,
  map: MapEl,
  circle: Vector,
  arrow: Vector,
  line: Vector,
  kicker: Kicker,
  headline: Headline,
  year: Year,
  text: Text,
  typewriter: Typewriter,
  stamp: Stamp,
  node: Node,
  tag: Tag,
  lowerthird: LowerThird,
  compass: Compass,
  rule: Rule,
};
