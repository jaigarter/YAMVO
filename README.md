# Yamvo

Estudio de música en el navegador para hacer house y UK garage sin pelearse con botones.

1. Elige un estilo (Deep, Tech, clásico, Afro, UK Garage, Speed Garage, Bassline, Lo-fi) y pulsa play.
2. En cada franja (bombo, ritmo, bajo, acordes, melodía, voz) pide **Otra idea** hasta que te guste. Toca el dibujo para editarla.
3. En **Canción**, enciende y apaga pistas por sección. Subidas, redobles, filtros y golpes de drop se hacen solos.
4. **Exporta** MP3, WAV masterizado o pistas sueltas con MIDI para seguir en Logic.

Atajos: espacio = play/parar, 1–6 = encender/apagar pistas, Ctrl/Cmd+Z = deshacer.

## Abrirlo

Abre `index.html` en el navegador. No hay nada que instalar ni compilar.

## Código

| Archivo | Qué hace |
|---|---|
| `js/data.js` | Estilos, patrones, armonía. Para añadir ideas o un estilo se toca solo esto |
| `js/dsp.js` | Batería sintetizada, reverb, medidor LUFS, limitador |
| `js/engine.js` | Secuenciador, sintetizadores, mezcla, directo y render |
| `js/export.js` | WAV, MP3, ZIP, MIDI |
| `js/app.js` | Interfaz |

Todo el sonido es síntesis propia, sin samples de terceros.

Pruebas (necesitan Playwright): `node test/ui.js` recorre la app, `node test/club.js` masteriza una canción completa y la mide, `node test/mix.js` mide la mezcla por estilo, `node test/calibrate.js` iguala el volumen de los sonidos.

`vendor/lame.min.js` es [lamejs](https://github.com/zhuker/lamejs) 1.2.1 (LAME, LGPL, lame.sourceforge.net).
