// Generator proyek HyperFrames dari data/storyboard.json (sumber yang sama dengan Remotion).
// Menulis: hyperframes/index.html, hyperframes/compositions/*.html, hyperframes/assets/*
// Pakai:   node scripts/build-hyperframes.mjs   lalu   cd hyperframes && npx hyperframes render
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { handCircle, polyD, polyLen, arrowHead, tearPolygon } from "../lib/geom.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "hyperframes");
const B = JSON.parse(fs.readFileSync(path.join(ROOT, "data/storyboard.json"), "utf8"));
const { width: W, height: H, duration: DUR, safe: SAFE } = B.meta;
const TD = 0.5;

const C = { paper: "#F4F1EA", paperDeep: "#E9E2D0", ink: "#1A1A1A", yellow: "#FFE600", brick: "#E65100", mustard: "#E5C158", muted: "#5A554C", ivory: "#FBFAF6" };
const col = (c) => (c ? C[c] ?? c : C.ink);
const n = (v) => +(+v).toFixed(3);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- aset: salin + olah gambar (grade dilakukan di file, bukan CSS filter) ---------- */
fs.mkdirSync(path.join(OUT, "compositions"), { recursive: true });
for (const d of ["img", "audio", "fonts", "fx", "js"]) fs.mkdirSync(path.join(OUT, "assets", d), { recursive: true });
for (const d of ["img", "audio", "fonts"])
  for (const f of fs.readdirSync(path.join(ROOT, "assets", d))) fs.copyFileSync(path.join(ROOT, "assets", d, f), path.join(OUT, "assets", d, f));
fs.copyFileSync(path.join(ROOT, "node_modules/gsap/dist/gsap.min.js"), path.join(OUT, "assets/js/gsap.min.js"));

const VF = {
  bw: "hue=s=0,eq=contrast=1.08:brightness=0.01",
  sepia: "colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131,eq=contrast=1.05", // dicampur di bawah
  dark: "hue=s=0,eq=contrast=1.3:brightness=-0.12",
  faded: "hue=s=0.15,eq=contrast=0.9:brightness=0.05",
  ghost: "hue=s=0,eq=contrast=1.1",
  paper: "hue=s=0.4",
};
const fxCache = new Map();
const fx = (src, filter = "none") => {
  if (!filter || filter === "none") return `assets/${src}`;
  const key = `${src}|${filter}`;
  if (fxCache.has(key)) return fxCache.get(key);
  const name = `${path.basename(src, ".jpg")}__${filter}.jpg`;
  const out = path.join(OUT, "assets/fx", name);
  if (!fs.existsSync(out)) {
    let vf = VF[filter];
    // sepia 35%: campur aslinya dengan versi sepia
    if (filter === "sepia") vf = `split[a][b];[b]${VF.sepia}[s];[a][s]blend=all_mode=normal:all_opacity=0.35`;
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(ROOT, "assets", src), "-vf", vf, "-q:v", "3", out]);
  }
  fxCache.set(key, `assets/fx/${name}`);
  return `assets/fx/${name}`;
};

/* ---------- CSS bersama ---------- */
const FONT_FACES = [
  ["Inter", 400, "normal", "inter-latin-400-normal"], ["Inter", 700, "normal", "inter-latin-700-normal"],
  ["Inter", 800, "normal", "inter-latin-800-normal"], ["Inter", 900, "normal", "inter-latin-900-normal"],
  ["Playfair Display", 600, "italic", "playfair-display-latin-600-italic"], ["Playfair Display", 700, "italic", "playfair-display-latin-700-italic"],
  ["Playfair Display", 700, "normal", "playfair-display-latin-700-normal"], ["Playfair Display", 900, "normal", "playfair-display-latin-900-normal"],
  ["Space Mono", 400, "normal", "space-mono-latin-400-normal"], ["Space Mono", 700, "normal", "space-mono-latin-700-normal"],
].map(([f, w, s, file]) => `@font-face{font-family:"${f}";font-weight:${w};font-style:${s};src:url("assets/fonts/${file}.woff2") format("woff2");}`).join("\n");

const BASE_CSS = `${FONT_FACES}
.abs{position:absolute}
.fill{position:absolute;left:0;top:0;width:${W}px;height:${H}px}
.paper{background:${C.paper}}
.tex{width:100%;height:100%;object-fit:cover;opacity:.3;mix-blend-mode:multiply}
.dots{background-image:radial-gradient(rgba(26,26,26,.11) 2px,transparent 2.5px);background-size:36px 36px;background-position:18px 18px}
.ghost{width:100%;height:100%;object-fit:cover;mix-blend-mode:multiply;opacity:.2;-webkit-mask-image:linear-gradient(to bottom,transparent 52%,#000 85%);mask-image:linear-gradient(to bottom,transparent 52%,#000 85%)}
.frame{background:${C.ivory};padding:12px;box-shadow:0 22px 44px rgba(26,26,26,.28),0 3px 8px rgba(26,26,26,.18)}
.inner{position:relative;width:100%;height:100%;overflow:hidden}
.ph{width:100%;height:100%;object-fit:cover}
.lbl{position:absolute;top:18px;font:700 26px/1.25 "Space Mono",monospace;letter-spacing:.02em;padding:6px 12px;z-index:5}
.hl{background-image:linear-gradient(${C.yellow},${C.yellow});background-repeat:no-repeat;background-position:0 82%;background-size:0% 58%;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.kick{display:flex;align-items:center;gap:14px}
.kbar{width:44px;height:8px;background:${C.brick}}
.ktxt{font:700 30px "Space Mono",monospace;letter-spacing:.12em;color:${C.ink};white-space:nowrap}
.head{font-family:Inter,sans-serif;font-weight:900;line-height:1.06;letter-spacing:-.025em;color:${C.ink}}
.seg{position:relative;display:inline;white-space:pre}
.segi{display:inline-block}
.strike{position:absolute;left:-8px;top:50%;height:.11em;background:${C.brick};width:0}
.year{font-family:Inter,sans-serif;font-weight:900;line-height:1;letter-spacing:-.045em;color:${C.ink};white-space:nowrap}
.stamp{font-family:Inter,sans-serif;font-weight:900;letter-spacing:.08em;line-height:1;padding:12px 22px 10px;white-space:nowrap;background:rgba(244,241,234,.55);mix-blend-mode:multiply;outline-offset:5px}
.src{display:flex;align-items:stretch;font:700 26px/1.25 "Space Mono",monospace;letter-spacing:.02em;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,.12)}
.tape{position:absolute;top:-22px;width:160px;height:44px;background:${C.mustard};opacity:.85;transform:rotate(-4deg);box-shadow:0 2px 4px rgba(0,0,0,.15);z-index:6}
`;

