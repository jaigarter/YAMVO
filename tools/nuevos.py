#!/usr/bin/env python3
"""Mete material nuevo en el banco ya montado y le hace sitio: python3 tools/nuevos.py CARPETA MIB sobra.json
CARPETA/mr tiene los packs bajados. Primero salen los archivos de sobra.json (los que no usa ninguna canción guardada); luego entran instrumentos, una batería y los loops que pasan la medida:
afinados con La = 440, sin agudos que piten, sin repetir la misma frase en otro tono, y repartidos entre packs hasta llenar los MiB que se digan."""
import collections, glob, json, os, re, sys
from multiprocessing import Pool
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import banco
from banco import SR, lee, db, rms, golpe, octava, pc, hecho, empaqueta, papel_de
from centesimas import mide, MUDO
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# código, nombre, grupo
PK = {'ar': ('Arpegios de sinte', 'Techno'), 'sh': ('Colchones que se mueven', 'Techno'), 'sg': ('Colchones que respiran', 'Techno'), 'fm': ('Sintes FM', 'Techno'), 'um': ('Ultra mínimo', 'Techno'), 'mp': ('Clics y trocitos', 'Percusión'), 'ta': ('Tambores de tribu', 'Percusión'), 'wv': ('Wavedrum', 'Percusión'), 'wm': ('Kalimba, udu y bodhrán', 'Percusión'),
      'tk': ('Bases de tema', 'House'), 'tf': ('Baterías de techno', 'Techno'), 'dd': ('Dub profundo', 'Techno'), 'uc': ('De incógnito', 'Hip hop'), 'lk': ('Salón de los 60', 'Soul y funk'), 'co': ('Chillout', 'House'), 'mb': ('Modular', 'Techno'), 'na': ('Ambiente 90', 'Techno'), 'aq': ('Circuito analógico', 'Hip hop'), 'dp': ('Dream pop', 'Hip hop'), 'es': ('Sintes esenciales', 'House'), 'tr': ('Subs', 'Bajos')}
