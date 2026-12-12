"""Tempel mulut a/e/o dari lembar generator ke pose asli Tau (hanya area mulut, warna disesuaikan, dipertajam ESRGAN)."""
import sys, json, numpy as np, cv2
from PIL import Image
sys.path.insert(0, '/home/user/wahyurc/tau-hyperframes/tools')
from mulut_reg import columns, P, ROOT
import tau_up
MODEL = '/tmp/claude-0/-home-user-wahyurc/df827251-e506-576f-895d-1d0d72bbda30/scratchpad/models/RealESRGAN_x4plus.onnx'
# pusat mulut (x, y) & lebar mulut di gambar pose asli
ROI = {'netral': (302, 338, 108), 'senyum': (326, 334, 104), 'penasaran': (350, 318, 80), 'berpikir': (260, 374, 86),
       'menemukan-ide': (330, 395, 88), 'oh-begitu': (370, 368, 70), 'menganalisis': (364, 396, 94), 'ragu': (314, 326, 76)}
CFG = json.load(open(f'{ROOT}/mulut/roi_cfg.json'))

def mask_for(p, shape, alpha):
    c = CFG.get(p, {})
    cx, cy, w = c.get('c', ROI[p])
    m = np.zeros(shape, np.float32)
    rx, ryu, ryd = w * c.get('rx', 0.95), w * c.get('ryu', 0.42), w * c.get('ryd', 0.72)
    yy, xx = np.mgrid[:shape[0], :shape[1]].astype(np.float32)
    dy = np.where(yy < cy, (yy - cy) / ryu, (yy - cy) / ryd)
    d = ((xx - cx) / rx) ** 2 + dy ** 2
    m = np.clip((1 - d) / 0.45, 0, 1)  # lembut di tepi
    m = m ** 0.8
    if 'cut' in c: m[int(c['cut']):] = 0
    er = cv2.erode((alpha > 200).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32)
    return cv2.GaussianBlur(m * er, (0, 0), w * 0.04)

def warp_sharp(gen, M, roi, out_shape):
    """ESRGAN pada potongan generator di sekitar mulut, lalu warp ke koordinat asli."""
    cx, cy, w = roi
    Minv = cv2.invertAffineTransform(M)
    gx, gy = Minv @ np.array([cx, cy, 1.0])
    half = int(w / np.hypot(M[0, 0], M[1, 0]) * 1.4)
    x0, y0 = int(gx - half), int(gy - half)
    crop = gen[max(0, y0):y0 + 2 * half, max(0, x0):x0 + 2 * half].astype(np.float32)
    x0, y0 = max(0, x0), max(0, y0)
    up = tau_up.esr(crop, MODEL)  # 4x
    # koordinat up -> gen: g = u/4 + (x0,y0)
    S = np.array([[0.25, 0, x0], [0, 0.25, y0], [0, 0, 1]])
    M2 = np.vstack([M, [0, 0, 1]]) @ S
    return cv2.warpAffine(up.astype(np.float32), M2[:2], (out_shape[1], out_shape[0]), flags=cv2.INTER_AREA if False else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

def run():
    reg = json.load(open(f'{ROOT}/mulut/reg.json'))
    out_dir = f'{ROOT}/mulut/hasil'
    import os; os.makedirs(out_dir, exist_ok=True)
    dbg = []
    for i, p in enumerate(P):
        O = np.array(Image.open(f'{ROOT}/pose/{p}.png').convert('RGBA')).astype(np.float32)
        a = O[..., 3]
        cols = columns(f'{ROOT}/mulut/sumber/{i+1:02d}_{p}.png')
        m = mask_for(p, a.shape, a)
        ring = (m > 0.05) & (m < 0.5)
        row = [O[..., :3].copy()]
        for (gen, box), c, M in zip(cols, 'aeo', reg[p]):
            M = np.array(M)
            w = warp_sharp(gen, M, ROI[p], a.shape)
            # samakan warna kulit di cincin tepi
            diff = (O[..., :3][ring] - w[ring]).mean(axis=0)
            w = w + diff
            res = O.copy()
            res[..., :3] = O[..., :3] * (1 - m[..., None]) + w * m[..., None]
            Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(f'{out_dir}/{p}_{c}.png')
            row.append(res[..., :3])
            print(p, c, 'koreksi warna', np.round(diff, 1))
        cx, cy, ww = ROI[p]
        r = int(ww * 1.5)
        tiles = []
        for im in row:
            bg = im * (a[..., None] / 255) + 255 * (1 - a[..., None] / 255)
            t = bg[max(0, cy - r):cy + r, max(0, cx - r):cx + r]
            tiles.append(cv2.resize(np.clip(t, 0, 255).astype(np.uint8), (240, 240)))
        dbg.append(np.concatenate(tiles, axis=1))
    Image.fromarray(np.concatenate(dbg, axis=0)).save('/tmp/claude-0/-home-user-wahyurc/df827251-e506-576f-895d-1d0d72bbda30/scratchpad/mulut_dbg.jpg')

if __name__ == '__main__':
    run()
