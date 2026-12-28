#!/usr/bin/env python3
"""Qué notas suenan en cada tiempo de cada grabación con altura: python3 tools/notas.py salida.json nmp.onnx [solo.json]
Con Basic Pitch (Spotify, Apache 2.0). Guarda [tiempo, duración, nota, fuerza], todo en tiempos de la propia grabación."""
import json, sys, os
from concurrent.futures import ProcessPoolExecutor
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import lee, SR
from centesimas import MUDO
FS, H, N = 22050, 256, 43844
SES = None
def red(m):
    global SES
    if SES is None:
        import onnxruntime as ort; o = ort.SessionOptions(); o.intra_op_num_threads = 1; o.log_severity_level = 3; SES = ort.InferenceSession(sys.argv[2], o, providers=['CPUExecutionProvider'])
    ov = 30 * H; paso = N - ov; x = np.concatenate([np.zeros(ov // 2, 'f4'), m]); V = []
    for i in range(0, len(x), paso): q = x[i:i + N]; V.append(np.pad(q, (0, N - len(q))))
    V = np.stack(V)[..., None].astype('f4'); no, on = [], []
    for b in range(0, len(V), 8):
        r = SES.run(['StatefulPartitionedCall:1', 'StatefulPartitionedCall:2'], {SES.get_inputs()[0].name: V[b:b + 8]}); no.append(r[0]); on.append(r[1])
    f = lambda a: np.concatenate(a)[:, 15:-15].reshape(-1, 88)[:len(m) // H + 1]
    return f(no), f(on)
def notas(m, bpm, ug=.32, uo=.45):
    P, O = red(m); T, _ = P.shape; fps = FS / H; L = []
    for k in range(88):
        p, o = P[:, k], O[:, k]; ini = [t for t in range(1, T - 1) if o[t] > uo and o[t] >= o[t - 1] and o[t] >= o[t + 1]]
        for j, t in enumerate(ini):
            f = t + 1; mal = 0; tope = ini[j + 1] if j + 1 < len(ini) else T
            while f < tope and mal < 9: mal = mal + 1 if p[f] < ug else 0; f += 1
            f -= mal
            if f - t > 8: L.append([round(t / fps * bpm / 60, 2), round((f - t) / fps * bpm / 60, 2), k + 21, round(float(p[t:f].mean()), 2)])
    return sorted(L)
def arch(a):
    import librosa
    f, L = a; x = lee('bank/' + f); c = int(np.abs(x[:int(.3 * SR)]).max(1).argmax()); R = {}
    for l in L:
        i = c + int(round(l[9] * SR)); m = x[i:i + int(l[10] * SR)].mean(1); m = librosa.resample(m, orig_sr=SR, target_sr=FS); m = m / (np.abs(m).max() + 1e-6) * .7
        R[l[0]] = notas(m, l[3])
    return R
if __name__ == '__main__':
    s = open('bank/banco.js', encoding='utf8').read(); B = json.loads(s[s.index('Y.BANCO = ') + 10:s.rindex(';')]); F = {}
    SOLO = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}  # solo estos
    for l in B['L']:
        if l[2] not in MUDO and l[2] != 'voz' and l[3] and (len(sys.argv) < 4 or l[0] in SOLO): F.setdefault(l[8], []).append(l)
    R = {}; T = [(k, v[i:i + 6]) for k, v in F.items() for i in range(0, len(v), 6)]
    with ProcessPoolExecutor(4) as E:
        for n, r in enumerate(E.map(arch, T)):
            R.update(r)
            if n % 20 == 0: print(n, len(T), flush=True); json.dump(R, open(sys.argv[1], 'w'))
    json.dump(R, open(sys.argv[1], 'w')); print('hecho', len(R))
