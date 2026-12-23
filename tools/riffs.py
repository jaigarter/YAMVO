"""Lee los MIDI CC0 de Producer Space (House Piano Riffs, Pop Progressions) y los deja listos para que los toque tools/frases.js:
   cuatro compases, tono menor (los mayores pasan a su relativo), grado de cada compás y notas con su fuerza.  python3 riffs.py carpeta salida.json"""
import sys, os, re, json, struct, collections
PC = {'C': 0, 'Db': 1, 'C#': 1, 'D': 2, 'Eb': 3, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'Ab': 8, 'G#': 8, 'A': 9, 'Bb': 10, 'B': 11}; DEG = [0, 1, 3, 5, 7, 8, 10]
def midi(f):
    b = open(f, 'rb').read(); div = struct.unpack('>H', b[12:14])[0]; p = 14; N = []
    while p < len(b) - 8:
        n = struct.unpack('>I', b[p + 4:p + 8])[0]; q = p + 8; e = q + n; p = e; t = 0; st = 0; on = {}
        def vl():
            nonlocal q; v = 0
            while True:
                x = b[q]; q += 1; v = v << 7 | x & 127
                if x < 128: return v
        while q < e:
            t += vl()
            if b[q] & 128: st = b[q]; q += 1
            if st == 255: q += 1; k = vl(); q += k; continue
            if st in (240, 247): k = vl(); q += k; continue
            c = st >> 4; d = b[q]; v = 0 if c in (12, 13) else b[q + 1]; q += 1 if c in (12, 13) else 2
            if c == 9 and v: on.setdefault(d, []).append((t, v))
            elif c in (8, 9) and on.get(d): a, w = on[d].pop(0); N.append([a / div * 4, (t - a) / div * 4, d, w / 127])
    return sorted(N)
TRI = {0: (0, 3, 7), 1: (1, 5, 8), 3: (3, 7, 10), 5: (5, 8, 0), 7: (7, 10, 2), 8: (8, 0, 3), 10: (10, 2, 5)}   # cada grado con su acorde
def chords(P, key):
    """Grado de cada compás y cuánto encaja. Lo que suena, y sobre todo el bajo, contra los siete acordes del tono"""
    B, A = P.get('bajo') or [n for n in P['piano']], [n for x in P.values() for n in x]; out, fit = [], []
    for b in range(4):
        w, r = collections.Counter(), collections.Counter()
        for L, c in ((A, w), (B, r)):
            for s, l, m, v in L:
                d = min(s + l, b * 16 + 16) - max(s, b * 16)
                if d > 0: c[(m - key) % 12] += d * (1.4 if s < b * 16 + 2 else 1)
        if not w: out.append(out[-1] if out else 0); fit.append(.5); continue
        W, Rr = sum(w.values()), sum(r.values()) or 1; f = {g: sum(w[x] for x in t) / W + .7 * r[g] / Rr + .15 * r[t[2]] / Rr for g, t in TRI.items()}; g = max(f, key=f.get); out.append(g); fit.append(sum(w[x % 12] for x in (*TRI[g], g + 10 if g in (0, 5, 7) else g + 11, g + 2)) / W)
    return out, sum(fit) / 4
if __name__ == '__main__':
    D, S = sys.argv[1], collections.OrderedDict()
    for f in sorted(os.listdir(D)):
        m = re.match(r'(HPR|PP)(?: (Bass Riff|Piano Riff|Strings))? - (\d+) - (\d+) BPM - (.*)\.mid', f)
        if not m: continue
        k, part, n, bpm, tail = m.groups(); part = {'Bass Riff': 'bajo', 'Piano Riff': 'piano', 'Strings': 'cuerdas', 'Bass': 'bajo', 'Piano': 'piano', 'Strings ': 'cuerdas', 'Synth': 'pluck', 'Pluck': 'pluck', 'Pad': 'cuerdas'}.get(part or tail, 'cuerdas' if tail == 'Strings' else 'piano'); s = S.setdefault(k + n, {'bpm': int(bpm), 'key': None, 'p': {}}); s['p'][part] = midi(D + '/' + f)
        t = re.match(r'([A-G][b#]?) (minor|Major)', tail)
        if t: s['key'] = (PC[t[1]] + (9 if t[2] == 'Major' else 0)) % 12
    out = []
    for id, s in S.items():
        A = [n for x in s['p'].values() for n in x]; z = min(n[0] for n in A) // 16 * 16   # cada trozo guarda su sitio en la canción de donde salió
        for n in A: n[0] -= z
        end = max(n[0] + n[1] for n in A); bars = max(1, round(end / 16 + .2)); w = collections.Counter()
        for a, l, m, v in A: w[m % 12] += l
        if s['key'] is None:
            low = s['p'].get('bajo') or A; r = collections.Counter()
            for a, l, m, v in low: r[m % 12] += l
            s['key'] = max(range(12), key=lambda k: sum(w[(k + i) % 12] for i in (0, 2, 3, 5, 7, 8, 10)) + .15 * w[k] + .3 * r[k])
        ok = lambda k: sum(w[(k + i) % 12] for i in (0, 2, 3, 5, 7, 8, 10)) / sum(w.values())
        if ok(s['key']) < .8: s['key'] = max(range(12), key=lambda k: ok(k) + .15 * w[k] / sum(w.values()))
        off = sum(v for k, v in w.items() if (k - s['key']) % 12 not in (0, 2, 3, 5, 7, 8, 10)) / sum(w.values()); ch, fit = chords(s['p'], s['key'])
        print(id, 'bpm', s['bpm'], 'tono', s['key'], 'compases', bars, 'fin', round(end, 1), 'fuera', round(off, 2), 'grados', ch, 'encaja', round(fit, 2), {k: (len(v), min(n[2] for n in v), max(n[2] for n in v), len({round(n[3], 2) for n in v}), 'rejilla %.2f' % (sum(abs(n[0] - round(n[0])) for n in v) / len(v))) for k, v in s['p'].items()})
        if off < .2 and fit > .6 and bars > 3: out.append({'id': id, 'bpm': s['bpm'], 'key': s['key'], 'ch': ch, 'bars': bars, 'p': {k: [[round(a, 3), round(l, 3), m, round(v, 2)] for a, l, m, v in x if a < 64] for k, x in s['p'].items()}})
    json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':')); print(len(out))
