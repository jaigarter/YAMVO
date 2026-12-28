# El oído

Escucha un sonido o una canción y le pone nota. Sirve para dos cosas: apartar lo que suena a juguete, a videojuego, a campanita o chilla (de ahí sale `js/criterio.js`), y elegir la tanda de la criba entre muchas candidatas.

Son dos modelos abiertos y un gusto:

- [larger_clap_music_and_speech](https://huggingface.co/laion/larger_clap_music_and_speech), de LAION (Apache 2.0): dice cuánto se parece un audio a una frase, como «techno oscuro e hipnótico» o «sinte agudo que chilla».
- [audiobox-aesthetics](https://huggingface.co/facebook/audiobox-aesthetics), de Meta (CC BY 4.0): disfrute, limpieza de la producción y complejidad.
- `gusto.py`: con qué frases suma y con cuáles resta, y cuánto se acerca a unas canciones de referencia que no están aquí. Los pesos salen de comparar con 231 votos de la criba.

Hay que bajar los dos modelos a `clap/` y `aes/`, y el código de audiobox-aesthetics a `src/`. No van en el repositorio ni en la app: la app solo lleva las notas ya puestas.

| | |
| --- | --- |
| `lote.py CARPETA SALIDA` | Escucha una carpeta entera. Se puede parar y seguir, y partir en trozos con `PARTE=0/3` |
| `juzga.py` | De eso, la nota de cada sonido y de cada instrumento |
| `cata.py CARPETA` | Una tabla por canción: gusto, a qué suena, producción y reparto de graves a agudos |

**Hasta dónde llega.** Por separado, la nota de producción no acierta el gusto de nadie (como tirar una moneda). Con las frases acierta siete de cada diez veces al decir cuál de dos canciones se votó que sí y cuál que no: la quinta parte peor puntuada tuvo un 9 % de síes y la mejor un 56 %. Ordena bien los extremos; en medio, manda la persona.

`gusto.py` y `cata.py` leen `oido/escala.npz` y `oido/ref.npz`: la escala sale de los votos y las referencias son canciones con dueño, así que no van aquí. Con otros votos y otras canciones se hacen otros.
