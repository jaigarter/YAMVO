"""Color real de Madrid visto desde satelite (Copernicus Sentinel-2, abierto, 10 m por pixel).
Uso: pip install tifffile imagecodecs pyproj numpy pillow && python3 herramientas/satelite.py juego/datos <carpeta temporal>
Salida: plano.webp (suelo con las calles por encima), tejados.webp (color de cada azotea) y region.webp (46 km alrededor)."""
import io, math, os, sys, urllib.request as U
from concurrent.futures import ThreadPoolExecutor
import numpy as np, tifffile, pyproj
from PIL import Image, ImageFilter
SAL, TMP = sys.argv[1:3]; os.makedirs(TMP, exist_ok=True)
BASE = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/30/T/'
FECHAS = ['S2A_30T%s_20260626_1_L2A', 'S2B_30T%s_20260619_0_L2A', 'S2C_30T%s_20260621_0_L2A', 'S2A_30T%s_20260613_0_L2A']
LON0, LAT0 = -3.6875, 40.4760; KX, KY = 111320 * math.cos(math.radians(LAT0)), 111045
CAJA = [(-3.7300 - LON0) * KX, -(40.5300 - LAT0) * KY, (-3.6450 - LON0) * KX, -(40.4150 - LAT0) * KY]
UTM = pyproj.Transformer.from_crs(4326, 32630, always_xy=True).transform
class Remoto(io.RawIOBase):  # lee trozos de un fichero remoto
    def __init__(s, u): s.u, s.p, s.c = u, 0, {}; s.n = int(U.urlopen(U.Request(u, method='HEAD'), timeout=30).headers['Content-Length'])
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o if w == 0 else s.p + o if w == 1 else s.n + o; return s.p
    def readinto(s, b): d = s.read(len(b)); b[:len(d)] = d; return len(d)
    def read(s, n=-1):
        n = s.n - s.p if n < 0 else min(n, s.n - s.p); o = b''; B = 1 << 19
        while n > 0:
            k = s.p // B
            if k not in s.c: s.c[k] = U.urlopen(U.Request(s.u, headers={'Range': f'bytes={k * B}-{min(s.n, (k + 1) * B) - 1}'}), timeout=40).read()
            q = s.c[k][s.p - k * B:s.p - k * B + n]; o += q; s.p += len(q); n -= len(q)
        return o