# pack: código y [(expresión, papel, cuántos)]. El orden manda si falta sitio
Q = [
 ('ultimate-arps', 'ar', [(r'Arps/Juno-60_Arp\d', 'sinte', 12), (r'Arps/VirusB_Arp', 'sinte', 10), (r'Arps/MiniBrute_Arp_Moog', 'sinte', 7), (r'Arps/Pulse_Arp', 'sinte', 6), (r'Arps/SH.*_Arp', 'sinte', 5), (r'Arps/Juno.*(mod|Reverb)', 'sinte', 6), (r'Arps/(DE|Super)', 'sinte', 6)]),
 ('shimmer-and-sparkle', 'sh', [(r'125bpm/SaS_MovingPad', 'pad', 10), (r'125bpm/SaS_Arp', 'sinte', 9)]),
 ('sidechained', 'sg', [(r'12[05]bpm/GnS_Pad.*[_-][ACDEG]\.', 'pad', 14), (r'12[05]bpm/GnS_Atmos', 'textura', 5)]),
 ('fm-synth', 'fm', [(r'(120|125)bpm/', 'sinte', 9)]),
 ('ultra-minimal', 'um', [(r'(120|110)bpm.*Bass', 'bajo', 4), (r'(120|110)bpm.*Arp', 'sinte', 5), (r'(120|110)bpm.*Beat', 'perc', 8)]),
 ('minimal-percussion', 'mp', [(r'Rhythmic Loops/(120|125)bpm', 'perc', 22)]),
 ('tribal-adventures', 'ta', [(r'(120|125)bpm/Drum Mixes', 'perc', 14), (r'(120|125)bpm/Indiv', 'perc', 10)]),
 ('wavedrum', 'wv', [(r'(120|90)BPM', 'perc', 22)]),
 ('world-music', 'wm', [(r'Thumb_Piano.*(120|100|90)BPM', 'sinte', 9), (r'(Udu|Bodhran).*(120|100|90)BPM', 'perc', 18)]),
 ('track-builders', 'tk', [(r'(108|112|124|85)bpm/TBs_(Beat|Drums)', 'bateria', 8), (r'(108|112|124|85)bpm/TBs_.*Perc', 'perc', 8), (r'(108|112|124|85)bpm/TBs_Bass', 'bajo', 7), (r'(108|112|124|85)bpm/TBs_(Pad|Arp|Elec|Lead|SynthLead|Reverse|Clav|Organ)', 'sinte', 16)]),
 ('techno-drum-fx', 'tf', [(r'12[0-8]BPM\((Drums_)?No_Kick|12[0-8]BPM\(Drums_No', 'tops', 8), (r'12[0-8]BPM\(Full_No_Kick', 'tops', 10), (r'12[0-6]BPM\((Drums|Full)\)', 'bateria', 8)]),
 ('undercover', 'uc', [(r'(90|100)bpm/UC_(Hardboiled|DoppelBass|BassGuit)', 'piano', 14), (r'(90|100)bpm/UC_(Gretsch|Baritone)', 'guitarra', 10), (r'(90|100)bpm/UC_(Marimb|Ferric|Dirt|Perp)', 'sinte', 14), (r'(90|100)bpm/UC_Drums', 'bateria', 12)]),
 ('loungekore', 'lk', [(r'(80|112|120)bpm/.*(Rhodes|Phased).*Lines', 'rhodes', 8), (r'(80|112|120)bpm/.*(Organ|Guitar|Elka|Pad).*Lines', 'sinte', 14), (r'(80|112|120)bpm/.*Bass.*Lines', 'bajo', 10), (r'(80|112|120)bpm/.*Beats', 'bateria', 9), (r'Percussion/Loops', 'perc', 6)]),
 ('analogue-circuit', 'aq', [(r'(85|95)bpm/Drums n Perc/AC_(Jazzy|Slack|Old|Funky)', 'bateria', 14), (r'(85|95)bpm/Instruments/AC_.*Bass', 'bajo', 6), (r'(85|95)bpm/Instruments/AC_Guit', 'guitarra', 8)]),
 ('dream-pop', 'dp', [(r'(85|104)bpm/', 'guitarra', 10)]),
 ('90s-ambient', 'na', [(r'Loops/(Arp|Pad|Delayed|Plucked|Synth|Muffled|Bass)', 'sinte', 16)]),
 ('chillout', 'co', [(r'Riffs/', 'sinte', 10), (r'Bass/Lines', 'bajo', 6)]),
 ('deep-dub', 'dd', [(r'FX/Dub_Synth|FX/Dub_Guitar_Hit', 'acorde', 14), (r'Beats/.*No_Kick', 'tops', 5)]),
 ('essential-synths', 'es', [(r'Loops/(House Piano|House Chunk|Fat Pluck|M1)', 'acorde', 14), (r'Loops/(Moog Bass|FM Bass|Classic Synth Bass)', 'bajo', 9)]),
]
# id, nombre, grupo, pack, expresión, segundos
INS = [('sno', 'Snoover, teclas de noche', 'Pianos y Rhodes', 'chillout', r'Snoover/Notes', 2.7), ('rlk', 'Rhodes de salón', 'Pianos y Rhodes', 'loungekore', r'Rhodes Piano/Multi', 3.6), ('pha', 'Piano con fase', 'Pianos y Rhodes', 'loungekore', r'Phased Piano/Multi', 3.4),
       ('jsu', 'Sub de Juno', 'Bajos', 'sub-bass', r'Multis/Juno Sub', 1.7), ('cs5', 'Sub suave CS-05', 'Bajos', 'sub-bass', r'Multis/CS-05 Soft', 3), ('sns', 'Sub con ataque', 'Bajos', 'sub-bass', r'Multis/Snappy', 2),
       ('elk', 'Elka de los 70', 'Sintes', 'loungekore', r'ElkaSynth/Multi', 3.2), ('pdl', 'Colchón de salón', 'Sintes', 'loungekore', r'Kit02.*Pad/Multi', 5), ('s1f', 'System-100 ancho', 'Sintes', 'synth', r'Roland F Multi', 3.4), ('s1a', 'System-100 suave', 'Sintes', 'synth', r'Roland A Multi', 3), ('s1d', 'System-100 lejano', 'Sintes', 'synth', r'Roland D Multi', 3.6), ('ody', 'ARP Odyssey', 'Sintes', 'synth', r'Arp D Multi', 2.2)]
