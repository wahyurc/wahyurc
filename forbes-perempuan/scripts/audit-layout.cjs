// Audit tata letak: mengukur kotak setiap elemen (dengan font asli) lalu melaporkan
// teks yang tertutup gambar, teks yang saling bertumpuk, teks keluar safe-zone,
// dan teks yang menabrak subtitle. Pakai: node scripts/audit-layout.cjs
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const B = JSON.parse(fs.readFileSync(path.join(ROOT, "data/storyboard.json"), "utf8"));
const SAFE = B.meta.safe;
const TD = 0.5;
const font = (f) => `url("file://${path.join(ROOT, "assets/fonts", f)}")`;

const css = `
@font-face{font-family:Inter;font-weight:900;src:${font("inter-latin-900-normal.woff2")}}
@font-face{font-family:Inter;font-weight:800;src:${font("inter-latin-800-normal.woff2")}}
@font-face{font-family:Inter;font-weight:700;src:${font("inter-latin-700-normal.woff2")}}
@font-face{font-family:"Playfair Display";font-style:italic;font-weight:600;src:${font("playfair-display-latin-600-italic.woff2")}}
@font-face{font-family:"Playfair Display";font-style:italic;font-weight:700;src:${font("playfair-display-latin-700-italic.woff2")}}
@font-face{font-family:"Playfair Display";font-weight:900;src:${font("playfair-display-latin-900-normal.woff2")}}
@font-face{font-family:"Space Mono";font-weight:400;src:${font("space-mono-latin-400-normal.woff2")}}
@font-face{font-family:"Space Mono";font-weight:700;src:${font("space-mono-latin-700-normal.woff2")}}
*{margin:0;padding:0;box-sizing:border-box}
.a{position:absolute}`;

const TEXT_FONT = {
  serif: `font-family:'Playfair Display';font-style:italic;font-weight:600;line-height:1.28`,
  serifBold: `font-family:'Playfair Display';font-weight:900;line-height:1.1`,
  mono: `font-family:'Space Mono';font-weight:400;line-height:1.45`,
  monoBold: `font-family:'Space Mono';font-weight:700;line-height:1.3`,
  sans: `font-family:Inter;font-weight:700;line-height:1.15`,
  sansBlack: `font-family:Inter;font-weight:900;line-height:1.05;letter-spacing:-.02em`,
};

function elHtml(e, id) {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  switch (e.type) {
    case "headline":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;font:900 ${e.size}px/1.06 Inter;letter-spacing:-.025em;text-align:${e.align ?? "left"}">${e.lines
        .map((l) => `<div>${l.map((s) => `<span style="white-space:pre"><span style="display:inline-block">${esc(s.t)}</span></span>`).join("")}</div>`)
        .join("")}</div>`;
    case "text":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;font-size:${e.size}px;${TEXT_FONT[e.font ?? "sans"]};text-align:${e.align ?? "left"}">${esc(e.text)}</div>`;
    case "typewriter":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;font:italic 700 ${e.size}px/1.12 'Playfair Display'">${esc(e.text)}|</div>`;
    case "year":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;transform:translate(-50%,-50%);font:900 ${e.size}px/1 Inter;letter-spacing:-.045em;white-space:nowrap"><span style="padding:0 .06em">${esc(e.text)}</span></div>`;
    case "kicker":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;display:flex;gap:14px;align-items:center"><div style="width:44px;height:8px"></div><div style="font:700 30px 'Space Mono';letter-spacing:.12em;white-space:nowrap">${esc(e.text)}</div></div>`;
    case "lowerthird":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;max-width:${e.w}px;border-left:12px solid;padding:14px 24px 16px 22px"><div style="font:900 46px/1.08 Inter">${esc(e.title)}</div><div style="font:400 28px/1.3 'Space Mono';margin-top:6px">${esc(e.sub)}</div></div>`;
    case "source": {
      const right = e.y > SAFE.lowFrom ? SAFE.rightLow : SAFE.right;
      const pos = e.align === "right" ? `right:${1080 - e.x}px;max-width:${e.x - SAFE.left}px` : `left:${e.x}px;max-width:${right - e.x}px`;
      return `<div id="${id}" class="a" style="top:${e.y}px;${pos};display:flex;font:700 26px/1.25 'Space Mono';letter-spacing:.02em;white-space:nowrap"><span style="padding:6px 12px">X</span><span style="padding:6px 12px;border:2px solid">${esc(e.text)}</span></div>`.replace(">X<", `>${{ arsip: "ARSIP", ilustrasi: "ILUSTRASI", modern: "FOTO MODERN", skema: "SKEMA", data: "DATA" }[e.kind]}<`);
    }
    case "stamp":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;transform:translate(-50%,-50%) rotate(${e.rot}deg);font:900 ${e.size}px/1 Inter;letter-spacing:.08em;padding:12px 22px 10px;border:6px solid;white-space:nowrap">${esc(e.text)}</div>`;
    case "tag":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;transform:translate(-50%,0);font:italic 700 42px 'Playfair Display';padding:4px 18px;white-space:nowrap">${esc(e.text)}</div>`;
    case "node":
      if (e.primary || e.chip)
        return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;transform:translate(-50%,-50%);border:4px solid;white-space:nowrap;padding:${e.minor ? "6px 16px" : "10px 22px"};font:${e.minor ? "italic 700 38px 'Playfair Display'" : `900 ${e.primary ? 56 : 42}px Inter`}">${esc(e.text)}</div>`;
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y - 40}px;transform:translate(-50%,-100%);font:900 50px Inter;padding:2px 14px;white-space:nowrap">${esc(e.text)}</div>`;
    case "stat":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px"><div style="font:900 ${e.size}px/0.95 Inter;letter-spacing:-.045em;white-space:nowrap">${e.prefix ?? ""}${Number(e.value).toLocaleString("id-ID")}</div><div style="font:italic 600 ${Math.max(34, e.size * 0.28)}px/1.2 'Playfair Display';margin-top:4px;white-space:nowrap">${esc(e.label)}</div></div>`;
    case "bars":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.items.length * 130 - 2}px"></div>`;
    case "waffle":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;width:${e.cols * (e.cell + e.gap) - e.gap}px;height:${e.rows * (e.cell + e.gap) - e.gap}px"></div>`;
    case "portrait":
    case "photo":
    case "map":
    case "card":
      return `<div id="${id}" class="a" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;transform:rotate(${e.rot ?? 0}deg)"></div>`;
    default:
      return "";
  }
}

