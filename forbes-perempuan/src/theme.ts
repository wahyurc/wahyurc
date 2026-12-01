import { Easing } from "remotion";
import data from "../data/storyboard.json";

export const board: any = data;

export const C = {
  paper: "#F4F1EA",
  paperDeep: "#E9E2D0",
  ink: "#1A1A1A",
  yellow: "#FFE600",
  brick: "#E65100",
  mustard: "#E5C158",
  muted: "#5A554C",
  ivory: "#FBFAF6",
};

export const colorOf = (c?: string) => (c ? (C as any)[c] ?? c : C.ink);

export const FONT = {
  sans: "Inter, sans-serif",
  serif: "'Playfair Display', serif",
  mono: "'Space Mono', monospace",
};

// Kurva "snappy" khas Vox: cubic-bezier(0.22, 1, 0.36, 1)
export const snappy = Easing.bezier(0.22, 1, 0.36, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** progres 0..1 berkurva sejak waktu `at` selama `dur` detik */
export const prog = (t: number, at: number, dur = 0.6, ease = snappy) => ease(clamp01((t - at) / dur));
/** 1 → 0 saat elemen keluar */
export const outP = (t: number, out?: number, dur = 0.3) => (out == null ? 1 : 1 - clamp01((t - out) / dur));

export const TD = 0.5; // durasi transisi antar-scene
