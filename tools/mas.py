#!/usr/bin/env python3
"""Añade loops de packs que ya están, sin tocar lo que hay: python3 tools/mas.py CARPETA MIB pack:expresión …
Mete los que casen con la expresión y no estén ya, hasta llenar los MiB que se digan, repartidos entre packs. Si el loop es de un kit, se apunta también a su familia."""
import collections, glob, json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import banco
from banco import P, hecho, empaqueta
base, mib, *Q = sys.argv[1:]; os.chdir(base); O = json.load(open('origen.json')); us = {x[14] for v in O.values() for x in v}; C = []
for q in Q:
    k, rx = q.split(':', 1); vis = set(); L = []
    for x in sorted(json.load(open(f'cat/{k}.json')), key=lambda x: x['f']):
        r = x['f'].split('/', 1)[1]; n = re.sub(r'(?<!\d)(6[5-9]|[7-9]\d|1[0-7]\d)', '', os.path.basename(r))
        if r in us or n in vis or not x['bpm'] or x['beats'] < 7.5 or not re.search(rx, r): continue
        vis.add(n); L.append(x)
    C.append((k, L))
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); E = []; tot = 0; i = 0
while any(i < len(L) for _, L in C) and tot < float(mib):
    for k, L in C:
        if i < len(L) and tot < float(mib):
            x = L[i]; x = dict(x, f=f"{base}/{x['f']}"); rol = 'piano' if re.search('piano', os.path.basename(x['f']), re.I) and not re.search(r'el ?piano|epiano', x['f'], re.I) else 'rhodes'; h = hecho(((x, rol), k))
            if not h or not h['b']: continue
            h['pk'] = P[k][0]; E.append(h); tot += len(h['y']) / 44100 * (15000 if h['y'].shape[1] == 1 else 25000) / 1048576
    i += 1
s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); n = collections.Counter(); fam = open('js/familias.js', encoding='utf8').read(); by = {x[0]: x for x in B['L']}
for x in B['L']: q = re.match(r'(\w+\.\D+)(\d+)', x[0]); n[q[1] if q else ''] = max(n[q[1]], int(q[2])) if q else 0
assert not glob.glob('bank/mas-*'); F = empaqueta(E, 'bank', 'mas-', 2e6); G = re.findall(r'"([^"]+)"', fam)
for c in E:
    p = f"{c['pk']}.{c['r'][:4]}"; n[p] += 1; id = f'{p}{n[p]}'; B['L'].append([id, c['n'], c['r'], c['bpm'], c['b'], c['root'], c['cr'], c['lu'], F[c['f']], round(c['at'], 5), round(c['d'], 5), c['k'], c['w'], c['h']])
    g = next((g for g in G if c['k'] and any((by.get(i) or [0] * 14)[11] == c['k'] and i.startswith(c['pk'] + '.') and by[i][3] == c['bpm'] for i in g.split())), None)
    if g: h = g + ' ' + id; fam = fam.replace(g, h); G[G.index(g)] = h
    print(id, c['n'], c['bpm'], c['b'], round(c['d'], 1), 's', c['y'].shape[1], 'canales', 'con su kit' if g else '')
open('js/familias.js', 'w', encoding='utf8').write(fam); open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\n'); print(len(E), 'loops', round(sum(os.path.getsize('bank/' + f) for f in F) / 1048576, 2), 'MiB')
