# Yamvo

Estudio de música en el navegador para hacer house y UK garage sin pelearse con botones.

1. Toca el vinilo para entrar. Elige un estilo en **Canción nueva** y ya está sonando.
2. A la izquierda, seis pistas. Pide **Otra idea** hasta que te guste, o edita las notas abajo.
3. En la línea de tiempo, toca un hueco para encender una pista en esa sección y toca la región elegida para apagarla. Toca dos veces el nombre de una sección para cambiarla, moverla o duplicarla.
4. Pulsa el nombre del sonido para abrir la **biblioteca**.
5. **Exporta** MP3, WAV masterizado o pistas sueltas con MIDI para seguir en Logic.

Atajos: espacio = play/parar, C = repetir sección, flechas = cambiar de pista, 1–6 = silenciar, Ctrl/Cmd+Z = deshacer.

## Abrirlo

La biblioteca necesita un servidor web, aunque sea local:

```bash
python3 -m http.server 8000
```

y abre http://localhost:8000. No hay nada que compilar.

## Código

| Archivo | Qué hace |
|---|---|
| `js/data.js` | Estilos, patrones, armonía. Para añadir ideas o un estilo se toca solo esto |
| `js/dsp.js` | Batería sintetizada, reverb, medidor LUFS, limitador |
| `js/lib.js` | Catálogo de sonidos y carga bajo demanda |
| `js/engine.js` | Secuenciador, sintetizadores, mezcla, directo y render |
| `js/export.js` | WAV, MP3, ZIP, MIDI |
| `js/art.js` | Portadas e iconos |
| `js/app.js` | Interfaz |
| `lib/` | Sonidos, generados con `tools/build-lib.py` |

Pruebas (necesitan Playwright): `test/ui.js` recorre la app, `test/library.js` carga y mide la biblioteca, `test/mix.js` mide la mezcla por estilo, `test/club.js` masteriza una canción completa, `test/calibrate.js` iguala los sintes.

## Sonidos y licencias

| Fuente | Qué aporta | Licencia |
|---|---|---|
| [AKWF](https://github.com/KristofferKarlAxelEkstrand/AKWF-FREE), Adventure Kid | 4.358 ondas | CC0 |
| [VCSL](https://github.com/sgossner/VCSL), Versilian Studios | Percusión e instrumentos | CC0 |
| [Sonic Pi](https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/samples) | Bombos, hats, bucles, texturas | CC0 |
| [FluidR3 GM](https://github.com/gleitz/midi-js-soundfonts), Frank Wen | Instrumentos General MIDI | CC BY 3.0 |
| [lamejs](https://github.com/zhuker/lamejs) | Codificador MP3 (LAME, lame.sourceforge.net) | LGPL |

Las muestras se han recortado, normalizado y recomprimido. El resto es síntesis propia.
