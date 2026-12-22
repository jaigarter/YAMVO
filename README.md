# Yamvo

Estudio de música en el navegador para hacer house y UK garage sin pelearse con botones.

1. Toca el vinilo para entrar. Abre un **Proyecto vacío** y ve añadiendo pistas, o entra en una escena que ya suena (Jersey 1992, Sótano de Chicago, Rímini a las seis…).
2. **Añadir pista**: bombo, batería, bucle, bajo, acordes, melodía, voz o tu propio audio (también arrastrándolo). Hasta 24, repitiendo las que quieras.
3. Escribe las notas abajo, o pide **Dame una idea**.
4. En la línea de tiempo, toca un hueco para encender una pista en esa sección y toca la región elegida para apagarla. Toca dos veces el nombre de una sección para cambiarla.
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
| `js/data.js` | Escenas, patrones, armonía. Para añadir ideas o una escena se toca solo esto |
| `js/dsp.js` | Batería sintetizada, reverb, medidor LUFS, limitador |
| `js/lib.js` | Catálogo de sonidos y carga bajo demanda |
| `js/engine.js` | Secuenciador, sintetizadores, mezcla, directo y render |
| `js/export.js` | WAV, MP3, ZIP, MIDI |
| `js/art.js` | Portadas e iconos |
| `js/app.js` | Interfaz |
| `bank/` | Banco propio: instrumentos, stabs, cajas y bucles. Lo fabrica `tools/forja.js` (`tools/dsp90.js` son sus filtros, chorus, placa, cinta y sampler) |
| `lib/` | Golpes grabados y sonidos de canciones antiguas (`tools/build-lib.py`) |

Pruebas (necesitan Playwright): `test/ui.js` recorre la app, `test/banco.js` examina la afinación y el brillo del banco, `test/library.js` mide el volumen de cada sonido en la app, `test/mix.js` mide la mezcla por escena, `test/club.js` masteriza una canción completa.

## Sonidos y licencias

| Fuente | Qué aporta | Licencia |
|---|---|---|
| [AKWF](https://github.com/KristofferKarlAxelEkstrand/AKWF-FREE), Adventure Kid | Ondas (solo canciones antiguas) | CC0 |
| [VCSL](https://github.com/sgossner/VCSL), Versilian Studios | Steinway, Knight, saxello, flauta, arpa, vibráfono, percusión y platos | CC0 |
| [Sonic Pi](https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/samples) | Golpes sueltos | CC0 |
| [FluidR3 GM](https://github.com/gleitz/midi-js-soundfonts), Frank Wen | Instrumentos General MIDI (solo canciones antiguas) | CC BY 3.0 |
| [lamejs](https://github.com/zhuker/lamejs) | Codificador MP3 (LAME, lame.sourceforge.net) | LGPL |

Las muestras se han recortado, normalizado y recomprimido. El resto es síntesis propia.
