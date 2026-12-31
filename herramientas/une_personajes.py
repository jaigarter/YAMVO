import glob, json, os, sys
d = sys.argv[1]; j = json.load(open(f'{d}/personajes.json')); j.setdefault('mallas', {})
for f in sorted(glob.glob(f'{d}/_*.json')): j['mallas'].update(json.load(open(f))); os.remove(f)
json.dump(j, open(f'{d}/personajes.json', 'w'), separators=(',', ':')); print(list(j['mallas']))
