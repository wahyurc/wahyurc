import React from "react";
import { Composition, Still } from "remotion";
import { Main } from "./Main";
import { FPS, H, TOTAL, W } from "./lib";
import { PropTest, TauFace, TauTest } from "./test";
import { Cover } from "./stills";

export const Root: React.FC = () => (
  <>
    <Composition id="McbExplainer" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    {[0, 1, 2].map((v) => <Still key={v} id={`TauTest${v}`} component={TauTest} defaultProps={{ v }} width={1920} height={1080} />)}
    {[0, 1, 2].map((v) => <Still key={"p" + v} id={`PropTest${v}`} component={PropTest} defaultProps={{ v }} width={1080} height={1920} />)}
    <Still id="Cover" component={Cover} width={1080} height={1920} />
    <Still id="TauFace" component={TauFace} width={1920} height={1080} />
  </>
);
