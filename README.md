# Yamvo

Estudio de música en el navegador para hacer house y UK garage sin pelearse con botones.

0. **Dilo con palabras**: «garage de sótano con góspel y un saxo». El productor monta una canción de 14 capas, escucha cada una por separado y la mezcla.
1. Toca el vinilo para entrar. Abre un **Proyecto vacío** y ve añadiendo pistas, o entra en una escena que ya suena (Jersey 1992, Sótano de Chicago, Rímini a las seis…).
2. **Añadir pista**: bombo, batería, bucle, bajo, acordes, melodía, voz o tu propio audio (también arrastrándolo). Hasta 24, repitiendo las que quieras.
   **Samples** los junta todos: toca para escuchar (en el tono y al tempo de tu canción) y pulsa **+** para meterlo. Los que tienen notas (piano, Rhodes, órgano, guitarra, bajo, cuerdas…) saben su tono y sus acordes: el primero que metes manda, el resto de la canción le sigue, y los que encajan salen los primeros. **Trocear** reparte uno en siete trozos para tocarlo como en un MPC.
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
| `bank/frases.js` | Samples con tono y baterías nuevas. `tools/frases.js` toca y graba las familias; `tools/cosecha.py` elige y recorta grabaciones ajenas (`tools/armonia.py` les saca tono y acordes) |
| `bank/frases-*.mp3` | Los samples de `bank/frases.js`, juntos de cinco en cinco (`tools/juntar.js`): la página admite 512 archivos |
| `js/producer.js` | El productor: papeles de cada capa, escritura de partes, consejos, medida y mezcla, y el plan que devuelve Claude (con alternativa local si no está) |
| `js/hum.js` | De la voz a notas y de la boca a batería, todo en el aparato |
| `js/clip.js` | Vídeo vertical del mejor momento |
| `js/export.js` | WAV, MP3, ZIP, MIDI |
| `js/art.js` | Portadas e iconos |
| `js/app.js` | Interfaz |
| `bank/` | Banco propio: instrumentos, stabs, cajas y bucles. Lo fabrican `tools/forja.js` y `tools/packs.js`, que elige y prepara los packs descargados (`tools/dsp90.js` son sus filtros, chorus, placa, cinta y sampler) |
| `lib/` | Golpes grabados y sonidos de canciones antiguas (`tools/build-lib.py`) |

Pruebas (necesitan Playwright): `test/ui.js` recorre la app, `test/banco.js` examina la afinación y el brillo del banco, `test/library.js` mide el volumen de cada sonido en la app, `test/mix.js` mide la mezcla por escena, `test/club.js` masteriza una canción completa, `test/prod.js` recorre el productor (con micro y Claude simulados), `test/hum.js` tararea notas conocidas `test/moments.js` comprueba los momentos y la armonía, `test/samples.js` carga todos los samples y mide empalme, tono y tempo, y `test/sampler.js` recorre el explorador.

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
| [GuitarSet](https://zenodo.org/records/3371780), NYU y Queen Mary | Guitarras funk, bossa, jazz y rasgueadas, tocadas por seis guitarristas | CC BY 4.0 |
| WaivOps, Patchbanks: [Lo-Fi Chords](https://zenodo.org/records/17819350), [EDM-TR8](https://zenodo.org/records/13257814), [WRLD-SMB](https://zenodo.org/records/13921290), [RTRO-DRM](https://zenodo.org/records/8327650), [JAZ-DRM](https://zenodo.org/records/15658848) | Progresiones de soul en piano, eléctrico, Pianet y FM; 808, samba, baterías de vinilo y de jazz | CC BY 4.0 |
| [Freesound Loop Dataset](https://zenodo.org/records/3967852) | Bucles sueltos, autores abajo | CC0 y CC BY 3.0 |
| Internet Archive | Góspel: Dinwiddie 1902, Fisk 1909 y 1912, Southern Four 1921, Norfolk 1923 | Dominio público (EE. UU.) |
| [Sonic Pi](https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/samples) | Golpes sueltos | CC0 |
| [FluidR3 GM](https://github.com/gleitz/midi-js-soundfonts), Frank Wen | Instrumentos General MIDI (solo canciones antiguas) | CC BY 3.0 |
| [lamejs](https://github.com/zhuker/lamejs) | Codificador MP3 (LAME, lame.sourceforge.net) | LGPL |

CC BY pide citar al autor si redistribuyes las muestras. Las muestras se han recortado, afinado, procesado y recomprimido. El resto es síntesis propia.

Bucles de Freesound: Goup_1 (CC BY 3.0) [176322](https://freesound.org/s/176322/), [188016](https://freesound.org/s/188016/); Greek555 (CC0) [353927](https://freesound.org/s/353927/); SSS_Samples (CC BY 3.0) [368721](https://freesound.org/s/368721/), [362641](https://freesound.org/s/362641/), [361909](https://freesound.org/s/361909/), [362654](https://freesound.org/s/362654/), [368723](https://freesound.org/s/368723/); Snapper4298 (CC0) [160352](https://freesound.org/s/160352/); Strever953 (CC0) [145221](https://freesound.org/s/145221/); UncleSigmund (CC0) [30149](https://freesound.org/s/30149/); Xinematix (CC BY 3.0) [261324](https://freesound.org/s/261324/); arseniiv (CC0) [188691](https://freesound.org/s/188691/), [210835](https://freesound.org/s/210835/); chiptraxxx (CC0) [415003](https://freesound.org/s/415003/); jesuswaffle (CC0) [45556](https://freesound.org/s/45556/), [45565](https://freesound.org/s/45565/), [45460](https://freesound.org/s/45460/), [45452](https://freesound.org/s/45452/), [45560](https://freesound.org/s/45560/), [45564](https://freesound.org/s/45564/); jim68000 (CC BY 3.0) [25765](https://freesound.org/s/25765/); josefpres (CC0) [483400](https://freesound.org/s/483400/), [483401](https://freesound.org/s/483401/); k2tr (CC0) [151866](https://freesound.org/s/151866/); mooncubedesign (CC0) [344082](https://freesound.org/s/344082/); raaghav81 (CC BY 3.0) [68132](https://freesound.org/s/68132/), [68133](https://freesound.org/s/68133/); visual (CC BY 3.0) [465779](https://freesound.org/s/465779/); visual (CC0) [361353](https://freesound.org/s/361353/), [329824](https://freesound.org/s/329824/); wehrwolf78 (CC0) [132581](https://freesound.org/s/132581/).
