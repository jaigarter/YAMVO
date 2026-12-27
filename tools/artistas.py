#!/usr/bin/env python3
"""Mete en el banco loops de artistas (Freesound Loop Dataset) y los de la fábrica: python3 tools/artistas.py tools/artistas.json CARPETA_WAV FICHAS_FREESOUND.json CARPETA_FABRICA

artistas.json: { packs: [[código, nombre, familia]], loops: [[id de Freesound, pack, papel, nombre, bpm, desde qué compás, cuántos compases, ms que va tarde]], fabrica: [[sesión, nombre]] }
De cada loop se coge la ventana pedida, se pone en la rejilla, se afina a 440 si se va y se cierra sin costura. La fábrica entra como familia: teclas A, teclas B y su bajo."""
import json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banco import SR, lee, db, rms, croma, onda, armonia, ritmo, empaqueta
j, wav, fs, fab = sys.argv[1:5]; J = json.load(open(j)); FS = json.load(open(fs)); s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); COD = {p[0] for p in J['packs']}
MUDO = {'bateria', 'tops', 'perc'}; n = {}; C = []; FI = {}; FAM = []
def ventana(x, bpm, de, c, tarde):  # la vuelta exacta, con un fundido corto con lo que sonaba justo antes para que cierre
    L = int(round(c * 240 / bpm * SR)); i = int(round((de * 240 / bpm + tarde / 1000) * SR)); y = np.zeros((L, 2), 'float32'); z = x[max(0, i):i + L]; y[:len(z)] = z; f = int(.02 * SR); r = np.linspace(0, 1, f)[:, None]
    if len(z) < L:  # se quedó corto por el recolocado: lo que falta es el principio
        q = min(L - len(z), max(0, i)); y[len(z):len(z) + q] = x[:q]
    if i > f: y[-f:] = y[-f:] * np.sqrt(1 - r) + x[i - f:i] * np.sqrt(r)
    return y
def afina(y):  # en qué fracción de semitono está
    m = y.mean(1); S = np.abs(np.fft.rfft(m[:1 << 19] * np.hanning(min(len(m), 1 << 19)))); f = np.fft.rfftfreq(min(len(m), 1 << 19), 1 / SR); k = np.nonzero((f > 110) & (f < 2000) & (S > S.max() * .06))[0]; k = k[(S[k] > S[k - 1]) & (S[k] >= S[np.minimum(k + 1, len(S) - 1)])]
    if len(k) < 3: return 0
    p = 69 + 12 * np.log2(f[k] / 440); z = (S[k] * np.exp(2j * np.pi * p)).sum() / S[k].sum(); return float(np.angle(z)) / 2 / np.pi if abs(z) > .55 else 0
def mete(y, pack, rol, nom, bpm, c, lote=''):
    p = f'{pack}.{rol[:4]}'; n[p] = n.get(p, 0) + 1; y = y - y.mean(0); y = y * 10 ** ((-15.5 - db(rms(y))) / 20); pk = np.abs(y).max(); y = y * min(1, .94 / pk); mono = db(rms((y[:, 0] - y[:, 1]) / 2)) < db(rms(y)) - 30; y = y.astype('float32')
    C.append(dict(id=f'{p}{n[p]}', n=nom, r=rol, bpm=bpm, b=c * 4, root=-1, cr='' if rol in MUDO else croma(y), lu=round(db(rms(y)), 1), k=lote, w=onda(y), h=ritmo(y, c * 4) if rol in MUDO else armonia(y, c * 4), y=y.mean(1, keepdims=True) if mono else y)); return C[-1]['id']
for id, pack, rol, nom, bpm, de, c, tarde in J['loops']:
    f = next(f for f in os.listdir(wav) if f.startswith(f'{id}_')); x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{wav}/{f}', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').reshape(-1, 2); y = ventana(x, bpm, de, c, tarde); d = 0
    if rol not in MUDO:
        d = afina(y)
        if abs(d) > .07: k = 2 ** (-d / 12); m = len(y); t = np.arange(m) * k; src = np.concatenate([y, y[:4000]]); y = np.stack([np.interp(np.arange(int(m / k)) * k, np.arange(len(src)), src[:, q]) for q in (0, 1)], 1); bpm = round(bpm * k, 2)  # como en una cinta: tono y velocidad
    i = mete(y, pack, rol, nom, bpm, c); q = FS[str(id)]; FI[i] = [q['username'], re.sub(r'https?://creativecommons.org/', '', q['license']).strip('/'), f'https://freesound.org/s/{id}/', q['name']]; print(i, nom, bpm, c, 'desafinado %.2f' % d if d else '')
for ses, nom in J.get('fabrica', []):
    import soundfile as sf
    Q = json.load(open(f'{fab}/{ses}.json')); rol = 'piano' if Q['ins'] == 'par' else 'rhodes'; ids = [mete(sf.read(f'{fab}/{ses}-{q}.wav', dtype='float32')[0], 'ym', r, nom + t, Q['bpm'], 4) for q, r, t in (('a', rol, ', A'), ('b', rol, ', B'), ('bajo', 'bajo', ', bajo'))]
    FAM.append(ids); [FI.__setitem__(i, ['Yamvo', 'propio', '', f"{Q['ins']} {Q['bajo']} {Q['capa']}", Q['key']]) for i in ids]; print(*ids, nom, Q['bpm'], Q['key'])
for f in os.listdir('bank'):
    if re.match(r'(fr|ym)-\d', f): os.remove('bank/' + f)
F1 = [c for c in C if not c['id'].startswith('ym.')]; F2 = [c for c in C if c['id'].startswith('ym.')]; A = empaqueta(F1, 'bank', 'fr-', 2e6); Z = empaqueta(F2, 'bank', 'ym-', 2e6) if F2 else []
B['L'] = [l for l in B['L'] if l[0].split('.')[0] not in COD] + [[c['id'], c['n'], c['r'], c['bpm'], c['b'], c['root'], c['cr'], c['lu'], G[c['f']], round(c['at'], 5), round(c['d'], 5), c['k'], c['w'], c['h']] for K, G in ((F1, A), (F2, Z)) for c in K]; B['packs'] = J['packs'] + [p for p in B['packs'] if p[0] not in COD]
open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + s[s.rindex(';'):]); json.dump(FI, open('tools/autores.json', 'w'), ensure_ascii=False, indent=0)
g = re.sub(r'\nY.PROPIOS = .*', '', open('js/familias.js', encoding='utf8').read()); g = '\n'.join(l for l in g.split('\n') if not l.startswith('  "ym.')); k = g.index('Y.FAMILIAS = [') + 14; open('js/familias.js', 'w', encoding='utf8').write(g[:k] + ''.join(f'\n  "{" ".join(q)}",' for q in FAM) + g[k:].rstrip() + "\nY.PROPIOS = '" + ' '.join(f'{i}:{FI[i][4]}' for q in FAM for i in q[:2]) + "';\n")
print(len(C), 'loops', round(sum(os.path.getsize('bank/' + f) for f in A + Z) / 1048576, 1), 'MiB', A, Z)
