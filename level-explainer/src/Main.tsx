import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFonts } from "./fonts";
import { FPS, SCENES, TOTAL } from "./lib";
import { Captions, Grain, SceneFade, Vignette, Watermark } from "./fx";
import { LightLeak } from "./cine";
import { Cta, Hook, L1, L2, L3, L4, L5, L6, L7, Simpul, Sumber } from "./scenes/scenes";

loadFonts();
const OVER = 0.6;

const Scene: React.FC<{ a: number; b: number; Comp: React.FC<{ t: number }> }> = ({ a, b, Comp }) => {
  const t = (useCurrentFrame() + Math.round(a * FPS)) / FPS;
  return (
    <SceneFade t={t} a={a} b={b}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 42%", transform: `scale(${1 + 0.035 * Math.max(0, Math.min(1, (t - a) / Math.max(1, b - a)))})` }}>
        <Comp t={t} />
      </div>
      <LightLeak t={t} a={a} />
    </SceneFade>
  );
};

const LIST: [keyof typeof SCENES, React.FC<{ t: number }>][] = [
  ["hook", Hook], ["l1", L1], ["l2", L2], ["l3", L3], ["l4", L4], ["l5", L5], ["l6", L6], ["l7", L7], ["simpul", Simpul], ["sumber", Sumber], ["cta", Cta],
];

export const Main: React.FC = () => (
  <AbsoluteFill style={{ background: "#f6ece3" }}>
    {LIST.map(([key, Comp]) => {
      const [a, b] = SCENES[key];
      const from = Math.round(a * FPS);
      const dur = Math.min(TOTAL, Math.round((b + OVER) * FPS)) - from;
      return (
        <Sequence key={key} from={from} durationInFrames={dur} premountFor={15} layout="absolute-fill">
          <Scene a={a} b={b} Comp={Comp} />
        </Sequence>
      );
    })}
    <Vignette />
    <Grain />
    <Captions />
    <Watermark />
    <Audio src={staticFile("mix.wav")} />
  </AbsoluteFill>
);
