"""cantan.py: voces de personas encima de las canciones hechas con discos (siete.py).
   Rap: de ccMixter, entero por frases, sin trocear palabras. Se corre lo justo para que las vocales caigan donde caen en los discos de Nas y Tribe: unos 45 ms detrás de la batería.
   House: frases sueltas de cantantes de estudio (Producer Space, CC0), llevadas al tempo sin mover el tono y afinadas nota a nota contra 440."""
from vinilos import *
import voces,librosa
SHV='/home/user/samples/ps/Soulful_House_Vocals__SHV - ';CV=S+'/v49/v';os.makedirs(CV,exist_ok=True)
RAP=dict(ritmo=('41083',93,-.093),suave=('12177',92,-.093))   # archivo, tempo, cuánto se retrasa (s). Las grabaciones llegan 117 ms tarde: con esto las rimas caen en el cuatro y un pelo detrás de la caja
def estira(x,r,tono=0.):
    """r: cuánto dura al final respecto a lo que duraba. Rubber Band, con la forma de la voz intacta."""
    e=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','44100','-ac','1','-i','-','-af',f'rubberband=tempo={1/r:.6f}:pitch={2**(tono/12):.6f}:formant=preserved:pitchq=quality:transients=smooth:window=short','-f','f32le','-'],input=x.astype('<f4').tobytes(),capture_output=True,check=True).stdout;return np.frombuffer(e,np.float32).astype('f8')
def rap(k,bpm):
    i,b,re_=RAP[k];f=f'{CV}/{i}-{bpm:.2f}.flac'
    if os.path.exists(f):return sf.read(f)[0]
    x=voces.limpia(voces.lee(f'{S}/v49/cc/{i}.mp3'));x=np.r_[np.zeros(int(re_*SR)),x] if re_>0 else x[int(-re_*SR):];r=b/bpm;y=soxr.resample(x,SR,SR*r,quality='VHQ') if abs(r-1)<.006 else estira(x,r);sf.write(f,y,SR,subtype='PCM_24');return y
