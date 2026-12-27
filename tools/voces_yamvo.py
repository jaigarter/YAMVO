#!/usr/bin/env python3
"""Mete en el banco las voces ya cantadas de las canciones con letra: python3 tools/voces_yamvo.py tomas/v33/voz 1,3,4
Cada canción trae N-voz.flac (la voz), N-dob.flac (dobles y coro) y N.json (la canción, que las nombra como u:…). Escribe N.P.json con los nombres del banco."""
import json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import lee, db, rms, croma, onda, empaqueta
d, n = sys.argv[1], [int(q) for q in sys.argv[2].split(',')]; s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); C = []
for i in n:
    J = json.load(open(f'{d}/{i}.json')); P = J['P']; T = {t['n']: t for t in P['tr']}; cam = {}
    for k, pis in (('voz', ('El rapero', 'La cantante')), ('dob', ('Dobles y coro',))):
        t = next((T[p] for p in pis if p in T), None)
        if not t: continue
        x = lee(f'{d}/{i}-{k}.flac'); x = x if k == 'dob' else x.mean(1, keepdims=True); id = f'cv.{k}{i + 1}'; cam[t['cl'][0]['src']] = id; C.append(dict(y=x, id=id, n=P['name'] + ('' if k == 'voz' else ' · dobles')))
    txt = json.dumps(P, ensure_ascii=False)
    for u, id in cam.items(): txt = txt.replace(json.dumps(u), json.dumps(id))
    assert '"u:' not in txt, i; open(f'{d}/{i}.P.json', 'w').write(txt)
F = empaqueta(C, 'bank', 'cz-', 5e5); B['L'] = [q for q in B['L'] if not q[0].startswith('cv.')]; B['packs'] = [q for q in B['packs'] if q[0] != 'cv'] + [['cv', 'Cantadas por Yamvo', next(q[2] for q in B['packs'] if q[0] == 'ct')]]
for c in C: y = c['y']; B['L'].append([c['id'], c['n'], 'voz', 0, 0, -1, croma(y[:44100 * 30]), round(db(rms(y[np.abs(y).max(1) > .01])), 1), F[c['f']], round(c['at'], 5), round(c['d'], 5), '', onda(y), ''])
open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + s[s.rindex(';'):]); print(len(C), 'voces', F)
