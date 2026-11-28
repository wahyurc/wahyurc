// Render beberapa frame sekaligus (sekali bundle) lalu gabungkan jadi contact sheet.
// Pakai: node scripts/stills.mjs 1.0 5.5 12.0 ...   (detik)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const times = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("assets") });
const browserExecutable = process.env.REMOTION_BROWSER ?? null;
const composition = await selectComposition({ serveUrl, id: "Amarasi", browserExecutable });
fs.mkdirSync("out/stills", { recursive: true });
for (const s of times) {
  const frame = Math.round(s * composition.fps);
  await renderStill({ composition, serveUrl, frame, output: `out/stills/t${s.toFixed(2)}.png`, scale: 0.4, browserExecutable });
  console.log("ok", s);
}