NOM = [(r'^Juno 60 Arp$|Juno.*mod', 'Arpegio Juno'), (r'Juno', 'Arpegio Juno con eco'), (r'Virus', 'Arpegio Virus'), (r'Mini Brute.*(Delay|Moog)', 'Arpegio con eco Moog'), (r'Mini Brute', 'Arpegio MiniBrute'), (r'Pulse', 'Arpegio Pulse'), (r'SH.*Arp', 'Arpegio SH-101'), (r'Station', 'Arpegio Bass Station'), (r'DE Arp', 'Arpegio de madrugada'), (r'Moving Pad', 'Colchón que se mueve'), (r'Arp Org', 'Arpegio de órgano FM'), (r'Fu MPi', 'Piano FM bajito'), (r'FMArp|FM Arp', 'Arpegio FM'), (r'FMBass', 'Bajo FM'), (r'Pad DS', 'Colchón que respira'), (r'Pad (Misc|alesis|dbx)', 'Colchón que bombea'), (r'Atmos', 'Atmósfera que respira'), (r'Rooster', 'Ritmo mínimo'), (r'^Bitz|Loop Bitz', 'Clics'), (r'Heavy Pair', 'Dos tambores graves'), (r'Light Pair', 'Dos tambores ligeros'), (r'Drum Mix', 'Tribu entera'), (r'^Drum [ABC]$', 'Tambor solo'), (r'Big Hand', 'Mano grande'), (r'Djembe', 'Djembé'), (r'Caj[oó]n', 'Cajón'), (r'Okokolo', 'Okónkolo'), (r'Thumb Piano', 'Kalimba'), (r'Udu', 'Udu'), (r'Bodhran', 'Bodhrán'),
  (r'Bonus Beat', 'Ritmo de techno'), (r'No Kick', 'Techno sin bombo'), (r'Drums No', 'Platos de techno'), (r'Gretsch', 'Guitarra Gretsch'), (r'Baritone', 'Guitarra barítono'), (r'Hardboiled', 'Piano negro'), (r'Doppel', 'Contrabajo doblado'), (r'Bass Guit|Bass Guitar', 'Bajo eléctrico'), (r'Marimb', 'Marimba rara'), (r'Ferric', 'Mazas de hierro'), (r'Dirt Vibe', 'Vibráfono sucio'), (r'Perp', 'Órgano que no para'), (r'Rhodes', 'Rhodes de salón'), (r'K03Piano', 'Piano con fase'), (r'Elka', 'Elka'), (r'Organ', 'Órgano'), (r'Guitar|Guit', 'Guitarra'), (r'Funky Drums?', 'Batería funky'), (r'Jazzy Drums?', 'Batería jazz'), (r'Old Drums?', 'Batería vieja'), (r'Slack Drums?', 'Batería floja'), (r'Perc|Shaker', 'Percusión'), (r'Beat|Drums?', 'Batería'), (r'Synth Bass|Bass Synth', 'Bajo de sinte'), (r'Moog Bass', 'Bajo Moog'), (r'FM Bass', 'Bajo FM'), (r'Classic Synth Bass', 'Bajo de sinte clásico'), (r'Dubber', 'Bajo dub'), (r'Bass', 'Bajo'), (r'Starry', 'Colchón estrellado'), (r'Pad', 'Colchón'), (r'Elec Piano', 'Piano eléctrico'), (r'Reverse', 'Piano del revés'), (r'Lead', 'Solista'), (r'Clav', 'Clavinet'), (r'Snoover', 'Teclas de noche'), (r'Mell ?[oO]rgan', 'Órgano blando'), (r'Trumporgan', 'Órgano con aire'), (r'House Piano', 'Piano de house'), (r'House Chunk', 'Acorde de sinte'), (r'Fat Pluck', 'Punteo gordo'), (r'Organ M1|M1', 'Órgano M1'), (r'Dub Synth|Synth', 'Sinte dub'), (r'Delayed', 'Con eco'), (r'Plucked', 'Punteo'), (r'Muffled', 'Tapado'), (r'Arp', 'Arpegio')]
