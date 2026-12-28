"""kits.py carpeta : toca cada canción con cada batería candidata (fichas.py) y sin refuerzo, y deja trozos de 11 s para el oído.
   Con --elige oido.txt apunta en ajustes.json la que gana. El refuerzo solo se quita si sin él suena claramente mejor."""
import sys,os,json,re,subprocess,collections,numpy as np,soundfile as sf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from fichas import ficha
R=os.path.abspath(os.path.dirname(__file__)+'/../..');O=sys.argv[1];M=json.load(open(R+'/tools/v2/obra.json'));AJ=R+'/tools/v2/ajustes.json'
if '--elige' not in sys.argv:
    os.makedirs(O,exist_ok=True)
    for n in range(-1,max(len(ficha(m['id'])['kits']) for m in M)):
        V={m['id']:({'sin':1} if n<0 and m['est'] not in('niebla','duro') else {'kit':ficha(m['id'])['kits'][max(0,n)]}) for m in M if n<len(ficha(m['id'])['kits'])};d=f'{O}/_';os.makedirs(d,exist_ok=True)
        subprocess.run(['node',R+'/tools/v2/disco.js',d,','.join(V),json.dumps(V),'0.42,24'],check=True,stdout=subprocess.DEVNULL)
        for i,v in V.items():
            x,sr=sf.read(f'{d}/{i}.flac',dtype='float32')
            for q in(0,1):sf.write(f"{O}/{i}={v.get('kit','sin')}-{q}.flac",x[q*12*sr:q*12*sr+11*sr],sr)
        print('vuelta',n,flush=True)
else:
    G=collections.defaultdict(list)
    for l in open(sys.argv[sys.argv.index('--elige')+1]):
        m=re.match(r'(\S+?)=(\w+?)(?:-\d)?\s+(-?[\d.]+) \| ([-\d. ]+) \| ([-\d. ]+) \|',l)
        if m:a=[float(x) for x in m[4].split()];b=[float(x) for x in m[5].split()];G[m[1],m[2]].append([float(m[3]),a[3],a[5]]+b)
    A=json.load(open(AJ)) if os.path.exists(AJ) else {}
    for m in M:
        i=m['id'];C={k:np.mean(v,0) for (j,k),v in G.items() if j==i}
        N={k:v[0]*.5+(v[3]-7)*.9+(v[6]-7.7)*.8+(v[5]-5.6)*.6-1.5*max(0,v[2]-.08)-max(0,v[1]-.25)-(.12 if k=='sin' else 0) for k,v in C.items()}
        if not N:continue
        g=max(N,key=N.get);print(i,m['n'],'→',g,{k:round(float(v),2) for k,v in N.items()});A.setdefault(i,{})['kit']=None if g=='sin' else {'id':g}
    json.dump(A,open(AJ,'w'),ensure_ascii=False,indent=1)
