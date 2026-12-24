# Yamvo

Estudio de música en el navegador para hacer house y UK garage sin pelearse con botones.

- **Tu artista**: invéntate un personaje (nombre, cara y sitios que toca). Escribe doce ideas, toca las tres mejores, mide el gancho y el sonido, y se queda con una. **Lanzamiento completo** te da un ZIP con el máster WAV de 24 bits, MP3, portada de 3000×3000, trozo de 22 segundos, vídeo vertical y una ficha con créditos, declaración de IA y los pasos para subirlo. No sube nada solo: Spotify solo admite música a través de una distribuidora.
- **Remix de una canción**: sube un MP3 y lo separa en voz, batería, bajo y resto sin que salga de tu dispositivo. Guarda la instrumental, la voz o las cuatro partes, sácala acelerada o lenta con eco, o deja que le monte otro tema debajo siguiendo su tempo, su tono y sus acordes. Un remix de otra persona necesita su permiso para publicarse, así que esos temas no tienen lanzamiento.
- **Que cante**: escribe una letra (o pídela) y la cantan Lola o Dani, sílaba a sílaba en el tono de tu canción. O canta tú: te afina, te dobla y te pone coro.
- **A tu gusto**: sube canciones que te molan y aprende tempo, tono, estilo y color de sonido. **Mi Spotify** enseña tus canciones, tus listas y lo que suena ahora: elige una y te compone una original con ese rollo, o mete tu archivo de esa canción para separarla. Por el conector llegan nombres y enlaces, nunca audio. Si el conector no va, se pega la lista a mano.

**Banco.** Unos 290 instrumentos nuevos (61 pianos, 31 teclas, 21 guitarras, 20 bajos tocados, sintes analógicos, vientos y cuerda), 100 baterías completas y ocho canciones cantadas enteras, además de los bucles y frases que pasaron la criba. Muchos instrumentos parten de la misma grabación con un acabado distinto (club, cinta, 12 bits, fieltro…): los pianos salen de unas 17 grabaciones. Lo retirado se cambia solo por algo parecido al abrir canciones antiguas (`bank/alias.js`).

**Oficio.** Una canción nueva son de 23 a 29 pistas que salen de una sola idea (`js/oficio.js`): acordes, bajo y ritmo de cada vuelta están escritos juntos, cada golpe de la batería va en su pista, y lo demás dobla, contesta o sostiene. Se crece por capas y filtros, de dos en dos y cada cuatro compases. No hay voces si no se piden. Los retrasos de cada golpe y los niveles salen de desmontar canciones de verdad pieza a pieza; las notas son propias. Los instrumentos de cada sitio se eligieron con una audición: cada uno tocó su papel sobre un ritmo bueno y un etiquetador de música dijo si aquello sonaba a disco o a videojuego.

**Audición.** Los 415 instrumentos han tocado su papel (bajo, acordes, riff, colchón) sobre ritmos de seis estilos, y un etiquetador de música ha dicho si aquello sonaba a disco o a videojuego. De ahí salen la banda de cada sitio y el orden del catálogo (`bank/nota.js`). La exportación reparte la canción por secciones entre los núcleos del equipo, y el resultado es el mismo que de una sola vez.

**Hecho desde cero.** `tools/estudio.py` fabrica siete instrumentos y seis baterías a base de senos, ruido y filtros, sin grabaciones: el zumbido metálico del techno, un bajo que resbala, pianos eléctricos, una flauta y una cuerda para el fondo. Casi todos los estilos llevan además una **melodía escondida**, muy por debajo de los acordes, y en el techno el filtro del riff tarda la canción entera en abrirse.

**Sinte.** Cada instrumento se abre por dentro: en el panel, **Sinte** (o **Sonido** en la batería) enseña onda, filtro, envolvente, movimiento y carácter, con curvas que se arrastran mientras suena. Hay 116 sonidos sintetizados de fábrica (`js/sinte.js`), las grabaciones también admiten filtro, envolvente y movimiento, y **Guardar sonido** lo deja en Mis sonidos.

**Tus packs.** En Samples, **Meter mis samples** acepta archivos sueltos o un .zip entero (hasta 400 de una vez, de menos de un minuto cada uno). `js/mochila.js` adivina por el nombre y el sonido qué es cada uno, lo pone en su cajón y a los que tienen nota se la busca para tocarlos por todo el teclado. Se guardan en el dispositivo y no salen de él.

