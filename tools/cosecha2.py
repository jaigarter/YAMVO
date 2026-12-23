#!/usr/bin/env python3
"""Segunda cosecha: baterías de hip hop y house (WaivOps, CC BY 4.0) y percusión brasileña tocada a mano (BRID, CC BY 4.0).
Uso: cosecha2.py <carpeta de descargas> <salida> [cosecha.json anterior]"""
import sys, os, re, json, glob, collections, random, concurrent.futures as F
D, OUT, *OLD = sys.argv[1:]; sys.argv = ['x', D, OUT]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cosecha import *
random.seed(94)
# paquete: (carpeta, nombre, descripción, categoría, cuántas, tempo mínimo, tempo máximo, cuántos se escuchan)
P = {'lofi': ('lofid', 'Bombo y caja', 'batería de hip hop con polvo', 'Hip hop', 44, 78, 100, 320), 'bbap': ('lfbb*', 'Boom bap', 'batería gorda y perezosa', 'Hip hop', 26, 64, 90, 260),
     'hse': ('hse', 'Caja de house', 'cuatro por cuatro, producida', 'House entero', 36, 100, 140, 380), 'tr9': ('tr9', '909 de noche', 'caja de ritmos 909', 'Bucles de 909', 30, 100, 150, 300), 'wrld': ('wrld', 'Mundo', 'percusión de medio mundo', 'Percusión del mundo', 36, 70, 150, 320), 'rok': ('rok', 'Batería de banda', 'batería acústica, en sala', 'Batería de banda', 26, 80, 140, 260)}
BR = {'PD': 'Pandeiro', 'SU': 'Surdo', 'TT': 'Tantã', 'CU': 'Cuica', 'SK': 'Shaker', 'RR': 'Reco-reco', 'CX': 'Caixa', 'RP': 'Repique', 'AG': 'Agogô', 'TB': 'Tamborim'}
TEMPO = {'SA': 80, 'PA': 100, 'CA': 65, 'SE': 130, 'MA': 120, 'VSA': 75, 'VPA': 75}
def loop(a):
    pk, f = a; bpm = int(re.match(r'\d+', os.path.basename(f))[0]); x = rd(f); bar = 240 / bpm; out = []
    for b in range(0, int(len(x) / SR / bar + .05) - 1, 2):
        y = loopcut(x, b * bar, 2 * bar); q = quality(y, bpm); lo = sosfilt(butter(4, 120, 'lp', fs=SR, output='sos'), y.mean(1)); q['low'] = float((lo ** 2).mean() / ((y.mean(1) ** 2).mean() + 1e-12))
        if q['rms'] > .02 and q['n'] >= 5 and q['roll'] > 2200 and q['clip'] < .002: out.append((q['lock'] + min(q['n'], 24) / 60 - abs(q['ph']) * 6, dict(pack=pk, bpm=bpm, q=q), y))
    return sorted(out, key=lambda o: -o[0])[:1]
def mano(f):
    m = re.search(r'S\d-([A-Z]{2})\d-\d+-([A-Z]+)', f)
    if not m or m[1] not in BR or m[2] not in TEMPO: return []
    x = rd(f); T = TEMPO[m[2]]; best = None
    for b in np.arange(T * .97, T * 1.03, T * .0025): # el tempo exacto es el que más clava los golpes en la rejilla
        q = quality(x[int(4 * SR):int((4 + 960 / b) * SR)], b); best = max(best or (0,), (q['lock'], b, q['ph']))
    lock, b, ph = best; bar = 240 / b
    if lock < .3: return []
    q0 = 4 + ph; L = []
    for k in range(3): y = loopcut(x, q0 + k * bar * 2, bar * 2); q = quality(y, b); q['low'] = 0; L.append((q['lock'] - q['hole'], dict(pack='brid', ins=BR[m[1]], est=m[2], bpm=round(float(b), 2), q=q), y))
    return [max(L, key=lambda o: o[0])]
if __name__ == '__main__':
    ex = F.ProcessPoolExecutor(4); jobs = []
    for pk, (d, *_, lo, hi, n) in P.items():
        fs = [f for f in glob.glob(f'{D}/{d}/**/*.wav', recursive=True) if not os.path.basename(f).startswith('._') and re.match(r'\d+bpm', os.path.basename(f)) and lo <= int(re.match(r'\d+', os.path.basename(f))[0]) <= hi]; jobs += [(pk, f) for f in random.sample(fs, min(n, len(fs)))]; print(pk, len(fs))
    R = [o for L in ex.map(loop, jobs, chunksize=8) for o in L]; H = [o for L in ex.map(mano, sorted(glob.glob(f'{D}/brid/**/S*/**/*.wav', recursive=True)), chunksize=4) for o in L]; M = json.load(open(OLD[0])) if OLD else []; print(collections.Counter(o[1]['pack'] for o in R), len(H))
    for pk, (_, nm, d, cat, N, *_) in P.items():
        L = [o for o in R if o[1]['pack'] == pk]; L.sort(key=lambda o: -o[0]); L = L[:N * 3]; L.sort(key=lambda o: (o[1]['q']['n'], o[1]['q']['cent'])); L = [L[int(i * len(L) / min(N, len(L)))] for i in range(min(N, len(L)))]
        for i, (s, o, y) in enumerate(L): q = o['q']; M.append(save(f'{pk}-{i + 1}', y, [f'{nm} nº {i + 1}', f"{d}, {words(q, 2)}{', sin bombo' if q['low'] < .02 else ', grave' if q['low'] > .6 else ''}", o['bpm'], cat], 'golpe'))
    n = collections.Counter()
    for s, o, y in spread(H, 40, lambda o: o['ins'], 5): n[o['ins']] += 1; M.append(save(f"br2-{o['ins'][:4].lower().replace('ã', 'a').replace('ô', 'o')}{n[o['ins']]}", y, [f"{o['ins']} nº {n[o['ins']]}", f"tocado a mano en Río, {words(o['q'], 2)}", o['bpm'], 'Samba'], 'golpe'))
    json.dump(M, open(OUT + '/cosecha.json', 'w'), ensure_ascii=False); print(len(M), dict(n))
