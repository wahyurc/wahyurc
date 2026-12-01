# Storyboard: Perempuan Muda Indonesia di Forbes 30 Under 30 Asia 2026

1080 × 1920 · 30 fps · ±87 detik (VO ±79,5 dtk + kartu akhir) · gaya Vox explainer, sama dengan video Amarasi.
Timing berasal dari timestamp per kata **VO panduan (TTS)** di `data/vo-words.guide.json`. Sumber data: `scripts/build_storyboard.py` → `data/storyboard.json`.

| # | Waktu | VO | Visual & teks | Gerak / elemen |
|---|---|---|---|---|
| 01 | 0:00–0:08 | "Hampir 4.000 nominasi… 18 dari Indonesia" | Corong angka **±4.000** nominasi → **±300** terpilih → **18** dari Indonesia | Angka menghitung naik, stabilo kuning + dentuman pada "18" |
| 02 | 0:07–0:15 | "Setiap tahun, Forbes memilih…" | **Di bawah 30 tahun / paling berpengaruh** + diagram FORBES → Hiburan, Seni, Keuangan, Media Sosial | Garis jaringan tergambar, label DATA "Asia Pasifik · edisi ke-11" |
| 03 | 0:14–0:20 | "Indonesia sejajar dengan Singapura dan Korea Selatan" | Grafik batang 18 – 18 – 18, **Wakil terbanyak** | Batang tumbuh saat nama negara disebut, stempel SEJAJAR |
| 04 | 0:20–0:23 | "Kita kenalan dengan perempuan-perempuan mudanya" | 6 kartu monogram (TA, NN, ER, ET, BG, NF) | Kartu muncul bergiliran |
| 05 | 0:23–0:27 | Tiara Andini | Profil: monogram TA, Bidang: Penyanyi, Kategori: Entertainment & Sports | Stempel 30 UNDER 30 |
| 06 | 0:27–0:33 | No Na | Girl group, 4 kartu anggota (Baila, Christy, Esther, Shazfa) | Kartu anggota muncul saat namanya disebut |
| 07 | 0:33–0:41 | Erika Richardo | Pelukis & kreator konten, kategori Social Media, Marketing & Advertising | Lower-third **Mural Garuda Indonesia** |
| 08 | 0:41–0:45 | Eunike Tanzil | Komposer & pianis, angka **27** tahun | Angka menghitung naik |
| 09 | 0:45–0:54 | Brigitta Gunawan | **22** tahun, kampanye 30x30 Indonesia | Lower-third **Diverseas · program edukasi laut** |
| 10 | 0:54–1:00 | Nisrina Firyal Fadhlannisa | Investasi, **27** tahun, Arsari Group | |
| 11 | 1:00–1:07 | "Hanya sekitar seperempat yang perempuan" | Grafik titik 40 lingkaran, 10 terisi oranye = **±1 dari 4** | Titik terisi satu per satu; label DATA Forbes Middle East |
| 12 | 1:06–1:16 | "Jalannya masih panjang… layak diperhitungkan di Asia" | Chip panggung · kanvas · piano · lautan, deret 6 monogram | |
| 13 | 1:16–1:27 | "Siapa yang paling menginspirasimu?" | CTA komentar + @jasmerah1946 + sumber | Panah ke bawah |

## Kenapa monogram, bukan foto?
Belum ada foto resmi berlisensi untuk keenam tokoh. Kartu monogram dirancang agar video tetap layak tayang tanpa foto.
Untuk memakai foto: taruh file di `assets/img/` lalu isi parameter `photo=` pada `portrait(...)` di `scripts/build_storyboard.py`
(mis. `portrait("TA", "yellow", 24.9, photo="img/tiara-andini.jpg")`), dan tambahkan label sumber dengan `source(...)` di bawah kartu.

## Mengganti VO panduan dengan VO final
1. Simpan VO final sebagai `assets/audio/vo-final.wav`, ubah `"vo"` di `build_storyboard.py`.
2. Transkripsi ulang per kata (faster-whisper, seperti proyek Amarasi), perbarui angka waktu di `build_storyboard.py`, set `K = 1.0`.
3. `python3 scripts/build_storyboard.py && python3 scripts/make_bed.py && bash scripts/render-all.sh`
   (render otomatis berhenti bila audit tata letak menemukan teks tertutup atau keluar safe-zone).
