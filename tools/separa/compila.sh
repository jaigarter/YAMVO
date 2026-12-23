#!/bin/sh
# Dos versiones: con multiplicar-y-sumar en una instrucción (navegadores nuevos) y sin ella
cd "$(dirname "$0")"; F="--target=wasm32 -O3 -ffp-contract=off -fno-math-errno -msimd128 -mbulk-memory -nostdlib -fvisibility=hidden -Wl,--no-entry -Wl,--export-dynamic -Wl,--strip-all -Wl,-z,stack-size=65536 -Wl,--max-memory=1073741824"
clang $F -o /tmp/s1.wasm separa.c && clang $F -mrelaxed-simd -DRELAX -o /tmp/s2.wasm separa.c && printf '/* Generado por tools/separa/compila.sh a partir de separa.c */\nself.SEPARA = { fma: "%s", simd: "%s" };\n' "$(base64 -w0 /tmp/s2.wasm)" "$(base64 -w0 /tmp/s1.wasm)" > ../../js/separa-wasm.js && ls -la ../../js/separa-wasm.js
