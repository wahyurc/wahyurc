// Tau sebagai sprite PNG (render 3D asli), dijangkarkan ke posisi 3D di dunia lewat proyeksi kamera,
// jadi tetap "menapak" di lantai walau kamera bergerak. Pose berganti dengan crossfade + pantulan pegas.
import React from "react";
import { Img, staticFile } from "remotion";
import { Cam, project } from "./ui";
import { V3 } from "./three/mcb";
import { voEnv } from "./three/tau";
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export type TauPose = "senyum" | "penasaran" | "mikir" | "terkejut" | "menunjuk";

/** ruang transparan di bawah sepatu, sebagai pecahan tinggi gambar (diukur dari PNG asli 2121x3000) */
const FEET: Record<TauPose, number> = { senyum: 0.061, penasaran: 0.063, mikir: 0.057, terkejut: 0.083, menunjuk: 0.075 };
/** tinggi badan (ujung rambut s.d. sepatu) sebagai pecahan tinggi gambar */
const BODY = 0.86;
const ASPECT = 2121 / 3000;
/** tinggi Tau dalam satuan dunia 3D (setara Tau prosedural lama) */
const WORLD_H = 1.95;

export const TAU_FILES: TauPose[] = ["senyum", "penasaran", "mikir", "terkejut", "menunjuk"];

type Key = [number, TauPose] | [number, TauPose, boolean]; // [waktu, pose, cermin?]

const bounce = (s: number) => {
  if (s < 0) return 1;
  if (s < 0.18) return 0.96 + (s / 0.18) * 0.06; // 0.96 -> 1.02
  const k = clamp((s - 0.18) / 0.35, 0, 1);
  const back = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); // back.out
  return 1.02 - 0.02 * back;
};

export const TauSprite: React.FC<{
  t: number;
  keys: Key[];
  cam: Cam;
  pos: V3;
  scale?: number;
  o?: number;
  /** redupkan (mis. saat listrik padam) 0..1 */
  dim?: number;
}> = ({ t, keys, cam, pos, scale = 1, o = 1, dim = 0 }) => {
  if (o <= 0.001) return null;
  const [fx, fy] = project(cam, pos);
  const [, hy] = project(cam, [pos[0], pos[1] + WORLD_H * scale, pos[2]]);
  const H = fy - hy;
  if (H < 20 || fy < -200 || fx < -600 || fx > 1680) return null;
  const imgH = H / BODY;
  const imgW = imgH * ASPECT;
  // badan di luar layar (mis. saat kamera zoom ke detail) -> sembunyikan, jangan tampilkan potongan tangan
  if (fx > 1080 + imgW * 0.02 || fx < -imgW * 0.02) return null;

  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k;
  const cur = keys[i];
  const prev = i > 0 ? keys[i - 1] : null;
  const since = t - cur[0];
  const fade = prev ? clamp(since / 0.2, 0, 1) : 1;

  // napas + anggukan kecil saat bicara
  const br = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 3);
  const talk = voEnv(t);
  const sy = 1 + 0.012 * br + 0.006 * talk;
  const sx = 1 + 0.005 * br;
  const lift = -H * 0.008 * br;

  const layer = (key: Key, op: number, sc: number) => {
    const [, p, flip] = key;
    const top = fy - imgH * (1 - FEET[p]);
    return (
      <div
        key={p + (flip ? "f" : "")}
        style={{
          position: "absolute", left: fx - imgW / 2, top, width: imgW, height: imgH, opacity: op * o,
          transformOrigin: `50% ${(1 - FEET[p]) * 100}%`,
          transform: `translateY(${lift}px) scale(${(flip ? -1 : 1) * sx * sc}, ${sy * sc}) rotate(${(flip ? -1 : 1) * talk * 0.35}deg)`,
          filter: dim > 0 ? `brightness(${1 - dim * 0.75})` : undefined,
        }}
      >
        <Img src={staticFile(`tau/${p}.png`)} style={{ width: "100%", height: "100%" }} />
      </div>
    );
  };

  const shW = imgW * 0.62 * (1 - 0.08 * br);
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
