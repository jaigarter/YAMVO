"""Madrid real alrededor de la zona jugable: volumenes de edificios y plano de suelo.
1) python3 herramientas/lejos.py baja <carpeta>      (necesita pyarrow y shapely; Overture Maps)
2) python3 herramientas/lejos.py monta <carpeta> juego/datos
Salida: lejos.bin (edificios) y plano.webp (suelo, 4 m por pixel)."""
import json, math, os, struct, sys
VERSION = '2026-12-16.0'; W, E, SU, NO = -3.7300, -3.6150, 40.4150, 40.5300; LON0, LAT0 = -3.6875, 40.4760
KX, KY = 111320 * math.cos(math.radians(LAT0)), 111045; DIR = sys.argv[2]
CAPAS = [('buildings', 'building', 'id,height,num_floors,subtype'), ('buildings', 'building_part', 'building_id,height,min_height,num_floors'), ('transportation', 'segment', 'class,subtype'), ('base', 'land_use', 'class,subtype'), ('base', 'water', 'class,subtype')]
if sys.argv[1] == 'baja':
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    from concurrent.futures import ThreadPoolExecutor
    from shapely import wkb
    op = dict(anonymous=True, region='us-west-2')
    if os.environ.get('HTTPS_PROXY'): op['proxy_options'] = os.environ['HTTPS_PROXY']
    if os.environ.get('SSL_CERT_FILE'): op['tls_ca_file_path'] = os.environ['SSL_CERT_FILE']
    s3 = fs.S3FileSystem(**op); c = lambda k: pc.field('bbox', k); z = (c('xmin') < E) & (c('xmax') > W) & (c('ymin') < NO) & (c('ymax') > SU); os.makedirs(DIR, exist_ok=True)
    def una(t):
        r = ds.dataset(f'overturemaps-us-west-2/release/{VERSION}/theme={t[0]}/type={t[1]}/', filesystem=s3, format='parquet').to_table(filter=z, columns=t[2].split(',') + ['geometry', 'names']).to_pylist()
        for f in r: f['geometry'] = wkb.loads(f['geometry']).wkt; f['names'] = (f['names'] or {}).get('primary')
        json.dump(r, open(f'{DIR}/{t[1]}.json', 'w'), default=str); print(t[1], len(r), flush=True)
    with ThreadPoolExecutor(5) as e: list(e.map(una, [t for t in CAPAS if not os.path.exists(f'{DIR}/{t[1]}.json')]))
    sys.exit()
import numpy as np
from statistics import median
from PIL import Image, ImageDraw, ImageFilter
from shapely import wkt, affinity
from shapely.geometry import box
from shapely.strtree import STRtree
SAL = sys.argv[3]; carga = lambda n: json.load(open(f'{DIR}/{n}.json')); proy = lambda s: affinity.affine_transform(wkt.loads(s), [KX, 0, 0, -KY, -LON0 * KX, LAT0 * KY])
polis = lambda g: [] if g.is_empty else [g] if g.geom_type == 'Polygon' else [x for h in getattr(g, 'geoms', []) for x in polis(h)]
DENTRO = box((-3.6992 - LON0) * KX, -(40.4853 - LAT0) * KY, (-3.6758 - LON0) * KX, -(40.4642 - LAT0) * KY)
ed = [e for e in carga('building')]; geo = [proy(e['geometry']) for e in ed]; cen = [g.centroid for g in geo]; arbol = STRtree(cen)
con = [e['height'] or (e['num_floors'] and e['num_floors'] * 3.2 + .8) for e in ed]; por = {}
for p in carga('building_part'): por.setdefault(p['building_id'], []).append(p)
b = b''; n = 0; est = 0
def mete(g, h, m, e):
    global b, n
    d = math.hypot(g.centroid.x, g.centroid.y)
    for q in polis(g.simplify(.6 if d < 2500 else 1.1 if d < 4200 else 1.8)):
        if q.area < (45 if d < 2500 else 90): continue
        c = list(q.exterior.coords)[:-1][:60]; a = sum(c[i][0] * c[(i + 1) % len(c)][1] - c[(i + 1) % len(c)][0] * c[i][1] for i in range(len(c)))
        if a < 0: c.reverse()
        b += struct.pack('<BBHH', len(c), e, min(65535, round(h * 10)), round(m * 10)) + b''.join(struct.pack('<hh', round(x * 4), round(y * 4)) for x, y in c); n += 1
