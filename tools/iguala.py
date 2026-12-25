#!/usr/bin/env python3
"""Iguala los instrumentos nota a nota: python3 tools/iguala.py  ->  js/igual.js
Mide cada grabación, los dos canales por separado (sonoridad con ponderación K, los 300 ms más fuertes) y la lleva a la curva suave de su propio instrumento, para que una nota no salte por encima de su vecina.
Corrige las que están desafinadas. En los vientos quita además el aire de más antes del ataque, y al Rhodes del 77 le pone las fuerzas en su orden: en jRhodes3d la grabación 5 es la más floja y la 1 la más fuerte.
Solo lo usan las pistas nuevas (snd.ig = 1): las canciones ya guardadas suenan como estaban."""
import json, re, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import lfilter
SR = 44100; s = open('bank/banco.js', encoding='utf8').read(); I = json.loads(s[s.index('Y.BANCO = ') + 10:s.rindex(';')])['I']; VIENTO = {'fla', 'fba', 'fal', 'cba', 'sax', 'alt', 'ten', 'tpt', 'tps'}
def dec(f): return f, np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'bank/' + f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2)
au = dict(ThreadPoolExecutor(4).map(dec, sorted({z[1] for i in I for z in i[4]})))
def pk(x): return lfilter([1, -2, 1], [1, -1.98916967, .98919916], lfilter([1.53084123, -2.65097999, 1.16907908], [1, -1.66365511, .71259543], x))
def son(z):
    x = au[z[1]][int(z[2] * SR):int((z[2] + min(z[3], 1.2)) * SR)]; y = sum(pk(c) ** 2 for c in x.T); w = min(int(.3 * SR), len(y)); c = np.cumsum(np.r_[0, y]); return 10 * np.log10(max((c[a + w] - c[a]) / w for a in range(0, len(y) - w + 1, 1100)) + 1e-9)
def ataque(z):
    x = au[z[1]][int(z[2] * SR):int((z[2] + .6) * SR)]; n = len(x) // 132; e = np.sqrt((x[:n * 132].reshape(n, 264) ** 2).mean(1)); return int(np.argmax(e > e.max() * .35)) * 3
def afina(z):   # cuántos semitonos se va, por los seis primeros parciales; solo vale si todos dicen lo mismo
    x = au[z[1]][int((z[2] + .09) * SR):int((z[2] + min(z[3], 1.19)) * SR)].mean(1); n = 1 << 18; d = []
    if len(x) < 8000: return 0
    A = np.abs(np.fft.rfft(x * np.hanning(len(x)), n)); f0 = 440 * 2 ** ((z[0] - 69) / 12) * n / SR
    for h in range(1, 7):
        lo, hi = int(f0 * h * .965), int(f0 * h * 1.036)
        if hi * SR / n > 5000: break
        j = lo + int(np.argmax(A[lo:hi]))
        if lo < j < hi - 1: d.append((12 * np.log2(j / f0 / h), A[j]))
    d = [q for q in d if q[1] > .1 * max(k[1] for k in d)]
    if not d: return 0
    v, w = np.array([q[0] for q in d]), np.sqrt([q[1] for q in d]); m = float((v * w).sum() / w.sum()); return round(m, 2) if np.abs(v - m).max() < .12 and .1 < abs(m) < .6 else 0
O = {}; antes = []; despues = []
for id, nom, *_, Z in I:
    g = [0.] * len(Z); q = [0] * len(Z); L = np.array([son(z) for z in Z]); p = np.array([z[0] for z in Z]); v = np.array([z[4] if len(z) > 4 else 1 for z in Z])
    for u in set(v):
        k = np.flatnonzero(v == u)
        if len(k) < 4: continue
        w = np.ones(len(k))
        for _ in range(4): f = np.polyval(np.polyfit(p[k], L[k], min(2, len(k) - 2), w=w), p[k]); w = 1 / np.maximum(1, np.abs(L[k] - f))   # que una nota rara no tuerza la curva
        r = f - L[k]; antes.append(np.abs(r).max()); r = np.clip(r, -12, 9); despues.append(np.abs(f - L[k] - r).max())
        for a, b in zip(k, r): g[a] = round(float(b), 1) if abs(b) > .4 else 0
    if id in VIENTO: q = [max(0, ataque(z) - 95) for z in Z]
    o = {}; t = [0] * len(Z) if id in ('pia', 'pi3', 'par') else [afina(z) for z in Z]   # un piano se afina estirado: así se queda
    if any(t): o['a'] = t; print('  afinado', id, [(round(z[0]), k) for z, k in zip(Z, t) if k])
    if any(g): o['g'] = g
    if any(q): o['q'] = q
    if id == 'r77':   # de la más cálida a la más dura; donde faltan grabaciones, las que haya cubren todas las fuerzas
        o['v'] = [0] * len(Z)
        for n in set(np.round(p)): k = sorted(np.flatnonzero(np.round(p) == n), key=lambda j: -Z[j][4]); [o['v'].__setitem__(int(j), t) for j, t in zip(k, {1: [1], 2: [.95, 1], 3: [.62, .95, 1]}[len(k)])]
    if o: O[id] = o
open('js/igual.js', 'w').write("/* Generado por tools/iguala.py: g = dB por nota, a = semitonos que se va cada nota, q = ms que sobran antes del ataque, v = hasta qué fuerza vale cada grabación. */\nwindow.Y = window.Y || {}; Y.IGUAL = " + json.dumps(O, separators=(',', ':')) + ';\n')
print(len(O), 'instrumentos; la nota más salida, antes', round(max(antes), 1), 'dB y después', round(max(despues), 1), 'dB; con más de 3 dB antes:', sum(a > 3 for a in antes))
