#!/usr/bin/env python3
"""Baja los packs de SampleRadar de la web oficial de MusicRadar. Uso: python3 tools/baja.py CARPETA (deja mr/PACK/…; 9 GB)"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
P = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'packs.json'))); os.chdir(sys.argv[1])
def go(x):
    k = re.sub(r'(musicradar|sampleradar)-|-samples?|-sample-pack|\.zip|free-', '', x[1].split('/')[-1]); d = 'mr/' + k; t = f'mr/{k}.zip'
    if os.path.exists(d + '/.ok'): return
    os.makedirs(d, exist_ok=True)
    if subprocess.run(['curl', '-sfL', '--retry', '3', '-m', '900', '-A', 'Mozilla/5.0', '-o', t, x[1]]).returncode: return print('MAL', k, flush=True)
    subprocess.run(['unzip', '-qqo', t, '-x', '__MACOSX/*', '*.asd', '*.DS_Store', '-d', d], capture_output=True); os.remove(t); open(d + '/.ok', 'w').write(x[1]); print('ok', k, flush=True)
with ThreadPoolExecutor(4) as p: list(p.map(go, P))