const TEXT_FONT = {
  serif: `font-family:'Playfair Display',serif;font-style:italic;font-weight:600;line-height:1.28`,
  serifBold: `font-family:'Playfair Display',serif;font-weight:900;line-height:1.1;letter-spacing:.01em`,
  mono: `font-family:'Space Mono',monospace;font-weight:400;line-height:1.45`,
  monoBold: `font-family:'Space Mono',monospace;font-weight:700;line-height:1.3`,
  sans: `font-family:Inter,sans-serif;font-weight:700;line-height:1.15`,
  sansBlack: `font-family:Inter,sans-serif;font-weight:900;line-height:1.05;letter-spacing:-.02em`,
};
const KIND = {
  arsip: ["ARSIP", C.ink, C.ivory, ""], ilustrasi: ["ILUSTRASI", C.brick, C.ivory, ""],
  modern: ["FOTO MODERN", C.yellow, C.ink, ""], data: ["DATA", C.ink, C.yellow, ""], skema: ["SKEMA", C.ivory, C.ink, `border:2px solid ${C.ink};`],
};

// Ease kurva Vox cubic-bezier(0.22,1,0.36,1) sebagai fungsi GSAP
const EASE_JS = `const bz=(a,b,c,d)=>{const cx=3*a,bx=3*(c-a)-cx,ax=1-cx-bx,cy=3*b,by=3*(d-b)-cy,ay=1-cy-by;const X=t=>((ax*t+bx)*t+cx)*t,Y=t=>((ay*t+by)*t+cy)*t,D=t=>(3*ax*t+2*bx)*t+cx;return x=>{if(x<=0)return 0;if(x>=1)return 1;let t=x;for(let i=0;i<10;i++){const e=X(t)-x,dd=D(t);if(Math.abs(e)<1e-7||Math.abs(dd)<1e-7)break;t-=e/dd;}return Y(t);};};
const SN=bz(.22,1,.36,1),IO=bz(.65,0,.35,1);`;

