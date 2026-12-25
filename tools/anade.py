#!/usr/bin/env python3
"""Añade un instrumento al banco ya montado: python3 tools/anade.py ID NOMBRE GRUPO CARPETA SEGUNDOS
CARPETA tiene un archivo por nota, con la nota en el nombre (…-F#2.wav). Avisa de las notas cortadas en seco, que en algún pack las hay, y no las mete."""
import glob, json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import SR, lee, db, rms, golpe, octava, pc, empaqueta
id, nom, gr, d, seg = sys.argv[1:6]; seg = float(seg); s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); C = []; de = []
for f in sorted(glob.glob(d + '/*.wav')):
    q = re.search(r'([A-G](?:#|b)?)(\d)\.wav$', f); n = pc(q[1]) + 12 * int(q[2]) + 12; x = lee(f); m = np.abs(x).max(1); w = 441; e = np.array([m[i:i + w].max() for i in range(0, len(m) - w, w)]); k = np.nonzero(e > e.max() * .001)[0][-1]
    if k < len(e) - 5 and e[max(0, k - 3):k].max() > e.max() * .08: print('cortada en seco, fuera:', os.path.basename(f), round(k / 100, 2), 's'); continue
    y = golpe(x, seg, .002, -66); de.append(octava(y.mean(1), n)); mono = db(rms((y[:, 0] - y[:, 1]) / 2)) < db(rms(y)) - 26; C.append(dict(n=n, y=y.mean(1, keepdims=True) if mono else y))
C.sort(key=lambda c: c['n']); o = int(np.median([q[0] for q in de])); fino = float(np.median([q[1] for q in de])); pk = max(np.abs(c['y']).max() for c in C)
for c in C: c['y'] = c['y'] * (.9 / pk)
F = empaqueta(C, 'bank', f'i-{id}-', 3e6); I = [id, nom, gr, round(db(np.median([rms(c['y'][:SR]) for c in C])), 1), [[round(c['n'] + o + fino, 2), F[c['f']], round(c['at'], 5), round(c['d'], 5)] for c in C]]
L = [i for i in B['I'] if i[0] != id]; j = max(k for k, i in enumerate(L) if i[2] == gr); B['I'] = L[:j + 1] + [I] + L[j + 1:]; open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(id, len(C), 'notas, octava', o, 'afinación', round(fino, 2), 'octavas', [q[0] for q in de], 'desafinado', [round(float(q[1]), 2) for q in de], F, round(sum(os.path.getsize('bank/' + f) for f in F) / 1048576, 2), 'MiB')
