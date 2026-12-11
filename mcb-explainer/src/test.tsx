import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage } from "./three/Stage";
import { Lights } from "./three/parts";
import { FACES, POSES, Tau } from "./three/tau";
import { C } from "./lib";
import { ACUnit, Cable, Dispenser, GiantMCB, Iron, MCB0, Meter, RiceCookerS, RoomSet, Table } from "./three/mcb";

const Floor = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#e3e7ee" /></mesh>
);
export const TauTest: React.FC<{ v: number }> = ({ v }) => {
  const sets: [keyof typeof POSES, keyof typeof FACES][][] = [
    [["idle", "happy"], ["wave", "excited"], ["think", "think"], ["shock", "shock"]],
    [["magnify", "curious"], ["point", "aha"], ["shrug", "confused"], ["presentL", "wow"]],
    [["stop", "serious"], ["cheer", "happy"], ["count", "neutral"], ["pointR", "curious"]],
  ];
  const row = sets[v];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Stage width={1920} height={1080} cam={{ pos: [0, 1.25, 7.2], look: [0, 1.05, 0], fov: 32 }} bg={C.bg}>
        <Lights dir={[3, 6, 6]} />
        <Floor />
        {row.map(([p, f], i) => <Tau key={i} t={2.0 + i * 0.37} pose={POSES[p]} face={FACES[f]} talk={0} magnifier={p === "magnify" ? 1 : 0} position={[-3 + i * 2, 0, 0]} />)}
      </Stage>
    </AbsoluteFill>
  );
};
export const TauFace: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Stage width={1920} height={1080} cam={{ pos: [0, 1.78, 3.2], look: [0, 1.72, 0], fov: 30 }} bg={C.bg}>
      <Lights dir={[3, 6, 6]} />
      {(["happy", "shock", "think", "confused"] as const).map((f, i) => <Tau key={i} t={2} pose={POSES.idle} face={FACES[f]} talk={0} position={[-1.2 + i * 0.8, 0, 0]} rotation={[0, 0.15 - i * 0.1, 0]} />)}
    </Stage>
  </AbsoluteFill>
);

export const PropTest: React.FC<{ v: number }> = ({ v }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    {v === 0 && (
      <Stage width={1080} height={1920} cam={{ pos: [1.2, 2.0, 6.4], look: [0.2, 1.3, 0] }} bg={C.bg}>
        <Lights dir={[3, 6, 6]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#e3e7ee" /></mesh>
        <GiantMCB t={3} s={{ ...MCB0, bend: 0.6, heat: 0.5, coil: 0.8, hl: "latch", hlK: 1 }} position={[0, 1.3, 0]} />
        <Tau t={2} pose={POSES.pointL} face={FACES.happy} talk={0} position={[-1.35, 0, 0.6]} rotation={[0, 0.5, 0]} />
      </Stage>
    )}
    {v === 1 && (
      <Stage width={1080} height={1920} cam={{ pos: [0.3, 1.9, 6.5], look: [0, 1.25, 0] }} bg={C.bg}>
        <Lights dir={[3, 6, 6]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#e3e7ee" /></mesh>
        <GiantMCB t={3} s={{ ...MCB0, on: 0, open: 1, bend: 0, plunger: 1, latch: 1, arc: 1, arcMove: 0.3, flow: 0 }} position={[0, 1.3, 0]} />
        <Cable t={2} flow={1} amps={1} heat={0.8} melt={0.6} fire={0.8} position={[0, 0.4, 1.2]} />
      </Stage>
    )}
    {v === 2 && (
      <Stage width={1080} height={1920} cam={{ pos: [0, 1.6, 6.8], look: [0, 1.2, -0.5] }} bg={C.bg}>
        <Lights dir={[3, 6, 6]} />
        <RoomSet />
        <ACUnit on={1} position={[-1.1, 2.4, -1.4]} />
        <Meter on={1} position={[1.1, 1.6, -1.45]} />
        <Table position={[-0.4, 0, -0.9]} />
        <Iron on={1} position={[-0.8, 0.82, -0.9]} />
        <RiceCookerS on={1} position={[-0.1, 0.78, -0.9]} />
        <Dispenser on={1} position={[0.8, 0, -1.1]} />
        <Tau t={2} pose={POSES.shock} face={FACES.shock} talk={0} position={[0.2, 0, 0.6]} />
      </Stage>
    )}
  </AbsoluteFill>
);