/* ---------- generator elemen ---------- */
function sceneParts(s, i) {
  const sid = s.id.split("-")[0]; // s01 …
  const L = (v) => n(v - s.start); // waktu lokal scene
  const life = s.end - s.start;
  const html = [];
  const js = [];
  const tw = (sel, from, to, at, extra = "") => js.push(`tl.fromTo(${JSON.stringify(sel)},${JSON.stringify(from)},Object.assign(${JSON.stringify(to)},{${extra}}),${n(at)});`);
  const outTw = (sel, out, dur = 0.3) => out != null && js.push(`tl.fromTo(${JSON.stringify(sel)},{opacity:1},{opacity:0,duration:${dur},ease:"none",immediateRender:false},${L(out)});`);

  const sourceLabel = (e, id) => {
    if (!e.label) return "";
    const [name, bg, fg, extra] = KIND[e.label.kind] ?? KIND.arsip;
    const left = Math.max(18, SAFE.left - e.x + 6);
    const right = Math.min(e.x + e.w - 18, e.y + 18 > SAFE.lowFrom ? SAFE.rightLow : SAFE.right);
    tw(`#${id}-lbl`, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.5 }, L(e.at + 0.35), "ease:SN");
    return `<div id="${id}-lbl" class="lbl" style="left:${left}px;max-width:${right - (e.x + left)}px;background:${bg};color:${fg};${extra}opacity:0">${name} · ${esc(e.label.text)}</div>`;
  };
  const sheetIn = (e, id) => {
    tw(`#${id}`, { opacity: 0, y: 90, rotation: (e.rot ?? 0) + 4, scale: 0.92 }, { opacity: 1, y: 0, rotation: e.rot ?? 0, scale: 1, duration: 0.7 }, L(e.at), "ease:SN");
    outTw(`#${id}`, e.out);
  };
  const parWrap = (e, id, inner) => {
    if (!e.depth) return inner;
    const a = 0.5 * e.depth * 70;
    tw(`#${id}-par`, { y: a }, { y: -a, duration: n(life), ease: "none" }, 0);
    return `<div id="${id}-par" class="fill">${inner}</div>`;
  };
  const vecSvg = (body, id, style = "") => `<svg id="${id}" class="fill" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible;opacity:0;${style}">${body}</svg>`;

  s.elements.forEach((e, k) => {
    const id = `${sid}-e${k}`;
    switch (e.type) {
      case "photo": {
        const kb = e.kb ?? { s0: 1, s1: 1, ox: 50, oy: 50 };
        let src = fx(e.src, e.filter);
        const faded = e.filter === "faded" && e.plain ? "opacity:.42;" : "";
        tw(`#${id}-img`, { scale: kb.s0 }, { scale: kb.s1, duration: n(life) }, 0, "ease:IO");
        sheetIn(e, id);
        html.push(parWrap(e, id, `<div id="${id}" class="abs ${e.plain ? "" : "frame"}" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;${e.plain ? "overflow:hidden;" : ""}opacity:0">
  ${e.tape ? `<div class="tape" style="left:${e.w / 2 - 80}px"></div>` : ""}
  <div class="inner"><img id="${id}-img" class="ph" src="${src}" style="object-position:${kb.ox}% ${kb.oy}%;transform-origin:${kb.ox}% ${kb.oy}%;${faded}" alt="">${sourceLabel(e, id)}</div>
</div>`));
        break;
      }
      case "card": {
        const bg = e.tone === "map"
          ? `background:${C.paperDeep};background-image:linear-gradient(rgba(26,26,26,.07) 2px,transparent 2px),linear-gradient(90deg,rgba(26,26,26,.07) 2px,transparent 2px);background-size:60px 60px;border:3px solid ${C.ink};`
          : `background:#EFEADF;border-top:8px double ${C.ink};border-bottom:8px double ${C.ink};`;
        sheetIn(e, id);
        html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;${bg}box-shadow:0 22px 44px rgba(26,26,26,.22);opacity:0">${sourceLabel(e, id)}</div>`);
        break;
      }
      case "map": {
        const [c0, c1] = e.cam;
        const m = 1 / c1.s;
        const iw = e.w - 24, ih = e.h - 24;
        const camAt = (k2) => {
          const cx = c0.cx + (c1.cx - c0.cx) * k2, cy = c0.cy + (c1.cy - c0.cy) * k2, sc = c0.s + (c1.s - c0.s) * k2;
          return { x: n(iw / 2 - cx * sc), y: n(ih / 2 - cy * sc), scale: n(sc) };
        };
        // Kamera peta: disampling 24 segmen agar identik dengan interpolasi (cx,cy,s) di Remotion
        const io = new Function(`${EASE_JS};return IO;`)(); // cubic-bezier(.65,0,.35,1)
        const NS = 24, d0 = c1.t - c0.t;
        for (let j = 0; j < NS; j++) {
          const a = camAt(io(j / NS)), b = camAt(io((j + 1) / NS));
          js.push(`tl.fromTo("#${id}-cam",${JSON.stringify(a)},Object.assign(${JSON.stringify(b)},{duration:${n(d0 / NS)},ease:"none",immediateRender:${j === 0}}),${n(L(c0.t) + (d0 * j) / NS)});`);
        }
        const svg = [], divs = [];
        e.marks.forEach((mk, q) => {
          const mid = `${id}-m${q}`;
          if (mk.type === "circle") {
            const { d, len } = handCircle(mk.cx, mk.cy, mk.rx, mk.ry, mk.cx % 7);
            svg.push(`<path id="${mid}" d="${d}" fill="none" stroke="${col(mk.color ?? "brick")}" stroke-width="${n(7 * m)}" stroke-linecap="round" stroke-dasharray="${n(len)}" stroke-dashoffset="${n(len)}" opacity="0"/>`);
            js.push(`tl.set("#${mid}",{opacity:1},${L(mk.at)});`);
            tw(`#${mid}`, { attr: { "stroke-dashoffset": n(len) } }, { attr: { "stroke-dashoffset": 0 }, duration: mk.dur ?? 0.6 }, L(mk.at), "ease:IO");
          } else if (mk.type === "route") {
            const len = polyLen(mk.points), d = polyD(mk.points), sw = 7 * m;
            svg.push(`<g id="${mid}" opacity="0"><path id="${mid}-a" d="${d}" fill="none" stroke="${C.ivory}" stroke-width="${n(sw * 2)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${n(len)}" stroke-dashoffset="${n(len)}"/><path id="${mid}-b" d="${d}" fill="none" stroke="${col(mk.color)}" stroke-width="${n(sw)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${n(len)}" stroke-dashoffset="${n(len)}"/><path id="${mid}-h" d="${arrowHead(mk.points, sw * 3.2)}" fill="none" stroke="${col(mk.color)}" stroke-width="${n(sw)}" stroke-linecap="round" stroke-linejoin="round" opacity="0"/></g>`);
            js.push(`tl.set("#${mid}",{opacity:1},${L(mk.at)});`);
            tw(`#${mid}-a, #${mid}-b`, { attr: { "stroke-dashoffset": n(len) } }, { attr: { "stroke-dashoffset": 0 }, duration: mk.dur ?? 1 }, L(mk.at), "ease:IO");
            tw(`#${mid}-h`, { opacity: 0 }, { opacity: 1, duration: 0.3 }, L(mk.at + (mk.dur ?? 1) - 0.1), "ease:SN");
          } else if (mk.type === "pin") {
            const side = mk.side === "left" ? "right" : "left";
            divs.push(`<div id="${mid}" class="abs" style="left:${mk.x}px;top:${mk.y}px;opacity:0">
  <div id="${mid}-dot" class="abs" style="left:${n(-12 * m)}px;top:${n(-12 * m)}px;width:${n(24 * m)}px;height:${n(24 * m)}px;border-radius:50%;background:${C.brick};border:${n(4 * m)}px solid ${C.ivory}"></div>
  <div class="abs" style="top:${n(-20 * m)}px;${side}:${n(22 * m)}px;font:800 ${n(30 * m)}px/1.3 Inter,sans-serif;background:${C.ivory};padding:0 ${n(8 * m)}px;white-space:nowrap;color:${C.ink}">${esc(mk.label)}</div></div>`);
            tw(`#${mid}`, { opacity: 0 }, { opacity: 1, duration: 0.15 }, L(mk.at), 'ease:"none"');
            tw(`#${mid}-dot`, { scale: 0 }, { scale: 1, duration: 0.45 }, L(mk.at), "ease:SN");
          } else if (mk.type === "maplabel") {
            divs.push(`<div id="${mid}" class="abs" style="left:${mk.x}px;top:${mk.y}px;font:700 ${n(28 * m)}px 'Space Mono',monospace;letter-spacing:.08em;background:${C.ink};color:${C.ivory};padding:${n(2 * m)}px ${n(10 * m)}px;white-space:nowrap;opacity:0">${esc(mk.text)}</div>`);
            tw(`#${mid}`, { xPercent: -50, yPercent: -50, y: 12 * m, opacity: 0 }, { xPercent: -50, yPercent: -50, y: 0, opacity: 1, duration: 0.45 }, L(mk.at), "ease:SN");
          }
        });
        const a0 = camAt(0);
        sheetIn(e, id);
        html.push(`<div id="${id}" class="abs frame" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;opacity:0">
  <div class="inner" style="background:${C.paper}">
    <div id="${id}-cam" class="abs" style="left:0;top:0;width:${e.iw}px;height:${e.ih}px;transform-origin:0 0;transform:translate(${a0.x}px,${a0.y}px) scale(${a0.scale})">
      <img src="${fx(e.src, "sepia")}" style="width:${e.iw}px;height:${e.ih}px" alt="">
      <svg class="abs" style="left:0;top:0;overflow:visible" width="${e.iw}" height="${e.ih}" viewBox="0 0 ${e.iw} ${e.ih}">${svg.join("")}</svg>
      ${divs.join("\n")}
    </div>
    ${sourceLabel(e, id)}
  </div>
</div>`);
        break;
      }
      case "circle": {
        const { d, len } = handCircle(e.cx, e.cy, e.rx, e.ry, e.cx % 7);
        html.push(vecSvg(`<path id="${id}-p" d="${d}" fill="none" stroke="${col(e.color ?? "brick")}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${n(len)}" stroke-dashoffset="${n(len)}"/>`, id));
        js.push(`tl.set("#${id}",{opacity:1},${L(e.at)});`);
        tw(`#${id}-p`, { attr: { "stroke-dashoffset": n(len) } }, { attr: { "stroke-dashoffset": 0 }, duration: e.dur ?? 0.6 }, L(e.at), "ease:IO");
        outTw(`#${id}`, e.out);
        break;
      }
      case "arrow":
      case "line": {
        const len = polyLen(e.points), d = polyD(e.points), c = col(e.color);
        let body;
        if (e.dash) {
          body = `<mask id="${id}-mk" maskUnits="userSpaceOnUse"><path id="${id}-p" d="${d}" fill="none" stroke="#fff" stroke-width="14" stroke-dasharray="${n(len)}" stroke-dashoffset="${n(len)}"/></mask><path d="${d}" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="16 14" mask="url(#${id}-mk)"/>`;
        } else {
          body = `<path id="${id}-p" d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${n(len)}" stroke-dashoffset="${n(len)}"/>`;
        }
        if (e.type === "arrow") {
          body += `<path id="${id}-h" d="${arrowHead(e.points, 30)}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`;
          tw(`#${id}-h`, { opacity: 0 }, { opacity: 1, duration: 0.25 }, L(e.at + (e.dur ?? 0.5) - 0.1), "ease:SN");
        }
        html.push(vecSvg(body, id));
        js.push(`tl.set("#${id}",{opacity:1},${L(e.at)});`);
        tw(`#${id}-p`, { attr: { "stroke-dashoffset": n(len) } }, { attr: { "stroke-dashoffset": 0 }, duration: e.dur ?? 0.5 }, L(e.at), "ease:IO");
        outTw(`#${id}`, e.out);
        break;
      }
      case "kicker": {
        html.push(`<div id="${id}" class="abs kick" style="left:${e.x}px;top:${e.y}px"><div id="${id}-bar" class="kbar" style="width:0"></div><div id="${id}-t" class="ktxt" style="clip-path:inset(0 100% 0 0)">${esc(e.text)}</div></div>`);
        tw(`#${id}-bar`, { width: 0 }, { width: 44, duration: 0.55 }, L(e.at), "ease:SN");
        tw(`#${id}-t`, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55 }, L(e.at), "ease:SN");
        outTw(`#${id}`, e.out);
        break;
      }
      case "headline": {
        const lines = e.lines.map((line, li) => `<div>${line.map((seg, si) => {
          const sidd = `${id}-l${li}s${si}`;
          const at = L(seg.at ?? e.at);
          tw(`#${sidd}`, { opacity: 0 }, { opacity: 1, duration: 0.22 }, at, 'ease:"none"');
          tw(`#${sidd}-i`, { y: n(e.size * 0.35) }, { y: 0, duration: 0.45 }, at, "ease:SN");
          if (seg.hl != null) tw(`#${sidd}`, { backgroundSize: "0% 58%" }, { backgroundSize: "100% 58%", duration: 0.4 }, L(seg.hl), "ease:SN");
          if (seg.strike != null) tw(`#${sidd}-x`, { width: "0%" }, { width: "calc(100% + 16px)", duration: 0.35 }, L(seg.strike), "ease:SN");
          return `<span id="${sidd}" class="seg${seg.hl != null ? " hl" : ""}" style="color:${col(seg.color)};opacity:0"><span id="${sidd}-i" class="segi">${esc(seg.t)}</span>${seg.strike != null ? `<span id="${sidd}-x" class="strike" style="transform:rotate(-2deg)"></span>` : ""}</span>`;
        }).join("")}</div>`).join("");
        html.push(`<div id="${id}" class="abs head" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;font-size:${e.size}px;text-align:${e.align ?? "left"}">${lines}</div>`);
        if (e.out != null) js.push(`tl.fromTo("#${id}",{opacity:1,y:0},{opacity:0,y:-30,duration:0.25,ease:"none",immediateRender:false},${L(e.out)});`);
        break;
      }
      case "year": {
        html.push(`<div id="${id}" class="abs year" style="left:${e.x}px;top:${e.y}px;font-size:${e.size}px;opacity:${e.instant ? 1 : 0}"><span id="${id}-s" class="hl" style="padding:0 .06em">${esc(e.text)}</span></div>`);
        if (e.instant) tw(`#${id}`, { xPercent: -50, yPercent: -50, scale: 1.1 }, { xPercent: -50, yPercent: -50, scale: 1, duration: 0.6 }, L(e.at), "ease:SN");
        else {
          tw(`#${id}`, { xPercent: -50, yPercent: -50, scale: 1.25 }, { xPercent: -50, yPercent: -50, scale: 1, duration: 0.55 }, L(e.at), "ease:SN");
          tw(`#${id}`, { opacity: 0 }, { opacity: 1, duration: 0.2 }, L(e.at), 'ease:"none"');
        }
        if (e.hl != null) tw(`#${id}-s`, { backgroundSize: "0% 58%" }, { backgroundSize: "100% 58%", duration: 0.45 }, L(e.hl), "ease:SN");
        outTw(`#${id}`, e.out, 0.25);
        break;
      }
      case "text": {
        html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;font-size:${e.size}px;color:${col(e.color)};text-align:${e.align ?? "left"};${TEXT_FONT[e.font ?? "sans"]};opacity:0">${esc(e.text)}</div>`);
        tw(`#${id}`, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.55 }, L(e.at), "ease:SN");
        outTw(`#${id}`, e.out, 0.25);
        break;
      }
      case "typewriter": {
        const chars = [...e.text];
        html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;font:italic 700 ${e.size}px/1.12 'Playfair Display',serif;color:${C.ink}">${chars.map((ch, c) => `<span id="${id}-c${c}" style="opacity:0">${esc(ch)}</span>`).join("")}<span id="${id}-caret" style="color:${C.brick};font-style:normal;font-weight:400;opacity:0">|</span></div>`);
        chars.forEach((_, c) => js.push(`tl.set("#${id}-c${c}",{opacity:1},${n(L(e.at) + (e.dur * (c + 1)) / chars.length - 0.001)});`));
        js.push(`tl.set("#${id}-caret",{opacity:1},${L(e.at)});`);
        for (let tt = e.at + e.dur; tt < s.end; tt += 0.2) js.push(`tl.set("#${id}-caret",{opacity:${Math.floor(tt * 2.5) % 2 === 0 ? 1 : 0}},${L(tt)});`);
        break;
      }
      case "stamp": {
        const c = col(e.color);
        html.push(`<div id="${id}" class="abs stamp" style="left:${e.x}px;top:${e.y}px;font-size:${e.size}px;color:${c};border:6px solid ${c};outline:2px solid ${c};opacity:0">${esc(e.text)}</div>`);
        const base = { xPercent: -50, yPercent: -50, rotation: e.rot };
        tw(`#${id}`, { ...base, scale: 2.2, opacity: 0 }, { ...base, scale: 0.95, opacity: 0.92, duration: 0.22 }, L(e.at), 'ease:"power2.in"');
        tw(`#${id}`, { ...base, scale: 0.95 }, { ...base, scale: 1, duration: 0.4, immediateRender: false }, L(e.at + 0.22), 'ease:"elastic.out(1,0.4)"');
        outTw(`#${id}`, e.out);
        break;
      }
      case "node": {
        const pop = (sel, extra = {}) => {
          tw(sel, { ...extra, scale: 0.2 }, { ...extra, scale: 1.12, duration: 0.24 }, L(e.at), 'ease:"power2.out"');
          tw(sel, { ...extra, scale: 1.12 }, { ...extra, scale: 1, duration: 0.16, immediateRender: false }, L(e.at + 0.24), 'ease:"power2.inOut"');
        };
        if (e.primary || e.chip) {
          const st = e.primary
            ? `background:${C.ink};color:${C.ivory};box-shadow:8px 8px 0 ${C.yellow};font:900 56px Inter,sans-serif;letter-spacing:.03em;padding:10px 22px`
            : e.minor
              ? `background:${C.ivory};color:${C.ink};box-shadow:0 10px 22px rgba(0,0,0,.2);font:italic 700 38px 'Playfair Display',serif;padding:6px 16px`
              : `background:${C.ivory};color:${C.ink};box-shadow:0 10px 22px rgba(0,0,0,.2);font:900 42px Inter,sans-serif;letter-spacing:.03em;padding:10px 22px`;
          html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;border:4px solid ${C.ink};white-space:nowrap;${st};opacity:0">${esc(e.text)}</div>`);
          js.push(`tl.set("#${id}",{opacity:1},${L(e.at)});`);
          pop(`#${id}`, { xPercent: -50, yPercent: -50 });
        } else {
          html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;opacity:0">
  <div id="${id}-d" class="abs" style="left:-16px;top:-16px;width:32px;height:32px;border-radius:50%;background:${C.brick};border:5px solid ${C.ivory};box-shadow:0 0 0 3px ${C.ink}"></div>
  <div id="${id}-t" class="abs" style="left:0;top:-40px;font:900 50px Inter,sans-serif;color:${C.ink};white-space:nowrap;background:${C.ivory};padding:2px 14px">${esc(e.text)}</div></div>`);
          js.push(`tl.set("#${id}",{opacity:1},${L(e.at)});`);
          pop(`#${id}-d`);
          pop(`#${id}-t`, { xPercent: -50, yPercent: -100 });
        }
        outTw(`#${id}`, e.out);
        break;
      }
      case "tag": {
        html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;font:italic 700 42px 'Playfair Display',serif;color:${C.ink};background:${C.yellow};padding:4px 18px;white-space:nowrap;box-shadow:0 8px 18px rgba(0,0,0,.2);opacity:0">${esc(e.text)}</div>`);
        tw(`#${id}`, { xPercent: -50, rotation: -3, scale: 0.7, opacity: 0 }, { xPercent: -50, rotation: -3, scale: 1, opacity: 1, duration: 0.45 }, L(e.at), "ease:SN");
        outTw(`#${id}`, e.out);
        break;
      }
      case "lowerthird": {
        html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;max-width:${e.w}px;background:${C.ivory};border-left:12px solid ${C.brick};padding:14px 24px 16px 22px;box-shadow:0 14px 30px rgba(0,0,0,.25);clip-path:inset(-20px 100% -20px 0px)">
  <div id="${id}-t" style="font:900 46px/1.08 Inter,sans-serif;color:${C.ink}"><span id="${id}-h" class="hl">${esc(e.title)}</span></div>
  <div id="${id}-s" style="font:400 28px/1.3 'Space Mono',monospace;color:${C.muted};margin-top:6px;opacity:0">${esc(e.sub)}</div></div>`);
        tw(`#${id}`, { clipPath: "inset(-20px 100% -20px 0px)" }, { clipPath: "inset(-20px 0% -20px 0px)", duration: 0.55 }, L(e.at), "ease:SN");
        tw(`#${id}-t`, { x: -30 }, { x: 0, duration: 0.5 }, L(e.at + 0.15), "ease:SN");
        tw(`#${id}-s`, { opacity: 0 }, { opacity: 1, duration: 0.5 }, L(e.at + 0.15), "ease:SN");
        if (e.hlTitle != null) tw(`#${id}-h`, { backgroundSize: "0% 58%" }, { backgroundSize: "100% 58%", duration: 0.45 }, L(e.hlTitle), "ease:SN");
        outTw(`#${id}`, e.out, 0.25);
        break;
      }
      case "compass": {
        html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;opacity:0"><svg width="90" height="120" viewBox="-45 -60 90 120"><path d="M0 -40 L14 10 L0 2 L-14 10 Z" fill="${C.ink}"/><circle r="30" fill="none" stroke="${C.ink}" stroke-width="3"/><text x="0" y="-46" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="28" fill="${C.ink}">U</text></svg></div>`);
        tw(`#${id}`, { xPercent: -50, yPercent: -50, rotation: -90, opacity: 0 }, { xPercent: -50, yPercent: -50, rotation: 0, opacity: 1, duration: 0.6 }, L(e.at), "ease:SN");
        break;
      }
      case "source": {
        // Keterangan sumber di luar gambar (atas/bawah bingkai)
        const [name, bg, fg, extra] = KIND[e.kind] ?? KIND.arsip;
        const right = e.y > SAFE.lowFrom ? SAFE.rightLow : SAFE.right;
        const pos = e.align === "right" ? `right:${W - e.x}px;max-width:${e.x - SAFE.left}px` : `left:${e.x}px;max-width:${right - e.x}px`;
        html.push(`<div id="${id}" class="abs src" style="top:${e.y}px;${pos};opacity:0"><span style="background:${bg};color:${fg};${extra}padding:6px 12px">${name}</span><span style="background:${C.ivory};color:${C.ink};padding:6px 12px;border:2px solid ${C.ink};border-left:0">${esc(e.text)}</span></div>`);
        tw(`#${id}`, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.5 }, L(e.at), "ease:SN");
        outTw(`#${id}`, e.out);
        html[html.length - 1] = parWrap(e, id, html[html.length - 1]);
        break;
      }
      case "portrait": {
        const TONE = { yellow: [C.yellow, C.ink], brick: [C.brick, C.ivory], mustard: [C.mustard, C.ink], ink: [C.ink, C.ivory] };
        const [bg, fg] = TONE[e.tone] ?? TONE.yellow;
        const dots = fg === C.ink ? "rgba(26,26,26,.16)" : "rgba(251,250,246,.16)";
        const fs = e.size ?? 150;
        const inner = e.photo
          ? `<img class="ph" src="${fx(e.photo, "bw")}" alt="">`
          : `<div class="fill" style="width:100%;height:100%;background-image:radial-gradient(${dots} 2.5px,transparent 3px);background-size:16px 16px"></div><div class="abs" style="inset:0;display:flex;align-items:center;justify-content:center;font:900 ${fs}px 'Playfair Display',serif;color:${fg};letter-spacing:-.02em;padding-bottom:${e.name ? fs * 0.35 : 0}px">${esc(e.initials)}</div>`;
        const nm = e.name ? `<div class="abs" style="left:0;right:0;bottom:0;background:${C.ivory};color:${C.ink};font:700 28px 'Space Mono',monospace;text-align:center;padding:4px 0">${esc(e.name)}</div>` : "";
        sheetIn(e, id);
        html.push(parWrap(e, id, `<div id="${id}" class="abs frame" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;opacity:0"><div class="inner" style="background:${bg}">${inner}${nm}</div></div>`));
        break;
      }
      case "stat": {
        const io = new Function(`${EASE_JS};return IO;`)();
        const fmt = (v) => (e.prefix ?? "") + Math.round(v).toLocaleString("id-ID");
        const ls = Math.max(34, e.size * 0.28);
        html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;opacity:${e.instant ? 1 : 0}"><div style="font:900 ${e.size}px/.95 Inter,sans-serif;letter-spacing:-.045em;color:${col(e.color)};white-space:nowrap"><span id="${id}-n" class="hl" style="padding:0 .04em">${fmt(e.instant ? e.value : 0)}</span></div><div style="font:italic 600 ${ls}px/1.2 'Playfair Display',serif;color:${C.ink};margin-top:4px">${esc(e.label)}</div></div>`);
        if (!e.instant) {
          tw(`#${id}`, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45 }, L(e.at), "ease:SN");
          const cd = e.countDur ?? 0.8, steps = Math.max(2, Math.round(cd * 30));
          for (let j = 0; j <= steps; j++) js.push(`tl.set("#${id}-n",{textContent:${JSON.stringify(fmt(e.value * io(j / steps)))}},${n(L(e.at) + (cd * j) / steps)});`);
        }
        if (e.hl != null) tw(`#${id}-n`, { backgroundSize: "0% 58%" }, { backgroundSize: "100% 58%", duration: 0.45 }, L(e.hl), "ease:SN");
        outTw(`#${id}`, e.out);
        break;
      }
      case "bars": {
        const TONE = { yellow: [C.yellow, C.ink], brick: [C.brick, C.ivory], mustard: [C.mustard, C.ink], ink: [C.ink, C.ivory] };
        const rows = e.items.map((it, q) => {
          const rid = `${id}-r${q}`;
          const [bg, fg] = TONE[it.color] ?? TONE.ink;
          const bw = (e.w - 10) * (it.value / e.max);
          js.push(`tl.set("#${rid}",{opacity:1},${L(it.at)});`);
          tw(`#${rid}-l`, { opacity: 0 }, { opacity: 1, duration: 0.3 }, L(it.at), 'ease:"none"');
          tw(`#${rid}-b`, { width: 0 }, { width: n(bw), duration: 0.9 }, L(it.at), "ease:SN");
          tw(`#${rid}-v`, { opacity: 0 }, { opacity: 1, duration: 0.3 }, L(it.at + 0.55), 'ease:"none"');
          return `<div id="${rid}" class="abs" style="top:${q * 130}px;left:0;width:${e.w}px;opacity:0"><div id="${rid}-l" style="font:800 40px/1.1 Inter,sans-serif;color:${C.ink}">${esc(it.label)}</div><div id="${rid}-b" style="margin-top:8px;height:60px;width:0;background:${bg};border:3px solid ${C.ink};display:flex;align-items:center;justify-content:flex-end;box-shadow:6px 6px 0 rgba(26,26,26,.15);overflow:hidden"><span id="${rid}-v" style="font:900 40px Inter,sans-serif;color:${fg};padding:0 16px;opacity:0">${it.value}</span></div></div>`;
        });
        html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;width:${e.w}px">${rows.join("")}</div>`);
        break;
      }
      case "waffle": {
        const N = e.cols * e.rows, cells = [];
        for (let q = 0; q < N; q++) {
          const cid2 = `${id}-c${q}`;
          cells.push(`<div id="${cid2}" class="abs" style="left:${(q % e.cols) * (e.cell + e.gap)}px;top:${Math.floor(q / e.cols) * (e.cell + e.gap)}px;width:${e.cell}px;height:${e.cell}px;border-radius:50%;border:4px solid ${C.ink};opacity:0"></div>`);
          tw(`#${cid2}`, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35 }, L(e.at + (q / N) * 0.8), "ease:SN");
          if (q < e.fill) {
            const ft = e.fillAt + (q / e.fill) * e.fillDur;
            js.push(`tl.set("#${cid2}",{backgroundColor:"${C.brick}",borderColor:"${C.brick}"},${L(ft)});`);
            js.push(`tl.fromTo("#${cid2}",{scale:1},{scale:1.25,duration:0.12,ease:"power2.out",immediateRender:false},${L(ft)});`);
            js.push(`tl.fromTo("#${cid2}",{scale:1.25},{scale:1,duration:0.13,ease:"power2.in",immediateRender:false},${n(L(ft) + 0.12)});`);
          }
        }
        html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px">${cells.join("")}</div>`);
        outTw(`#${id}`, e.out);
        break;
      }
      case "rule": {
        html.push(`<div id="${id}" class="abs" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:4px;background:${C.brick}"></div>`);
        tw(`#${id}`, { scaleX: 0 }, { scaleX: 1, duration: 0.7 }, L(e.at), "ease:SN");
        break;
      }
    }
  });
  return { html: html.join("\n"), js: js.join("\n") };
}

