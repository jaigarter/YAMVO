"""Pasa a webp las hojas, cortezas y siluetas de los arboles. Uso: python3 -I plantas.py <paquete>/Plants juego/plantas"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
E, S = sys.argv[1:3]; os.makedirs(S, exist_ok=True)
for n, f, t in [('roble', 'Oak/T_Oak-Leaves', (1024, 1024)), ('pino', 'Pine/T_Pine-Needles', (1024, 1024)), ('seto', 'Bush/T_Bush-Leaves', (512, 512)), ('hierba', 'Grass/T_Grass', (1024, 1024)), ('alta', 'Grass/T_Grass-Tall', (512, 512)), ('robleL', 'Oak/T_Oak-Medium-Billboard', (512, 512)), ('pinoL', 'Pine/T_Pine-Medium-Billboard', (512, 512))]:
    im = Image.open(f'{E}/{f}_Color.png').convert('RGBA'); a = np.asarray(im).astype(float); al = a[..., 3:] / 255
    c = Image.fromarray((a[..., :3] * al).astype('u1')); w = Image.fromarray((al[..., 0] * 255).astype('u1')); s, q = a[..., :3] * al, al.copy()  # extiende el color bajo el recorte: sin halos
    for r in (2, 6, 20): b = np.asarray(c.filter(ImageFilter.GaussianBlur(r))).astype(float); k = np.asarray(w.filter(ImageFilter.GaussianBlur(r))).astype(float)[..., None] / 255; m = np.clip(1 - q, 0, 1); s = s + b / np.maximum(k, .02) * m * np.minimum(1, k * 8); q = q + m * np.minimum(1, k * 8)
    Image.fromarray(np.dstack([s.clip(0, 255), a[..., 3]]).astype('u1'), 'RGBA').resize(t, Image.LANCZOS).save(f'{S}/{n}.webp', quality=86, alpha_quality=80, method=6, exact=True); print(n, os.path.getsize(f'{S}/{n}.webp') // 1024)
for n, f in [('corteza', 'Oak/T_Oak-Bark'), ('cortezaP', 'Pine/T_Pine-Bark')]:
    Image.open(f'{E}/{f}_Color.jpg').convert('RGB').resize((256, 512), Image.LANCZOS).save(f'{S}/{n}.webp', quality=84); Image.open(f'{E}/{f}_Normal.jpg').convert('RGB').resize((256, 512), Image.LANCZOS).save(f'{S}/{n}_n.jpg', quality=84, subsampling=0)
