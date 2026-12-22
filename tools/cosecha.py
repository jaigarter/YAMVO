#!/usr/bin/env python3
"""Elige y recorta grabaciones libres para bank/frases.js: compases exactos, tono, acordes y calidad medidos.
Uso: cosecha.py <carpeta con gs/ gsa/ lofi/ fsl/ meta.json sel.pkl y los packs de batería> <salida>"""
import sys, os, re, json, glob, pickle, collections, concurrent.futures as F
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
from fractions import Fraction
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from armonia import rd, harmony, SR, DEG

IN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}; NOTE.update({'Db': 1, 'Eb': 3, 'Gb': 6, 'Ab': 8, 'Bb': 10})
QUAL = {0: 'min', 5: 'min', 7: 'min', 1: 'maj', 3: 'maj', 8: 'maj', 10: 'dom'}

def loopcut(x, t0, dur):
    """[t0, t0+dur) que empalma consigo mismo: el final se funde con lo que sonaba justo antes del principio"""
    a, n, e = int(round(t0 * SR)), int(round(dur * SR)), int(.012 * SR)
    if a + n > len(x): x = np.pad(x, ((0, a + n - len(x)), (0, 0)))
    o = x[a:a + n].copy(); r = np.linspace(0, 1, e)[:, None]; pre = x[a - e:a] if a >= e else np.zeros((e, x.shape[1]), np.float32); o[-e:] = o[-e:] * np.cos(r * np.pi / 2) + pre * np.sin(r * np.pi / 2)
    if a < e: k = int(.0015 * SR); o[:k] *= np.linspace(0, 1, k)[:, None] # la toma empieza justo en el ataque
    return o

def speed(x, r):
    f = Fraction(1 / r).limit_denominator(400); return resample_poly(x, f.numerator, f.denominator, axis=0).astype(np.float32)