/* ---------- tulis komposisi per scene ---------- */
const scenes = B.scenes;
const visEnd = (i) => (i + 1 < scenes.length ? Math.max(scenes[i].end, scenes[i + 1].start + TD) : scenes[i].end);
const hosts = [];

scenes.forEach((s, i) => {
  const sid = s.id.split("-")[0];
  const cid = s.id;
  const dur = n(visEnd(i) - s.start);
  const { html, js } = sceneParts(s, i);
  const ghostSrc = s.elements.find((e) => (e.type === "photo" || e.type === "map") && !e.plain)?.src;
  const life = s.end - s.start;
  const next = scenes[i + 1];
  const tr = [];
  if (s.transition === "up") tr.push(`tl.fromTo("#${sid}-sheet",{y:${H},rotation:3},{y:0,rotation:0,duration:${TD},ease:SN},0);`);
  if (s.transition === "left") tr.push(`tl.fromTo("#${sid}-sheet",{x:${W},rotation:-3},{x:0,rotation:0,duration:${TD},ease:SN},0);`);
  if (s.transition === "right") tr.push(`tl.fromTo("#${sid}-sheet",{x:${-W},rotation:3},{x:0,rotation:0,duration:${TD},ease:SN},0);`);
  if (s.transition === "tear") tr.push(`tl.fromTo("#${sid}-sheet",{clipPath:${JSON.stringify(tearPolygon(0))}},{clipPath:${JSON.stringify(tearPolygon(1))},duration:0.7,ease:SN},0);`);
  tr.push(`tl.fromTo("#${sid}-cam",{scale:1},{scale:1.035,duration:${n(life)},ease:"none"},0);`);
  if (next && next.transition !== "cut") {
    tr.push(`tl.fromTo("#${sid}-out",{scale:1},{scale:0.94,duration:${TD},ease:"none",immediateRender:false},${n(next.start - s.start)});`);
    tr.push(`tl.fromTo("#${sid}-dim",{opacity:0},{opacity:0.3,duration:${TD},ease:"none",immediateRender:false},${n(next.start - s.start)});`);
  }
  const file = `<template>
<style>
${BASE_CSS}
#root{position:absolute;inset:0;overflow:hidden}
#${sid}-wrap{${s.transition === "tear" ? "filter:drop-shadow(0 -10px 18px rgba(0,0,0,.35));" : ""}}
#${sid}-sheet{overflow:hidden;box-shadow:0 0 70px rgba(0,0,0,.35)}
#${sid}-cam,#${sid}-out{transform-origin:50% 45%}
</style>
<div id="root" data-composition-id="${cid}" data-width="${W}" data-height="${H}" data-layout-allow-overlap data-layout-allow-overflow>
  <div id="${sid}-wrap" class="fill">
  <div id="${sid}-sheet" class="fill paper">
    <img class="tex abs" style="left:0;top:0" src="${fx("img/paper-texture.jpg", "paper")}" alt="">
    <div class="fill dots"></div>
    ${ghostSrc ? `<img class="ghost abs" style="left:0;top:0" src="${fx(ghostSrc, "ghost")}" alt="">` : B.meta.ghostText ? `<div class="abs" style="left:-40px;top:1180px;font:900 620px/1 Inter,sans-serif;letter-spacing:-.06em;color:transparent;-webkit-text-stroke:3px rgba(26,26,26,.12);white-space:nowrap" data-layout-ignore>${esc(B.meta.ghostText)}</div>` : ""}
    <div id="${sid}-out" class="fill"><div id="${sid}-cam" class="fill">
${html}
    </div></div>
    <div id="${sid}-dim" class="fill" style="background:${C.ink};opacity:0"></div>
  </div>
  </div>
</div>
<script>
(()=>{
${EASE_JS}
const tl = gsap.timeline({ paused: true });
${tr.join("\n")}
${js}
window.__timelines["${cid}"] = tl;
})();
</script>
</template>
`;
  fs.writeFileSync(path.join(OUT, "compositions", `${cid}.html`), file);
  hosts.push(`      <div id="${cid}" data-composition-id="${cid}" data-composition-src="compositions/${cid}.html" data-start="${n(s.start)}" data-duration="${dur}" data-track-index="${1 + (i % 2)}" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="z-index:${i + 1}"></div>`);
});

