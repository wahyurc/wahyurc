import React from "react";
import * as THREE from "three";
import { RBox } from "./parts";

type V3 = [number, number, number];
export const LEVEL_COLORS = ["#d9784a", "#e8a13a", "#f2c94c", "#7fc47f", "#4fb0c6", "#6a7fd6", "#a06ad6"];
export const SLAB_H = 0.36;
/** y (world) of the top of slab i (0-based) */
export const slabTop = (i: number) => i * SLAB_H + 0.3;
const mute = (c: string, k: number) => "#" + new THREE.Color(c).lerp(new THREE.Color("#d8cdc3"), k).getHexString();

/** 7-storey tower. active: fractional level 1..7 (the glowing one); figures: how many small people stand on slab `at` */
export const Tower: React.FC<{ position?: V3; scale?: number; active?: number; mutedK?: number; crowd?: { at: number; n: number }; t?: number; build?: number }> = ({ position = [0, 0, 0], scale = 1, active = 0, mutedK = 0.55, crowd, t = 0, build = 99 }) => (
  <group position={position} scale={scale}>
    {LEVEL_COLORS.map((c, i) => {
      const on = Math.max(0, 1 - Math.abs(active - (i + 1)));
      const bp = Math.max(0, Math.min(1, (build - i * 0.14) / 0.5)); // slabs rise one after another
      const ease = 1 - Math.pow(1 - bp, 3);
      return (
        <group key={i} scale={0.001 + 0.999 * (bp > 0 ? 1 : 0)} visible={bp > 0}>
          <RBox size={[1.7, 0.3, 1.1]} r={0.06} color={mute(c, mutedK * (1 - on))} emissive={on > 0.5 ? c : undefined} position={[(1 - ease) * (i % 2 ? 2.2 : -2.2), i * SLAB_H + 0.15 + (1 - ease) * 1.4, 0]} rough={0.55} />
        </group>
      );
    })}
    {/* flag on top */}
    <mesh position={[0.7, 7 * SLAB_H + 0.3, -0.3]}><cylinderGeometry args={[0.015, 0.015, 0.6, 8]} /><meshStandardMaterial color="#6d5a4d" /></mesh>
    <mesh position={[0.82, 7 * SLAB_H + 0.5, -0.3]}><boxGeometry args={[0.24, 0.16, 0.02]} /><meshStandardMaterial color="#e8402a" /></mesh>
  </group>
);
