#!/usr/bin/env python3
"""A cuántas centésimas de semitono está cada grabación de la afinación de los instrumentos (La = 440), y lo fiable que es la medida: python3 tools/centesimas.py salida.json
Mira los picos del espectro de toda la grabación (110–1760 Hz), con interpolación, y hace la media circular de lo que se apartan. firme = 0 nada claro, 1 todos los picos dicen lo mismo.
mueve = cuánto cambia esa afinación entre trozos: un sinte con desafine o una cinta que llora."""
import json, sys, os
from concurrent.futures import ProcessPoolExecutor
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import lee, SR
MUDO = {'bateria', 'tops', 'bombo', 'caja', 'perc', 'relleno', 'beatbox', 'textura', 'efecto'}
def picos(m):
    N = 1 << 15; T = []; W = []; w = np.hanning(N); f = np.fft.rfftfreq(N, 1 / SR)
    if len(m) < N: m = np.pad(m, (0, N - len(m)))
    a, b = np.searchsorted(f, [110, 1760])
    for i in range(0, len(m) - N + 1, N // 2):
        S = np.abs(np.fft.rfft(m[i:i + N] * w)); L = np.log(S + 1e-9); k = np.arange(a, b); k = k[(S[k] > S[k - 1]) & (S[k] >= S[k + 1]) & (S[k] > .06 * S[a:b].max())]
        if not len(k) or S[a:b].max() < 1e-3: continue
        d = .5 * (L[k - 1] - L[k + 1]) / (L[k - 1] - 2 * L[k] + L[k + 1] - 1e-12); fr = (k + np.clip(d, -.5, .5)) * SR / N; T.append(69 + 12 * np.log2(fr / 440)); W.append(S[k] ** .5)
    return T, W
def circ(p, w): z = (w * np.exp(2j * np.pi * p)).sum() / (w.sum() + 1e-9); return float(np.angle(z) / 2 / np.pi * 100), float(abs(z))
def mide(y):
    T, W = picos(y)
    if not T: return None
    p, w = np.concatenate(T), np.concatenate(W); c, r = circ(p, w); n = len(T); q = [circ(np.concatenate(T[i::1][:max(1, n // 4)]), np.concatenate(W[i::1][:max(1, n // 4)])) for i in range(0, n, max(1, n // 4))]; q = [x for x, s in q if s > .4]
    e = [abs((x - c + 50) % 100 - 50) for x in q]; return [round(c, 1), round(r, 2), round(max(e), 1) if e else None]
def arch(a):
    f, L = a; x = lee('bank/' + f); c = int(np.abs(x[:int(.3 * SR)]).max(1).argmax()); R = {}
    for l in L: i = c + int(round(l[9] * SR)); R[l[0]] = mide(x[i:i + int(l[10] * SR)].mean(1))
    return R
if __name__ == '__main__':
    s = open('bank/banco.js', encoding='utf8').read(); B = json.loads(s[s.index('Y.BANCO = ') + 10:s.rindex(';')]); F = {}
    for l in B['L']:
        if l[2] not in MUDO and not l[0].startswith('vp.'): F.setdefault(l[8], []).append(l)
    R = {}
    with ProcessPoolExecutor(4) as E:
        for r in E.map(arch, F.items()): R.update(r)
    json.dump(R, open(sys.argv[1], 'w')); print(len(R))
