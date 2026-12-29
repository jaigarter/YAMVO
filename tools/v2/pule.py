"""pule.py id… : le da a cada canción el color de los discos de referencia de su estilo (media de su espectro, por tercios de octava),
   sube la música si se quedó detrás de la batería, deja el bajo en el centro y calcula los volúmenes. Deja D/pule/<id>.<pista>.flac y D/<id>.eq.json
   Además: junta lo que está en contrafase (en un móvil se cancelaba y sonaba hueco), aparta el bajo cuando pega el bombo y le devuelve el ataque a la batería.
   Si hay D/<id>.cor.json (lo escribe corrige.py oyendo la canción terminada), lo suma al color."""
import sys,os,json,glob,numpy as np,soundfile as sf
SR=44100;S='/tmp/claude-0/s/762393244951/scratchpad';D=os.environ.get('D',S+'/v40/obra');os.makedirs(D+'/pule',exist_ok=True);RF=S+'/v40/ref'
REF=dict(hh=['Pete_Rock','The_Roots'],lf=['Pete_Rock','The_Roots'],ho=['Bring_It','Ritmo','Julie'],de=['Bring_It','Ritmo','Kiss'],ga=['Ritmo','Julie','Kiss'],ni=['Inferno','Ce_Soir-35'],du=['Inferno','Ce_Soir-35'])
B=np.geomspace(28,16500,29)
def esp(x,sr=SR):
    x=x.mean(1) if x.ndim>1 else x;N=8192;w=np.hanning(N);P=0;n=0
    for i in range(0,len(x)-N,N):P=P+np.abs(np.fft.rfft(x[i:i+N]*w))**2;n+=1
    f=np.fft.rfftfreq(N,1/sr);return np.array([10*np.log10(P[(f>=a)&(f<max(b,a+6))].mean()*(b-a)/n+1e-9) for a,b in zip(B[:-1],B[1:])])
def ref(e,c={}):
    if e not in c:
        L=[]
        for n in REF[e]:
            for g in glob.glob(f'{RF}/{n}*'):x,sr=sf.read(g);v=esp(x,sr);L.append(v-10*np.log10((10**(v/10)).sum()))
        c[e]=np.mean(L,0)
    return c[e]
