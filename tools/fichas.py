#!/usr/bin/env python3
"""La ficha de cada sonido: quién lo hizo, con qué licencia, en qué canciones de la criba suena y si se puede repartir dentro de una app.
    python3 tools/fichas.py            escribe tools/fichas.json
Semáforo: verde = se puede repartir; ámbar = se puede, con una condición; rojo = solo dentro de una canción terminada, no como sonido suelto."""
import base64, collections, gzip, json, re
def trae(f, k): s = open(f, encoding='utf8').read(); return json.JSONDecoder().raw_decode(s[s.index(k) + len(k):].lstrip())[0]
B = trae('bank/banco.js', 'Y.BANCO = '); ID = trae('js/ideas.js', 'Y.IDEAS = ')
SR = ('MusicRadar, SampleRadar', 'Libre de derechos en tu música; prohibido redistribuir las muestras', 'rojo', 'https://www.musicradar.com/news/tech/free-music-samples-royalty-free-loops-hits-and-multis-to-download')
CC0 = ('Karoryfer Samples y Versilian Studios', 'CC0', 'verde', 'https://github.com/sfzinstruments')
IOWA = ('Universidad de Iowa, Lawrence Fritts', 'Sin restricciones', 'verde', 'https://theremin.music.uiowa.edu/')
PACK = {'ds': ('Bandas de jazz de la Fuerza Aérea de EE. UU. y NORAD', 'Grabación federal, dominio público en EE. UU.; la composición puede tener dueño', 'ámbar', ''), 'sv': ('Producer Space', 'CC0', 'verde', 'https://producerspace.com/'), 'cv': ('Yamvo, con el modelo ACE-Step 1.5', 'MIT', 'verde', 'https://github.com/ace-step/ACE-Step-1.5')}
AU = json.load(open('tools/autores.json', encoding='utf8')); VP = {**json.load(open('tools/gente_fichas.json', encoding='utf8')), **json.load(open('tools/habladas_fichas.json', encoding='utf8'))}
def loop(id):
    if id in VP: return VP[id]
    if id not in AU: return PACK.get(id.split('.')[0], SR)
    a, l, u = AU[id][:3]
    return ('Yamvo, con el Rhodes de Jeff Learman (CC BY)', 'Propio; citar el Rhodes', 'ámbar', 'https://github.com/sfzinstruments/jlearman.jRhodes3d') if a == 'Yamvo' else (a, 'CC0', 'verde', u) if 'zero' in l else (a, 'CC BY ' + l.split('/')[-1], 'ámbar', u)
INST = {'pia': ('Alexander Holm, Salamander', 'CC BY 3.0', 'ámbar', 'https://github.com/sfzinstruments/SalamanderGrandPiano'), 'r77': ('Jeff Learman, jRhodes3d', 'CC BY', 'ámbar', 'https://github.com/sfzinstruments/jlearman.jRhodes3d'), 'wur': ('Greg Sullivan, E-Pianos', 'CC BY 3.0', 'ámbar', 'https://github.com/sfzinstruments/GregSullivan.E-Pianos'), **{k: IOWA for k in ('cb2', 'fal', 'fba', 'cba', 'sax')}, **{k: CC0 for k in ('par', 'con', 'ten', 'alt', 'tps', 'tpt', 'fla', 'vln', 'chl', 'vib')}}
USO = collections.defaultdict(set)
for i in ID:
    P = json.loads(gzip.decompress(base64.b64decode(i['z'])))
    for t in P['tr']:
        if t.get('snd') and t['snd'].get('id'): USO[('k:' if t['snd']['t'] == 'k' else 'i:') + t['snd']['id']].add(P['name'])
        for c in t['cl']:
            if c.get('src'): USO[c['src']].add(P['name'])
O = []
def pon(id, n, tipo, q): O.append(dict(id=id, n=n, tipo=tipo, autor=q[0], licencia=q[1], reparto=q[2], fuente=q[3], canciones=sorted(USO.get(id, ()))))
for x in B['L']: pon(x[0], x[1], 'loop', loop(x[0]))
for x in B['I']: pon('i:' + x[0], x[1], 'instrumento', INST.get(x[0], SR))
for x in B['D']: pon('k:' + x[0], x[1], 'batería', CC0 if x[0] == 'jre' else SR)
open('tools/fichas.json', 'w', encoding='utf8').write('[\n' + ',\n'.join(json.dumps(o, ensure_ascii=False) for o in O) + '\n]\n'); T = collections.Counter(o['reparto'] for o in O); U = collections.Counter(o['reparto'] for o in O if o['canciones']); print(len(O), 'sonidos', dict(T), '· en las canciones de la criba', dict(U))
