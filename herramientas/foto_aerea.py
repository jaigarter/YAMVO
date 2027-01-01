"""Descarga la ortofoto oficial PNOA (Instituto Geografico Nacional, CC BY 4.0 scne.es) en la rejilla del juego.
Uso: python3 herramientas/foto_aerea.py <carpeta> x0 z0 x1 z1 lado pixeles
Metros del juego: x este, z sur, origen 40.4760 -3.6875. Cada recorte mide <lado> metros y <pixeles> puntos."""
import math, subprocess, sys, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
SAL = Path(sys.argv[1]); X0, Z0, X1, Z1, L = map(float, sys.argv[2:7]); N = int(sys.argv[7]); SAL.mkdir(parents=True, exist_ok=True)
KX, KY = 111320 * math.cos(math.radians(40.4760)), 111045
def baja(ij):
    i, j = ij; f = SAL / f'{i}_{j}.jpg'
    if f.exists() and f.stat().st_size > 2000: return 0
    x, z = X0 + i * L, Z0 + j * L
    q = dict(service='WMS', version='1.3.0', request='GetMap', layers='OI.OrthoimageCoverage', styles='', crs='CRS:84', width=N, height=N, format='image/jpeg',
             bbox=f'{-3.6875 + x / KX},{40.4760 - (z + L) / KY},{-3.6875 + (x + L) / KX},{40.4760 - z / KY}')
    for k in range(3):
        r = subprocess.run(['curl', '-sS', '-f', '-m', '60', '-o', str(f), 'https://www.ign.es/wms-inspire/pnoa-ma?' + urllib.parse.urlencode(q)], capture_output=True, text=True)
        if not r.returncode and f.read_bytes()[:2] == b'\xff\xd8': return 1
        f.unlink(missing_ok=True); time.sleep(3 + 4 * k)
    print('falta', i, j, r.stderr.strip()[:120]); return 0
ni, nj = math.ceil((X1 - X0) / L - 1e-6), math.ceil((Z1 - Z0) / L - 1e-6)
with ThreadPoolExecutor(2) as p: print(ni, 'x', nj, 'nuevos', sum(p.map(baja, [(i, j) for j in range(nj) for i in range(ni)])))
