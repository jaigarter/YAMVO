#!/usr/bin/env python3
"""Construye lib/ (la biblioteca de sonidos) a partir de fuentes libres clonadas en local.
Uso: build-lib.py <carpeta con los clones>   Necesita ffmpeg y numpy.
Fuentes: AKWF-FREE (CC0), VCSL (CC0), samples de Sonic Pi (CC0), FluidR3 GM vía midi-js-soundfonts (CC BY 3.0)."""
import sys, os, re, glob, json, subprocess, struct
from concurrent.futures import ThreadPoolExecutor
import numpy as np
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lib'); SR = 44100
A, M, V, S = [os.path.join(SRC, x) for x in ('kristofferkarlaxelekstrand/akwf-free', 'gleitz/midi-js-soundfonts', 'sgossner/vcsl', 'sonic-pi-net/sonic-pi/etc/samples')]
for d in ('gm', 'one'): os.makedirs(f'{OUT}/{d}', exist_ok=True)

def dec(f, ch=1, sr=SR):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', str(ch), '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(r, '<f4').astype(np.float64)
def enc(x, kb=112, ch=1):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'libmp3lame', '-q:a', '6' if kb < 97 and ch == 1 else '3', '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', '-'], input=x.astype('<f4').tobytes(), capture_output=True)
    return p.stdout