/* ---------- subtitle ---------- */
{
  const caps = B.captions;
  const items = [], js = [];
  caps.forEach((c, i) => {
    const nxt = caps[i + 1];
    const until = nxt && nxt.s - c.e < 0.7 ? nxt.s : c.e + 0.25;
    items.push(`<div id="cap${i}" class="cap" style="opacity:0">${esc(c.t)}</div>`);
    js.push(`tl.fromTo("#cap${i}",{opacity:0,y:14},{opacity:1,y:0,duration:0.25,ease:SN},${n(c.s - 0.05)});`);
    js.push(`tl.set("#cap${i}",{opacity:0},${n(until)});`);
  });
  fs.writeFileSync(path.join(OUT, "compositions/captions.html"), `<template>
<style>
${FONT_FACES}
#root{position:absolute;inset:0}
.capbox{position:absolute;left:${SAFE.left}px;width:660px;bottom:${H - 1240}px;height:200px}
.cap{position:absolute;left:0;right:0;bottom:0;margin:0 auto;width:fit-content;max-width:660px;background:rgba(251,250,246,.92);box-shadow:0 6px 18px rgba(0,0,0,.18);border-bottom:5px solid ${C.ink};padding:12px 24px 14px;font:italic 600 42px/1.22 "Playfair Display",serif;color:${C.ink};text-align:center;text-wrap:balance}
</style>
<div id="root" data-composition-id="captions" data-width="${W}" data-height="${H}" data-layout-allow-caption-zone>
  <div class="capbox">
${items.join("\n")}
  </div>
</div>
<script>
(()=>{
${EASE_JS}
const tl = gsap.timeline({ paused: true });
${js.join("\n")}
window.__timelines["captions"] = tl;
})();
</script>
</template>
`);
}