def quality(x, bpm):
    """Medidas para descartar: aire, recorte digital, huecos, pulso y suelo de ruido"""
    m = x.mean(1); S = np.abs(np.fft.rfft(m[:len(m) // 4096 * 4096].reshape(-1, 4096) * np.hanning(4096))) ** 2; P = S.mean(0); f = np.fft.rfftfreq(4096, 1 / SR); tot = P.sum() + 1e-12
    c = np.cumsum(P) / tot; roll = float(f[np.searchsorted(c, .995)]); cent = float((P * f).sum() / tot); pk = np.abs(x).max(); clip = float((np.abs(x) > pk * .999).mean())
    h = 441; e = np.sqrt((m[:len(m) // h * h].reshape(-1, h) ** 2).mean(1)); hole = float((e < e.max() * .003).mean()); D = np.abs(np.fft.rfft(m[:(len(m) - 1024) // h * h + 1024][np.arange((len(m) - 1024) // h)[:, None] * h + np.arange(1024)] * np.hanning(1024))); on = np.maximum(0, np.diff(np.log1p(D * 8), axis=0)).sum(1)
    t = (np.arange(len(on)) + 1) * h / SR + .008; g = 15 / bpm; ph = np.angle((on ** 2 * np.exp(2j * np.pi * t / g)).sum()) / 2 / np.pi * g; lock = float(abs((on ** 2 * np.exp(2j * np.pi * t / g)).sum()) / (on ** 2).sum()); peaks = int(((on[1:-1] > on[:-2]) & (on[1:-1] >= on[2:]) & (on[1:-1] > on.max() * .22)).sum())
    return dict(roll=roll, cent=cent, clip=clip, hole=hole, lock=lock, ph=float(ph), n=peaks, dyn=float(np.percentile(e, 10) / (e.max() + 1e-9)), rms=float(np.sqrt((m ** 2).mean())))

def save(id, x, row, fx=None):
    x = x / (np.abs(x).max() + 1e-9) * .8; sf.write(f'{OUT}/{id}.wav', x.astype(np.float32), SR, subtype='FLOAT'); return dict(id=id, row=row, fx=fx)

def words(q, bars=4):
    n = q['n'] / bars; return ('muy suelta' if n < 3 else 'con huecos' if n < 6 else 'movida' if n < 10 else 'tupida') + ', ' + ('oscura' if q['cent'] < 420 else 'cálida' if q['cent'] < 900 else 'clara' if q['cent'] < 1800 else 'brillante')

# ---------- GuitarSet: seis guitarristas tocando con claqueta; tono, tempo y acordes ya anotados ----------
def chordmap(L, tonic=None):
    best = None
    for k in range(12):
        ch = []
        for root, q in L:
            d = (root - k) % 12
            if d not in QUAL: break
            w = QUAL[d]
            if not (q == w or (q == 'plainmaj' and w in ('maj', 'dom'))): break
            ch.append(d)
        else:
            s = ch.count(0) * 2 + (ch[0] == 0) - ch.count(1) * 3 + (2 if k == tonic else 0)
            if best is None or s > best[0]: best = (s, k, ch)
    return best and best[1:]
def qual(v):
    m = re.match(r'([A-G][#b]?):?([^/]*)', v); r, q = NOTE[m[1]], m[2]
    if 'dim' in q or 'aug' in q or 'sus' in q or q.startswith('minmaj'): return r, 'x'
    return r, 'min' if q.startswith('min') else 'maj' if q.startswith('maj7') or q.startswith('maj9') else 'plainmaj' if q.startswith('maj') or not q else 'dom'
def guitar(f):
    n = os.path.basename(f); m = re.match(r'(\d+)_([A-Za-z]+)(\d)-(\d+)-([A-G][#b]?)_(comp|solo)', n); who, st, num, bpm, key, kind = int(m[1]), m[2], m[3], int(m[4]), m[5], m[6]
    dbl = bpm < 72; B = bpm * 2 if dbl else bpm
    if not 105 <= B <= 138: return []
    J = json.load(open(glob.glob(f'{IN}/gsa/**/{n[:-8]}.jams', recursive=True)[0])); ch = [a['data'] for a in J['annotations'] if a['namespace'] == 'chord'][0]; x = rd(f); bar = 240 / B; out = []; total = int(len(x) / SR / bar)
    km = [a['data'] for a in J['annotations'] if a['namespace'] == 'key_mode'][0][0]['value']; kr, kmode = km.split(':'); ton = (NOTE[kr] - (0 if kmode.startswith('min') else 3)) % 12
    def at(t):
        c = [c for c in ch if c['time'] <= t + .05 < c['time'] + c['duration']]; return qual(c[0]['value']) if c else (0, 'x')
    for b in range(0, total - 3, 4):
        L = [at((b + i + .1) * bar) for i in range(4)]; L2 = [at((b + i + .6) * bar) for i in range(4)]
        if L != L2: continue
        r = chordmap(L, ton)
        if not r: continue
        y = loopcut(x, b * bar, bar * 4); q = quality(y, B)
        if q['rms'] < .004 or q['hole'] > .5 or q['n'] < 6: continue
        out.append((q['lock'] + min(q['n'], 40) / 100, dict(kind=kind, st=st, num=num, who=who, bpm=B, key=r[0], ch=r[1], q=q), y))
    return sorted(out, key=lambda o: -o[0])[:2]

# ---------- Lo-Fi Chords: progresiones de soul en piano, Rhodes y Pianet ----------
INS = {'grand piano': ('Piano', 'Piano de cola'), 'upright piano': ('Piano', 'Vertical'), 'electric piano': ('Rhodes y Wurli', 'Eléctrico'), 'pianet': ('Rhodes y Wurli', 'Pianet'), 'fm synth piano': ('Rhodes y Wurli', 'FM')}
def lofi(f):
    n = os.path.basename(f)[:-4]; j = f'{IN}/lofij/{n}.json'; j = j if os.path.exists(j) else glob.glob(f'{IN}/lofij/**/{n}.json', recursive=True)[0]; ins = next(iter(json.load(open(j)).values()))['instrument']; bpm = int(re.match(r'\d+', n)[0]); x = rd(f); fast = bpm > 80
    if fast:
        st = min((2, 3, 4, 5), key=lambda s: abs(bpm * 2 ** (s / 12) - 123.5)); x = speed(x, 2 ** (st / 12)); B = bpm * 2 ** (st / 12)
    else: B = bpm * 2
    bar = 240 / B; out = []
    for b in range(0, 16 if not fast else 8, 4):
        if (b + 4) * bar > len(x) / SR + .05: break
        y = loopcut(x, b * bar, 4 * bar); h = harmony(y); q = quality(y, B)
        if q['rms'] < .01 or h['enc'] < .8 or q['n'] < 4: continue
        out.append((h['conf'] + (h['enc'] - .8) * 2 + .12 * len(set(h['ch'])), dict(ins=ins, fast=fast, bpm=round(B, 3), q=q, **h), y))
    return sorted(out, key=lambda o: -o[0])[:1]

# ---------- Freesound Loop Dataset: solo CC0 y CC BY, y solo lo que pasa todas las medidas ----------
def free(c):
    fam, pop, k, user, bpm, name, size = c; f = f'{IN}/fsl/{k}.wav'
    if not os.path.exists(f): return []
    try: x = rd(f)
    except Exception: return []
    if len(x) < SR: return []
    B = bpm * 2 if bpm <= 70 else bpm; bars = len(x) / SR * B / 240; n = min((1, 2, 4, 8, 16), key=lambda n: abs(bars / n - 1))
    if abs(bars / n - 1) > .02 or (n == 1 and fam not in ('guitarra', 'bajo')): return []
    bar = len(x) / SR / n if abs(bars / n - 1) < .004 else 240 / B
    if n < 4: x = np.concatenate([x] * (4 // n)); n = 4
    out = []
    for b in range(0, n - 3, 4):
        y = loopcut(x, b * bar, 4 * bar); y = y - y.mean(0); q = quality(y, 240 / bar)
        need = 1000 if fam == 'bajo' else 1400 if fam in ('piano', 'teclas', 'marimba', 'organo') else 3300
        if q['roll'] < need or q['clip'] > .002 or q['hole'] > .45 or q['lock'] < .12 or abs(q['ph']) > .03 or q['rms'] < .01 or q['n'] < 5: continue
        h = harmony(y)
        if h['enc'] < .8 or abs(h['det']) > .3: continue
        out.append((h['conf'] + h['enc'] + q['lock'] * .5 + min(pop, 3000) / 6000, dict(fam=fam, user=user, name=name, id=k, bpm=round(240 / bar, 3), q=q, **h), y))
    return sorted(out, key=lambda o: -o[0])[:1]

# ---------- Baterías: dos compases ----------
def drum(a):
    pack, f = a; bpm = int(re.match(r'\d+', os.path.basename(f))[0]); bpm = bpm / 2 if pack == 'jaz' else bpm; x = rd(f) if bpm >= 100 else np.zeros((1, 2)); bar = 240 / bpm
    if len(x) / SR < 2 * bar: return []
    y = loopcut(x, 0, 2 * bar); q = quality(y, bpm); lo = sosfilt(butter(4, 120, 'lp', fs=SR, output='sos'), y.mean(1)); q['low'] = float((lo ** 2).mean() / ((y.mean(1) ** 2).mean() + 1e-12))
    if q['rms'] < .01 or q['hole'] > .35: return []
    return [(q['lock'], dict(pack=pack, bpm=bpm, q=q), y)]

def spread(L, n, keyf, cap):
    """Los mejores, pero variados: como mucho `cap` de cada clase"""
    c = collections.Counter(); out = []
    for o in sorted(L, key=lambda o: -o[0]):
        k = keyf(o[1])
        if c[k] < cap: c[k] += 1; out.append(o)
        if len(out) >= n: break
    return out

if __name__ == '__main__':
    sel = [s[0] for s in pickle.load(open(IN + '/sel.pkl', 'rb'))]; M = []; ex = F.ProcessPoolExecutor(4); flat = lambda it: [o for L in it for o in L]
    G = flat(ex.map(guitar, sorted(glob.glob(IN + '/gs/*.wav')), chunksize=6)); K = flat(ex.map(lofi, sorted(glob.glob(IN + '/lofi/*.wav')), chunksize=4)); R = flat(ex.map(free, sel, chunksize=4)); D = flat(ex.map(drum, [(p, f) for p in ('tr8', 'smb', 'rtro', 'jaz') for f in sorted(glob.glob(f'{IN}/{p}/*.wav'))], chunksize=6))
    print('pasan el filtro: guitarras', len(G), 'lofi', len(K), 'freesound', len(R), dict(collections.Counter(o[1]['fam'] for o in R)), 'baterías', dict(collections.Counter(o[1]['pack'] for o in D)))
    pickle.dump([[(o[0], o[1]) for o in L] for L in (G, K, R, D)], open(OUT + '/medidas.pkl', 'wb'))
    STY = {'Funk': ('Guitarra funk', 'funk, sección rítmica'), 'BN': ('Guitarra bossa', 'bossa nova, dedos'), 'Jazz': ('Guitarra jazz', 'jazz, acordes tapados'), 'Rock': ('Guitarra abierta', 'rasgueo abierto'), 'SS': ('Guitarra de balcón', 'canción de autor, dedos')}
    n = collections.Counter(); masc = lambda t: t.replace('suelta', 'suelto').replace('oscura', 'oscuro').replace('cálida', 'cálido').replace('clara', 'claro').replace('movida', 'movido').replace('tupida', 'tupido')
    for s, o, y in spread([g for g in G if g[1]['kind'] == 'comp'], 60, lambda o: (o['st'], o['num'], o['bpm'], o['who']), 1) + spread([g for g in G if g[1]['kind'] == 'solo'], 28, lambda o: (o['st'], o['num'], o['bpm'], o['who']), 1):
        a, b = STY[o['st']]; solo = o['kind'] == 'solo'; nm = ('Solo de ' + a[0].lower() + a[1:]) if solo else a; n[nm] += 1; M.append(save(f"gt-{o['st'].lower()}{'s' if solo else ''}{n[nm]}", y, [f'{nm} nº {n[nm]}', f"{'frases sueltas' if solo else b}, tocada de verdad, {words(o['q'])}", o['bpm'], 'Guitarra', dict(key=o['key'], ch=o['ch'], r='melodia' if solo else 'acordes')], 'wah' if o['st'] == 'Funk' and n[nm] % 3 == 0 else 'guitarra'))
    for s, o, y in spread(K, 96, lambda o: (o['ins'], o['key']), 5):
        cat, nm = INS[o['ins']]; nm += ' acelerado' if o['fast'] else ' a medio tempo'; n[nm] += 1; M.append(save(f"so-{o['ins'].replace(' ', '')}{'r' if o['fast'] else ''}{n[nm]}", y, [f'{nm} nº {n[nm]}', f"soul de disco viejo{', subido de vueltas' if o['fast'] else ''}, {masc(words(o['q']))}", o['bpm'], cat, dict(key=round((o['key'] + o['det']) % 12, 2), ch=o['ch'], r='acordes')]))
    FA = {'piano': ('Piano', 'Piano suelto', 'acordes', 1), 'teclas': ('Rhodes y Wurli', 'Rhodes suelto', 'acordes', 1), 'organo': ('Órgano', 'Órgano suelto', 'acordes', 1), 'guitarra': ('Guitarra', 'Guitarra suelta', 'acordes', 0), 'bajo': ('Bajo', 'Bajo suelto', 'bajo', 1), 'vientos': ('Vientos', 'Viento suelto', 'melodia', 1), 'flauta': ('Vientos', 'Flauta suelta', 'melodia', 0), 'cuerdas': ('Cuerdas', 'Cuerda suelta', 'colchon', 0), 'pad': ('Cuerdas', 'Colchón suelto', 'colchon', 1), 'marimba': ('Arpegios', 'Campana suelta', 'arpegio', 0), 'arpegio': ('Arpegios', 'Secuencia suelta', 'arpegio', 0), 'acordes': ('Cuerdas', 'Acordes de sinte', 'acordes', 1)}; who = {}
    for s, o, y in spread(R, 40, lambda o: o['fam'], 9):
        cat, nm, role, m = FA[o['fam']]; n[nm] += 1; w = words(o['q']); who[o['id']] = [o['user'], o['name']]; M.append(save(f"fs-{o['id']}", y, [f'{nm} nº {n[nm]}', f"de {o['user']}, {masc(w) if m else w}", o['bpm'], cat, dict(key=round((o['key'] + o['det']) % 12, 2), ch=o['ch'], r=role)]))
    json.dump(who, open(OUT + '/autores.json', 'w'), ensure_ascii=False, indent=1)
    DR = {'tr8': ('808', 'caja de ritmos 808', 'Bucles de 808', 30), 'smb': ('Batucada', 'percusión de samba', 'Samba', 24), 'rtro': ('Batería retro', 'batería de disco viejo', 'Baterías de vinilo', 26), 'jaz': ('Escobillas', 'batería de jazz, swing', 'Jazz', 14)}
    for pk, (nm, d, cat, N) in DR.items():
        L = [o for o in D if o[1]['pack'] == pk]; L.sort(key=lambda o: o[1]['q']['n']); L = [L[int(i * len(L) / min(N, len(L)))] for i in range(min(N, len(L)))] # de la más vacía a la más llena
        for i, (s, o, y) in enumerate(L): q = o['q']; M.append(save(f'{pk}-{i + 1}', y, [f'{nm} nº {i + 1}', f"{d}, {words(q, 2)}{', sin bombo' if q['low'] < .02 else ', grave' if q['low'] > .45 else ''}", o['bpm'], cat], 'rex' if o['bpm'] <= 108 else 'golpe'))
    json.dump(M, open(OUT + '/cosecha.json', 'w'), ensure_ascii=False)
    for s, o in sorted([(o[0], o[1]) for o in R], key=lambda o: (o[1]['fam'], -o[0])): print(o['fam'], round(s, 2), o['name'][:44], '|', o['user'], o['bpm'], o['key'], o['ch'], o['conf'], round(o['q']['roll']), o['q']['n'], round(o['q']['lock'], 2))
