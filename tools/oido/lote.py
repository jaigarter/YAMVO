# python lote.py carpeta salida [solo] : oye cada audio y guarda huella (512) y nota (4). PARTE=i/n reparte. Se puede parar y seguir.
import sys,glob,os,time;from oido import *
d,o=sys.argv[1:3];solo=len(sys.argv)>3;I=os.environ.get('PARTE','0/1');a,b=map(int,I.split('/'));p=f'{o}.{a}.npz'
Z=dict(np.load(p)) if os.path.exists(p) else {'f':np.array([],dtype='U60'),'a':np.zeros((0,4)),'e':np.zeros((0,512))}
F=[f for f in sorted(glob.glob(d+'/*.*'))[a::b] if os.path.basename(f) not in set(Z['f'].tolist())];t=time.time()
def onda(f):
    x=(np.load(f).astype(np.float32)/32768) if f.endswith('.npy') else ventanas(lee(f),1)[0]
    x=x*min(20,.12/max(1e-4,np.sqrt((x**2).mean()))) if solo else x
    return x if len(x)>=48000 else np.pad(x,(0,48000-len(x)))
for i in range(0,len(F),8):
    X=[onda(f) for f in F[i:i+8]];A=np.zeros((len(X),4)) if solo else nota(X);E=emb(X)
    Z={'f':np.concatenate([Z['f'],[os.path.basename(f) for f in F[i:i+8]]]),'a':np.concatenate([Z['a'],A]),'e':np.concatenate([Z['e'],E])};np.savez(p+'.t.npz',**Z);os.replace(p+'.t.npz',p)
    if i%80==0:print(i,len(F),round(time.time()-t),flush=True)
print('fin',len(F))
