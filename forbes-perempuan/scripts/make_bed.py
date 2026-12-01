"""Membuat audio latar (musik ambient + efek suara) yang tersinkron dengan storyboard.

Semua bunyi disintesis (tanpa sampel berhak cipta). Hasil: assets/audio/bed-music-sfx.wav
Pakai:  python3 scripts/make_bed.py
"""
import json, wave, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
B = json.loads((ROOT / "data/storyboard.json").read_text())
SR = 48000
DUR = B["meta"]["duration"]
N = int(SR * DUR)
rng = np.random.default_rng(1946)
L = np.zeros(N); R = np.zeros(N)


def db(x):
    return 10 ** (x / 20)


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):  # one-pole (cukup cepat untuk potongan pendek)
        acc = (1 - a) * v + a * acc; y[i] = acc
    return y


def lowpass_fast(x, fc, passes=2):
    # one-pole via cumulative trick per blok tidak trivial; gunakan FFT brickwall halus
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / fc) ** (2 * passes))
    return np.fft.irfft(X, len(x))


def bandpass_fast(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4))
    return np.fft.irfft(X, len(x))


def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i]
    L[i:i + len(sig)] += sig * gain * (1 - max(0, pan))
    R[i:i + len(sig)] += sig * gain * (1 + min(0, pan))


# ---------- musik: drone/pad atmosferik ----------
t = np.arange(N) / SR
chords = [  # D minor – Bb – F – C (Hz), berganti tiap ±11 detik
    [73.42, 110.0, 174.61, 220.0],
    [58.27, 116.54, 174.61, 233.08],
    [87.31, 130.81, 174.61, 261.63],
    [65.41, 98.0, 164.81, 196.0],
]
pad = np.zeros(N)
seg = 11.0
for k in range(int(DUR / seg) + 2):
    ch = chords[k % 4]
    s0 = k * seg - 2.5
    env = np.clip((t - s0) / 3.0, 0, 1) * np.clip((s0 + seg + 5.0 - t) / 3.0, 0, 1)
    env = env ** 1.5
    for j, f in enumerate(ch):
        det = 1 + 0.0025 * (j - 1.5)
        pad += env * (np.sin(2 * np.pi * f * det * t + j) + 0.35 * np.sin(2 * np.pi * f * 2.003 * t)) / (j + 1.6)
pad *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * t)
pad = lowpass_fast(pad, 900)
music_env = np.clip(t / 2.5, 0, 1) * np.where(t > 78, 1.0 + 0.6 * np.clip((t - 78) / 3, 0, 1), 1.0)
music_env *= np.clip((DUR - 0.3 - t) / 4.0, 0, 1)
pad = pad / np.max(np.abs(pad)) * db(-27) * music_env
L += pad; R += pad * 0.97

# angin/lanskap Timor di pembuka & penutup
wind = lowpass_fast(rng.standard_normal(N), 500)
wind /= np.max(np.abs(wind))
wenv = (np.clip(1 - np.abs(t - 4) / 6, 0, 1) + np.clip(1 - np.abs(t - 85) / 7, 0, 1)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t))
L += wind * wenv * db(-30); R += np.roll(wind, 900) * wenv * db(-30)


# ---------- efek suara ----------
def whoosh(d=0.45):
    n = int(SR * d); x = bandpass_fast(rng.standard_normal(n), 900, 5000)
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return x / np.max(np.abs(x)) * e


def stamp():
    n = int(SR * 0.45); tt = np.arange(n) / SR
    body = np.sin(2 * np.pi * 75 * tt) * np.exp(-tt * 16)
    click = bandpass_fast(rng.standard_normal(n), 1500, 7000) * np.exp(-tt * 70)
    return body * 0.9 + click * 0.6


def boom():
    n = int(SR * 2.2); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * (44 + 10 * np.exp(-tt * 3)) * tt) * np.exp(-tt * 2.2)
    return x * np.clip(tt / 0.01, 0, 1)


def tick():
    n = int(SR * 0.06); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * 1250 * tt) * np.exp(-tt * 80)


def key():
    n = int(SR * 0.05); tt = np.arange(n) / SR
    return bandpass_fast(rng.standard_normal(n), 2000, 8000) * np.exp(-tt * 120)


def scribble(d):
    n = int(SR * d); tt = np.arange(n) / SR
    x = bandpass_fast(rng.standard_normal(n), 2500, 9000)
    x *= 0.6 + 0.4 * np.sin(2 * np.pi * 11 * tt) ** 2
    return x / np.max(np.abs(x)) * np.sin(np.pi * tt / d)


years_boom = []
for s in B["scenes"]:
    if s["transition"] != "cut":
        add(whoosh(0.5 if s["transition"] != "tear" else 0.7), s["start"] - 0.05, db(-25), pan=-0.3)
    for e in s["elements"]:
        ty = e["type"]
        if ty == "stamp":
            add(stamp(), e["at"], db(-15))
        elif ty == "year" and e["text"] in ("1749", "1751"):
            add(boom(), e["at"], db(-14))
        elif ty in ("node",):
            add(tick(), e["at"], db(-28), pan=0.2)
        elif ty in ("circle", "line", "arrow"):
            add(scribble(e.get("dur", 0.6)), e["at"], db(-34))
        elif ty == "typewriter":
            n = len(e["text"])
            for c in range(n):
                add(key(), e["at"] + e["dur"] * c / n, db(-26) * (0.7 + 0.3 * rng.random()))
        elif ty == "map":
            for mk in e.get("marks", []):
                if mk["type"] in ("circle", "route"):
                    add(scribble(mk.get("dur", 0.6)), mk["at"], db(-34))
                else:
                    add(tick(), mk["at"], db(-30))
        elif ty == "stat":
            if not e.get("instant"):
                cd = e.get("countDur", 0.8)
                for c in range(8):
                    add(tick(), e["at"] + cd * c / 8, db(-34))
            if "hl" in e:
                add(boom(), e["hl"] - 0.05, db(-16))
        elif ty == "bars":
            for it in e["items"]:
                add(whoosh(0.6), it["at"], db(-30), pan=0.2)
        elif ty == "waffle":
            for c in range(e["fill"]):
                add(tick(), e["fillAt"] + e["fillDur"] * c / e["fill"], db(-26))
        elif ty == "portrait":
            add(whoosh(0.3), e["at"], db(-34), pan=-0.2)
        elif ty == "headline":
            for line in e["lines"]:
                for seg in line:
                    if "hl" in seg:
                        add(scribble(0.35), seg["hl"], db(-38))

mix = np.stack([L, R], 1)
peak = np.max(np.abs(mix))
if peak > db(-3):
    mix *= db(-3) / peak
out = ROOT / "assets/audio/bed-music-sfx.wav"
with wave.open(str(out), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print("ditulis", out, f"{DUR}s")
