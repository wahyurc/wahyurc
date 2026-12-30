#!/bin/bash
# bangun.sh OUT : compile the scene renderer (needs g++, libegl-dev, libgl-dev, libglm-dev, Mesa llvmpipe)
cd "$(dirname "$0")" && g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 -DGLM_ENABLE_EXPERIMENTAL adegan.cpp -o "${1:-./adegan}" -lEGL -lGL
