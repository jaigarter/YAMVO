"""Convierte los datos crudos de Overture en la ciudad del juego (juego/datos/*.json).
Uso: python3 herramientas/construir_ciudad.py <carpeta_cruda> juego/datos
Coordenadas: x = metros al este, z = metros al sur del origen. Se guardan en decimetros."""
import json, math, random, sys
from statistics import median
from shapely.geometry import shape, Polygon, LineString, Point, box
from shapely.ops import substring, unary_union
from shapely.strtree import STRtree
from shapely import affinity, prepared

ENT, SAL = sys.argv[1], sys.argv[2]
LON0, LAT0 = -3.6875, 40.4760
KX, KY = 111320 * math.cos(math.radians(LAT0)), 111045
MUNDO = box((-3.6992 - LON0) * KX, -(40.4853 - LAT0) * KY, (-3.6758 - LON0) * KX, -(40.4642 - LAT0) * KY)
if len(sys.argv) > 3: MUNDO = box(*map(float, sys.argv[3].split(',')))      # otra zona: x0,z0,x1,z1 en metros
rnd = random.Random(28046)
carga = lambda n: json.load(open(f'{ENT}/{n}.json'))
nombre = lambda r: (r.get('names') or {}).get('primary')
proy = lambda g: affinity.affine_transform(shape(g), [KX, 0, 0, -KY, -LON0 * KX, LAT0 * KY])
dm = lambda v: int(round(v * 10))
plano = lambda cs: [dm(v) for p in cs for v in p[:2]]
polis = lambda g: [] if g.is_empty else [g] if g.geom_type == 'Polygon' else [x for h in getattr(g, 'geoms', []) for x in polis(h)]
lineas = lambda g: [] if g.is_empty else [g] if g.geom_type == 'LineString' else [x for h in getattr(g, 'geoms', []) for x in lineas(h)]
def guarda(n, filas):
    open(f'{SAL}/{n}.json', 'w').write('[\n' + ',\n'.join(json.dumps(f, ensure_ascii=False, separators=(',', ':')) for f in filas) + '\n]\n')
    print(n, len(filas))

# ---------- edificios ----------
# estilo: 0 ladrillo, 1 revoco, 2 oficinas, 3 publico/hospital, 4 nave, 5 torre clara, 6 torre oscura, 7 caseta, 8 dorado
ed, partes = carga('building'), carga('building_part')
por_ed = {}
for p in partes:
    if not p['is_underground']: por_ed.setdefault(p['building_id'], []).append(p)
geo = [proy(r['geometry']).buffer(0) for r in ed]
centros = [g.centroid for g in geo]
arbol = STRtree(centros)
def altura_propia(r):
    if r['height']: return r['height']
    if r['num_floors']: return r['num_floors'] * 3.2 + .8
conocida = [altura_propia(r) for r in ed]
def altura(i):
    if conocida[i]: return conocida[i]
    a = geo[i].area
    if a < 70: return 3.4
    cerca = [conocida[j] for j in arbol.query(centros[i].buffer(110)) if conocida[j] and geo[j].area > a * .3 and conocida[j] < 60]
    h = median(cerca) if len(cerca) >= 3 else (10 if a < 700 else 13)
    return min(h, 7 if a < 140 else 45)
def estilo(r, h, a):
    n, s = nombre(r) or '', r['subtype']
    if 'Obelisco' in n: return 8
    if 'Torre' in n and h > 100: return 6 if 'Moeve' in n or 'Caleido' in n else 5
    if a < 70 or s == 'outbuilding': return 7
    if s in ('medical', 'education', 'civic', 'religious') or 'Hospital' in n: return 3
    if s in ('industrial', 'transportation', 'service'): return 4
    if s in ('commercial', 'entertainment') or (h > 22 and a > 1500 and s != 'residential'): return 2
    return 0 if (int(r['id'][:6], 16) % 10) < 7 else 1
