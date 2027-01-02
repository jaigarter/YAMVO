# Yamvo V2

Una página nueva, hecha con lo mejor del estudio de antes y sin sus compositores: `v2/`. La de antes sigue entera y se describe más abajo.

- **Canciones de la fábrica.** Once, cada una con su ritmo, su sonido y su cuadro: cinco de techno sin una sola palma, una de house, tres de hip hop y dos de lofi. Algunas llevan la voz de una persona (ccMixter, CC BY 3.0) y un botón para oírlas con ella o sin ella; el resto son instrumentales. Todas se abren pista a pista.
- **La Fábrica.** Todos los loops, y en cada canción «Cómo se hizo»: qué se encargó y de quién se aprendió, las tomas que se tiraron con sus notas, las pistas sueltas sonando, los golpes doblados, qué se arregló en la mezcla comparada con discos de referencia y por qué salieron de ahí esos loops.
- **La máquina.** Eliges de dónde cortar, cambias los trozos de sitio, los pones al revés, frenas el disco, le das cinta, filtro y sala, siempre comparando con cómo era. Sale a la canción, a Míos, a WAV, o se convierte en una canción con partes. Un loop no es un archivo: es una receta en su nombre (`v2/loops.js`).
- **Su voz, mi canción.** Subes un tema, saca la voz dentro de tu equipo y la pone sobre la canción de la fábrica que mejor le case en tempo y tono.
- **Encargos y votos.** Lo que pides y lo que votas se guarda contigo, para la siguiente tanda.

| | |
|---|---|
| `v2/base.js` | estilos, volúmenes, votos, y cómo una canción de la fábrica se vuelve proyecto |
| `v2/loops.js` | la receta de un loop: corte, orden, tono, cinta, filtro y sala |
| `v2/fabrica.js` | las pantallas de la Fábrica y la canción que sale de un loop |
| `v2/app.js`, `v2/index.html`, `v2/v2.css` | la app; lo demás viene de `js/` y `style.css` |
| `tools/v2/` | la cadena entera, en orden: `tanda.py` (los encargos), `ventanas.py` y `elige.py` (oír y elegir), `arma.py` (compás, golpes, partes y loops), `pule.py` (color, anchura que aguanta en un solo altavoz, golpe de la batería, bajo que se aparta y volúmenes), `monta.py` y `junta.sh` (la carpeta para subir), `disco.js` (la canción terminada, a un volumen por estilo), `corrige.py` (la compara con los discos y le devuelve lo que falta a `pule.py`; dos vueltas) y `mezcla.py` `mezcla.py` (el antes y el después que enseña la Fábrica) |
| `tools/v2/` (tanda limpia) | `techno.py` (el esqueleto medido en una canción de referencia, con riffs y melodías propios), `teclas.py` (cómo se colocan las manos en el piano, y el revisor de choques), `casa.py` (las canciones de piano moderno: acordes, figuras de golpes, mapas y sonido), `musicos.py` (los instrumentos grabados), `limpio.py` (picos, suma y limitador), `fichas2.py` (lo que cuenta la página) y `guardadas.json` (canciones de otras tandas con un sí) |
| `tools/v2/` (tanda de voces) | `voces.py` (limpia la voz, la afina nota a nota y la ajusta al compás), `taller.py` (sintes, músicos que caen justo en su casilla porque se descuenta lo que tarda cada grabación en sonar, y el aviso de choques), `temas.py` (las trece canciones, escritas nota a nota), `portadas.py` (los cuadros, dibujados con cálculo) y `fichas2.py` (los textos). `D=carpeta python3 temas.py tp1` hace una; `MIRA=1` solo revisa la partitura. |
| `tools/v2/` (techno desde abajo) | `suelo.py` (cuatro canciones construidas sobre un bombo afinado a la tónica; todo lo demás vive detrás y por debajo), `aplomo.py` (el revisor: bombo, retumbe y pistas en tono, tope de notas por zonas, graves y fuerza contra las referencias), `caras6.py` (sus portadas) |
| `tools/v2/` (más de todo) | `nueve.py` (tres canciones de discos sin usar: hip hop, house y lofi; `ensancha` abre un disco grabado en mono sin tocar lo que se oye en un móvil), `mas.py` (kits de escobillas, orquesta, madera y bombos afinados, y cuatro instrumentos), `caras7.py` (sus portadas) |
| `tools/v2/` (tanda techno house) | `casatec.py` (techno house de 123 a 131 con melodía, y dos house nuevos; el revisor no deja salir una canción con notas a medio tono), `ocho.py` (segunda tanda de discos: un cambio de disco a mitad de canción), `caras5.py` (sus portadas), `baterias.py` y `nuevos.py` (escobillas, pieles, guitarra archtop y piano FM). Lo medido en «Inferno» y «Ce Soir», en `docs/SIETE.md` |
| `tools/v2/` (tanda de samples) | `disco_.py` (endereza un disco, lo afina a 440, busca el uno y los mejores bucles), `mpc.py` (la caja de cortar: girar, picar, bajo separado y doblado, filtro, roturas), `cortes.py` (las catorce canciones), `caras3.py` (sus portadas) y `atiempo.py` (cuántos milisegundos se separa cada pista de la rejilla). Los discos los compone y toca ACE-Step sin batería: no se samplea a nadie. `D=carpeta python3 cortes.py sn1` hace una. |
| `tools/v2/` (voces y banco, 1 de enero de 2027) | `cantan.py` (raperos y cantantes de verdad sobre las canciones de discos: limpia, estira, afina nota a nota, busca dónde encaja cada frase con los acordes y coloca los acentos como en los discos medidos), `nuevos.py` (15 instrumentos grabados nota a nota, con sus fuerzas igualadas y la afinación medida en cada grabación) y `baterias.py` (5 baterías nuevas y 25 reparadas: fuera botones mudos y golpes cortados). Dejan `nuevos.json` y `baterias.json`, que `monta.py` mete en el banco. Las listas `INST` y `KITS` de `monta.py` mandan: 39 instrumentos y 30 baterías. |
| `test/v2.js` | la prueba de todo, con ratón |

