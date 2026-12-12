import { Easing, interpolate, useCurrentFrame } from "remotion";
import WORDS from "./words_aligned.json";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION_S = 133;
export const TOTAL = DURATION_S * FPS; // 3990 frames

export const C = {
  bg: "#eef1f5",
  paper: "#f8f9fa",
  ink: "#1f2937",
  slate: "#64748b",
  red: "#c62828",
  redD: "#9e1d1d",
  redL: "#ef6b5f",
  yellow: "#ffb703",
  yellowL: "#ffd166",
  khaki: "#b08968",
  khakiL: "#dcc7ae",
  teal: "#2a9d8f",
  blue: "#2f6fd6",
  steel: "#aab2bd",
  copper: "#c8743e",
  white: "#ffffff",
  plastic: "#f3f4f6",
  skin: "#efbf98",
  hair: "#3a2418",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lerp = (t: number, input: number[], output: number[], ease: (x: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(t, input, output, { ...clamp, easing: ease });
export const eOut = Easing.out(Easing.cubic);
export const eIn = Easing.in(Easing.cubic);
export const eBack = Easing.out(Easing.back(1.7));
export const eSoft = Easing.bezier(0.22, 1, 0.36, 1);

export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** absolute video time in seconds (scenes are rendered in Sequences; pass the Sequence start) */
export const useT = (fromFrame: number) => (useCurrentFrame() + fromFrame) / FPS;

/* ---------- voiceover cues: time (s) a script word is spoken ---------- */
type Wd = { sec: number; w: string; s: number; e: number };
const words = WORDS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** start time of the first word matching `word` (prefix match) spoken at or after `after` seconds */
export const cue = (word: string, after = 0): number => {
  const n = norm(word);
  const hit = words.find((x) => x.s >= after - 0.05 && norm(x.w).startsWith(n));
  if (!hit) throw new Error("cue not found: " + word + " after " + after);
  return hit.s;
};
/** 0->1 ramp starting when `word` is spoken */
export const on = (t: number, at: number, dur = 0.45, ease = eSoft) => lerp(t, [at, at + dur], [0, 1], ease);
/** pop with overshoot */
export const pop = (t: number, at: number, dur = 0.4) => lerp(t, [at, at + dur], [0, 1], eBack);

/** scene windows (seconds) — derived from the voice: each cut sits 0.35 s before its section's first word */
const cut = (w: string, after: number) => Math.round((cue(w, after) - 0.35) * 100) / 100;
export const SCENES = {
  hook: [0, cut("halo", 13)],
  intro: [cut("halo", 13), cut("dua", 20)],
  pesan: [cut("dua", 20), cut("pesan", 31)],
  kunci: [cut("pesan", 31), cut("saat", 48)],
  buka: [cut("saat", 48), cut("kalau", 58.5)],
  tetangga: [cut("kalau", 58.5), cut("terus", 67)],
  ulang: [cut("terus", 67), cut("sistem", 79)],
  sts: [cut("sistem", 79), cut("jadi", 90)],
  tips: [cut("jadi", 90), cut("jadi", 110)],
  outro: [cut("jadi", 110), DURATION_S],
} as const;
