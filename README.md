# YAMVO: Cuatro Torres, día 12

Juego de supervivencia zombi en primera persona ambientado en el norte de Madrid (2 x 2,3 km reales: Cuatro Torres,
La Paz, Chamartín, Plaza de Castilla). Funciona en el navegador, sin instalar nada.

## Jugar en local

    cd juego && python3 -m http.server 8000

y abrir http://localhost:8000 (hace falta internet la primera vez para cargar three.js).

## Estructura

- `juego/index.html`: página, menús e interfaz.
- `juego/js/`: `mundo.js` (ciudad y colisiones), `luz.js` (cielo, reflejos trazados, sombras, postproceso), `texturas.js` (fachadas y suelos),
  `torres.js` (interiores y azoteas), `modelos.js` (coches, árboles, helicóptero, armas), `sonido.js`, `zombis.js`, `juego.js` (jugador, misiones, vuelo).
- `juego/gente/`, `juego/muebles/`, `juego/sonidos/`: personajes animados, muebles con sus texturas y grabaciones.
- `juego/datos/`: la ciudad ya convertida (coordenadas en decímetros; x este, z sur; origen 40.4760, -3.6875).
- `herramientas/descargar_datos.py` y `construir_ciudad.py`: regeneran los datos. Para otra zona se cambian los límites en ambos.
- `herramientas/planos_torres.py`: planos de las cuatro torres a partir de los edificios. `personajes.py`, `une_personajes.py`, `simplifica.mjs` y `manos.py`:
  personajes, animaciones y manos. `muebles.mjs`: muebles.
- `juego/js/` también: `calle.js` (losetas, señales, semáforos, rótulos y placas), `detalle.js` (balcones, árboles, Madrid lejano), `ibiza.js` (SEAT Ibiza TDI con interior),
  `heroe.js` (superhéroe), `efectos.js`, `opciones.js`, `fotos.js` (materiales escaneados),
  `obra.js` (planos de una casa de tres plantas) y `casa.js` (su material único, reflejos, pantallas, espejos y campanadas).
- `herramientas/hornea_casa.js`, `hornea_casa.cpp` y `hornea_casa.py`: calculan la luz del interior por trazado de caminos y la guardan en `juego/datos/casa_*`.
- `juego/datos/barrio.json` (opcional, no incluido): una segunda zona con esa casa. Se genera con `construir_ciudad.py` y sus límites en metros. Sin ese archivo el juego funciona igual, sin el modo de la casa.
- `herramientas/lejos.py`, `sierra.py`, `satelite.py`, `comercios.py`: Madrid alrededor, sierra, color real de suelo y tejados, y nombres de comercios.
  Orden: `lejos.py monta`, después `satelite.py`; `construir_ciudad.py`, después `comercios.py`.
- Foto aérea real (`juego/datos/orto/`, `juego/js/orto.js`): `foto_aerea.py` la descarga, `suelo_real.py` le quita sombras y coches y saca líneas y árboles,
  `arboles_reales.py` planta esos árboles en `cosas.json` (después de `construir_ciudad.py`) y `lejos_real.py` hace los alrededores (después de `satelite.py`).
  Zona jugable: `foto_aerea.py <carpeta> -1024 -1040 1024 1520 512 2048`. Alrededores: `foto_aerea.py <carpeta> -3598.8 -5996.4 6139.2 6773.7 2560 1024`.
- `herramientas/movil.py` y `juego/js/movil.js`: versión ligera para teléfonos (texturas pequeñas en `juego/movil/` y memoria liberada al subir a la gráfica).
- `herramientas/prueba.js`: prueba automática por partes (tiros, calle, historia, torres, ibiza, heroe, casa, viaje). Necesita Playwright y el servidor en marcha.

## Modos y teclas

Historia, Superhéroe, Supervivencia y Explorar. En coche: V cambia entre dentro y fuera, F luces, H claxon. Héroe: Espacio dos veces para volar,
Mayús supervelocidad, 1 a 6 poderes, Q tiempo lento, F visión térmica. O abre el modo foto.

## Qué es real y qué no

- Reales: nombres de calles y de unos 290 comercios, suelo, tejados y líneas de los carriles (foto aérea oficial PNOA, 25 cm por píxel en la zona jugable y 3 m alrededor), relieve de la sierra, calles, plantas de edificios, altura de las torres, parques, paradas, semáforos y la posición y el tamaño de unos 12.000 árboles, detectados en esa foto.
- Estimadas: la altura de la mitad de los edificios (1.432 de 2.875), según sus vecinos.
- Aproximadas: las cuatro torres. Su contorno y altura son reales; el dibujo del cristal es propio, con los tonos ajustados mirando fotos de Wikimedia Commons.
- Inventados: interiores de las torres, helipuertos, fachadas, coches, la especie de cada árbol, la historia. El terreno es plano. Los zombis solo salen en la zona detallada. El Ibiza está modelado a mano con fotos de referencia, no con planos de fábrica.

Datos: © colaboradores de OpenStreetMap (ODbL) y Overture Maps Foundation, versión 2026-12-16.0. Horizonte: contiene datos modificados de Copernicus Sentinel (2026).
Suelo, tejados, marcas viales y árboles: ortofoto PNOA © Instituto Geográfico Nacional, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es), [scne.es](https://www.scne.es), retocada (sin sombras ni coches en la calzada).

## Gráficos

Los reflejos se trazan por rayos en el sombreador contra un mapa de alturas de la ciudad: no usan el RTX de la tarjeta, porque el
navegador no da acceso a él. Hay tres niveles (altos, medios, bajos) y uno automático que baja si el juego va lento.

## Licencias de los materiales

- Personas y manos: MakeHuman (CC0), a través del paquete `ara3d-data`.
- Animaciones: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."
- Muebles y texturas interiores: Poly Haven (CC0), a través de `fitout-assets`.
- Persianas y ventanas (`juego/fotos/ventanas.webp`): recortadas, enderezadas y retocadas a partir de tres fotos de Ricardo Ricote Rodríguez en Wikimedia Commons, CC BY 3.0:
  [La Ventilla (1)](https://commons.wikimedia.org/wiki/File:La_Ventilla_-_panoramio_-_Ricardo_Ricote_Rodr%C3%AD%E2%80%A6_(1).jpg), [Almenara (13)](https://commons.wikimedia.org/wiki/File:Almenara,_Madrid,_Spain_-_panoramio_(13).jpg) y [Almenara (14)](https://commons.wikimedia.org/wiki/File:Almenara,_Madrid,_Spain_-_panoramio_(14).jpg).
- Sonidos: Kenney, OpenGameArt y Freesound (CC0), a través de `game-sound-effects`.

## Siguientes capítulos (sin hacer)

1. Base militar de El Goloso. 2. La sierra de Guadarrama. 3. Más interiores: hospital, estación y metro.