**Bombo.** `Y.dsp.bombo` busca la nota de cada bombo al cargar y le pone el cuerpo que le falte frente al clic. Pega unos 90 ms y se quita (los 808 conservan su cola): una cola larga no es fuerza, es zumbido. En la mezcla tiene su propio canal y el bajo se aparta a su paso.

**Acabado.** Por debajo de 170 Hz todo va al centro; de 750 Hz para arriba cada golpe asoma y el hueco de detrás queda limpio (`nitidez` en `js/export.js`); y los lados se quedan unos 7 dB por debajo del centro en los agudos.

**Volumen automático.** Mientras montas, `Y.producer.auto` escucha cada pista a solas, mide qué ocupa y la coloca según su papel; lo que tapa a algo más importante baja o se aparta. Un volumen puesto a mano no se toca. Se apaga en Máster.

**Formas.** 20 estructuras (`FORMAS` en `js/data.js`) y no se repiten las últimas: estribillo primero, falso drop, dos mundos, pregunta y respuesta, dub… Cada parte tiene hasta cuatro patrones (A, B, C, D) y variantes por sección, y la voz canta frases distintas en cada una.

**Editar.** En la línea de tiempo: arrastrar regiones (Alt copia), recortar por los bordes, partir (T), marcar varias, copiar, pegar, duplicar y borrar (Ctrl/Cmd+C, V, D, Supr), estirar y mover secciones, y zoom (Ctrl/Cmd+rueda, pellizco, + − 0). Las notas se mueven y estiran igual. Con K el teclado del ordenador toca la pista; R graba.

**Remixes a medida.** `Y.pieza.study` mira dónde caen el bombo, la caja, los platos, el bajo y las sílabas de la canción, y `Y.pieza.beat` escribe con eso un ritmo propio; el segundo drop lo canta su propia voz troceada. Si los acordes no están claros, se queda su armonía y su bajo. Lo mismo, en suave y con la media de varias, hace `Y.gusto.feel` con las canciones de Tu gusto: aprende el pulso y compone original.

**Limpio.** Las capas se turnan (`Y.producer.turns`), no hay ruido de vinilo ni campanas si no se piden, y a los bucles grabados se les cierra el soplido al cargar. El corazón de cada canción también le enseña.
- **Cinco estilos nuevos**: drill, jazz rap británico, triste de TikTok, hard techno con house y funk brasileño.
- **Hip hop de los 80 y 90**: cuatro escenas, con ritmos tocados por baterías de verdad, contrabajo, discos troceados y scratch.

0. **Dilo con palabras**: «garage de sótano con góspel y un saxo». El productor monta una canción de más de veinte pistas, escucha cada una por separado y la mezcla.
1. Toca el vinilo para entrar. Abre un **Proyecto vacío** y ve añadiendo pistas, o entra en una escena que ya suena (Jersey 1992, Sótano de Chicago, Rímini a las seis…).
2. **Añadir pista**: bombo, batería, bucle, bajo, acordes, melodía, voz o tu propio audio (también arrastrándolo). Hasta 34, repitiendo las que quieras.
   **Samples** los junta todos: toca para escuchar (en el tono y al tempo de tu canción) y pulsa **+** para meterlo. Los que tienen notas (piano, Rhodes, órgano, guitarra, bajo, cuerdas…) saben su tono y sus acordes: el primero que metes manda, el resto de la canción le sigue, y los que encajan salen los primeros. **Trocear** reparte uno en siete trozos para tocarlo como en un MPC.
