"""varia.py : cuánto cambia cada toma por dentro, mirando solo lo que compuso el modelo (sin pasarlo a audio). Un tramo quieto de más de 32 compases es una canción repetitiva."""
import torch,json,numpy as np,glob,os
S='/tmp/claude-0/s/762393244951/scratchpad/ace/';J={j['id']:j for f in ('tanda','nuevas') for j in json.load(open(S+'v2/'+f+'.json'))}
for f in sorted(glob.glob(S+'lat/*')):
    i=os.path.basename(f)[:-3]
    if i not in J:continue
    z=torch.load(f,weights_only=True).float();z=z.transpose(1,2) if z.shape[1]!=64 else z;z=z[0].numpy();z=(z-z.mean(1,keepdims=True))/z.std(1,keepdims=True)
    b=J[i]['b'];L=240/b*25;n=int(z.shape[1]/L)
    M=np.array([z[:,int(c*L):max(int(c*L)+1,int((c+1)*L))].mean(1) for c in range(n)])  # color medio de cada compás
    M4=np.array([M[c:c+4].mean(0) for c in range(0,n-3,4)]);d=np.linalg.norm(M4[1:]-M4[:-1],axis=1);G=np.linalg.norm(M4[:,None]-M4[None],axis=2);far=G[np.triu_indices(len(M4),3)].mean()
    q=d>1.0*np.median(d)*1.0;lar=0;mx=0
    for v in d:lar=0 if v>1.6 else lar+1;mx=max(mx,lar)
    print(i,'cambio entre frases %.2f'%d.mean(),'contraste %.2f'%far,'tramo quieto más largo',(mx+1)*4,'compases de',n,'|',' '.join('%.1f'%v for v in d))