def bautiza(n): n = re.sub(r'\s*fla?c?$|\(.*', '', n); return next((t for r, t in NOM if re.search(r, n)), n)
def fila(f, k):
    n = os.path.basename(f); b = None
    for s in (n, os.path.dirname(f)):
        q = re.search(r'(\d{2,3}) ?bpm', s, re.I)
        if q: b = int(q[1]); break
    if not b:
        q = re.search(r'(?<!\d)(6[5-9]|[7-9]\d|1[0-7]\d)(?!\d)', re.sub(r'(Juno-60|SH-?\d+)', '', n)); b = int(q[1]) if q else None
    import soundfile as sf
    i = sf.info(f); d = i.frames / i.samplerate; return dict(f=f, bpm=b, d=d, beats=d * b / 60 if b else 0)
def prueba(a):
    f, k, cod, papel = a
    try:
        x = fila(f, k)
        if papel not in ('acorde', 'textura') and not (x['bpm'] and x['beats'] > 3.4): return None
        if cod == 'es': papel = 'bajo' if 'Bass' in f else papel
        if cod == 'uc' and 'Bass' in f: papel = 'bajo'
        h = hecho(((x, papel), k))
        if not h: return None
        if cod in ('mp', 'ta', 'wv', 'tf') or re.search('Udu|Bodhran', f): h['r'] = papel
        y = h['y'].mean(1); S = np.abs(np.fft.rfft(y)) ** 2; fr = np.fft.rfftfreq(len(y), 1 / SR); T = S.sum() + 1e-12; c = float((S * fr).sum() / T); alto = float(S[fr > 6000].sum() / T); h['cen'] = round(c); m = None
        if len(y) / SR > 24 or rms(h['y']) < .01: return None
        if h['r'] not in MUDO:
            m = mide(y)
            if not m: return None
            if m[1] > .35 and abs(m[0]) > 14 or m[1] < .22 or c > 2300 or alto > .03: return None
        elif c > 7000 and h['r'] != 'tops': return None
        if h['r'] == 'bajo' and S[fr < 180].sum() / T < .3: h['r'] = 'sinte'
        h['cen'], h['cent'], h['cod'], h['pack'] = round(c), m, cod, k; h['base'] = re.sub(r'[-_ ][A-G]#?m?(?=[-_ .]|$)|\d+ ?bpm|\(\d+BPM\)', '', os.path.basename(f), flags=re.I); return h
    except Exception as e: print('no se abre', f, repr(e)[:80]); return None
def instrumento(a):
    base, (id, nom, gr, k, rx, seg) = a; Z = {}
    for f in sorted(glob.glob(f'{base}/mr/{k}/**/*', recursive=True)):
        q = re.search(r'([A-G](?:#|b)?)(\d)\.\w+$', f)
        if q and re.search(rx, f): Z.setdefault(pc(q[1]) + 12 * int(q[2]) + 12, f)
    S = []; las = -9
    for n in sorted(Z):
        if n - las >= 3: S.append((n, Z[n])); las = n
    C = []; de = []
    for n, f in S:
        y = golpe(lee(f), seg, .002, -62)
        if y is None or len(y) < 6000: continue
        de.append(octava(y.mean(1), n)); mono = gr == 'Bajos' or db(rms((y[:, 0] - y[:, 1]) / 2)) < db(rms(y)) - 26; C.append(dict(n=n, y=y.mean(1, keepdims=True) if mono else y))
    o = int(np.median([d[0] for d in de])); fino = np.array([d[1] if d[0] == o else np.nan for d in de]); med = float(np.nanmedian(fino)); pk = max(np.abs(c['y']).max() for c in C)
    for c, v in zip(C, fino): c['y'] = c['y'] * (.9 / pk); c['z'] = c['n'] + o + (v if v == v and abs(v - med) < .3 else med)
    return id, nom, gr, C, [o, round(med, 2), [None if v != v else round(float(v), 2) for v in fino]]