3. Escribe las notas abajo, o pide **Dame una idea**.
4. En la línea de tiempo, toca un hueco para encender una pista en esa sección; elige una región para moverla, copiarla o borrarla. Toca dos veces el nombre de una sección para cambiarla.
5. La barra de **lo siguiente** dice qué le falta a la canción, por qué, y lo arregla con un botón.
6. **Productor**: pedir cambios con palabras, cruzar la canción con otro sitio, otra versión (lo tuyo y lo fijado no se toca), tararear una melodía o hacer el ritmo con la boca.
7. Cada pista tiene hasta cuatro patrones (**A**, **B**, **C**, **D**). Entre secciones se elige un **momento**: silencio, frenazo de cinta, disco rayado, eco al vacío, voz del revés, falsa entrada o bajo el agua.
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
| `bank/frases.js` | Samples con tono y baterías nuevas. `tools/frases.js` toca y graba las familias; `tools/cosecha.py`, `cosecha2.py` y `cosecha3.py` eligen y recortan grabaciones ajenas (`tools/armonia.py` les saca tono y acordes) |
| `bank/frases-*.mp3` | Los samples de `bank/frases.js`, juntos de doce en doce (`tools/juntar.js`): la página admite 512 archivos |
| `js/mesa.js` | Las operaciones de la línea de tiempo: mover, copiar, partir, recortar |
| `js/oficio.js` | El compositor: ritmos, vueltas de acordes con su bajo, riffs, bandas de cada sitio y arreglo |
| `js/producer.js` | El productor: papeles de cada capa, escritura de partes, consejos, medida y mezcla, y el plan que devuelve Claude (con alternativa local si no está) |
| `js/artista.js` | El artista: compone, se juzga y prepara el lanzamiento |
| `js/pieza.js` | Canciones de verdad: análisis (tempo, tono, acordes, estribillo), estirado y remix |
| `js/separa.js`, `js/separa-wasm.js` | La red que separa, en un hilo aparte. `tools/separa/` la compila |
| `js/grooves.js` | Ritmos humanos sacados de Groove MIDI |
| `js/hum.js` | De la voz a notas y de la boca a batería, todo en el aparato |
| `js/toma.js` | Tu voz: afinado, dobles y coro |
| `js/gusto.js` | Lo que aprende de las canciones que te gustan (solo guarda números) |
| `js/canto.js`, `bank/canto*` | Las voces que cantan letras, por sílabas (`tools/voz.py`) |
| `js/spoti.js` | Lee lo que devuelve el conector de Spotify |
| `js/clip.js` | Vídeo vertical del mejor momento |
| `js/export.js` | WAV, MP3, ZIP, MIDI y el máster: tono y fuerza de cada sitio (`TILT`, `LOUD`), que también se oye en directo. `tools/tono.js` mide el tono de fábrica |
| `js/art.js` | Portadas e iconos |
| `js/app.js` | Interfaz |
| `bank/` | Banco propio: instrumentos, stabs, cajas y bucles. Lo fabrican `tools/forja.js` y `tools/packs.js`, que elige y prepara los packs descargados (`tools/dsp90.js` son sus filtros, chorus, placa, cinta y sampler) |
| `bank/taller.js`, `cajas.js`, `voces.js` | Lo que fabrican `tools/taller.js`, `tools/cajas.js` y `tools/voces.js`: instrumentos, baterías y voces, varios por archivo |
| `bank/estudio.js`, `bank/e-1.mp3` | Lo que fabrica `tools/estudio.py`, todo síntesis propia |
| `bank/viaje.js`, `bank/e-2.mp3`…`e-5.mp3` | 29 instrumentos de medio mundo (`tools/viaje.js`) |
| `js/sinte.js`, `bank/sinte.js` | El sinte, sus sonidos y el volumen medido de cada uno (`tools/sinte.js`) |
| `js/mochila.js` | Tus packs: abre el .zip, clasifica y busca la nota |
| `lib/` | Golpes grabados y sonidos de canciones antiguas (`tools/build-lib.py`) |

Pruebas (necesitan Playwright; en una máquina lenta, `LENTO=4` delante de `test/ui.js` y `test/prod.js`): `test/ui.js` recorre la app, `test/edita.js` la edición y el teclado, `test/sinte.js` el sinte y los packs propios, `test/oficio.js` más de doscientas canciones nuevas (filas, sonidos, solapes, formas), `test/voces.js` lo que canta, lo que aprende y los remixes desde la interfaz, `test/gusto.js` lo que oye y el afinador, `test/banco.js` examina la afinación y el brillo del banco, `test/library.js` mide el volumen de cada sonido en la app, `test/mix.js` mide la mezcla por escena, `test/club.js` masteriza una canción completa, `test/prod.js` recorre el productor (con micro y Claude simulados), `test/hum.js` tararea notas conocidas `test/moments.js` comprueba los momentos y la armonía, `test/samples.js` carga todos los samples y mide empalme, tono y tempo, y `test/sampler.js` recorre el explorador.

## Sonidos y licencias

