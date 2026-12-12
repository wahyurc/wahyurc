// Clay-style 3D parts (all procedural, no external models)
import React, { useMemo } from "react";
import * as THREE from "three";
import { C, rand } from "../lib";

type V3 = [number, number, number];
type P = { position?: V3; rotation?: V3; scale?: number | V3 };

/* ---------- rounded box (extruded rounded rectangle, bevelled) ---------- */
const rbCache = new Map<string, THREE.BufferGeometry>();
export const roundedBoxGeo = (w: number, h: number, d: number, r = 0.08) => {
  // perfectly symmetric rounded box: rounded-rect profile (absarc corners) + uniform bevel.
  // The bevel grows the profile by `b` on every side, so the profile is shrunk by 2b to keep w×h×d exact.
  const key = [w, h, d, r].join("|");
  if (rbCache.has(key)) return rbCache.get(key)!;
  const b = Math.min(r * 0.6, d / 2 - 0.001, w / 4, h / 4);
  const pw = w - 2 * b, ph = h - 2 * b;
  const rc = Math.max(0.0005, Math.min(r - b * 0.5, pw / 2 - 0.0005, ph / 2 - 0.0005));
  const sh = new THREE.Shape();
  const L = -pw / 2, R = pw / 2, B = -ph / 2, T = ph / 2;
  sh.moveTo(L + rc, B);
  sh.lineTo(R - rc, B); sh.absarc(R - rc, B + rc, rc, -Math.PI / 2, 0, false);
  sh.lineTo(R, T - rc); sh.absarc(R - rc, T - rc, rc, 0, Math.PI / 2, false);
  sh.lineTo(L + rc, T); sh.absarc(L + rc, T - rc, rc, Math.PI / 2, Math.PI, false);
  sh.lineTo(L, B + rc); sh.absarc(L + rc, B + rc, rc, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 12 });
  g.center();
  g.computeVertexNormals();
  rbCache.set(key, g);
  return g;
};
export const RBox: React.FC<P & { size: V3; r?: number; color?: string; opacity?: number; rough?: number; emissive?: string; shadow?: boolean }> = ({ size, r = 0.08, color = "#f4f5f7", opacity = 1, rough = 0.6, emissive, shadow = true, ...p }) => (
  <mesh geometry={roundedBoxGeo(size[0], size[1], size[2], r)} {...p} castShadow={shadow} receiveShadow>
    <meshStandardMaterial color={color} roughness={rough} transparent={opacity < 1} opacity={opacity} depthWrite={opacity >= 1} emissive={emissive ?? "#000"} emissiveIntensity={emissive ? 0.6 : 0} />
  </mesh>
);

/* ---------- lights ---------- */
export const Lights: React.FC<{ shadow?: boolean; dir?: V3; i?: number }> = ({ shadow = true, dir = [3, 6, 6], i = 2.3 }) => (
  <>
    <ambientLight intensity={0.95} color="#f1f4f8" />
    <hemisphereLight args={["#ffffff", "#c9b49a", 0.8]} />
    <directionalLight position={dir} intensity={i} color="#fff8ef" castShadow={shadow}
      shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-6} shadow-camera-right={6}
      shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0005} />
  </>
);

/* ---------- soft sprite ---------- */
let sprite: THREE.CanvasTexture | null = null;
export const softSprite = () => {
  if (sprite) return sprite;
  const cv = document.createElement("canvas"); cv.width = cv.height = 64;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  sprite = new THREE.CanvasTexture(cv);
  return sprite;
};

/* ---------- particles flowing along a curve; color by position along the loop ---------- */
export const Flow: React.FC<{
  curve: THREE.Curve<THREE.Vector3>; t: number; count?: number; speed?: number; size?: number;
  colorAt: (u: number) => string; jitter?: number; from?: number; to?: number; opacity?: number;
}> = ({ curve, t, count = 80, speed = 0.08, size = 0.12, colorAt, jitter = 0.04, from = 0, to = 1, opacity = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  const col = geo.getAttribute("color") as THREE.BufferAttribute;
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const u0 = (i / count + t * speed) % 1;
    const u = from + u0 * (to - from);
    const p = curve.getPointAt(u);
    pos.setXYZ(i, p.x + (rand(i) - 0.5) * jitter, p.y + (rand(i + 7) - 0.5) * jitter, p.z + (rand(i + 13) - 0.5) * jitter);
    c.set(colorAt(u)); col.setXYZ(i, c.r, c.g, c.b);
  }
  pos.needsUpdate = true; col.needsUpdate = true;
  return (
    <points geometry={geo}>
      <pointsMaterial map={softSprite()} vertexColors size={size} transparent opacity={opacity} depthWrite={false} sizeAttenuation />
    </points>
  );
};

/** blend cold-blue <-> hot-orange */
export const heatColor = (k: number) => {
  const a = new THREE.Color(C.copper), b = new THREE.Color("#ff7a1a"), r = new THREE.Color("#ff3b1f");
  return (k < 0.7 ? a.clone().lerp(b, k / 0.7) : b.clone().lerp(r, (k - 0.7) / 0.3)).getStyle();
};

/* ---------- copper pipe along a curve ---------- */
export const Pipe: React.FC<{ curve: THREE.Curve<THREE.Vector3>; r?: number; color?: string; opacity?: number; closed?: boolean }> = ({ curve, r = 0.07, color = C.copper, opacity = 1, closed = true }) => {
  const g = useMemo(() => new THREE.TubeGeometry(curve, 320, r, 16, closed), [curve, r, closed]);
  return (
    <mesh geometry={g} castShadow>
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.4} transparent={opacity < 1} opacity={opacity} depthWrite={opacity >= 1} />
    </mesh>
  );
};

