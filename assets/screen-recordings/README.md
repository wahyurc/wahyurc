# Screen recordings (JasaBeta)

| File | Isi | Durasi | Dipakai untuk |
|---|---|---|---|
| `jasabeta-berita.mp4` | Rekaman layar HP: buka jasabeta.id/berita, scroll kategori, berita terbaru, dan daftar berita (19 Des 2026) | 14,4 detik, 1220×2712, HEVC | Scene CTA penutup "Akses jasabeta.id/berita" |

Catatan pemakaian: ekstrak frame dengan
`ffmpeg -i jasabeta-berita.mp4 -vf "fps=30,scale=440:-2" -q:v 3 recb/r%04d.jpg`
lalu tampilkan di dalam bingkai HP (392×872) pada scene CTA.
