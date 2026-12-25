"""Qué bucles del banco se grabaron juntos, sacado de las carpetas y los nombres que les pusieron sus autores.
   python3 tools/familias.py origen.json  ->  js/familias.js   (origen.json: { pack: [[id, …, ruta original], …] })"""
import json, re, sys, collections
o = json.load(open(sys.argv[1])); vivos = set(re.findall(r'\["([a-z]{2}\.[a-z0-9]+)"', open('bank/banco.js').read()))
RIT = {'bateria', 'tops', 'perc', 'bombo', 'caja', 'relleno', 'beatbox'}; F = collections.defaultdict(list)
for pk, L in o.items():
    for x in L:
        id, rol, bpm, neg, root, ruta = x[0], x[2], x[3], x[4], x[5], x[14]
        if id not in vivos or not bpm or neg < 4: continue
        n = ruta.split('/')[-1]; k = None
        if (m := re.search(r'(LoopKit [A-E]|LK ?\d+|Afrobeat Kit [A-C]|Kit ?[A-F] \d+bpm|Kit\d+ \d+bpm)', ruta)): k = m[1]
        elif pk == '90s-hip-hop' and (m := re.match(r'Beat_?(\d+)', n)): k = 'Beat ' + m[1]
        elif pk == 'hiphop' and (m := re.search(r'K(\d\d) (\d+)([A-G])', n, re.I)): k = f'K{m[1]} {m[2]}{m[3]}'; bpm = int(m[2])
        elif pk == 'funk' and (m := re.search(r'([A-D])_(\d+)([A-G])-', n)): k = m[1] + m[2] + m[3]
        elif pk == 'jazz-club' and (m := re.search(r'(\d+)([A-G])-', n)): k = m[1] + m[2]
        elif pk == 'cosmic-soul' and (m := re.search(r'(\d+)([A-G])-', n)): k = m[1] + m[2]
        if k: F[pk, k].append((id, rol, bpm, neg, root))
out = []
for (pk, k), L in F.items():
    rit = [x for x in L if x[1] in RIT]; ton = [x for x in L if x[1] not in RIT and x[1] not in ('efecto', 'textura')]; G = collections.defaultdict(list)
    for x in ton: G[x[4]].append(x)
    for r, T in G.items():  # si el kit viene en varios tonos, cada tono es una familia y comparten batería
        if len(T) > 1 or (T and rit): out.append([x[0] for x in T + rit])
out.sort(); print(len(out), 'familias', sum(map(len, out)))
for f in out: print(' '.join(f))
open('js/familias.js', 'w').write('/* Generado con tools/familias.py: bucles que se grabaron juntos. Casan entre sí, así que se afinan y se proponen a la vez. */\nwindow.Y = window.Y || {}; Y.FAMILIAS = ' + json.dumps([' '.join(f) for f in out]).replace('", "', '",\n  "').replace('["', '[\n  "', 1).replace('"]', '"\n]') + ';\n')