def bateria(base):  # bombos redondos medidos uno a uno, y platos y golpes que no pinchan
    def mira(f):
        y = golpe(lee(f), 1.1, .0008, -54)
        if y is None: return None
        m = y.mean(1); S = np.abs(np.fft.rfft(m, SR)) ** 2; T = S.sum(); f0 = 30 + int(S[30:140].argmax()); cola = np.nonzero(np.abs(m) > np.abs(m).max() * .1)[0][-1] / SR
        return dict(f=f, y=y, f0=f0, cola=cola, sub=S[:120].sum() / T, clic=db(S[2000:9000].sum() / T) / 2, cen=float((S * np.arange(len(S))).sum() / T))
    G = lambda rx: [q for q in map(mira, sorted(f for f in glob.glob(f'{base}/mr/**/*', recursive=True) if os.path.isfile(f) and re.search(rx, f))) if q]
    B = [q for q in G(r'(909BD|Vermona_Kick|Jomox_Kick|Sub Kicks/(Sub|Drumbrute) Kick)') if 41 <= q['f0'] <= 62 and .22 < q['cola'] < .75 and q['sub'] > .8]; B.sort(key=lambda q: abs(q['clic'] + 22) * .1 + abs(q['cola'] - .42) * 3 + abs(q['f0'] - 51) * .09)
    K = []; us = collections.Counter()
    for q in B:
        d = os.path.dirname(q['f'])
        if us[d] < 2 and len(K) < 6: K.append(q); us[d] += 1
    print('bombos', [(os.path.basename(q['f']), q['f0'], round(q['cola'], 2), round(q['clic'], 1)) for q in K])
    def suaves(rx, n, lo, hi, cola): L = [q for q in G(rx) if lo < q['cen'] < hi and q['cola'] < cola]; L.sort(key=lambda q: q['cen']); return [L[int(i * len(L) / n)] for i in range(n)] if len(L) >= n else L
    P = [('Bombo', K), ('Palmas', suaves(r'(Drum_Hits/Clap|Gated Reverb/Clap)', 3, 700, 4500, .5)), ('Aro', suaves(r'(Jomox_Rim|Gated Reverb/Rim)', 2, 500, 3500, .3)), ('Charles', suaves(r'(Jomox_Hat|Vermona_Hat|Drum_Hits/Closedhat)', 4, 5500, 10500, .12)), ('Abierto', suaves(r'(Openhat|Vermona_Hat|Jomox_Hat)', 2, 5500, 9800, .5)[-2:]), ('Perc', suaves(r'(UM_DrumPerc_Hit[ABCDEF]|CB_HitBitz)', 8, 250, 2600, .35)), ('Tom', suaves(r'Drums as Melodies/Hits/(KixBrute|BuzzTom)', 3, 60, 200, .8)), ('Sacudir', suaves(r'(Shaker|K0\dPHit)', 2, 3000, 9500, .3))]; C = []
    for p, L in P:
        for i, q in enumerate(L): y = q['y'] * (.92 / np.abs(q['y']).max()); y = y if p in ('Palmas', 'Abierto') and db(rms((y[:, 0] - y[:, 1]) / 2)) > db(rms(y)) - 20 else y.mean(1, keepdims=True); C.append(dict(n=p + (f' {i + 1}' if len(L) > 1 else ''), p=p, y=y))
    return ['sua', 'Noche suave', C]
