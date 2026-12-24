#!/usr/bin/env python3
"""Fabrica bank/estudio.js y bank/e-1.mp3: sonidos hechos desde cero, a base de senos, ruido y filtros. Nada grabado, nada sacado de un disco.
Lo que se aprendió desmontando canciones es CÓMO se hacen (cuatro palmadas en 20 ms, un bombo que cae de golpe, un bajo que resbala antes de llegar), y aquí se toca con otras cifras.
Se calcula al doble de velocidad (88,2 kHz) para que la saturación no ensucie los agudos. Uso: estudio.py"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve

SR, FS = 44100, 88200
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bank')
db = lambda x: 10 ** (np.asarray(x) / 20)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda s: np.arange(int(s * FS)) / FS
cae = lambda t, tau, desde=0: np.where(t < desde, 1, np.exp(-np.maximum(t - desde, 0) / tau))
def f(x, tipo, fc, n=2): return sosfilt(butter(n, fc, tipo, fs=FS, output='sos'), x, axis=0)
def seno(fr, fase=0): return np.sin(2 * np.pi * np.cumsum(fr) / FS + fase)
def ruido(s, n, igual=.85):  # estéreo: casi igual a los dos lados, para que en mono no se caiga
    r = np.random.default_rng(s); c, a, b = r.standard_normal((3, n)); q = (1 - igual ** 2) ** .5
    return np.stack([igual * c + q * a, igual * c + q * b], 1)
st = lambda x: x if x.ndim > 1 else np.repeat(x[:, None], 2, 1)
def filtro(x, fc, q):  # resonante, con el corte moviéndose muestra a muestra
    g = np.tan(np.pi * np.minimum(fc, 18000) / FS); k = 1 / q; a = b = 0.; y = np.empty(len(x))
    for i in range(len(x)):
        G = g[i]; v3 = x[i] - b; v1 = (a + G * v3) / (1 + G * (G + k)); v2 = b + G * v1; a = 2 * v1 - a; b = 2 * v2 - b; y[i] = v2
    return y
def sala(rt, s, n=.5):  # sala corta: cada zona se apaga a su ritmo
    t = T(n); z = ruido(s, len(t), .15); o = 0
    for a, b, r in ((300, 900, rt), (900, 3000, rt * .75), (3000, 9000, rt * .45)): o = o + f(z, 'bp', [a, b], 1) * np.exp(-6.9 * t / r)[:, None]
    return o / np.sqrt((o ** 2).sum(0))
def con_sala(x, rt, g, s): x = st(x); w = np.stack([fftconvolve(x[:, c], sala(rt, s)[:, c])[:len(x)] for c in (0, 1)], 1); return x + g * w * np.sqrt((x ** 2).mean() / ((w ** 2).mean() + 1e-12))

# ---------- Instrumentos: (nota, segundos) → estéreo ----------
def zumbido(m, s=2.2, grave=0):
    """Un tono quieto al que otro le tiembla la fase: la cabeza metálica del techno. Encima, un filtro que se abre con cada golpe"""
    t = T(s); f0 = hz(m); o = np.zeros((len(t), 2)); fc = f0 * max(1, round((230 if grave else 620) / f0)); I = (1.5 if grave else 2.4) * (.45 + .55 * np.exp(-t / .16))
    for c, d in ((0, -.0016), (1, .0016)):
        y = np.sin(2 * np.pi * fc * (1 + d * .5) * t + I * np.sin(2 * np.pi * f0 * (1 + d) * t) + .5 * I * np.sin(2 * np.pi * 2 * f0 * t + c))
        o[:, c] = filtro(np.tanh(1.6 * y), (420 if grave else 700) + (1500 if grave else 4200) * np.exp(-t / .085) + 900 * np.exp(-t / .5), 2.2)
    if grave: o = f(o, 'hp', 110) * .8 + st(np.tanh(1.5 * np.sin(2 * np.pi * f0 * t)) * .9)
    o *= (np.exp(-t / 1.1) * np.minimum(1, t / .0025))[:, None]; return o
def resbala(m, s=2.4):
    """Bajo eléctrico: llega a la nota desde un poco más abajo, el dedo se oye y los armónicos se van antes que el cuerpo"""
    t = T(s); fr = hz(m) * 2 ** (-.75 * np.exp(-t / .022) / 12); y = 0
    for h, a in enumerate((0, -6, -14, -23, -33, -41), 1): y = y + db(a) * np.sin(2 * np.pi * h * np.cumsum(fr) / FS + h * .6) * (np.exp(-t / (2.4 / h ** .65)) + .7 * (h > 1) * np.exp(-t / .055))
    dedo = f(np.random.default_rng(int(m)).standard_normal(len(t)), 'bp', [260, 1900], 1) * np.exp(-t / .006); y = np.tanh(1.25 * (y + .12 * dedo)) * np.minimum(1, t / .004); return st(y)
def tecla(m, s=2.6, viejo=0):
    """Piano eléctrico: cuerpo casi puro, campanita al atacar y dos copias que se separan despacio a cada lado"""
    t = T(s); f0 = hz(m); r = np.random.default_rng(int(m) + 7); o = np.zeros((len(t), 2)); A = (0, -9, -15, -19, -27, -31, -38, -42)
    for h, a in enumerate(A, 1):
        fr = f0 * h * (1 + .00005 * h * h)
        if fr > 15000: break
        e = db(a) * ((.5 * np.exp(-t / .12) if h > 1 else 0) + np.exp(-t / ((2.1 if h == 1 else 1.3 / h ** .5) * (60 / m) ** 1.1))); fase = r.uniform(0, 6.28) * (h > 1)
        for c in (0, 1): o[:, c] += e * seno(fr * (1 + (.0009 if c else -.0009) * np.sin(2 * np.pi * .55 * t + m * .7) + (.0004 if c else -.0004)), fase + c * .35 * (h > 1))
    o += st(np.sin(2 * np.pi * f0 * 7.03 * t) * np.exp(-t / .028) * .05 + f(r.standard_normal(len(t)), 'bp', [350, 2600], 1) * np.exp(-t / .005) * .06)
    o = np.tanh(1.1 * o) * np.minimum(1, t / .002)[:, None]
    if viejo: o = f(o, 'lp', 5200, 3); n = FS // 29400; o = np.repeat(o[::n], n, 0)[:len(t)]; o = f(np.round(o * 1100) / 1100, 'lp', 7800, 4)  # pasado por un sampler de los de antes
    return o
def silbo(m, s=2.2):
    """Una flauta casi sin armónicos, con aire: para esconder una melodía detrás de los acordes"""
    t = T(s); fr = hz(m) * (1 - .011 * np.exp(-t / .028)) * (1 + .003 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .3)); y = seno(fr) + .09 * seno(2 * fr) + .03 * seno(3 * fr) + .10 * seno(fr / 2)
    a = f(ruido(int(m), len(t), .4), 'bp', [hz(m) * .9, min(20000, hz(m) * 1.12)], 1); a *= .10 / (a.std() + 1e-9); return (st(y) + a) * (np.minimum(1, t / .035) * np.exp(-t / 3.5))[:, None]
def lejos(m, s=3.2):
    """Cuerda sintética vista desde la calle de enfrente"""
    t = T(s); o = np.zeros((len(t), 2))
    for q, d in enumerate((-.0036, -.0013, .0012, .0035)):
        fr = hz(m) * (1 + d) * (1 + .0016 * np.sin(2 * np.pi * (4.7 + q * .23) * t + q)); y = sum(seno(h * fr, h * q) / h ** 1.45 for h in range(1, 9) if h * hz(m) < 16000); w = (1, .4) if q % 2 else (.4, 1); o += y[:, None] * w
    return f(o, 'lp', 5200, 1) * np.minimum(1, t / .11)[:, None]

# ---------- Golpes ----------
def bombo(fin, t1, a1, t2, a2, sost, cola, drv, clic, s, dur=.6):
    t = T(dur); fr = fin + a1 * np.exp(-t / t1) + a2 * np.exp(-t / t2) + 230 * np.exp(-t / .0032); d = .5 + drv * np.exp(-t / .045); y = np.tanh(d * seno(fr) * cae(t, cola, sost)) / np.tanh(d); z = np.random.default_rng(s).standard_normal(len(t))
    k, b = f(z, 'bp', [1500, 9000], 1) * np.exp(-t / .0024), f(z, 'bp', [220, 900], 1) * np.exp(-t / .013); return st(y + clic * k / np.abs(k).max() + clic * .8 * b / np.abs(b).max())
def palma(s, anchas=(0, .0072, .0138, .021), rt=.5):
    t = T(.7); o = 0
    for i, (d, g, tau, p) in enumerate(zip(anchas, (.45, 1, .75, .95), (.0023, .0026, .0027, .018), (-.3, .35, -.15, .05))):
        q = ruido(s * 9 + i, len(t), .82); y = f(q, 'bp', [850, 1550], 1) * 1.45 + f(q, 'bp', [1550, 3700], 1) * .8 + f(q, 'bp', [3700, 13000], 1) * .45; o = o + y * (np.where(t >= d, np.exp(-np.maximum(t - d, 0) / tau), 0) * g)[:, None] * [1 - p * .5, 1 + p * .5]
    return con_sala(f(o, 'hp', 340), rt, .4, s + 5)
def caja(s, f1=182, f2=351, piel=.05, bordon=.05, aire=.13, rt=.35, cuerpo=.85):
    t = T(.55); q = ruido(s, len(t), .86); w = lambda a, d: seno(a * (1 + .28 * np.exp(-t / .011))) * np.exp(-t / d); o = st(cuerpo * w(f1, piel) + .24 * w(f2, piel * 1.6))
    o = o + .46 * f(q, 'bp', [1000, 3800], 1) * np.exp(-t / bordon)[:, None] + .24 * f(q, 'bp', [3800, 12000], 1) * (np.exp(-t / .03) + .22 * np.exp(-t / aire))[:, None] + .09 * f(q, 'hp', 9500, 1) * np.exp(-t / .05)[:, None]; return con_sala(np.tanh(1.35 * o), rt, .22, s + 9)
def metal(s, tau, base=640, dur=.4, aire=.5, lo=5200, hi=19000):
    t = T(dur); q = ruido(s, len(t), .8); m = st(sum(np.sign(np.sin(2 * np.pi * base * r * t + r)) for r in (2, 3.0278, 4.1557, 5.4397, 6.79, 8.21))) * .2
    o = f(f(q + m, 'hp', lo * .8, 2), 'bp', [lo, hi], 1) + aire * f(q, 'hp', 9500, 1); return o * ((1 - np.exp(-t / .0009)) * np.exp(-t / tau))[:, None]
def soplo(s, sube, tau, lo, hi): t = T(.12); return f(ruido(s, len(t), .7), 'bp', [lo, hi], 1) * (np.minimum(1, t / sube) * cae(t, tau, sube))[:, None]
def cencerro(a, b, tau, s): t = T(.7); return con_sala(st(f(np.sign(seno(a + 0 * t)) + np.sign(seno(b + 0 * t)), 'bp', [a * .9, 4800], 1) * (.6 * np.exp(-t / .012) + .4 * np.exp(-t / tau))), .3, .12, s)
def ocho(fin, a1, tau, clic, drv, s, dur=1.1): t = T(dur); fr = fin + a1 * np.exp(-t / .012); z = np.random.default_rng(s).standard_normal(len(t)); k = f(z, 'bp', [1800, 9000], 1) * np.exp(-t / .002); return st(np.tanh(drv * seno(fr) * np.minimum(1, t / .001) * np.exp(-np.maximum(0, t - .04) / tau)) / np.tanh(drv) + clic * k / np.abs(k).max())
def trueno(s): b = bombo(47, .034, 120, .009, 160, .12, .075, 5.5, .3, s, .7); t = T(.7); r = f(ruido(s, len(t)), 'bp', [38, 120], 2) * (np.minimum(1, t / .09) * np.exp(-t / .16))[:, None]; return np.tanh(1.25 * f(b, 'lp', 9500, 1) + .55 * r / np.abs(r).max())
def madera(f0, tau, s, chas=.25, caida=.1): t = T(.6); z = f(ruido(s, len(t)), 'bp', [900, 6000], 1) * np.exp(-t / .004)[:, None]; return con_sala(st(seno(f0 * (1 + caida * np.exp(-t / .02))) * np.exp(-t / tau) + .3 * seno(f0 * 1.51) * np.exp(-t / tau * 1.8)) + chas * z, .4, .15, s)
def plato(s, tau, dur, base): o = metal(s, tau, base, dur, .6, 3000, 18000); t = T(dur); return o + .5 * metal(s + 1, tau * .3, base * 1.13, dur, .8, 6000) * (t < 9)[:, None]

CAJAS = [
    ['cine', 'Sala de cine', 'pegada seca, palmas de cuatro manos y mucho aire', {
        'K': lambda: bombo(49, .028, 82, .015, 118, .13, .085, 1.2, .16, 2), 'c': lambda: palma(3), 's': lambda: caja(4, 196, 388, .045, .06, .12, .4), 'h': lambda: metal(5, .019), 'o': lambda: metal(6, .11, dur=.6, aire=.6), 'k': lambda: soplo(7, .012, .018, 5000, 14000),
        'r': lambda: madera(1720, .012, 8, .3, .02), 'p': lambda: madera(142, .11, 9), 'q': lambda: madera(287, .075, 10), 'R': lambda: plato(11, .42, 1.3, 520), 'C': lambda: plato(13, .7, 2.2, 610)}],
    ['carton', 'Cartón y vinilo', 'bombo corto, caja con piel: hip hop del noventa y pico', {
        'K': lambda: bombo(45, .038, 71, .006, 66, .07, .052, 1.5, .22, 21, .4), 'c': lambda: f(palma(22, (0, .009, .017, .027), .35), 'lp', 9000, 1), 's': lambda: caja(23, 174, 349, .046, .046, .12, .3, .95), 'h': lambda: metal(24, .029, 760, aire=.35, lo=4800, hi=15000), 'o': lambda: metal(25, .13, 760, .6, .3, 4500, 14000),
        'k': lambda: soplo(26, .016, .02, 3800, 11000), 'r': lambda: caja(27, 420, 910, .016, .008, .02, .3), 'p': lambda: madera(118, .13, 28, .3), 'q': lambda: madera(236, .09, 29, .3), 'R': lambda: f(plato(30, .4, 1.3, 470), 'lp', 12000, 1), 'C': lambda: f(plato(31, .6, 2.2, 540), 'lp', 12500, 1)}],
    ['titanio', '909 de titanio', 'la de siempre, hecha para que mande: pecho, clic y charles que cortan', {
        'K': lambda: bombo(51, .03, 98, .008, 150, .11, .078, 2.4, .3, 41), 'c': lambda: palma(42), 's': lambda: caja(43, 186, 336, .042, .075, .15, .3), 'h': lambda: metal(44, .021, 660, .3, .55, 6000), 'o': lambda: metal(45, .14, 660, .6, .6, 5600), 'k': lambda: soplo(46, .006, .02, 6500, 16000),
        'r': lambda: madera(1840, .009, 47, .4, .02), 'p': lambda: madera(168, .13, 48, .15, .35), 'q': lambda: madera(112, .17, 49, .15, .35), 'R': lambda: plato(50, .5, 1.4, 580), 'C': lambda: plato(51, .8, 2.2, 640)}],
    ['ochentera', '808 de lujo', 'bombo largo y limpio, cencerro y palmas anchas', {
        'K': lambda: ocho(50, 130, .24, .2, 1.5, 61), 'c': lambda: palma(62, (0, .01, .02, .03), .6), 's': lambda: caja(63, 178, 332, .07, .05, .1, .3, 1), 'h': lambda: metal(64, .016, 540, .25, .4, 6500), 'o': lambda: metal(65, .17, 540, .7, .45, 6000), 'k': lambda: soplo(66, .004, .014, 7000, 16000),
        'r': lambda: madera(2450, .008, 67, .2, .01), 'p': lambda: cencerro(562, 845, .09, 68), 'q': lambda: madera(196, .12, 69, .05, .25), 'R': lambda: plato(70, .45, 1.3, 540), 'C': lambda: plato(71, .9, 2.4, 560)}],
    ['pasos2000', 'Dos pasos, 2000', 'bombo corto, aro seco y charles finos: garaje de radio pirata', {
        'K': lambda: bombo(55, .022, 105, .006, 170, .07, .05, 1.9, .34, 81, .4), 'c': lambda: palma(82, (0, .006, .011), .25), 's': lambda: caja(83, 232, 452, .03, .04, .07, .2, .7), 'h': lambda: metal(84, .011, 780, .2, .7, 7500), 'o': lambda: metal(85, .075, 780, .4, .7, 7000), 'k': lambda: soplo(86, .009, .013, 7000, 17000),
        'r': lambda: madera(1510, .014, 87, .45, .04), 'p': lambda: madera(318, .05, 88, .3), 'q': lambda: madera(214, .07, 89, .3), 'R': lambda: plato(90, .3, 1.1, 720), 'C': lambda: plato(91, .6, 2, 700)}],
    ['trueno', 'Trueno de nave', 'bombo reventado con su propio retumbo: techno duro', {
        'K': lambda: trueno(101), 'c': lambda: np.tanh(2.2 * palma(102)), 's': lambda: np.tanh(2 * caja(103, 164, 330, .05, .08, .16, .45)), 'h': lambda: np.tanh(2 * metal(104, .018, 600, .3, .7, 5200)), 'o': lambda: np.tanh(2 * metal(105, .12, 600, .5, .7, 4800)), 'k': lambda: soplo(106, .01, .024, 4500, 15000),
        'r': lambda: np.tanh(3 * madera(980, .014, 107, .5)), 'p': lambda: np.tanh(2.5 * madera(132, .12, 108, .3)), 'q': lambda: np.tanh(2.5 * madera(88, .15, 109, .3)), 'R': lambda: np.tanh(1.8 * plato(110, .5, 1.4, 500)), 'C': lambda: plato(111, .9, 2.4, 480)}],
]
BAJO, MEDIO = (28, 32, 36, 40, 44, 48, 52), (36, 42, 48, 54, 60, 66, 72, 78, 84)
INST = [
    ['zumbido', 'Zumbido de nave', 'metálico, se abre con cada golpe: la cabeza del techno', 'Sintes', .07, MEDIO, zumbido, {}],
    ['zumbidob', 'Zumbido hondo', 'el mismo motor, abajo', 'Bajos', .05, BAJO, zumbido, {'grave': 1}],
    ['resbala', 'Bajo que resbala', 'eléctrico, llega a la nota desde abajo', 'Bajos', .05, BAJO, resbala, {}],
    ['tecla90', 'Teclas de club', 'piano eléctrico limpio, ancho', 'Teclas', .12, MEDIO, tecla, {}],
    ['tecla12', 'Teclas de sampler', 'el mismo piano eléctrico, a doce bits', 'Teclas', .1, MEDIO, tecla, {'viejo': 1}],
    ['silbo', 'Silbo escondido', 'flauta casi pura, para el fondo', 'Melodías', .12, (60, 66, 72, 78, 84, 90), silbo, {}],
    ['lejos', 'Cuerda de enfrente', 'sintética y lejana', 'Cuerdas y pads', .3, (48, 54, 60, 66, 72, 78, 84), lejos, {}],
]
EXTRA = {'resbala': 4}  # dB: casi todo su peso está muy abajo, y el oído lo nota menos (medido con test/library.js)
NIVEL = {'K': .95, 'c': .8, 's': .88, 'h': .6, 'o': .55, 'k': .45, 'r': .7, 'p': .66, 'q': .72, 'R': .5, 'C': .6}
FUERZA = {'K': .23, 'c': .1, 's': .12, 'h': .042, 'o': .07, 'k': .035, 'r': .06, 'p': .085, 'q': .1, 'R': .06, 'C': .08}  # las mismas de tools/cajas.js

def acaba(o, pico=None):
    y = resample_poly(st(o), 1, 2, axis=0); n = len(y); c = min(n // 4, 3000); y[-c:] *= (np.linspace(1, 0, c) ** 1.5)[:, None]
    y = np.concatenate([np.zeros((60, 2)), y]); return y if pico is None else y * pico / np.abs(y).max()
def mp3(y, q): return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-q:a', str(q), '-compression_level', '1', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=y.astype('<f4').tobytes(), capture_output=True, check=True).stdout
def zona(a): fn, m, kw = a; return acaba(fn(m, **kw), .89)

if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    B, inst, kit = b'', [], []
    with ProcessPoolExecutor(4) as ex:
        for i, n, d, fam, rel, Z, fn, kw in INST:
            Y = list(ex.map(zona, [(fn, m, kw) for m in Z])); rms = [np.sqrt((y[:int(.6 * SR)] ** 2).mean()) for y in Y]; meta = np.median(rms); o0, ix = len(B), []
            for m, y, e in zip(Z, Y, rms):
                y = y * min(1, meta / e); b = mp3(y, 2); ix.append([m, len(B) - o0, len(b)]); B += b  # todas las teclas, igual de fuertes
            inst.append([i, n, d, fam, {'rel': rel, 'min': .06, 'g': round(float(db(-14 + EXTRA.get(i, 0)) / meta), 3), 'f': 'e-1', 'o': o0, 'n': len(B) - o0}, ix])
    for i, n, d, G in CAJAS:
        o0, R = len(B), {}
        for r, fn in G.items():
            y = acaba(fn(), 1); y *= min(NIVEL[r], FUERZA[r] / np.sqrt((y[:SR // 4] ** 2).mean()) * 1.25); b = mp3(y, 1 if r in 'KRC' else 2); R[r] = [len(B) - o0, len(b)]; B += b
        kit.append([i, n, d, R, {'f': 'e-1', 'o': o0, 'n': len(B) - o0}])
    open(f'{OUT}/e-1.mp3', 'wb').write(B); J = lambda L: ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in L)
    open(f'{OUT}/estudio.js', 'w').write('/* Generado por tools/estudio.py: hecho desde cero, sin grabaciones */\n(() => {\nY.BANK.inst.push(\n' + J(inst) + ');\nY.BANK.kit.push(\n' + J(kit) + ');\n})();\n')
    print(len(inst), 'instrumentos,', len(kit), 'baterías,', round(len(B) / 1024), 'KB')
