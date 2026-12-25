#!/usr/bin/env python3
"""La cantante con sus coros: python3 tools/coros.py CARPETA   (CARPETA es la de cata.py, con mr/ y cat/)

El pack trae cada frase cantada tres veces: la voz principal y dos coros a otras alturas. Aquí se cuadran las tres al centésimo
(cada coro se adelanta o se atrasa entero, no se estira) y se guardan con el mismo principio, así que puestas a la vez suenan juntas.
De cada frase se queda la toma en la que mejor casan. Añade además improvisaciones sueltas del otro pack.
Deja en el índice Y.BANCO.T = { principal: [coro 1, coro 2] } y en V dónde cae el pulso y dónde empieza cada sílaba."""
import collections, glob, json, os, re, subprocess, sys
import numpy as np
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import SR, lee, db, rms, golpe, croma, onda, empaqueta
base = sys.argv[1]; H = 220
def env(y, lo=250, hi=4000):
    from scipy.signal import butter, sosfiltfilt
    z = sosfiltfilt(butter(2, (lo, hi), 'bandpass', fs=SR, output='sos'), y); n = len(z) // H; return np.sqrt((z[:n * H].reshape(n, H) ** 2).mean(1))
def casan(a, b):  # cuánto hay que mover b para que caiga con a, en bloques de 5 ms, y cómo de bien cae
    a, b = (np.log(q + q.max() * .05) for q in (a, b)); a = a - a.mean(); b = b - b.mean(); c = np.correlate(a, b, 'full'); k0 = len(b) - 1; v = c[max(0, k0 - 50):k0 + 51]; k = int(v.argmax()) + max(0, k0 - 50); return k - k0, float(c[k] / np.sqrt((a ** 2).sum() * (b ** 2).sum()))
def silabas(y):  # cuánto hay que retrasar la frase para que sus sílabas caigan en la rejilla, y dónde empieza cada una, en segundos
    e = env(y); e = np.convolve(np.r_[np.zeros(8), e], np.ones(3) / 3, 'same'); mx = e.max(); d = np.zeros_like(e); L = np.log(e + mx * .04); d[4:] = L[4:] - L[:-4]; o = []; i = 0
    while i < len(d):
        if d[i] > .32 and d[i] >= d[max(0, i - 8):i + 9].max() and e[i:i + 14].max() > mx * .2 and (not o or i - o[-1][0] > 18): o.append((i, d[i]))
        i += 1
    if not o: return [0, 0]
    t = np.array([max(0, (q - 9) * H / SR) for q, _ in o]); w = np.array([q for _, q in o]); b = t / .48; best = (9, 0)
    for off in np.arange(0, .5, .01):
        f = (b + off) % .5; k = np.minimum(np.minimum(f, abs(f - .3)), .5 - f); best = min(best, (float((w * k * k).sum() / w.sum()), off))
    return [round(best[1] * .48, 3)] + [round(float(v), 2) for v in t][:10]
