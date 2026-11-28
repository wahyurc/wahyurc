#!/usr/bin/env bash
# Render kedua versi secara berurutan. REMOTION_BROWSER opsional (path Chrome lokal).
set -e
cd "$(dirname "$0")/.."
mkdir -p out
npx remotion render src/index.ts Amarasi out/amarasi-remotion.mp4 --codec=h264 --crf=20 --audio-codec=aac --audio-bitrate=192k
node scripts/build-hyperframes.mjs
(cd hyperframes && npx hyperframes render -o ../out/amarasi-hyperframes.mp4)