def trim(x, mx, peak=.89):
    pk = np.abs(x).max() if len(x) else 0
    if pk < .008: return None
    on = np.argmax(np.abs(x) > pk * .03); x = x[max(0, on - 40):]
    env = np.convolve(np.abs(x[::32]), np.ones(32) / 32, 'same'); live = np.nonzero(env > pk * .004)[0]
    x = x[:min(len(x), int(mx * SR), (live[-1] + 32) * 32 if len(live) else len(x))].copy()
    if len(x) < 600: return None
    f = min(len(x) // 3, int(.08 * SR)); x[-f:] *= np.linspace(1, 0, f) ** 2
    return x * peak / np.abs(x).max()
def pack(path, items):
    """items: [(meta, bytes)] -> archivo y [[meta, inicio, largo]]"""
    off, idx = 0, []
    with open(path, 'wb') as h:
        for meta, b in items: h.write(b); idx.append([*meta, off, len(b)]); off += len(b)
    return idx
pool = ThreadPoolExecutor(4); LIB = {}

# 1. Ondas de un ciclo: 256 puntos, 16 bits, todas en un WAV
WN = dict(aguitar='Guitarra acústica', altosax='Saxo alto', birds='Pájaro', bitreduced='Bits', bw_blended='Mezcla', bw_perfectwaves='Pura', bw_saw='Sierra', bw_sawbright='Sierra brillante', bw_sawgap='Sierra hueca', bw_sawrounded='Sierra suave', bw_sin='Seno', bw_squ='Cuadrada', bw_squrounded='Cuadrada suave', bw_tri='Triángulo', c604='C604', cello='Chelo', clarinett='Clarinete', clavinet='Clavinet', dbass='Contrabajo', distorted='Distorsión', ebass='Bajo eléctrico', eguitar='Guitarra eléctrica', eorgan='Órgano', epiano='Piano eléctrico', flute='Flauta', fmsynth='FM', granular='Granular', hdrawn='Dibujada', hvoice='Voz humana', linear='Lineal', oboe='Oboe', oscchip='Chip', overtone='Armónicos', piano='Piano', pluckalgo='Pulsada', raw='Cruda', sinharm='Aditiva', snippets='Recorte', stereo='Ancha', stringbox='Caja de cuerda', symetric='Simétrica', theremin='Theremín', vgame='Videojuego', vgamebasic='Consola', violin='Violín')
waves, names = [], []
def wave(f):
    x = dec(f)
    if len(x) < 100: return None
    F = np.fft.rfft(x); F[0] = 0; G = np.zeros(129, complex); n = min(110, len(F)); G[:n] = F[:n]; y = np.fft.irfft(G, 256)
    return y / (np.abs(y).max() or 1)
groups = {}
for f in sorted(glob.glob(f'{A}/AKWF/*/*.wav')):
    g = os.path.basename(os.path.dirname(f))[5:]; groups.setdefault('Colección' if g[0] == '0' else WN.get(g, g), []).append(f)
n = 0; LIB['waves'] = []
for g, fs in groups.items():
    ws = [w for w in pool.map(wave, fs) if w is not None and np.abs(w).max() > .5]
    waves += ws; LIB['waves'].append([g, n, len(ws)]); n += len(ws)
pcm = (np.concatenate(waves) * 32767).astype('<i2').tobytes()
open(f'{OUT}/waves.wav', 'wb').write(b'RIFF' + struct.pack('<I', 36 + len(pcm)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, SR, SR * 2, 2, 16) + b'data' + struct.pack('<I', len(pcm)) + pcm)
print('ondas', n, flush=True)

# 2. Instrumentos grabados (General MIDI)
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
GM = [l.split('|') for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gm.txt'), encoding='utf8').read().split('\n') if l]
LIB['inst'] = []
def gm(row):
    slug, name, cat = row; it = []
    for nt, m in [('G1', 31), ('E2', 40), ('C3', 48), ('Gb3', 54), ('C4', 60), ('Gb4', 66), ('Db5', 73), ('A5', 81)]:
        f = f'{M}/FluidR3_GM/{slug}-mp3/{nt}.mp3'
        if not os.path.exists(f): continue
        x = dec(f); x = trim(x, 2.8, min(.89, np.abs(x).max() if len(x) else 0))
        if x is not None: it.append(((m,), enc(x, 96)))
    return slug, name, cat, it
for slug, name, cat, it in pool.map(gm, GM):
    if len(it) > 3: LIB['inst'].append([slug, name, cat, pack(f'{OUT}/gm/{slug}.mp3', it)])
    else: print('sin muestras', slug)

# 3. Instrumentos grabados (VCSL)
def f0(x):
    x = x[2000:2000 + 16384]
    if len(x) < 8192: return 0
    x = x - x.mean(); F = np.fft.rfft(x * np.hanning(len(x)), 65536); r = np.fft.irfft(np.abs(F) ** 2)[:3000]
    lo = 15; d = np.argmax(r < 0) or lo; k = max(lo, d) + np.argmax(r[max(lo, d):2500]); return SR / k if r[k] > .3 * r[0] else 0
def vc(row):
    slug, name, cat, path = row; cand = {}
    for f in glob.glob(f'{V}/{path}/**/*.wav', recursive=True):
        t = re.search(r'(?:^|[_\- ])([A-Ga-g])([#sb]?)(-?\d)(?=[_\-. ]|$)', os.path.basename(f))
        if t: cand.setdefault(12 + NOTE[t[1].upper()] + {'#': 1, 's': 1, 'b': -1, '': 0}[t[2]] + 12 * int(t[3]), []).append(f)
    ks = sorted(cand)
    if len(ks) < 4: return slug, name, cat, []
    pick = sorted({ks[round(i * (len(ks) - 1) / 8)] for i in range(9)}); xs = []
    for k in pick:
        best = max((dec(f) for f in sorted(cand[k])[-3:]), key=lambda x: np.abs(x).max()); xs.append((k, trim(best, 2.8)))
    sh = [12 * round((69 + 12 * np.log2(h / 440) - k) / 12) for k, x in xs if x is not None for h in [f0(x)] if h]
    sh = int(np.median(sh)) if sh else 0; sh = 12 * round(sh / 12)
    return slug, name, cat, [((k + sh,), enc(x, 96)) for k, x in xs if x is not None]
VC = [('tx_fm', 'Piano FM TX81Z', 'Teclas', 'Electrophones/TX81Z/FM Piano'), ('tx_p1', 'Piano 1 TX81Z', 'Teclas', 'Electrophones/TX81Z/Piano 1'), ('tx_clavi', 'Clavisynth TX81Z', 'Teclas', 'Electrophones/TX81Z/Clavisynth'),
      ('v_kalimba', 'Kalimba de Kenia', 'Mundo', 'Idiophones/Plucked Idiophones/Kalimba, Kenya'), ('v_mbira', 'Mbira', 'Mundo', 'Idiophones/Plucked Idiophones/Mbira dzaVadzimu Nyamaropa, Zimbabwe, Low B'),
      ('v_nyunga', 'Nyunga Nyunga', 'Mundo', 'Idiophones/Plucked Idiophones/Nyunga Nyunga, Mozambique, Low F'), ('v_balafon', 'Balafón', 'Mundo', 'Idiophones/Struck Idiophones/Balafon'), ('v_marimba', 'Marimba de concierto', 'Mazas', 'Idiophones/Struck Idiophones/Marimba'),
      ('v_vibes', 'Vibráfono de concierto', 'Mazas', 'Idiophones/Struck Idiophones/Vibraphone'), ('v_chimes', 'Campanillas de mano', 'Mazas', 'Idiophones/Struck Idiophones/Hand Chimes'),
      ('v_glass', 'Copas de cristal', 'Colchones', 'Idiophones/Friction Idiophones/Wine Glasses'), ('v_dan', 'Dan Tranh', 'Mundo', 'Chordophones/Zithers/Dan Tranh'), ('v_strum', 'Strumstick', 'Mundo', 'Chordophones/Composite Chordophones/Strumstick'),
      ('v_organ', 'Órgano renacentista', 'Órganos', 'Aerophones/Edge-blown Aerophones/Renaissance Organ'), ('v_sax', 'Saxo tenor corto', 'Viento', 'Aerophones/Reed Aerophones/Tenor Saxophone')]
for slug, name, cat, it in pool.map(vc, VC):
    print(slug, [i[0][0] for i in it])
    if len(it) > 3: LIB['inst'].append([slug, name, cat, pack(f'{OUT}/gm/{slug}.mp3', it)])
print('instrumentos', len(LIB['inst']), flush=True)

# 4. Golpes, texturas y bucles
G = {k: [] for k in ('kick', 'snare', 'clap', 'hat', 'shaker', 'perc', 'fx', 'loop')}
def sp(pat, g, mx, name=None):
    for f in sorted(glob.glob(f'{S}/{pat}.flac')):
        b = os.path.basename(f)[:-5]; G[g].append((name or b.split('_', 1)[1].replace('_', ' ').capitalize(), f, mx))
sp('bd_*', 'kick', .9); sp('drum_bass_*', 'kick', .8, 'Bombo acústico'); sp('drum_heavy_kick', 'kick', .8, 'Heavy'); sp('elec_*_kick', 'kick', .8)
sp('sn_*', 'snare', .8); sp('drum_snare_*', 'snare', .8, 'Caja acústica'); sp('elec_*snare', 'snare', .8); sp('perc_snap*', 'clap', .5, 'Chasquido')
sp('hat_*', 'hat', .8); sp('drum_cymbal_[cop]*', 'hat', 1, 'Charles acústico')
for x in ('tabla_*', 'tbd_perc_*', 'elec_[bcptw]*', 'elec_fuzz*', 'elec_flip', 'glitch_perc*', 'drum_tom_*', 'drum_cowbell', 'perc_bell*', 'perc_till', 'perc_door'): sp(x, 'perc', 1)
for x in ('ambi_*', 'vinyl_*', 'misc_c*', 'glitch_[br]*', 'mehackit_*', 'perc_swoosh', 'perc_swash', 'perc_impact*', 'tbd_pad*', 'tbd_vox*', 'tbd_voc*', 'guit_*', 'bass_*', 'drum_splash*', 'ride_*'): sp(x, 'fx', 4)
sp('loop_*', 'loop', 9); sp('arovane_*', 'loop', 9); sp('tbd_fxbed*', 'loop', 9)
ST = 'Idiophones/Struck Idiophones/'; ME = 'Membranophones/Struck Membranophones/'
for path, name, g, mx in [(ME + 'Bass Drum 1', 'Gran cassa', 'kick', .9), (ME + 'Bass Drum 2', 'Bombo orquestal', 'kick', .9), (ME + 'Bass Drum 3 - Legacy', 'Bombo de marcha', 'kick', .9), (ME + 'Legacy Snares', 'Caja vintage', 'snare', .6), (ME + 'Snare Drum, Modern 1', 'Caja moderna A', 'snare', .6), (ME + 'Snare Drum, Modern 2', 'Caja moderna B', 'snare', .6), (ME + 'Snare Drum, Modern 3', 'Caja moderna C', 'snare', .6), (ME + 'Snare Drum, Rope Tension', 'Caja de cuerda', 'snare', .6),
    (ST + 'Claps', 'Palmas reales', 'clap', .5), (ST + 'Slapstick', 'Látigo', 'clap', .5), (ST + 'Hi-Hat Cymbal', 'Hi-hat real', 'hat', .9), (ST + 'Tambourine*', 'Pandereta', 'hat', .5), (ST + 'Shaker*', 'Shaker', 'shaker', .4), (ST + 'Cabasa', 'Cabasa', 'shaker', .4), (ST + 'Sleigh Bells', 'Cascabeles', 'shaker', .5), (ST + 'Guiro', 'Güiro', 'shaker', .5), (ST + 'Ratchet', 'Carraca', 'shaker', .5),
    (ST + 'Agogo Bells', 'Agogó', 'perc', .8), (ST + 'Anvil', 'Yunque', 'perc', .7), (ST + 'Brake Drum', 'Tambor de freno', 'perc', .7), (ST + 'Cajon', 'Cajón', 'perc', .5), (ST + 'Claves', 'Claves', 'perc', .4), (ST + 'Cowbells', 'Cencerro', 'perc', .6), (ST + 'Flexatone', 'Flexatón', 'perc', 1), (ST + 'Slit Drum', 'Tambor de madera', 'perc', .7), (ST + 'Triangles', 'Triángulo', 'perc', 1), (ST + 'Vibraslap', 'Vibraslap', 'perc', 1.1), (ST + 'Woodblock', 'Caja china', 'perc', .4),
    (ME + 'Bongos', 'Bongó', 'perc', .6), (ME + 'Conga', 'Conga', 'perc', .7), (ME + 'Darbuka', 'Darbuka', 'perc', .6), (ME + 'Frame Drum', 'Pandero', 'perc', .8), (ME + 'Legacy Toms', 'Tom vintage', 'perc', .9), (ME + 'Tom 1', 'Tom grave', 'perc', .9), (ME + 'Tom 2', 'Tom agudo', 'perc', .9),
    (ST + 'Suspended Cymbal *', 'Plato', 'fx', 3), (ST + 'Clash Cymbals *', 'Choque de platos', 'fx', 3), (ST + 'Gong *', 'Gong', 'fx', 4), (ST + 'Bell Tree*', 'Árbol de campanas', 'fx', 3), (ST + 'Mark Trees', 'Cortinilla', 'fx', 4), (ME + '../Other Membranophones/Ocean Drum', 'Tambor de mar', 'fx', 4)]:
    for f in sorted(glob.glob(f'{V}/{path}/**/*.wav', recursive=True)): G[g].append((name, f, mx))
LIB['one'] = {}
def one(it):
    x = trim(dec(it[1]), it[2]); return None if x is None else ((it[0], round(len(x) / SR, 2)), enc(x, 112))
for g, l in G.items():
    r = [x for x in pool.map(one, l) if x]; tot, seen = {}, {}
    for (n_, d), b in r: tot[n_] = tot.get(n_, 0) + 1
    q = []
    for (n_, d), b in r: seen[n_] = seen.get(n_, 0) + 1; q.append(((f'{n_} {seen[n_]}' if tot[n_] > 1 else n_,), b))
    LIB['one'][g] = pack(f'{OUT}/one/{g}.mp3', q); print(g, len(q), flush=True)
open(f'{OUT}/index.js', 'w', encoding='utf8').write('/* Generado por tools/build-lib.py */\nwindow.Y = window.Y || {};\nY.LIB = ' + re.sub(r'\], \[', '],\n[', json.dumps(LIB, ensure_ascii=False)) + ';\n')