| Fuente | Qué aporta | Licencia |
|---|---|---|
| [AKWF](https://github.com/KristofferKarlAxelEkstrand/AKWF-FREE), Adventure Kid | Ondas (solo canciones antiguas) | CC0 |
| [VCSL](https://github.com/sgossner/VCSL), Versilian Studios | Steinway, Knight, saxello, flauta, arpa, vibráfono, percusión y platos; y arpa folk, dan tranh, kalimbas, ocarina, flautas dulces, salterio y clave (`w06`–`w25`) | CC0 |
| [Producer Space](https://archive.org/details/producer-space-cc0-sample-library) | Cantantes, frases, gritos, susurros, español, discursos ([permiso](https://producerspace.com/license)) | CC0 |
| [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums), Versilian Studios | Batería de estudio y breaks tocados | CC0 |
| [jRhodes3](https://github.com/sfzinstruments/jlearman.jrhodes3d), Jeff Learman | Rhodes Mark I de 1977 | CC BY 4.0 |
| [E-Pianos](https://github.com/sfzinstruments/gregsullivan.e-pianos), Greg Sullivan | Wurlitzer EP200, Yamaha CP-80, Hohner Pianet T | CC BY 3.0 |
| WaivOps, Patchbanks: [SYN-SE1](https://zenodo.org/records/13993751), [EDM-TR9](https://zenodo.org/records/10278066), [EDM-HSE](https://zenodo.org/records/13769544), [WRLD-LP](https://zenodo.org/records/8388266) | Bajos SE-1, bucles de 909, de house y percusión del mundo | CC BY 4.0 |
| WaivOps, Patchbanks: [Lo-Fi Drums](https://zenodo.org/records/15493892), [HH-LFBB](https://zenodo.org/records/7523435), [POP-ROK](https://zenodo.org/records/14038284) | Baterías de hip hop, boom bap y banda | CC BY 4.0 |
| [VocalSet](https://zenodo.org/records/1442513), Wilkins, Seetharaman, Wahl y Pardo | Cantantes sin letra y coros, nota a nota | CC BY 4.0 |
| [ChoraleBricks](https://zenodo.org/records/20849469), Balke, Berndt y Müller | Fliscorno, saxo alto y barítono, tuba | CC BY 4.0 |
| [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE), Versilian Studios | Contrabajo, trompeta, trombón, flauta travesera, clarinete, chelos, violines, piano vertical | CC0 |
| [BRID](https://zenodo.org/records/14051323), Maia y otros | Percusión brasileña | CC BY 4.0 |
| [Groove MIDI](https://magenta.withgoogle.com/datasets/groove), Google Magenta | Los 14 ritmos humanos del hip hop (`js/grooves.js`) | CC BY 4.0 |
| [Placa y muelles](https://zenodo.org/records/3746119) | Solo se midió cuánto tarda en apagarse una placa de verdad, para copiarlo en la reverb | CC BY 4.0 |
| [SCNet](https://github.com/starrytong/SCNet), con pesos de [ZFTurbo](https://github.com/ZFTurbo/Music-Source-Separation-Training) | La red que separa las canciones (`bank/separa.bin`) | MIT |
| [GuitarSet](https://zenodo.org/records/3371780), NYU y Queen Mary | Guitarras funk, bossa, jazz y rasgueadas, tocadas por seis guitarristas | CC BY 4.0 |
| WaivOps, Patchbanks: [Lo-Fi Chords](https://zenodo.org/records/17819350), [EDM-TR8](https://zenodo.org/records/13257814), [WRLD-SMB](https://zenodo.org/records/13921290), [RTRO-DRM](https://zenodo.org/records/8327650), [JAZ-DRM](https://zenodo.org/records/15658848) | Progresiones de soul en piano, eléctrico, Pianet y FM; 808, samba, baterías de vinilo y de jazz | CC BY 4.0 |
| WaivOps, Patchbanks: [EDM-TECH](https://zenodo.org/records/17584890), [RGTM-PNO](https://zenodo.org/records/13335848) | Bucles de techno y piano ragtime para trocear | CC BY 4.0 |
| [Producer Space](https://archive.org/details/producer-space-cc0-sample-library), MIDI | Las notas de los riffs de piano (`tools/riffs.json`, sacado con `tools/riffs.py`), tocadas con los instrumentos de Yamvo | CC0 |
| [Splendid Grand Piano](https://github.com/sfzinstruments/SplendidGrandPiano), Akai | Steinway de `pn01`–`pn12` | Dominio público |
| [Headroom Piano](https://github.com/sfzinstruments/BengtNilsson.HeadroomPiano), Bengt Nilsson | Yamaha C3 de `pn13`–`pn24` | CC BY 4.0 |
| [Osiris Piano](https://github.com/sfzinstruments/Osiris_Piano), [Kawai vertical KW](https://github.com/freepats/upright-piano-KW), [old piano FB](https://github.com/freepats/old-piano-FB) | Pianos de estudio, de pared y viejo | CC0 |
| [Karoryfer Samples](https://github.com/sfzinstruments/) | Bajos (Meatbass, Pastabass, Swagbass, Fashionbass, Growlybass, Black & Blue), guitarras (Emily, Shiny, Black & Green), piano raro y baterías (Big Rusty, Unruly, Swirly, Gogodze Phu I y II, Frankensnare) | CC0 |
| Karoryfer Samples: [Bear Sax](https://github.com/sfzinstruments/karoryfer.bear-sax), [War Tuba](https://github.com/sfzinstruments/karoryfer.war-tuba) | Saxo oso, bajo de saxo y tubas (`w26`–`w29`) | CC0 |
| [Hang D minor](https://github.com/freepats/hang-D-minor), Gonzalo y Roberto | Handpan (`w01`, `w02`) | CC0 |
| [jSteelDrum](https://github.com/sfzinstruments/jlearman.SteelDrum), Jeff Learman | Steel drums (`w03`–`w05`) | Dominio público |
| [D. Smolken Double Bass](https://github.com/sfzinstruments/dsmolken.double-bass), [Ganjo](https://github.com/sfzinstruments/ganjo) | Contrabajo y banjo | CC0 |
| [MTG Solo Saxophones](https://github.com/sfzinstruments/MTG.SoloSax), Universitat Pompeu Fabra | Saxo tenor | CC BY 4.0 |
| [Rhodes Mark II](https://freesound.org/people/tim.kahn/packs/3957/), tim.kahn | `el09`–`el13` | CC BY 4.0 |
| [Meta Nylon Guitar](https://github.com/facebookincubator/Meta-open-sound), [Strat FSBS](https://github.com/freepats/electric-guitar-FSBS-clean) y [española](https://github.com/freepats/spanish-classical-guitar) | Guitarras | CC0 |
| [OB-Xf multisamples](https://github.com/User1362/cc0-obxf-multisamples) | Pads, bajos, sintes, metales y órganos analógicos (`o…`) | CC0 |
| [modularsamples](https://freesound.org/people/modularsamples/) | Juno-6, Jupiter-4, JX-3P y JX-8P (`an-…`) | CC0 |
| [TR-808 de Michael Fischer](https://github.com/tidalcycles/sounds-tr808-fischer) | Las 808 de verdad de las cajas | CC0 |
| [TR-909 JGB](https://freesound.org/people/altemark/packs/1643/), Janne G:son Berg y altemark | Las 909 de parte de las cajas | CC BY 4.0 |
| [Oramics sampled](https://oramics.github.io/sampled/) y el paquete de [0x808](https://github.com/averagenative/0x808) | CR-78, TR-505, TR-909 | Dominio público / CC0 |
| [Stargate sample pack](https://github.com/stargatedaw/stargate-sample-pack), [free-drum-samples](https://github.com/Boochi44/free-drum-samples) | Golpes de las cajas | CC0 |
| [Freesound Loop Dataset](https://zenodo.org/records/3967852) | Bucles sueltos, autores abajo | CC0 y CC BY 3.0 |
| [Sonic Pi](https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/samples) | Golpes sueltos | CC0 |
| [Sharvard](https://datashare.ed.ac.uk/handle/10283/574), Universidad de Edimburgo | La voz de la que nace Lola, que canta tu letra (sílabas hechas con Piper) | CC BY 3.0 |
| davefx, con [Piper](https://github.com/rhasspy/piper) | La voz de la que nace Dani | CC0 |
| [FluidR3 GM](https://github.com/gleitz/midi-js-soundfonts), Frank Wen | Instrumentos General MIDI (solo canciones antiguas) | CC BY 3.0 |
| [lamejs](https://github.com/zhuker/lamejs) | Codificador MP3 (LAME, lame.sourceforge.net) | LGPL |

CC BY pide citar al autor si redistribuyes las muestras. Las muestras se han recortado, afinado, procesado y recomprimido. El resto es síntesis propia.

Bucles de Freesound: Goup_1 (CC BY 3.0) [176322](https://freesound.org/s/176322/), [188016](https://freesound.org/s/188016/); Greek555 (CC0) [353927](https://freesound.org/s/353927/); SSS_Samples (CC BY 3.0) [368721](https://freesound.org/s/368721/), [362641](https://freesound.org/s/362641/), [361909](https://freesound.org/s/361909/), [362654](https://freesound.org/s/362654/), [368723](https://freesound.org/s/368723/); Snapper4298 (CC0) [160352](https://freesound.org/s/160352/); Strever953 (CC0) [145221](https://freesound.org/s/145221/); UncleSigmund (CC0) [30149](https://freesound.org/s/30149/); Xinematix (CC BY 3.0) [261324](https://freesound.org/s/261324/); arseniiv (CC0) [188691](https://freesound.org/s/188691/), [210835](https://freesound.org/s/210835/); chiptraxxx (CC0) [415003](https://freesound.org/s/415003/); jesuswaffle (CC0) [45556](https://freesound.org/s/45556/), [45565](https://freesound.org/s/45565/), [45460](https://freesound.org/s/45460/), [45452](https://freesound.org/s/45452/), [45560](https://freesound.org/s/45560/), [45564](https://freesound.org/s/45564/); jim68000 (CC BY 3.0) [25765](https://freesound.org/s/25765/); josefpres (CC0) [483400](https://freesound.org/s/483400/), [483401](https://freesound.org/s/483401/); k2tr (CC0) [151866](https://freesound.org/s/151866/); mooncubedesign (CC0) [344082](https://freesound.org/s/344082/); raaghav81 (CC BY 3.0) [68132](https://freesound.org/s/68132/), [68133](https://freesound.org/s/68133/); visual (CC BY 3.0) [465779](https://freesound.org/s/465779/); visual (CC0) [361353](https://freesound.org/s/361353/), [329824](https://freesound.org/s/329824/); wehrwolf78 (CC0) [132581](https://freesound.org/s/132581/); Derek Lotek (CC BY 3.0) [144863](https://freesound.org/s/144863/); digitalvalues (CC BY 3.0) [156081](https://freesound.org/s/156081/); djduppy (CC BY 3.0) [23565](https://freesound.org/s/23565/), [23573](https://freesound.org/s/23573/), [23560](https://freesound.org/s/23560/); Dodgy C (CC BY 3.0) [179359](https://freesound.org/s/179359/); irrlicht (CC BY 3.0) [30217](https://freesound.org/s/30217/); jim68000 (CC BY 3.0) [25763](https://freesound.org/s/25763/); Louderest (CC BY 3.0) [177789](https://freesound.org/s/177789/), [177790](https://freesound.org/s/177790/), [177791](https://freesound.org/s/177791/); LS (CC BY 3.0) [37819](https://freesound.org/s/37819/), [42023](https://freesound.org/s/42023/); M-RED (CC BY 3.0) [40962](https://freesound.org/s/40962/); NenadSimic (CC BY 3.0) [138142](https://freesound.org/s/138142/); nikolat (CC BY 3.0) [22129](https://freesound.org/s/22129/), [22130](https://freesound.org/s/22130/); ontology (CC BY 3.0) [26464](https://freesound.org/s/26464/); ramjac (CC BY 3.0) [18419](https://freesound.org/s/18419/), [18423](https://freesound.org/s/18423/); suonho (CC BY 3.0) [59254](https://freesound.org/s/59254/), [59312](https://freesound.org/s/59312/), [25918](https://freesound.org/s/25918/); usinggarageband (CC BY 3.0) [152653](https://freesound.org/s/152653/); waveplay_old (CC BY 3.0) [246386](https://freesound.org/s/246386/); a7643PG (CC0) [262201](https://freesound.org/s/262201/); Bronxio (CC0) [111159](https://freesound.org/s/111159/); Ceox (CC0) [128674](https://freesound.org/s/128674/), [128673](https://freesound.org/s/128673/); chaosdreamer13 (CC0) [463795](https://freesound.org/s/463795/); daatg (CC0) [95081](https://freesound.org/s/95081/); deleted_user_984625 (CC0) [69611](https://freesound.org/s/69611/), [69606](https://freesound.org/s/69606/); drandarko (CC0) [240971](https://freesound.org/s/240971/); Hoerspielwerkstatt_HEF (CC0) [345259](https://freesound.org/s/345259/), [345268](https://freesound.org/s/345268/); Insidebeat (CC0) [245110](https://freesound.org/s/245110/); MustardPlug (CC0) [395058](https://freesound.org/s/395058/); OttoRecV8 (CC0) [169938](https://freesound.org/s/169938/); Snapper4298 (CC0) [156681](https://freesound.org/s/156681/); Teacoma (CC0) [351108](https://freesound.org/s/351108/).
