#!/usr/bin/env python3
"""Discos míticos: grabaciones de antes de 1926 (Archivo de Internet y Biblioteca del Congreso de EE. UU.), sin derechos.

  python3 tools/miticos.py limpia CARPETA SALIDA [i/n]   quita chasquidos y siseo sin borrar la aguja, endereza el timbre de la bocina y afina a 440
  python3 tools/miticos.py corta  CARPETA SALIDA [i/n]   busca las mejores frases y las cuadra a negras sin deformarlas; luego se eligen en elegidos.json
  python3 tools/miticos.py voces  CARPETA SALIDA [i/n]   de las elegidas, separa la voz de lo demás con la misma red que lleva Yamvo
  python3 tools/miticos.py empaca CARPETA SALIDA         lo mete todo en el banco
CARPETA tiene ia/ (bajado de archive.org) y loc/ (trozos de Citizen DJ). La lista, con título, quién toca y autor, está en miticos.json."""
import glob, json, os, re, subprocess, sys
import numpy as np, scipy.signal as sg, soundfile as sf, librosa
SR = 44100; AQ = os.path.dirname(os.path.abspath(__file__)); LISTA = json.load(open(AQ + '/miticos.json', encoding='utf8'))['L']
db = lambda v: 20 * np.log10(np.maximum(1e-9, v))
def archivos(base, pat):
    if pat.startswith('loc:'): return sorted(glob.glob(f'{base}/ia/loc-jukebox-{pat[4:]}-*')) or sorted(glob.glob(f'{base}/loc/*jukebox-{pat[4:]}_*'))
    return [sorted((f for f in glob.glob(f'{base}/ia/*') if os.path.basename(f).startswith(pat)), key=lambda f: (not f.endswith('.flac'), f))[0]]
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
def chasquidos(x):  # saltos de pocas muestras que no son música: se tapan con lo de al lado
    b = sg.butter(2, 3000, 'high', fs=SR, output='sos'); h = np.abs(sg.sosfilt(b, x)); m = sg.oaconvolve(h, np.ones(2205) / 2205, 'same'); mal = h > 7 * m + 1e-4; mal = np.convolve(mal, np.ones(25), 'same') > 0; d = np.diff(np.r_[0, mal.astype(int), 0]); y = x.copy()
    for a, z in zip(np.where(d == 1)[0], np.where(d == -1)[0]):
        if z - a < 160 and a > 40 and z < len(x) - 40: y[a:z] = np.interp(np.arange(a, z), np.r_[a - 20:a, z:z + 20], np.r_[x[a - 20:a], x[z:z + 20]])
    return y
def siseo(x, tope=13):  # lo que suena siempre igual en cada banda es la aguja; se baja, no se borra
    f, t, S = sg.stft(x, SR, nperseg=2048, noverlap=1536); P = np.abs(S) ** 2; Ps = np.abs(sg.oaconvolve(P, np.ones((3, 5)) / 15, "same")); viv = Ps.sum(0) > np.percentile(Ps.sum(0), 95) * 1e-5; n = np.percentile(Ps[:, viv], 6, axis=1) * 2.2; n = np.exp(np.convolve(np.log(np.pad(n, 6, 'edge') + 1e-20), np.ones(13) / 13, 'valid')); g = np.maximum(1 - (n[:, None] / (Ps + 1e-20)) ** .8, 0); g = sg.oaconvolve(np.pad(g, ((1, 1), (3, 3)), 'edge'), np.ones((3, 7)) / 21, 'valid'); m = 10 ** (-tope / 20); return sg.istft(S * (m + (1 - m) * g), SR, nperseg=2048, noverlap=1536)[1][:len(x)]
