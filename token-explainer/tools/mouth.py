"""Membuat variasi mulut (bicara) untuk satu pose PNG Tau.
Pakai: python3 tools/mouth.py <pose.png> <x0> <x1> <y0> <y1> <out_prefix>
  (x0..x1, y0..y1) = kotak pencarian garis mulut di gambar pose.
Hasil: <out_prefix>_m0.png (asli) .. _m3.png (terbuka lebar)."""
import sys, numpy as np, cv2
from PIL import Image

src, x0, x1, y0, y1, out = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6]
im = np.array(Image.open(src).convert("RGBA")).astype(np.float32)
rgb = im[..., :3]
lum = rgb @ np.array([0.299, 0.587, 0.114])

# 1. lacak garis mulut: tiap kolom, baris tergelap di kotak pencarian
xs, ys, ds = [], [], []
for x in range(x0, x1 + 1):
    col = lum[y0:y1 + 1, x]
    y = int(np.argmin(col)); xs.append(x); ys.append(y0 + y); ds.append(np.median(col) - col[y])
ds = np.array(ds); keep = ds > 0.35 * ds.max()
xs = np.array(xs)[keep]; ys = np.array(ys)[keep]
xa, xb = xs.min(), xs.max()
poly = np.polyfit(xs, ys, 2)
curve = lambda x: np.polyval(poly, x)
print("mulut x", xa, xb, "y tengah", curve((xa + xb) / 2))

# 2. hapus garis senyum asli (inpaint) -> kanvas kulit polos
mask = np.zeros(lum.shape, np.uint8)
pts = np.array([[x, curve(x)] for x in np.linspace(xa - 3, xb + 3, 80)], np.int32)
cv2.polylines(mask, [pts], False, 255, 7)
base = cv2.inpaint(rgb.astype(np.uint8), mask, 6, cv2.INPAINT_TELEA).astype(np.float32)
# kulit sedikit lebih gelap di bawah mulut (bayangan bibir bawah)
W = xb - xa

def frame(o):
    """o = 0..1 tingkat buka mulut"""
    if o <= 0:
        return im.copy()
    S = 4  # supersampling
    pad = 30
    bx0, by0 = int(xa - pad), int(curve((xa + xb) / 2) - pad)
    bw, bh = int(W + 2 * pad), int(2 * pad + 40)
    H = 7 + 22 * o                      # tinggi bukaan (px gambar)
    shrink = 0.11 + 0.11 * o            # sudut mulut menyempit saat terbuka
    ca, cb = xa + W * shrink, xb - W * shrink
    xx = np.linspace(ca, cb, 60)
    u = (xx - ca) / (cb - ca)
    bump = np.sin(np.pi * u) ** 0.7
    top = curve(xx) - 0.18 * H * bump - 1.0
    bot = curve(xx) + H * bump
    def P(x, y): return [(x - bx0) * S, (y - by0) * S]
    shape = np.array([P(x, y) for x, y in zip(xx, top)] + [P(x, y) for x, y in zip(xx[::-1], bot[::-1])], np.int32)
    m = np.zeros((bh * S, bw * S), np.uint8); cv2.fillPoly(m, [shape], 255)
    # isi rongga: gradien gelap
    yy = np.linspace(0, 1, bh * S)[:, None]
    cav = np.zeros((bh * S, bw * S, 3), np.float32)
    cav[:] = (np.array([58, 18, 22]) * (1 - yy[..., None] * 0 - 0) )  # dasar
    g = np.clip((np.arange(bh * S)[:, None] - (curve((xa + xb) / 2) - by0) * S) / (H * S), 0, 1)
    cav[...] = (np.array([45, 12, 16])[None, None] * (1 - g[..., None]) + np.array([110, 38, 40])[None, None] * g[..., None])
    # lidah
    tc = P((xa + xb) / 2, curve((xa + xb) / 2) + H * 0.95)
    tongue = np.zeros_like(m)
    cv2.ellipse(tongue, (int(tc[0]), int(tc[1])), (int((cb - ca) * 0.30 * S), int(H * 0.55 * S)), 0, 0, 360, 255, -1)
    tw = (tongue > 0)[..., None]
    cav = np.where(tw, np.array([205, 92, 98], np.float32), cav)
    # gigi atas: pita putih mengikuti bibir atas
    teeth = np.zeros_like(m)
    th = min(0.22 * H, 4.5)
    tshape = np.array([P(x, y) for x, y in zip(xx, top)] + [P(x, y + th * b) for x, y, b in zip(xx[::-1], top[::-1], bump[::-1] ** 0.3)], np.int32)
    cv2.fillPoly(teeth, [tshape], 255)
    cav = np.where((teeth > 0)[..., None], np.array([236, 226, 216], np.float32), cav)
    # turunkan ke resolusi asli
    a = cv2.resize(cv2.GaussianBlur(m, (0, 0), S * 0.9), (bw, bh), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
    c = cv2.resize(cav, (bw, bh), interpolation=cv2.INTER_AREA)
    out = im.copy(); out[..., :3] = base
    reg = out[by0:by0 + bh, bx0:bx0 + bw, :3]
    # garis bibir (tepi gelap tipis) + bayangan bibir bawah
    edge = cv2.resize(cv2.GaussianBlur(cv2.dilate(m, np.ones((S * 2, S * 2), np.uint8)), (0, 0), S), (bw, bh), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
    lip = np.zeros_like(m)
    cv2.polylines(lip, [np.array([P(x, y + 2.5) for x, y in zip(xx, bot)], np.int32)], False, 255, int(S * 2.2))
    lipa = cv2.resize(cv2.GaussianBlur(lip, (0, 0), S * 1.2), (bw, bh), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
    reg = reg * (1 - 0.25 * edge) + np.array([150, 70, 62]) * 0.25 * edge
    reg = reg * (1 - 0.18 * lipa)
    reg = reg * (1 - a) + c * a
    out[by0:by0 + bh, bx0:bx0 + bw, :3] = reg
    return out

for i, o in enumerate([0, 0.33, 0.66, 1.0]):
    Image.fromarray(np.clip(frame(o), 0, 255).astype(np.uint8)).save(f"{out}_m{i}.png")
