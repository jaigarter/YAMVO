import numpy as np, soundfile as sf, subprocess, re, json, glob, sys, os
from scipy.signal import butter,sosfilt,resample_poly
SR=44100; DEG=[0,1,3,5,7,8,10]
EX={0:2,3:2,5:2,10:5}
CH={0:[0,3,7,10],1:[0,4,7,11],3:[0,4,7,11],5:[0,3,7,10],7:[0,3,7,10],8:[0,4,7,11],10:[0,4,7,10]}
W={0:1.0,1:.8,2:.75,3:.35}
def rd(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar','44100','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).copy()
def cut(f): # quita el clic de referencia de las frases propias
    x=rd(f);p=np.argmax(np.abs(x[:7000,0]));return x[p+1764:-6000]
N=8192;fr=np.fft.rfftfreq(N,1/SR);ok=(fr>55)&(fr<2100);midi=69+12*np.log2(np.maximum(fr,1)/440)
def spec(m,hop=2048):
    n=max(1,(len(m)-N)//hop+1); w=np.hanning(N); return np.abs(np.array([np.fft.rfft(m[i*hop:i*hop+N]*w) for i in range(n)]))
def chroma(m,det=0,lo=55,hi=2100):
    if len(m)<N*2: m=np.pad(m,(0,N*2-len(m)))
    S=spec(m)**.7; md=midi-det; pc=np.round(md)%12; dev=np.exp(-((md-np.round(md))/.22)**2)
    pk=np.zeros_like(S); pk[:,1:-1]=S[:,1:-1]*((S[:,1:-1]>S[:,:-2])&(S[:,1:-1]>=S[:,2:]))
    c=np.array([(pk*dev*(pc==k)*((fr>lo)&(fr<hi))/np.maximum(fr,150)**.35).sum() for k in range(12)]); return c/(np.linalg.norm(c)+1e-9)
def low(m,det):
    M=1<<15; m=resample_poly(m,1,8) ; sr=SR/8; n=4096; f=np.fft.rfftfreq(M,1/sr); w=np.hanning(n); c=np.zeros(12); md=69+12*np.log2(np.maximum(f,1)/440)-det; o=(f>38)&(f<150)
    for i in range(0,max(1,len(m)-n),1024):
        q=m[i:i+n]; q=np.pad(q,(0,n-len(q))); S=np.abs(np.fft.rfft(q*w,M)); p=np.zeros_like(S); p[1:-1]=S[1:-1]*((S[1:-1]>S[:-2])&(S[1:-1]>=S[2:]))
        j=np.argmax(p*o/np.maximum(f,60)**.3); c[int(np.round(md[j]))%12]+=p[j]**.7
    return c/(np.linalg.norm(c)+1e-9)
def detune(m):
    S=(spec(m,4096)**1.2); pk=np.zeros_like(S); pk[:,2:-2]=S[:,2:-2]*((S[:,2:-2]>S[:,1:-3])&(S[:,2:-2]>=S[:,3:-1]))
    # frecuencia fina por parábola
    i,j=np.nonzero(pk*((fr>150)&(fr<1800))); 
    if len(i)<5:return 0
    a,b,c=np.log(S[i,j-1]+1e-9),np.log(S[i,j]+1e-9),np.log(S[i,j+1]+1e-9); f=(j+.5*(a-c)/(a-2*b+c-1e-9))*SR/N; d=69+12*np.log2(np.maximum(f,20)/440); d=d-np.round(d); w=S[i,j]
    return float(np.angle((w*np.exp(2j*np.pi*d)).sum())/2/np.pi)
KP=np.array([6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]);KP=(KP-KP.mean())/KP.std()
SC=np.array([1 if i in(0,2,3,5,7,8,10) else 0 for i in range(12)])
def harmony(x,bars=4):
    m=x.mean(1);det=detune(m);L=len(m)//bars;C=[chroma(m[i*L:(i+1)*L],det) for i in range(bars)];B=[low(m[i*L:(i+1)*L],det) for i in range(bars)];lw=sosfilt(butter(4,140,'lp',fs=SR,output='sos'),m);lr=min(1,(np.mean(lw**2)/np.mean(m**2))/.12);T=sum(C)
    best=None
    for k in range(12):
        ins=(T*np.roll(SC,k)).sum()/T.sum(); s=.9*ins+.12*((T-T.mean())/T.std()*np.roll(KP,k)).mean(); ch=[]
        for c,b in zip(C,B):
            sc=[]
            for d in DEG:
                v=sum(W[i]*c[(k+d+q)%12] for i,q in enumerate(CH[d]))+(.25*c[(k+d+EX[d])%12] if d in EX else .12*c[(k+d+11)%12] if d==1 else 0)+.9*lr*b[(k+d)%12]-(.25 if d==1 else 0); sc.append(v)
            o=np.argsort(sc)[::-1]; ch.append((DEG[o[0]],sc[o[0]],sc[o[0]]-sc[o[1]])); s+=.06*sc[o[0]]
        if best is None or s>best[0]: second=best[0] if best else 0; best=(s,k,[c[0] for c in ch],float(np.mean([c[2] for c in ch])),float(ins))
    return dict(key=int(best[1]),ch=[int(c) for c in best[2]],conf=round(best[3],3),enc=round(best[4],3),det=round(det,3))
if __name__=='__main__':
    ok=k=n=t=0
    for l in open('/home/user/YAMVO/bank/frases.js'):
        if l[0]!='[': continue
        r=json.loads(l.strip().rstrip(');').rstrip(',')); 
        h=harmony(cut(f'/home/user/YAMVO/tomas/x-{r[0]}.mp3')); g=r[6]; kk=h['key']==g['key']; k+=kk;n+=1; m=sum((h['key']+a)%12==(g['key']+b)%12 for a,b in zip(h['ch'],g['ch'])); t+=m
        print(r[0],g['key'],g['ch'],'→',h['key'],h['ch'],h['conf'],h['enc'],h['det'],'acordes',m)
    print('tono',k,'/',n,'acordes',t,'/',n*4)
