// Geometri bersama (dipakai Remotion & generator HyperFrames)

export const polyLen = (pts) => {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
};

export const polyD = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");

// Lingkaran "coretan tangan": sedikit goyah dan melewati titik awal (overshoot)
export const handCircle = (cx, cy, rx, ry, seed = 1) => {
  const pts = [];
  const a0 = -Math.PI * 0.62;
  const sweep = Math.PI * 2 + 0.55;
  const N = 96;
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    const a = a0 + sweep * k;
    const wob = 1 + 0.035 * Math.sin(3 * a + seed) + 0.018 * Math.sin(7 * a + seed * 2.3);
    const spiral = 1 + 0.07 * k;
    pts.push([cx + Math.cos(a) * rx * wob * spiral, cy + Math.sin(a) * ry * wob * (2 - spiral)]);
  }
  return { d: polyD(pts), len: polyLen(pts) };
};

// Kepala panah di ujung polyline
export const arrowHead = (pts, size = 26) => {
  const [x2, y2] = pts[pts.length - 1];
  const [x1, y1] = pts[pts.length - 2];
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (da) => [x2 - Math.cos(a + da) * size, y2 - Math.sin(a + da) * size];
  return polyD([p(0.5), [x2, y2], p(-0.5)]);
};

// Tepi sobekan kertas (poligon bergerigi deterministik) untuk transisi "tear".
// Mengembalikan fungsi progres -> string clip-path polygon (jumlah titik selalu sama).
export const tearPolygon = (p, W = 1080, H = 1920) => {
  const N = 28;
  const pts = [];
  const base = -160 + (H + 320) * p; // tepi bergerak dari atas ke bawah
  pts.push("0px 0px", `${W}px 0px`);
  for (let i = N; i >= 0; i--) {
    const x = (W * i) / N;
    const jag = (i % 2 ? 34 : -28) + 18 * Math.sin(i * 1.7) + 0.09 * (x - W / 2);
    pts.push(`${x.toFixed(1)}px ${(base + jag).toFixed(1)}px`);
  }
  return `polygon(${pts.join(", ")})`;
};
