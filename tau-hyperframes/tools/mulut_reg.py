"""Registrasi wajah lembar mulut (3 kolom a/e/o) ke pose asli Tau. Debug + simpan matriks."""
import sys, json, numpy as np, cv2
from PIL import Image
P = ['netral','senyum','penasaran','berpikir','menemukan-ide','oh-begitu','menganalisis','ragu']
ROOT = '/home/user/wahyurc/tau-hyperframes/assets'

def columns(sheet):
    g = np.array(Image.open(sheet).convert('RGB')).astype(np.int16)
    nonw = (g.min(axis=2) < 225)
    prof = nonw.sum(axis=0)
    W = g.shape[1]; cuts = []
    for c in (W // 3, 2 * W // 3):
        lo, hi = c - 90, c + 90
        cuts.append(lo + int(np.argmin(prof[lo:hi])))
    xs = [0] + cuts + [W]
    out = []
    for i in range(3):
        sub = nonw[:, xs[i]:xs[i + 1]]
        ys, xx = np.where(sub)
        out.append((g[:, xs[i]:xs[i + 1]].astype(np.uint8), (xx.min(), xx.max(), ys.min(), ys.max())))
    return out

sift = cv2.SIFT_create(nfeatures=6000)
def register(orig_rgb, orig_a, gen, gbox):
    H = orig_rgb.shape[0]
    ys, xs = np.where(orig_a > 128); top, bot = ys.min(), ys.max()
    m1 = np.zeros(orig_a.shape, np.uint8); m1[top:int(top + 0.33 * (bot - top))] = 255; m1[orig_a < 128] = 0
    x0, x1, y0, y1 = gbox
    m2 = np.zeros(gen.shape[:2], np.uint8); m2[y0:int(y0 + 0.36 * (y1 - y0))] = 255
    m2[gen.min(axis=2) > 235] = 0
    g1 = cv2.cvtColor(orig_rgb, cv2.COLOR_RGB2GRAY); g2 = cv2.cvtColor(gen, cv2.COLOR_RGB2GRAY)
    # bring generated to roughly the same scale first (figure heights)
    s0 = (bot - top) / (y1 - y0)
    g2s = cv2.resize(g2, None, fx=s0, fy=s0, interpolation=cv2.INTER_CUBIC); m2s = cv2.resize(m2, None, fx=s0, fy=s0, interpolation=cv2.INTER_NEAREST)
    k1, d1 = sift.detectAndCompute(g1, m1); k2, d2 = sift.detectAndCompute(g2s, m2s)
    mt = cv2.BFMatcher().knnMatch(d2, d1, k=2)
    good = [a for a, b in mt if a.distance < 0.78 * b.distance]
    src = np.float32([k2[m.queryIdx].pt for m in good]); dst = np.float32([k1[m.trainIdx].pt for m in good])
    M, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=4, maxIters=5000, confidence=0.999)
    M = M @ np.array([[s0, 0, 0], [0, s0, 0], [0, 0, 1]])  # gen -> orig
    return M, int(inl.sum()), len(good)

if __name__ == '__main__':
    res = {}
    dbg = []
    for i, p in enumerate(P):
        O = np.array(Image.open(f'{ROOT}/pose/{p}.png').convert('RGBA'))
        a = O[..., 3]; rgb = (O[..., :3].astype(np.float32) * (a[..., None] / 255) + 255 * (1 - a[..., None] / 255)).astype(np.uint8)
        cols = columns(f'{ROOT}/mulut/sumber/{i+1:02d}_{p}.png')
        res[p] = []
        for c, (gen, box) in zip('aeo', cols):
            M, ninl, ng = register(rgb, a, gen, box)
            sc = np.hypot(M[0, 0], M[1, 0])
            print(p, c, 'inliers', ninl, '/', ng, 'scale %.3f' % sc)
            res[p].append(M.tolist())
            w = cv2.warpAffine(gen, M, (O.shape[1], O.shape[0]), borderValue=(255, 255, 255))
            ys, xs = np.where(a > 128); top = ys.min()
            crop = lambda im: im[top:top + 480, :]
            both = np.concatenate([crop(rgb), crop(w), (0.5 * crop(rgb) + 0.5 * crop(w)).astype(np.uint8)], axis=1)
            dbg.append(cv2.resize(both, (both.shape[1] * 300 // 480, 300)))
    json.dump(res, open(f'{ROOT}/mulut/reg.json', 'w'))
    Wm = max(d.shape[1] for d in dbg)
    sheet = np.concatenate([np.pad(d, ((0, 0), (0, Wm - d.shape[1]), (0, 0)), constant_values=255) for d in dbg], axis=0)
    Image.fromarray(sheet).save('/tmp/claude-0/-home-user-wahyurc/df827251-e506-576f-895d-1d0d72bbda30/scratchpad/reg_dbg.jpg')
