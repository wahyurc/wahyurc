# Pose seluruh badan Tau (20 ekspresi), versi dipertajam

Sumber: lembar pose yang diunggah (lembar 1774×887 untuk semua pose, dan lembar 5 figur besar untuk netral sampai antusias). Prosesnya:
1. Setiap figur dipotong berdasarkan alpha. Ikon di dekatnya (bintang, tanda tanya, lampu, kilat) ikut dalam potongan.
2. Sisa warna di area transparan dibersihkan.
3. Gambar dipertajam 4× dengan Real-ESRGAN x4plus (ONNX). Skripnya `tools/tau_up.py`.

- Tinggi figur sekitar 1600 px. Skala antarpose sama, jadi pose jongkok (takut) memang lebih pendek.
- Ada padding transparan 24 px di semua sisi, jadi telapak sepatu berada 24 px di atas tepi bawah.
- Ukuran tiap file ada di `pose.json`.
- Layak dipakai sampai tinggi sekitar 1300 px di video 1080×1920.

Daftar pose: netral, senyum, senang, tertawa, antusias, penasaran, berpikir, menganalisis, menemukan-ide, oh-begitu, terkejut, kagum, takjub, khawatir, takut, bingung, ragu, kecewa, frustrasi, lega.