def timbre(x):  # la bocina gritaba entre 1 y 3 kHz y no daba graves: se acerca a la caída natural de un disco caliente, ±7 dB, y se cierra arriba
    f, P = sg.welch(x, SR, nperseg=8192); fc = 2 ** np.arange(np.log2(90), np.log2(9000), 1 / 6); L = np.array([10 * np.log10(P[(f > c * .84) & (f < c * 1.19)].mean() + 1e-20) for c in fc]); L = np.convolve(np.pad(L, 2, 'edge'), np.ones(5) / 5, 'valid'); T = np.where(fc < 350, 0, -5.2 * np.log2(fc / 350)); d = T - L; d -= np.median(d[(fc > 250) & (fc < 1200)]); d = np.clip(d, -11, 6); d = np.where(fc > 2600, np.minimum(d, -2), d); d = np.where(fc < 140, np.minimum(d, 2), d)
    F = np.r_[0, 60, fc, 10000, SR / 2]; G = np.r_[-40, -18, d, -30, -60]; h = sg.firwin2(4097, F, 10 ** (G / 20), fs=SR); y = sg.oaconvolve(np.pad(x, (0, 4096)), h)[2048:2048 + len(x)]; return sg.sosfilt(sg.butter(3, 6200, 'low', fs=SR, output='sos'), y)
def limpia(base, sal, L):
    for i, x in L:
        for j, f in enumerate(archivos(base, x[0])):
            o = f'{sal}/{i:03d}_{j}.flac'
            if os.path.exists(o): continue
            y = lee(f); y = y[:int(SR * 200)]
            if len(y) < SR * 5: print('corto', f); continue
            y = timbre(siseo(chasquidos(y / (np.abs(y).max() + 1e-9)))); c = librosa.estimate_tuning(y=librosa.resample(y[:SR * 90], orig_sr=SR, target_sr=22050), sr=22050, resolution=.02); y = librosa.resample(y, orig_sr=SR, target_sr=int(round(SR * 2 ** (c / 12))), res_type='soxr_hq'); y *= .8 / np.abs(y).max(); sf.write(o, y, SR, subtype='PCM_16'); print(i, j, x[1], f'{len(y) / SR:.0f} s · {c * 100:+.0f} cents', flush=True)
def voces(base, sal, L):  # de los trozos elegidos, la voz sola
    N = 486400; red = os.environ['SEPARA'].split(); tmp = f'{sal}/t{os.getpid()}'; T = [r for r in json.load(open(f'{sal}/../elegidos.json')) if LISTA[r['i']][4] in 'vf']; a, n = map(int, (sys.argv[4] if len(sys.argv) > 4 else '0/1').split('/'))
    for r in T[a::n]:
        o = f"{sal}/v{r['n']}.flac"
        if os.path.exists(o): continue
        y = sf.read(f"{sal}/c{r['n']}.flac")[0]; O = np.zeros(len(y) + N); W = np.zeros(len(y) + N)
        for a in range(0, max(1, len(y) - SR * 2), N - SR * 2):
            z = np.zeros(N); s = y[a:a + N]; z[:len(s)] = s; g = np.sqrt((s ** 2).mean()) * 8 + 1e-6; np.r_[z / g, z / g].astype(np.float32).tofile(tmp + '.i'); subprocess.run(red + [tmp + '.i', tmp + '.o'], check=True, stdout=subprocess.DEVNULL); q = np.fromfile(tmp + '.o', np.float32).reshape(8, N)[6:8].mean(0) * g; w = np.minimum(1, np.minimum(np.arange(N) + 1 if a else np.full(N, SR * 2), np.arange(N, 0, -1)) / (SR * 2)); O[a:a + N] += q * w; W[a:a + N] += w
        v = (O / np.maximum(W, 1e-6))[:len(y)]; sf.write(o, np.clip(v, -1, 1), SR, subtype='PCM_16'); print(r['n'], LISTA[r['i']][1], f'voz {db(np.sqrt((v ** 2).mean())) - db(np.sqrt((y ** 2).mean())):+.1f} dB, lo demás {db(np.sqrt(((y - v) ** 2).mean())) - db(np.sqrt((y ** 2).mean())):+.1f} dB', flush=True)
    for e in '.i', '.o':
        if os.path.exists(tmp + e): os.remove(tmp + e)
