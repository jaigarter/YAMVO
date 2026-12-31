#!/bin/bash
# junta.sh [salida]: deja la página de la V2 en una carpeta plana, lista para subir o probar (el banco lo pone monta.py)
R=$(cd "$(dirname "$0")/../.." && pwd); O=${1:-$R/v2/sal}; mkdir -p "$O"/{js,v2,vendor,ir}
cp "$R/v2/index.html" "$R/style.css" "$R/v2/v2.css" "$O/"
for f in $(grep -o 'src="[^"]*"' "$R/v2/index.html" | cut -d'"' -f2 | grep -v ^bank/) js/din.js js/estira.js js/estira-wasm.js js/separa.js js/separa-wasm.js; do [ -f "$R/$f" ] && cp "$R/$f" "$O/$f"; done
cp "$R"/ir/*.wav "$O/ir/"; rm -rf "$O/caras"; cp -r "$R/v2/caras" "$O/caras"