for i, e in enumerate(ed):
    g = geo[i]
    if DENTRO.contains(cen[i]) or not g.is_valid: continue
    a = g.area; h = con[i]
    if not h:
        est += 1; k = [con[j] for j in arbol.query(cen[i].buffer(130)) if con[j] and con[j] < 45]; h = 3.4 if a < 70 else median(k) if len(k) > 2 else 7 if a < 160 else 11
    r = int(e['id'][:6], 16) % 10; s = e['subtype']; t = 2 if h > 45 or s == 'commercial' and h > 18 else 3 if s in ('medical', 'education', 'civic', 'religious') else 4 if s in ('industrial', 'transportation') else 0 if r < 6 else 1
    ps = [p for p in por.get(e['id'], []) if p['height'] or p['num_floors']]
    if ps and h > 25:
        for p in ps:
            q = proy(p['geometry']); mete(q, p['height'] or p['num_floors'] * 3.2, p['min_height'] or 0, 2 if (p['height'] or 0) > 45 else t)
    else: mete(g, h, 0, t)
open(f'{SAL}/lejos.bin', 'wb').write(b); print('edificios lejanos', n, 'alturas estimadas', est, len(b) // 1024, 'KB')
# plano de suelo
X0, Z0, X1, Z1 = (W - LON0) * KX, -(NO - LAT0) * KY, (E - LON0) * KX, -(SU - LAT0) * KY; ES = 2; A, H = int((X1 - X0) / ES), int((Z1 - Z0) / ES); im = Image.new('RGB', (A, H), (148, 142, 132)); d = ImageDraw.Draw(im); P = lambda c: [((x - X0) / ES, (y - Z0) / ES) for x, y, *_ in c]
VER = {'park': (104, 108, 62), 'golf': (96, 116, 58), 'recreation': (112, 112, 74), 'cemetery': (118, 118, 96), 'protected': (88, 92, 58), 'agriculture': (132, 122, 82), 'horticulture': (96, 102, 58), 'pedestrian': (158, 150, 138), 'managed': (92, 98, 58), 'education': (150, 144, 130), 'landfill': (140, 126, 104), 'transportation': (128, 122, 114), 'military': (128, 122, 96)}
r = np.random.default_rng(5); L = [(proy(u['geometry']), u) for u in carga('land_use')]; L.sort(key=lambda t: -t[0].area)
for g, u in L:
    c = VER.get(u['subtype']); c = (92, 116, 52) if u['class'] in ('pitch', 'grass', 'golf_course', 'fairway', 'green') else (138, 118, 86) if u['class'] in ('playground', 'dog_park') else c
    if c:
        for q in polis(g): d.polygon(P(q.exterior.coords), fill=tuple(int(v + r.integers(-7, 8)) for v in c))
for u in carga('water'):
    for q in polis(proy(u['geometry'])): d.polygon(P(q.exterior.coords), fill=(52, 70, 76))
AN = dict(motorway=15, trunk=13, primary=13, secondary=11, tertiary=9, residential=6.5, unclassified=6.5, living_street=6, service=4, motorway_link=8, trunk_link=8, footway=1.6, pedestrian=6)
seg = [(proy(s['geometry']), s) for s in carga('segment')]
for paso in (0, 1):
    for g, s in seg:
        w = AN.get(s['class']) or (3.4 if s['subtype'] == 'rail' else 0)
        if not w or g.geom_type != 'LineString' or s['class'] == 'footway' and paso == 0: continue
        rail = s['subtype'] == 'rail'; col = ((122, 112, 100) if rail else (150, 143, 132) if s['class'] in ('footway', 'pedestrian') else (74, 74, 75)) if paso else (164, 158, 148); d.line(P(g.coords), fill=col, width=max(1, round((w + (0 if paso else 7)) / ES)), joint='curve')
im = im.resize((A // 2, H // 2), Image.LANCZOS); im.save(f'{SAL}/plano.webp', quality=84, method=6); print('plano', im.size, os.path.getsize(f'{SAL}/plano.webp') // 1024, 'KB', [round(v, 1) for v in (X0, Z0, X1, Z1)])
