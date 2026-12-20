# Catatan proyek konten

- Watermark semua video dan gambar baru: `IG: @mau.tau.semua` (menggantikan @w4hy03, berlaku mulai video MCB).
- Host karakter: Tau, referensi `mcb-explainer/ref/character_sheet_tau.png`.

## Penempatan & arah hadap Tau (berlaku mulai video setelah "token listrik")
- Tau harus MENGHADAP objek yang sedang dijelaskan: objek di kiri Tau → Tau menghadap kiri, objek di kanan → menghadap kanan.
  Pakai prop `face="l" | "r"` di `TauSprite` (lihat `token-explainer/src/tauSprite.tsx`, tabel `FACE`): pose dicerminkan otomatis.
  Sebagian besar pose asli menoleh ke KANAN layar; `menganalisis` & `terkejut` ke kiri; `netral`, `senang`, `antusias`, `frustrasi` lurus ke depan.
- Jangan monoton objek selalu di kiri: selang-seling per adegan — Tau di kanan/objek di kiri, lalu Tau di kiri/objek di kanan.
  Arah hadap ikut berganti tiap kali sisi objek berganti.
- Tetap: Tau tidak boleh menutupi objek, teks tidak boleh tumpang tindih.
- Berlaku juga untuk GAMBAR COVER: posisi Tau di cover jangan selalu di kanan. Selang-seling antar video
  (cover token listrik & rice cooker = Tau di kanan → cover video berikutnya Tau di KIRI, lalu kanan, dst.).
  Tau di cover juga harus menghadap objek utama (pakai `face`, pose dicerminkan bila perlu).
- Tau BOLEH tampil setengah badan (pinggang ke atas), tidak harus seluruh tubuh, supaya layar lebih fokus ke objek.
  Caranya: turunkan posisi Tau sehingga kaki keluar dari bawah frame (mis. `pos` y negatif / kamera Tau lebih dekat),
  dan atur skalanya supaya kepala & tangan tetap terlihat jelas.
  Boleh dicampur per adegan: setengah badan saat objek butuh ruang besar (close-up), seluruh tubuh saat pembukaan/penutup.
  Pastikan bagian yang terpotong rapi di tepi bawah, tidak tertutup caption secara janggal.

## Gerak & ukuran Tau (berlaku mulai video "7 level kesadaran")
- Tau TENANG: tanpa getar, napas, pantulan, atau miring mengikuti suara. Hanya mulut yang bergerak saat bicara (`tauSprite.tsx` versi `level-explainer`).
- Tau JANGAN terlalu besar supaya fokus penonton ke objek: seluruh badan `scale≈0.62`, setengah badan `scale≈0.8` dengan `pos y≈-0.3`; cover `scale≈0.68`.

## Caption & efek objek (berlaku mulai video "7 level kesadaran")
- Caption KARAOKE: kata yang sedang diucapkan disorot (latar oranye, sedikit membesar) mengikuti suara; kata yang sudah diucap putih, yang belum redup.
  Data waktu per kata ada di `captions.json` (`w`), dibuat oleh `naskah/align.py`; komponen `Captions` di `src/fx.tsx`.
- Objek penting (chip, emoji, kartu, meter, ponsel, label level) muncul dengan efek sinematik `Cine` (`src/cine.tsx`):
  fokus blur→tajam, overshoot, kilau cahaya, sapuan cahaya, percikan bintang. Antar adegan: light-leak hangat + push-in pelan.
  Menara 3D naik lantai demi lantai; otak berputar masuk.

## Ekspresi Tau harus presisi dengan isi kalimat
Pilih pose per kalimat/frasa (bukan per adegan), dan ganti tepat di kata kuncinya. Panduan:
- Mengenalkan/menyapa, menutup: `senyum`, `senang`; ajakan/CTA semangat: `antusias`.
- Bertanya ke penonton / membuka misteri: `penasaran`; heran sesuatu tidak masuk akal: `bingung`.
- Menimbang, "kalau...?", pengandaian: `berpikir`; ragu/kurang yakin: `ragu`.
- Menjelaskan detail teknis / mengamati objek: `menganalisis`.
- "Nah, ternyata...", "jadi intinya", poin kunci: `menemukan-ide`; tips bernomor: `menemukan-ide` (bukan `senyum`).
- Penonton baru paham / "oh, begitu": `oh-begitu`; fakta mengesankan (jutaan, canggih): `kagum` / `takjub`.
- Kejutan/fakta tak terduga: `terkejut`.
- Bahaya, kesalahan, akibat buruk (ditolak, salah nomor, padam, korslet): `khawatir`, `takut`, `kecewa`, atau `frustrasi` — JANGAN `tertawa`/`senang`.
- Masalah selesai / aman: `lega`. `tertawa` hanya untuk hal yang memang lucu.
- `netral` hanya untuk jeda/transisi, bukan saat menjelaskan.

## Naskah VO
- Setiap membuat/mengubah naskah VO, SELALU tampilkan naskah lengkapnya di chat (dalam blok kode agar mudah disalin),
  termasuk versi untuk TTS (`vo_google_ai_studio.txt`: instruksi gaya + teks), bukan hanya menyebut lokasi filenya.
