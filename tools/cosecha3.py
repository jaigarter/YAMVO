#!/usr/bin/env python3
"""Tercera cosecha: techno (WaivOps EDM-TECH), soul a tempo de hip hop (Lo-Fi Chords), ragtime para trocear (RGTM-PNO), todo CC BY 4.0, y más Freesound Loop Dataset (CC0 y CC BY 3.0).
Uso: cosecha3.py <descargas: tech/ lofi2/ fsl2/ rag/ sel2.pkl> <salida> <cosecha.json anterior> [solo: tech lofi rag fsl]"""
import sys, os, re, json, glob, pickle, collections, concurrent.futures as F
D, OUT, OLD, *SOLO = sys.argv[1:]; sys.argv = ['x', D, OUT]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cosecha import *
def bpmof(f): return int(re.match(r'\d+', os.path.basename(f))[0])
def low(y): lo = sosfilt(butter(4, 120, 'lp', fs=SR, output='sos'), y.mean(1)); return float((lo ** 2).mean() / ((y.mean(1) ** 2).mean() + 1e-12))
def tech(f):
    bpm = bpmof(f); x = rd(f); bar = 240 / bpm; out = []
    for b in range(0, int(len(x) / SR / bar + .05) - 1, 2):
        y = loopcut(x, b * bar, 2 * bar); q = quality(y, bpm); q['low'] = low(y)
        if q['rms'] > .03 and q['n'] >= 6 and q['roll'] > 2500 and q['clip'] < .002 and q['hole'] < .3: out.append((q['lock'] + min(q['n'], 24) / 60 - abs(q['ph']) * 6, dict(bpm=bpm, q=q), y))
    return sorted(out, key=lambda o: -o[0])[:1]
def soul(f):  # a su tempo, sin acelerar
    bpm = bpmof(f); x = rd(f); bar = 240 / bpm; out = []
    for b in (0, 4):
        if (b + 4) * bar > len(x) / SR + .05: break
        y = loopcut(x, b * bar, 4 * bar); h = harmony(y); q = quality(y, bpm)
        if q['rms'] < .01 or h['enc'] < .8 or q['n'] < 4: continue
        out.append((h['conf'] + (h['enc'] - .8) * 2 + .12 * len(set(h['ch'])), dict(bpm=bpm, cent=q['cent'], q=q, **h), y))
    return sorted(out, key=lambda o: -o[0])[:1]
def rag(f):
    bpm = bpmof(f); x = rd(f); B = bpm if bpm <= 110 else bpm * .75; x = speed(x, B / bpm) if B != bpm else x; bar = 240 / B; out = []   # más lento y más grave: disco de 78 a 45
    for b in range(0, int(len(x) / SR / bar + .05) - 3, 4):
        y = loopcut(x, b * bar, 4 * bar); h = harmony(y); q = quality(y, B)
        if q['rms'] < .01 or h['enc'] < .78 or q['n'] < 6: continue
        out.append((h['conf'] + h['enc'], dict(bpm=round(B, 3), q=q, **h), y))
    return sorted(out, key=lambda o: -o[0])[:2]
