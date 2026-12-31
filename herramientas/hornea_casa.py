"""Convierte la luz calculada por hornea_casa.cpp en texturas WebP. Uso: python3 hornea_casa.py <entrada sin extension> <carpeta datos>"""
import sys, json, numpy as np
from PIL import Image
e, s = sys.argv[1:3]; b = np.fromfile(e + '.luz', np.float32, offset=8); A, B = np.fromfile(e + '.luz', np.int32, 2); b = np.nan_to_num(b.reshape(B, A, 9)); esc = []
for n, c in [('casa_cielo', [0, 1, 2]), ('casa_lampara', [3, 4, 5]), ('casa_resto', [6, 7, 8])]:
    q = b[..., c]; usa = q[q.sum(-1) > 0]; m = np.percentile(usa, 99.6, axis=0) if n == 'casa_resto' else np.full(3, np.percentile(usa, 99.6)); esc.append([round(float(v), 4) for v in m])
    p = np.sqrt(np.clip(q / np.maximum(m, 1e-6), 0, 1)) * 255; Image.fromarray((p + .5).astype(np.uint8)).save(f'{s}/{n}.webp', quality=92, method=6)
    print(n, 'media', usa.mean(0).round(3), 'tope', esc[-1])
json.dump({'escala': esc, 'sondas': [round(float(v), 4) for v in np.fromfile(e + '.son', np.float32)]}, open(f'{s}/casa_luz.json', 'w'), separators=(',', ':'))
