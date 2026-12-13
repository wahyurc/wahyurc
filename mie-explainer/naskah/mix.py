"""Build public/vo.wav + public/mix.wav: VO (+1 s) · ducked music · procedural SFX at cue times."""
import json, subprocess, numpy as np, wave

SR = 48000
DUR = 120.0
W = json.load(open("src/words_aligned.json"))
norm = lambda s: "".join(ch for ch in s.lower() if ch.isalnum())
def cue(word, after=0.0):
    for x in W:
        if x["s"] >= after - 0.05 and norm(x["w"]).startswith(norm(word)):
            return x["s"]
    raise SystemExit("cue not found " + word)
cut = lambda w, a: round(cue(w, a) - 0.35, 2)
rng = np.random.default_rng(7)
N = int(DUR * SR)
sfx = np.zeros(N)

def add(t, sig, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig)); sfx[i:j] += sig[: j - i] * g
def env(n, a, d):  # attack/decay seconds
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def lp(x, fc):  # one-pole low-pass, fc may be array
    fc = np.broadcast_to(fc, x.shape); y = np.zeros_like(x); v = 0.0
    k = 1 - np.exp(-2 * np.pi * fc / SR)
    for i in range(len(x)): v += k[i] * (x[i] - v); y[i] = v
    return y
def whoosh(d=0.5):
    n = int(d * SR); x = rng.standard_normal(n)
    sweep = np.linspace(600, 3500, n) * np.sin(np.linspace(0, np.pi, n)) + 200
    y = lp(x, sweep) - lp(x, 150)
    return y * np.sin(np.linspace(0, np.pi, n)) ** 2 * 0.5
def clack(g=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (75 - 30 * t) * t) * np.exp(-t / 0.07)
    click = rng.standard_normal(n) * np.exp(-t / 0.004)
    click2 = np.zeros(n); k = int(0.028 * SR); click2[k:] = rng.standard_normal(n - k) * np.exp(-(t[: n - k]) / 0.003) * 0.7
    ring = np.sin(2 * np.pi * 1850 * t) * np.exp(-t / 0.02) * 0.25
    return (thump * 0.9 + (click + click2) * 0.55 + ring) * g
def tick(g=0.5, f=2200):
    n = int(0.06 * SR); t = np.arange(n) / SR
    return (rng.standard_normal(n) * np.exp(-t / 0.003) * 0.6 + np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012)) * g
def zap(d=0.7):
    n = int(d * SR); t = np.arange(n) / SR
    saw = ((t * 110) % 1) * 2 - 1
    crack = rng.standard_normal(n) * (rng.random(n) < 0.02) * 3
    am = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * t))
    return lp(saw * 0.5 + crack, 4000) * am * env(n, 0.005, d / 2.5)
def crackle(d=1.5, dens=0.006):
    n = int(d * SR)
    x = rng.standard_normal(n) * (rng.random(n) < dens) * 2.5
    x = x - lp(x, 800)
    return x * np.sin(np.linspace(0, np.pi, n)) ** 0.5 * 0.7
def pop(g=0.3):
    n = int(0.12 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (520 + 900 * t) * t) * np.exp(-t / 0.03) * g

def beep(f=2700, d=0.07, g=0.22):
    n = int(d * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.003) * np.exp(-t / (d * 0.6)) * g
def ding(g=0.45):
    n = int(0.9 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * np.exp(-t / 0.25) * g
def buzz(g=0.35, d=0.28):
    n = int(d * SR); t = np.arange(n) / SR
    sq = np.sign(np.sin(2 * np.pi * 140 * t))
    return lp(sq, 1800) * env(n, 0.005, d) * g

def rain(d, g=0.12):
    n = int(d * SR); x = rng.standard_normal(n)
    y = lp(x, 6000) - lp(x, 900)
    return y * g * np.minimum(1, np.minimum(np.arange(n) / (SR * 0.8), (n - np.arange(n)) / (SR * 0.8)))
def sizzle(d, g=0.14):
    n = int(d * SR); x = rng.standard_normal(n) * (rng.random(n) < 0.35)
    y = x - lp(x, 2500)
    return y * g * np.minimum(1, np.minimum(np.arange(n) / (SR * 0.3), (n - np.arange(n)) / (SR * 0.3)))
# scene cuts -> whoosh
for w, a in [("pertama", 15), ("kedua", 30), ("ketiga", 48), ("nah", 69), ("tapi", 89), ("jadi", 103), ("tulis", 109)]:
    add(cut(w, a) - 0.1, whoosh(), 0.5)
# rain bed: opening, and the "mendung" moment
add(1.0, rain(15.0, 0.10)); add(cue("mendung") - 0.5, rain(8.0, 0.08))
# frying
add(cue("digoreng") - 0.1, sizzle(2.6, 0.12))
# pops for chips / lists
for w, a in [("tiga", 14), ("hangat", 26), ("berlemak", 26), ("kalori", 28), ("kuah", 36), ("uap", 37), ("umami", 51), ("garam", 52), ("lemak", 53), ("telur", 98), ("sayur", 99), ("kuah", 111), ("goreng", 113), ("like", 113), ("follow", 114)]:
    add(cue(w, a) - 0.1, pop(0.22))
# numbered tips
for w, a in [("satu", 91), ("dua", 97), ("tiga", 101)]:
    add(cue(w, a), tick(0.5, 2600))
# dopamine / reward + comfort ding
add(cue("dopamin"), ding(0.3)); add(cue("comfort"), ding(0.3)); add(cue("matang", 88), ding(0.35))
# "dingin / hambar" low blip
add(cue("hambar") - 0.1, buzz(0.18, 0.25))
sfx = np.clip(sfx, -1, 1)
def wav(path, x):
    with wave.open(path, "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
wav("naskah/sfx.wav", sfx * 0.8)

MUS = "audio/musik_funshine_freepd_cc0.mp3"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "naskah/vo_raw.wav", "-af", "adelay=1000|1000,aresample=48000,volume=0.95", "-ar", "48000", "-ac", "1", "public/vo.wav"], check=True)
fc = (
    "[0:a]aresample=48000,asplit=2[vo][sc];"
    f"[1:a]aresample=48000,aloop=loop=-1:size=2e9,atrim=0:{DUR},volume=0.26,afade=t=in:d=1.5,afade=t=out:st={DUR-3}:d=3[mu];"
    "[mu][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[duck];"
    "[vo][duck][2:a]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.85,"
    f"atrim=0:{DUR}[out]"
)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "public/vo.wav", "-stream_loop", "-1", "-i", MUS, "-i", "naskah/sfx.wav", "-filter_complex", fc, "-map", "[out]", "-ac", "2", "-ar", "48000", "public/mix.wav"], check=True)
print("ok")
