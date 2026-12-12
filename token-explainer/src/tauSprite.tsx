// Tau sebagai sprite PNG (20 pose seluruh badan, dipertajam 4x), dijangkarkan ke posisi 3D di dunia lewat
// proyeksi kamera, jadi tetap "menapak" di lantai walau kamera bergerak. Pose berganti dengan crossfade + pantulan pegas.
import React from "react";
import { Img, staticFile } from "remotion";
import { Cam, project } from "./ui";
import { FPS } from "./lib";
import POSES from "./poses.json";
import ENV from "./vo_env.json";
import MOUTH from "./mouth.json";

/** pose yang punya variasi mulut bicara: <pose>_a / _e / _o .png */
const TALK = new Set(["netral", "senyum", "penasaran", "berpikir", "menemukan-ide", "oh-begitu", "menganalisis", "ragu"]);
const mouthAt = (t: number) => (MOUTH as number[])[Math.max(0, Math.min((MOUTH as number[]).length - 1, Math.round(t * FPS)))];

type V3 = [number, number, number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export type TauPose =
  | "netral" | "senyum" | "senang" | "tertawa" | "antusias"
  | "penasaran" | "berpikir" | "menganalisis" | "menemukan-ide" | "oh-begitu"
  | "terkejut" | "kagum" | "takjub" | "khawatir" | "takut"
  | "bingung" | "ragu" | "kecewa" | "frustrasi" | "lega";

type Meta = { w: number; h: number; foot: number; fx: number };
const META = POSES as Record<TauPose, Meta>;
/** tinggi berdiri (ujung rambut s.d. telapak) pose netral dalam piksel gambar — semua pose memakai skala yang sama */
const REF_H = META.netral.foot - 24;
/** tinggi Tau dalam satuan dunia 3D */
const WORLD_H = 1.95;

/** VO loudness 0..1 */
export const voEnv = (t: number) => {
  const a = ENV as number[];
  return a[Math.max(0, Math.min(a.length - 1, Math.round(t * FPS)))];
};

type Key = [number, TauPose] | [number, TauPose, boolean]; // [waktu, pose, cermin?]

/** arah hadap asli tiap pose PNG, dilihat dari penonton: "l" = menoleh ke kiri layar, "r" = ke kanan layar, "c" = lurus ke depan */
export const FACE: Record<TauPose, "l" | "r" | "c"> = {
  netral: "c", senyum: "r", senang: "c", tertawa: "r", antusias: "c",
  penasaran: "r", berpikir: "r", menganalisis: "l", "menemukan-ide": "r", "oh-begitu": "r",
  terkejut: "l", kagum: "r", takjub: "r", khawatir: "r", takut: "r",
  bingung: "r", ragu: "r", kecewa: "r", frustrasi: "c", lega: "r",
};

const bounce = (s: number) => {
  if (s < 0) return 1;
  if (s < 0.18) return 0.96 + (s / 0.18) * 0.06;
  const k = clamp((s - 0.18) / 0.35, 0, 1);
  const back = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
  return 1.02 - 0.02 * back;
};

/**
 * face: sisi layar tempat objek yang sedang dijelaskan berada. Pose otomatis dicerminkan
 * supaya Tau menghadap ke objek itu (kecuali kunci pose memberi nilai cermin sendiri).
 */
export const TauSprite: React.FC<{ t: number; keys: Key[]; cam: Cam; pos: V3; scale?: number; o?: number; dim?: number; face?: "l" | "r"; talk?: boolean }> = ({
  t, keys, cam, pos, scale = 1, o = 1, dim = 0, face, talk: talkOn = true,
}) => {
  const isFlip = (k: Key) => (k[2] !== undefined ? k[2] : face !== undefined && FACE[k[1]] !== "c" && FACE[k[1]] !== face);
  if (o <= 0.001) return null;
  let [fx, fy] = project(cam, pos);
  const [, hy] = project(cam, [pos[0], pos[1] + WORLD_H * scale, pos[2]]);
  const H = fy - hy; // tinggi berdiri di layar (px)
  if (H < 20 || fy < -200) return null;
  const s = H / REF_H; // piksel layar per piksel gambar
  if (fx > 1080 + 60 || fx < -60) return null; // badan di luar layar → sembunyikan
  // geser ke dalam layar bila pose terlebar di adegan ini akan terpotong tepi kiri/kanan
  let maxL = 0, maxR = 0;
  for (const k of keys) {
    const m = META[k[1]];
    const f = isFlip(k) ? 1 - m.fx : m.fx;
    maxL = Math.max(maxL, m.w * s * f);
    maxR = Math.max(maxR, m.w * s * (1 - f));
  }
  if (fx + maxR > 1080) fx = 1080 - maxR;
  if (fx - maxL < 0) fx = maxL;

  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k;
  const cur = keys[i];
  const prev = i > 0 ? keys[i - 1] : null;
  const since = t - cur[0];
  const fade = prev ? clamp(since / 0.2, 0, 1) : 1;

  const br = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 3);
  const talk = voEnv(t);
  const sy = 1 + 0.012 * br + 0.006 * talk;
  const sx = 1 + 0.005 * br;
  const lift = -H * 0.008 * br;

  const mo = mouthAt(t);
  const layer = (key: Key, op: number, sc: number) => {
    const p = key[1], flip = isFlip(key);
    const m = META[p];
    const w = m.w * s, h = m.h * s;
    const footX = flip ? 1 - m.fx : m.fx;
    const left = fx - w * footX, top = fy - m.foot * s;
    return (
      <div
        key={p + (flip ? "f" : "")}
        style={{
          position: "absolute", left, top, width: w, height: h, opacity: op * o,
          transformOrigin: `${footX * 100}% ${(m.foot / m.h) * 100}%`,
          transform: `translateY(${lift}px) scale(${(flip ? -1 : 1) * sx * sc}, ${sy * sc}) rotate(${(flip ? -1 : 1) * talk * 0.35}deg)`,
          filter: dim > 0 ? `brightness(${1 - dim * 0.75})` : undefined,
        }}
      >
        <Img src={staticFile(TALK.has(p) && talkOn && mo > 0 ? `tau/${p}_${"xaeo"[mo]}.png` : `tau/${p}.png`)} style={{ width: "100%", height: "100%" }} />
      </div>
    );
  };

  const shW = H * 0.42 * (1 - 0.08 * br);
  const shH = H * 0.055;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute", left: fx - shW / 2, top: fy - shH / 2, width: shW, height: shH, opacity: o * (0.9 - 0.15 * br),
          background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(20,24,32,0.32) 0%, rgba(20,24,32,0.16) 45%, rgba(20,24,32,0) 72%)",
        }}
      />
      {prev && fade < 1 && layer(prev, 1 - fade, 0.98 + 0.02 * (1 - fade))}
      {layer(cur, fade, prev ? bounce(since) : 1)}
    </div>
  );
};
