"""Qué nota canta cada voz suelta: python tools/vocales.py voces.json salida.json
Para cada frase: la escala de alturas que pisa (clase de nota y cuánto tiempo), sus centésimas y cuánto se mueve dentro de cada nota.
Las habladas salen con poca nota firme y se marcan h=1: esas no pueden desafinar."""
import sys,json,numpy as np,soundfile as sf,librosa
from concurrent.futures import ProcessPoolExecutor
RAIZ=__file__.rsplit('/tools',1)[0]
def mira(q):
    try:
        with sf.SoundFile(f"{RAIZ}/bank/{q['f']}") as f:
            sr=f.samplerate;f.seek(int(q['at']*sr));x=f.read(int(q['d']*sr),dtype='float32',always_2d=True).mean(1)
        x=librosa.resample(x,orig_sr=sr,target_sr=16000);f0,v,p=librosa.pyin(x,fmin=70,fmax=900,sr=16000,frame_length=1024,hop_length=160)
        m=69+12*np.log2(f0/440);ok=v&np.isfinite(m);rms=librosa.feature.rms(y=x,frame_length=1024,hop_length=160)[0][:len(m)];ok&=rms>rms.max()*.08
        # notas firmes: 80 ms o más sin moverse más de 60 centésimas
        N=[];i=0
        while i<len(m):
            if not ok[i]:i+=1;continue
            j=i+1
            while j<len(m) and ok[j] and abs(m[j]-np.median(m[i:j]))<.6:j+=1
            if j-i>=8:N.append((float(np.median(m[i:j])),j-i,i*.01))
            i=max(j,i+1)
        T=sum(n for _,n,_ in N);tot=max(1,int((rms>rms.max()*.08).sum()))
        c=0
        if N: # afinación común de todas sus notas
            z=sum(n*np.exp(2j*np.pi*a) for a,n,_ in N);c=float(np.angle(z)/(2*np.pi))*100;fir=float(abs(z)/T)
        else:fir=0
        P={}
        for a,n,_ in N:k=int(round(a-c/100))%12;P[k]=P.get(k,0)+n
        return q['id'],dict(c=round(c),fi=round(fir,2),t=round(T/tot,2),p={k:round(n/T,2) for k,n in sorted(P.items(),key=lambda z:-z[1])},m=round(float(np.average([a for a,_,_ in N],weights=[n for _,n,_ in N])),1) if N else 0,n=[[round(t,2),round(n*.01,2),round(a,2)] for a,n,t in N])
    except Exception as e:return q['id'],dict(err=str(e)[:80])
if __name__=='__main__':
    L=json.load(open(sys.argv[1]))
    with ProcessPoolExecutor(3) as ex:json.dump(dict(ex.map(mira,L,chunksize=8)),open(sys.argv[2],'w'))
