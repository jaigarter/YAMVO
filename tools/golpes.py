#!/usr/bin/env python3
"""Ritmos tocados por baterías de verdad, sacados del Groove MIDI Dataset (Google, CC BY 4.0): python3 tools/golpes.py CARPETA_GROOVE
De cada toma se quedan ocho compases del mismo batería: los cuatro que mejor la resumen y otros cuatro en los que hace otra cosa. Y, aparte, redobles de un compás.
Escribe js/golpes.js. Cada golpe son cuatro letras: semicorchea (64 = cuatro compases), qué toca, fuerza y cuánto se adelanta o se atrasa."""
import csv, json, sys, os, collections
import numpy as np, mido
D = sys.argv[1].rstrip('/') + '/'; R = list(csv.DictReader(open(D + 'info.csv')))
QUE = {36: 'b', 35: 'b', 38: 'c', 40: 'c', 37: 'a', 42: 'h', 22: 'h', 44: 'p', 46: 'o', 26: 'o', 51: 'r', 59: 'r', 53: 'k', 48: 't', 50: 't', 45: 'u', 47: 'u', 43: 'v', 58: 'v', 49: 'x', 57: 'x', 55: 'x', 52: 'x'}
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
GR = {'hh': ('hiphop', 'neworleans/funk', 'soul', 'funk', 'gospel', 'jazz/funk', 'neworleans/secondline', 'jazz/linear', 'rock/halftime', 'reggae', 'blues/shuffle', 'rock/shuffle', 'neworleans/shuffle'), 'ca': ('afrobeat', 'afrocuban', 'latin', 'dance', 'highlife', 'neworleans/chacha', 'funk/latin', 'middleeastern')}
NO = ('reggaeton', 'joropo', 'chacarera', 'merengue', 'frevo', 'breakbeat')
def lee(f):
    m = mido.MidiFile(D + f); t = 0; o = []
    for x in mido.merge_tracks(m.tracks):
        t += x.time
        if x.type == 'note_on' and x.velocity and x.note in QUE: o.append((t / m.ticks_per_beat * 4, QUE[x.note], x.velocity))
    return o
def matriz(o, n):
    M = np.zeros((n, 5, 16)); K = {'b': 0, 'c': 1, 'a': 1, 'h': 2, 'r': 2, 'k': 2, 'p': 2, 'o': 3, 't': 4, 'u': 4, 'v': 4}
    for t, q, v in o:
        i = int(round(t)); b = i // 16
        if b < n and q in K: M[b, K[q], i % 16] = max(M[b, K[q], i % 16], v / 127)
    return M
def sim(a, b): return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-6))
def escribe(o, a, nb, des, F):
    S = ''; L = {}
    for t, q, v in o:
        u = t - a * 16; i = int(round(u - des)); d = u - des - i
        if 0 <= i < nb * 16 and (q != 'x' or i % 16 == 0):
            k = (i, q); w = min(9, max(1, round(v / F.get(q, 110) * 9)))
            if k not in L or L[k][0] < w: L[k] = (w, d)
    for (i, q), (w, d) in sorted(L.items()): S += A64[i] + q + str(w) + A64[int(np.clip(round(d * 24), -12, 12)) + 12]
    return S
