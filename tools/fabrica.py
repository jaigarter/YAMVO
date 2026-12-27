#!/usr/bin/env python3
"""La fábrica de loops de Yamvo: compone, toca y pasa por cinta loops propios con los instrumentos grabados del banco.

Uso: python3 tools/fabrica.py CARPETA hiphop|house primera última     (una semilla = una sesión: N-a, N-b y N-bajo, más N.json)

Las reglas salen de cómo trabajan los que viven de hacer loops:
  1. Primero la composición: cuatro compases en menor, con séptimas y novenas y las voces moviéndose lo mínimo.
  2. Pocas manos: unas teclas o una guitarra que mandan, y como mucho una capa detrás. El bajo va aparte, de la misma sesión.
  3. Lo toca alguien: nada cae clavado. El acorde se abre de abajo arriba, las semicorcheas se columpian y la mano se atrasa un poco y vuelve.
  4. Dos caras: A y B con los mismos acordes y otra manera de tocarlos; el último compás siempre remata distinto para que la vuelta se note.
  5. Cinta: se graba más agudo y más rápido y se baja todo junto, con sala, vaivén del altavoz, lloro leve y los agudos cortados.
Medido con un oído automático (CLAP) contra los loops del banco: la sala y el vaivén acercan a una grabación; los doce bits y mucha saturación encima de notas sueltas hacen que suene a teclado barato, así que aquí apenas hay."""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from scipy.ndimage import map_coordinates
SR = 44100; AJ = {}  # ajustes de prueba
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(RAIZ + '/bank/banco.js', encoding='utf8').read(); B = json.loads(s[s.index('Y.BANCO = ') + 10:s.rindex(';')]); INS = {i[0]: i for i in B['I']}; AU = {}
def audio(f):
    if f not in AU:
        ch = 1 if f.split('.')[0].endswith('m') else 2; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{RAIZ}/bank/{f}', '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').reshape(-1, ch)
        AU[f] = (x, int(np.argmax(np.abs(x[:SR // 4]).max(1) > .45)) - int(.05 * SR))  # el clic de referencia
    return AU[f]
def nota(ins, p, v, dur, rel=.12):
    if ins == 'yb': return sinte(p, v, dur, rel)
    if '+' in ins: a, b = (nota(q, p, v, dur, rel) for q in ins.split('+')); n = max(len(a), len(b)); return np.pad(a, ((0, n - len(a)), (0, 0))) + .5 * np.pad(b, ((0, n - len(b)), (0, 0)))  # dos teclados a la vez
    Z = INS[ins][4]; d = min(abs(z[0] - p) for z in Z); C = sorted((z for z in Z if abs(z[0] - p) < d + .6), key=lambda z: z[4] if len(z) > 4 else 1); z = next((z for z in C if (z[4] if len(z) > 4 else 1) >= v - .02), C[-1])
    x, o = audio(z[1]); a = o + int(z[2] * SR); y = x[a:a + int(z[3] * SR)]; k = 2 ** ((p - z[0]) / 12); n = min(int((dur + rel) * SR), int(len(y) / k) - 4); t = np.arange(n) * k
    q = np.stack([map_coordinates(y[:, c], [t], order=3, mode='constant') for c in range(y.shape[1])], 1); r = int(rel * SR); i = max(0, min(n, int(dur * SR))); q[i:] *= np.exp(-np.arange(n - i) / (r * .28))[:, None]; q[-64:] *= np.linspace(1, 0, 64)[:, None]
    return (np.repeat(q, 2, 1) if q.shape[1] == 1 else q) * (v ** 1.5)
def sinte(p, v, dur, rel=.05):  # un bajo de sinte hecho aquí: triángulo con suelo y un filtro que se cierra
    n = int((dur + rel) * SR); t = np.arange(n) / SR; f = 440 * 2 ** ((p - 69) / 12); e = np.exp(-t / .16) * .8 + .2; y = np.sin(2 * np.pi * f * t) + sum(np.sin(2 * np.pi * f * k * t) / k ** 1.25 * np.exp(-((k - 1) / (1 + 6 * e * v)) ** 2) for k in range(2, 9)) * .7
    y *= np.minimum(1, t / .003) * np.exp(-t / 1.4); i = int(dur * SR); y[i:] *= np.exp(-np.arange(n - i) / (rel * SR * .25)); y[-64:] *= np.linspace(1, 0, 64); return np.repeat(y[:, None], 2, 1) * v ** 1.3 * .3
LIMPIOS = ['r77', 'r77', 'r77+pi3', 'r77', 'wur+r77', 'r77', 'par', 'r77']  # se pueden repartir: CC BY, CC0 o sin restricciones
# ------------------------------------------------------------------ los acordes
VOZ = {'m9': [(3, 7, 10, 14), (10, 14, 15, 19)], 'm11': [(3, 10, 14, 17), (10, 15, 17, 19)], 'm7': [(3, 7, 10, 12), (7, 10, 15)], 'M9': [(4, 7, 11, 14), (11, 14, 16, 19)], 'M7': [(4, 7, 11), (7, 11, 16)], '7a': [(4, 8, 10, 15), (10, 15, 16, 20)], '7b9': [(4, 7, 10, 13)], 'h7': [(3, 6, 10, 12), (6, 10, 12, 17)], '9': [(4, 7, 10, 14), (10, 14, 16)], 's': [(5, 7, 10, 14), (10, 12, 17)], '6': [(3, 7, 9, 14)]}
# cada vuelta: (grado, acorde) por medio compás; cuatro compases
R = lambda t: [tuple(q.split(':')) for q in t.split()]
VUELTAS = {'hiphop': [R(t) for t in ('0:m9 0:m9 8:M9 8:M9 5:m9 5:m9 7:7a 7:7a', '0:m9 0:m9 5:m9 5:m9 0:m9 0:m9 2:h7 7:7a', '8:M9 8:M9 7:7a 7:7a 0:m9 0:m9 0:m11 0:m9', '0:m9 0:m9 3:M9 3:M9 8:M9 8:M9 7:s 7:7b9', '5:m9 5:m9 0:m9 0:m9 5:m9 7:m7 8:M9 8:M9', '0:m11 0:m11 10:s 10:s 8:M9 8:M9 7:7a 7:7a', '2:h7 2:h7 7:7b9 7:7b9 0:m9 0:m9 0:6 0:m9', '0:m9 0:m9 0:m9 10:s 8:M9 8:M9 8:M9 7:7a', '0:m9 0:m9 1:M9 1:M9 0:m9 0:m9 5:m9 7:7a', '5:m9 5:m9 10:9 10:9 3:M9 3:M9 7:7a 7:7a')],
  'house': [R(t) for t in ('0:m9 0:m9 0:m9 0:m9 5:m9 5:m9 5:m9 5:m9', '0:m9 0:m9 3:m9 3:m9 5:m9 5:m9 3:m9 3:m9', '0:m11 0:m11 0:m11 0:m11 10:m11 10:m11 8:M9 8:M9', '0:m9 0:m9 8:M9 8:M9 5:m9 5:m9 7:m7 7:m7', '0:m9 0:m9 0:m9 0:m9 8:M9 8:M9 10:s 10:s', '5:m9 5:m9 0:m9 0:m9 5:m9 5:m9 8:M9 7:7a', '0:m11 0:m11 5:m11 5:m11 0:m11 0:m11 3:m11 3:m11')]}
def voces(V, key, rng, alto=70):  # cada acorde, en la postura que menos se mueve desde el anterior
    O = []; an = None
    for g, q in V:
        r = key + int(g); C = []
        for f in VOZ[q]:
            for inv in range(len(f)):
                for o in (36, 48, 60):
                    n = sorted([r % 12 + o + d - (12 if i >= len(f) - inv else 0) for i, d in enumerate(f)])
                    if n[0] >= 49 and n[-1] <= alto and n[-1] - n[0] <= 17 and all(b - a > (1 if a > 55 else 2) or b - a == 0 for a, b in zip(n, n[1:])): C.append(n)
        C = C or [[r % 12 + 48 + d for d in VOZ[q][0]]]; m = lambda n: (abs(np.mean(n) - 60) if an is None else sum(min(abs(a - b) for b in an) for a in n) + .8 * abs(n[-1] - an[-1])) + rng.random() * 1.5
        an = O[-1] if O and V[len(O)] == V[len(O) - 1] else min(C, key=m); O.append(an)
    return O
# ------------------------------------------------------------------ las manos: (semicorchea, largo, fuerza, qué) · A acorde, D mano derecha, g fantasma, t la de arriba, m las dos de en medio
MANO = {'hiphop': [[(0, 6, .82, 'A'), (7, 1, .4, 'g'), (10, 5, .66, 'D')], [(0, 3, .8, 'A'), (3, 1, .42, 'g'), (6, 4, .7, 'D'), (11, 1, .38, 'g'), (14, 2, .6, 't')], [(0, 9, .8, 'A'), (10, 1.5, .5, 't'), (12, 3.5, .62, 'm')], [(2, 5, .76, 'A'), (8, 1, .4, 'g'), (10, 5, .7, 'D')], [(0, 2, .82, 'A'), (4, 1.6, .5, 'm'), (7, 3, .72, 'D'), (12, 1.4, .5, 'm'), (15, 1, .44, 't')], [(0, 7, .8, 'A'), (8, 3, .56, 'm'), (11, 4, .66, 'D')]],
  'house': [[(0, 2, .74, 'A'), (3, 1.2, .8, 'A'), (6, 1, .42, 'g'), (10, 2.4, .78, 'A')], [(2, 1.6, .8, 'A'), (5, 1, .4, 'g'), (8, 1, .44, 'g'), (10, 1.6, .74, 'A'), (13, 1.4, .56, 'D')], [(3, 3, .82, 'A'), (9, 1, .42, 'g'), (11, 3, .74, 'A')], [(0, 1.2, .78, 'A'), (6, 2.4, .8, 'A'), (9, 1, .4, 'g'), (12, 1, .6, 'D'), (14, 1.4, .5, 'g')], [(2, 4, .8, 'A'), (7, 1, .4, 'g'), (11, 1, .7, 'D'), (14, 1.4, .56, 'D')]]}
GUIT = {'hiphop': [[(0, 5, .8, 0), (2, 3, .6, 1), (4, 4, .66, 2), (6, 6, .7, 3), (10, 3, .56, 2), (12, 3.6, .62, 1)], [(0, 3, .8, 'A'), (4, 1, .4, 'g'), (6, 3, .66, 'D'), (10, 2, .56, 3), (12, 3.6, .6, 2)], [(0, 8, .78, 'A'), (9, 1.6, .56, 3), (11, 1.6, .58, 2), (13, 2.8, .6, 3)], [(0, 6, .78, 0), (3, 4, .62, 'D'), (7, 1, .4, 'g'), (8, 3, .6, 1), (10, 5, .68, 'D')]], 'house': [[(0, 1.4, .76, 'A'), (3, 1.4, .72, 'D'), (6, 1, .4, 'g'), (8, 1.4, .6, 2), (10, 2.6, .74, 'D')], [(2, 1.4, .76, 'D'), (6, 1.4, .7, 'D'), (9, 1, .4, 'g'), (10, 1.4, .76, 'D'), (14, 1.4, .66, 'D')], [(0, 2, .74, 0), (2, 2, .6, 2), (3, 3, .66, 3), (8, 2, .62, 1), (10, 2, .6, 2), (11, 4, .68, 3)]]}
REMATE = {'hiphop': [[(0, 3, .8, 'A'), (6, 2, .66, 'D'), (10, 1.6, .6, 'm'), (12, 3.6, .76, 'A')], [(0, 6, .8, 'A'), (8, 1, .5, 't'), (9, 1, .54, 't'), (11, 4, .7, 'D')], [(0, 2, .8, 'A'), (3, 2, .6, 'D'), (6, 8, .74, 'A')]], 'house': [[(0, 1.2, .78, 'A'), (3, 1.2, .8, 'A'), (6, 1.2, .74, 'A'), (11, 3.4, .8, 'A')], [(2, 1.6, .8, 'A'), (7, 1, .7, 'D'), (10, 5, .8, 'A')]]}
BAJO = {'hiphop': [[(0, 5, .9, 0), (6.9, 1, .5, 0), (10, 4, .8, 0)], [(0, 3, .9, 0), (3, 1.4, .56, 0), (7, 2.6, .78, 7), (10, 4.4, .82, 0)], [(0, 7, .9, 0), (8, 2, .7, 0), (11, 1.4, .6, 10), (13.9, 1.6, .7, -1)], [(0, 2.4, .9, 0), (6, 1.4, .66, 0), (8, 3.4, .8, 0), (14, 1.6, .66, 12)]], 'house': [[(0, 2.4, .9, 0), (3, 1.2, .74, 0), (7, 1.2, .7, 0), (10, 2, .84, 10), (14, 1.4, .7, 7)], [(2, 1.6, .86, 0), (6, 1.6, .8, 0), (9, 1, .6, 0), (10, 1.6, .84, 0), (14, 1.6, .78, 3)], [(0, 1.4, .9, 0), (6, 1.4, .8, 0), (8, 1, .6, 12), (11, 3, .84, 0)]]}
class Mano:  # el que toca: se atrasa, vuelve, y no repite dos veces igual
    def __init__(self, rng, bpm, sw, atras):
        self.r, self.q, self.sw = rng, 15 / bpm, sw; n = np.cumsum(rng.normal(0, .0022, 70)); self.d = np.clip(n - np.linspace(n[0], n[-1], 70), -.009, .009); self.at = atras
    def t(self, st):
        e = int(st + 1e-6); f = (st - e) + (0 if e % 2 == 0 else 2 * self.sw - 1); return max(0, (e + f) * self.q + self.at + self.d[e % 70] + self.r.normal(0, .0025))
def pon(M, y, t):  # con la cola sumada al principio: el loop ya viene dando vueltas
    i = int(t * SR); n = len(M)
    while len(y): k = min(len(y), n - i % n); M[i % n:i % n + k] += y[:k]; y = y[k:]; i = 0
def comp(ins, V, est, mn, rng, n, cara, br=1.0):  # la mano que lleva los acordes
    M = np.zeros((n, 2)); P = GUIT[est] if ins[:2] == 'gu' else MANO[est]; ia, ib = rng.choice(len(P), 2, replace=False); L = []
    for c in range(4):
        pat = REMATE[est][rng.integers(len(REMATE[est]))] if c == 3 else P[[ia, ib, ia][c] if cara == 'a' else [ib, ia, ib][c]]
        for (st, l, v, q) in pat:
            if q == 'g' and rng.random() < .3: continue
            j = min(7, c * 2 + int((st + (1.01 if est == 'hiphop' and st > 6 and st < 8 else 0)) // 8)); ch = V[j]
            sub = [ch[min(q, len(ch) - 1)]] if isinstance(q, int) else {'A': ch, 'D': ch[1:], 'm': ch[1:3], 't': ch[-1:], 'g': ch[-3:]}[q]; t = mn.t(c * 16 + st); ab = rng.uniform(.004, .013) if l < 3 else rng.uniform(.009, .024); v = v * rng.uniform(.93, 1.05); L.append((c * 16 + st, l))
            for i, p in enumerate(sub):  # se abre de abajo arriba y manda la de arriba
                pon(M, nota(ins, p, min(1, v * (1.0 if i == len(sub) - 1 else .84 if i else .78) * br), l * mn.q * rng.uniform(.9, 1.0), .16 if q != 'g' else .05), t + i * ab)
    return M, L
def sopla(ins, V, n, mn, rng):  # un viento grave: una frase corta que contesta en los compases pares, con notas del acorde
    M = np.zeros((n, 2)); F = [[(6, 3), (9, 6)], [(4, 2), (6, 2), (8, 7)], [(8, 7)], [(3, 3), (6, 9)]]; f = F[rng.integers(len(F))]; an = None
    for c in (1, 3):
        for st, l in f:
            ch = [p + o for p in V[c * 2 + min(1, st // 8)] for o in (-12, 0) if 50 <= p + o <= 66]; p = min(ch, key=lambda q: abs(q - (an or 58)) + rng.random() * 3 + (2 if q == an else 0)); an = p; y = nota(ins, p, .7, min(2.0, l * mn.q), .18); a = min(len(y), int(.035 * SR)); y[:a] *= np.linspace(0, 1, a)[:, None]; pon(M, y, mn.t(c * 16 + st))
    return M
def sosten(V, n, bpm):  # chelos en la quinta y la tercera, largos
    M = np.zeros((n, 2)); h = 120 / bpm; i = 0
    while i < 8:
        k = i
        while k < 8 and V[k] == V[i]: k += 1
        for p in (V[i][0], V[i][1]): y = nota('chl', p, .5, h * (k - i) - .05, .5); a = min(len(y), int(.22 * SR)); y[:a] *= np.linspace(0, 1, a)[:, None]; pon(M, y, i * h)
        i = k
    return M
def bajo(ins, VU, key, est, mn, rng, n):
    M = np.zeros((n, 2)); P = BAJO[est]; ia, ib = rng.choice(len(P), 2, replace=False); g = lambda r: (r - 28) % 12 + 28
    for c in range(4):
        pat = [q for q in P[ia if c != 3 else ib]]; cam = VU[c * 2] != VU[c * 2 + 1]
        if cam: pat = [(s, min(l, 8 - s), v, d) for s, l, v, d in pat if s < 7.5] + [(8, 3.4, .84, 0), (13.9, 1.6, .6, 'v')]
        elif est == 'hiphop' and rng.random() < .5: pat = [q for q in pat if q[0] < 13] + [(14, 1.6, .62, 'v')]
        for i, (st, l, v, d) in enumerate(pat):
            j = min(7, c * 2 + int(st // 8)); r = key + int(VU[j][0]); q = VU[j][1]; si = key + int(VU[(j + 1) % 8][0])
            if d == 'v': p = g(si) + (1 if rng.random() < .5 else -1)  # se acerca a la siguiente por semitono
            else: d = {10: 11 if q[0] == 'M' else 10, 3: 4 if q[0] in 'M79' else 3, 7: 6 if q == 'h7' else 7}.get(d, d) if d != -1 else 0; p = g(r) + d; p = p - 12 if p > 45 else p
            nx = pat[i + 1][0] if i + 1 < len(pat) else 16; pon(M, nota(ins, p, v * rng.uniform(.93, 1.04), min(l, nx - st) * mn.q * .97, .05), mn.t(c * 16 + st))
    return M
# ------------------------------------------------------------------ la cinta
f2 = lambda x, fr, ty, o=2: sosfilt(butter(o, fr, ty, fs=SR, output='sos'), np.concatenate([x, x]), axis=0)[len(x):]  # dos vueltas: sin corte en la costura
def sala(x, ir, mz):
    import soundfile as sf
    h, r = sf.read(f'{RAIZ}/ir/{ir}.wav', dtype='float32', always_2d=True); h = h / np.sqrt((h ** 2).sum(0).mean()); w = np.stack([fftconvolve(np.concatenate([x[:, c]] * 2), h[:, c % h.shape[1]])[len(x):2 * len(x)] for c in (0, 1)], 1); return x + mz * f2(f2(w, 260, 'highpass'), 4200, 'lowpass')
def cinta(x, rng, baja, corte, calor, mugre):
    x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * .13; k = 2 ** (-baja / 12); n = int(round(len(x) / k)); per = n / SR  # se baja todo junto: tono y velocidad
    a = np.arange(n) / SR; w = .00042 * np.sin(2 * np.pi * a * round(.7 * per) / per + rng.random() * 6) + .00007 * np.sin(2 * np.pi * a * round(6.3 * per) / per)  # lloro y temblor, enteros en la vuelta
    t = (np.arange(n) * k + w * SR) % len(x); X = np.concatenate([x, x[:8]]); x = np.stack([map_coordinates(X[:, c], [t], order=3) for c in (0, 1)], 1)
    x = f2(x, corte, 'lowpass', 1); x = f2(x, corte * 1.7, 'lowpass', 2); g = 1 + 3 * calor; x = (np.tanh(x * g + .06) - np.tanh(.06)) / np.tanh(g) * .9 if calor else x
    if mugre:  # doce bits a 26 kHz, como la SP-1200, mezclado por debajo
        m = 26040 / SR; j = np.floor(np.arange(n) * m) / m; q = np.round(x[np.minimum(n - 1, j.astype(int))] * 2047) / 2047; x = x * (1 - mugre) + f2(q, 9500, 'lowpass', 4) * mugre
    r = rng.normal(0, 1, (n, 2)); r = f2(f2(r, 300, 'highpass', 1), 5200, 'lowpass', 1); x = x - x.mean(0); return x + r / r.std() * np.sqrt((x ** 2).mean()) * 10 ** (-56 / 20)
def tremolo(x, rng, hz, h): a = np.arange(len(x)) / SR; per = len(x) / SR; m = h * np.sin(2 * np.pi * a * round(hz * per) / per + rng.random() * 6); return x * np.stack([1 + m, 1 - m], 1)  # el vaivén del altavoz, de lado a lado
def nivel(x, d=-16.0): x = x * 10 ** (d / 20) / (np.sqrt((x ** 2).mean()) + 1e-9); p = np.abs(x).max(); return x * min(1, .94 / p)
def sesion(sem, est):
    rng = np.random.default_rng(sem * 7919 + (1 if est == 'house' else 0)); hh = est == 'hiphop'; baja = int(rng.integers(1, 4)) if hh else int(rng.integers(0, 3)); bpm = float(rng.choice([88, 90, 92, 94, 96]) if hh else rng.choice([122, 123, 124, 125])); key = int(rng.integers(12)); K = (key + baja) % 12; b0 = bpm * 2 ** (baja / 12)
    VU = VUELTAS[est][sem % len(VUELTAS[est])]; ins = AJ.get('ins') or LIMPIOS[int(rng.integers(len(LIMPIOS)))]; n = int(round(16 * 60 / b0 * SR)); sw = rng.uniform(.54, .6) if hh else rng.uniform(.54, .58)
    mn = Mano(rng, b0, sw, .012 if hh else .004); mb = Mano(rng, b0, sw, .006 if hh else .002); V = voces(VU, K, rng); A, La = comp(ins, V, est, mn, rng, n, 'a'); Bb, _ = comp(ins, V, est, mn, rng, n, 'b'); capa = AJ.get('capa') or ['nada', 'chelo', 'fba', 'chelo', 'chelo'][int(rng.integers(5))]
    e = lambda x: np.sqrt((x ** 2).mean()) + 1e-9
    if capa != 'nada': C = sosten(V, n, b0) if capa == 'chelo' else sopla(capa, V, n, mn, rng); Bb = Bb + C / e(C) * e(Bb) * 10 ** ((-9 if capa == 'chelo' else -10) / 20)
    ib = ['cb2', 'con', 'cb2'][int(rng.integers(3))] if hh else ['yb', 'cb2', 'yb'][int(rng.integers(3))]; W = bajo(ib, VU, K, est, mb, rng, n); corte = rng.uniform(5200, 7600) if hh else rng.uniform(6000, 9000); cal = rng.uniform(0, .12); mug = 0; vai = 0 if ins[:2] in ('gu', 'pi') else rng.uniform(.14, .26)
    ir, mz = 'cuarto', rng.uniform(.5, .85); O = {}
    for k, x in (('a', A), ('b', Bb)): O[k] = nivel(cinta(sala(tremolo(f2(x, 90, 'highpass'), rng, AJ.get('hz', rng.uniform(3.6, 5.2)), AJ.get('trem', vai)), ir, AJ.get('mz', mz)), rng, baja, AJ.get('corte', corte), AJ.get('cal', cal), AJ.get('mug', mug)))
    y = cinta(f2(W, 34, 'highpass'), rng, baja, 2600, .2, 0); y[:] = y.mean(1, keepdims=True); O['bajo'] = nivel(y, -15); return O, dict(sem=sem, est=est, bpm=bpm, key=key, ins=ins, bajo=ib, capa=capa, vuelta=' '.join(':'.join(q) for q in VU), baja=baja, sw=round(sw, 3), voces=V)
if __name__ == '__main__':
    import soundfile as sf
    d, est, a, z = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); os.makedirs(d, exist_ok=True)
    for sem in range(a, z + 1):
        O, J = sesion(sem, est); q = f'{d}/{est[:2]}{sem}'
        for k, x in O.items(): sf.write(f'{q}-{k}.wav', x.astype('f4'), SR, subtype='PCM_24')
        json.dump(J, open(q + '.json', 'w')); print(sem, est, J['ins'], J['bajo'], J['capa'], J['bpm'], J['key'], J['vuelta'], flush=True)
