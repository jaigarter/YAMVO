#!/usr/bin/env python3
"""Loops con niebla elegidos por el oído (tools/oido): python3 tools/niebla.py ELEGIDOS.json BASE FREESOUND.json MIB [--mira]
ELEGIDOS.json: [{ p: archivo dentro de BASE, b: tempo, k: pack o «fsl», i: id de Freesound, mal, nie }], de mejor a peor. Lo que sale para hacer sitio va en tools/fuera.json: archivos enteros que no usa ninguna canción.
Cada uno se cierra en compases justos, se mide si está a 440 (y se corrige si se va), y entra solo si no pita, no cruje y se repite sin costura."""
import collections, json, os, re, sys
from multiprocessing import Pool
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import SR, lee, db, rms, compas, croma, onda, armonia, empaqueta, papel_de
from centesimas import mide
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PK = {'nf': ['nf', 'Niebla de Freesound', 'Artistas'], 'nm': ['nm', 'Niebla de estudio', 'Techno']}
NOM = [(r'piano', 'Piano'), (r'guitar|gtr', 'Guitarra'), (r'rhodes|e.?p\b', 'Rhodes'), (r'string', 'Cuerdas'), (r'pad|atmos|ambien|drone', 'Colchón'), (r'arp', 'Arpegio'), (r'bass|sub\b', 'Bajo'), (r'chord|stab|dub', 'Acordes'), (r'', 'Sinte')]
DE = ['al fondo', 'con lluvia', 'en el pasillo', 'de madrugada', 'bajo el agua', 'sin luz', 'desde lejos', 'en la nave', 'con humo', 'a las seis', 'del sótano', 'en el muelle', 'tras el cristal', 'de invierno', 'en la autopista', 'con frío']
def uno(a):
    c, base = a
    try:
        x = lee(os.path.join(base, c['p'])); b = c['b']; q = re.search(r'(\d{2,3}(?:\.\d+)?) ?bpm', c.get('n', ''), re.I); n = c.get('n') or re.sub(r'.*samples', '', os.path.basename(c['p']))
        be = len(x) / SR * b / 60
        if be < 3.6: return c['p'], 'corto'
        r = round(be / 4) * 4
        if len(x) / SR > 34: x = x[:int(34 * SR)]; be = len(x) / SR * b / 60
        if r >= 40 or be >= 34:  # largo: las primeras ocho vueltas, con el final fundido para que cierre
            p = 32; m = int(round(p * 60 / b * SR)); y = x[:m].copy(); f = int(.012 * SR); w = np.linspace(1, 0, f)[:, None]; y[-f:] *= w; y[:f] *= 1 - w
        else: y, p = compas(x, b)
        if p > 32 or len(y) / SR < 3.5: return c['p'], 'medida rara'
        if len(y) / SR > 22 and p % 8 == 0: y = y[:len(y) // 2].copy(); p //= 2  # con media vuelta basta: la segunda mitad suele repetir
        m = y.mean(1); e = np.array([rms(y[i:i + SR // 4]) for i in range(0, len(y) - SR // 4, SR // 4)])
        if db(rms(m)) < db(rms(y)) - 3.2: return c['p'], 'en mono se borra'
        if (e < e.max() * .003).mean() > .35: return c['p'], 'medio vacío'
        S = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / SR); T = S.sum(); cen = float((S * f).sum() / T)
        if S[f > 6000].sum() / T > .03 or cen > 2300: return c['p'], 'chilla %.0f' % cen
        ce = mide(m)
        if not ce or ce[1] < .22:  # nota difusa: vale si sus parciales caen en su sitio
            S2 = np.sqrt(S); g = np.nonzero((f > 80) & (f < 2000) & (S2 > S2.max() * .05))[0]; g = g[(S2[g] >= S2[g - 1]) & (S2[g] >= S2[np.minimum(g + 1, len(S2) - 1)])]
            if len(g) < 6: return c['p'], 'sin tono claro'
            z = (S2[g] * np.exp(2j * np.pi * (12 * np.log2(f[g] / 440)))).sum() / S2[g].sum()
            if abs(z) < .4: return c['p'], 'sin tono claro'
            ce = [float(np.angle(z)) / 2 / np.pi * 100, round(float(abs(z)), 2), None]
            if abs(ce[0]) > 25: return c['p'], 'desafinado'
        if abs(ce[0]) > 15 and ce[1] < .3: return c['p'], 'desafinado'
        if abs(ce[0]) > 6 and ce[1] > .3:  # como en una cinta: tono y velocidad a la vez
            k = 2 ** (-ce[0] / 1200); L = len(y); src = np.concatenate([y, y[:4000]]); t = np.arange(int(L / k)) * k; y = np.stack([np.interp(t, np.arange(len(src)), src[:, q2]) for q2 in (0, 1)], 1).astype('float32'); b = round(b * k, 2)
        sub = S[f < 110].sum() / T; rol = 'bajo' if S[f < 180].sum() / T > .72 and re.search('bass|sub', n, re.I) else {'Piano': 'piano', 'Guitarra': 'guitarra', 'Rhodes': 'rhodes', 'Colchón': 'pad', 'Acordes': 'acorde'}.get(next(t for r2, t in NOM if re.search(r2, n, re.I)), 'sinte')
        y = y - y.mean(0); y = y * 10 ** ((-16 - db(rms(y))) / 20); y = y * min(1, .94 / np.abs(y).max()); mono = db(rms((y[:, 0] - y[:, 1]) / 2)) < db(rms(y)) - 30; y = y.astype('float32')
        return dict(n=next(t for r2, t in NOM if re.search(r2, n, re.I)), r=rol, bpm=b, b=p, root=-1, cr=croma(y), lu=round(db(rms(y)), 1), k='', w=onda(y), h=armonia(y, p), y=y.mean(1, keepdims=True) if mono else y, c=c, cent=ce, cen=round(cen), sub=round(float(sub), 2), orig=n)
    except Exception as e: return c['p'], repr(e)[:90]
if __name__ == '__main__':
    sel, base, fs, mib = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3])), float(sys.argv[4]); L = json.load(open(sel))
    with Pool(3) as p: H = p.map(uno, [(c, base) for c in L], 4)
    mal = [h for h in H if isinstance(h, tuple)]; H = [h for h in H if isinstance(h, dict)]; print(len(H), 'valen;', collections.Counter(re.sub(r'\d+', '', m[1]) for m in mal))
    tam = lambda h: len(h['y']) / SR * (14500 if h['y'].shape[1] == 1 else 25500) / 1048576; H.sort(key=lambda h: -(h['c']['mal'] + .35 * h['c']['nie'])); au = collections.Counter(); E = []; tot = 0
    for h in H:  # que no mande un solo autor
        q = h['c'].get('u') or h['c']['k']
        if au[q] >= (16 if q == 'Erokia' else 9) or tot + tam(h) > mib: continue
        au[q] += 1; tot += tam(h); E.append(h)
    print(len(E), 'entran', round(tot, 1), 'MiB', au.most_common(12), collections.Counter(h['r'] for h in E), collections.Counter(5 * round(h['bpm'] / 5) for h in E))
    if '--mira' in sys.argv: [print(h['r'], h['bpm'], h['b'], round(len(h['y']) / SR, 1), h['cen'], h['cent'], h['orig'][:60]) for h in E]; sys.exit()
    os.chdir(R); s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); so = set(json.load(open('tools/fuera.json'))); antes = len(B['L']); B['L'] = [x for x in B['L'] if x[8] not in so and x[0].split('.')[0] not in PK]; print('salen', antes - len(B['L']))
    AU = {k: v for k, v in json.load(open('tools/autores.json', encoding='utf8')).items() if k.split('.')[0] not in PK}; nn = collections.Counter(); ni = collections.Counter(); org = {}
    for f in os.listdir('bank'):
        if re.match(r'n39-', f): os.remove('bank/' + f)
    for cod in PK:
        G = [h for h in E if (h['c']['k'] == 'fsl') == (cod == 'nf')]; G.sort(key=lambda h: (h['r'], h['bpm'])); F = empaqueta(G, 'bank', f'n39-{cod}-', 2e6)
        for h in G:
            i = f"{cod}.{h['r'][:4]}"; ni[i] += 1; i += str(ni[i]); nn[h['n']] += 1; z = nn[h['n']] - 1; nom = f"{h['n']} {DE[z % len(DE)]}" + (f' {z // len(DE) + 1}' if z >= len(DE) else '')
            B['L'].append([i, nom, h['r'], h['bpm'], h['b'], h['root'], h['cr'], h['lu'], F[h['f']], round(h['at'], 5), round(h['d'], 5), h['k'], h['w'], h['h']])
            if cod == 'nf': q = fs[next(k for k, v in fs.items() if v['name'] == h['orig'] and v['username'] == h['c']['u'])]; AU[i] = [q['username'], re.sub(r'https?://creativecommons.org/', '', q['license']).strip('/'), f"https://freesound.org/s/{q['id']}/", q['name']]
            else: org[i] = h['c']['p']
    hay = {x[0].split('.')[0] for x in B['L']}; B['packs'] = [v for k, v in PK.items()] + [p for p in B['packs'] if p[0] in hay and p[0] not in PK]; vivos = {x[8] for x in B['L']} | {z[1] for i in B['I'] for z in i[4]} | {p[2] for k in B['D'] for p in k[2]}
    for f in so:
        if f not in vivos and os.path.exists('bank/' + f): os.remove('bank/' + f)
    open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + s[s.rindex(';'):]); json.dump(AU, open('tools/autores.json', 'w'), ensure_ascii=False, indent=0); json.dump(org, open('tools/niebla.json', 'w'), ensure_ascii=False, indent=0)
    print(len(E), 'loops nuevos;', len(B['L']), 'sonidos;', round(sum(os.path.getsize('bank/' + f) for f in os.listdir('bank')) / 1048576, 1), 'MiB')
