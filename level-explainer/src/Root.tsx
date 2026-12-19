import React from "react";
import { Composition, Still } from "remotion";
import { Main } from "./Main";
import { FPS, H, TOTAL, W } from "./lib";
import { Cover } from "./stills";

export const Root: React.FC = () => (
  <>
    <Composition id="LevelExplainer" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Still id="Cover" component={Cover} width={1080} height={1920} />
  </>
);
