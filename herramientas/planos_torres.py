"""Planos interiores de las cuatro torres a partir de datos/edificios.json. Uso: python3 planos_torres.py juego/datos
El contorno de cada nivel es el real; nucleo, puertas y mobiliario son inventados."""
import json, math, sys
from shapely.geometry import Polygon, Point, LineString, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
D = sys.argv[1]; E = json.load(open(f'{D}/edificios.json')); C = json.load(open(f'{D}/cosas.json'))
pol = lambda e: Polygon([(e[5][0][k] / 10, e[5][0][k + 1] / 10) for k in range(0, len(e[5][0]), 2)]).buffer(0)
def seccion(e, y):  # parte de una pieza de techo inclinado que supera la altura y
    if not e[6] or len(e) > 7: return pol(e) if e[0] / 10 > y >= e[1] / 10 else Polygon()
    p = [(e[5][0][k] / 10, e[5][0][k + 1] / 10, e[6][k // 2] / 10) for k in range(0, len(e[5][0]), 2)]; o = []
    if y < e[1] / 10: return Polygon()
    for a, b in zip(p, p[1:] + p[:1]):
        if a[2] > y: o.append(a[:2])
        if (a[2] > y) != (b[2] > y): t = (y - a[2]) / (b[2] - a[2]); o.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return Polygon(o).buffer(0) if len(o) > 2 else Polygon()
def une(ps): g = unary_union([p.buffer(.12, join_style=2) for p in ps if not p.is_empty]).buffer(-.12, join_style=2); g = max(g.geoms, key=lambda q: q.area) if isinstance(g, MultiPolygon) else g; return Polygon(g.simplify(.08).exterior)
def busca(t): return [(i, e) for i, e in enumerate(E) if e[4] and t in str(e[4])]
def dm(p): p = Polygon(p.exterior.coords); s = p if p.exterior.is_ccw else Polygon(list(p.exterior.coords)[::-1]); return [round(v * 10) for q in list(s.exterior.coords)[:-1] for v in q]
def eje(p):
    q = list(p.minimum_rotated_rectangle.exterior.coords); a, b = [(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) for i in (0, 1)]; v = a if math.hypot(*a) > math.hypot(*b) else b; return math.atan2(v[1], v[0])
otros = unary_union([pol(e) for e in E if e[1] < 25]); props = [Point(c[1] / 10, c[2] / 10) for c in C if c[0] in (0, 1, 2, 3, 6, 9, 10)]
def puertas(U, n, evita):
    L = U.exterior; s = 1 if L.is_ccw else -1; cand = []; k = 0
    while k < L.length:
        p, q = L.interpolate(k), L.interpolate((k + .4) % L.length); dx, dz = q.x - p.x, q.y - p.y; l = math.hypot(dx, dz); nx, nz = dz / l * s, -dx / l * s
        via = LineString([(p.x + nx * .8, p.y + nz * .8), (p.x + nx * 9, p.y + nz * 9)]).buffer(2.2); a, b = L.interpolate((k - 2.4) % L.length), L.interpolate((k + 2.8) % L.length); recto = math.hypot(a.x - b.x, a.y - b.y) / 5.2
        if recto > .985 and not via.intersects(evita) and not via.intersects(otros.difference(U.buffer(.5))) and all(via.distance(o) > .6 for o in props): cand.append((p.x, p.y, nx, nz))
        k += .8
    if not cand: return []
    best = [max(cand, key=lambda c: -math.hypot(c[0] + 60, c[1] + 160))]
    while len(best) < n: best.append(max(cand, key=lambda c: min(math.hypot(c[0] - b[0], c[1] - b[1]) for b in best)))
    return best
T = []
def torre(nombre, clave, est, vest, hv, yo, ho, plantaN, ofi, azo, ya, nuc, evita=Polygon(), sin=(), dy=0):
    P = busca(clave); U = une([pol(e) for i, e in P if vest(i, e)]); O = une([seccion(e, yo + 1.7) for i, e in P if ofi(i, e)]); a = eje(O); A = azo(P, O)
    w, d = nuc; c = O.representative_point() if not O.buffer(-6).contains(O.centroid) else O.centroid; N = affinity.rotate(Polygon([(c.x - w / 2, c.y - d / 2), (c.x + w / 2, c.y - d / 2), (c.x + w / 2, c.y + d / 2), (c.x - w / 2, c.y + d / 2)]), math.degrees(a))
    assert U.buffer(-1.5).contains(N) and O.buffer(-1.5).contains(N), nombre; pu = puertas(U, 2, evita)
    ca = A.centroid; T.append(dict(n=nombre, est=est, hv=hv, yo=yo, ho=ho, planta=plantaN, ya=ya, vest=dm(U), ofi=dm(O), azo=dm(A), nuc=[round(c.x, 2), round(c.y, 2), w, d, round(a, 4)], puertas=[[round(v, 3) for v in p] for p in pu], heli=[round(ca.x, 2), round(ca.y, 2)], solidos=[dm(g) for g in getattr(evita, 'geoms', [] if evita.is_empty else [evita])], piezasV=[i for i, e in P if vest(i, e) or i in sin], piezas=[i for i, e in P]))
    print(nombre, 'vestibulo', round(U.area), 'planta', round(O.area), 'azotea', round(A.area), 'eje', round(math.degrees(a)), 'puertas', [[round(v, 1) for v in p] for p in pu], 'verts', len(U.exterior.coords), len(O.exterior.coords))
main = lambda P: pol(max(P, key=lambda q: pol(q[1]).area)[1])
circ = lambda x, z, r, n=8, g=0: Polygon([(x + r * math.cos(math.tau * (k + .5) / n + g), z + r * math.sin(math.tau * (k + .5) / n + g)) for k in range(n)])
esp = max((e[0], i) for i, e in busca('Torre de Cristal'))
torre('Torre de Cristal', 'Torre de Cristal', 10, lambda i, e: e[1] < 5, 12, 160, 3.2, 'planta 40', lambda i, e: True, lambda P, O: circ(8.5, -243, 14.4, 8, .19), 249.6, (17, 9))
torre('Torre PwC', 'PwC', 12, lambda i, e: True, 9.6, 156.8, 3.2, 'planta 41', lambda i, e: True, lambda P, O: O.buffer(-.4), 236, (13, 9))
nm = busca('Moeve'); cen = [i for i, e in nm if e[0] == 2200 and e[1] == 0][0]; blo = [i for i, e in nm if e[0] == 2200 and 150 <= e[1] < 160]; nuM = unary_union([pol(e) for i, e in nm if e[0] == 2483 and e[1] == 0])
torre('Torre Moeve', 'Moeve', 13, lambda i, e: i == cen, 12.8, 156, 3.4, 'planta 34', lambda i, e: i == cen or i in blo, lambda P, O: pol([e for i, e in P if e[0] == 2483 and e[1] > 0][0]).buffer(-.3, join_style=2), 248.3, (9, 5.5), nuM)
em = busca('Emperador'); g0 = [i for i, e in em if e[1] == 0 or (e[1] == 40 and e[0] == 160)]
torre('Torre Emperador', 'Emperador', 11, lambda i, e: e[1] == 40 and e[0] == 160, 12, 148, 4, 'planta 37', lambda i, e: True, lambda P, O: seccion([e for i, e in P if e[0] == 2300][0], 210).buffer(-.4), 230, (14, 8), sin=[i for i, e in em if e[1] == 0])
json.dump(T, open(f'{D}/torres.json', 'w'), separators=(',', ':'))
