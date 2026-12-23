#!/usr/bin/env python3
"""Banco de sílabas para que la app cante lo que escribas (bank/canto-*.mp3 y bank/canto.js).
   Voces abiertas de Piper: davefx (CC0) y sharvard (CC BY 3.0, Universidad de Edimburgo).
   Uso: python3 tools/voz.py <modelo.onnx> <locutor|-1> <id> <hz> <carpeta de salida>
   Cada sílaba sale con el tono fijo, así la app la puede llevar a cualquier nota sin deformar el timbre."""
import sys, json, os
import numpy as np, onnx, onnxruntime as ort, pyworld as pw
from concurrent.futures import ThreadPoolExecutor
SR, HOP = 22050, 256
ON = {'': [], 'p': ['p'], 't': ['t'], 'k': ['k'], 'b': ['β'], 'd': ['ð'], 'g': ['ɣ'], 'f': ['f'], 'z': ['θ'], 's': ['s'], 'j': ['x'], 'ch': ['t', 'ʃ'], 'y': ['ʝ'], 'm': ['m'], 'n': ['n'], 'ñ': ['ɲ'], 'l': ['l'], 'r': ['ɾ'], 'rr': ['r'],
      **{a + 'r': [b, 'ɾ'] for a, b in [('p', 'p'), ('b', 'β'), ('t', 't'), ('d', 'ð'), ('k', 'k'), ('g', 'ɣ'), ('f', 'f')]}, **{a + 'l': [b, 'l'] for a, b in [('p', 'p'), ('b', 'β'), ('k', 'k'), ('g', 'ɣ'), ('f', 'f')]}}
CO = {'n': ['n'], 's': ['s'], 'r': ['ɾ'], 'l': ['l'], 'z': ['θ'], 'k': ['k']}
VO = 'aeiou'

def load(path):
    m = onnx.load(path); ceil = next(n.output[0] for n in m.graph.node if n.op_type == 'Ceil')
    m.graph.output.append(onnx.helper.make_tensor_value_info(ceil, onnx.TensorProto.FLOAT, None))
    o = ort.SessionOptions(); o.intra_op_num_threads = 1; o.log_severity_level = 3
    return ort.InferenceSession(m.SerializeToString(), o), json.load(open(path + '.json'))['phoneme_id_map']

def say(S, ids, ph, sid, ls=1.35, ns=0.35):
    seq = ['^', '_']; [seq.extend([p, '_']) for p in ph]; seq.append('$')
    x = np.array([[ids[p][0] for p in seq]], dtype=np.int64); f = {'input': x, 'input_lengths': np.array([x.shape[1]], dtype=np.int64), 'scales': np.array([ns, ls, 0.2], dtype=np.float32)}
    if sid >= 0: f['sid'] = np.array([sid], dtype=np.int64)
    y, w = S.run(None, f); w = w.reshape(-1); e = np.concatenate([[0], np.cumsum(w)]) * HOP  # e[i]: donde empieza el fonema i
    return y.reshape(-1).astype(np.float64), lambda i: int(e[2 + 2 * i]), lambda i: int(e[4 + 2 * i])

SORD = {'p', 't', 'k', 'f', 'θ', 's', 'x', 'ʃ'}