const TEXTY = new Set(["headline", "text", "typewriter", "year", "kicker", "lowerthird", "source", "tag", "node", "stat", "bars"]);
const OPAQUE = new Set(["photo", "map", "card", "portrait", "waffle"]);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const issues = [];
  const scenes = B.scenes;
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const visEnd = i + 1 < scenes.length ? Math.max(s.end, scenes[i + 1].start + TD) : s.end;
    const BOXED = new Set(["lowerthird", "source", "stamp", "tag", "node", "kicker", "bars"]);
    const html = s.elements
      .map((e, k) => {
        let h = elHtml(e, `e${k}`);
        if (TEXTY.has(e.type)) h = h.replace(`id="e${k}"`, `id="e${k}" data-text="1"${BOXED.has(e.type) ? ' data-box="1"' : ""}${e.type === "year" ? ` data-glyph="${0.37 * e.size}"` : ""}`);
        return h;
      })
      .join("\n");
    await page.setContent(`<style>${css}</style><body style="width:1080px;height:1920px;position:relative">${html}</body>`);
    await page.evaluate(() => document.fonts.ready);
    const boxes = await page.evaluate((n) => {
      const out = [];
      for (let k = 0; k < n; k++) {
        const el = document.getElementById("e" + k);
        if (!el) { out.push(null); continue; }
        const r = el.getBoundingClientRect();
        // untuk teks: gabungan kotak baris aktual (tanpa ruang kosong lebar elemen)
        let tr = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
        if (el.dataset.text) {
          // kotak teks aktual: gabungan rect tiap node teks
          const rs = [];
          const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          while (w.nextNode()) { const g = document.createRange(); g.selectNodeContents(w.currentNode); rs.push(...[...g.getClientRects()].filter((q) => q.width > 0)); }
          if (rs.length && !el.dataset.box) tr = { left: Math.min(...rs.map((q) => q.left)), right: Math.max(...rs.map((q) => q.right)), top: Math.min(...rs.map((q) => q.top)), bottom: Math.max(...rs.map((q) => q.bottom)) };
          if (el.dataset.glyph) { const c = (tr.top + tr.bottom) / 2, hh = +el.dataset.glyph; tr.top = c - hh; tr.bottom = c + hh; }
        }
        out.push(tr);
      }
      return out;
    }, s.elements.length);

    const win = (e) => [e.at ?? s.start, e.out ?? visEnd];
    const both = (a, b) => { const [a0, a1] = win(a), [b0, b1] = win(b); return Math.max(a0, b0) < Math.min(a1, b1) - 0.05; };
    const inter = (p, q, pad = 0) => p.left < q.right - pad && q.left < p.right - pad && p.top < q.bottom - pad && q.top < p.bottom - pad;
    const name = (e) => `${e.type}${e.text ? `「${e.text}」` : e.lines ? `「${e.lines.map((l) => l.map((x) => x.t).join("")).join(" / ")}」` : e.title ? `「${e.title}」` : e.src ? `(${path.basename(e.src)})` : ""}`;

    s.elements.forEach((a, ia) => {
      const ba = boxes[ia];
      if (!ba || !TEXTY.has(a.type)) return;
      // safe zone
      const rightLim = ba.bottom > SAFE.lowFrom ? SAFE.rightLow : SAFE.right;
      if (ba.left < SAFE.left - 2 || ba.right > rightLim + 2 || ba.top < SAFE.top - 2 || ba.bottom > SAFE.bottom + 2)
        issues.push(`${s.id}: ${name(a)} keluar safe-zone [${ba.left | 0},${ba.top | 0}–${ba.right | 0},${ba.bottom | 0}]`);
      s.elements.forEach((b, ib) => {
        if (ib === ia) return;
        const bb = boxes[ib];
        if (!bb || !both(a, b)) return;
        // gambar/kartu yang digambar SETELAH teks dan menimpa teks
        if (OPAQUE.has(b.type) && ib > ia && inter(ba, bb, 4)) issues.push(`${s.id}: ${name(a)} TERTUTUP ${name(b)}`);
        // teks vs teks
        if (TEXTY.has(b.type) && ib > ia && inter(ba, bb, 4)) issues.push(`${s.id}: ${name(a)} bertumpuk dengan ${name(b)}`);
      });
    });
    // subtitle: kotak tertinggi = 2 baris → bagian atas ±1100
    s.elements.forEach((a, ia) => {
        const ba = boxes[ia];
        const [a0, a1] = win(a);
        const capOn = B.captions.some((c) => c.s < a1 && c.e + 0.3 > a0);
        if (capOn && ba && TEXTY.has(a.type) && ba.bottom > 1098 && ba.left < 780) issues.push(`${s.id}: ${name(a)} menabrak area subtitle (bawah ${ba.bottom | 0})`);
      });
  }
  await browser.close();
  console.log(issues.length ? issues.join("\n") : "Tidak ada tabrakan tata letak.");
  process.exitCode = issues.length ? 1 : 0;
})();