NOM = 'C C# D Eb E F F# G Ab A Bb B'.split(); AC = {'m': [0, 3, 7, 10, 14], 'M': [0, 4, 7, 11, 14], 'd': [0, 4, 7, 10, 14]}
ESC = {1: [0, 2, 3, 5, 7, 8, 10], 0: [0, 2, 4, 5, 7, 9, 11]}; DIA = {1: [(0, 'm'), (3, 'M'), (5, 'm'), (7, 'm'), (7, 'd'), (8, 'M'), (10, 'd')], 0: [(0, 'M'), (2, 'm'), (4, 'm'), (5, 'M'), (7, 'd'), (9, 'm')]}
def cromas(y, beats):  # doce notas por tiempo, y aparte solo lo grave
    n = 16384; L = len(y) / beats; f = np.fft.rfftfreq(n, 1 / SR); ok = (f > 65) & (f < 1800); p = 12 * np.log2(f[ok] / 440) + 69; q = np.round(p).astype(int); w = np.maximum(0, 1 - 2 * np.abs(p - q)); C = np.zeros((beats, 12)); B = np.zeros((beats, 12))
    for i in range(beats):
        s = y[int(i * L):int((i + 1) * L)][:n]; z = np.zeros(n); z[:len(s)] = s * np.hanning(len(s)); A = np.abs(np.fft.rfft(z))[ok]; pk = np.r_[False, (A[1:-1] > A[:-2]) & (A[1:-1] >= A[2:]), False]; np.add.at(C[i], q[pk] % 12, (A[pk] * w[pk]) ** .7); g = pk & (f[ok] < 260); np.add.at(B[i], q[g] % 12, (A[g] * w[g]) ** .7)
    return C / (C.sum(1).max() + 1e-9), B / (B.sum(1).max() + 1e-9)
def acordes(C, B):  # el tono y la rueda de acordes que mejor explican lo que suena; cambiar de acorde cuesta, y menos si es al empezar un compás
    G = C + .5 * B; T = G.sum(0) / G.sum(); m = max(((sum(T[(k + d) % 12] for d in ESC[me]) - 1.4 * sum(T[(k + d) % 12] for d in range(12) if d not in ESC[me]) + 1.1 * T[k] + .5 * T[(k + 7) % 12] + .6 * T[(k + (3 if me else 4)) % 12] + .35 * (G[-2:].sum(0)[k] / (G[-2:].sum() + 1e-9))), k, me) for k in range(12) for me in (1, 0)); k, me = m[1:]
    Q = [((k + d) % 12, t) for d, t in DIA[me]]; n = len(C) // 2; E = np.zeros((n, len(Q)))
    for i in range(n):
        c = C[2 * i:2 * i + 2].sum(0); b = B[2 * i:2 * i + 2].sum(0); c = c / (c.sum() + 1e-9); b = b / (b.sum() + 1e-9)
        for j, (r, t) in enumerate(Q): D = AC[t]; pc = [(r + d) % 12 for d in D]; E[i, j] = 1.1 * c[pc[0]] + c[pc[1]] + .8 * c[pc[2]] + .45 * c[pc[3]] + .1 * c[pc[4]] - .9 * sum(c[x] for x in range(12) if x not in pc) + .5 * b[pc[0]] + (.06 if r == k else 0) - (.05 if t == 'd' and me else 0)
    V = E[0].copy(); Bk = []
    for i in range(1, n): co = .16 if i % 2 == 0 else .42; M = V[:, None] - co * (1 - np.eye(len(Q))); a = M.argmax(0); Bk.append(a); V = M[a, range(len(Q))] + E[i]
    j = int(V.argmax()); P = [j]
    for a in Bk[::-1]: j = int(a[j]); P.append(j)
    P = P[::-1]; Z = []
    for i, j in enumerate(P):
        if Z and Z[-1][2:] == list(Q[j]): Z[-1][1] += 8
        else: Z.append([i * 8, 8, *Q[j]])
    return k, me, Z, float(np.mean([E[i, j] for i, j in enumerate(P)]))
