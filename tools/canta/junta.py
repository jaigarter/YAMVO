#!/usr/bin/env python3
"""Junta las tomas elegidas de una canción en la voz y los dobles que espera js/letra.js:
    python3 tools/canta/junta.py base/1.json elegidas.json salida/1
elegidas.json: {"0": "toma.flac", "1": …}, una por cada parte del plan. Escribe salida-voz.flac (mono), salida-dob.flac (estéreo) y salida-notas.json."""
import json, sys
import librosa, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
SR = 44100
def lee(f):
    x, s = sf.read(f, dtype='float32', always_2d=True); x = x.mean(1); return x if s == SR else librosa.resample(x, orig_sr=s, target_sr=SR, res_type='soxr_hq')
def energia(x): return librosa.feature.rms(y=x, frame_length=2048, hop_length=441)[0]
def limpia(x):
    """Sin retumbe, con los silencios en silencio y a un volumen fijo mientras suena."""
    x = sosfiltfilt(butter(3, 75, 'hp', fs=SR, output='sos'), x).astype('f4'); e = energia(x); ac = e > np.percentile(e, 95) * .06; k = 14; ab = np.convolve(ac, np.ones(2 * k + 1), 'same') > 0
    g = np.convolve(ab.astype(float), np.hanning(13) / np.hanning(13).sum(), 'same'); x = x * np.interp(np.arange(len(x)), np.arange(len(g)) * 441, g).astype('f4'); r = np.sqrt((e[ac] ** 2).mean()); x = x * (10 ** (-20 / 20) / r); p = np.abs(x).max()
    return np.tanh(x / .9) * .9 if p > .9 else x
def final(x):
    """Dónde empieza la última palabra que dura: ahí va el eco."""
    e = energia(x); a = np.flatnonzero(e > np.percentile(e, 95) * .15)
    if not len(a): return None
    f = a[-1]; i = f
    while i > 0 and f - i < 70 and e[i] > e[max(0, f - 60):f + 1].max() * .22: i -= 1
    return i * .01
def dobla(x, c, ms):
    """El doblado de toda la vida: lo mismo, c centésimas arriba o abajo y ms tarde. Se lee a otra velocidad, volviendo al sitio cada 50 ms con dos lectores que se funden."""
    n = len(x); i = np.arange(n); L = .05 * SR; y = np.zeros(n, 'f4')
    for fase in (0, .5): k = (i / L + fase) % 1; y += np.interp(i + (k - .5) * L * (2 ** (c / 1200) - 1) - ms * SR / 1000, i, x, left=0, right=0) * np.sin(np.pi * k) ** 2
    return y.astype('f4')
if __name__ == '__main__':
    J = json.load(open(sys.argv[1])); T = json.load(open(sys.argv[2])); S = sys.argv[3]; pl = J['plan']; bpm = J['P']['bpm']; ini = pl[0]['at']; fin = max(z['at'] + z['c'] * 240 / bpm for z in pl) + .5; n = int((fin - ini) * SR); V = np.zeros(n, 'f4'); I = V.copy(); D = V.copy(); N = []
    for k, z in enumerate(pl):
        x = limpia(lee(T[str(k)])); a = int(round((z['at'] - ini) * SR)); x = x[:min(len(x), n - a)]; f = int(.03 * SR); x[-f:] *= np.linspace(1, 0, f); V[a:a + len(x)] += x; e = final(x)
        if e is not None: N.append(dict(t=round(z['at'] + e + .03, 3), F=[0]))
        if z['coro'] or z['canta']: q = .5 if z['coro'] else .22; I[a:a + len(x)] += dobla(x, -9, 21)[:len(x)] * q; D[a:a + len(x)] += dobla(x, 9, 29)[:len(x)] * q
    sf.write(S + '-voz.flac', V, SR); sf.write(S + '-dob.flac', np.stack([I, D], 1), SR); json.dump(dict(ini=ini, notas=N), open(S + '-notas.json', 'w')); print(S, round(n / SR, 1), 's', [round(q['t'], 1) for q in N])
