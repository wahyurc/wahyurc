import { continueRender, delayRender, staticFile } from "remotion";

const faces: [string, string, string, string][] = [
  ["Inter", "400", "normal", "inter-latin-400-normal.woff2"],
  ["Inter", "700", "normal", "inter-latin-700-normal.woff2"],
  ["Inter", "800", "normal", "inter-latin-800-normal.woff2"],
  ["Inter", "900", "normal", "inter-latin-900-normal.woff2"],
  ["Playfair Display", "600", "italic", "playfair-display-latin-600-italic.woff2"],
  ["Playfair Display", "700", "italic", "playfair-display-latin-700-italic.woff2"],
  ["Playfair Display", "700", "normal", "playfair-display-latin-700-normal.woff2"],
  ["Playfair Display", "900", "normal", "playfair-display-latin-900-normal.woff2"],
  ["Space Mono", "400", "normal", "space-mono-latin-400-normal.woff2"],
  ["Space Mono", "700", "normal", "space-mono-latin-700-normal.woff2"],
];

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("Memuat font lokal");
  Promise.all(
    faces.map(([family, weight, style, file]) => {
      const f = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format("woff2")`, { weight, style });
      return f.load().then((ff) => document.fonts.add(ff));
    }),
  ).then(() => continueRender(handle));
};