COLORES = {'Moeve': '#5c6872', 'Cristal': '#9db7c4', 'PwC': '#77889a', 'Emperador': '#b4bcc0', 'Caleido': '#4b545c'}
edificios, huellas, estimadas = [], [], 0
def mete(g, h, m, est, col, nom, r=None):
    for q in polis(g.simplify(.25)):
        if q.area < 2: continue
        anillos = [list(x.coords)[:-1] for x in [q.exterior, *[i for i in q.interiors if Polygon(i).area > 6]]]
        techo = 0
        if r and r['roof_shape'] == 'skillion' and (r['roof_height'] or 0) > 0:
            d = math.radians(r['roof_direction'] or 0); ux, uz = math.sin(d), -math.cos(d)
            t = [x * ux + z * uz for x, z in anillos[0]]; lo, hi = min(t), max(t)
            techo = [dm(h - r['roof_height'] * (v - lo) / max(.01, hi - lo)) for v in t]; anillos = anillos[:1]
        edificios.append([dm(h), dm(m), est, col, nom, [plano(a) for a in anillos], techo])
        if m < 3: huellas.append(q)
for i, r in enumerate(ed):
    if r['is_underground'] or (r['level'] or 0) < 0 or not geo[i].intersects(MUNDO): continue
    n, h, g = nombre(r) or 0, altura(i), geo[i]
    est = estilo(r, h, g.area); col = r['facade_color'] or 0
    for k, c in COLORES.items():
        if n and k in n and h > 100: col = c
    if not conocida[i]: estimadas += 1
    if est == 1 and -155 < centros[i].x < 36 and 600 < centros[i].y < 760: est = 0   # bloques de la Castellana: son de ladrillo en las fotos
    if n and n.startswith('Puerta de Europa'):          # torres KIO: prisma inclinado 15 grados
        ps = sorted(por_ed[r['id']], key=lambda p: p['min_height'] or 0)
        b, t = [proy(p['geometry']).minimum_rotated_rectangle for p in (ps[0], ps[-1])]
        zb, zt = [(p['min_height'] or 0) for p in (ps[0], ps[-1])]
        f = h / max(1, zt - zb); dx, dz = (t.centroid.x - b.centroid.x) * f, (t.centroid.y - b.centroid.y) * f
        edificios.append([dm(h), 0, 6, '#3d444b', n, [plano(list(b.exterior.coords)[:-1])], [dm(dx), dm(dz)], 'kio'])
        huellas.append(b); print(n, 'desplome', round(dx, 1), round(dz, 1)); continue
    if n and n.startswith('Depósito de Plaza'):
        mete(g.centroid.buffer(4.5), 25, 0, 3, '#d8d2c4', n); mete(g, h, 25, 3, '#d8d2c4', n); continue
    if r['class'] in ('roof', 'carport'):               # marquesinas: cubierta sobre pilares, se pasa por debajo
        alto = r['height'] or (8 if g.area > 300 else 3.6)
        mete(g, alto, alto - .7, 4, '#c9ccca', n)
        if g.area > 60:
            x0, z0, x1, z1 = g.bounds; dentro = prepared.prep(g.buffer(-1))
            for a in range(int(x0) + 3, int(x1), 13):
                for b in range(int(z0) + 3, int(z1), 13):
                    q = box(a - .3, b - .3, a + .3, b + .3)
                    if dentro.contains(q): edificios.append([dm(alto - .7), 0, 7, '#8d9294', 0, [plano(list(q.exterior.coords)[:-1])], 0]); huellas.append(q)
        continue
    if r['id'].startswith('796b67fe'): est, col = 7, '#b9b4a8'   # base del obelisco de Plaza de Castilla
    ps = por_ed.get(r['id']) if r['has_parts'] else None
    if ps:
        for p in ps:
            pg = proy(p['geometry']).buffer(0)
            ph = altura_propia(p) or h
            pm = p['min_height'] or (p['min_floor'] or 0) * 3.2
            if ph - pm < .6: continue
            c = p['facade_color'] if p['facade_color'] not in (None, '#000000') else col
            mete(pg, ph, pm, est, c, n, p)
        # lo que no cubra ninguna parte se levanta como cuerpo bajo
        if n and 'PwC' in n: mete(g, h, 0, est, col, n)
    else: mete(g, h, r['min_height'] or (r['min_floor'] or 0) * 3.2, est, col, n, r)
