import sys;sys.path.insert(0,'oido');from oido import *
import json
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../bank/banco.js')).read();B=json.JSONDecoder().raw_decode(s[s.index('Y.BANCO = ')+10:])[0]
f=[];e=[]
for i in(0,1,2):z=np.load(f'bnk.{i}.npz');f+=[x[:-4] for x in z['f']];e+=list(z['e'])
z=np.load('insn.0.npz');f+=[x[:-7] for x in z['f']];e+=list(z['e']);e=np.array(e)
D={x[0]:dict(n=x[1],r=x[2],bpm=x[3],key=x[4],lu=x[7],d=x[10]) for x in B['L']}
for x in B['I']:D['inst-'+x[0]]=dict(n=x[1],r='INST',bpm=0,key=0,lu=x[3],d=16)
MALO=['a goofy silly cartoon sound','a cheesy cheap synth','a shrill piercing high-pitched synth','a bright bell or chime melody','video game chiptune music','a cheap toy keyboard, general MIDI','an annoying ugly noise']
BUENO=['a warm deep analog sound','a soulful live musician recording','a dark moody atmospheric sound','high quality professional music sample']
NIE=['foggy hazy atmospheric dark techno pad','dark ambient drone texture with reverb','melancholic hazy synth melody with reverb','deep dub techno chords']
T=txt(MALO+BUENO+NIE);M=e@T.T;n=M.shape[1]
Z=(M-M.mean(0))/M.std(0);mal=np.sort(Z[:,:7],1)[:,-3:].mean(1)-Z[:,7:11].mean(1)*.6;nie=Z[:,11:].mean(1)-np.sort(Z[:,:7],1)[:,-2:].mean(1)*.6
json.dump({k:[round(float(a),2),round(float(b),2),[round(float(v),1) for v in Z[i]]] for i,(k,a,b) in enumerate(zip(f,mal,nie))},open('juicio.json','w'))
R={}
for i,k in enumerate(f):R.setdefault(D[k]['r'],[]).append(i)
print({r:len(v) for r,v in R.items()})
if __name__=='__main__':
  for r in sys.argv[1:]:
    if r=='NIEBLA':L=[i for i in np.argsort(-nie) if D[f[i]]['r'] not in('INST','efecto','bateria','tops','perc','voz','bajo')][:70]
    else:L=sorted(R[r],key=lambda i:-mal[i])[:(85 if r=='INST' else 28)]
    print('##',r);print(' ; '.join(f"{f[i]} {D[f[i]]['n'][:26]} [{D[f[i]]['r'][:4]} {D[f[i]]['bpm']:.0f} {D[f[i]]['d']:.0f}s] {mal[i]:.1f}/{nie[i]:.1f}" for i in L))
