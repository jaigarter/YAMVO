#!/usr/bin/env python3
"""Teclados grabados a varias fuerzas: el Rhodes de 1977 de J. Learman, el Wurlitzer EP200 de Greg Sullivan y el piano Salamander de Alexander Holm (los tres CC BY).

Uso: python3 tools/capas.py CARPETA BASE   CARPETA tiene los repositorios jRhodes3d y GregSullivan.E-Pianos, y salamander/ con las fuerzas 5 y 14 (Cs2v5.flac…); en BASE están mas.json y mas/ de discos.py.
Cada zona lleva un quinto número: hasta qué fuerza vale. Las capas se igualan de volumen, para que al tocar más fuerte cambie el timbre y la fuerza la ponga el motor."""
import glob, json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import SR, lee, db, rms, golpe, octava, empaqueta
NT = {'c': 0, 'db': 1, 'd': 2, 'eb': 3, 'e': 4, 'f': 5, 'gb': 6, 'g': 7, 'ab': 8, 'a': 9, 'bb': 10, 'b': 11}
S, D = sys.argv[1:3]; M = json.load(open(D + '/mas.json'))
def rhodes():
    for f in glob.glob(S + '/**/jRhodes3d-st/A_*.flac', recursive=True):
        n, c = re.search(r'A_(\d+)__.+?_(\d)\D*\.flac', f).groups()
        if c in '135': yield int(n), {'1': .6, '3': .8, '5': 1}[c], f
def wurli():
    for f in glob.glob(S + '/**/Wurlitzer EP200/Samples/*.flac', recursive=True):
        m = re.match(r'([a-g]b?)(\d)(pp|mp|f|ff)\.flac', os.path.basename(f)); yield 12 * (int(m[2]) + 1) + NT[m[1]], {'pp': .5, 'mp': .68, 'f': .85, 'ff': 1}[m[3]], f
for id, nom, fu, mono in (('r77', 'Rhodes del 77', rhodes, 0), ('wur', 'Wurlitzer EP200', wurli, 1)):
    C = []; de = []
    for n, v, f in sorted(fu()):
        y = golpe(lee(f), 5 if n < 60 else 3.6 if n < 78 else 2.4, .002, -56)
        o = octava(y.mean(1), n); de.append(o); C.append(dict(n=n, v=v, y=y.mean(1, keepdims=True) if mono else y))
    o = int(np.median([d[0] for d in de])); o = o if abs(o) == 12 else 0; L = lambda c: db(rms(c['y'][:int(.6 * SR)])); m = float(np.median([L(c) for c in C]))
    for c in C: c['y'] = c['y'] * 10 ** (np.clip(m - L(c), -24, 24) * .92 / 20)
    pk = max(np.abs(c['y']).max() for c in C)
    for c in C: c['y'] = c['y'] * (.9 / pk)
    for a in glob.glob(f'{D}/mas/i-{id}-*'): os.remove(a)
    F = empaqueta(C, D + '/mas', f'i-{id}-', 3e6)
    M['I'] = [i for i in M['I'] if i[0] != id] + [[id, nom, 'Pianos y Rhodes', round(db(np.median([rms(c['y'][:SR]) for c in C])), 1), [[round(c['n'] + o + (float(d[1]) if abs(d[1]) < .35 else 0), 2), F[c['f']], round(c['at'], 5), round(c['d'], 5), c['v']] for c, d in zip(C, de)]]]
    print(id, len(C), 'notas; octava', o, 'desafinado', [round(float(d[1]), 2) for d in de][:12], round(sum(os.path.getsize(f'{D}/mas/{a}') for a in F) / 1048576, 2), 'MiB', 'pico', round(20 * np.log10(.9 / pk) if 0 else pk, 2))
# el piano: la fuerza media ya está en «pia»; aquí se añaden la suave y la fuerte, al mismo volumen que ella, y las tres forman «pi3»
import soundfile as sf
P = next(i for i in M['I'] if i[0] == 'pia'); au = {f: sf.read(f'{D}/mas/{f}', dtype='float32')[0] for f in {z[1] for z in P[4]}}; C = []; Z = []
for z in P[4]:
    n = round(z[0])
    if not 36 <= n <= 96: continue
    a = int(z[2] * SR); ref = db(rms(au[z[1]][a:a + int(.6 * SR)])); Z.append([*z[:4], .8])
    for v, c in ((.6, 5), (1, 14)):
        y = golpe(lee(f"{S}/salamander/{['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'][n % 12]}{n // 12 - 1}v{c}.flac"), 4 if n < 60 else 3 if n < 78 else 2, .002, -56); y = y * 10 ** ((ref - db(rms(y[:int(.6 * SR)]))) / 20)
        C.append(dict(n=z[0], v=v, y=np.tanh(y) if np.abs(y).max() > .98 else y))
for a in glob.glob(f'{D}/mas/i-pi3-*'): os.remove(a)
F = empaqueta(C, D + '/mas', 'i-pi3-', 3e6); Z += [[c['n'], F[c['f']], round(c['at'], 5), round(c['d'], 5), c['v']] for c in C]
M['I'] = [i for i in M['I'] if i[0] != 'pi3'] + [['pi3', 'Piano de cola, tres fuerzas', 'Pianos y Rhodes', P[3], sorted(Z)]]; print('pi3', len(Z), 'zonas', round(sum(os.path.getsize(f'{D}/mas/{a}') for a in F) / 1048576, 2), 'MiB', 'pico', round(max(float(np.abs(c['y']).max()) for c in C), 2))
json.dump(M, open(D + '/mas.json', 'w'), ensure_ascii=False)
