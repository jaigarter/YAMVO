#!/usr/bin/env python3
"""Mete en el banco voces de personas (CC BY) ya limpias y clavadas a la rejilla, con su canción: python3 tools/voces_gente.py CARPETA tools/gente.json
gente.json: { "1": [canción montada, quién canta, obra, licencia, dónde está, qué se le ha hecho] }. En la carpeta: 1-voz.flac, 1-dob.flac y <montada>.json. Escribe <n>.P.json con los nombres del banco y tools/gente_fichas.json con la ficha de cada una."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import lee, db, rms, croma, onda, empaqueta
d, G = sys.argv[1], json.load(open(sys.argv[2], encoding='utf8')); s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); C = []; VP = {}
for i, (mon, quien, obra, lic, url, que) in G.items():
    P = json.load(open(f'{d}/{mon}.json')); cam = {}
    for k, pis in (('voz', quien), ('dob', 'Dobles y coro')):
        t = next((t for t in P['tr'] if t['n'] == pis and t['cl']), None)
        if not t: continue
        id = f'vp.{k}{i}'; cam[t['cl'][0]['src']] = id
        if any(c['id'] == id for c in C): continue
        x = lee(f'{d}/{i[0]}-{k}.flac'); x = x if k == 'dob' else x.mean(1, keepdims=True); C.append(dict(y=x, id=id, n=f'{quien}, {obra}' + ('' if k == 'voz' else ' · dobles'))); VP[id] = [f'{quien}, «{obra}». {que}', lic, 'ámbar', url]
    txt = json.dumps(P, ensure_ascii=False)
    for u, id in cam.items(): txt = txt.replace(json.dumps(u), json.dumps(id))
    assert '"u:' not in txt, i; open(f'{d}/{i}.P.json', 'w', encoding='utf8').write(txt)
for f in os.listdir('bank'):
    if f.startswith('vg-'): os.remove('bank/' + f)
F = empaqueta(C, 'bank', 'vg-', 1.5e6, q='3'); B['L'] = [q for q in B['L'] if not q[0].startswith('vp.')]; B['packs'] = [q for q in B['packs'] if q[0] != 'vp'] + [['vp', 'Voces de personas', 'Voces']]
for c in C: y = c['y']; B['L'].append([c['id'], c['n'], 'voz', 0, 0, -1, croma(y[:44100 * 30]), round(db(rms(y[np.abs(y).max(1) > .01])), 1), F[c['f']], round(c['at'], 5), round(c['d'], 5), '', onda(y), ''])
open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + s[s.rindex(';'):]); json.dump(VP, open('tools/gente_fichas.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0); print(len(C), 'voces', F, round(sum(os.path.getsize('bank/' + f) for f in F) / 1048576, 1), 'MiB')