print('alturas estimadas', estimadas, 'de', len(ed))
ht = STRtree(huellas)
def libre(p, m): return not any(huellas[j].distance(p) < m for j in ht.query(p.buffer(m)))

# ---------- vias ----------
ANCHO = dict(motorway=11, trunk=11, primary=12, secondary=10.5, tertiary=8.5, residential=6.5, unclassified=6.5,
             living_street=6, service=4.4, footway=2.4, path=1.8, track=2.5, pedestrian=5, cycleway=2.2, steps=2.6)
TIPO = dict(motorway=0, trunk=0, primary=1, secondary=1, tertiary=2, residential=3, unclassified=3, living_street=3, service=4,
            footway=5, path=5, track=5, pedestrian=5, cycleway=6, steps=5)
zona = MUNDO.buffer(40)
vias, asfalto, calles = [], [], []
for r in carga('segment'):
    cl = r['class']
    if r['subtype'] == 'rail':
        if cl != 'standard_gauge': continue
        t, w = 7, 3.0
    elif cl in TIPO: t, w = TIPO[cl], ANCHO[cl]
    else: continue
    fl = (r['road_flags'] or []) + (r['rail_flags'] or [])
    if any('is_indoor' in f['values'] for f in fl): continue
    if any('is_link' in f['values'] for f in fl): w = min(w, 6.5)
    n = nombre(r) or 0
    if n and 'Castellana' in n and t <= 1: w = 13
    g = proy(r['geometry'])
    fuera = [tuple(f['between'] or (0, 1)) for f in fl if 'is_tunnel' in f['values']] + \
            [tuple(f['between'] or (0, 1)) for f in (r['level_rules'] or []) if (f['value'] or 0) < 0]
    cortes = sorted({0, 1, *[c for f in fuera for c in f]})
    for a, b in zip(cortes, cortes[1:]):
        if any(x <= (a + b) / 2 <= y for x, y in fuera) or b - a < 1e-6: continue
        for l in lineas(substring(g, a, b, normalized=True).intersection(zona)):
            l = l.simplify(.2)
            if l.length < 1: continue
            vias.append([t, dm(w), n, plano(l.coords)])
            if t <= 4: asfalto.append(l.buffer(w / 2, cap_style=2)); calles.append((l, t, w, n))
at = STRtree(asfalto)
en_asfalto = lambda p, m=0: any(asfalto[j].distance(p) <= m for j in at.query(p.buffer(m + .1)))

# ---------- suelos ----------
# 0 cesped, 1 parque, 2 pista, 3 arena, 4 agua, 5 piscina, 6 solar, 7 plaza, 8 balasto
SUELO = {'garden': 0, 'grass': 0, 'park': 1, 'forest': 1, 'dog_park': 3, 'pitch': 2, 'track': 2, 'playground': 3, 'sand': 3,
         'greenfield': 6, 'construction': 6, 'brownfield': 6, 'landfill': 6, 'plaza': 7, 'pedestrian': 7, 'railway': 8,
         'swimming_pool': 5, 'pond': 4, 'water': 4, 'scrub': 0}
suelos, verdes = [], []
for r in carga('land_use') + carga('land') + carga('water'):
    k = SUELO.get(r['class'])
    if k is None or (r.get('level') or 0) < 0: continue
    for q in polis(proy(r['geometry']).buffer(0).intersection(zona).simplify(.3)):
        if q.area < 8: continue
        suelos.append((q.area, [k, [plano(list(a.coords)[:-1]) for a in [q.exterior, *q.interiors]]]))
        if k in (0, 1): verdes.append((q, k))
suelos = [s for _, s in sorted(suelos, key=lambda s: -s[0])]

# ---------- mobiliario: [tipo, x, z, giro_centirrad, extra] ----------
# 0 arbol, 1 farola, 2 parada bus, 3 semaforo, 4 metro, 5 coche, 6 banco, 7 paso de cebra, 8 rotulo, 9 fuente, 10 contenedor
cosas = []
def pon(t, x, z, a=0, e=0): cosas.append([t, dm(x), dm(z), int(round(a * 100)), e])
arb = []
def arb_ok(p, m):
    if not MUNDO.contains(p) or not libre(p, 1.8) or en_asfalto(p, .6): return
    if any(abs(p.x - q[0]) < m and abs(p.y - q[1]) < m for q in arb[-400:]): return
    arb.append((p.x, p.y))
