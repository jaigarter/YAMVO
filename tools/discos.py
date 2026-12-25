#!/usr/bin/env python3
"""Lo que Yamvo añade al banco de SampleRadar: instrumentos de verdad de dominio público y discos viejos troceados.

Instrumentos (nota a nota, grabados por gente con micrófonos):
  contrabajo y saxo alto     Karoryfer Samples · CC0        github.com/sfzinstruments/karoryfer.meatbass, karoryfer.weresax
  batería de jazz            Versilian Studios · CC0        github.com/sfzinstruments/virtuosity_drums
  saxo tenor, vibráfono,
  piano de pared             Versilian VCSL · CC0           github.com/sgossner/VCSL
  trompetas, flauta, cuerdas Versilian VSCO 2 CE · CC0      github.com/sgossner/VSCO-2-CE
  piano de cola              Salamander, Alexander Holm · CC BY 3.0   github.com/sfzinstruments/SalamanderGrandPiano
Discos: los trozos están en discos.json (de qué grabación, qué segundos y qué papel).

Uso: python3 tools/discos.py CARPETA SALIDA [inst|bat|discos]   (CARPETA/lib con los instrumentos y CARPETA/corte con los discos ya cortados)"""
import glob, json, os, re, sys
import numpy as np
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import SR, lee, db, rms, golpe, octava, empaqueta, pc, croma, armonia, ritmo, onda

# (id, nombre, grupo, [(patrón, desde, hasta)], segundos, cada cuántas notas, mono)
IN = [
 ('con', 'Contrabajo', 'Bajos', ['karoryfer.meatbass/Samples/pizz/*_vl3_rr1.wav'], 3.2, 3, 1),
 ('pia', 'Piano de cola', 'Pianos y Rhodes', ['SalamanderGrandPiano/Samples/*v10.flac'], 7, 3, 0),
 ('par', 'Piano de pared', 'Pianos y Rhodes', ['VCSL/Chordophones/Zithers/Upright Piano, Yamaha/Sustains/*_vl2_rr1.wav'], 5, 3, 0),
 ('vib', 'Vibráfono', 'Guitarras y mazas', ['VCSL/Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/*_v2_rr1_Main.wav'], 5, 3, 0),
 ('ten', 'Saxo tenor', 'Vientos y cuerdas', ['VCSL/Aerophones/Reed Aerophones/Tenor Saxophone/Vibrato/*.wav'], 5, 3, 1),
 ('alt', 'Saxo alto', 'Vientos y cuerdas', ['karoryfer.weresax/Samples/alto/*_f_rr1_cnd.wav'], 5, 3, 1),
 ('tps', 'Trompeta con sordina', 'Vientos y cuerdas', ['VSCO-2-CE/Brass/Trumpet/harmonM-sus/*_v3_rr1.wav'], 4, 3, 1),
 ('tpt', 'Trompeta', 'Vientos y cuerdas', ['VSCO-2-CE/Brass/Trumpet/sus/*_v1_rr1.wav'], 4, 3, 1),
 ('fla', 'Flauta', 'Vientos y cuerdas', ['VSCO-2-CE/Woodwinds/Flute/expvib/*_v1_1.wav'], 4, 3, 1),
 ('vln', 'Violines', 'Vientos y cuerdas', ['VSCO-2-CE/Strings/Violin Section/susVib/*_v1.wav'], 6, 3, 0),
 ('chl', 'Chelos', 'Vientos y cuerdas', ['VSCO-2-CE/Strings/Cello Section/susvib/*_v1_1.wav'], 6, 3, 0),
]
V = 'virtuosity_drums/Samples'  # (nombre, tipo, trozo del nombre, cerca, lejos)
BA = [('jre', 'Jazz de verdad', [('Bombo 1', 'Bombo', 'kick/{}_kick_snon_vl4_rr1', 'kickmic', .9), ('Bombo 2', 'Bombo', 'kick/{}_kick_snoff_vl4_rr2', 'kickmic', .9), ('Bombo flojo', 'Bombo', 'kick/{}_kick_snon_vl3_rr1', 'kickmic', .9), ('Caja 1', 'Caja', 'snare/{}_snare_center_vl36', 'snaremic', .6), ('Caja 2', 'Caja', 'snare/{}_snare_rimshot_vl10', 'snaremic', .5), ('Caja 3', 'Caja', 'snareoff/{}_snareoff_center_vl12', 'snaremic', .5), ('Caja floja', 'Caja', 'snare/{}_snare_center_vl13', 'snaremic', .6), ('Aro', 'Aro', 'snare/{}_snare_crossstick_vl14', 'snaremic', .5), ('Charles 1', 'Charles', 'hh/{}_hh_closed_vl3_rr1', 'oh', .5), ('Charles 2', 'Charles', 'hh/{}_hh_closed_vl4_rr1', 'oh', .5), ('Charles pie', 'Charles', 'hh/{}_hh_pedal_vl3_rr1', 'oh', .5), ('Medio abierto', 'Abierto', 'hh/{}_hh_half_vl3_rr1', 'oh', .5), ('Abierto', 'Abierto', 'hh/{}_hh_open_vl3_rr1', 'oh', .5), ('Ride', 'Plato', 'ride/{}_ride_ride_vl2_rr1', 'oh', .7), ('Campana', 'Plato', 'ride/{}_ride_bell_vl2_rr1', 'oh', .7), ('Plato', 'Plato', 'crash/{}_crash_crash_vl2_rr1', 'oh', .7)])]