def recorte(tes, f, caja, niv):  # caja en UTM; devuelve pixeles y georreferencia
    e = f % tes; c = f'{TMP}/{e}_{niv}.npz'
    if os.path.exists(c): z = np.load(c); return z['o'], tuple(z['g'])
    r = Remoto(f'{BASE}{tes}/2026/6/{e}/TCI.tif'); t = tifffile.TiffFile(r); p0 = t.pages[0]; ox, oy = p0.tags['ModelTiepointTag'].value[3:5]; px = p0.tags['ModelPixelScaleTag'].value[0]
    p = t.series[0].levels[niv].pages[0]; k = p0.imagewidth / p.imagewidth * px; T = p.tilewidth; nx = (p.imagewidth + T - 1) // T
    c0, c1 = max(0, int((caja[0] - ox) / k)), min(p.imagewidth, int((caja[2] - ox) / k) + 1); r0, r1 = max(0, int((oy - caja[3]) / k)), min(p.imagelength, int((oy - caja[1]) / k) + 1); o = np.zeros((r1 - r0, c1 - c0, 3), np.uint8)
    for j in range(r0 // T, (r1 - 1) // T + 1):
        for i in range(c0 // T, (c1 - 1) // T + 1):
            q = j * nx + i; r.seek(p.dataoffsets[q]); d = np.squeeze(p.decode(r.read(p.databytecounts[q]), q)[0]); y, x = j * T - r0, i * T - c0; a, b = max(0, y), max(0, x); m, n = min(o.shape[0], y + d.shape[0]), min(o.shape[1], x + d.shape[1])
            if m > a and n > b: o[a:m, b:n] = d[a - y:m - y, b - x:n - x]
    g = (ox + c0 * k, oy - r0 * k, k); np.savez(c, o=o, g=g); return o, g
def cubica(o, x, y):  # muestreo bicubico (Catmull-Rom)
    o = o.astype(np.float32); x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = (x - x0)[..., None], (y - y0)[..., None]
    w = lambda f: (((2 - f) * f - 1) * f / 2, (f * f * (3 * f - 5) + 2) / 2, ((4 - 3 * f) * f + 1) * f / 2, (f - 1) * f * f / 2); s = 0; X, Y = w(fx), w(fy)
    for j in range(4):
        for i in range(4): s = s + X[i] * Y[j] * o[np.clip(y0 + j - 1, 0, o.shape[0] - 1), np.clip(x0 + i - 1, 0, o.shape[1] - 1)]
    return np.clip(s, 0, 255)
def local(caja, es):  # rejilla local -> UTM
    A, H = round((caja[2] - caja[0]) / es), round((caja[3] - caja[1]) / es); x, z = np.meshgrid(caja[0] + (np.arange(A) + .5) * es, caja[1] + (np.arange(H) + .5) * es); return UTM(LON0 + x / KX, LAT0 - z / KY)
def monta(caja, es, niv, fechas, teselas):
    e, n = local(caja, es); lim = (e.min() - 200, n.min() - 200, e.max() + 200, n.max() + 200); caps = []
    def una(f):
        s = np.zeros(e.shape + (3,), np.float32); ya = np.zeros(e.shape, bool)
        for t in teselas:
            o, (ox, oy, k) = recorte(t, f, lim, niv); x, y = (e - ox) / k - .5, (oy - n) / k - .5; m = (x > 1) & (y > 1) & (x < o.shape[1] - 2) & (y < o.shape[0] - 2) & ~ya; s[m] = cubica(o, x[m], y[m]); ya |= m & (s.sum(-1) > 0)
        return s
    with ThreadPoolExecutor(4) as ex: caps = list(ex.map(una, fechas))
    med = np.median([c.mean((0, 1)) for c in caps], 0); return np.median([c * (med / c.mean((0, 1))) for c in caps], 0)  # iguala las fechas y se queda con la mediana: quita ruido, coches y nubes sueltas
def guarda(a, n, q): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f'{SAL}/{n}', quality=q, method=6); print(n, a.shape, os.path.getsize(f'{SAL}/{n}') // 1024, 'KB', flush=True)
def region(): S = 23000; guarda(monta([-S, -S, S, S], 36, 2, FECHAS[:2], ['VK', 'VL']), 'region.webp', 82)
def cerca():
    t = monta(CAJA, 8, 0, FECHAS, ['VK']); guarda(t, 'tejados.webp', 90)
    viejo = f'{TMP}/plano_calles.webp'
    if not os.path.exists(viejo): open(viejo, 'wb').write(open(f'{SAL}/plano.webp', 'rb').read())
    c = np.asarray(Image.open(viejo).convert('RGB')).astype(np.float32); H, A = c.shape[:2]; s = np.asarray(Image.fromarray(t.astype(np.uint8)).resize((A, H), Image.BICUBIC)).astype(np.float32)
    gris = c.max(-1) - c.min(-1); lum = c.mean(-1); via = np.clip((118 - lum) / 40, 0, 1) * np.clip((14 - gris) / 6, 0, 1)  # asfalto dibujado por lejos.py: ejecutar despues de lejos.py monta
    f = np.asarray(Image.fromarray(s.astype(np.uint8)).filter(ImageFilter.UnsharpMask(3, 70, 0))).astype(np.float32); via = via[..., None] * .82; asf = np.array([84, 83, 82]) * .55 + s.mean(-1, keepdims=True) * .28
    guarda(f * (1 - via) + asf * via, 'plano.webp', 84)
if __name__ == '__main__':
    with ThreadPoolExecutor(2) as ex: [r.result() for r in [ex.submit(region), ex.submit(cerca)]]
