import React from "react";
import { Composition, Still } from "remotion";
import { Cover } from "./stills";
import { Main } from "./Main";
import { FPS, H, TOTAL, W } from "./lib";

export const Root: React.FC = () => (
  <>
    <Composition id="TokenExplainer" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Still id="Cover" component={Cover} width={1080} height={1920} />
  </>
);
