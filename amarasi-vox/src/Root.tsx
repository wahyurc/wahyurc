import { Composition } from "remotion";
import { Video } from "./Video";
import { board } from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Amarasi"
    component={Video}
    width={board.meta.width}
    height={board.meta.height}
    fps={board.meta.fps}
    durationInFrames={Math.round(board.meta.duration * board.meta.fps)}
  />
);
