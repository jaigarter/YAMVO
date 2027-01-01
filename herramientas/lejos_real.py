"""Foto aerea oficial (PNOA, IGN, CC BY 4.0 scne.es) del Madrid que rodea la zona jugable: une los recortes de foto_aerea.py (lado 2560, 1024 puntos).
Uso: python3 herramientas/lejos_real.py <fotos> juego/datos   -> plano.webp (suelo y azoteas lejanas) y tejados.webp (color de cada azotea)"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
ENT, SAL = sys.argv[1:3]; C = (-3598.8, -5996.4, 6139.2, 6773.7); nx, nz = 4, 5; W = Image.new('RGB', (nx * 1024, nz * 1024))
for i in range(nx):
    for j in range(nz): W.paste(Image.open(f'{ENT}/{i}_{j}.jpg'), (i * 1024, j * 1024))
a = (np.asarray(W.crop((0, 0, round((C[2] - C[0]) / 2.5), round((C[3] - C[1]) / 2.5)))).astype(np.float32) / 255) ** 2.2
L = a @ np.array([.3, .55, .15], np.float32); az = a[..., 2] / (a[..., 0] + .004); m = G(np.clip((.06 - L) / .035, 0, 1) * np.clip((az - .85) / .3, 0, 1), .6)[..., None]
a = a * (1 - m) + m * (L[..., None] * np.array([4.6, 4.2, 3.7], np.float32) + .02)   # aclara las sombras de la foto: las pone el sol del juego
I = Image.fromarray((np.clip(a, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)); I.resize((3246, 4257), 3).save(f'{SAL}/plano.webp', quality=74, method=5); I.resize((1217, 1596), 4).save(f'{SAL}/tejados.webp', quality=90, method=6)
