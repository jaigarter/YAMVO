#!/usr/bin/env python3
"""Junta el banco de SampleRadar con lo de discos.py: quita lo que ya no se usa y añade instrumentos, batería de jazz y discos troceados.

Uso: python3 tools/junta.py BANCO.js MAS.json CARPETA_DE_ARCHIVOS bank   (BANCO.js es el índice que dejó banco.py)"""
import json, os, re, shutil, sys
FUERA = set('mg ac t5 t0 wt s1 ra tr gm'.split()); IFUERA = {'clo', 'swe', 'fm3'}; KFUERA = set('wha tec rav dnb trp mod jen'.split())
f, mas, src, dst = sys.argv[1:5]
B = json.loads(re.search(r'Y\.BANCO = (.*);\s*$', open(f).read(), re.S)[1]); M = json.load(open(mas))
np = {p[0] for p in M.get('packs', [])}  # volver a juntar no repite
B['packs'] = M.get('packs', []) + [p for p in B['packs'] if p[0] not in FUERA | np]
B['L'] = M.get('L', []) + [x for x in B['L'] if x[0].split('.')[0] not in FUERA | np]
nu = {i[0] for i in M['I']}; I = [i for i in B['I'] if i[0] not in nu | IFUERA] + M['I']; G = ['Pianos y Rhodes', 'Órganos', 'Bajos', 'Vientos y cuerdas', 'Guitarras y mazas', 'Sintes']
B['I'] = sorted(I, key=lambda i: (G.index(i[2]), i[0] not in nu))
kd = {k[0] for k in M['D']}; B['D'] = M['D'] + [k for k in B['D'] if k[0] not in KFUERA | kd]
B['V'] = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voces.json')))  # por cada frase cantada: dónde cae el pulso y dónde empieza cada sílaba, en segundos
usa = {x[8] for x in B['L']} | {z[1] for i in B['I'] for z in i[4]} | {p[2] for k in B['D'] for p in k[2]}
for a in usa:
    if os.path.exists(f'{src}/{a}'): shutil.copy2(f'{src}/{a}', f'{dst}/{a}')
    assert os.path.exists(f'{dst}/{a}'), a
for a in os.listdir(dst):
    if a.endswith(('.mp3', '.wav')) and a not in usa: os.remove(f'{dst}/{a}')
open(dst + '/banco.js', 'w').write('/* Generado por tools/junta.py. Sonidos: SampleRadar, de MusicRadar (libres para usar en tu música), más instrumentos CC0 y discos de bandas militares; créditos en el README. */\nwindow.Y = window.Y || {}; Y.BANCO = ' + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(B['packs']), 'packs', len(B['L']), 'sonidos', len(B['I']), 'instrumentos', len(B['D']), 'baterías', len(usa), 'archivos', round(sum(os.path.getsize(f'{dst}/{a}') for a in os.listdir(dst)) / 1048576, 1), 'MiB')
