# Yamvo

Estudio de música en el navegador, al estilo de Logic pero sin pelearse con botones. House, garage, disco, techno, hip hop, soul, jazz, funk, afrobeat y trap.

- **Edición libre.** Las pistas son regiones que se ponen donde se quiera: mover, recortar, estirar sin cambiar el tono, repetir en bucle, partir, unir, copiar, pegar, duplicar, dar la vuelta, fundir. Las pistas se reordenan arrastrándolas. Hay automatización de volumen, filtro y espacio, partes de la canción que se mueven enteras, y deshacer para todo.
- **Sonidos de verdad.** 2.262 loops y golpes, 56 instrumentos muestreados y 42 baterías, grabados por músicos y productores para los packs de [SampleRadar](https://www.musicradar.com/news/tech/free-music-samples-royalty-free-loops-hits-and-multis-to-download), de MusicRadar. Yamvo no fabrica ninguno. La biblioteca enseña primero los que casan con el tempo y la tonalidad de tu canción.
- **Canciones montadas.** Eliges un estilo o lo dices con palabras, y monta una canción entera de 13 a 26 pistas.
- **Remix.** Metes una canción y la separa en voz, batería, bajo y resto dentro de tu equipo. Puedes quedarte las pistas o pedirle una base nueva que siga sus acordes. Para publicar un remix de otra persona hace falta su permiso.
- **Grabar.** Con el teclado del ordenador, un teclado MIDI o el micro.
- **Sacarla.** MP3 a 320, WAV de 24 bits, pistas sueltas o MIDI.

## Atajos

| | |
|---|---|
| Espacio, R, C, K | tocar, grabar, repetir un tramo, metrónomo |
| Arrastrar, Alt + arrastrar, Ctrl + arrastrar | mover, copiar, mover sin rejilla |
| Borde, Alt + borde, esquina de arriba | recortar, estirar, repetir |
| Ctrl + C, X, V, D, R | copiar, cortar, pegar, duplicar, repetir varias veces |
| Ctrl + T, Ctrl + J, L, Q | partir, unir, bucle, cuantizar |
| Alt + flechas | empujar un paso, subir o bajar el tono |
| Rueda con Ctrl o Alt, Z | zoom a lo ancho, a lo alto, ver todo |
| A, V, T, O, P, I, X, Y | automatizar, puntero, tijera, sonidos, editor, canal, mezcla, teclado |

En Mac, Cmd en vez de Ctrl. En el móvil: tocar, arrastrar, pellizcar, y dejar pulsado para el menú.

## Abrirlo

El banco de sonidos **no está en este repositorio**: la licencia de SampleRadar deja usar los sonidos en tu música, pero no repartirlos. Se monta en tu equipo:

```bash
python3 tools/baja.py CARPETA
```

```bash
cd CARPETA && python3 RUTA_DE_YAMVO/tools/cata.py
```

```bash
python3 tools/banco.py CARPETA SALIDA
```

y se copia `SALIDA` dentro de `bank/`. Los packs ocupan unos 19 GB. Hacen falta `curl`, `unzip`, `ffmpeg`, y en Python `numpy`, `scipy` y `soundfile`. Después, cualquier servidor web sirve:

```bash
python3 -m http.server 8000
```

## Código

No hay nada que compilar. Todo cuelga de `window.Y`.

| Archivo | Qué hace |
|---|---|
| `js/nucleo.js` | El proyecto y todas las operaciones de edición, sin interfaz |
| `js/audio.js` | El motor: directo, render, efectos, estirado, medida |
| `js/estira.js`, `js/estira-wasm.js` | Cambiar duración y tono, en hilos aparte. Los golpes de batería conservan su ataque original |
| `js/banco.js` | La biblioteca: carga, búsqueda, qué casa con qué, tus audios |
| `js/montador.js` | Las canciones: estilos, estructuras, elección de sonidos, mezcla, remix |
| `js/vista.js` | La línea de tiempo |
| `js/editor.js` | Biblioteca, editor de notas y de audio, canal, mezcla y teclado |
| `js/app.js` | Inicio, transporte, órdenes, grabación, guardar, exportar |
| `js/oido.js` | Tempo, tono, acordes y notas de un audio |
| `js/separa.js`, `js/separa-wasm.js`, `bank/separa.bin` | La red que separa canciones. `tools/separa/` la compila |
| `js/export.js`, `js/mochila.js`, `js/toma.js`, `js/spoti.js`, `js/art.js`, `js/dsp.js` | Archivos, packs en .zip, afinar la voz, Spotify, portadas, cálculos |

**Cómo elige el montador.** De cada loop con notas se guardan sus acordes medio compás a medio compás, y de cada ritmo dónde pega y cuánto swing tiene. El tema manda; el bajo y las demás capas entran solo si comparten notas con lo que ya suena, moviéndolas como mucho cuatro semitonos. `test/canciones.js` monta canciones de todos los estilos y comprueba que ninguna región esté rota.

**Cómo mezcla.** Escucha el trozo más lleno grupo a grupo (bombo, resto del ritmo, bajo, música y voz) y los coloca con el reparto medido en ocho canciones de referencia ya separadas: más de media canción es grave, la batería manda y la música queda un escalón detrás.

## Pruebas

```bash
node test/nucleo.js
```

```bash
node test/canciones.js
```

```bash
node test/motor.js
```

```bash
node test/pagina.js
```

Las dos últimas usan Playwright. `test/pagina.js` maneja el estudio con ratón y teclado.

## Sonidos y licencias

| Fuente | Qué aporta | Licencia |
|---|---|---|
| [SampleRadar](https://www.musicradar.com/news/tech/free-music-samples-royalty-free-loops-hits-and-multis-to-download), MusicRadar | Todos los sonidos del banco (lista en `tools/packs.json`) | Libres de derechos para tu música, también comercial. No se pueden redistribuir |
| [OpenAIR](https://www.openair.hosted.york.ac.uk/), Universidad de York | Salas `ir/cuarto.wav` e `ir/capilla.wav` | CC BY-SA |
| Andi, 2011, en [Reverb.js](https://reverbjs.org) | Midiverb II de Alesis, `ir/larga.wav` | CC BY-SA 3.0 |
| [Signalsmith Stretch](https://github.com/Signalsmith-Audio/signalsmith-stretch) | Estirar y cambiar el tono | MIT |
| [SCNet](https://github.com/starrytong/SCNet), con pesos de [ZFTurbo](https://github.com/ZFTurbo/Music-Source-Separation-Training) | Separar canciones | MIT |
| [lamejs](https://github.com/zhuker/lamejs) | Codificar MP3 | LGPL |