/* ---------- overlay: watermark, vinyet, grain ---------- */
fs.writeFileSync(path.join(OUT, "compositions/overlay.html"), `<template>
<style>
${FONT_FACES}
#root{position:absolute;inset:0;pointer-events:none}
#wm{position:absolute;top:296px;left:0;right:0;text-align:center;font:700 28px "Space Mono",monospace;letter-spacing:.06em;color:${C.ink};opacity:.55}
#vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(60,45,20,.28) 100%)}
#grain{position:absolute;inset:0;mix-blend-mode:multiply;opacity:.16}
</style>
<div id="root" data-composition-id="overlay" data-width="${W}" data-height="${H}" data-layout-ignore>
  <div id="wm">${esc(B.meta.handle)}</div>
  <div id="vig"></div>
  <svg id="grain" width="${W}" height="${H}"><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="${W}" height="${H}" filter="url(#gr)"/></svg>
</div>
<script>
(()=>{
const tl = gsap.timeline({ paused: true });
tl.fromTo("#wm",{opacity:0.55},{opacity:0.55,duration:${DUR}},0);
window.__timelines["overlay"] = tl;
})();
</script>
</template>
`);

/* ---------- root ---------- */
const voDur = n(+execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(ROOT, "assets", B.meta.vo)]).toString().trim());
fs.writeFileSync(path.join(OUT, "index.html"), `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <title>${esc(B.meta.title)}</title>
    <!-- Dibuat oleh scripts/build-hyperframes.mjs dari data/storyboard.json — edit storyboard, lalu build ulang -->
    <script src="assets/js/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${C.paper}; }
      #root { position: relative; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="${W}" data-height="${H}">
${hosts.join("\n")}
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${DUR}" data-track-index="3" data-track-kind="captions" data-width="${W}" data-height="${H}" style="z-index:50"></div>
      <div id="overlay" data-composition-id="overlay" data-composition-src="compositions/overlay.html" data-start="0" data-duration="${DUR}" data-track-index="4" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="z-index:60"></div>
      <audio id="vo" class="clip" src="assets/${B.meta.vo}" data-start="0" data-duration="${voDur}" data-track-index="5" data-volume="1"></audio>
      <audio id="bed" class="clip" src="assets/${B.meta.bed}" data-start="0" data-duration="${DUR}" data-track-index="6" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
console.log(`HyperFrames: ${scenes.length} scene + captions + overlay → ${path.relative(ROOT, OUT)}/`);
