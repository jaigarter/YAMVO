#!/usr/bin/env python3
"""Mete en el banco voces habladas de una persona (CC BY), secas y grabadas a tempo: python3 tools/habladas.py CARPETA
Una voz hablada no puede desafinar: por eso son las que llevan el hard techno. No se les cambia nada: se cortan por sus silencios y se igualan de nivel.
Donnie Ozone publica sus propias a capelas en archive.org para que se usen en canciones, con licencia CC BY."""
import json, os, sys, glob
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import SR, lee, db, rms, croma, onda, empaqueta
from scipy.signal import butter, sosfiltfilt
d = sys.argv[1]; A = 'https://archive.org/details/'
OB = {'P': ('Powerful__*', 'Powerful', 'CC BY 4.0', A + 'PowerfulacapellaVersion'), 'E': ("Everybodys*", "Everybody's House", 'CC BY 3.0', A + 'EverybodysHouse128BPM32barsDry'), 'F': ('SheLikes*', 'She Likes Fashion', 'CC BY 3.0', A + 'SheLikesFashion128BPM32barsDry')}
OB['P'] = ('Powerfulacapel*',) + OB['P'][1:]
# [nombre, obra, empieza, acaba]
T = [('Powerful', 'P', 0, 3.1), ("You're more powerful", 'P', 44.45, 48.0), ("Memories are dreams, it's just imagination", 'P', 59.95, 71.2), ('More powerful than you know', 'P', 89.45, 93.4), ('More powerful than you think', 'P', 119.45, 123.2), ('You may not understand', 'P', 179.95, 187.0), ('You are more powerful', 'P', 284.05, 288.0),
     ('And as I looked at the people', 'E', .42, 2.85), ('I realized', 'E', 3.3, 5.0), ('that I was inside of a house', 'E', 5.1, 8.75), ('I looked around', 'E', 15.4, 17.2), ('Wondered why nothing looks familiar', 'E', 18.4, 21.5), ('Music', 'E', 30.0, 31.35), ("I couldn't get out of my head", 'E', 31.7, 34.35), ('And the grooves were deep', 'E', 34.7, 36.8), ('The music was loud', 'E', 37.3, 39.6), ('And then I realize', 'E', 45.1, 46.85), ("My house was everybody's house", 'E', 46.95, 50.7), ('She likes fashion', 'F', 21.5, 23.35)]
s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); C = []; FI = {}; M = {}
for i, (n, o, x0, x1) in enumerate(T, 1):
    if o not in M: M[o] = lee(glob.glob(f'{d}/{OB[o][0]}')[0]).mean(1)
    y = sosfiltfilt(butter(2, 75, 'hp', fs=SR, output='sos'), M[o][int(x0 * SR):int(x1 * SR)]).astype('float32'); m = np.abs(y); k = max(0, int(np.argmax(m > m.max() * .03)) - int(.02 * SR)); y = y[k:]
    w = int(.02 * SR); e = np.array([np.abs(y[j:j + w]).max() for j in range(0, len(y), w)]); z = min(len(y), (np.nonzero(e > e.max() * .012)[0][-1] + 3) * w); y = y[:z].copy(); f = min(len(y) // 4, int(.18 * SR)); y[-f:] *= np.linspace(1, 0, f) ** 1.5; y[:200] *= np.linspace(0, 1, 200)
    on = y[np.abs(y) > .02]; y *= min(10 ** (-17 / 20) / rms(on), .92 / np.abs(y).max()); C.append(dict(y=y[:, None], id=f'dz.voz{i}', n=n, off=round(x0 + k / SR, 3))); FI[f'dz.voz{i}'] = [f'Donnie Ozone, «{OB[o][1]}». Cortada en frases', OB[o][2], 'ámbar', OB[o][3]]
for f in os.listdir('bank'):
    if f.startswith('dz-'): os.remove('bank/' + f)
F = empaqueta(C, 'bank', 'dz-', 1.5e6, q='3'); B['L'] = [q for q in B['L'] if not q[0].startswith('dz.')]; B['packs'] = [q for q in B['packs'] if q[0] != 'dz'] + [['dz', 'Donnie Ozone, voz hablada', 'Voces']]
for c in C: y = c['y']; B['L'].append([c['id'], c['n'], 'voz', 0, 0, -1, croma(np.repeat(y, 2, 1)), round(db(rms(y[np.abs(y).max(1) > .01])), 1), F[c['f']], round(c['at'], 5), round(c['d'], 5), '', onda(y), ''])
open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + s[s.rindex(';'):]); json.dump(FI, open('tools/habladas_fichas.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
for c in C: print(c['id'], c['n'], c['off'], round(c['d'], 2), 'beat a 128:', round(c['off'] * 128 / 60, 2))
print(F, round(sum(os.path.getsize('bank/' + f) for f in F) / 1048576, 2), 'MiB')
