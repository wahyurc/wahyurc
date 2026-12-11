#!/bin/bash
# usage: qc.sh name sec1 sec2 ... → out/qc/name.jpg contact sheet (labels = seconds)
name=$1; shift
mkdir -p out/qc/f
i=0; pids=()
for s in "$@"; do
  f=$(python3 -c "print(int(round($s*30)))")
  npx remotion still src/index.ts McbExplainer out/qc/f/$name-$i.png --frame=$f --scale=0.35 --log=error &
  pids+=($!); i=$((i+1))
  if [ ${#pids[@]} -ge 4 ]; then wait ${pids[0]}; pids=("${pids[@]:1}"); fi
done
wait
args=(); fl=""; n=$i
for ((k=0;k<n;k++)); do args+=(-i out/qc/f/$name-$k.png); done
cols=$(( n<6 ? n : 6 ))
lay=""; for ((k=0;k<n;k++)); do c=$((k%cols)); r=$((k/cols)); lay+="${lay:+|}$((c*378))_$((r*672))"; done
labels=""; k=0; for s in "$@"; do labels+="[$k]drawtext=text='$s':x=8:y=8:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.6[v$k];"; k=$((k+1)); done
inputs=""; for ((k=0;k<n;k++)); do inputs+="[v$k]"; done
ffmpeg -y -v error "${args[@]}" -filter_complex "${labels}${inputs}xstack=inputs=$n:layout=$lay:fill=gray" out/qc/$name.jpg
