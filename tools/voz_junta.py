#!/usr/bin/env python3
"""Mete las voces de voz.py en la página: bank/canto-<id>.mp3 y bank/canto.js. Uso: voz_junta.py <carpeta de voz.py>"""
import sys, json, os, subprocess, numpy as np
D, B = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../bank/'); N = {'lola': ('Lola', 'ella, canta tu letra'), 'dani': ('Dani', 'él, canta tu letra')}; out = {}
for v in ('lola', 'dani'):
    j = json.load(open(f'{D}/{v}.json')); x = np.fromfile(f'{D}/{v}.f32', np.float32); x = np.concatenate([np.zeros(1500, np.float32), x, np.zeros(2000, np.float32)]); x[700] = .95  # clic de referencia: el sitio exacto de la muestra 0 está 800 más allá
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', '22050', '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '56k', '-reservoir', '1', f'{B}canto-{v}.mp3'], input=x.tobytes(), check=True)
    out[v] = {'n': N[v][0], 'd': N[v][1], 'per': j['per'], 'sr': j['sr'], 'len': int(len(x) - 3500), 'u': j['u']}
open(B + 'canto.js', 'w').write('/* Generado por tools/voz_junta.py */\nY.BANK.canto = ' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n')
