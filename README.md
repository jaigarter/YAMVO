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
- `herramientas/prueba.js`: prueba automática en cuatro partes (tiros, calle, historia, torres). Necesita Playwright y el servidor en marcha.

## Qué es real y qué no

- Reales: calles, plantas de edificios, altura de las torres, parques, paradas, semáforos y unos 1.600 árboles.
- Estimadas: la altura de la mitad de los edificios (1.432 de 2.875), según sus vecinos.
- Aproximadas: las cuatro torres. Su contorno y altura son reales; el dibujo del cristal imita su aspecto, no lo copia de fotos.
- Inventados: interiores de las torres, helipuertos, fachadas, coches, árboles de relleno, la ciudad más allá del muro y la historia. El terreno es plano.

Datos: © colaboradores de OpenStreetMap (ODbL) y Overture Maps Foundation, versión 2026-12-16.0.

## Gráficos

Los reflejos se trazan por rayos en el sombreador contra un mapa de alturas de la ciudad: no usan el RTX de la tarjeta, porque el
navegador no da acceso a él. Hay tres niveles (altos, medios, bajos) y uno automático que baja si el juego va lento.

## Licencias de los materiales

- Personas y manos: MakeHuman (CC0), a través del paquete `ara3d-data`.
- Animaciones: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."
- Muebles y texturas interiores: Poly Haven (CC0), a través de `fitout-assets`.
- Sonidos: Kenney, OpenGameArt y Freesound (CC0), a través de `game-sound-effects`.

## Siguientes capítulos (sin hacer)

1. Base militar de El Goloso. 2. La sierra de Guadarrama. 3. Más interiores: hospital, estación y metro.