def frase(n,bpm):
    """Una frase de house: al tempo, y cada nota a su sitio (se corrige el 80 % de lo que le falta, como mucho medio semitono). Devuelve (señal, notas en casillas)."""
    g=f'{CV}/{n}-{bpm:.2f}'.replace(' ','_');
    if os.path.exists(g+'.json'):return sf.read(g+'.flac')[0],json.load(open(g+'.json'))
    x,sr=sf.read(glob_(n),always_2d=True);x=x.mean(1);x=soxr.resample(x,sr,SR,quality='VHQ') if sr!=SR else x;b=float(re.search(r'(\d+) BPM',os.path.basename(glob_(n)))[1]);x=np.pad(voces.limpia(x),(0,SR//3));x=estira(x,b/bpm) if abs(b/bpm-1)>1e-4 else x
    N=voces.notas(x);co=np.zeros(len(x))
    for a,z,m,_ in N:
        if z-a>.09:co[int(a*SR):int(z*SR)]=np.clip(round(m)-m,-.5,.5)*.8
    co=uniform_filter1d(co,int(.035*SR));v=2**(co/12);p=np.r_[0,np.cumsum(v)[:-1]];i=np.clip(p.astype(int),1,len(x)-3);f=p-i;A,B_,C_,D_=x[i-1],x[i],x[i+1],x[i+2];y=B_+.5*f*(C_-A+f*(2*A-5*B_+4*C_-D_+f*(3*(B_-C_)+D_-A)))
    q=15/bpm;N2=voces.notas(y);R=[[round(a/q,2),round((z-a)/q,2),round(m,2)] for a,z,m,e in N2];to=[abs((m+.5)%1-.5)*100 for a,d,m in R if d>1];u=np.nonzero(np.abs(y)>np.abs(y).max()*.004)[0][-1];y=y[:u+400];y[-400:]*=np.linspace(1,0,400);print(f'{n}: deriva {abs(p[-1]-len(p))/SR*1000:.0f} ms · tono {np.median(to) if to else 0:.0f} cent',flush=True);sf.write(g+'.flac',np.clip(y,-1,1),SR,subtype='PCM_24');json.dump(R,open(g+'.json','w'));return y,R
def glob_(n):
    import glob as G
    c=[f for f in G.glob(SHV+'*.wav') if os.path.basename(f).replace(' BPM','').split('SHV - ')[1][:-4]==n]
    if not c:raise SystemExit('no existe la frase '+n)
    return c[0]
def armonia(t,ks='bpo'):
    """Cuánto suena cada una de las doce notas en cada casilla, según lo que tocan de verdad las pistas."""
    m=sum(t.T[k].mean(1)/(np.std(t.T[k])+1e-9)*w for k,w in zip(ks,(1.,1.,.6)) if k in t.T);C=librosa.feature.chroma_cqt(y=librosa.resample(m.astype('f4'),orig_sr=SR,target_sr=22050),sr=22050,hop_length=512,bins_per_octave=36,tuning=0.,norm=None);n=t.com*16;f=22050/512;return np.stack([C[:,int(i*t.b*f):max(int(i*t.b*f)+1,int((i+1)*t.b*f))].mean(1) if int(i*t.b*f)<C.shape[1] else np.zeros(12) for i in range(n)])
def encaja(H,N,c,tr=0):
    """De 0 a 1: cuánto cae la frase N, puesta en el compás c, sobre notas que están sonando y no al lado."""
    s=w=0.
    for a,d,m in N:
        if d<.9:continue
        i=int(c*16+a);j=min(len(H),max(i+1,int(c*16+a+d)))
        if i>=len(H):continue
        h=H[i:j].mean(0);
        if h.max()<1e-6:continue
        h=h/h.max();p=int(round(m+tr))%12;con=max(h[p],.75*max(h[(p+k)%12] for k in(3,4,5,7,8,9)));ro=max(h[(p+1)%12],h[(p-1)%12])*(1-h[p]);s+=d*(con-.9*ro);w+=d
    return s/w if w else .5
def mezcla(t,V,g,sal=.16,eco=.12,seg=1.6,eco_n=6,lo=130,doble=.12):
    """Color y sala de la voz, y su volumen contra lo que suena debajo cuando canta (g dB)."""
    V=corta(V,lo,None);V=campana(campana(V,270,-2.2,.9),3200,2.,.7);V=estante(V,9500,1.5);t_=np.arange(t.n);w=int(.013*SR);E=np.repeat(V[:,None],2,1)
    lat=np.stack([np.interp(t_-w-22*np.sin(2*np.pi*.31*t_/SR),t_,V),np.interp(t_-int(w*1.45)-22*np.cos(2*np.pi*.27*t_/SR),t_,V)],1);E=E+corta(lat,400)*doble
    m=corta(V,450,4200);d=int(eco_n*t.st);ec=np.zeros((t.n,2))
    for r in range(1,5):ec[d*r:,r%2]+=m[:t.n-d*r]*.5**(r-1);ec[d*r:,1-r%2]+=m[:t.n-d*r]*.5**(r-1)*.4
    pl=moja(corta(E,380,8000),sala(seg,63,.03,380,8500));dq=np.sqrt(uniform_filter1d(V**2,int(.18*SR)).clip(0));dq=np.clip(dq/(np.percentile(dq[dq>1e-4],70)),0,1)[:,None];V=E+(pl*sal+ec*eco)*(1-.5*dq)
    t.V_=(V,g)
def rapea(t,k,L,g=-1.,**kw):
    """L: [(compás de la grabación, cuántos, compás de la canción[, segundos de entrada antes del uno])]"""
    x=rap(k,t.bpm);V=np.zeros(t.n);ba=16*t.st
    for z in L:
        a,n,c=z[:3];q=z[3] if len(z)>3 else .22;i=int(a*ba-q*SR);j=int((a+n)*ba-.10*SR);y=x[max(0,i):j].copy();f=int(.02*SR);y[:f]*=np.linspace(0,1,f);y[-f*2:]*=np.linspace(1,0,f*2);d=int(c*ba-q*SR)+max(0,-i);e=min(t.n,d+len(y));V[d:e]+=y[:e-d]
    mezcla(t,V,g,**dict(dict(sal=.07,eco=.05,seg=.8,eco_n=4,lo=100,doble=.08),**kw))
def canta(t,L,g=-2.,mira=None,**kw):
    """L: [(frase, compás)] o [(frase, compás, casillas de más, dB)]. Con mira=(frases, compases) escribe qué tal encaja cada una en cada sitio y no canta."""
    H=armonia(t)
    if mira:
        for n in mira[0]:
            y,N=frase(n,t.bpm);v=[encaja(H,N,c) for c in mira[1]];print('%-38s %4.1f c |'%(n,len(y)/16/t.st),' '.join('%2d:%+.2f'%(c,q) for c,q in zip(mira[1],v)),flush=True)
        raise SystemExit
    V=np.zeros(t.n);fin=0;no=[]
    for z in L:
        n,c=z[:2];x=z[2] if len(z)>2 else 0;v=z[3] if len(z)>3 else 0;y,N=frase(n,t.bpm);d=int((c*16+x)*t.st+.012*SR);e=min(t.n,d+len(y));q=encaja(H,N,c+x/16);V[d:e]+=y[:e-d]*dB(v)
        if q<.35:no.append((n,c,round(q,2)))
        if d<fin-.1*SR:no.append((n,c,'pisa a la anterior'))
        fin=e
    print(t.i,'frases',len(L),'| encajan mal:',no or 'ninguna',flush=True);mezcla(t,V,g,**kw)