def nota(f):
    q = re.search(r'(?:^|[_ ])([A-Ga-g](?:#|b)?)(\d)(?=[v_.])', os.path.basename(f)); return pc(q[1]) + 12 * int(q[2]) + 12
def fina(m, n):  # desafinación real en semitonos: por autocorrelación, que no se deja engañar por los parciales
    t = 440 * 2 ** ((n - 69) / 12); x = m[int(.12 * SR):int(.62 * SR)]; k = len(x); w = np.hanning(k); A = np.fft.irfft(np.abs(np.fft.rfft((x - x.mean()) * w, 4 * k)) ** 2); W = np.fft.irfft(np.abs(np.fft.rfft(w, 4 * k)) ** 2); A = A / np.maximum(W, W[0] * 1e-3)
    a, b = int(SR / t / 1.07), int(SR / t * 1.07) + 2; j = a + int(A[a:b].argmax()); p, q, r = A[j - 1:j + 2]; j += .5 * (p - r) / (p - 2 * q + r + 1e-12); return float(np.clip(12 * np.log2(SR / j / t), -.6, .6))
def inst(a):
    (id, nom, gr, pats, seg, cada, mono), L, sal = a; Z = {}
    for p in pats:
        for f in sorted(glob.glob(os.path.join(L, p))): Z.setdefault(nota(f), f)
    S = []; las = -9
    for n, f in sorted(Z.items()):
        if n - las >= cada: S.append((n, f)); las = n
    C = []; de = []
    for n, f in S:
        y = golpe(lee(f), seg, .002, -60)
        if y is None: continue
        o = octava(y.mean(1), n); de.append(o); C.append(dict(n=n, y=y.mean(1, keepdims=True) if mono else y))
    o = int(np.median([d[0] for d in de])); pk = max(np.abs(c['y']).max() for c in C)
    # cada nota al mismo nivel: quien grabó no siempre pulsó igual
    m = float(np.median([db(rms(c['y'][:SR])) for c in C]))
    for c in C: c['y'] = c['y'] * 10 ** (np.clip(m - db(rms(c['y'][:SR])), -5, 5) * .7 / 20)
    pk = max(np.abs(c['y']).max() for c in C)
    for c in C: c['y'] = c['y'] * (.9 / pk)
    F = empaqueta(C, sal, f'i-{id}-', 3e6)
    return [id, nom, gr, round(db(np.median([rms(c['y'][:SR]) for c in C])), 1), [[round(c['n'] + o + (0 if id in ('pia', 'par', 'vib') else fina(c['y'].mean(1), c['n'] + o)), 2), F[c['f']], round(c['at'], 5), round(c['d'], 5)] for c, d in zip(C, de)]], [o, [round(float(d[1]), 2) for d in de], ''.join(str(d[0] // 12) for d in de)]
def bat(a):
    (id, nom, L), R, sal = a; C = []
    for n, t, f, mic, g in L:
        lz = lambda m: lee(glob.glob(f'{R}/{V}/{m}/{f.format(m)}.flac')[0]); x, y = lz('mid'), lz(mic); k = min(len(x), len(y)); z = golpe(x[:k] + g * y[:k], 2.6 if t == 'Plato' else 1.4 if t == 'Abierto' else .8)
        z = z * (.92 / np.abs(z).max()); C.append(dict(n=n, p=t, y=z if t in ('Plato', 'Abierto') else z.mean(1, keepdims=True)))
    F = empaqueta(C, sal, f'b-{id}-', 9e6, True); return [id, nom, [[c['n'], c['p'], F[c['f']], round(c['at'], 5), round(c['d'], 5)] for c in C]]

if __name__ == '__main__':
    B, S = sys.argv[1:3]; q = sys.argv[3] if len(sys.argv) > 3 else 'inst,bat,discos'; O = json.load(open(B + '/mas.json')) if os.path.exists(B + '/mas.json') else {}
    with Pool(4) as p:
        if 'inst' in q:
            r = p.map(inst, [(i, B + '/lib/dat', S) for i in IN], 1); O['I'] = [i for i, _ in r]
            for i, o in r: print(i[0], len(i[4]), 'notas', i[4][0][0], '-', i[4][-1][0], i[3], 'dB', *o)
        if 'bat' in q: O['D'] = [bat((b, B + '/lib/dat', S)) for b in BA]
    json.dump(O, open(B + '/mas.json', 'w'), ensure_ascii=False)
