#!/usr/bin/env python3
"""Instrumentos de la Universidad de Iowa (Musical Instrument Samples, Lawrence Fritts): se pueden usar en cualquier proyecto, sin restricciones.

Uso: python3 tools/iowa.py CARPETA BASE   CARPETA tiene los .aif de «MIS Pitches 2014» (theremin.music.uiowa.edu); en BASE están mas.json y mas/ de discos.py."""
import glob, json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import SR, lee, db, rms, golpe, octava, empaqueta
NT = dict(zip('C Db D Eb E F Gb G Ab A Bb B'.split(), range(12))); S, D = sys.argv[1:3]; M = json.load(open(D + '/mas.json'))
# id, nombre, grupo, archivos, notas, cada cuántos semitonos, segundos, grave que se quita (Hz)
Q = [('cb2', 'Contrabajo de sala', 'Bajos', 'Bass.pizz.ff.sul', (24, 60), 2, 2.8, 28), ('fal', 'Flauta alto', 'Vientos y cuerdas', 'AltoFlute.vib.ff.', (55, 91), 3, 3.4, 140), ('fba', 'Flauta baja', 'Vientos y cuerdas', 'BassFlute.ff.', (48, 85), 3, 3.4, 95), ('cba', 'Clarinete bajo', 'Vientos y cuerdas', 'BassClarinet.ff.', (37, 80), 3, 3.4, 50), ('sax', 'Saxo alto con vibrato', 'Vientos y cuerdas', 'AltoSax.vib.ff.', (49, 81), 3, 3.4, 110)]
from scipy.signal import butter, sosfilt
for id, nom, gr, pre, (a, b), paso, seg, hp in Q:
    F = {}
    for f in sorted(glob.glob(f'{S}/{pre}*')):
        m = re.search(r'(?:sul([CEADG])\.)?([A-G]b?)(\d)(?:\.\w+)*?\.stereo\.aiff?$', os.path.basename(f))
        if not m: continue
        n = 12 * (int(m[3]) + 1) + NT[m[2]]; F.setdefault(n, []).append(('CEADG'.find(m[1] or 'C'), f))
    C = []; de = []; las = -9
    for n in sorted(F):
        if not a <= n <= b or n - las < paso: continue
        y = lee(max(F[n])[1] if n > 33 else min(F[n])[1]); y = sosfilt(butter(2, hp, 'high', fs=SR, output='sos'), y, axis=0).astype(np.float32); x = y.mean(1, keepdims=True); y = golpe(x, seg, .003, -46)
        if y is None: continue
        o = octava(y.mean(1), n); de.append(o); C.append(dict(n=n, y=y)); las = n
    o = int(np.median([d[0] for d in de])); L = lambda c: db(rms(c['y'][:int(.7 * SR)])); m = float(np.median([L(c) for c in C]))
    for c in C: c['y'] = c['y'] * 10 ** (np.clip(m - L(c), -14, 14) * .85 / 20)
    pk = max(np.abs(c['y']).max() for c in C)
    for c in C: c['y'] = c['y'] * (.9 / pk); q = np.abs(c['y'][:, 0]); c['ru'] = db(rms(c['y'][-int(.1 * SR):-2300])) - db(q.max())
    for z in glob.glob(f'{D}/mas/i-{id}-*'): os.remove(z)
    G = empaqueta(C, D + '/mas', f'i-{id}-', 3e6)
    M['I'] = [i for i in M['I'] if i[0] != id] + [[id, nom, gr, round(db(np.median([rms(c['y'][:SR]) for c in C])), 1), [[round(c['n'] + (float(d[1]) if abs(d[1]) < .6 else 0), 2), G[c['f']], round(c['at'], 5), round(c['d'], 5)] for c, d in zip(C, de)]]]
    print(id, len(C), 'notas', C[0]['n'], C[-1]['n'], 'octava', [d[0] for d in de], 'desaf', [round(float(d[1]), 2) for d in de], 'dura', [round(c['d'], 1) for c in C], round(sum(os.path.getsize(f'{D}/mas/{x}') for x in G) / 1048576, 2), 'MiB pico/rms', round(-20 * np.log10(.9) + 0 - db(np.median([rms(c['y'][:SR]) for c in C])), 1))
json.dump(M, open(D + '/mas.json', 'w'), ensure_ascii=False)