def estira(x, T0, T1, n=2048):  # vocoder de fase con los picos atados: x[T0] cae en T1 y entre medias va recto
    H = n // 4; N = int(T1[-1]); w = np.hanning(n + 1)[:-1]; out = np.zeros(N + 2 * n); W = np.zeros(N + 2 * n); x = np.pad(x, (n, 2 * n)); ph = None; om = 2 * np.pi * H * np.arange(n // 2 + 1) / n
    for t in range(0, N + n, H):
        c = np.interp(t - n / 2 + n / 2, T1, T0); a = int(round(c)) + n - n // 2; S = np.fft.rfft(x[a:a + n] * w); A = np.fft.rfft(x[a - H:a - H + n] * w); m = np.abs(S)
        if ph is None: ph = np.angle(S)
        else:
            d = np.angle(S) - np.angle(A) - om; d = (d + np.pi) % (2 * np.pi) - np.pi; pr = ph + om + d; pk = np.where((m[2:-2] > m[1:-3]) & (m[2:-2] > m[3:-1]) & (m[2:-2] > m[:-4]) & (m[2:-2] > m[4:]))[0] + 2
            if len(pk): cu = pk[np.searchsorted((pk[1:] + pk[:-1]) / 2, np.arange(len(m)))]; ph = np.angle(S) + (pr[cu] - np.angle(S)[cu])
            else: ph = pr
        o = np.fft.irfft(m * np.exp(1j * ph)) * w; out[t:t + n] += o; W[t:t + n] += w * w
    return (out / np.maximum(W, .3))[n // 2:n // 2 + N]
def frases(y, voz):  # todas las maneras de sacar un trozo que se pueda repetir, puntuadas
    z = librosa.resample(y, orig_sr=SR, target_sr=22050); H = 256; fr = 22050 / H; o = librosa.onset.onset_strength(y=z, sr=22050, hop_length=H, fmax=4000, aggregate=np.median); o = np.maximum(0, o - sg.medfilt(o, 87)); o /= np.percentile(o, 98) + 1e-9; o = np.minimum(o, 1.6); r = db(librosa.feature.rms(y=z, hop_length=H)[0]); r = np.convolve(r, np.ones(9) / 9, 'same'); r = r[:len(o)]; al = np.percentile(r, 80); lim = len(o); corto = len(y) < SR * 25
    X = np.abs(librosa.stft(z, n_fft=4096, hop_length=H * 4)); f = librosa.fft_frequencies(sr=22050, n_fft=4096); k = (f > 150) & (f < 3500); X = X[k] + 1e-6; pla = np.exp(np.log(X).mean(0)) / X.mean(0); C = librosa.feature.chroma_stft(S=X ** 2 if 0 else np.pad(X, ((int(np.argmax(k)), len(f) - int(np.argmax(k)) - X.shape[0]), (0, 0))) ** 1.2, sr=22050, n_fft=4096); no = np.r_[0, np.abs(np.diff(librosa.util.normalize(sg.oaconvolve(C, np.ones((1, 3)) / 3, 'same'), axis=0), axis=1)).sum(0)]; L = []
    for bpm in [*range(78, 99, 2), *range(117, 125, 1)]:
        ho = bpm > 110; _, b = librosa.beat.beat_track(onset_envelope=o, sr=22050, hop_length=H, bpm=bpm / 2 if ho else bpm, tightness=60, trim=False); b = np.asarray(b)
        if len(b) < (5 if corto else 10): continue
        if ho: b = np.sort(np.r_[b, ((b[1:] + b[:-1]) / 2).astype(int)])
        on = np.array([o[max(0, q - 2):q + 3].max() for q in b]); md = ((b[1:] + b[:-1]) // 2); om = np.r_[[o[max(0, q - 2):q + 3].max() for q in md], 0]; q14 = np.r_[[max(o[max(0, u - 1):u + 2].max(), o[max(0, w - 1):w + 2].max()) for u, w in zip((3 * b[:-1] + b[1:]) // 4, (b[:-1] + 3 * b[1:]) // 4)], 0]; db_ = np.diff(b) / fr; dip = np.array([r[max(0, q - 3):q + 12].max() - r[max(0, q - 14):max(1, q - 1)].min() for q in b]); nov = np.array([no[min(len(no) - 1, q // 4)] for q in b])
        for nb in ((8, 12, 16) if corto else (12, 16, 20, 24, 28) if not ho else (16, 20, 24, 28, 32, 40)):
            for i in range(0, len(b) - nb, 1):
                a, c = b[i], b[i + nb]; d = db_[i:i + nb]
                if (a / fr < 4 or c >= lim - 40) and not corto: continue
                te = 60 / d.mean()
                if not (77 < te < 99 or 116 < te < 125): continue
                irr = float(np.std(np.log(d / d.mean()))); ex = float(np.abs(np.log(d / d.mean())).max())
                if ex > .3: continue
                lv = r[a:c]; s = 1.5 * on[i:i + nb].mean() + .7 * om[i:i + nb].mean() - .5 * q14[i:i + nb].mean() + .5 * on[i:i + nb:4].mean() - 5 * irr + .045 * min(dip[i], 14) + .045 * min(dip[i + nb], 14) + .8 * (nov[i:i + nb:4].mean() - nov[i:i + nb].mean()) - 1.8 * float(np.mean(pla[a // 4:c // 4])) - .05 * max(0, al - 3 - float(np.median(lv))) - .9 * float((lv < al - 22).mean()) + (.12 if nb % 16 else 0) - (.25 if nb == 12 else 0)
                L.append((s, a / fr, c / fr, nb, te, (b[i:i + nb + 1] / fr), te > 110))
    return sorted(L, key=lambda q: -q[0])
def corta(base, sal, L):
    for i, x in L:
        o = f'{sal}/f{i:03d}.json'
        if os.path.exists(o): continue
        F = []
        for f in sorted(q for q in glob.glob(f'{sal}/{i:03d}_?.flac')):
            y = sf.read(f)[0]
            for s, a, c, nb, te, bt, ho in frases(y, x[4])[:4000]: F.append((s, f, a, c, nb, te, bt, ho))
        F.sort(key=lambda q: -q[0]); S = []; ses = {0: 0, 1: 0}
        for q in F:
            if any(q[1] == u[1] and min(q[3], u[3]) - max(q[2], u[2]) > .35 * min(q[3] - q[2], u[3] - u[2]) for u in S) or ses[int(q[7])] > 1: continue
            S.append(q); ses[int(q[7])] += 1
            if len(S) == 4: break
        R = []
        for j, (s, f, a, c, nb, te, bt, ho) in enumerate(S):
            y = sf.read(f)[0]; bpm = round(te, 1); t1 = np.arange(nb + 1) * 60 / bpm * SR; m = estira(y, np.array(bt) * SR, t1); e = int(.012 * SR); m[:e] *= np.linspace(0, 1, e); m[-e * 3:] *= np.linspace(1, 0, e * 3); m *= .85 / (np.abs(m).max() + 1e-9); C, B = cromas(m, nb); k, me, Z, cl = acordes(C, B); n = f'{i:03d}{"abcd"[j]}'; sf.write(f'{sal}/c{n}.flac', m, SR, subtype='PCM_16')
            z = librosa.resample(m, orig_sr=SR, target_sr=22050); env = librosa.onset.onset_strength(y=z, sr=22050, hop_length=128, fmax=4000); g = 60 / bpm / 2 * 22050 / 128; en = np.array([env[max(0, int(q * g) - 6):int(q * g) + 9].max() for q in range(nb * 2)]); on = ''.join(str(min(9, int(6 * v / (np.percentile(en, 85) + 1e-9)))) for v in en)
            R.append(dict(n=n, i=i, f=os.path.basename(f), a=round(a, 2), c=round(c, 2), b=nb, bpm=bpm, key=k, men=me, Z=Z, cl=round(cl, 3), pt=round(float(s), 3), on=on, ho=int(ho), bt=[round(float(q), 3) for q in bt]))
        json.dump(R, open(o, 'w')); print(i, x[1], ' '.join(f"{r['b'] / 4:g}c@{r['bpm']:.0f} {NOM[r['key']]}{'m' if r['men'] else ''} {r['pt']:.2f}/{r['cl']:.2f}" for r in R), flush=True)
ROL = dict(v='voz', c='voz', f='voz', p='piano', s='cuerdas', o='cuerdas', g='guitarra', j='metal', k='metal')
def empaca(base, sal, L):  # al banco: pack «mi», y js/miticos.js con lo que el autor tiene que saber de cada trozo
    import banco; T = json.load(open(f'{sal}/../elegidos.json')); D = sorted({r['i'] for r in T}); E = []; G = []
    for r in T:
        t, q, au, k = LISTA[r['i']][1:]; y = sf.read(f"{sal}/c{r['n']}.flac")[0]; vz = 0; w = f"{sal}/v{r['n']}.flac"; cosas = [('mi.' + r['n'], y, f"{t} · {q.split(',')[0]}", ROL[k])]
        if os.path.exists(w):
            v = sf.read(w)[0]; a = db(np.sqrt((v ** 2).mean())) - db(np.sqrt((y ** 2).mean())); e = np.sqrt(np.convolve(v ** 2, np.ones(4410) / 4410, 'same')[::2205]); viva = float((e > e.max() * .06).mean())
            if a > -5 and viva > .4 and db(np.sqrt(((y - v) ** 2).mean())) - db(np.sqrt((y ** 2).mean())) > -22: vz = 'mi.v' + r['n']; cosas.append((vz, v * (.85 / np.abs(v).max()), f"{t}, la voz · {q.split(',')[0]}", 'voz'))
        for id, z, n, ro in cosas:
            m = int(round(r['b'] * 60 / r['bpm'] * SR)); z = np.pad(z, (0, max(0, m - len(z))))[:m].astype('float32')[:, None]; on = z[np.abs(z) > .02]; E.append(dict(id=id, n=n[:60], r=ro, bpm=r['bpm'], b=r['b'], root=r['key'], cr=banco.croma(z), lu=round(banco.db(banco.rms(on)), 1), k='', w=banco.onda(z), h=banco.armonia(z, r['b']), y=z))
        G.append(['mi.' + r['n'], D.index(r['i']), r['b'], r['bpm'], r['key'], r['men'], ' '.join(f'{z[2]}{z[3]}{z[1]}' for z in r['Z']), r['cl'], round(r['v'], 2), r['on'], int(r['bpm'] > 110), vz])
    for f in glob.glob('bank/mi-*'): os.remove(f)
    F = []; i = 0
    while i < len(E):
        t = np.zeros(int(.25 * SR), 'float32'); t[int(.05 * SR) - 1:int(.05 * SR) + 1] = .98; part = [t]; pos = len(t); s0 = pos
        while i < len(E) and (pos == s0 or pos / SR * 7600 < 1.7e6): c = E[i]; y = c['y'][:, 0]; p = 1323; c['at'] = (pos + p - int(.05 * SR)) / SR; c['d'] = len(y) / SR; c['f'] = f'mi-{len(F) + 1}m.mp3'; part += [y[-p:], y, y[:p]]; pos += len(y) + 2 * p; i += 1
        f = f'mi-{len(F) + 1}m.mp3'; F.append(f); raw = (np.clip(np.concatenate(part), -1, 1) * 32767).round().astype('<i2').tobytes(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '22050', '-c:a', 'libmp3lame', '-b:a', '64k', '-compression_level', '0', 'bank/' + f], input=raw, check=True)
    s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); B['L'] = [x for x in B['L'] if not x[0].startswith('mi.')] + [[c['id'], c['n'], c['r'], c['bpm'], c['b'], c['root'], c['cr'], c['lu'], c['f'], round(c['at'], 5), round(c['d'], 5), c['k'], c['w'], c['h']] for c in E]; B['packs'] = [p for p in B['packs'] if p[0] != 'mi']; B['packs'].insert(0, ['mi', 'Discos míticos', 'Discos']); open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open('js/miticos.js', 'w', encoding='utf8').write('/* Generado por tools/miticos.py: grabaciones de antes de 1926, sin derechos. D: título, quién toca, autor y clase. L: trozo, disco, tiempos, tempo, tono, menor, acordes, cuánto se fía uno de ellos, lo bueno que es, golpes por corchea, para house y la voz sola. */\nwindow.Y = window.Y || {}; Y.MITICOS = ' + json.dumps(dict(D=[LISTA[i][1:] for i in D], L=G), ensure_ascii=False, separators=(',', ':')) + ';\n'); print(len(G), 'trozos de', len(D), 'discos y', sum(1 for g in G if g[-1]), 'voces solas;', round(sum(os.path.getsize('bank/' + f) for f in F) / 1048576, 2), 'MiB en', len(F))
if __name__ == '__main__':
    q, base, sal = sys.argv[1:4]; a, n = map(int, (sys.argv[4] if len(sys.argv) > 4 else '0/1').split('/')); os.makedirs(sal, exist_ok=True); L = [(i, x) for i, x in enumerate(LISTA) if i % n == a]; {'limpia': limpia, 'voces': voces, 'corta': corta, 'empaca': empaca}[q](base, sal, L)
