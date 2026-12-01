# Perempuan Muda Indonesia di Forbes 30 Under 30 Asia 2026

Video explainer vertikal (Remotion + HyperFrames) untuk @jasmerah1946. Mesinnya sama dengan `../amarasi-vox`,
ditambah elemen `portrait` (kartu monogram/foto), `stat` (angka menghitung), `bars` (grafik batang), dan `waffle` (grafik titik).

- Naskah: [`NARASI.md`](NARASI.md) · Storyboard: [`STORYBOARD.md`](STORYBOARD.md)
- Data storyboard dibangun oleh `scripts/build_storyboard.py` (jangan edit `data/storyboard.json` langsung)
- **VO di `assets/audio/vo-guide.wav` adalah suara panduan TTS**, hanya untuk timing. Ganti dengan VO final sebelum publikasi.

```bash
npm install
python3 scripts/build_storyboard.py      # storyboard → data/storyboard.json
python3 scripts/make_bed.py              # musik + SFX tersinkron
node scripts/audit-layout.cjs            # audit tata letak
bash scripts/render-all.sh               # audit → Remotion → HyperFrames → -14 LUFS
```
