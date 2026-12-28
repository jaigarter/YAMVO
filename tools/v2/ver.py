# ver.py json… : dónde caen los golpes dentro del compás (para comprobar el uno y el detector)
import sys,json,collections
for f in sys.argv[1:]:
    o=json.load(open(f));print(o['id'],o['bpm'],o['com'],'compases')
    for k in 'KCH':
        c=collections.defaultdict(list)
        for b,v in o[k]:c[round((b%4)*4)%16].append(v)
        print(' ',k,' '.join(f"{len(c[i])*100//o['com']:3d}/{(sum(c[i])/len(c[i]) if c[i] else 0):.1f}" for i in range(16)))
