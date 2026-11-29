#!/usr/bin/env bash
# Render kedua versi secara berurutan. REMOTION_BROWSER opsional (path Chrome lokal).
set -e
cd "$(dirname "$0")/.."
mkdir -p out
# Berhenti bila ada teks tertutup gambar / bertumpuk / keluar safe-zone / menabrak subtitle
node scripts/audit-layout.cjs
npx remotion render src/index.ts Amarasi out/amarasi-remotion.mp4 --codec=h264 --crf=20 --audio-codec=aac --audio-bitrate=192k
node scripts/build-hyperframes.mjs
(cd hyperframes && npx hyperframes render -o ../out/amarasi-hyperframes.mp4)
# Normalisasi loudness untuk media sosial (-14 LUFS)
for v in remotion hyperframes; do
  ffmpeg -v error -y -i out/amarasi-$v.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 out/amarasi-$v-final.mp4
done
