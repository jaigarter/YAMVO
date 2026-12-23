#!/usr/bin/env python3
"""Saca notas sueltas y afinadas de dos grabaciones CC BY 4.0: VocalSet (20 cantantes) y ChoraleBricks (vientos).
Uso: notas.py <carpeta VocalSet/FULL> <carpeta corales> <salida>. Deja <salida>/<instrumento>/<nota midi>.wav para tools/forja.js"""
import sys, os, glob, csv, re, collections, numpy as np, soundfile as sf
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import resample_poly
SR = 44100
def rd(f):
    x, sr = sf.read(f, dtype='float32', always_2d=True); x = x.mean(1); return resample_poly(x, SR // np.gcd(SR, sr), sr // np.gcd(SR, sr)).astype(np.float32) if sr != SR else x
def f0(x, lo, hi, hop=441, W=2048):
    """Autocorrelación normalizada por ventanas: tono en midi y certeza"""
    n = (len(x) - W * 2) // hop
    if n < 5: return np.zeros(0), np.zeros(0)
    F = x[np.arange(n)[:, None] * hop + np.arange(W * 2)]; F = F - F.mean(1, keepdims=True); A = np.fft.irfft(np.abs(np.fft.rfft(F * np.hanning(W * 2), W * 4)) ** 2)[:, :W]; w = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(W * 2), W * 4)) ** 2)[:W]; A = A / (A[:, :1] + 1e-9) / (w / w[0]); a, b = int(SR / hi), int(SR / lo); B = A[:, a:b]; mx = B.max(1); k = np.array([a + np.argmax(r > m * .93) for r, m in zip(B, mx)])
    for i in range(len(k)): # sube hasta la cima
        while k[i] + 1 < W - 1 and A[i, k[i] + 1] > A[i, k[i]]: k[i] += 1
    i = np.arange(n); y0, y1, y2 = A[i, k - 1], A[i, k], A[i, np.minimum(k + 1, W - 1)]; d = .5 * (y0 - y2) / (y0 - 2 * y1 + y2 - 1e-12); return 69 + 12 * np.log2(SR / (k + np.clip(d, -1, 1)) / 440), np.minimum(1, mx)
def tuned(x, semis):
    """Lleva la nota a su sitio cambiando la velocidad (menos de medio semitono)"""
    r = 2 ** (-semis / 12); t = np.arange(int(len(x) / r) - 4) * r; i = t.astype(int); f = (t - i).astype(np.float32); return x[i] * (1 - f) + x[np.minimum(i + 1, len(x) - 1)] * f
def sung(f):
    m = re.match(r'([fm]\d+)_.*_([aeiou])\.wav', os.path.basename(f)); st = f.split('/')[-2]
    if not m: return []
    try: x = rd(f)
    except Exception: return []
    male = m[1][0] == 'm'; p, c = f0(x, 70 if male else 130, 620 if male else 1100); e = np.sqrt(np.convolve(x ** 2, np.ones(441) / 441, 'same'))[::441][:len(p)]; out = []; i = 0; th = e.max() * .12
    while i < len(p):
        if c[i] < .85 or e[i] < th: i += 1; continue
        j = i + 1; med = p[i]
        while j < len(p) and c[j] > .8 and e[j] > th * .7 and abs(p[j] - med) < .8: j += 1; med = np.median(p[i:j])
        if j - i > 32:
            k = round(float(med)); dev = float(np.median(p[i + 4:j - 3]) - k); wob = float(np.std(p[i + 6:j - 4])); out.append(dict(who=m[1], v=m[2], st=st, m=k, dev=dev, wob=wob, dur=(j - i) / 100, c=float(c[i:j].mean()), f=f, a=i * 441 + 1024, b=j * 441 + 1024))
        i = j
    return out
def write(d, m, x):
    os.makedirs(d, exist_ok=True); n = int(.004 * SR); x = x.copy(); x[..., :n, :] *= np.linspace(0, 1, n)[:, None]; r = int(.05 * SR); x[-r:] *= np.linspace(1, 0, r)[:, None]; sf.write(f'{d}/{m}.wav', (x / np.abs(x).max() * .8).astype(np.float32), SR, subtype='FLOAT')
def cut(o, secs):
    x = rd(o['f']); a = max(0, o['a'] - 700); b = min(len(x), o['b'] + 300, a + int((secs + .2) * SR)); return tuned(x[a:b], o['dev'])
