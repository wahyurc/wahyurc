# Screen recordings (JasaBeta)

| File | Isi | Durasi | Dipakai untuk |
|---|---|---|---|
| `jasabeta-berita.mp4` | Rekaman 19 Des 2026: buka jasabeta.id/berita, kategori, berita terbaru, daftar berita (termasuk artikel SNT 10 Kupang di ±6 dtk) | 14,4 dtk | Scene CTA "Akses jasabeta.id/berita" |
| `jasabeta-berita-v2.mp4` | Rekaman 23 Des 2026: halaman jasabeta.id/berita → kategori → headline → daftar berita (0–8 dtk), lalu membuka satu artikel (±11 dtk ke atas) | 16,8 dtk | Scene CTA berita (pakai 0–7 dtk) |
| `jasabeta-pasang-jasa.mp4` | Rekaman 23 Des 2026: beranda jasabeta.id, tombol "+ Pasang iklan" terlihat di ±1 dtk, lalu scroll daftar jasa | 10,0 dtk | Scene CTA "Pasang jasamu di jasabeta.id" |

Semua: 1220×2712, HEVC, dari HP.

Cara pakai di pipeline video:
`ffmpeg -i <file>.mp4 -vf "fps=30,scale=440:-2" -q:v 3 recX/r%04d.jpg`
lalu tampilkan di dalam bingkai HP (392×872) lewat overlay `<img>` per frame.
