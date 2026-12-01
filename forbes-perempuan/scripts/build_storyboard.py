"""Membangun data/storyboard.json untuk video "Perempuan Muda Indonesia di Forbes 30 Under 30 Asia 2026".

Semua waktu ditulis dalam detik pada VO panduan ASLI (sebelum dipercepat), lalu dikali K.
Saat VO final tersedia: transkripsi ulang (timestamp kata), perbarui angka waktu di sini, set K = 1.0,
lalu jalankan:  python3 scripts/build_storyboard.py && python3 scripts/make_bed.py
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
K = 1 / 1.08          # VO panduan dipercepat 8% (atempo 1.08)
END = 94.0            # akhir video (waktu asli) → ±87 detik

TIME_KEYS = {"start", "end", "at", "hl", "out", "strike", "s", "e", "dur", "hlTitle", "countDur", "t", "fillAt", "fillDur"}


def scale(o):
    if isinstance(o, dict):
        return {k: (round(v * K, 3) if k in TIME_KEYS and isinstance(v, (int, float)) else scale(v)) for k, v in o.items()}
    if isinstance(o, list):
        return [scale(v) for v in o]
    return o


# ---------- helper elemen ----------
def kicker(text, at):
    return {"type": "kicker", "text": text, "x": 134, "y": 352, "at": at}


def head(lines, at, size=84, y=404, w=754, out=None, align=None, x=134):
    e = {"type": "headline", "x": x, "y": y, "w": w, "size": size, "at": at, "lines": lines}
    if out is not None:
        e["out"] = out
    if align:
        e["align"] = align
    return e


def seg(t, at, hl=None, color=None):
    s = {"t": t, "at": at}
    if hl is not None:
        s["hl"] = hl
    if color:
        s["color"] = color
    return s


def fact(label, value, x, y, at, w=370, vsize=40):
    """Label kecil (mono) + nilai (serif tebal) — kolom kanan profil."""
    return [
        {"type": "text", "text": label, "x": x, "y": y, "w": w, "size": 26, "font": "monoBold", "color": "brick", "at": at},
        {"type": "text", "text": value, "x": x, "y": y + 38, "w": w, "size": vsize, "font": "serifBold", "at": at + 0.1},
    ]


def portrait(initials, tone, at, x=110, y=560, w=360, h=360, rot=-2, name=None, size=None, photo=None):
    e = {"type": "portrait", "initials": initials, "tone": tone, "x": x, "y": y, "w": w, "h": h, "rot": rot, "at": at, "depth": 0.8}
    if name:
        e["name"] = name
    if size:
        e["size"] = size
    if photo:
        e["photo"] = photo
    return e


def stamp(text, x, y, at, rot=-6, size=40, color="brick"):
    return {"type": "stamp", "text": text, "x": x, "y": y, "rot": rot, "size": size, "at": at, "color": color}


def chip(text, x, y, at, primary=False, minor=False):
    e = {"type": "node", "x": x, "y": y, "text": text, "at": at, "chip": not primary}
    if primary:
        e["primary"] = True
    if minor:
        e["minor"] = True
    return e


def source(kind, text, at, x=134, y=1048, align="left"):
    return {"type": "source", "kind": kind, "text": text, "x": x, "y": y, "at": at, "align": align}


# ---------- scene ----------
scenes = []

# 01 — Hook: corong angka 4.000 → 300 → 18
scenes.append({"id": "s01-hook", "start": 0, "end": 8.3, "transition": "cut", "elements": [
    kicker("FORBES 30 UNDER 30 ASIA 2026", 0),
    {"type": "stat", "x": 134, "y": 400, "value": 4000, "prefix": "±", "label": "nominasi", "size": 130, "at": 0, "instant": True},
    {"type": "stat", "x": 134, "y": 615, "value": 300, "prefix": "±", "label": "terpilih se-Asia Pasifik", "size": 130, "at": 3.1, "countDur": 0.8},
    {"type": "stat", "x": 134, "y": 830, "value": 18, "label": "dari Indonesia", "size": 180, "at": 5.1, "countDur": 0.7, "hl": 5.9, "color": "brick"},
]})

# 02 — Apa itu 30 Under 30
scenes.append({"id": "s02-konteks", "start": 8.0, "end": 15.7, "transition": "up", "elements": [
    kicker("APA ITU 30 UNDER 30?", 8.2),
    head([[seg("Di bawah ", 11.0), seg("30 tahun", 11.5, hl=11.64)], [seg("paling berpengaruh", 13.3, hl=13.54)]], 8.3, size=76),
    {"type": "line", "points": [[460, 690], [270, 830]], "at": 12.0, "dur": 0.35, "color": "brick"},
    {"type": "line", "points": [[460, 690], [650, 830]], "at": 12.4, "dur": 0.35, "color": "brick"},
    {"type": "line", "points": [[460, 690], [300, 960]], "at": 12.8, "dur": 0.35, "color": "brick"},
    {"type": "line", "points": [[460, 690], [620, 960]], "at": 13.2, "dur": 0.35, "color": "brick"},
    chip("FORBES", 460, 690, 9.62, primary=True),
    chip("Hiburan", 270, 830, 12.0),
    chip("Seni", 650, 830, 12.4),
    chip("Keuangan", 300, 960, 12.8),
    chip("Media Sosial", 620, 960, 13.2),
    source("data", "Asia Pasifik · edisi ke-11", 14.4),
]})

# 03 — Sejajar Singapura & Korea Selatan
scenes.append({"id": "s03-negara", "start": 15.4, "end": 21.9, "transition": "left", "elements": [
    kicker("JUMLAH WAKIL PER NEGARA", 15.6),
    head([[seg("Wakil ", 15.7), seg("terbanyak", 20.9, hl=21.1)]], 15.6, size=84),
    {"type": "bars", "x": 134, "y": 560, "w": 646, "max": 18, "items": [
        {"label": "Indonesia", "value": 18, "at": 16.4, "color": "yellow"},
        {"label": "Singapura", "value": 18, "at": 17.68, "color": "ink"},
        {"label": "Korea Selatan", "value": 18, "at": 18.62, "color": "ink"},
    ]},
    stamp("SEJAJAR", 640, 975, 19.5, rot=-5, size=44),
    source("data", "Forbes Asia, Mei 2026", 16.0),
]})

# 04 — Kenalan: 6 monogram
tiles = [("TA", "yellow"), ("NN", "brick"), ("ER", "mustard"), ("ET", "ink"), ("BG", "yellow"), ("NF", "brick")]
els = [kicker("KENALAN", 21.9),
       head([[seg("Kenalan dengan", 22.0)], [seg("perempuan-", 22.8)], [seg("perempuan muda", 23.4, hl=23.6)]], 21.9, size=80)]
for i, (ini, tone) in enumerate(tiles):
    els.append(portrait(ini, tone, 22.2 + i * 0.32, x=134 + (i % 3) * 220, y=700 + (i // 3) * 175, w=200, h=155, rot=(-2 if i % 2 else 2), size=74))
scenes.append({"id": "s04-kenalan", "start": 21.7, "end": 24.8, "transition": "up", "elements": els})

# 05 — Tiara Andini
scenes.append({"id": "s05-tiara", "start": 24.6, "end": 29.7, "transition": "right", "elements": [
    kicker("PROFIL 1 · MUSIK", 24.75),
    head([[seg("Tiara Andini", 26.1, hl=26.26)]], 24.8, size=88),
    portrait("TA", "yellow", 24.9),
    *fact("BIDANG", "Penyanyi", 510, 560, 25.5),
    *fact("KATEGORI FORBES", "Entertainment & Sports", 510, 680, 27.5, vsize=36),
    stamp("30 UNDER 30", 590, 1000, 28.4),
]})

# 06 — No Na
members = [("B", "Baila", 32.32), ("C", "Christy", 33.06), ("E", "Esther", 33.7), ("S", "Shazfa", 34.5)]
els = [kicker("PROFIL 2 · MUSIK", 29.7),
       head([[seg("No Na", 31.5, hl=31.66)]], 29.8, size=96),
       *fact("FORMAT", "Girl group", 510, 560, 31.0),
       *fact("KATEGORI FORBES", "Entertainment & Sports", 510, 680, 31.9, vsize=36)]
for i, (ini, nm, at) in enumerate(members):
    els.append(portrait(ini, ["brick", "yellow", "mustard", "ink"][i], at, x=110 + (i % 2) * 190, y=560 + (i // 2) * 190, w=175, h=175, rot=(-2 if i % 3 else 2), name=nm, size=72))
scenes.append({"id": "s06-nona", "start": 29.5, "end": 35.35, "transition": "up", "elements": els})

# 07 — Erika Richardo
scenes.append({"id": "s07-erika", "start": 35.2, "end": 44.2, "transition": "left", "elements": [
    kicker("PROFIL 3 · SENI VISUAL", 35.35),
    head([[seg("Erika Richardo", 38.2, hl=38.38)]], 35.4, size=80),
    portrait("ER", "mustard", 35.5),
    *fact("BIDANG", "Pelukis & kreator konten", 510, 545, 36.7, vsize=36),
    *fact("KATEGORI FORBES", "Social Media, Marketing & Advertising", 510, 690, 38.9, vsize=30),
    {"type": "lowerthird", "title": "Mural Garuda Indonesia", "sub": "salah satu karya yang disorot", "x": 134, "y": 955, "w": 646, "at": 41.9, "hlTitle": 42.7},
]})

# 08 — Eunike Tanzil
scenes.append({"id": "s08-eunike", "start": 44.0, "end": 48.85, "transition": "right", "elements": [
    kicker("PROFIL 4 · SENI", 44.15),
    head([[seg("Eunike Tanzil", 44.3, hl=44.45)]], 44.2, size=84),
    portrait("ET", "ink", 44.3),
    *fact("BIDANG", "Komposer & pianis", 510, 560, 45.5),
    {"type": "stat", "x": 510, "y": 690, "value": 27, "label": "tahun", "size": 120, "at": 47.2, "countDur": 0.5},
]})

# 09 — Brigitta Gunawan
scenes.append({"id": "s09-brigitta", "start": 48.7, "end": 58.3, "transition": "up", "elements": [
    kicker("PROFIL 5 · KELAUTAN", 48.85),
    head([[seg("Brigitta Gunawan", 50.65, hl=50.8)]], 48.9, size=74),
    portrait("BG", "yellow", 49.0),
    {"type": "stat", "x": 510, "y": 560, "value": 22, "label": "tahun", "size": 120, "at": 49.5, "countDur": 0.5},
    *fact("KAMPANYE", "30x30 Indonesia", 510, 735, 52.7, vsize=36),
    {"type": "lowerthird", "title": "Diverseas", "sub": "program edukasi laut", "x": 134, "y": 955, "w": 646, "at": 56.9, "hlTitle": 57.2},
]})

# 10 — Nisrina Firyal Fadhlannisa
scenes.append({"id": "s10-nisrina", "start": 58.1, "end": 65.0, "transition": "left", "elements": [
    kicker("PROFIL 6 · INVESTASI", 58.25),
    head([[seg("Nisrina Firyal", 59.9, hl=60.06)], [seg("Fadhlannisa", 60.8, hl=60.92)]], 58.3, size=72),
    portrait("NF", "brick", 58.4, y=590, h=340),
    *fact("BIDANG", "Investasi", 510, 590, 58.9),
    {"type": "stat", "x": 510, "y": 700, "value": 27, "label": "tahun", "size": 96, "at": 61.9, "countDur": 0.5},
    *fact("ORGANISASI", "Arsari Group", 510, 860, 63.6, vsize=36),
]})

# 11 — Twist: ±1 dari 4 penerima perempuan
scenes.append({"id": "s11-angka", "start": 64.8, "end": 71.9, "transition": "up", "elements": [
    kicker("SATU ANGKA LAGI", 64.95),
    head([[seg("Satu angka", 65.0)], [seg("yang perlu dicatat", 66.3, hl=66.62)]], 65.0, size=80, out=69.0),
    head([[seg("±1 dari 4", 69.1, hl=70.04, color="brick")], [seg("penerima perempuan", 70.6)]], 69.05, size=66),
    {"type": "waffle", "x": 168, "y": 640, "cols": 10, "rows": 4, "cell": 60, "gap": 16, "at": 67.2, "fill": 10, "fillAt": 69.5, "fillDur": 1.2},
    {"type": "text", "text": "tiap titik = 2,5% penerima", "x": 134, "y": 950, "w": 646, "size": 30, "font": "mono", "color": "muted", "at": 70.4},
    source("data", "Forbes Middle East, 2026", 67.4),
]})

# 12 — Penutup reflektif
words = [("panggung", 73.9, 300, 720), ("kanvas", 74.62, 640, 720), ("piano", 75.0, 300, 840), ("lautan", 76.3, 640, 840)]
els = [kicker("PENUTUP", 71.9),
       head([[seg("Jalannya", 71.9)], [seg("masih panjang.", 72.4)]], 71.9, size=88, out=76.7),
       head([[seg("Layak", 76.9)], [seg("diperhitungkan", 79.9, hl=80.14)], [seg("di Asia.", 80.8)]], 76.85, size=80)]
for w, at, x, y in words:
    els.append(chip(w, x, y, at))
for i, (ini, tone) in enumerate(tiles):
    els.append(portrait(ini, tone, 77.2 + i * 0.25, x=134 + i * 108, y=930, w=96, h=96, rot=0, size=40))
scenes.append({"id": "s12-penutup", "start": 71.7, "end": 81.95, "transition": "right", "elements": els})

# 13 — CTA + kartu akhir
scenes.append({"id": "s13-cta", "start": 81.8, "end": END, "transition": "up", "elements": [
    head([[seg("Siapa yang paling", 81.9)], [seg("menginspirasimu?", 82.4, hl=82.6)]], 81.9, size=80, y=430),
    {"type": "text", "text": "Tulis di kolom komentar", "x": 134, "y": 640, "w": 754, "size": 52, "font": "serif", "at": 84.0},
    {"type": "arrow", "points": [[700, 720], [700, 860]], "at": 84.4, "dur": 0.45, "color": "brick"},
    {"type": "rule", "x": 134, "y": 900, "w": 300, "at": 86.0},
    {"type": "text", "text": "@jasmerah1946", "x": 134, "y": 925, "w": 646, "size": 44, "font": "monoBold", "at": 86.2},
    {"type": "text", "text": "Sumber: Forbes 30 Under 30 Asia 2026 (rilis 27 Mei 2026), Forbes Middle East, dan pemberitaan media nasional.", "x": 134, "y": 995, "w": 646, "size": 28, "font": "mono", "color": "muted", "at": 86.6},
]})

captions = [
    ("Hampir 4.000 nominasi.", 0.0, 1.7), ("Hanya sekitar 300 yang terpilih.", 1.82, 4.9),
    ("Dan 18 di antaranya, dari Indonesia.", 5.04, 8.0), ("Setiap tahun, Forbes memilih anak muda", 8.32, 10.95),
    ("di bawah 30 tahun", 11.12, 12.5), ("yang dinilai paling berpengaruh di Asia-Pasifik.", 12.62, 15.3),
    ("Tahun ini, Indonesia sejajar", 15.54, 17.4), ("dengan Singapura dan Korea Selatan", 17.44, 19.4),
    ("sebagai negara dengan wakil terbanyak.", 19.48, 21.6), ("Kita kenalan dengan perempuan-perempuan mudanya.", 21.88, 24.5),
    ("Di panggung musik, ada Tiara Andini,", 24.68, 27.0), ("di kategori Hiburan dan Olahraga.", 27.12, 29.5),
    ("Di daftar yang sama, girl group No Na:", 29.6, 32.2), ("Baila, Christy, Esther, dan Shazfa.", 32.32, 35.1),
    ("Dari dunia visual, pelukis dan kreator konten", 35.24, 38.3), ("Erika Richardo.", 38.38, 39.8),
    ("Salah satu karyanya yang disorot:", 39.92, 42.0), ("mural untuk Garuda Indonesia.", 42.14, 43.9),
    ("Lalu Eunike Tanzil, komposer dan pianis", 44.1, 46.7), ("berusia 27 tahun.", 46.76, 48.6),
    ("Di usia 22, Brigitta Gunawan", 48.72, 51.6), ("menggerakkan kampanye 30x30 Indonesia", 51.68, 55.0),
    ("dan program edukasi laut Diverseas.", 55.12, 58.0), ("Dan di dunia investasi, Nisrina Firyal Fadhlannisa,", 58.16, 61.9),
    ("27 tahun, dari Arsari Group.", 62.04, 64.8), ("Tapi ada satu angka yang perlu dicatat:", 64.9, 67.1),
    ("dari seluruh penerima tahun ini,", 67.2, 69.1), ("hanya sekitar seperempat yang perempuan.", 69.16, 71.6),
    ("Jalannya masih panjang.", 71.76, 73.0), ("Tapi dari panggung, kanvas, piano, sampai lautan,", 73.1, 76.8),
    ("mereka membuktikan bahwa perempuan muda Indonesia", 76.86, 79.4), ("layak diperhitungkan di Asia.", 79.44, 81.7),
    ("Siapa yang paling menginspirasimu?", 81.82, 84.0), ("Tulis di kolom komentar.", 84.06, 86.0),
]

board = {
    "meta": {
        "title": "Perempuan Muda Indonesia di Forbes 30 Under 30 Asia 2026",
        "handle": "@jasmerah1946",
        "ghostText": "30U30",
        "width": 1080, "height": 1920, "fps": 30,
        "duration": round(END * K, 2),
        "vo": "audio/vo-guide.wav",
        "bed": "audio/bed-music-sfx.wav",
        "safe": {"top": 288, "bottom": 1248, "left": 120, "right": 888, "rightLow": 780, "lowFrom": 840},
    },
    "captions": [{"t": t, "s": s, "e": e} for t, s, e in captions],
    "scenes": scenes,
}
out = scale(board)
out["meta"]["duration"] = round(END * K, 2)
(ROOT / "data/storyboard.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(f"storyboard: {len(scenes)} scene, durasi {out['meta']['duration']} dtk")
