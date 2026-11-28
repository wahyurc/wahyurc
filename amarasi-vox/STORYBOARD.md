# Tahap 1: Storyboard & Timing (Vox Explainer, 9:16)

**Kerajaan Amarasi dan Raja-Raja di Timor**, produksi @jasmerah1946
1080 × 1920 · 30 fps · 90 detik (VO 77,96 dtk + penutup ±12 dtk)

Timing diambil dari **timestamp per kata** hasil transkripsi VO (faster-whisper, `data/vo-words.whisper.json`),
lalu dicek manual terhadap naskah. Highlighter, stempel, dan label muncul tepat saat katanya diucapkan.
Satu-satunya sumber kebenaran adalah `data/storyboard.json`. Remotion dan HyperFrames sama-sama membaca file ini.

| # | Waktu | VO (kata kunci → detik) | Aset gambar | Teks / kinetic typography | Gerak & elemen pendukung |
|---|---|---|---|---|---|
| 01 | 00:00–00:03 | "1751." (0,80) | Tekstur kertas | Kicker `PULAU TIMOR · ABAD KE-18`; angka **1751** raksasa (330 px) dengan highlighter kuning di 0,75 | Frame 0 sudah berisi angka (hook/thumbnail), dentuman rendah |
| 02 | 00:03–00:10 | Banteo (3,12), Pahluman (3,84), Amarasi (5,22), Belanda (6,66), "titik balik" (7,94) | `gravur-pertempuran.jpg` · **ILUSTRASI** | `Banteo–` / `Pahluman` (highlight per kata), `Amarasi vs Belanda` | Kertas naik dari bawah, Ken Burns 1,05→1,2, lingkaran coretan tangan di titik bentrokan, stempel **TITIK BALIK** |
| 03 | 00:10–00:13 | "barat daya" (10,68), "Pulau Timor" (11,42) | `peta-timor-flinders-1803.jpg` · **ARSIP** | `Barat daya` / `Pulau Timor` | Kamera peta zoom 0,85×→2,6× ke barat daya Timor, pin Kupang, lingkaran area Amarasi, label `BARAT DAYA TIMOR` |
| 04 | 00:13–00:15 | "usif" (13,76) | `raja-amarasi-prajurit.jpg` · **ARSIP** (Wereldmuseum, sebelum 1910) | `Dipimpin para` / **usif** | Lower-third `USIF: sebutan raja/penguasa dalam bahasa Dawan` |
| 05 | 00:15–00:23 | "asal-usul" (16,12), "Nai Rasi" (19,94), "pohon rasi" (22,32) | `gravur-makam-raja-taybeno.jpg` (dicrop ke pohon) · **ILUSTRASI** | Beat 1 `Kisah asal-usul`; beat 2 `Bayi bernama` / **Nai Rasi** | Stempel **TRADISI LISAN**, lingkaran kuning di pohon, tag `pohon rasi` |
| 06 | 00:23–00:29 | "berpindah" (25,06), Baun (26,00), Buraen (26,78), Oekabiti (27,54) | Kartu peta grid · **SKEMA** | `Pusat kerajaan` / **berpindah** | Titik Baun, Buraen, dan Oekabiti muncul saat diucapkan, digabung garis putus-putus. **Tanpa tanggal**, label "Peta skematis · tanpa skala" |
| 07 | 00:29–00:32 | "satu-satunya" (29,80) | `bangsawan-hiasan-koin.jpg`, `raja-duduk-pejabat-belanda.jpg` · **ARSIP** | `Bukan` / **satu-satunya** / `pusat kuasa` | Dua foto kolase miring (−2,5° / +2°), parallax beda kedalaman |
| 08 | 00:32–00:38 | Sonbai (31,82), Amanuban (32,82), Amanatun (33,70), "wilayah" (35,88), "aliansi" (36,82) | `peta-residentie-timor-1860.jpg` (latar pudar) · **ARSIP** | Node `AMARASI` + chip `SONBAI`, `AMANUBAN`, `AMANATUN`, `& lainnya`; **wilayah & aliansi** | Diagram jaringan: garis oranye bata tergambar ke tiap kerajaan tepat saat namanya disebut |
| 09 | 00:38–00:43 | "cendana" (39,58), pesisir (41,08), pedalaman (41,78) | Peta Flinders · **ARSIP** + `gravur-kapal-pelabuhan.jpg` · **ILUSTRASI** | `Jalur` / **kayu cendana** | Rute panah dari pesisir Kupang ke pedalaman tergambar 1,8 dtk, label PESISIR/PEDALAMAN, foto kapal ditempel selotip mustard |
| 10 | 00:43–00:47 | VOC (43,66), Kupang (44,62), ketegangan (45,38) | `gravur-reede-batavia.jpg` · **ILUSTRASI** (berlabel "De Reede van Batavia", bukan Kupang) | **VOC** di / **Kupang** | Stempel **KETEGANGAN** |
| 11 | 00:47–00:52 | "1749" (47,66), "Perang Penfui" (50,02) | Kartu gaya koran + `gravur-pertempuran-crop.jpg` · **ILUSTRASI** | `— CATATAN PERISTIWA —`, **1749**, `PERANG PENFUI`, **mengguncang** Timor | Headline koran, dentuman rendah di 1749 |
| 12 | 00:52–00:59 | "dua tahun" (52,80), Don Alfonso (54,86), kalah (55,68), "terus berlanjut" (58,16) | `gravur-pertempuran.jpg` (grade gelap) · **ILUSTRASI** | **1751** kembali → `Perlawanan` / **terus berlanjut** | Lower-third `Raja Don Alfonso: pasukannya kalah di Pahluman, 1751`, ditutup transisi **sobekan kertas** |
| 13 | 00:59–01:09 | 1926 (60,28), 1951 (62,14), Koroh (64,26), "kemerdekaan" (67,88) | `konferensi-1946.jpg` · **ARSIP** | `1926` *hingga* **1951** → efek mesin ketik *Hendrik Arnold Koroh* | Tidak ada potret Koroh terverifikasi, jadi tokoh disajikan lewat tipografi. Foto konferensi hanya berlabel "Suasana konferensi, 1946" tanpa klaim Koroh ada di foto. Lower-third **Kemerdekaan Indonesia** |
| 14 | 01:09–01:13 | "swapraja" (71,14), "dihapus" (72,22) | `meja-arsip-ilustrasi.jpg` · **ILUSTRASI** | **SWAPRAJA** dicoret garis oranye | Stempel besar **DIHAPUS** |
| 15 | 01:13–01:18 | usif (73,84), adat (74,94), ingatan (75,48) | `keluarga-bangsawan-timor.jpg` · **ARSIP**, `tenun-amarasi-modern.jpg` · **FOTO MODERN** | `Warisan para` **usif** / **adat** & **ingatan** | Tempo melambat, kolase dua foto |
| 16 | 01:18–01:30 | Tanpa VO (musik + angin) | Tekstur kertas | `KERAJAAN` **AMARASI**, *Jejak para usif di Pulau Timor*, kutipan penutup, `@jasmerah1946`, kredit sumber | Garis aksen tergambar, kredit muncul di 83 dtk |

