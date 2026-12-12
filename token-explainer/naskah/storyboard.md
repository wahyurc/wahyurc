# Storyboard — "Token listrik cuma 20 angka, kok bisa ngisi meteran?"
Seri "Listrik di Rumah" eps. 2 · 1080×1920 · ±130 detik · palet sama dengan video MCB (merah #c62828, navy #1f2937, kuning #ffb703, teal #2a9d8f, latar #eef1f5) · watermark `IG: @mau.tau.semua`.
Tau memakai 20 pose baru di `tau-hyperframes/assets/pose/`. Tau selalu berdiri di samping objek dan tidak boleh menutupi objek yang sedang dijelaskan.

| # | Bagian | Visual 3D | Pose Tau |
|---|---|---|---|
| 1 | Hook | Struk token dengan 20 digit, jari mengetik di keypad meteran prabayar, angka kWh di LCD naik. Meteran tanpa kabel internet (ikon wifi dicoret). | netral → antusias (tit tit) → bingung ("Kok bisa?") |
| 2 | Intro | Tau melambai, meteran dibelah dan memperlihatkan chip | senang → menunjuk (pakai menemukan-ide) |
| 3 | Pesan rahasia | 20 digit berubah jadi amplop terkunci. Di dalamnya ada 3 kartu: kWh, cap waktu (jam), kode pengecek (✓) | menganalisis → penasaran |
| 4 | Kunci unik | Gembok di amplop dan kunci kembar di dalam chip meteran (label "nomor meter"), garis putus dari nomor meter ke kunci | berpikir → oh-begitu |
| 5 | Meter membuka | Angka diketik, gembok terbuka di chip, kode pengecek hijau "COCOK", saldo kWh bertambah | penasaran → kagum |
| 6 | Meteran tetangga | Meteran kedua dengan kunci beda, isi amplop jadi acak, layar "REJECT" | ragu → tertawa (Ditolak) |
| 7 | Dipakai dua kali | Buku catatan cap waktu di chip, token sama masuk lagi, cap waktu sudah tercentang, ditolak | berpikir → terkejut |
| 8 | STS | Panah satu arah: HP/struk → meteran. Banyak meteran kecil di globe (banyak negara) | takjub → oh-begitu |
| 9 | Tips | Daftar 1–3: nomor meter (struk vs meteran), simpan token, meteran bunyi tit-tit dengan kWh merah | menunjuk (menemukan-ide), khawatir (kWh menipis), lega |
| 10 | Penutup | Amplop terkunci dengan satu kunci yang hanya cocok di satu meteran | senyum |
| 11 | CTA | Pill "token berapa?" · "kirim ke teman" · "+ Follow" | antusias → senang |

Catatan fakta (sudah dicek):
- Token STS berisi data 66 bit (kelas, TID = menit sejak tanggal dasar, jumlah, CRC 16 bit), dienkripsi, lalu ditulis sebagai 20 digit.
- Kunci dekoder setiap meteran dibuat dari nomor meter (PAN), kode grup suplai, indeks tarif, dan revisi kunci (DKGA).
- TID mencegah token dipakai ulang.
- Token salah memunculkan "Salah/Reject" di meteran.
- Menurut PLN, token yang belum dimasukkan tidak punya masa kedaluwarsa. Naskah hanya bilang "simpan sampai berhasil masuk", tanpa klaim tambahan.