if __name__ == '__main__':
    base, mib, sob = sys.argv[1], float(sys.argv[2]), json.load(open(sys.argv[3])); T = []; quien = {}
    for k, cod, G in Q:
        F = sorted(f for f in glob.glob(f'{base}/mr/{k}/**/*', recursive=True) if os.path.isfile(f)); vis = set()
        for j, (rx, papel, n) in enumerate(G):
            L = [f for f in F if f not in vis and re.search(rx, f.split(f'/mr/{k}/')[1])]; L = L[::max(1, len(L) // (n * 4))]; vis.update(L)
            for f in L: T.append((f, k, cod, papel)); quien[f] = (cod, j, n)
    with Pool(4) as p: H = [h for h in p.map(prueba, T, 6) if h]; ins = p.map(instrumento, [(base, i) for i in INS], 1)
    print(len(T), 'probados,', len(H), 'pasan la medida')
    gr = collections.defaultdict(list)
    for h in H: gr[quien[h['src']][:2]].append(h)
    E = []; tam = lambda h: len(h['y']) / SR * (14500 if h['y'].shape[1] == 1 else 24500) / 1048576
    for g, L in sorted(gr.items(), key=lambda z: z[0]):
        n = quien[L[0]['src']][2]; vis = set(); V = []
        for h in L:
            if h['base'] not in vis: vis.add(h['base']); V.append(h)
        E += [(i / max(1, n), V[int(i * len(V) / min(n, len(V)))]) for i in range(min(n, len(V)))]
    json.dump([[h['cod'], h['r'], h['n'], h['bpm'], h['b'], h['root'], h['cen'], h['cent'], round(tam(h), 2), h['src']] for _, h in E], open(base + '/elegidos.json', 'w'), ensure_ascii=False)
    print('elegidos', len(E), round(sum(tam(h) for _, h in E), 1), 'MiB;', collections.Counter(h['cod'] for _, h in E)); print('instrumentos', [(i[0], len(i[3]), i[4], round(sum(tam(c) for c in i[3]), 2)) for i in ins])
    if '--mira' in sys.argv: bateria(base); sys.exit()
    E.sort(key=lambda z: z[0]); L = []; tot = 0; tope = mib - sum(sum(tam(c) for c in i[3]) for i in ins) - 1.2
    for _, h in E:
        if tot + tam(h) <= tope: L.append(h); tot += tam(h)
    os.chdir(R); assert not glob.glob('bank/n37-*'), 'ya está metido'
    s = open('bank/banco.js', encoding='utf8').read(); a = s.index('Y.BANCO = ') + 10; B = json.loads(s[a:s.rindex(';')]); so = set(sob); antes = len(B['L']); B['L'] = [x for x in B['L'] if x[8] not in so]; print('salen', antes - len(B['L']))
    for id, nom, g, C, _ in ins:
        F = empaqueta(C, 'bank', f'i-{id}-', 3e6); I = [id, nom, g, round(db(np.median([rms(c['y'][:SR]) for c in C])), 1), [[round(float(c['z']), 2), F[c['f']], round(c['at'], 5), round(c['d'], 5)] for c in C]]; j = max(i for i, x in enumerate(B['I']) if x[2] == g); B['I'].insert(j + 1, I)
    id, nom, C = bateria(base); F = empaqueta(C, 'bank', f'b-{id}-', 9e6, True); B['D'].insert(4, [id, nom, [[c['n'], c['p'], F[c['f']], round(c['at'], 5), round(c['d'], 5)] for c in C]])
    L.sort(key=lambda h: (h['cod'], h['k'], h['bpm'], h['r'])); F = []; org = {}
    for cod in sorted({h['cod'] for h in L}): G = [h for h in L if h['cod'] == cod]; F2 = empaqueta(G, 'bank', f'n37-{cod}-', 1.6e6); [h.update(arch=F2[h['f']]) for h in G]; B['packs'].insert(6, [cod, *PK[cod]])
    n = collections.Counter(); nn = collections.Counter()
    for h in L:
        h['n'] = bautiza(h['n']); nn[h['cod'], h['n']] += 1; h['n'] += f" {nn[h['cod'], h['n']]}"
        p = f"{h['cod']}.{h['r'][:4]}"; n[p] += 1; id = f'{p}{n[p]}'; org[id] = h['src'].split('/mr/')[1]; B['L'].append([id, h['n'], h['r'], h['bpm'], h['b'], h['root'], h['cr'], h['lu'], h['arch'], round(h['at'], 5), round(h['d'], 5), h['k'], h['w'], h['h']])
    vivos = {x[8] for x in B['L']} | {z[1] for i in B['I'] for z in i[4]} | {p[2] for k in B['D'] for p in k[2]}; hay = {x[0].split('.')[0] for x in B['L']}; B['packs'] = [p for p in B['packs'] if p[0] in hay]
    for f in so:
        if f not in vivos and os.path.exists('bank/' + f): os.remove('bank/' + f)
    open('bank/banco.js', 'w', encoding='utf8').write(s[:a] + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\n'); json.dump(org, open('tools/nuevos.json', 'w'), ensure_ascii=False, indent=0)
    print(len(L), 'loops nuevos;', len(B['L']), 'sonidos', len(B['I']), 'instrumentos', len(B['D']), 'baterías', round(sum(os.path.getsize('bank/' + f) for f in os.listdir('bank')) / 1048576, 1), 'MiB')
