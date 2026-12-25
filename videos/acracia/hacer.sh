#!/usr/bin/env bash
# Genera acracia.mp4 desde cero: datos del INE, voz, música, animación y montaje.
# Necesita python3, node con playwright y ffmpeg.
set -euo pipefail; cd "$(dirname "$0")"
[ -d env ] || { python3 -m venv env; env/bin/pip install -q "sherpa-onnx<2" numpy scipy soundfile openpyxl; }
[ -d node_modules ] || npm i --silent --ignore-scripts
[ -d kokoro ] || { mkdir kokoro; curl -fsL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2 | tar xj --no-same-owner -C kokoro; }
[ -f datos.xlsx ] || curl -fsL -o datos.xlsx https://www.ine.es/daco/daco42/nombyapel/nombres_por_edad_media.xlsx
env/bin/python datos.py & a=$!
env/bin/python say.py k28 1.06 & b=$!
wait $a; wait $b
env/bin/python mix.py
node render.js
ffmpeg -y -v error -framerate 30 -i fr/%05d.jpg -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 \
 -c:v libx264 -preset veryfast -crf 22 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest acracia.mp4
