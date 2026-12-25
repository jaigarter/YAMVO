#!/usr/bin/env bash
# Genera acracia.mp4 desde cero: datos del INE, voz, música, animación y montaje.
# Uso: ./hacer.sh [voz]   1 = mujer (por defecto), 5 = hombre
# Necesita python3, node con playwright y ffmpeg.
set -euo pipefail; cd "$(dirname "$0")"; V=${1:-1}
[ -d env ] || { python3 -m venv env; env/bin/pip install -q "sherpa-onnx<2" numpy scipy soundfile openpyxl; }
[ -d node_modules ] || npm i --silent --ignore-scripts
[ -d supertonic ] || { mkdir supertonic; curl -fsL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 | tar xj --no-same-owner -C supertonic; }
[ -f datos.xlsx ] || curl -fsL -o datos.xlsx https://www.ine.es/daco/daco42/nombyapel/nombres_por_edad_media.xlsx
[ -f pts.json ] || env/bin/python datos.py & a=$!
env/bin/python say.py $V 1.05 & b=$!
wait $a; wait $b
env/bin/python mix.py $V
node render.js $V
ffmpeg -y -v error -framerate 30 -i fr_$V/%05d.jpg -i mix_$V.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 \
 -c:v libx264 -preset veryfast -crf 22 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest acracia_voz$V.mp4