La página admite 256 MiB en total (268,4 MB). Con quince canciones, dos de ellas con su voz aparte, ocupa 264,7: casi llena. Discos en MP3 de calidad 2, pistas entre 4 y 7 según el instrumento, salas a 48 kbps e instrumentos estéreo largos en calidad 2 (`monta.py`; con `YA=1` no repite lo que suena igual que la última vez). Para otra tanda hay que quitar algo antes.

---

# Yamvo

Estudio de música en el navegador, al estilo de Logic pero sin pelearse con botones. Hecho sobre todo para house, hip hop y hard techno; también garage, disco, soul, jazz, funk y afrobeat.

- **Montar.** La manera de hacer una canción tú, capa a capa, con un profe al lado. En cada paso propone cuatro opciones que ya pegan con lo que llevas (cada una la escribe el compositor del estilo para tus mismos acordes), las oyes dentro de la canción, cuenta en dos frases qué hace esa capa y dice cuál pondría. Con las capas puestas se elige cómo contar la historia y cómo cae el golpe, y sale un mapa de partes por capas que se toca con el dedo: suena, se asoma o calla. Luego el profe va dando un consejo cada vez, con el arreglo hecho, y se oye el antes y el ahora. Lo que vas aprendiendo queda apuntado. Todo se puede pedir también con palabras.
- **Tócala en directo.** Con la canción sonando, las capas son botones y el filtro, la sala y el eco se abren arrastrando el dedo. Lo que haces queda grabado como la historia de la canción, y se puede deshacer. Es `js/directo.js`.
- **Tararéala o márcala.** Cantas o silbas una melodía al micro, o marcas un ritmo con el dedo, y entra como una capa: las notas caen en la escala y en su tiempo, con el instrumento que elijas. Es `js/tararea.js`; el micro no sale de tu equipo.
- **Edición libre.** Las pistas son regiones que se ponen donde se quiera: mover, recortar, estirar sin cambiar el tono, repetir en bucle, partir, unir, copiar, pegar, duplicar, dar la vuelta, fundir. Las pistas se reordenan arrastrándolas. Hay automatización de volumen, filtro y espacio, partes de la canción que se mueven enteras, y deshacer para todo.
- **Sonidos de verdad.** 1.753 loops, voces y golpes, 73 instrumentos muestreados y 37 baterías a la vista; otros 95 sonidos y 12 instrumentos están apartados porque suenan a juguete o chillan, y solo los usan canciones que ya los llevaban. Son de los packs de [SampleRadar](https://www.musicradar.com/news/tech/free-music-samples-royalty-free-loops-hits-and-multis-to-download), de instrumentos libres grabados nota a nota, de los artistas de Freesound que se citan abajo, de nuestra propia fábrica de loops y de discos de bandas de jazz militares de Estados Unidos. La biblioteca enseña primero los que casan con el tempo y la tonalidad de tu canción.
- **Canciones montadas.** Eliges un estilo o lo dices con palabras, y monta una canción entera: de 25 a 33 pistas en hip hop y house, con partes de largos distintos, cortes y cambios de cara; de 13 a 27 en los demás.
- **La criba.** Canciones enteras, desde el primer segundo, que se pasan con el dedo. Debajo de la portada hay un mapa: cada parte es un botón, más alto cuanto más suena, y tocándolo se salta ahí. Se vota sí, no, o «casi» y dices qué parte sobra. Con un sí, la canción entra entera en Tus canciones. De lo que votas sale tu gusto (qué disco, qué batería, qué bajo…), que pesa en todo lo que se monta después. Trae sesenta y siete canciones y, cuando se acaban, hace más. Cuatro de cada diez ideas nuevas salen de cruzar dos que te han gustado, y la tarjeta dice cuáles.
- **Un pianista detrás.** En cada canción hay alguien que toca por debajo del tema, y nunca igual: gotas sueltas arriba, arpegios, acordes rodados, piano de salsa, de iglesia, de bar, a contratiempo, en octavas, contestando o improvisando. Encima va una melodía de ocho compases que dice algo, lo repite cambiado, lo contesta y lo cierra, a veces con una segunda voz.
- **Voces de personas.** Cantantes que publicaron su voz con licencia abierta, recolocadas en la rejilla y puestas solo donde no chocan, y una voz grave hablada para el techno y el house. La mayoría de las canciones son instrumentales.
- **Nada desafina.** Cada canción se examina sola antes de salir: se sabe qué notas suenan en cada grabación y en cada instrumento, y lo que choca se mueve o se quita. El mismo examen está en el estudio, en Retocar > Arregla lo desafinado.
- **Oír sin entrar.** Cada canción tiene su botón de escuchar en el inicio, con una barra abajo que enseña el mapa del tema y pasa a la siguiente. Encima, un buscador y filtros por estilo.
- **Retocar.** Otra batería, otro bajo, otra estructura u otra grabación, y el resto de la canción se queda como está.
- **Moldes.** Seis maneras de hacer house (el acorde, el piano, el disco filtrado, de noche, la voz y el riff) y cinco de hip hop (el disco, el piano, la voz, la melodía y la niebla), cada una con sus formas.
- **Tu letra.** Escribes una letra y sale la canción a su medida: cada estrofa y cada estribillo miden lo que se canta en ellos, y la música se aparta mientras hay voz. La grabas tú encima, o se canta fuera de la página con `tools/canta/`.
- **Tu voz.** Rapeas o cantas encima de un ritmo, o subes una grabación, y monta el tema alrededor: saca el tempo de las sílabas, pone las estrofas donde hablas, deja sitio y contesta en los huecos.
- **Tus discos y tus loops.** Echas un puñado de loops o un .zip (de Looperman o de donde los tengas): los que llevan notas se cortan solos y salen en la criba con ideas hechas con ellos. También un vinilo grabado o cualquier audio: le quita la batería y la voz si quieres, propone los mejores trozos y hace un tema con el que elijas.
- **Teclados que responden.** El piano de cola, el Rhodes del 77 y el Wurlitzer están grabados a varias fuerzas: tocar más fuerte cambia el timbre, no solo el volumen. Todos los instrumentos están igualados y afinados nota a nota, para que ninguna salte por encima de su vecina.
- **Muestreador.** Un disco se trocea en dieciséis, los trozos se tocan como en una MPC y se cortan entre ellos. Cada pista tiene un mando SP-1200: 26 kHz y 12 bits.
- **Remix.** Metes una canción y la separa en voz, batería, bajo y resto dentro de tu equipo. Puedes quedarte las pistas o pedirle una base nueva que siga sus acordes. Para publicar un remix de otra persona hace falta su permiso.
- **Grabar.** Con el teclado del ordenador, un teclado MIDI o el micro.
- **Sacarla.** MP3 a 320, WAV de 24 bits, pistas sueltas o MIDI.
- **Corte para un vídeo.** En Exportar: 15, 30 o 60 segundos con la mejor caída dentro, en compases justos para que al repetirse enganche, y la lista de segundos en los que cambiar de plano.
- **Vídeo vertical.** De ese mismo corte sale un vídeo de 1080×1920 con la portada, o una foto tuya, que se mueve con el bombo de la canción. Se graba en el navegador, sin subir nada.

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

Con `tools/discos.py` se preparan los instrumentos, la batería de jazz y los discos troceados, con `tools/capas.py` los teclados a varias fuerzas, con `tools/iowa.py` los vientos y el contrabajo de Iowa, y `tools/junta.py` lo une todo en `bank/`. Después, `tools/coros.py` añade las frases cantadas con sus coros y `tools/mas.py`, más loops de piano y Rhodes. `tools/anade.py` mete un instrumento suelto y descarta las notas que el pack traiga cortadas; después, `tools/iguala.py`. Los packs ocupan unos 19 GB. Hacen falta `curl`, `unzip`, `ffmpeg`, y en Python `numpy`, `scipy` y `soundfile`. Después, cualquier servidor web sirve:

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
| `js/musico.js` | Qué toca el pianista por debajo y qué melodía va por encima. Solo notas |
| `js/oficio.js` | Cómo se hacen el hip hop y el house. El hip hop sale de un disco troceado, de unas teclas tocadas a mano o de un kit grabado por los mismos músicos; el house, de acordes tocados; el bajo se toca y las partes salen de quitar y poner |
| `js/familias.js` | Qué bucles se grabaron juntos (`tools/familias.py`): se afinan y se proponen a la vez |
| `js/igual.js` | Cuánto sobra o falta en cada nota de cada instrumento (`tools/iguala.py`). Solo lo usan las pistas nuevas: las canciones guardadas suenan como estaban |
| `js/temas.js` | El cancionero: cuarenta y dos temas escritos a mano, con sus acordes y una melodía de pocas notas |
| `js/libro.js` | Quien toca el cancionero: elige tema (o una banda que grabó junta), tono, instrumento, bajo y batería, y lo monta con un orden claro. De aquí sale todo el hip hop y el house nuevo |
| `js/pulso.js` | El compositor de ahora (v37) para hip hop, house, deep y garage: familias de ritmos, formas asimétricas, una segunda grabación y remates |
| `js/suave.js` | El techno suave de la v37. Ya no se ofrece: solo rehace sus canciones |
| `js/montar.js`, `js/profe.js` | Montar una canción: de dónde salen las opciones, las partes, los consejos y lo que se aprende; y la pantalla |
| `js/niebla.js` | El techno con niebla (v38), de 124 a 135: bombo duro, retumbe y una grabación de verdad a media velocidad, tapada y con mucha sala |
| `js/directo.js`, `js/tararea.js`, `js/video.js` | Tocar la canción en directo, meter una melodía o un ritmo tuyo, y el vídeo vertical |
| `js/criterio.js` | Lo que opina el oído de cada sonido, y lo apartado (`tools/oido/`) |
| `js/duro.js` | El hard techno house: progresión, motivo, tema, subidas y caídas |
| `js/lab.js`, `js/recetas.js` | El laboratorio de loops: acordes, manos, bajo, frase, ritmo y cinta. `tools/laboratorio.js` escribe las recetas que no chocan; hay que volver a lanzarlo si cambia `js/lab.js` |
| `js/labo.js` | Las pantallas del laboratorio y de las voces |
| `js/afina.js`, `js/tonos.js` | El juez: qué notas suenan en cada momento, cuánto chocan y cómo se arregla; y la nota de cada bombo y timbal |
| `js/canta.js` | Dónde entra una voz, a qué tono y con qué frase |
| `js/notas.js`, `js/golpes.js` | Las notas de cada grabación (`tools/notas.py`) y ritmos tocados por baterías (`tools/golpes.py`) |
| `js/salon.js` | Oír, buscar y filtrar en el inicio |
| `js/autor.js` | El compositor de la v25. Solo se usa para rehacer sus canciones, igual que `oficio.js` rehace las de antes |
| `js/criba.js`, `js/ideas.js` | La criba, los votos y el gusto; las canciones de salida |
| `js/voz.js` | Oír una voz: frases, sílabas, tempo y tono, y el tema hecho a su medida |
| `js/letra.js` | La canción hecha a la medida de una letra |
| `tools/canta/` | Las voces cantadas y rapeadas: el modelo que las hace, los medidores y la selección de tomas |
| `tools/oido/` | El oído: escucha y puntúa sonidos y canciones |
| `tools/nuevos.py` | Mete packs nuevos en el banco y le hace sitio quitando lo que no usa ninguna canción |
| `tools/fabrica.py`, `tools/artistas.py`, `tools/voces_gente.py` | La fábrica de loops propios, los loops de artistas y las voces de personas |
| `js/disco.js` | Buscar en un disco los trozos que dan juego y cortarlos por los golpes |
| `js/tuyo.js` | Las pantallas de Tu letra, Tu voz y Tus discos |
| `js/vista.js` | La línea de tiempo |
| `js/editor.js` | Biblioteca, editor de notas y de audio, canal, mezcla y teclado |
| `js/app.js` | Inicio, transporte, órdenes, grabación, guardar, exportar |
| `js/oido.js` | Tempo, tono, acordes y notas de un audio |
| `js/separa.js`, `js/separa-wasm.js`, `bank/separa.bin` | La red que separa canciones. `tools/separa/` la compila |
| `js/export.js`, `js/corte.js`, `js/mochila.js`, `js/toma.js`, `js/spoti.js`, `js/art.js`, `js/dsp.js` | Archivos, cortes para vídeos, packs en .zip, afinar la voz, Spotify, portadas, cálculos |

**Cómo elige el montador.** De cada loop con notas se guardan sus acordes medio compás a medio compás, y de cada ritmo dónde pega y cuánto swing tiene. El tema manda; el bajo y las demás capas entran solo si comparten notas con lo que ya suena, moviéndolas como mucho cuatro semitonos. `test/canciones.js` monta canciones de todos los estilos y comprueba que ninguna región esté rota.

**Cómo mezcla.** Escucha el trozo más lleno grupo a grupo (bombo, resto del ritmo, bajo, música y voz) y los coloca con el reparto medido en ocho canciones de referencia ya separadas: más de media canción es grave, la batería manda y la música queda un escalón detrás.

**De dónde sale lo que hace.** Nada de esto es de oído: son medidas y entrevistas.

- *Los votos.* Entre las canciones que gustan y las que no, la mezcla mide casi igual; lo que cambia es qué se toca. En el house gustan los golpes de acorde a contratiempo con la mano recogida y otro teclado debajo, el swing del 57 % para arriba y melodías de pocas notas; en el hip hop, empezar por la melodía.
- *Discos de referencia.* De ahí salen la anchura por bandas, el brillo, el bombeo y cuánto subgrave hay. Lo grabado en mono se abre con el mando Estéreo, que al juntar los dos lados desaparece sin dejar rastro.
- *Baterías de verdad.* 34 tomas de hip hop del [Groove MIDI Dataset](https://magenta.tensorflow.org/datasets/groove) (Google, CC BY 4.0): el charles más fuerte cae con la caja y las semicorcheas sueltas van a la mitad.
- *Quien inventó el swing de las cajas de ritmos.* [Roger Linn](https://www.attackmagazine.com/features/interview/roger-linn-swing-groove-magic-mpc-timing/): swing y fuerza de cada golpe, y nada de desajustes al azar.
- *J Dilla.* El pulso «Detroit» del hip hop. [Dan Charnas](https://www.okayplayer.com/originals/j-dilla-time-book-dan-charnas-interview.html), que escribió su biografía, colocó una producción suya sobre la rejilla y vio los charles rectos y la caja adelantada. Las medidas de aquí salen de un disco de The Roots, comparado con uno de Pete Rock: charles sin swing, caja unos 10 ms antes que ellos y el bombo a unos 15 ms arriba o abajo. Cada pista lleva su propio tiempo, y el desajuste es siempre el mismo en cada vuelta: programado, no al azar. Los acordes se cortan y vuelven a entrar como en una caja de ritmos.
- *Menos alegre y sin agudos.* El compositor de ahora (`js/noche.js`) solo escribe en menor y ninguna nota que escribe pasa del Do de la quinta octava. Casi siempre manda una grabación de un músico de verdad, elegida por medida entre más de mil: en menor y con muy poco por encima de 2.500 Hz. Se baja como en una cinta, tono y velocidad a la vez, y de ahí sale el tempo. Encima no hay melodía: cambia el filtro, el corte y quién toca. En parte del house, en vez de la grabación hay un acorde tocado que se mueve en paralelo.
- *Las voces.* Medidas nota a nota contra el afinador, casi la mitad (328 de 671) se iban más de 20 centésimas. Esas ya no se ofrecen (`js/desafinan.js`). Las nuevas son 16 frases de [Producer Space](https://producerspace.com/) (CC0), escogidas entre las que clavan la nota de 324 medidas, y las canciones salen sin voz salvo muy de vez en cuando.
- *La vida.* Medido contra discos de verdad, de una vuelta de dos compases a la siguiente ellos cambian entre un 20 y un 60 %; aquí era entre un 6 y un 16 %. `js/vida.js` es una segunda pasada sobre la misma canción: frases de ocho compases que dicen, contestan y rematan, un bajo que camina por la escala hacia el acorde que viene, otra toma del mismo batería y, si lo hay, otro músico de la misma sesión, elegido por las notas que comparte con el primero.
- *La historia.* `js/historia.js` hace que la canción se cocine: una melodía suave y lejos, una base floja detrás del filtro, el bajo, la melodía con eco, la base de verdad, la melodía dicha de otra manera, un respiro, la cumbre y la recogida. Son los mismos sonidos; cambia cuándo entran, a qué volumen y cuánto se abre el filtro. Medido parte a parte, va de unos −25 a unos −10 LUFS.
- *Más deprisa y con más discos.* De la v32: el hip hop va casi siempre entre 88 y 103 BPM (antes, entre 74 y 95) y el house entre 121 y 127. Entran 35 grabaciones más, y 36 tienen una hermana de la misma sesión que hace de segunda parte, en vez de repetir el mismo bucle. La base completa llega entre los 15 y los 40 segundos. Fuera las melodías inventadas y los pianos y wurlitzer del house, que en la criba no gustaron.
- *Voces que cantan.* Las hacía, hasta la v33, [ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5) (MIT), un modelo de música, no un lector de texto. Reciben una guía a capela con la letra en su sitio y la cantan a su manera: la de ella lleva la melodía, y la del rapero, la entonación dibujada, porque sin ella el modelo se queda casi en una nota (cuatro semitonos de recorrido, frente a los ocho de un rapero de verdad). De cada parte se hacen varias tomas y se queda una: se comprueba que se entienda la letra (Whisper), que la voz tenga cuerpo y ganas (CLAP) y que afine con la canción. Los nombres, la voz y las letras son inventados. Las herramientas están en `tools/canta/`. Solo llevan voz las canciones que se escribieron para ella.
- *Voces de personas (v34).* Medidas, las del modelo caían al azar respecto al pulso (acuerdo con la semicorchea de .04–.05, donde 0 es azar y 1 es clavado). Ahora son grabaciones de personas con licencia CC BY: se limpian o se separan de su mezcla, se mide dónde cae cada sílaba (`tools/gente.json` dice qué obra es cada una) y el tema se monta a su tempo. En la mezcla final quedan entre .38 y .60, a unos 10 ms de la rejilla. `tools/voces_gente.py` las mete en el banco con su ficha.
- *Loops de artistas (v34).* De los 9.455 loops del [Freesound Loop Dataset](https://zenodo.org/records/3967852) se midieron los de quienes más se acercan a lo que aquí gusta (menor, oscuro, tocado) y entraron cinco autores: Erokia, Carlos Carty, stixthule, SandyRB y RytmenPinnen. `tools/artistas.py` recorta cada loop, lo pone en la rejilla y guarda autor y licencia en `tools/autores.json`.
- *La fábrica de loops (v34).* `tools/fabrica.py` escribe y toca sesiones de cuatro compases: teclas A, teclas B y su bajo, con los mismos acordes para que casen. Cinco reglas sacadas de cómo trabajan quienes viven de esto: pocas notas y con hueco para la batería, un acorde que se queda cojo, manos que no caen a la vez, una sola textura (cinta, sala) para todo y dos vueltas distintas. Se hicieron 130 y se quedaron las 21 mejores.
- *El techno con niebla (v38).* El de la v37 salió blando y no gustó ninguno. Ahora el bombo es duro y va delante, con su retumbe, y la melodía es una grabación entera tocada a media velocidad, hasta nueve semitonos más grave, con el brillo quitado y mucha sala, que se agacha con cada golpe: [atmósferas en el techno](https://www.musicradar.com/how-to/techno-ambience-atmosphere), [cómo se hizo «Morkhal»](https://magneticmag.com/2026/01/how-it-was-made-morkhal/), [samples para un techno ambiental](https://samplefocus.com/blog/how-to-make-ambient-techno-with-samples/). Se hicieron canciones con cuarenta y cinco grabaciones, se escucharon con el oído y pesan más las que salieron mejor.
- *Más niebla (v39).* `tools/niebla.py` baja, limpia, afina y recorta los loops de Freesound (solo CC BY y CC0) y de los packs que el oído puso arriba por su niebla: 43 entraron de 163, y salieron 100 que no usaba ninguna canción y tenían la nota baja. La tonalidad se da por buena solo si coinciden el espectro y las notas.
- *El oído (v38).* Se pasó por los 1.905 sonidos y los 85 instrumentos del banco. `tools/oido/LEEME.md` cuenta cómo está calibrado y hasta dónde acierta.
- *El techno de ahora (v37).* Más lento, con el bombo redondo por delante y todo lo demás suave: [melodic house y techno paso a paso](https://www.beatportal.com/articles/899368-step-by-step-guide-to-creating-a-melodic-house-techno-track-anyma-miss-monique-artbat-stephan-bodzin), [el retumbe del bombo](https://www.musicradar.com/how-to/rumbling-techno-kick), [el dub techno por dentro](https://www.attackmagazine.com/technique/beat-dissected/basic-channel-style-dub-techno/) y [qué ha sido viral en 2026](https://www.edmsauce.com/2026/03/27/most-viral-tiktok-edm-electronic-tracks-of-2026-so-far/).
- *El último repaso (v37).* `pule`, en `js/afina.js`, mira nota a nota: si una nota escrita cae a un semitono de lo que suena en otra pista, se acorta, se mueve al acorde o se calla. De 60 borradores de hip hop chocaban 20; ahora, 4, y cuando toca uno la canción se vuelve a empezar.
- *Que nada desafine (v35).* Las notas de cada grabación se sacaron con [Basic Pitch](https://github.com/spotify/basic-pitch) y su afinación se midió al centésimo (`tools/centesimas.py`). Con eso se calcula qué parte del tiempo hay dos notas graves o largas a un semitono: antes llegaba al 29 % en la peor canción; ahora lo normal es menos del 1 %. `test/canciones.js` lo comprueba.
- *Ritmos y formas (v35).* Las familias de ritmo del house y del garage siguen los despieces de [Attack Magazine](https://www.attackmagazine.com/technique/beat-dissected/create-syncopated-2-step-grooves-like-a-pirate/), y las del hip hop son tomas del Groove MIDI Dataset. Cada canción usa dos o tres familias distintas. De veinticuatro canciones seguidas salen entre veinte y veinticuatro estructuras diferentes.
- *Hard techno (v35).* Medido en dos discos de referencia, sin copiar nada de ellos: 140 a 146 BPM, el grave 9 dB por encima de los medios y cortes de 8 o 16 compases en los que desaparece entero.
- *Hard techno (v36).* Todo sale de una progresión en menor de cuatro acordes. El motivo se escribe en peldaños del acorde, quien contesta está hecho del propio motivo, y encima hay un tema de ocho compases escrito a mano. Las subidas (redoble, tartamudeo, vacío y bombos que se juntan) usan grabaciones de ruido sin nota, y acaban en un silencio antes de la caída.
- *Afinar lo que no se miraba (v36).* La nota de cada bombo y cada timbal está medida en `js/tonos.js`, y se acercan a la fundamental o la quinta de la canción. Cuatro grabaciones del SH-09 y dos del Moog de `cb2` sonaban a otra nota de la que decía su ficha: se corrigen al cargar, en `js/banco.js`.
- *Un baterista por canción (v36).* La segunda batería de una canción es la primera, que se anima o se contiene; la tercera puede ser otra, pero con el mismo arrastre.
- *Sin cuerdas.* No gustaron: el compositor ya no usa violines ni chelos, tocados ni en loop. Siguen en la biblioteca.

Una canción guardada lleva su receta (`gen.noche` o `gen.libro` dicen con qué compositor se hizo), así que vuelve a salir igual aunque el compositor cambie.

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

```bash
node test/tuyo.js
```

```bash
node test/salon.js
```

```bash
node test/salas.js
```

```bash
node test/montar.js
```

```bash
node test/directo.js
```

```bash
node test/tuya.js
```

```bash
node test/video.js
```

Las nueve últimas usan Playwright. `test/pagina.js` maneja el estudio con ratón y teclado; `test/tuyo.js`, la criba, la letra, la voz y los discos, con un micro de mentira; `test/salon.js`, oír desde el inicio, retocar y arreglar lo desafinado; `test/salas.js`, el laboratorio y las voces; `test/montar.js`, una canción montada de principio a fin, en ordenador y en móvil; `test/directo.js`, `test/tuya.js` y `test/video.js`, tocarla, tararearla y el vídeo.

## Las canciones

`tools/canciones/` guarda seis temas escritos a mano, golpe a golpe, con la misma clase `Obra` que usa la app; `node tools/canciones/toca.js CARPETA azotea` los monta y los saca en MP3: tres de hip hop (`azotea`, `dulce`, `turno`) y tres de house (`parque`, `marea`, `escalera`). `discos.json` guarda los tiempos de los discos troceados.

## Sonidos y licencias

| Fuente | Qué aporta | Licencia |
|---|---|---|
| [SampleRadar](https://www.musicradar.com/news/tech/free-music-samples-royalty-free-loops-hits-and-multis-to-download), MusicRadar | Casi todos los loops, golpes y baterías (lista en `tools/packs.json`) | Libres de derechos para tu música, también comercial. No se pueden redistribuir |
| «Classic House Piano and Strings» y «Essential Synths», Cyclick Samples para MusicRadar | Los tres pianos de house (Kurzweil K2600 y Roland XP30), el órgano y el bajo FM | Libres de derechos para tu música. No se pueden redistribuir |
| [Salamander Grand Piano](https://github.com/sfzinstruments/SalamanderGrandPiano), Alexander Holm | Piano de cola | CC BY 3.0 |
| [Upright Piano KW](https://github.com/freepats/upright-piano-KW), FreePats | Piano vertical, dos fuerzas | CC0 |
| [jRhodes3d](https://github.com/sfzinstruments/jlearman.jRhodes3d), Jeff Learman | Rhodes del 77, tres fuerzas | Grabaciones CC BY |
| [E-Pianos](https://github.com/sfzinstruments/GregSullivan.E-Pianos), Greg Sullivan | Wurlitzer EP200, cuatro fuerzas | CC BY 3.0 |
| [Musical Instrument Samples](https://theremin.music.uiowa.edu/), Universidad de Iowa, Lawrence Fritts | Contrabajo de sala, flautas alto y baja, clarinete bajo y saxo alto | Para cualquier proyecto, sin restricciones |
| [Karoryfer](https://github.com/sfzinstruments), [Versilian Studios](https://github.com/sgossner/VSCO-2-CE) | Contrabajo, piano de pared, vientos, cuerdas, vibráfono, batería de jazz | CC0 |
| Bandas de jazz de la Fuerza Aérea y NORAD de Estados Unidos | Discos troceados, pack «Discos olvidados» | Grabaciones federales, de dominio público en Estados Unidos. Las composiciones pueden tener dueño: hay que comprobarlo antes de publicar |
| [OpenAIR](https://www.openair.hosted.york.ac.uk/), Universidad de York | Salas `ir/cuarto.wav` e `ir/capilla.wav` | CC BY-SA |
| Andi, 2011, en [Reverb.js](https://reverbjs.org) | Midiverb II de Alesis, `ir/larga.wav` | CC BY-SA 3.0 |
| [ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5), de ACE Studio y StepFun | El modelo que canta y rapea (`tools/canta/`) | MIT |
| [Signalsmith Stretch](https://github.com/Signalsmith-Audio/signalsmith-stretch) | Estirar y cambiar el tono | MIT |
| [SCNet](https://github.com/starrytong/SCNet), con pesos de [ZFTurbo](https://github.com/ZFTurbo/Music-Source-Separation-Training) | Separar canciones | MIT |
| [Producer Space](https://producerspace.com/) | 16 frases cantadas | CC0 |
| Erokia, Carlos Carty, stixthule, SandyRB, RytmenPinnen, josefpres, Robinhood76, LoopPacks, Khoon, waveplay_old y eardeer, en [Freesound](https://freesound.org) | 124 loops; cada uno con su enlace en `tools/autores.json` | CC BY y CC0 |
| Raphaella Rudd y Corey Andrew (con Monsieur Cortez), Richard Shekari, Young Trae Boogy y Mahogany Marie | Las voces de cinco canciones; enlaces en `tools/gente.json` | CC BY 3.0 |
| Donnie Ozone, [«Powerful»](https://archive.org/details/PowerfulacapellaVersion), [«Everybody's House»](https://archive.org/details/EverybodysHouse128BPM32barsDry) y [«She Likes Fashion»](https://archive.org/details/SheLikesFashion128BPM32barsDry) | 19 frases habladas | CC BY 4.0 y CC BY 3.0 |
| [Groove MIDI Dataset](https://magenta.tensorflow.org/datasets/groove), Google | Ritmos tocados por baterías profesionales | CC BY 4.0 |
| [Basic Pitch](https://github.com/spotify/basic-pitch), Spotify | Sacar las notas de cada grabación (fuera de la app) | Apache 2.0 |
| [lamejs](https://github.com/zhuker/lamejs) | Codificar MP3 | LGPL |

`tools/fichas.py` escribe `tools/fichas.json`: quién hizo cada sonido, con qué licencia, si se puede repartir suelto y en qué canciones de la criba suena.