## Aturan layout (safe zone Reels/TikTok/Shorts)

- Semua teks: x 120 sampai 888 px (di bawah y 840 dipersempit ke 780 karena tombol aksi kanan), y 288 sampai 1248 px.
- Subtitle: panel gading di dasar safe zone (bawah = 1240 px, lebar maks 660 px, Playfair Display italic 42 px, 1–2 baris, `text-wrap: balance`).
- Watermark `@jasmerah1946` di tengah atas (y 296), kecil, opasitas 55%.
- Area di bawah 1248 px hanya berisi dekorasi: foto utama scene diulang sebagai "ghost" grayscale pudar.
- Setiap gambar diberi label sumber (**ARSIP**, **ILUSTRASI**, **FOTO MODERN**, **SKEMA**) yang diletakkan **di luar gambar**, menempel di bawah bingkai (y 1040), atau di atas bingkai bila ruang bawah dipakai subtitle (peta latar scene 08, strip gravur di kartu koran scene 11, foto keluarga scene 15). Label tidak menutupi isi gambar.

## Audio

- `assets/audio/vo-amarasi.wav`: VO asli (77,96 dtk).
- `assets/audio/bed-music-sfx.wav`: dibuat oleh `scripts/make_bed.py`. Isinya pad ambient Dm–B♭–F–C sekitar −27 dB, desir kertas di tiap transisi, bunyi cap pada stempel, dentuman rendah pada 1749/1751, ketukan mesin ketik, goresan pena saat coretan digambar, dan angin di pembuka/penutup. Semua bunyi disintesis, jadi bebas hak cipta.