def frase(a):
    n, T = a; best = None
    for i in ('mid', 'soft', 'hard'):
        d = T.get(i, {})
        if len(d) < 3: continue
        Y = {k: lee(f).mean(1) for k, f in d.items()}; l = env(Y['l']); m = {k: casan(l, env(Y[k])) for k in ('1', '2')}; v = min(q[1] for q in m.values()) - max(abs(q[0]) for q in m.values()) * .002 + (.08 if i == 'mid' else 0)
        if not best or v > best[0]: best = (v, i, Y, m)
    if not best or best[0] < .5: return n, None
    v, i, Y, m = best; l = Y['l']; g = np.abs(l).max(); on = np.nonzero(np.abs(l) > g * .02)[0]; a0 = max(0, on[0] - 60); w = 441; q = np.array([np.abs(l[j:j + w]).max() for j in range(0, len(l), w)]); fin = min(len(l), (np.nonzero(q > g * 10 ** (-46 / 20))[0][-1] + 3) * w); o = []
    for k in ('l', '1', '2'):
        s = 0 if k == 'l' else m[k][0] * H; y = Y[k]; z = np.zeros(fin - a0, 'float32'); x0 = a0 - s; src = np.arange(len(z)) + x0; ok = (src >= 0) & (src < len(y)); z[ok] = y[src[ok]]; f = min(len(z) // 4, 1100); z[-f:] *= np.linspace(1, 0, f) ** 2; z[:44] *= np.linspace(0, 1, 44); z *= min(3, .8 / (np.abs(z).max() + 1e-6)); o.append(z[:, None].astype('float32'))
    return n, dict(i=i, y=o, v=round(v, 2), V=silabas(o[0][:, 0]))
if __name__ == '__main__':
    L = json.load(open(f'{base}/cat/female-vocal.json')); G = collections.defaultdict(lambda: collections.defaultdict(dict))
    for x in L:
        m = re.match(r'(.*?)\s*(soft|mid|hard)\s*(?:h([12]))?$', os.path.basename(x['f'])[:-4])
        if m and not re.search(r'^(op |bv|ahh|yi|ooh$|oh oh|hey yer|take in on)', m[1]): G[m[1]][m[2]][m[3] or 'l'] = f"{base}/{x['f']}"
    with Pool(4) as p: R = [r for r in p.imap(frase, list(G.items()), 4)]
    mal = [n for n, r in R if not r]; R = [(n, r) for n, r in R if r]; print(len(R), 'frases;', 'fuera:', mal)
    if '--prueba' in sys.argv:  # contra las sílabas ya apuntadas de la primera tanda
        J = json.load(open('tools/voces.json')); s = open('bank/banco.js', encoding='utf8').read(); B = json.loads(s[s.index('Y.BANCO = ') + 10:s.rindex(';')]); N = {x[1]: x[0] for x in B['L'] if x[0].startswith('fv')}; e = [(r['V'][0] - J[N[f"{n} {r['i']}"]][0], len(r['V']) - len(J[N[f"{n} {r['i']}"]]), n) for n, r in R if N.get(f"{n} {r['i']}") in J]; e.sort(); print(len(e), 'pulso, diferencia dentro de una corchea:', sorted(round(abs((q[0] + .12) % .24 - .12), 3) for q in e), 'sílabas', collections.Counter(q[1] for q in e)); print('segundos', sum(len(r['y'][0]) for _, r in R) / SR); sys.exit()
    s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); ya = {'ct', 'vi'}
    for x in glob.glob('bank/ct-*.mp3') + glob.glob('bank/vi-*.mp3'): os.remove(x)
    B['packs'] = [p for p in B['packs'] if p[0] not in ya]; B['L'] = [x for x in B['L'] if x[0].split('.')[0] not in ya]; B['V'] = {k: v for k, v in B['V'].items() if k.split('.')[0] not in ya}; B['T'] = {}
    j = next(i for i, p in enumerate(B['packs']) if p[0] == 'fv'); B['packs'][j:j] = [['ct', 'Cantante con coros', 'Voces'], ['vi', 'Improvisaciones, segunda parte', 'Voces']]
    P = []; Q = []; C2 = []
    for k, (n, r) in enumerate(R, 1):
        cr = croma(np.repeat(sum(r['y']) / 3, 2, 1))
        for z, (y, su) in enumerate(zip(r['y'], ('', ', coro 1', ', coro 2'))): (Q if z else P).append(dict(id=f"ct.{'coro' if z else 'voz'}{k}{'ab'[z - 1] if z else ''}", n=n + su, y=y, cr=cr, V=r['V'], z=z, k=k))
    A = [x for x in sorted(json.load(open(f'{base}/cat/vocal-adlib.json')), key=lambda x: x['f']) if '/FX/' not in x['f'] and .35 < x['d'] < 5]; o = {x[1] for x in B['L'] if x[0].startswith('va.')}
    from banco import nombre, pc
    A = [x for x in A if nombre(x['f']) not in o]; A = A[::max(1, len(A) // 120)][:130] if len(A) > 130 else A
    for k, x in enumerate(A, 1):
        y = golpe(lee(x['f'] if x['f'].startswith('/') else f"{base}/{x['f']}"), 5); m = re.match(r'([A-G]#?)(\d{2,3})BPM', os.path.basename(x['f']))
        if y is None: continue
        y = y.mean(1, keepdims=True).astype('float32'); y *= min(2, .85 / np.abs(y).max()); C2.append(dict(id=f'vi.voz{k}', n=nombre(x['f']), y=y, cr=croma(np.repeat(y, 2, 1)), V=silabas(y[:, 0]), z=0, root=pc(m[1]) if m else -1))
    for pre, L, q in (('ct-', P, '1'), ('ct-c', Q, '3'), ('vi-', C2, '2')):
        run = subprocess.run; subprocess.run = lambda c, **k: run([q if c[i - 1] == '-q:a' else v for i, v in enumerate(c)], **k); F = empaqueta(L, 'bank', pre, 2e6); subprocess.run = run
        for c in L:
            on = c['y'][np.abs(c['y']).max(1) > .02]; B['L'].append([c['id'], c['n'], 'voz', 0, 0, c.get('root', -1), c['cr'], round(db(rms(on)), 1), F[c['f']], round(c['at'], 5), round(c['d'], 5), '', onda(c['y']), '']); B['V'][c['id']] = c['V']
    for k in range(1, len(R) + 1): B['T'][f'ct.voz{k}'] = [f'ct.coro{k}a', f'ct.coro{k}b']
    open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\n'); print(len(P), len(Q), len(C2), 'voces', round(sum(os.path.getsize(f) for f in glob.glob('bank/ct-*') + glob.glob('bank/vi-*')) / 1048576, 1), 'MiB')