def flat(y, hz, mute):  # mismo timbre, un solo tono; las consonantes sordas (mute) se quedan en soplo
    f0, t = pw.harvest(y, SR, f0_floor=65, f0_ceil=420); f0 = pw.stonemask(y, f0, t, SR); sp = pw.cheaptrick(y, f0, t, SR); ap = pw.d4c(y, f0, t, SR)
    v = np.ones(len(f0), bool)
    for a, b in mute: v[a // 110:b // 110 + 1] = False
    # donde el análisis no vio tono, el soplo se queda pero sin tapar las notas de alrededor
    ap[~v] = 1.0; q = f0 > 0; ap[v & ~q] = np.minimum(ap[v & ~q], 0.6)
    return pw.synthesize(np.where(v, hz, 0.0), sp, ap, SR), v & q

FRIC = 'fθsx'; NEXT = {**{k: v for k, v in ON.items() if len(k) == 1 and k}, 'ch': ['t', 'ʃ'], 'rr': ['r']}
def low(y, lo=120, hi=1200):  # energía de la parte cantada, para saber dónde arranca la cuerda vocal
    F = np.fft.rfft(y); f = np.fft.rfftfreq(len(y), 1 / SR); z = np.fft.irfft(np.where((f > lo) & (f < hi), F, 0), len(y)); return np.sqrt(np.convolve(z * z, np.ones(220) / 220, 'same'))
def env(z, a, b):
    x = z[a:a + 2048 * max(1, (b - a) // 2048)]; x = np.pad(x, (0, max(0, 2048 - len(x)))); S_ = np.mean([np.abs(np.fft.rfft(x[i:i + 2048] * np.hanning(2048))) ** 2 for i in range(0, len(x) - 2047, 1024)], 0)
    B = np.geomspace(4, 500, 26).astype(int); e = np.log([S_[B[i]:B[i + 1] + 1].mean() + 1e-9 for i in range(25)]); return e - e.mean()

def main():
    path, sid, name, hz, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], float(sys.argv[4]), sys.argv[5]; S, ids = load(path); per = round(SR / hz); hz = SR / per
    jobs = [('o', o, v) for o in ON for v in VO] + [('c', c, v) for c in CO for v in VO] + [('v', c, v) for c in NEXT for v in VO]
    def takes(j):
        k, c, v = j; T = []
        for ls, ns in ([(1.7, 0.35), (2.0, 0.3), (1.5, 0.45), (2.2, 0.25), (1.8, 0.5)] if k == 'o' else [(1.5, 0.35), (1.8, 0.3), (1.3, 0.4)]):
            C = ON[c] if k == 'o' else CO[c] if k == 'c' else NEXT[c]
            ph = (['l', 'a'] if c else []) + C + ['ˈ', v, 'l', 'a'] if k == 'o' else ['l', 'ˈ', v] + C + ['a', 'l', 'a']
            y, a, b = say(S, ids, ph, sid, ls, ns); st = lambda i: int(a(i) - (0.32 * (a(i) - a(i - 1)) if i else 0)); g = low(y); P = lambda i: ph[i]
            mute = [(a(i) - (700 if P(i) in FRIC else 0), a(i + 1)) for i in range(len(ph)) if P(i) in SORD]
            if k == 'o':
                i = 2 if c else 0; q = i + len(C); s0, s1 = a(q) + int(0.2 * (a(q + 1) - a(q))), int(a(q + 1) - 0.05 * (b(q + 1) - a(q + 1))); ref = np.median(g[s0:s1])
                if C and C[0] in 'ptk': A = a(i) - 1000
                elif C: A = st(i)
                else: A = max(0, a(0) - 200)
                sil = [n for n in range(i, q) if P(n) in SORD]
                if sil: n = sil[-1]; t = a(n) + (150 if n == q - 1 else 0); m = np.nonzero(g[t:s1] > 0.35 * ref)[0]; lo = t + (int(m[0]) if len(m) else 0); mute = [(x, min(z, lo)) if z >= lo - 2500 and x < lo else (x, z) for x, z in mute]; mute.append((a(n), lo))
                else: lo = A
                VS = max(lo, st(q)) if C else A + 100
                s0 = max(s0, VS + 250); T.append([y, mute, A, lo, VS, s0, max(s0 + 900, s1), None])
            else:
                s0, s1 = a(1) + int(0.35 * (a(2) - a(1))), int(a(2) + 0.1 * (b(2) - a(2))); q = 3; e = st(q); n = q + len(C)
                if P(q) in 'ptk': e = min(e, a(q) - 1000); z0 = np.nonzero(g[s1:a(q)] < 0.2 * np.median(g[s0:s1]))[0]; e = s1 + int(z0[0]) if len(z0) else e
                T.append([y, mute, s0, s0, e, s0, s1, (st(n) if k == 'c' else e + 300)])
        for t in T: z, _ = flat(t[0], hz, t[1]); t[0] = z; t.append(env(z, t[5], t[6]))
        return T
    with ThreadPoolExecutor(4) as ex: ALL = list(ex.map(takes, jobs))
    # Todas las aes tienen que ser la misma a: gana la toma cuya vocal se parece más a la media, y no la que salió rara
    ref = {v: np.median([t[-1] for j, T in zip(jobs, ALL) if j[2] == v for t in T], 0) for v in VO}
    def cut(j, T):
        k, c, v = j; t = min(T, key=lambda t: np.abs(t[-1] - ref[v]).mean() + max(0, 1600 - (t[6] - t[5])) / 4000); z, _, A, lo, VS, s0, s1, tail, _ = t; g = 0.12 / (np.sqrt((z[s0:s1] ** 2).mean()) + 1e-9)
        if k == 'o':
            s1 = min(s1, s0 + 3300); seg = z[A:s1 + per].copy() * g; meta = [k, c, v, lo - A, s0 - A, s1 - A]
            if c and ON[c][0] in 'ptk': seg[:800] *= 0.02
        else: seg = z[A:tail].copy() * g; meta = [k, c, v, 0, VS - A, len(seg)]
        n = min(len(seg), 64); seg[:n // 2] *= np.linspace(0, 1, n // 2); seg[-n:] *= np.linspace(1, 0, n); seg = np.where(np.abs(seg) > 0.7, np.sign(seg) * (0.7 + np.tanh((np.abs(seg) - 0.7) / 0.25) * 0.25), seg)
        a0 = meta[3]; w = seg[a0:meta[5] if k == 'o' else meta[4]]; m = max(1, len(w) // per); w = np.pad(w, (0, max(0, per - len(w)))); e = np.abs(w[:m * per].reshape(m, per)).mean(0); e = np.convolve(np.r_[e, e, e], np.hanning(15), 'same')[per:2 * per]
        return seg, meta + [a0 + int(e.argmax()), VS - A]
    R = [cut(j, T) for j, T in zip(jobs, ALL)]
    au, M, at = [], [], 0
    for seg, m in R: au.append(seg); au.append(np.zeros(110)); M.append(m[:3] + [at, len(seg)] + m[3:]); at += len(seg) + 110
    y = np.concatenate(au).astype(np.float32); os.makedirs(out, exist_ok=True); y.tofile(f'{out}/{name}.f32'); json.dump({'per': per, 'sr': SR, 'u': M}, open(f'{out}/{name}.json', 'w')); print(name, per, len(M), 'sílabas', round(len(y) / SR, 1), 's')
main()