def libre(c):
    fam, pop, k, user, bpm, name, size = c; f = f'{D}/fsl2/{k}.wav'
    if not os.path.exists(f): return []
    try: x = rd(f)
    except Exception: return []
    B = bpm; bars = len(x) / SR * B / 240; n = min((1, 2, 4, 8, 16), key=lambda n: abs(bars / n - 1))
    if len(x) < SR or abs(bars / n - 1) > .02 or (n == 1 and fam != 'drum'): return []
    bar = len(x) / SR / n if abs(bars / n - 1) < .004 else 240 / B; N = 2 if fam == 'drum' else 4
    if n < N: x = np.concatenate([x] * (N // n)); n = N
    out = []
    for b in range(0, n - N + 1, N):
        y = loopcut(x, b * bar, N * bar); y = y - y.mean(0); q = quality(y, 240 / bar); q['low'] = low(y); o = dict(fam=fam, user=user, name=name, id=k, bpm=round(240 / bar, 3), q=q)
        if q['clip'] > .002 or q['hole'] > .4 or abs(q['ph']) > .03 or q['rms'] < .012 or q['lock'] < .15: continue
        if fam == 'drum':
            if q['roll'] < 5000 or q['n'] < 7: continue
            out.append((q['lock'] + min(q['n'], 24) / 40 + min(pop, 3000) / 5000, o, y))
        else:
            h = harmony(y)
            if h['enc'] < .82 or abs(h['det']) > .3 or q['n'] < 5 or q['roll'] < (900 if fam == 'bajo' else 2500): continue
            out.append((h['conf'] + h['enc'] + q['lock'] * .5 + min(pop, 3000) / 6000, {**o, **h}, y))
    return sorted(out, key=lambda o: -o[0])[:1]
if __name__ == '__main__':
    ex = F.ProcessPoolExecutor(4); flat = lambda it: [o for L in it for o in L]; M = json.load(open(OLD)); todo = lambda k: not SOLO or k in SOLO; A = json.load(open(os.path.dirname(OLD) + '/autores.json')); masc = lambda t: t.replace('suelta', 'suelto').replace('oscura', 'oscuro').replace('cálida', 'cálido').replace('clara', 'claro').replace('movida', 'movido').replace('tupida', 'tupido')
    pre = {'tech': 'te-', 'lofi': 'sh-', 'rag': 'rg-', 'fsl': 'f2-'}; M = [m for m in M if not any(todo(k) and m['id'].startswith(p) for k, p in pre.items())]
    if todo('tech'):
        L = flat(ex.map(tech, sorted(glob.glob(D + '/tech/*.wav')), chunksize=8)); print('techno', len(L)); L.sort(key=lambda o: -o[0]); L = L[:150]; L.sort(key=lambda o: (o[1]['q']['n'], o[1]['q']['cent'])); N = 44; L = [L[int(i * len(L) / N)] for i in range(N)]
        for i, (s, o, y) in enumerate(L): q = o['q']; M.append(save(f'te-{i + 1}', y, [f'Techno nº {i + 1}', f"nave industrial, {words(q, 2)}{', sin bombo' if q['low'] < .02 else ', grave' if q['low'] > .6 else ''}", o['bpm'], 'Techno'], 'golpe'))
    if todo('lofi'):
        L = flat(ex.map(soul, sorted(glob.glob(D + '/lofi2/*.wav')), chunksize=4)); print('soul lento', len(L)); n = 0
        for s, o, y in spread(L, 56, lambda o: (o['key'], o['bpm']), 2): n += 1; q = o['q']; M.append(save(f'sh-{n}', y, [f"{'Teclas oscuras' if q['cent'] < 900 else 'Teclas de soul'} nº {n}", f"soul lento, a su tempo, {words(q)}", o['bpm'], 'Rhodes y Wurli' if q['cent'] < 900 else 'Piano', dict(key=round((o['key'] + o['det']) % 12, 2), ch=o['ch'], r='acordes')]))
    if todo('rag'):
        L = flat(ex.map(rag, sorted(glob.glob(D + '/rag/**/*.wav', recursive=True)), chunksize=2)); print('ragtime', len(L)); n = 0
        for s, o, y in spread(L, 22, lambda o: o['key'], 3): n += 1; M.append(save(f'rg-{n}', y, [f'Ragtime nº {n}', f"piano de cantina, frenado como un disco viejo, {masc(words(o['q']))}", o['bpm'], 'Piano', dict(key=round((o['key'] + o['det']) % 12, 2), ch=o['ch'], r='acordes')], 'polvo'))
    if todo('fsl'):
        L = flat(ex.map(libre, [s[0] for s in pickle.load(open(D + '/sel2.pkl', 'rb'))], chunksize=4)); print('freesound', len(L), collections.Counter(o[1]['fam'] for o in L)); n = collections.Counter(); meta = {}
        T = {'drum': ('Batería perdida', 'Baterías de vinilo', None), 'bajo': ('Bajo perdido', 'Bajo', 'bajo'), 'acordes': ('Acordes perdidos', 'Piano', 'acordes'), 'synte': ('Sinte perdido', 'Arpegios', 'arpegio'), 'voces': ('Voz perdida', 'Arpegios', 'melodia')}
        for fam in T:
            for s, o, y in spread([l for l in L if l[1]['fam'] == fam], 34 if fam == 'drum' else 12, lambda o: o['user'], 3):
                nm, cat, r = T[fam]; n[fam] += 1; row = [f'{nm} nº {n[fam]}', f"de {o['user']}, en Freesound, {words(o['q'], 2 if fam == 'drum' else 4)}", o['bpm'], cat]
                if r: row.append(dict(key=round((o['key'] + o['det']) % 12, 2), ch=o['ch'], r=r))
                M.append(save(f'f2-{fam[:2]}{n[fam]}', y, row, 'golpe' if fam == 'drum' else None)); meta[o['id']] = [o['user'], o['name']]
        json.dump(meta, open(OUT + '/autores2.json', 'w'), ensure_ascii=False); print(dict(n))
    json.dump(M, open(OUT + '/cosecha.json', 'w'), ensure_ascii=False); print(len(M))
