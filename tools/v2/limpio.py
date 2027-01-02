"""limpio.py: el taller de las canciones limpias. Nada pasa por una red: son golpes e instrumentos grabados uno a uno (o fabricados con osciladores), colocados en su sitio.
   Aquí está lo común: colocar, salas, ecualizar, apartar, el máster que no aplasta y dejar la canción lista para monta.py."""
import os,json,re,subprocess,numpy as np,soundfile as sf
from functools import lru_cache
from scipy.signal import butter,sosfilt,sosfiltfilt,oaconvolve,resample_poly
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=44100;S='/tmp/claude-0/s/762393244951/scratchpad';D=os.environ.get('D',S+'/v40/obra');R=os.path.abspath(os.path.dirname(__file__)+'/../..')
dB=lambda v:10**(v/20)
niv=lambda x:20*np.log10(np.sqrt(np.mean(np.square(x)))+1e-9)
def bw(f,t,o=2,sr=SR):return butter(o,f,t,fs=sr,output='sos')
def corta(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(bw(lo,'highpass',o),x,axis=0)
    if hi:x=sosfilt(bw(hi,'lowpass',o),x,axis=0)
    return x
def campana(x,f,g,q=1.):
    """Una campana de ecualizador (RBJ)."""
    A=10**(g/40);w=2*np.pi*f/SR;a=np.sin(w)/(2*q);b=np.array([1+a*A,-2*np.cos(w),1-a*A]);c=np.array([1+a/A,-2*np.cos(w),1-a/A]);return sosfilt(np.r_[b/c[0],c/c[0]][None],x,axis=0)
def estante(x,f,g,alto=1):
    y=sosfilt(bw(f,'highpass' if alto else 'lowpass',1),x,axis=0);return x+y*(dB(g)-1)
@lru_cache(None)
def sala(rt,seed,pre=.016,lo=250,hi=11000):
    """Una sala: colas distintas a cada lado, que se apagan antes arriba que abajo."""
    r=np.random.default_rng(seed);N=int(rt*1.25*SR);t=np.arange(N)/SR;o=np.zeros((N,2))
    for c in(0,1):
        z=r.standard_normal(N)
        for a,b,k in[(max(lo,u),min(v,hi),w) for u,v,w in((0,700,1.),(700,2500,.95),(2500,6000,.7),(6000,hi,.42)) if v>lo and hi>max(lo,u)]:o[:,c]+=sosfilt(bw([a,b],'bandpass',1),z)*np.exp(-6.9*t/(rt*k))
        o[:,c]*=1-np.exp(-t/.006)
        for _ in range(9):i=int(r.uniform(.004,.05)*SR);o[i,c]+=r.choice([-1,1])*r.uniform(1.5,4)*np.exp(-i/SR/.03)
    o=np.r_[np.zeros((int(pre*SR),2)),o];return o/np.sqrt((o**2).sum(0))
def moja(x,ir):return np.stack([oaconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
def pon(o,y,i,g=1.,pan=0.):
    i=int(round(i))
    if i<0:y=y[-i:];i=0
    j=min(len(o),i+len(y))
    if j<=i:return
    y=y[:j-i];y=y if y.ndim==2 else np.stack([y,y],1);o[i:j]+=y*g*np.array([min(1,1-pan),min(1,1+pan)])
# ---- golpes grabados: los kits del banco, sin pérdida
@lru_cache(None)
def _banco():
    B=json.loads(subprocess.run(['node','-e',"global.window=global;eval(require('fs').readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(Y.BANCO))",R+'/bank/banco.js'],capture_output=True,text=True,check=True).stdout);V=json.load(open(R+'/tools/v2/nuevos.json')) if os.path.exists(R+'/tools/v2/nuevos.json') else [];q={x[0] for x in V};B['I']=[x for x in B['I'] if x[0] not in q]+V;f=R+'/tools/v2/baterias.json';k={x[0] for x in B['D']};B['D']+=[x for x in json.load(open(f)) if x[0] not in k] if os.path.exists(f) else [];return B
@lru_cache(None)
def _arch(f):
    x,sr=sf.read(f'{R}/bank/{f}',dtype='float64',always_2d=True);x=x if sr==SR else resample_poly(x,SR//100,sr//100,axis=0);k=int(np.argmax(np.abs(x[:int(.2*SR)]).max(1)>.4));return np.repeat(x,2,1) if x.shape[1]==1 else x,k
@lru_cache(None)
def golpe(kit,nom):
    """Un golpe de un kit, recortado al ataque y a pico 1."""
    for n,t,f,a,d in next(k for k in _banco()['D'] if k[0]==kit)[2]:
        if n==nom:
            x,k=_arch(f);y=x[int(k+(a-.05)*SR):int(k+(a-.05+d)*SR)].copy();i=int(np.argmax(np.abs(y).max(1)>.02*np.abs(y).max()));y=y[max(0,i-20):];m=min(len(y)//4,900);y[-m:]*=np.linspace(1,0,m)[:,None];return y/np.abs(y).max()
    raise KeyError(kit+' '+nom)
def transpon(y,s):
    """Más grave o más agudo, como al girar el tono de una caja de ritmos."""
    n=np.arange(0,len(y)-1,2**(s/12));return np.stack([np.interp(n,np.arange(len(y)),y[:,c]) for c in(0,1)],1)
def aparta(n,golpes,prof,ms,pre=.004):
    """La curva con la que lo demás se agacha en cada bombo: prof en dB, ms lo que tarda en volver."""
    g=np.zeros(n);L=int(SR*ms/1000);p=int(pre*SR);c=np.r_[np.linspace(0,1,p),np.clip(1-np.arange(L)/L,0,1)**1.4]
    for i in golpes:
        i=int(i)-p;a=max(0,i);b=min(n,i+len(c))
        if b>a:g[a:b]=np.maximum(g[a:b],c[a-i:b-i])
    return dB(-prof*g)[:,None]
def lufs(y):
    import pyloudnorm as p;return p.Meter(SR).integrated_loudness(y)
def limita(y,techo=-1.,suelta=.06):
    """Limitador transparente: mira 4 ms por delante y baja el volumen un instante. Ni recorta ni dobla la onda."""
    c=dB(techo);n=int(.004*SR);p=np.abs(resample_poly(y,2,1,axis=0)).max(1);p=np.maximum(p[::2],p[1::2])[:len(y)];g=np.minimum(1,c/np.maximum(p,1e-9));g=-maximum_filter1d(-g,2*n+1);l=np.log(g);a=np.exp(-1/(suelta*SR));from scipy.signal import lfilter
    # suelta suave: nunca por encima de lo que permite el pico
    h=l.copy();B=32;q=h[:len(h)//B*B].reshape(-1,B).min(1);v=0.;o=np.empty(len(q));ab=a**B
    for i,x in enumerate(q):v=x if x<v else x+(v-x)*ab;o[i]=v
    h[:len(q)*B]=np.minimum(h[:len(q)*B],np.interp(np.arange(len(q)*B),np.arange(len(q))*B+B/2,o));g=uniform_filter1d(np.exp(h),n);return y*g[:,None],g
def master(y,L,techo=-1.):
    """Grave al centro, volumen al objetivo y limitador. Devuelve el máster, la ganancia y lo que tuvo que bajar en los picos (percentil 1)."""
    G=L-lufs(y)
    for _ in range(4):
        z,g=limita(y*dB(G),techo);e=L-lufs(z)
        if abs(e)<.12:break
        G+=e*.9
    return z,G,float(20*np.log10(np.percentile(g,1)))
def doma(x,c,suelta=.09):
    """Sujeta los picos de una pista a c dB sobre su nivel medio cuando suena, sin tocar lo demás."""
    z=x[:len(x)//22050*22050].reshape(-1,22050,2);q=(z**2).mean((1,2));q=q[q>q.max()*.03];return limita(x,10*np.log10(q.mean()+1e-12)+c,suelta)[0]
def centro(y,f=140):
    """Por debajo de f, todo en el medio."""
    s=(y[:,0]-y[:,1])/2;s=sosfiltfilt(bw(f,'highpass'),s);m=y.mean(1);return np.stack([m+s,m-s],1)
# ---- dejar la canción lista
def croma(x):
    import librosa;c=librosa.feature.chroma_stft(y=x.mean(1).astype('f4'),sr=SR,n_fft=8192,hop_length=8192,tuning=0.).mean(1);return [int(9*q) for q in c/c.max()]
def deja(i,bpm,key,men,com,par,T,L,K=(),C=(),H=(),cola=2.5,V=None):
    """T: pistas en su volumen (la suma es la mezcla). Escribe pistas, máster y la ficha con la que trabaja monta.py.
    V: la voz. El máster se hace sin ella; aparte queda «lo que falta» para que, sumado al máster, dé el máster con voz (la voz, el hueco que se le abre y el trabajo del limitador)."""
    ba=240/bpm*SR;n=int(round(com*ba));N=n+int(cola*SR);T={k:np.pad(v[:N],((0,max(0,N-len(v))),(0,0))) for k,v in T.items()};fa=max(1.,max(np.abs(v).max() for v in T.values())/.97);T={k:v/fa for k,v in T.items()};V=None if V is None else np.pad(V[:N],((0,max(0,N-len(V))),(0,0)))/fa;bat=[k for k in 'chx' if k in T];T['d']=sum(T.pop(k) for k in bat);mez=sum(T.values());z,G,red=master(mez,L);os.makedirs(D+'/limpia',exist_ok=True);os.makedirs(D+'/master',exist_ok=True)
    rd=np.random.default_rng(3);z=z+(rd.random(z.shape)-rd.random(z.shape))/2**23;f=int(.02*SR);z[-f:]*=np.linspace(1,0,f)[:,None];sf.write(f'{D}/master/{i}.flac',z,SR,subtype='PCM_24')
    if V is not None:
        e=np.sqrt(uniform_filter1d((V**2).mean(1),int(.06*SR)).clip(0));e=uniform_filter1d(np.clip(e/(np.percentile(e[e>e.max()*.05],60)+1e-9),0,1),int(.12*SR))[:,None];me=sosfiltfilt(bw([350,4200],'bandpass',1),mez,axis=0);c=limita((mez-me*e*.26+V)*dB(G))[0];c[-f:]*=np.linspace(1,0,f)[:,None];sf.write(f'{D}/master/{i}.v.flac',c-z,SR,subtype='PCM_24');T['v']=V;print(i,'con voz: %.1f LUFS, sin voz: %.1f'%(lufs(c),lufs(z)))
    en={k:[round(max(-90.,float(niv(v[int(c*ba):int((c+1)*ba)]))),1) for c in range(com)] for k,v in T.items()};loops=[];tot=np.array([10*np.log10(sum(10**(en[k][c]/10) for k in en)) for c in range(com)])
    en['d']=[round(max(-90.,x),1) for x in en['d']];full=T['k']+T['d'];enb=[round(max(-90.,float(niv(full[int(c*ba):int((c+1)*ba)]))),1) for c in range(com)]
    for k,v in T.items():
        sf.write(f'{D}/limpia/{i}.{k}.flac',v.astype('f4'),SR,subtype='PCM_24');m=(full if k=='d' else v).mean(1);X=[];ek=enb if k=='d' else en[k]
        if k in 'kr':continue
        for l in((2,4) if k=='d' else (4,8)):
            for c in range(0,com-l+1,2 if l<4 else 4):
                e=np.array(ek[c:c+l])
                if e.min()<max(ek)-14 or e.min()<-55:continue
                w=int(ba/4);a,b=m[int(c*ba):int(c*ba)+w],m[int((c+l)*ba):int((c+l)*ba)+w]
                if len(b)<w:continue
                s=lambda q:np.log1p(np.abs(np.fft.rfft(q*np.hanning(w)))[:6000:4]);em=max(0.,float(np.corrcoef(s(a),s(b))[0,1])) if b.std()>1e-6 else .6;x=m[int(c*ba):int((c+l)*ba)];h=np.array([np.abs(np.fft.rfft(x[int(q*ba/4):int((q+1)*ba/4)],4096))[:700] for q in range(l*4)]);h/=np.linalg.norm(h,axis=1,keepdims=True)+1e-9;mo=min(1.,2.2*(1-float((h@h.T).mean())));ll=float(np.clip((e.mean()-np.percentile(ek,80)+12)/12,0,1))
                X.append(dict(p=k,c=c,l=l,n=round(.4*ll+.32*em+.28*mo,3),d=[round(q,2) for q in(ll,em,mo,1.)]))
        X.sort(key=lambda r:-r['n']);E=[]
        for r in X:
            if all(abs(r['c']-q['c'])>=max(8,r['l']) for q in E):E.append(r)
            if len(E)==2:break
        loops+=E
    O=dict(id=i,limpia=1,bpm=bpm,com=com,key=key,men=men,par=par,en=en,lu={k:round(float(niv(v)),1) for k,v in T.items()},K=[[round(float(a),3),round(float(b),2)] for a,b in K],C=[[round(float(a),3),round(float(b),2)] for a,b in C],H=[[round(float(a),3),round(float(b),2)] for a,b in H],loops=loops,out=round(float(G),2),cr={k:croma(v) for k,v in T.items() if k not in 'dk'},lim=round(red,1))
    json.dump(O,open(f'{D}/{i}.json','w'));json.dump(dict(out=O['out'],lufs=round(float(lufs(z)),1)),open(f'{D}/master/{i}.json','w'));print(i,'%.0f s'%(N/SR),'ganancia %.1f'%G,'el limitador baja %.1f dB en los picos'%red,'| pistas',O['lu'],flush=True);return z
