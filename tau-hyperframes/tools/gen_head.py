"""Generator kepala, rambut, dan tangan Tau (SVG 3D-shaded).

Menulis ulang blok <g id="head"> serta kedua tangan di tau-karakter/index.html.
Jalankan: python3 tools/gen_head.py   (dari folder tau-hyperframes)
"""
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "tau-karakter" / "index.html"
BASE = ROOT / "tools" / "base_index.html"  # sumber; generator selalu menulis ulang dari sini
LIGHT = (-0.6, -0.8)  # arah ke sumber cahaya kunci (kiri-atas)


def f(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def pt(p):
    return f"{f(p[0])},{f(p[1])}"


def mirror_d(d):
    """Cerminkan path absolut (M/L/C/Q/Z) terhadap x=300."""
    out, toks = [], re.findall(r"[MLCQZ]|-?\d+\.?\d*", d)
    i = 0
    while i < len(toks):
        t = toks[i]
        if t in "MLCQZ":
            out.append(t)
            i += 1
            continue
        x, y = float(toks[i]), float(toks[i + 1])
        out.append(f"{f(600 - x)},{f(y)}")
        i += 2
    return " ".join(out).replace(" Z", " Z")


# ------------------------------------------------------------------ rambut
GRADS = []


def smooth_closed(pts):
    """Catmull-Rom tertutup -> path Bezier kubik yang halus."""
    n = len(pts)
    d = f"M{pt(pts[0])}"
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{pt(c1)} {pt(c2)} {pt(p2)}"
    return d + " Z"


def smooth_open(pts):
    d = f"M{pt(pts[0])}"
    n = len(pts)
    for i in range(n - 1):
        p0, p1, p2 = pts[max(i - 1, 0)], pts[i], pts[i + 1]
        p3 = pts[min(i + 2, n - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{pt(c1)} {pt(c2)} {pt(p2)}"
    return d


def lock(name, S, E, w, c, wv=0.0, hook=0.0, tone="front", hl=True):
    """Satu ikal rambut organik: garis tengah melengkung (c), bergelombang (wv),
    ujung mengait (hook); lebar menggembung lalu meruncing. Gradien sendiri per ikal."""
    sx, sy = S
    ex, ey = E
    dx, dy = ex - sx, ey - sy
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    nx, ny = -uy, ux
    N = 12

    def mid(t):
        off = c * math.sin(math.pi * t) + wv * math.sin(2 * math.pi * t) + hook * t ** 5
        return (sx + dx * t + nx * off, sy + dy * t + ny * off)

    def width(t):
        return w * (0.8 + 0.4 * math.sin(math.pi * min(t * 1.3, 1))) * (1 - t) ** 0.5 / 2

    ts = [i / N for i in range(N + 1)]
    mids = [mid(t) for t in ts]
    left, right = [], []
    for i, t in enumerate(ts[:-1]):
        a, b = mids[max(i - 1, 0)], mids[i + 1]
        tx, ty = b[0] - a[0], b[1] - a[1]
        tl = math.hypot(tx, ty) or 1
        px, py = -ty / tl, tx / tl
        hw = width(t)
        left.append((mids[i][0] + px * hw, mids[i][1] + py * hw))
        right.append((mids[i][0] - px * hw, mids[i][1] - py * hw))
    root_back = (sx - ux * w * 0.35, sy - uy * w * 0.35)
    outline = left + [mids[-1]] + right[::-1] + [root_back]
    d = smooth_closed(outline)

    lit = 1 if (nx * LIGHT[0] + ny * LIGHT[1]) > 0 else -1
    lnx, lny = nx * lit, ny * lit
    m4 = mids[4]
    hw4 = width(4 / N)
    gid = "g-" + name
    if tone == "front":
        stops = [(0, "#6A422C"), (0.3, "#46291A"), (0.66, "#25140C"), (1, "#120904")]
    elif tone == "mid":
        stops = [(0, "#53331F"), (0.42, "#341D12"), (1, "#120904")]
    else:
        stops = [(0, "#2E1A10"), (0.55, "#1E110A"), (1, "#0E0703")]
    GRADS.append(
        f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" '
        f'x1="{f(m4[0] + lnx * hw4)}" y1="{f(m4[1] + lny * hw4)}" '
        f'x2="{f(m4[0] - lnx * hw4)}" y2="{f(m4[1] - lny * hw4)}">'
        + "".join(f'<stop offset="{o}" stop-color="{col}" />' for o, col in stops)
        + "</linearGradient>"
    )
    s = f'<path id="{name}" d="{d}" fill="url(#{gid})" />'
    if hl and tone != "back":
        side = left if lit == 1 else right
        # kilap helai mengikuti lengkung di sisi terang
        hp = [((m[0] * 0.55 + q[0] * 0.45), (m[1] * 0.55 + q[1] * 0.45)) for m, q in zip(mids[1:9], side[1:9])]
        hd = smooth_open(hp)
        s += (f'<path d="{hd}" stroke="#A47456" stroke-width="{f(max(2.5, w * 0.14))}" opacity="0.5" '
              f'fill="none" stroke-linecap="round" filter="url(#f-b2)" />'
              f'<path d="{hd}" stroke="#C4936F" stroke-width="1.5" opacity="0.6" fill="none" stroke-linecap="round" />')
        hp2 = [((m[0] * 0.2 + q[0] * 0.8), (m[1] * 0.2 + q[1] * 0.8)) for m, q in zip(mids[2:8], side[2:8])]
        s += f'<path d="{smooth_open(hp2)}" stroke="#8A5C42" stroke-width="1.2" opacity="0.55" fill="none" stroke-linecap="round" />'
        # AO di sisi gelap (pemisah antar ikal)
        dark = right if lit == 1 else left
        ap = [((m[0] * 0.25 + q[0] * 0.75), (m[1] * 0.25 + q[1] * 0.75)) for m, q in zip(mids[1:11], dark[1:11])]
        s += (f'<path d="{smooth_open(ap)}" stroke="#0A0402" stroke-width="3.5" opacity="0.4" '
              f'fill="none" stroke-linecap="round" filter="url(#f-b2)" />')
    return s


# (nama, akar, ujung, lebar, lengkung, gelombang, kait)
BACK_LOCKS = [
    ("lk-b5", (300, 112), (214, 92), 84, -24, 4, -10),
    ("lk-b6", (300, 112), (388, 90), 84, 24, -4, 10),
    ("lk-b1", (234, 150), (174, 238), 50, 16, 4, -14),
    ("lk-b2", (228, 204), (184, 276), 36, 10, 3, -14),
    ("lk-b3", (366, 150), (426, 238), 50, -16, -4, 14),
    ("lk-b4", (372, 204), (416, 276), 36, -10, -3, 14),
]
# urutan belakang -> depan: belahan di sisi kanan layar, rambut menyapu ke kiri layar
FRONT_LOCKS = [
    ("lk-1", (238, 130), (176, 196), 52, 18, 5, -16, "mid"),
    ("lk-2", (364, 124), (424, 184), 52, -18, -5, 16, "mid"),
    ("lk-3", (334, 108), (396, 96), 54, -14, 3, -8, "front"),
    ("lk-4", (346, 106), (238, 72), 68, -26, 6, -20, "front"),
    ("lk-5", (354, 120), (206, 118), 62, -30, 6, -18, "front"),
    ("lk-6", (246, 160), (188, 234), 42, 12, 4, -14, "mid"),
    ("lk-7", (360, 154), (420, 228), 42, -12, -4, 14, "mid"),
    ("lk-8", (312, 126), (212, 168), 48, -20, 5, -16, "front"),
    ("lk-9", (342, 132), (232, 196), 54, -22, 6, -18, "front"),
    ("lk-10", (356, 140), (276, 204), 46, -18, 5, -16, "front"),
    ("lk-11", (370, 146), (328, 202), 38, -12, 4, -12, "front"),
    ("lk-12", (392, 150), (376, 198), 28, -8, 2, -10, "front"),
]

def hair_back():
    s = ['<g id="hair-back">']
    s += [lock(n, S, E, w, c, wv, hk, "back", hl=False) for n, S, E, w, c, wv, hk in BACK_LOCKS]
    s.append(
        '<path d="M196,232 C190,170 228,112 300,108 C372,112 410,170 404,232 '
        'C404,270 396,292 388,300 L212,300 C204,292 196,270 196,232 Z" fill="#1A0E08" />'
    )
    s.append("</g>")
    return "\n".join(s)


def hair_front():
    s = ['<g id="hair" filter="url(#f-soft-shadow)">']
    s.append(
        '<path id="hair-mass" d="M194,236 C186,150 236,92 302,90 C368,92 414,150 406,236 '
        'C396,206 378,186 352,178 C322,170 282,170 252,178 C224,188 204,206 194,236 Z" fill="url(#g-hair)" />'
    )
    s.append('<g id="hair-tufts">')
    s += [lock(n, S, E, w, c, wv, hk, tone) for n, S, E, w, c, wv, hk, tone in FRONT_LOCKS]
    # kilap spekular lebar di puncak gelombang
    s.append(
        '<path d="M236,104 C262,88 300,84 330,94" stroke="#B88566" stroke-width="9" opacity="0.32" '
        'fill="none" stroke-linecap="round" filter="url(#f-b4)" />'
        '<path d="M214,140 C238,122 270,116 300,120" stroke="#B88566" stroke-width="7" opacity="0.26" '
        'fill="none" stroke-linecap="round" filter="url(#f-b4)" />'
    )
    s.append("</g></g>")
    return "\n".join(s)


# ------------------------------------------------------------------ wajah
FACE = ("M300,108 C360,108 402,148 405,212 C407,250 402,280 390,304 C376,332 342,356 300,358 "
        "C258,356 224,332 210,304 C198,280 193,250 195,212 C198,148 240,108 300,108 Z")
EAR_L = "M204,226 C188,220 176,234 177,254 C178,274 190,288 206,284 Z"
EAR_IN_L = "M200,236 C190,236 186,248 188,260 C190,270 196,276 202,274"
EAR_HL_L = "M196,244 C192,250 193,262 198,268"

EYE_W = ("M230,258 C231,236 248,224 266,226 C280,228 288,242 287,258 "
         "C286,276 274,290 258,290 C242,290 230,278 230,258 Z")
LID = "M223,254 C223,220 256,208 291,232 L290,242 C276,228 250,228 231,252 Z"
LASH = "M226,256 C236,227 268,219 291,240 L289,244 C268,230 244,234 232,257 Z"
LASH_FLICK = "M228,249 C222,245 217,243 211,244 C216,248 221,252 227,255 Z"
CREASE = "M226,230 C242,210 272,206 290,220"
LOWER = "M239,284 C249,293 268,293 280,283"
BROW = ("M223,208 C231,192 259,185 285,193 C289,197 287,202 282,202 "
        "C262,197 242,201 229,212 C225,214 221,211 223,208 Z")


def eye(side):
    """side 'r' = mata kanan Tau (kiri layar)."""
    m = (lambda d: d) if side == "r" else mirror_d
    cx = 261 if side == "r" else 339
    clip = "c-eye-l" if side == "r" else "c-eye-r"
    hlx = -7 if side == "r" else -7  # pantulan cahaya tetap dari kiri-atas
    return f'''
<g class="eye" id="eye-{side}">
  <g class="eye-blink">
    <path d="{m(EYE_W)}" fill="url(#g-eye-white)" />
    <g clip-path="url(#{clip})">
      <g class="iris">
        <circle cx="{cx}" cy="259" r="20" fill="url(#g-iris)" />
        <ellipse cx="{cx}" cy="270" rx="12" ry="6" fill="#A0602F" opacity="0.45" filter="url(#f-b2)" />
        <circle cx="{cx}" cy="259" r="19.5" fill="none" stroke="#0E0805" stroke-width="2" opacity="0.7" />
        <circle class="pupil" cx="{cx}" cy="259" r="9" fill="#080403" />
        <circle cx="{cx + hlx}" cy="250" r="6" fill="#FFFFFF" />
        <circle cx="{cx + 7}" cy="267" r="2.4" fill="#FFFFFF" opacity="0.8" />
      </g>
      <path d="{m("M218,224 C240,232 280,232 300,224 L300,240 C280,248 240,248 218,240 Z")}" fill="#6E4A3E" opacity="0.3" filter="url(#f-b4)" />
    </g>
    <path d="{m(EYE_W)}" fill="none" stroke="#B9806A" stroke-width="1.2" opacity="0.5" />
    <path d="{m(LID)}" fill="url(#g-lid)" />
    <path d="{m(CREASE)}" stroke="#B8663F" stroke-width="2.2" opacity="0.45" fill="none" stroke-linecap="round" filter="url(#f-b2)" />
    <path d="{m(LASH)}" fill="#1A0F0A" />
    <path d="{m(LASH_FLICK)}" fill="#1A0F0A" />
    <path d="{m(LOWER)}" stroke="#B9694A" stroke-width="1.8" opacity="0.45" fill="none" stroke-linecap="round" />
  </g>
</g>'''


def head_block(mouth):
    hb, hf = hair_back(), hair_front()
    defs = """<defs>
  <linearGradient id="g-lid" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F6BE9C" /><stop offset="0.7" stop-color="#EDAA86" /><stop offset="1" stop-color="#DD946F" />
  </linearGradient>
  <radialGradient id="g-ear2" cx="0.35" cy="0.4" r="0.75">
    <stop offset="0" stop-color="#FAC7A8" /><stop offset="0.6" stop-color="#EBA582" /><stop offset="1" stop-color="#CC7D58" />
  </radialGradient>
  <radialGradient id="g-nose-tip" cx="0.38" cy="0.32" r="0.72">
    <stop offset="0" stop-color="#FFE0CC" /><stop offset="0.55" stop-color="#F6BC9A" /><stop offset="1" stop-color="#E29C77" />
  </radialGradient>
  <radialGradient id="g-ala" cx="0.4" cy="0.35" r="0.7">
    <stop offset="0" stop-color="#F4B693" /><stop offset="1" stop-color="#D98D68" />
  </radialGradient>
  <linearGradient id="g-brow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3A2116" /><stop offset="1" stop-color="#1E110A" />
  </linearGradient>
  """ + "\n  ".join(GRADS) + "\n</defs>"

    ear_r = f'''<g id="ear-r-g">
  <path d="{EAR_L}" fill="url(#g-ear2)" />
  <path d="{EAR_IN_L}" stroke="#B9694A" stroke-width="3.5" opacity="0.55" fill="none" stroke-linecap="round" filter="url(#f-b2)" />
  <path d="{EAR_HL_L}" stroke="#FFE2D0" stroke-width="2.5" opacity="0.55" fill="none" stroke-linecap="round" />
</g>'''
    ear_l = f'''<g id="ear-l-g">
  <path id="ear-l" d="{mirror_d(EAR_L)}" fill="url(#g-ear2)" />
  <path d="{mirror_d(EAR_IN_L)}" stroke="#A95E40" stroke-width="3.5" opacity="0.6" fill="none" stroke-linecap="round" filter="url(#f-b2)" />
  <path d="{mirror_d(EAR_HL_L)}" stroke="#FFE2D0" stroke-width="2" opacity="0.4" fill="none" stroke-linecap="round" />
</g>'''

    shading = '''<g id="face-shading" clip-path="url(#c-face)">
  <rect x="190" y="104" width="220" height="260" fill="url(#g-face-vert)" />
  <rect x="190" y="104" width="220" height="260" fill="url(#g-face-side)" />
  <ellipse cx="300" cy="190" rx="130" ry="34" fill="#A85D3E" opacity="0.26" filter="url(#f-b20)" />
  <ellipse cx="292" cy="184" rx="100" ry="18" fill="#8E4A2E" opacity="0.24" filter="url(#f-b10)" />
  <ellipse cx="200" cy="250" rx="18" ry="70" fill="#B8663F" opacity="0.2" filter="url(#f-b14)" />
  <ellipse cx="404" cy="250" rx="24" ry="80" fill="#A9592F" opacity="0.26" filter="url(#f-b14)" />
  <!-- volume pipi: terang di tulang pipi, gelap di bawahnya menuju rahang -->
  <ellipse cx="236" cy="306" rx="30" ry="22" fill="#B8663F" opacity="0.14" filter="url(#f-b14)" />
  <ellipse cx="368" cy="306" rx="30" ry="24" fill="#A9592F" opacity="0.2" filter="url(#f-b14)" />
  <ellipse cx="300" cy="364" rx="110" ry="30" fill="#B0603A" opacity="0.26" filter="url(#f-b20)" />
  <!-- dagu bulat: kilap kecil + bayangan bawah bibir -->
  <ellipse cx="298" cy="338" rx="20" ry="9" fill="#FFEADC" opacity="0.3" filter="url(#f-b6)" />
  <ellipse cx="300" cy="326" rx="22" ry="5" fill="#B9694A" opacity="0.14" filter="url(#f-b4)" />
  <!-- rongga mata & bayangan bawah mata -->
  <ellipse cx="258" cy="232" rx="38" ry="16" fill="#C67E5A" opacity="0.18" filter="url(#f-b8)" />
  <ellipse cx="342" cy="232" rx="38" ry="16" fill="#BC7450" opacity="0.2" filter="url(#f-b8)" />
  <ellipse cx="258" cy="292" rx="28" ry="7" fill="#C27250" opacity="0.18" filter="url(#f-b4)" />
  <ellipse cx="342" cy="292" rx="28" ry="7" fill="#B9694A" opacity="0.2" filter="url(#f-b4)" />
  <!-- tulang hidung & sisi hidung -->
  <path d="M297,246 C296,260 296,272 297,282" stroke="#FFE6D6" stroke-width="5" opacity="0.32" fill="none" stroke-linecap="round" filter="url(#f-b2)" />
  <path d="M310,248 C311,262 312,274 313,284" stroke="#C9784F" stroke-width="6" opacity="0.2" fill="none" stroke-linecap="round" filter="url(#f-b4)" />
  <!-- pantulan hangat hoodie di bawah dagu -->
  <ellipse cx="300" cy="356" rx="80" ry="14" fill="#F0786E" opacity="0.22" filter="url(#f-b8)" />
  <!-- kilap: dahi, tulang pipi -->
  <ellipse cx="280" cy="214" rx="48" ry="16" fill="#FFF1E6" opacity="0.28" filter="url(#f-b14)" />
  <ellipse cx="240" cy="276" rx="30" ry="18" fill="#FFEADC" opacity="0.36" filter="url(#f-b10)" />
  <ellipse cx="356" cy="278" rx="20" ry="13" fill="#FFEADC" opacity="0.16" filter="url(#f-b10)" />
</g>'''

    nose = '''<g id="nose">
  <ellipse cx="305" cy="302" rx="17" ry="6" fill="#A0563A" opacity="0.38" filter="url(#f-b4)" />
  <ellipse cx="288" cy="292" rx="7.5" ry="6.5" fill="url(#g-ala)" />
  <ellipse cx="312" cy="292" rx="7.5" ry="6.5" fill="url(#g-ala)" />
  <path d="M283,293 C284,298 289,300 293,298" stroke="#B9694A" stroke-width="1.6" opacity="0.6" fill="none" stroke-linecap="round" />
  <path d="M317,293 C316,298 311,300 307,298" stroke="#A95E40" stroke-width="1.6" opacity="0.65" fill="none" stroke-linecap="round" />
  <ellipse cx="300" cy="287" rx="12.5" ry="11" fill="url(#g-nose-tip)" />
  <ellipse cx="293.5" cy="297" rx="3.6" ry="2" fill="#7E3A26" opacity="0.7" transform="rotate(-18 293.5 297)" />
  <ellipse cx="306.5" cy="297" rx="3.6" ry="2" fill="#7E3A26" opacity="0.75" transform="rotate(18 306.5 297)" />
  <ellipse cx="306" cy="291" rx="6" ry="5" fill="#D98A64" opacity="0.35" filter="url(#f-b2)" />
  <ellipse cx="296" cy="282" rx="4.5" ry="3.2" fill="#FFFFFF" opacity="0.55" filter="url(#f-b2)" />
  <circle cx="295.5" cy="281.5" r="1.6" fill="#FFFFFF" opacity="0.8" />
</g>'''

    brows = f'''<g id="eyebrows">
  <path id="brow-r" d="{BROW}" fill="url(#g-brow)" />
  <path id="brow-l" d="{mirror_d(BROW)}" fill="url(#g-brow)" />
  <g fill="none" stroke-linecap="round" opacity="0.55">
    <path d="M232,203 C242,195 256,192 268,193" stroke="#5A3826" stroke-width="1.6" />
    <path d="{mirror_d("M232,203 C242,195 256,192 268,193")}" stroke="#4A2C1D" stroke-width="1.6" />
  </g>
</g>'''

    return f'''<!-- ===================== KEPALA ===================== -->
              <g id="head">
{defs}
{hb}
{ear_r}
{ear_l}
<path id="face" d="{FACE}" fill="url(#g-skin-face)" />
{shading}
<g id="cheeks">
  <ellipse id="cheek-r" cx="240" cy="298" rx="28" ry="16" fill="#F0846F" opacity="0.42" filter="url(#f-b6)" />
  <ellipse id="cheek-l" cx="360" cy="298" rx="28" ry="16" fill="#E97C68" opacity="0.42" filter="url(#f-b6)" />
</g>
<g id="eyes">{eye("r")}{eye("l")}
</g>
{brows}
{nose}
{mouth}
{hf}
              </g>
'''


# ------------------------------------------------------------------ tangan
def finger(cx, top, w, ln, curl):
    l0 = (cx - w / 2, top)
    r0 = (cx + w / 2, top)
    return (
        f"M{pt(l0)} Q{pt((cx - w / 2 + curl * 0.2, top + ln * 0.6))} {pt((cx - w / 2 + curl * 0.7, top + ln * 0.86))} "
        f"Q{pt((cx + curl, top + ln + w * 0.5))} {pt((cx + w / 2 + curl * 0.7, top + ln * 0.86))} "
        f"Q{pt((cx + w / 2 + curl * 0.2, top + ln * 0.6))} {pt(r0)} Z"
    )


PALM_WRIST = "M166,662 C176,666 200,666 210,662 L211,684 L165,684 Z"
PALM = "M161,668 C157,684 158,702 166,714 C178,724 200,724 210,714 C217,702 217,684 213,668 Z"
FINGERS = [(170.5, 698, 13.5, 18, 3), (181.5, 700, 14, 22, 4), (193, 700, 14, 23, 4), (204, 698, 13, 19, 3)]
THUMB = "M203,676 C215,679 223,692 220,707 C219,714 213,718 208,715 C202,706 199,692 199,683 Z"


HAND_DY = 12


def shift_d(d, dy=HAND_DY):
    out, toks = [], re.findall(r"[MLCQZ]|-?\d+\.?\d*", d)
    i = 0
    while i < len(toks):
        if toks[i] in "MLCQZ":
            out.append(toks[i]); i += 1; continue
        out.append(f"{toks[i]},{f(float(toks[i + 1]) + dy)}"); i += 2
    return " ".join(out)


def hand(side, hid):
    m = (lambda d: shift_d(d)) if side == "r" else (lambda d: mirror_d(shift_d(d)))
    s = [f'<g id="hand-{side}-g">']
    s.append(f'<path d="{mirror_d(PALM_WRIST) if side == "l" else PALM_WRIST}" fill="url(#g-wrist)" />')
    s.append(f'<path id="{hid}" d="{m(PALM)}" fill="url(#g-skin-hand)" />')
    for cx, top, w, ln, curl in FINGERS:
        s.append(f'<path d="{m(finger(cx, top, w, ln, curl))}" fill="url(#g-finger)" />')
    # celah antar jari (AO) & ruas jari
    for cx, top, w, ln, curl in FINGERS[1:]:
        x = cx - w / 2 - 0.5
        s.append(f'<path d="{m(f"M{f(x)},{top + 4} C{f(x + 0.5)},{top + 12} {f(x + curl * 0.5)},{top + ln * 0.7} {f(x + curl * 0.8)},{top + ln * 0.95}")}" '
                 f'stroke="#9A4E33" stroke-width="2" opacity="0.4" fill="none" stroke-linecap="round" filter="url(#f-b2)" />')
    for cx, top, w, ln, curl in FINGERS:
        s.append(f'<ellipse cx="{f(m_x(cx - 1.5, side))}" cy="{top + 3 + HAND_DY}" rx="{f(w * 0.3)}" ry="2.6" fill="#FFE0CC" opacity="0.4" filter="url(#f-b2)" />')
        s.append(f'<path d="{m(f"M{f(cx - w * 0.3 + curl * 0.5)},{f(top + ln * 0.55)} Q{f(cx + curl * 0.5)},{f(top + ln * 0.6)} {f(cx + w * 0.3 + curl * 0.5)},{f(top + ln * 0.55)}")}" '
                 f'stroke="#C47450" stroke-width="1.3" opacity="0.5" fill="none" stroke-linecap="round" />')
    s.append(f'<ellipse cx="{f(m_x(206, side))}" cy="{702 + HAND_DY}" rx="10" ry="18" fill="#9A4E33" opacity="0.28" filter="url(#f-b6)" />')
    s.append(f'<path d="{m("M166,700 C176,696 194,696 210,700")}" stroke="#FFE2CF" stroke-width="5" opacity="0.35" fill="none" stroke-linecap="round" filter="url(#f-b2)" />')
    s.append(f'<path d="{m(THUMB)}" fill="url(#g-thumb)" />')
    s.append(f'<path d="{m("M201,688 C204,698 207,706 210,712")}" stroke="#A95E40" stroke-width="2" opacity="0.45" fill="none" stroke-linecap="round" filter="url(#f-b2)" />')
    s.append(f'<ellipse cx="{f(m_x(214.5, side))}" cy="{708 + HAND_DY}" rx="3.6" ry="5" fill="#FBD3C0" opacity="0.85" />')
    s.append(f'<ellipse cx="{f(m_x(208, side))}" cy="{688 + HAND_DY}" rx="3" ry="7" fill="#FFE6D6" opacity="0.5" filter="url(#f-b2)" />')
    s.append(f'<ellipse cx="{f(m_x(176, side))}" cy="{686 + HAND_DY}" rx="8" ry="13" fill="#FFE2CF" opacity="0.45" filter="url(#f-b4)" />')
    s.append(f'<path d="{mirror_d("M160,664 L214,664 L214,674 L160,674 Z") if side == "l" else "M160,664 L214,664 L214,674 L160,674 Z"}" fill="#6E301C" opacity="0.4" filter="url(#f-b4)" />')
    s.append("</g>")
    return "\n                ".join(s)


def m_x(x, side):
    return x if side == "r" else 600 - x


HAND_DEFS = """<defs>
                  <radialGradient id="g-finger" cx="0.35" cy="0.3" r="0.85">
                    <stop offset="0" stop-color="#F9C4A3" /><stop offset="0.55" stop-color="#EDA985" /><stop offset="1" stop-color="#C47450" />
                  </radialGradient>
                  <linearGradient id="g-wrist" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stop-color="#E8A47F" /><stop offset="0.5" stop-color="#D9916B" /><stop offset="1" stop-color="#B66C49" />
                  </linearGradient>
                  <radialGradient id="g-thumb" cx="0.32" cy="0.3" r="0.8">
                    <stop offset="0" stop-color="#FFDCC4" /><stop offset="0.5" stop-color="#F4B896" /><stop offset="1" stop-color="#CF8460" />
                  </radialGradient>
                </defs>"""


RIMS = """      const RIMS = [
        // rim hangat dari kanan-belakang (kuat)
        ["#face", "#face-shading", "#FFF3E8", -9, 1, 0.8, 3],
        ["#hair-mass", "#hair-mass", "#C99472", -7, 1, 0.5, 2.5],
        ["#lk-2", "#lk-2", "#D19C78", -7, 3, 0.75, 2.5],
        ["#lk-3", "#lk-3", "#D19C78", -5, 5, 0.65, 2.5],
        ["#lk-7", "#lk-7", "#D19C78", -7, 1, 0.75, 2.5],
        ["#lk-4", "#lk-4", "#C99472", -2, 6, 0.5, 2.5],
        ["#lk-b3", "#lk-b3", "#B88060", -6, 1, 0.6, 2.5],
        ["#ear-l", "#ear-l", "#FFE9DA", -6, 0, 0.75, 2],
        ["#torso-shape", "#torso-shading", "#FF9DA1", -10, 0, 0.6, 4],
        ["#sleeve-l-shape", "#sleeve-l-shape", "#FFA3A6", -10, 4, 0.75, 3.5],
        ["#hand-l", "#hand-l", "#FFF0E4", -6, 0, 0.75, 2.5],
        ["#leg-l", "#leg-l", "#F2D7B5", -9, 0, 0.6, 3.5],
        // rim dingin dari kiri (lebih halus, memberi volume dua sisi)
        ["#face", "#face-shading", "#E6EEFF", 7, 0, 0.35, 3],
        ["#lk-1", "#lk-1", "#9C8C9A", 6, 2, 0.4, 2.5],
        ["#sleeve-r-shape", "#sleeve-r-shape", "#FFD0D8", 8, 3, 0.4, 3.5],
        ["#hand-r", "#hand-r", "#FFF2EA", 5, 0, 0.4, 2.5],
        ["#leg-r", "#leg-r", "#EEE8F4", 7, 0, 0.3, 3.5],
      ];"""


# ------------------------------------------------------------------ tulis
def main():
    s = BASE.read_text()
    a = s.index("<!-- ===================== KEPALA")
    mouth_a = s.index('<g id="mouth">')
    mouth_b = s.index("<!-- rambut depan")
    mouth = s[mouth_a:mouth_b].rstrip()
    end = s.index("            </g>\n          </g>\n        </svg>")
    GRADS.clear()
    block = head_block(mouth)
    s = s[:a] + block + s[end:]

    # klip wajah & mata mengikuti bentuk baru
    s = re.sub(r'<clipPath id="c-face">\s*<path d="[^"]+" />', f'<clipPath id="c-face">\n              <path d="{FACE}" />', s)
    s = re.sub(r'<clipPath id="c-eye-l">.*?</clipPath>', f'<clipPath id="c-eye-l"><path d="{EYE_W}" /></clipPath>', s)
    s = re.sub(r'<clipPath id="c-eye-r">.*?</clipPath>', f'<clipPath id="c-eye-r"><path d="{mirror_d(EYE_W)}" /></clipPath>', s)
    # gradien iris: amber hangat -> cokelat gelap
    s = re.sub(r'<radialGradient id="g-iris".*?</radialGradient>',
               '<radialGradient id="g-iris" cx="0.5" cy="0.6" r="0.6">'
               '<stop offset="0" stop-color="#7A4627" /><stop offset="0.3" stop-color="#4E2A18" />'
               '<stop offset="0.75" stop-color="#2A160D" /><stop offset="1" stop-color="#1A0F0A" /></radialGradient>', s, flags=re.S)

    # tangan
    for side, hid in (("r", "hand-r"), ("l", "hand-l")):
        start = s.index(f'<path id="{hid}"')
        if side == "r":
            stop = s.index("</g>", start)  # akhir grup arm-right
        else:
            stop = s.index('<!-- jam tangan hitam -->', start)
        new = hand(side, hid)
        if side == "r":
            new = HAND_DEFS + "\n                " + new
        s = s[:start] + new + "\n                " + s[stop:]
    s = re.sub(r'<radialGradient id="g-skin-hand".*?</radialGradient>',
               '<radialGradient id="g-skin-hand" cx="0.36" cy="0.3" r="0.8">'
               '<stop offset="0" stop-color="#F9C8A8" /><stop offset="0.5" stop-color="#EEAC88" />'
               '<stop offset="1" stop-color="#C47450" /></radialGradient>', s, flags=re.S)
    # rim light: tambah tepi hangat di ikal rambut sisi kanan & bahu
    a = s.index("      const RIMS = [")
    b = s.index("      ];", a) + len("      ];")
    s = s[:a] + RIMS + s[b:]
    HTML.write_text(s)


if __name__ == "__main__":
    main()
