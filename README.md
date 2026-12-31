# YAMVO: Cuatro Torres, día 12

Juego de supervivencia zombi en primera persona ambientado en el norte de Madrid (2 x 2,3 km reales: Cuatro Torres,
La Paz, Chamartín, Plaza de Castilla). Funciona en el navegador, sin instalar nada.

## Jugar en local

    cd juego && python3 -m http.server 8000

y abrir http://localhost:8000 (hace falta internet la primera vez para cargar three.js).

## Estructura

- `juego/index.html`: página, menús e interfaz.
- `juego/js/mundo.js`: ciudad, cielo, colisiones. `zombis.js`: horda. `sonido.js`: audio. `juego.js`: jugador, armas, coche, misiones.
- `juego/datos/`: la ciudad ya convertida (coordenadas en decímetros; x este, z sur; origen 40.4760, -3.6875).
- `herramientas/descargar_datos.py` y `construir_ciudad.py`: regeneran los datos. Para otra zona se cambian los límites en ambos.
- `herramientas/prueba.js`: prueba automática de la partida completa (necesita Playwright y el servidor en marcha).

## Qué es real y qué no

- Reales: calles, plantas de edificios, altura de las torres, parques, paradas, semáforos y unos 1.600 árboles.
- Estimadas: la altura de la mitad de los edificios (1.432 de 2.875), según sus vecinos.
- Inventados: fachadas, coches, árboles de relleno, la ciudad más allá del muro y la historia. El terreno es plano.

Datos: © colaboradores de OpenStreetMap (ODbL) y Overture Maps Foundation, versión 2026-12-16.0.

## Siguientes capítulos (sin hacer)

1. Base militar de El Goloso. 2. La sierra de Guadarrama. 3. Interiores: torres, hospital, estación y metro.
