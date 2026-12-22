# Yamvo

Estudio de música en el navegador para hacer house y UK garage sin pelearse con botones.

0. **Dilo con palabras**: «garage de sótano con góspel y un saxo». El productor monta una canción de 14 capas, escucha cada una por separado y la mezcla.
1. Toca el vinilo para entrar. Abre un **Proyecto vacío** y ve añadiendo pistas, o entra en una escena que ya suena (Jersey 1992, Sótano de Chicago, Rímini a las seis…).
2. **Añadir pista**: bombo, batería, bucle, bajo, acordes, melodía, voz o tu propio audio (también arrastrándolo). Hasta 24, repitiendo las que quieras.
   **Samples** los junta todos: toca para escuchar (en el tono y al tempo de tu canción) y pulsa **+** para meterlo.
3. Escribe las notas abajo, o pide **Dame una idea**.
4. En la línea de tiempo, toca un hueco para encender una pista en esa sección y toca la región elegida para apagarla. Toca dos veces el nombre de una sección para cambiarla.
5. La barra de **lo siguiente** dice qué le falta a la canción, por qué, y lo arregla con un botón.
6. **Productor**: pedir cambios con palabras, cruzar la canción con otro sitio, otra versión (lo tuyo y lo fijado no se toca), tararear una melodía o hacer el ritmo con la boca.
7. Cada pista tiene un patrón **A** y una vuelta **B**. Entre secciones se elige un **momento**: silencio, frenazo de cinta, disco rayado, eco al vacío, voz del revés, falsa entrada o bajo el agua.
8. **Exporta** vídeo vertical, MP3, WAV masterizado o pistas sueltas con MIDI para seguir en Logic.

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
| `js/producer.js` | El productor: papeles de cada capa, escritura de partes, consejos, medida y mezcla, y el plan que devuelve Claude (con alternativa local si no está) |
| `js/hum.js` | De la voz a notas y de la boca a batería, todo en el aparato |
| `js/clip.js` | Vídeo vertical del mejor momento |
| `js/export.js` | WAV, MP3, ZIP, MIDI |
| `js/art.js` | Portadas e iconos |
| `js/app.js` | Interfaz |
| `bank/` | Banco propio: instrumentos, stabs, cajas y bucles. Lo fabrican `tools/forja.js` y `tools/packs.js`, que elige y prepara los packs descargados (`tools/dsp90.js` son sus filtros, chorus, placa, cinta y sampler) |
| `lib/` | Golpes grabados y sonidos de canciones antiguas (`tools/build-lib.py`) |

Pruebas (necesitan Playwright): `test/ui.js` recorre la app, `test/banco.js` examina la afinación y el brillo del banco, `test/library.js` mide el volumen de cada sonido en la app, `test/mix.js` mide la mezcla por escena, `test/club.js` masteriza una canción completa, `test/prod.js` recorre el productor (con micro y Claude simulados), `test/hum.js` tararea notas conocidas y `test/moments.js` comprueba los momentos y la armonía.

## Sonidos y licencias

| Fuente | Qué aporta | Licencia |
|---|---|---|
| [AKWF](https://github.com/KristofferKarlAxelEkstrand/AKWF-FREE), Adventure Kid | Ondas (solo canciones antiguas) | CC0 |
| [VCSL](https://github.com/sgossner/VCSL), Versilian Studios | Steinway, Knight, saxello, flauta, arpa, vibráfono, percusión y platos | CC0 |
| [Producer Space](https://archive.org/details/producer-space-cc0-sample-library) | Cantantes, frases, gritos, susurros, español, discursos ([permiso](https://producerspace.com/license)) | CC0 |
| [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums), Versilian Studios | Batería de estudio y breaks tocados | CC0 |
| [jRhodes3](https://github.com/sfzinstruments/jlearman.jrhodes3d), Jeff Learman | Rhodes Mark I de 1977 | CC BY 4.0 |
| [E-Pianos](https://github.com/sfzinstruments/gregsullivan.e-pianos), Greg Sullivan | Wurlitzer EP200, Yamaha CP-80, Hohner Pianet T | CC BY 3.0 |
| WaivOps, Patchbanks: [SYN-SE1](https://zenodo.org/records/13993751), [EDM-TR9](https://zenodo.org/records/10278066), [EDM-HSE](https://zenodo.org/records/13769544), [WRLD-LP](https://zenodo.org/records/8388266) | Bajos SE-1, bucles de 909, de house y percusión del mundo | CC BY 4.0 |
| Internet Archive | Góspel: Dinwiddie 1902, Fisk 1909 y 1912, Southern Four 1921, Norfolk 1923 | Dominio público (EE. UU.) |
| [Sonic Pi](https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/samples) | Golpes sueltos | CC0 |
| [FluidR3 GM](https://github.com/gleitz/midi-js-soundfonts), Frank Wen | Instrumentos General MIDI (solo canciones antiguas) | CC BY 3.0 |
| [lamejs](https://github.com/zhuker/lamejs) | Codificador MP3 (LAME, lame.sourceforge.net) | LGPL |

CC BY pide citar al autor si redistribuyes las muestras. Las muestras se han recortado, afinado, procesado y recomprimido. El resto es síntesis propia.
