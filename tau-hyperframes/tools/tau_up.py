# Potong lembar pose Tau (RGBA) per figur, bersihkan matte, lalu pertajam 4x dengan Real-ESRGAN (ONNX).
import sys, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
from scipy import ndimage

def figures(path, nrows, thr=128, minfig=3000):
    """Return figure crops (RGBA arrays) in reading order. Icons (sparkles, ?, bulb) join the nearest figure."""
    a = np.array(Image.open(path).convert('RGBA'))
    m = a[..., 3] > thr
    lab, k = ndimage.label(m)
    objs = ndimage.find_objects(lab)
    sizes = ndimage.sum(m, lab, range(1, k + 1))
    figs, icons = [], []
    for i, (sl, sz) in enumerate(zip(objs, sizes)):
        h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
        if min(h, w) < 5 or sz < 25: continue          # separator lines / specks
        (figs if sz >= minfig else icons).append([i + 1, sl])
    H = a.shape[0]
    figs.sort(key=lambda f: (int((f[1][0].start + f[1][0].stop) / 2 // (H / nrows)), f[1][1].start))
    groups = {f[0]: [f[0]] for f in figs}
    box = {f[0]: [f[1][0].start, f[1][0].stop, f[1][1].start, f[1][1].stop] for f in figs}
    for lid, sl in icons:
        cy = (sl[0].start + sl[0].stop) / 2; cx = (sl[1].start + sl[1].stop) / 2
        def d(f):
            y0, y1, x0, x1 = box[f[0]]
            return np.hypot(max(x0 - cx, 0, cx - x1), max(y0 - cy, 0, cy - y1))
        best = min(figs, key=d)
        if d(best) < 90: groups[best[0]].append(lid)
    out = []
    for f in figs:
        ids = groups[f[0]]
        mm = np.isin(lab, ids)
        mm = ndimage.binary_dilation(mm, iterations=4)
        ys, xs = np.where(mm)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        sub = a[y0:y1, x0:x1].copy()
        sub[..., 3] = np.where(mm[y0:y1, x0:x1], sub[..., 3], 0)
        out.append(sub)
    return out

def clean(sub):
    rgb = sub[..., :3].astype(np.float32); al = sub[..., 3].astype(np.float32)
    solid = al > 200
    _, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
    rgb = np.where(solid[..., None], rgb, rgb[iy, ix])   # bleed figure colour into the soft edge
    al[al < 40] = 0                                       # kill background noise
    return rgb, al

_sess = {}
def esr(img, model):
    s = _sess.get(model) or _sess.setdefault(model, ort.InferenceSession(model, providers=['CPUExecutionProvider']))
    x = (img / 255.0).transpose(2, 0, 1)[None].astype(np.float32)
    # pad to multiple of 4
    h, w = x.shape[2:]; ph, pw = (-h) % 4 + 8, (-w) % 4 + 8
    x = np.pad(x, ((0, 0), (0, 0), (4, ph - 4), (4, pw - 4)), mode='reflect')
    y = s.run(None, {s.get_inputs()[0].name: x})[0][0]
    y = y[:, 16:16 + h * 4, 16:16 + w * 4]
    return np.clip(y.transpose(1, 2, 0) * 255, 0, 255)

def upscale(sub, model):
    rgb, al = clean(sub)
    up = esr(rgb, model)
    a3 = esr(np.repeat(al[..., None], 3, 2), model)[..., 0]
    a3 = np.clip((a3 - 20) * 255 / 215, 0, 255)            # firm the matte a bit
    im = Image.fromarray(up.astype(np.uint8)).convert('RGBA')
    im.putalpha(Image.fromarray(a3.astype(np.uint8)))
    return im.crop(im.getbbox())
