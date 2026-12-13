"""Data gerak mulut per frame dari kata (words_aligned) + kekerasan suara (vo_env).
0 = tertutup (gambar asli), 1 = a, 2 = e/i, 3 = o/u."""
import json, re
FPS = 30
W = json.load(open('src/words_aligned.json'))
ENV = json.load(open('src/vo_env.json'))
N = len(ENV)
out = [0] * N
SHAPE = {'a': 1, 'e': 2, 'i': 2, 'o': 3, 'u': 3}
for w in W:
    word = re.sub(r'[^a-z]', '', w['w'].lower().replace('kwh', 'kawewe').replace('pln', 'peelen').replace('sts', 'esteses'))
    if not word: continue
    # suku kata: kelompok vokal (ai/au/oi dihitung satu)
    sy = [(m.start(), m.group()) for m in re.finditer(r'ai|au|oi|[aeiou]', word)]
    if not sy: sy = [(0, 'e')]
    s, e = w['s'], w['e']
    d = (e - s) / len(sy)
    for k, (pos, v) in enumerate(sy):
        a0, a1 = s + k * d, s + (k + 1) * d
        onset = word[pos - 1] if pos > 0 else ''
        closed_lead = onset in 'mbp'
        for f in range(int(a0 * FPS), min(N, int(a1 * FPS) + 1)):
            t = f / FPS
            if closed_lead and t < a0 + 0.3 * d:
                out[f] = 0
            else:
                out[f] = SHAPE[v[0]] if not (v == 'au') else 3
# senyap -> tutup; suara pelan -> bukaan kecil (e)
for f in range(N):
    if ENV[f] < 0.045: out[f] = 0
    elif out[f] == 1 and ENV[f] < 0.25: out[f] = 2
# tahan minimal 2 frame supaya tidak berkedip
for f in range(1, N - 1):
    if out[f] != out[f - 1] and out[f] != out[f + 1]:
        out[f] = out[f - 1]
json.dump(out, open('src/mouth.json', 'w'))
from collections import Counter
print(Counter(out))
