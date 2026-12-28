"""Cuántos ms se adelanta o se atrasa cada negra respecto a la rejilla, cada ocho compases: python tools/v2/fase.py ids…"""
import json,sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt
D='/tmp/claude-0/s/762393244951/scratchpad/v40/obra/'
for i in sys.argv[1:]:
    o=json.load(open(D+i+'.json'));x,sr=sf.read(D+f'pistas/{i}.d.flac');m=x.mean(1);q=60/o['bpm'];h=88
    F={}
    for n,(a,b) in dict(grave=(40,130),agudo=(1500,9000)).items():
        y=sosfiltfilt(butter(4,[a,b],'band',fs=sr,output='sos'),m);k=len(y)//h;e=np.sqrt((y[:k*h].reshape(k,h)**2).mean(1));w=9 if n=='agudo' else 15
        l=np.log(e+e.max()*.02);f=np.maximum(0,l[w:]-l[:-w]);F[n]=np.concatenate([np.zeros(w//2),f])
    print(i,o['bpm'],len(m)/sr)
    for c in range(0,o['com']-7,8):
        r=[]
        for n,f in F.items():
            for bt in(0,1,2,3):
                P=np.zeros(101)
                for z in range(c,c+8):
                    s=int(((z*4+bt)*q)*sr/h);t=f[max(0,s-50):s+51]
                    if len(t)==101:P+=t
                r.append('%s%d:%+4d(%.1f)'%(n[0],bt+1,(P.argmax()-50)*h/sr*1000,P.max()/8))
        print('%3d'%c,' '.join(r))
