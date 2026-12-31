"""Panorama real de la sierra vista desde Cuatro Torres, a partir del relieve abierto de AWS Terrain Tiles (terrarium).
Uso: python3 -I sierra.py <carpeta de teselas> juego/datos/sierra.png
Cada pixel es lo que se ve en ese rumbo y elevacion: R distancia (255 = cielo), G y B orientacion de la ladera."""
import math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
TES, SAL = sys.argv[1:3]; os.makedirs(TES, exist_ok=True); Z = 11; LON, LAT = -3.6875, 40.4760; OJO = 735 + 25
n2 = 2 ** Z; px = lambda lon, lat: ((lon + 180) / 360 * n2, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n2)
x0, y0 = map(int, px(-4.95, 41.35)); x1, y1 = map(int, px(-2.75, 40.05))
def baja(p):
    f = f'{TES}/{Z}_{p[0]}_{p[1]}.png'
    if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{p[0]}/{p[1]}.png', timeout=90).read())
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); return p, a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
T = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
with ThreadPoolExecutor(12) as e:
    for (x, y), a in e.map(baja, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]): T[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a
m_px = 40075016 * math.cos(math.radians(LAT)) / n2 / 256; gy, gx = np.gradient(T, m_px)
W, H = 8192, 160; ALTO = math.radians(3.2); BAJO = math.radians(-.2)  # rumbo de -150 a +90 grados
az = np.radians(np.linspace(-150, 90, W, endpoint=False)); im = np.full((H, W, 3), 128, np.uint8); im[..., 0] = 255; tope = np.full(W, BAJO); cx, cy = px(LON, LAT)
def lee(M, X, Y):
    i, j = np.clip(X.astype(int), 0, M.shape[1] - 2), np.clip(Y.astype(int), 0, M.shape[0] - 2); f, g = X - i, Y - j; return (M[j, i] * (1 - f) + M[j, i + 1] * f) * (1 - g) + (M[j + 1, i] * (1 - f) + M[j + 1, i + 1] * f) * g
filas = np.arange(H)[:, None]; d = 7000.
while d < 105000:
    lat = LAT + np.cos(az) * d / 111045; lon = LON + np.sin(az) * d / (111320 * math.cos(math.radians(LAT))); X, Y = px(lon, lat); X = (X - x0) * 256; Y = (Y - y0) * 256
    h = lee(T, X, Y); el = np.arctan2(h - OJO - d * d / (2 * 6371000 * 1.17), d); ve = (el > tope) & (X > 1) & (Y > 1) & (X < T.shape[1] - 3) & (Y < T.shape[0] - 3)
    if ve.any():
        a = (tope - BAJO) / (ALTO - BAJO) * H; b = (el - BAJO) / (ALTO - BAJO) * H; k = (filas >= np.floor(a)) & (filas < np.ceil(b)) & ve; nx, nz = -lee(gx, X, Y), -lee(gy, X, Y); l = np.sqrt(nx * nx + nz * nz + 1)
        for c, v in enumerate((np.full(W, d / 105000 * 240 + 1), nx / l * 127 + 128, nz / l * 127 + 128)): im[..., c] = np.where(k, v, im[..., c])
        tope = np.where(ve, el, tope)
    d += max(30, d * .0012)
Image.fromarray(im[::-1]).save(SAL, optimize=True); i = int(tope.argmax()); print('cumbre mas alta a la vista: rumbo', round(math.degrees(az[i]), 1), 'elevacion', round(math.degrees(tope[i]), 2), os.path.getsize(SAL) // 1024, 'KB')