SAL, RED = [], []; vistos = collections.Counter()
for r in R:
    if r['time_signature'] != '4-4' or any(x in r['style'] for x in NO): continue
    g = next((k for k, L in GR.items() if any(r['style'] == s or r['style'].startswith(s + '/') or r['style'].startswith(s) and '/' not in s for s in L)), None)
    if not g: continue
    o = lee(r['midi_filename']); bpm = float(r['bpm'])
    if len(o) < 8: continue
    F = {q: np.percentile([v for _, k, v in o if k == q], 90) for q in {k for _, k, _ in o}}; F = {q: max(v, 70 if q in 'bc' else 60) for q, v in F.items()}
    pares = [t - round(t) for t, q, _ in o if round(t) % 2 == 0]; des = float(np.median(pares)); imp = [t - des - round(t - des) for t, q, _ in o if round(t - des) % 2]; pulso = np.std([x for x in pares]); sw = .5 + (float(np.median(imp)) / 2 if len(imp) > 12 else 0)
    if r['beat_type'] == 'fill':
        if g == 'hh' and 75 <= bpm <= 125 and max(t for t, _, _ in o) < 40:
            i0 = 0; M = matriz(o, 3); b = int(np.argmax(M[:, [1, 4]].sum((1, 2)))); h = [x for x in o if b * 16 - .5 <= x[0] < b * 16 + 15.5]; golpes = sum(q in 'ctuv' for _, q, _ in h)
            if 4 <= golpes <= 13 and pulso < .16: RED.append([r['style'], round(sw, 3), escribe(o, b, 1, des, F), golpes])
        continue
    n = int(max(t for t, _, _ in o) // 16)
    if n < 8 or pulso > .17: continue
    M = matriz([(t - des, q, v) for t, q, v in o], n); dens = (M > .08).sum((1, 2)); cont = np.array([(M[b, 1, 4] > .35) + (M[b, 1, 12] > .35) for b in range(n)]) / 2; me = np.median(M, 0)
    V = [a for a in range(0, n - 3) if a % 4 == 0 or n < 16]; nota = lambda a: np.mean([sim(M[a + k], me) for k in range(4)]) + (.5 * cont[a:a + 4].mean() if g == 'hh' else 0) - .03 * max(0, dens[a:a + 4].mean() - 20) - .4 * (M[a:a + 4, 4] > .1).sum() / 20
    a = max(V, key=nota); X = [b for b in V if abs(b - a) >= 4]
    if g == 'hh' and cont[a:a + 4].mean() < .5: continue
    if not X or dens[a:a + 4].min() < 5: continue
    dist = lambda b: np.mean([1 - sim(M[a + k], M[b + k]) for k in range(4)]); b = max(X, key=lambda b: min(.45, dist(b)) + .5 * nota(b))
    SAL.append([g, r['style'], bpm, round(sw, 3), escribe(o, a, 4, des, F), escribe(o, b, 4, des, F), M[a:a + 4], round(float(cont[a:a + 4].mean()), 2), r['drummer']])
# fuera los que son casi el mismo toque
E = []
for x in SAL:
    if all(sim(x[6], y[6]) < .9 for y in E if y[0] == x[0]): E.append(x)
print(len(SAL), 'tomas,', len(E), 'distintas', collections.Counter(x[0] for x in E)); json.dump([x[:6] + x[7:] for x in E], open('tomas/v35/golpes.json', 'w'))
RR = []; 
for x in RED:
    if all(x[2][:24] != y[2][:24] for y in RR): RR.append(x)
RR = [x for i, x in enumerate(sorted(RR, key=lambda x: (x[3], x[0])))]; RR = RR[::max(1, len(RR) // 48)][:48]; print(len(RED), 'redobles,', len(RR), 'elegidos')
NM = {'hiphop': 'hh', 'neworleans': 'no', 'soul': 'so', 'funk': 'fu', 'gospel': 'go', 'jazz': 'ja', 'rock': 'ro', 'reggae': 're', 'blues': 'bl', 'afrobeat': 'af', 'afrocuban': 'ac', 'latin': 'la', 'dance': 'da', 'highlife': 'hi', 'middleeastern': 'me'}; C = collections.Counter(); T = []
for x in E: k = NM[x[1].split('/')[0]]; C[k] += 1; T.append([f'{k}{C[k]}', x[0], x[1], x[2], x[3], x[4], x[5]])
js = '/* Generado con tools/golpes.py: ritmos tocados por baterías profesionales (Groove MIDI Dataset, Google, CC BY 4.0). */\nwindow.Y = window.Y || {}; Y.GOLPES = { T: ' + json.dumps(T, separators=(',', ':')) + ',\nR: ' + json.dumps([[x[0], x[1], x[2]] for x in RR], separators=(',', ':')) + ' };\n'
open('js/golpes.js', 'w').write(js); print(len(js) // 1024, 'KiB')
for x in T: print(x[0], x[1], x[2], x[3], x[4], end=' | ')
