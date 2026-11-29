# Kerajaan Amarasi: Vox-style Explainer (9:16)

Video explainer vertikal 1080×1920, 30 fps, 90 detik untuk @jasmerah1946. Ada dua implementasi yang menghasilkan
video yang sama dari **satu storyboard** (`data/storyboard.json`):

| Versi | Teknologi | Lokasi | Output |
|---|---|---|---|
| Remotion | React + TypeScript | `src/` | `out/amarasi-remotion.mp4` |
| HyperFrames | HTML + GSAP (dibuat oleh generator) | `hyperframes/` | `out/amarasi-hyperframes.mp4` |

Storyboard dan timing lengkapnya (Tahap 1) ada di [`STORYBOARD.md`](STORYBOARD.md). Naskah sumber ada di [`NASKAH.md`](NASKAH.md).

## Struktur

```
assets/            gambar (img/), VO + musik/SFX (audio/), font lokal (fonts/)
data/storyboard.json   scene, elemen, waktu (detik absolut), subtitle
data/vo-words.whisper.json   timestamp per kata hasil transkripsi VO
lib/geom.mjs       geometri bersama (lingkaran coretan tangan, panah, tepi sobekan)
src/               komposisi Remotion (Video.tsx, el/Elements.tsx, theme.ts)
scripts/make_bed.py          membuat musik + efek suara tersinkron
scripts/build-hyperframes.mjs  generator proyek HyperFrames dari storyboard
scripts/stills.mjs + sheet.py  render frame uji & contact sheet
```

## Menjalankan

Kebutuhan: Node 18+ (diuji pada 22), FFmpeg, dan Python 3 + numpy (hanya untuk membuat ulang audio latar).

```bash
cd amarasi-vox
npm install

# (opsional) buat ulang musik + SFX bila timing storyboard diubah
python3 scripts/make_bed.py

# --- Remotion ---
npm run studio                       # preview interaktif di browser
npm run render                       # → out/amarasi-remotion.mp4
# atau dengan kualitas eksplisit:
npx remotion render src/index.ts Amarasi out/amarasi-remotion.mp4 --codec=h264 --crf=20 --audio-codec=aac

# --- HyperFrames ---
npm run hf:build                     # generate hyperframes/index.html + compositions/ + assets/
cd hyperframes
npx hyperframes check                # lint + layout/safe-zone audit
npx hyperframes preview              # preview di Studio
npx hyperframes render -o ../out/amarasi-hyperframes.mp4

# audit tata letak (teks tertutup gambar, bertumpuk, keluar safe-zone, menabrak subtitle)
node scripts/audit-layout.cjs

# atau semuanya sekaligus (audit → Remotion → HyperFrames → normalisasi -14 LUFS)
bash scripts/render-all.sh
```

Jika Remotion tidak bisa mengunduh Chrome (jaringan tertutup), arahkan ke Chrome/Chromium lokal:
`REMOTION_BROWSER=/path/ke/chrome-headless-shell npm run render`.

## Mengedit

- **Ubah teks, timing, posisi, atau gambar**: edit `data/storyboard.json`. Semua waktu memakai detik absolut dari awal video.
  Setelah itu jalankan `python3 scripts/make_bed.py` (agar SFX ikut bergeser) dan `npm run hf:build`.
- **Ganti VO**: timpa `assets/audio/vo-amarasi.wav`, lalu transkripsi ulang untuk mendapatkan timestamp kata,
  sesuaikan `captions` dan waktu `at`/`hl` di storyboard.
- Tipe elemen yang tersedia: `photo`, `map`, `card`, `kicker`, `headline` (per segmen: `at`, `hl` = highlighter, `strike`),
  `year`, `text`, `typewriter`, `stamp`, `circle`, `line`, `arrow`, `node`, `tag`, `lowerthird`, `compass`, `rule`,
  `source` (label ARSIP/ILUSTRASI/FOTO MODERN/SKEMA yang diletakkan di luar gambar: `kind`, `text`, `x`, `y`, `align`).

## Desain (Vox DNA)

- Kertas off-white `#F4F1EA` dengan tekstur kertas tua dan dot-grid; tinta `#1A1A1A`; highlighter `#FFE600`;
  oranye bata `#E65100`; selotip mustard `#E5C158` dari naskah.
- Inter 900 untuk kata kunci, Playfair Display italic untuk subtitle/kutipan, Space Mono untuk label arsip.
- Kurva gerak `cubic-bezier(0.22, 1, 0.36, 1)`. Pergantian scene berupa lembar kertas yang meluncur masuk,
  scene lama mengecil dan meredup. Ada transisi sobekan kertas ke era abad ke-20.
- Kamera 2.5D: push-in 3,5% per scene, parallax per foto (`depth`), Ken Burns di dalam bingkai.

## Catatan akurasi (cek sebelum publikasi)

- Label di layar membedakan **ARSIP**, **ILUSTRASI**, **FOTO MODERN**, dan **SKEMA**.
- Gravur kapal di scene VOC adalah "De Reede van Batavia" (Batavia, bukan Kupang), dan labelnya menyebut begitu.
- Foto konferensi 1946 diberi label netral. Identifikasi acara (misalnya Konferensi Malino/Denpasar) dan kehadiran
  H.A. Koroh belum diverifikasi, jadi tidak diklaim.
- Posisi Baun, Buraen, dan Oekabiti sengaja dibuat skematis, tanpa tanggal perpindahan.
- Lingkaran "area Amarasi" di peta Flinders adalah perkiraan visual.
- Atribusi CC BY-SA 3.0 untuk foto Wereldmuseum/Tropenmuseum ada di kartu penutup. Periksa ulang halaman sumber
  tiap berkas, terutama gambar yang sumbernya belum tercatat (foto bangsawan, keluarga, tenun modern, gravur).
- Aset `rumah-kolonial-modern.jpg` tidak dipakai karena identitas lokasinya belum jelas.
