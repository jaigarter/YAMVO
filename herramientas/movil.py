"""Versiones pequenas de las imagenes que mas memoria gastan, para telefonos. Uso: python3 herramientas/movil.py juego"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
J = Path(sys.argv[1]); (J / 'movil').mkdir(exist_ok=True)
def mengua(f, n, w, h, q=80):
    i = Image.open(J / f)
    if i.mode == 'RGBA':   # el color se promedia pesado por la transparencia y se conserva bajo lo transparente: sin halos en pelo y hojas
        a = np.asarray(i).astype(np.float32); al = a[..., 3:] / 255 + .02; r = lambda c: np.asarray(Image.fromarray(c, 'F').resize((w, h), 4))
        p = np.stack([r(a[..., k] * al[..., 0]) for k in range(3)], -1) / r(al[..., 0])[..., None]; i = Image.fromarray(np.dstack([p, r(a[..., 3])]).clip(0, 255).astype(np.uint8))
    else: i = i.convert('RGB').resize((w, h), 3)
    i.save(J / 'movil' / n, quality=q, method=6, exact=True)
for p in 'anciano bruto corredora ejecutiva heroe heroina oficinista operario vecina vecino'.split(): mengua(f'gente/{p}.webp', f'{p}.webp', 1024, 768)
for p in 'roble pino hierba'.split(): mengua(f'plantas/{p}.webp', f'{p}.webp', 512, 512)
mengua('datos/plano.webp', 'plano.webp', 1217, 1596); mengua('datos/orto/zancho.webp', 'zancho.webp', 1024, 1280)
