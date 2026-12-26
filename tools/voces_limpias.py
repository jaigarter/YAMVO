#!/usr/bin/env python3
"""Mete en el banco las frases de Producer Space (CC0) que clavan la nota: python3 tools/voces_limpias.py CARPETA
La lista salió de medirlas todas: notas sostenidas a menos de 14 centésimas del afinador y dentro de su escala."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import lee, db, rms, croma, onda, empaqueta
L = {'E Major - 128 BPM': ('Its Real|Your Love|You and I 2|And Here We Are Together|With You 2|With You 3|The Sun Goes Down|Dont Walk Away|Dont Leave Me This Way|I Feel', 1),
     'F# minor - 122 BPM': ('I Can Feel It 1|I Can Feel It 2|Hold On|I Lose My Mind|You Dont Know What I Know|No No No No', 6)}
C = []; d = sys.argv[1]
for g, (fr, key) in L.items():
    for n in fr.split('|'):
        x = lee(f'{d}/SHV - {g} - {n}.wav'); m = np.abs(x).max(1); w = 220; e = np.array([m[i:i + w].max() for i in range(0, len(m) - w, w)]); on = np.nonzero(e > e.max() * .1)[0]; a = max(0, on[0] * w - 900); z = min(len(x), on[-1] * w + 9000)
        y = x[a:z].mean(1, keepdims=True); y = y * (.89 / np.abs(y).max()); y[:200] *= np.linspace(0, 1, 200)[:, None]; y[-4000:] *= np.linspace(1, 0, 4000)[:, None]; C.append(dict(n=n.replace('Dont', "Don't").replace('Its', "It's").rstrip(' 123'), key=key, y=y))
s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); F = empaqueta(C, 'bank', 'sv-', 3e6); B['L'] = [q for q in B['L'] if not q[0].startswith('sv.')]; B['packs'] = [q for q in B['packs'] if q[0] != 'sv'] + [['sv', 'Voz de estudio, afinada', next(q[2] for q in B['packs'] if q[0] == 'ct')]]
for i, c in enumerate(C, 1): B['L'].append([f'sv.voz{i}', c['n'], 'voz', 0, 0, -1, croma(c['y']), round(db(rms(c['y'])), 1), F[c['f']], round(c['at'], 5), round(c['d'], 5), '', onda(c['y']), '']); print(f'sv.voz{i}', c['n'], c['key'], round(c['d'], 2), 's')
open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\n'); print(F)