def fir(db,lim=(-4.5,6)):
    db=np.convolve(np.pad(db,1,'edge'),[.25,.5,.25],'valid');db=np.clip(db,*lim);m=np.sqrt(B[:-1]*B[1:]);N=8192;f=np.fft.rfftfreq(N,1/SR);g=np.interp(np.log(np.maximum(f,15)),np.log(m),db);g[f<24]=-30;g[f>17500]=min(0,db[-1]);h=np.fft.irfft(10**(g/20));return np.roll(h,N//2)*np.hanning(N)
from scipy.signal import oaconvolve,butter,sosfiltfilt,sosfilt
lu=lambda x:(lambda q:10*np.log10(q[q>q.max()*.02].mean()+1e-12))(np.array([np.mean(x[i:i+SR//2]**2) for i in range(0,len(x)-SR//2,SR//2)]))
FB=np.array([20,120,200,350,700,1500,4000,16000]);TS=dict(m=np.array([-26,-22,-13,-9,-8,-7,-6,-6.]),d=np.array([-28,-24,-16,-11,-9,-8,-7,-7.]))
def centra(x,que):
    """Anchura que aguanta en mono: en cada banda, los lados no pasan de lo que llevan los discos. Lo que sobra no se tira: se pasa al centro girado 90 grados, que ni se cancela ni cambia el volumen."""
    N=4096;H=1024;w=np.sqrt(np.hanning(N+1)[:N]).astype('f4');n=len(x);P=np.pad(x,((N,N+H),(0,0)));M=(P[:,0]+P[:,1])/2;S_=(P[:,0]-P[:,1])/2;f=np.fft.rfftfreq(N,1/SR);T=10**(np.interp(np.log(np.maximum(f,15)),np.log(FB),TS[que])/10)
    o=np.zeros((len(P),2),'f4');nf=(len(P)-N)//H;Z=np.zeros((2,N//2+1));C=8192//4;bi=np.digitize(f,np.geomspace(60,16000,25));cn=np.maximum(1,np.bincount(bi,minlength=26));a=np.exp(-H/SR/.6)
    ix=(np.arange(nf)*H)[:,None]+np.arange(N)
    for c in range(0,nf,C):
        i=ix[c:c+C];A=np.fft.rfft(M[i]*w,axis=1);B_=np.fft.rfft(S_[i]*w,axis=1);pa=np.abs(A)**2;pb=np.abs(B_)**2
        ba=np.stack([np.bincount(bi,r,26)/cn for r in pa]);bb=np.stack([np.bincount(bi,r,26)/cn for r in pb]);
        for q in range(len(i)):  # potencia de cada banda, suavizada medio segundo
            Z=[ba[q],bb[q]] if c==0 and q==0 else [a*Z[0]+(1-a)*ba[q],a*Z[1]+(1-a)*bb[q]];ba[q],bb[q]=Z
        m=ba[:,bi]+1e-12;s=bb[:,bi]+1e-12;t=(m+s)/(1+T);ex=s>T*m;gs=np.where(ex,np.sqrt(t*T/s),1);gm=np.where(ex,np.sqrt(np.maximum(0,(t-m)/s)),0)
        A2=np.fft.irfft(A+1j*gm*B_,N,axis=1)*w;B2=np.fft.irfft(B_*gs,N,axis=1)*w
        for q in range(len(i)):p=i[q,0];o[p:p+N,0]+=A2[q]+B2[q];o[p:p+N,1]+=A2[q]-B2[q]
    return (o[N:N+n]/2).astype('f4')
def ataque(x,db):
    """Le devuelve el golpe a la batería: sube solo los primeros milisegundos de cada ataque. db por bandas: (graves, medios, agudos)."""
    y=np.zeros_like(x);r=x
    for fc,g in((150,db[0]),(2500,db[1]),(None,db[2])):
        if fc:b=sosfiltfilt(butter(2,fc,'low',fs=SR,output='sos'),r,axis=0).astype('f4');r=r-b
        else:b=r
        if g:
            h=44;n=len(b)//h;e=np.sqrt((b[:n*h].reshape(n,h,2)**2).mean((1,2)))+1e-6;l=np.log(e);from numpy import exp
            def sig(at,re):
                o=np.empty(n);v=l[0]
                for i in range(n):v+=(l[i]-v)*(at if l[i]>v else re);o[i]=v
                return o
            d=np.maximum(0,sig(.8,.05)-sig(.055,.012));G=g*np.clip(d/1.6,0,1);G=np.concatenate([G[1:],G[-1:]]);k=np.interp(np.arange(len(b)),np.arange(n)*h+h/2,G);b=b*(10**(k/20))[:,None].astype('f4')
        y=y+b
    return y
def aparta(b,o,db,ms=105):
    """El bajo se agacha un momento cada vez que pega el bombo de verdad, y vuelve: los dos se oyen y ninguno se come al otro."""
    g=np.zeros(len(b),'f4');L=int(SR*ms/1000*3);t=np.arange(L)/SR*1000;pre=int(.004*SR);c=np.concatenate([np.linspace(0,1,pre),np.where(t<18,1,np.exp(-(t-18)/ms*1.6))])
    for q,v in o['K']:
        if v<.34:continue
        i=int(q*60/o['bpm']*SR)-pre;z=slice(max(0,i),max(0,min(len(g),i+len(c))));k=c[max(0,-i):max(0,-i)+z.stop-z.start]*min(1,.5+v*.6);g[z]=np.maximum(g[z],k)
    return b*(10**(-db*g/20))[:,None]
def brillo(d,falta):
    """Platos con aire cuando la toma sale apagada: armónicos de los propios platos, solo por encima de 8 kHz."""
    s=sosfiltfilt(butter(3,[3500,8500],'band',fs=SR,output='sos'),d,axis=0);h=np.abs(s);h=sosfiltfilt(butter(5,8500,'high',fs=SR,output='sos'),h,axis=0);h=sosfiltfilt(butter(3,15500,'low',fs=SR,output='sos'),h,axis=0);r=sosfiltfilt(butter(5,8500,'high',fs=SR,output='sos'),d,axis=0);pr=(r**2).mean()+1e-12;ph=(h**2).mean()+1e-12
    return (d+h*np.sqrt(max(0,10**(falta/10)-1)*pr/ph)).astype('f4')
PEGA=dict(hh=(6,3.5,1),lf=(5,3,0),ho=(3,1,0),de=(2.5,1,0),ga=(3,1.5,0),ni=(3,0,0),du=(3,0,0))
AFINA={'lf1-2':{'b':12}}  # centésimas: una pista que sale baja respecto a las demás
def afina(x,ct):
    from pedalboard import time_stretch
    y=time_stretch(x.T,SR,1.0,ct/100,high_quality=False).T;n=len(x);return np.pad(y,((0,max(0,n-len(y))),(0,0)))[:n].astype('f4')
def hace(i):
    e=i[:2];T={os.path.basename(g).split('.')[1]:sf.read(g,dtype='float32')[0] for g in glob.glob(f'{D}/pistas/{i}.*.flac')};O0=json.load(open(f'{D}/{i}.json'))
    for k,c in AFINA.get(i,{}).items():T[k]=afina(T[k],c)
    for k in T:
        if k!='b':T[k]=centra(T[k],'d' if k=='d' else 'm')
    T['d']=ataque(T['d'],PEGA[e])
    if e in('hh','lf') and 'b' in T:T['b']=aparta(T['b'],O0,3.5)
    mz=sum(T.values());v=esp(mz);v=v-10*np.log10((10**(v/10)).sum());c=ref(e)-v;m=np.sqrt(B[:-1]*B[1:]);cr=f'{D}/{i}.cor.json';falta=float(np.mean(c[(m>8000)&(m<14000)])-np.average(c,weights=((m>90)&(m<3000)).astype(float)));c=(c-np.average(c,weights=((m>90)&(m<3000)).astype(float)))*.65;c=np.clip(c,-4,np.where(m>4500,3.5,np.where(m<45,4,5)));c=c+np.array(json.load(open(cr))['c']) if os.path.exists(cr) else c;h=fir(c,(-7,7))  # arriba, con cuidado: subir mucho el aire saca soplido
    O={k:oaconvolve(x,h[:,None],mode='same',axes=0) for k,x in T.items()}
    if falta>5:O['d']=brillo(O['d'],min(6,falta-3.5))
    if 'b' in O:  # por debajo de 150 Hz, el bajo al centro
        s=butter(3,150,'low',fs=SR,output='sos');lo=sosfiltfilt(s,O['b'],axis=0);O['b']=O['b']-lo+lo.mean(1,keepdims=True)
    mu=[k for k in O if k not in 'dbv'];lm=10*np.log10(sum(10**(lu(O[k])/10) for k in mu)) if mu else -99;ld=lu(O['d']);sube=float(np.clip((ld-(5.5 if e in('hh','de','lf') else 7))-lm,0,3)) if mu else 0
    tot=lu(sum(O.values()));g=10**((-17-tot)/20)
    for k,x in O.items():
        y=x*g*(10**(sube/20) if k in mu else 1);p=np.abs(y).max();y=y if p<.98 else y*(.98/p);sf.write(f'{D}/pule/{i}.{k}.flac',y.astype('f4'),SR,subtype='PCM_24')
    json.dump(dict(sube=round(sube,1),eq=[round(float(q),1) for q in c]),open(f'{D}/{i}.eq.json','w'));print(i,'música +%.1f'%sube,'| eq',' '.join(f'{int(a)}:{q:+.0f}' for a,q in zip(m[::3],c[::3])),flush=True)
if __name__=='__main__':
    for i in sys.argv[1:]:hace(i)
