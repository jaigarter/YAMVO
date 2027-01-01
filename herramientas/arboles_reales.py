"""Cambia los arboles de la zona por los que se ven en la foto aerea (los apunta suelo_real.py). Uso: python3 herramientas/arboles_reales.py <arboles.json> <cosas.json o zona.json> <vias...> [x0 z0 x1 z1 que no se tocan]"""
import json, math, sys
A = json.load(open(sys.argv[1])); J = json.load(open(sys.argv[2])); JV = json.load(open(sys.argv[3])); V = JV['vias'] if isinstance(JV, dict) else JV; C = J['cosas'] if isinstance(J, dict) else J; no = list(map(float, sys.argv[4:8]))
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree
R = [LineString([(q[k] / 10, q[k + 1] / 10) for k in range(0, len(q), 2)]).buffer(max(.5, w / 20 - .1)) for t, w, n, q in V if t < 5]; T = STRtree(R); G = {}; o = []; otros = [(c[1] / 10, c[2] / 10) for c in C if c[0] in (1, 3, 5)]
for x, z, r in sorted(A, key=lambda a: -a[2]):
    r = min(r, 5.5)
    if r < .9 or no and no[0] < x < no[2] and no[1] < z < no[3]: continue
    k = (int(x // 8), int(z // 8)); sep = max(3.2, min(6.5, r * 1.15))
    if any(math.hypot(x - a, z - b) < max(sep, s * .8) for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b, s in G.get((k[0] + i, k[1] + j), [])): continue
    for i in T.query(Point(x, z)):   # el tronco se aparta al bordillo: la copa si vuela sobre la calzada
        if R[i].contains(Point(x, z)):
            b = R[i].exterior; p = b.interpolate(b.project(Point(x, z))); d = math.hypot(p.x - x, p.y - z) or 1; x, z = x + (p.x - x) / d * (d + .7), z + (p.y - z) / d * (d + .7)
    if any(R[i].contains(Point(x, z)) for i in T.query(Point(x, z))) or any(math.hypot(x - a, z - b) < 1.3 for a, b in otros): continue
    G.setdefault(k, []).append((x, z, sep)); h = int(abs(math.sin(x * 12.9 + z * 78.2)) * 43758) % 100; o.append([0, round(x * 10), round(z * 10), h * 6, h, round(min(5.5, r * 1.1 + .4) * 10)])
nuevo = [c for c in C if c[0] != 0 or no and no[0] < c[1] / 10 < no[2] and no[1] < c[2] / 10 < no[3]]; print('antes', sum(c[0] == 0 for c in C), 'ahora', len(o) + sum(c[0] == 0 for c in nuevo)); nuevo = o + nuevo
if isinstance(J, dict): J['cosas'] = nuevo
json.dump(J if isinstance(J, dict) else nuevo, open(sys.argv[2], 'w'), separators=(',', ':'), ensure_ascii=False)