for r in carga('land'):
    if r['class'] == 'tree': arb_ok(proy(r['geometry']), 1)
    if r['class'] == 'tree_row':
        l = proy(r['geometry'])
        for k in range(int(l.length // 8) + 1): arb_ok(l.interpolate(k * 8), 3)
reales = len(arb)
for q, k in verdes:
    x0, y0, x1, y1 = q.bounds; pq = prepared.prep(q)
    for _ in range(min(140, int(q.area / (150 if k else 190)))):
        p = Point(rnd.uniform(x0, x1), rnd.uniform(y0, y1))
        if pq.contains(p) and len(arb) < 3600: arb_ok(p, 6)
for x, z in arb: pon(0, x, z, rnd.random() * 6.28, rnd.randrange(100))
print('arboles', reales, 'del mapa +', len(arb) - reales, 'de relleno')

def rumbo(p):
    b = min(((calles[j][0].distance(p), j) for j in at.query(p.buffer(30))), default=None)
    if not b: return 0
    l = calles[b[1]][0]; d = l.project(p); a, c = l.interpolate(max(0, d - 1)), l.interpolate(min(l.length, d + 1))
    q = l.interpolate(d); return math.atan2(q.x - p.x, q.y - p.y) if b[0] > .3 else math.atan2(c.x - a.x, c.y - a.y)
INF = dict(street_lamp=1, bus_stop=2, traffic_signals=3, bench=6, drinking_water=9, recycling=10)
for r in carga('infrastructure'):
    g, c = r['geometry'], r['class']
    if (r.get('level') or 0) < 0: continue
    if g['type'] == 'Point':
        p = proy(g)
        if not MUNDO.contains(p): continue
        if c in INF:
            if libre(p, .7) and (c == 'traffic_signals' or not en_asfalto(p, .2)): pon(INF[c], p.x, p.y, rumbo(p))
        elif c == 'crossing' or (c == 'subway_station'):
            v = [(calles[j][0].distance(p), j) for j in at.query(p.buffer(3)) if calles[j][1] <= 3]
            if v:
                _, j = min(v); l, t, w, _n = calles[j]; d = l.project(p); a, b = l.interpolate(max(0, d - 1)), l.interpolate(min(l.length, d + 1))
                pon(7, p.x, p.y, math.atan2(b.x - a.x, b.y - a.y), dm(w))
# farolas de relleno en avenidas sin farolas en el mapa
lam = [Point(c[1] / 10, c[2] / 10) for c in cosas if c[0] == 1]
for l, t, w, n in calles:
    if t > 3: continue
    paso = 34 if t <= 1 else 42; k = 12
    while k < l.length:
        a, b = l.interpolate(k), l.interpolate(min(l.length, k + .5)); h = math.hypot(b.x - a.x, b.y - a.y) or 1
        lado = 1 if (k // paso) % 2 < 1 else -1
        p = Point(a.x - (b.y - a.y) / h * lado * (w / 2 + 1.1), a.y + (b.x - a.x) / h * lado * (w / 2 + 1.1))
        if MUNDO.contains(p) and libre(p, .8) and not en_asfalto(p, .3) and all(p.distance(q) > 22 for q in lam): lam.append(p); pon(1, p.x, p.y, rumbo(p))
        k += paso
# coches: aparcados en calles de barrio, atascos en las avenidas
coches = []
def coche(x, z, a, aparcado):
    p = Point(x, z)
    if not MUNDO.buffer(-8).contains(p) or not libre(p, 2.3) or any(math.hypot(x - c[0], z - c[1]) < 5.6 for c in coches): return
    if aparcado and sum(asfalto[j].distance(p) < .5 for j in at.query(p)) > 1: return
    coches.append((x, z)); pon(5, x, z, a, rnd.randrange(1000))
for l, t, w, n in calles:
    k = rnd.uniform(6, 14)
    while k < l.length - 6:
        a, b = l.interpolate(k), l.interpolate(k + .5); h = math.hypot(b.x - a.x, b.y - a.y) or 1; dx, dz = (b.x - a.x) / h, (b.y - a.y) / h
        if t in (2, 3) and rnd.random() < .42:
            s = rnd.choice((-1, 1)) * (w / 2 - .9); coche(a.x - dz * s, a.y + dx * s, math.atan2(dx, dz), True)
        elif t <= 1 and rnd.random() < .2:
            s = rnd.uniform(-w / 2 + 1.5, w / 2 - 1.5); coche(a.x - dz * s, a.y + dx * s, math.atan2(dx, dz) + rnd.gauss(0, .35), False)
        k += 6.4 if t in (2, 3) else 9
# rotulos genericos (sin marcas) en la fachada mas cercana a cada comercio real
ROT = dict(bar='BAR', restaurant='RESTAURANTE', casual_eatery='CAFETERÍA', cafe='CAFETERÍA', coffee_shop='CAFETERÍA', pharmacy_and_drug_store='FARMACIA',
           bank_or_credit_union='BANCO', food_and_beverage_store='ALIMENTACIÓN', hotel='HOTEL', hardware_home_and_garden_store='FERRETERÍA', gym='GIMNASIO',
           fashion_and_apparel_store='MODA', dental_clinic='CLÍNICA', automotive_service='TALLER', shipping_or_delivery_service='MENSAJERÍA', fast_food_restaurant='HAMBURGUESERÍA')
rot = []
for r in carga('place'):
    c = r.get('basic_category')
    if c not in ROT or (r['confidence'] or 0) < .6: continue
    p = proy(r['geometry'])
    v = min(((huellas[j].exterior.distance(p), j) for j in ht.query(p.buffer(25)) if huellas[j].area > 60), default=None)
    if not v or not MUNDO.contains(p): continue
    ex = huellas[v[1]].exterior; cs = list(ex.coords); mejor = None
    for a, b in zip(cs, cs[1:]):
        s = LineString([a, b])
        if s.length < 5: continue
        d = s.distance(p)
        if mejor is None or d < mejor[0]: mejor = (d, s, a, b)
    if not mejor: continue
    _, s, a, b = mejor; q = s.interpolate(min(s.length - 2.4, max(2.4, s.project(p))))
    nx, nz = (b[1] - a[1]) / s.length, -(b[0] - a[0]) / s.length
    if huellas[v[1]].contains(Point(q.x + nx * .3, q.y + nz * .3)): nx, nz = -nx, -nz
    if any(math.hypot(q.x - u[0], q.y - u[1]) < 5.5 for u in rot) or not libre(Point(q.x + nx * 1.2, q.y + nz * 1.2), .5): continue
    rot.append((q.x, q.y)); pon(8, q.x + nx * .12, q.y + nz * .12, math.atan2(nx, nz), ROT[c])

guarda('edificios', edificios); guarda('vias', vias); guarda('suelos', suelos); guarda('cosas', cosas)
x0, z0, x1, z1 = MUNDO.bounds
CUMBRES = [('Abantos', 40.6128, -4.1556, 1753), ('La Maliciosa', 40.7686, -3.9733, 2227), ('Siete Picos', 40.7860, -4.0340, 2138), ('Bola del Mundo', 40.7848, -3.9797, 2257),
           ('Cabezas de Hierro', 40.7989, -3.9456, 2381), ('Peñalara', 40.8501, -3.9559, 2428), ('La Najarra', 40.8236, -3.8325, 2122), ('Mondalindo', 40.8700, -3.7050, 1831), ('Cerro de San Pedro', 40.7236, -3.7434, 1425)]
guarda('mundo', [['limites', round(x0), round(z0), round(x1), round(z1)]] +
       [['cumbre', n, round(math.atan2((lo - LON0) * KX, (la - LAT0) * KY), 4), round((a - 720) / math.hypot((lo - LON0) * KX, (la - LAT0) * KY), 4)] for n, la, lo, a in CUMBRES])
from collections import Counter; print(Counter(c[0] for c in cosas), 'limites', MUNDO.bounds)
