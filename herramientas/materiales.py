"""Prepara los materiales escaneados (Poly Haven y ambientCG, CC0) y las nubes de una foto HDR para el juego.
Uso: python3 -I materiales.py <carpeta del paquete npm com.mavrodiev.asset-library> juego/fotos
Color: .webp. Relieve: .jpg con la normal en R y G y la rugosidad en B. Imprime la media lineal de cada color."""
import glob, os, sys
import numpy as np
from PIL import Image
ENT, SAL = sys.argv[1:3]; os.makedirs(SAL, exist_ok=True)
A, P = 'Textures/ambientCG/', 'Textures/PolyHaven/'
SETS = dict(ladrillo=(A + 'Bricks051', 1024), claro=(A + 'Bricks060', 1024), revoco=(P + 'plaster_grey_04', 1024), hormigon=(A + 'Concrete034', 1024), panel=(A + 'Concrete008', 1024), asfalto=(P + 'clean_asphalt', 1024), losa=(P + 'concrete_pavement_02', 1024), cesped=(P + 'forrest_ground_01', 1024), tierra=(P + 'coast_sand_01', 1024), piedra=(P + 'large_floor_tiles_02', 1024), gravilla=(P + 'rocky_trail', 1024), chapa=(A + 'Metal032', 512))
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def una(d, *pat):
    for p in pat:
        f = [x for x in glob.glob(f'{ENT}/{d}/*{p}*') if x.endswith(('.jpg', '.png'))]
        if f: return Image.open(f[0])
for k, (d, n) in SETS.items():
    c = una(d, '_diff_', '_Color').convert('RGB').resize((n, n), Image.LANCZOS); c.save(f'{SAL}/{k}.webp', quality=88, method=6)
    m = lin(np.asarray(c).astype(float) / 255).reshape(-1, 3).mean(0)
    nn = np.asarray(una(d, '_nor_gl_', 'NormalGL').convert('RGB').resize((n, n), Image.LANCZOS)).copy(); s = una(d, 'MetallicSmoothness', '_mask_')
    nn[..., 2] = 255 - np.asarray(s.convert('RGBA').resize((n, n), Image.LANCZOS))[..., 3] if s else 230
    Image.fromarray(nn).save(f'{SAL}/{k}_n.jpg', quality=84, subsampling=0, optimize=True)
    print(f"{k}: [{', '.join(f'{v:.3f}' for v in m)}],", os.path.getsize(f'{SAL}/{k}.webp') // 1024, os.path.getsize(f'{SAL}/{k}_n.jpg') // 1024)
# nubes: densidad y claridad sacadas de un cielo fotografiado (kloofendal, Poly Haven)
def hdr(f):
    b = open(f, 'rb').read(); i = b.index(b'\n\n') + 2; j = b.index(b'\n', i); _, h, _, w = b[i:j].split(); h, w = int(h), int(w); p = j + 1; o = np.zeros((h, w, 4), 'u1')
    for y in range(h):
        p += 4
        for c in range(4):
            x = 0
            while x < w:
                n = b[p]; p += 1
                if n > 128: o[y, x:x + n - 128, c] = b[p]; p += 1; x += n - 128
                else: o[y, x:x + n, c] = np.frombuffer(b, 'u1', n, p); p += n; x += n
    return o[..., :3] * np.ldexp(1., o[..., 3:4].astype(int) - 136)
H = hdr(f'{ENT}/HDRIs/kloofendal_48d_partly_cloudy_puresky_2k.hdr')[:512]; r, g, b = np.moveaxis(H, 2, 0); L = H.mean(2)
q = r / np.maximum(b, 1e-6); limpio = np.percentile(q, 8, axis=1, keepdims=True); limpio = np.convolve(np.pad(limpio[:, 0], 12, 'edge'), np.ones(25) / 25, 'valid')[:, None]
den = np.clip((q - limpio * 1.12) / (.96 - limpio * 1.12), 0, 1); ref = np.percentile(L, 70, axis=1, keepdims=True); luz = np.clip(L / np.maximum(ref, 1e-6) / 2.2, 0, 1)
im = np.stack([den, luz, np.zeros_like(den)], 2); Image.fromarray((im ** .8 * 255).astype('u1')).save(f'{SAL}/nubes.webp', quality=90, method=6); print('nubes', os.path.getsize(f'{SAL}/nubes.webp') // 1024, den.mean())
