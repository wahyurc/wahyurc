"""Membuat 5 PNG transparan PLACEHOLDER untuk tau-pose-video/assets/.

Hanya untuk uji tata letak. Timpa dengan render 3D asli bernama sama:
char-senyum.png, char-penasaran.png, char-mikir.png, char-terkejut.png, char-menunjuk.png
Ukuran placeholder 800x1200 (rasio 2:3), kaki menyentuh tepi bawah gambar.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "tau-pose-video" / "assets"
W, H = 800, 1200
RED, RED_D, KHAKI, SKIN, HAIR = (184, 37, 42, 255), (138, 23, 27, 255), (166, 123, 86, 255), (244, 184, 150, 255), (43, 24, 16, 255)

try:
    FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 44)
    FONT_S = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30)
except OSError:
    FONT = FONT_S = ImageFont.load_default()

# (nama, arm kiri layar, arm kanan layar) — titik ujung tangan
POSES = {
    "senyum": [(250, 560, 140, 320), (550, 560, 600, 860)],     # melambai
    "penasaran": [(250, 560, 230, 860), (550, 560, 470, 400)],  # tangan di dagu
    "mikir": [(250, 560, 230, 860), (550, 560, 520, 300)],      # jari di pelipis
    "terkejut": [(250, 560, 150, 360), (550, 560, 650, 360)],   # dua tangan naik
    "menunjuk": [(250, 560, 90, 230), (550, 560, 570, 860)],    # menunjuk kiri-atas
}

OUT.mkdir(parents=True, exist_ok=True)
for name, arms in POSES.items():
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((300, 1110, 390, 1196), 30, fill=(200, 40, 45, 255))   # sepatu
    d.rounded_rectangle((410, 1110, 500, 1196), 30, fill=(200, 40, 45, 255))
    d.rounded_rectangle((300, 820, 395, 1120), 30, fill=KHAKI)                 # celana
    d.rounded_rectangle((405, 820, 500, 1120), 30, fill=KHAKI)
    for x0, y0, x1, y1 in arms:                                                # lengan
        d.line((x0, y0, x1, y1), fill=RED_D, width=70)
        d.ellipse((x1 - 34, y1 - 34, x1 + 34, y1 + 34), fill=SKIN)
    d.rounded_rectangle((250, 500, 550, 870), 70, fill=RED)                    # hoodie
    d.ellipse((265, 170, 535, 470), fill=SKIN)                                 # kepala
    d.pieslice((250, 130, 550, 400), 180, 360, fill=HAIR)                      # rambut
    d.rounded_rectangle((120, 610, 680, 760), 24, fill=(22, 34, 56, 230))
    d.text((400, 655), "PLACEHOLDER", font=FONT, fill=(245, 184, 46, 255), anchor="mm")
    d.text((400, 715), f"char-{name}.png", font=FONT_S, fill=(255, 255, 255, 255), anchor="mm")
    im.save(OUT / f"char-{name}.png")
    print("wrote", OUT / f"char-{name}.png")