if __name__ == '__main__':
    VS, CB, OUT = sys.argv[1:4]; ex = ProcessPoolExecutor(4); fs = [f for st in ('slow_forte', 'straight', 'vibrato', 'breathy', 'belt') for f in glob.glob(f'{VS}/*/scales/{st}/*.wav')] + glob.glob(f'{VS}/*/long_tones/straight/*.wav')
    N = [o for L in ex.map(sung, fs, chunksize=8) for o in L]; print(len(fs), 'tomas,', len(N), 'notas cantadas', collections.Counter(o['st'] for o in N))
    good = lambda o: o['c'] - abs(o['dev']) * .6 - max(0, o['wob'] - .25) + min(o['dur'], 1.6) * .25
    # Solistas: la persona con mejores notas y más recorrido en ese estilo y esa vocal
    for name, sex, st, vow, lo, hi in (('ella', 'f', ('vibrato', 'slow_forte'), 'a', 58, 82), ('susurra', 'f', ('breathy',), 'u', 58, 80), ('grita', 'f', ('belt',), 'e', 57, 77), ('el', 'm', ('vibrato', 'slow_forte'), 'o', 45, 68)):
        by = collections.defaultdict(dict)
        for o in N:
            if o['who'][0] == sex and o['st'] in st and o['v'] == vow and lo <= o['m'] <= hi and abs(o['dev']) < .45 and (o['m'] not in by[o['who']] or good(o) > good(by[o['who']][o['m']])): by[o['who']][o['m']] = o
        def value(d):
            z = [g for g in range(lo, hi + 1, 4) if any(abs(m - g) <= 2 for m in d)]; return len(z) + np.mean([good(o) for o in d.values()]) if d else 0
        w = max(by, key=lambda k: value(by[k])); d = by[w]; done = []
        for g in range(lo, hi + 1, 4):
            L = [o for o in d.values() if abs(o['m'] - g) <= 2 and o['m'] not in done]
            if L: o = max(L, key=good); done.append(o['m']); write(f'{OUT}/{name}', o['m'], cut(o, 2.4)[:, None])
        print(name, w, sorted(done))
    # Coros: varias personas en la misma nota y la misma vocal, repartidas de izquierda a derecha
    for name, vow, lo, hi in (('coroah', 'a', 48, 80), ('corouh', 'u', 48, 80)):
        ok = []
        for g in range(lo, hi + 1, 4):
            best = None
            for m in (g, g - 1, g + 1):
                who = {}
                for o in N:
                    if o['m'] == m and o['v'] == vow and o['st'] != 'belt' and abs(o['dev']) < .45 and o['dur'] > .5 and (o['who'] not in who or good(o) > good(who[o['who']])): who[o['who']] = o
                L = sorted(who.values(), key=good, reverse=True)[:7]
                if best is None or len(L) > len(best[1]): best = (m, L)
            m, L = best
            if len(L) < 3: continue
            n = int(2.6 * SR); y = np.zeros((n, 2), np.float32); rng = np.random.default_rng(m)
            for i, o in enumerate(L):
                x = cut(o, 2.6); x = x / (np.sqrt((x ** 2).mean()) + 1e-9); q = int(.12 * SR); r = np.linspace(0, 1, q)
                while len(x) < n + 2000: # la nota sigue: vuelve a su mitad con un fundido largo
                    h = x[len(x) // 3:]; x = np.concatenate([x[:-q], x[-q:] * np.cos(r * np.pi / 2) + h[:q] * np.sin(r * np.pi / 2), h[q:]])
                d = int(rng.uniform(0, .022) * SR); x = x[:n - d]; p = (i / (len(L) - 1) * 2 - 1) * .85; t = (p + 1) * np.pi / 4; y[d:d + len(x), 0] += x * np.cos(t); y[d:d + len(x), 1] += x * np.sin(t)
            write(f'{OUT}/{name}', m, y); ok.append((m, len(L)))
        print(name, ok)
    # Vientos: cada nota viene anotada con su principio, su final y cuánto se desvía
    for name, code, g0, g1 in (('fliscorno', 'fh', 55, 77), ('alto', 'as', 53, 77), ('baritono', 'bs', 36, 62), ('tuba', 'tba', 29, 50)):
        L = []
        for f in glob.glob(f'{CB}/*/*/tracks/*_{code}.wav'):
            a = f.replace('/tracks/', '/annotations/').replace('.wav', '_notes.csv')
            if os.path.exists(a):
                for r in csv.DictReader(open(a), delimiter=';'): L.append((float(r['dur_sec']) - abs(float(r['pitch_dev_cents'])) / 60, int(r['pitch']), f, float(r['start_sec']), float(r['end_sec']), float(r['pitch_dev_cents'])))
        done = []
        for g in range(g0, g1 + 1, 4):
            C = [n for n in L if abs(n[1] - g) <= 2 and n[1] not in done and n[4] - n[3] > .45]
            if C: s, m, f, a, b, dv = max(C); x = rd(f); done.append(m); write(f'{OUT}/{name}', m, tuned(x[int(max(0, a - .01) * SR):int((b + .03) * SR)], dv / 100)[:, None])
        print(name, len(L), sorted(done))
