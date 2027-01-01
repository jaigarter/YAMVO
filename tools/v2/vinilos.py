"""vinilos.py: samplear como ellos, con discos tocados por personas (licencia libre, ver creditos.json). Las canciones están en siete.py.
   · El disco llega separado (batería, bajo y lo demás). Se gira entero a otra velocidad, como un plato: sube o baja de tono todo a la vez, así que nunca se desafina consigo mismo.
   · El bajo es el del músico, sin senos inventados por debajo.
   · El baile se copia del batería del disco: nuestros golpes caen donde caen los suyos, casilla a casilla.
   · sp12() es la SP-1200: el golpe entra acelerado, a 26 kHz y 12 bits, y sale frenado. s950() es el filtro del S950: 36 dB por octava."""
import soxr
from mpc import *
ST=S+'/v48/st';MP=S+'/v48/mapas.json'
def s950(y,f):return sosfiltfilt(bw(f,'lowpass',3),y,axis=0)
def sp12(y,tono=0.,v=5.):
    """tono: semitonos finales. v: lo que se acelera al grabar (de 33 a 45 son 5,3) y se frena al tocar."""
    k=2**(v/12);a=soxr.resample(y,SR*k,26040,quality='HQ') if k!=1 else soxr.resample(y,SR,26040);p=np.abs(a).max()+1e-9;a=np.round(a/p*2047)/2047*p
    n=int(len(a)/26040*SR*k/2**(tono/12));i=(np.arange(n)*26040/SR/k*2**(tono/12)).astype(int);o=a[np.minimum(i,len(a)-1)]   # salta muestras en vez de suavizar: de ahí el grano
    return corta(o,None,13500)
def golpes_(y,lo=90,hi=14000,piso=.12):
    """Dónde empieza cada golpe, con un milisegundo de precisión: (muestras, fuerza)."""
    z=corta(y[:,None],lo,hi)[:,0];k=32;e=np.sqrt((z[:len(z)//k*k].reshape(-1,k)**2).mean(1));r=np.zeros_like(e);r[5:]=np.maximum(0,e[5:]-e[:-5]);u=np.percentile(r,99.7);J=np.array([j for j in range(40,len(r)-40) if r[j]==r[j-40:j+41].max() and r[j]>piso*u]);return (J-2.5)*k,r[J]/u
class Vinilo:
    def __init__(s,i,bpm,u=0.):
        m=json.load(open(MP))[str(i)];r=bpm/m['bpm'];s.i,s.bpm,s.st=str(i),bpm,12*np.log2(r);s.tono=m['off']+s.st;s.s=60/bpm*SR;s.P={}
        for k in('drums','bass','other','guitar','piano','vocals'):
            x=sf.read(f'{ST}/{i}/{k}.flac',dtype='float32',always_2d=True)[0];s.P[k]=soxr.resample(x,SR*r,SR,quality='VHQ').astype('f8') if abs(r-1)>1e-5 else x.astype('f8')
        n=min(map(len,s.P.values()));s.P={k:v[:n] for k,v in s.P.items()};t=sum(s.P.values());g=np.sqrt(np.mean(t**2))*8;s.P={k:v/g for k,v in s.P.items()};s.u=m['t0']/r*SR+u*4*s.s;s._fase();s.n=int((n-s.u)/s.s/4);s.baile=s._baile()
    def _fase(s):
        """El uno de verdad: se corre la rejilla hasta que el dos y el cuatro del batería caen en su sitio (cada disco traía entre 3 y 36 ms de error)."""
        t,w=golpes_(s.P['drums'].mean(1),1500,14000);q=s.s/4;v=[]
        for _ in range(2):
            z=(t-s.u)/q;c=np.round(z);ok=(c>=0)&((c%16==4)|(c%16==12))&(w>.3);v.append(float(np.median((z-c)[ok])*q));s.u+=v[-1]
        s.fase=sum(v)/SR*1000;s.G=golpes_(s.P['drums'].mean(1));print(s.i,'desfase del disco corregido: %+.0f ms'%s.fase)
    def _baile(s):
        """Cuánto se adelanta o se atrasa el batería en cada casilla (en casillas). Las que casi no toca se quedan rectas, salvo las impares, que llevan el vaivén de las demás."""
        d=s.P['drums'].mean(1);z=corta(d[:,None],1500,15000)[:,0];k=64;e=uniform_filter1d(np.sqrt((z[:len(z)//k*k].reshape(-1,k)**2).mean(1)),4);a=np.maximum(0,e-np.roll(e,6));a[:8]=0;u=np.percentile(a,99.5);q=s.s/4/k;J=[j for j in range(8,len(a)-8) if a[j]==a[j-8:j+9].max() and a[j]>.12*u];P=[[] for _ in range(16)]
        for j in J:x=(j-s.u/k)/q;c=int(np.round(x));P[c%16].append((x-c,a[j])) if c>=0 else 0
        v=np.array([np.median([x for x,_ in p]) if len(p)>3 else np.nan for p in P]);i=np.nanmedian(v[1::2]) if np.isfinite(v[1::2]).any() else 0.;pr=np.nanmedian(v[::2]);o=np.array([x if np.isfinite(x) else (i if n%2 else pr) for n,x in enumerate(v)])-pr;return np.clip(o,-.1,.45)
    def da(s,que):
        """Suma de pistas del disco: 'm' la música (todo menos batería y bajo), 't' todo, o nombres sueltos."""
        Q=dict(m=('other','guitar','piano','vocals'),n=('other','guitar','piano'),t=tuple(s.P))
        if que not in s.P:s.P[que]=sum(s.P[k] for k in Q[que])
        return s.P[que]
class Mesa(Tema):
    """Una canción hecha girando un disco. El tempo y el baile los pone él."""
    def __init__(s,i,est,d,par,key,L=-11.,men=1):
        Tema.__init__(s,i,est,d.bpm,key,par,sw=.5,L=L);s.D_=d;s.men=men;s.est=est;s.de={}
    def t(s,c,x=0.):
        d=s.D_;r=s.de.get(int(np.floor((c*16+x)/4+1e-6)))
        if r is not None and s.est!='house':   # donde cayó el golpe del batería en ESE compás; si ahí no tocó, su baile de siempre
            p=d.u+r*d.s+((c*16+x)%4)/4*d.s;j=np.flatnonzero(np.abs(d.G[0]-p)<.38*d.s/4)
            if len(j):k=j[np.argmax(d.G[1][j]*np.exp(-np.abs(d.G[0][j]-p)/(.25*d.s/4)))];return (c*16+x)*s.b+(d.G[0][k]-p)/SR
        x=c*16+x;b=d.baile if s.est!='house' else np.where(np.arange(16)%4,np.clip(d.baile,-.06,.2),0.);j=int(np.floor(x+1e-6));f=x-j;return (x+(1-f)*b[j%16]+f*b[(j+1)%16])*s.b
    def pone(s,k,que,L,d=None,v=1.,lo=None,hi=None,pre=6.,cola=3.):
        """L: [(compás de destino, compás del disco, negras[, volumen])], con decimales: 3.25 es la segunda negra del tres. El trozo entra 6 ms antes, para no comerse el ataque."""
        d=d or s.D_;X=d.da(que)
        if lo or hi:X=d.P.setdefault(f'{que}{lo}{hi}',corta(X,lo,hi))
        o=s.pista(k);p=int(pre*SR/1000);q=int(cola*SR/1000)
        for z in L:
            c,f,n=z[:3];w=z[3] if len(z)>3 else 1.
            if k=='x' and d is s.D_ and abs(c*4-round(c*4))<1e-6:s.de.update({round(c*4)+e:f*4+e for e in range(int(np.ceil(n)))})
            a=int(d.u+f*4*d.s)-p;m=int(n*s.st*4)+p+q;r=max(0,-a);y=X[a+r:a+m].copy();f0=min(p,len(y)//3)
            y[:f0]*=np.sin(np.linspace(0,np.pi/2,f0))[:,None]**2;y[-p:]*=np.cos(np.linspace(0,np.pi/2,min(p,len(y))))[:,None]**2;pon(o,y,c*16*s.st-p+r,v*w)
    def gira(s,ks,a,n,src,l,mapa=None,**kw):
        """Da vueltas a l compases del disco desde src. ks: {'p':'m','b':'bass',…}. mapa: orden de las negras (None calla)."""
        for k,que in ks.items():
            R=[]
            for c in range(0,n,l):
                m=min(l,n-c)
                if mapa is None:R.append((a+c,src,m*4));continue
                M=mapa[:m*4];i=0
                while i<len(M):
                    j=i+1
                    while j<len(M) and M[i] is not None and M[j]==M[j-1]+1:j+=1
                    if M[i] is not None:R.append((a+c+i/4,src+M[i]/4,j-i))
                    i=j
            s.pone(k,que,R,**kw)
    def pica(s,k,que,a,n,src,l,pat,**kw):
        """Picar: en cada casilla marcada vuelve a sonar desde su principio el trozo de disco que toca. Los guiones alargan."""
        pat=pat.replace(' ','');P=len(pat)//16
        for c in range(n):
            q=pat[(c%P)*16:(c%P)*16+16];x=0
            while x<16:
                if q[x] in '.-':x+=1;continue
                j=x+1
                while j<16 and q[j]=='-':j+=1
                s.pone(k,que,[(a+c+(s.t(0,x)/s.b)/16,src+c%l+(x//4)/4,(j-x)/4,int(q[x])/9)],**kw);x=j
    def filtra(s,k,P,res=.7):
        f=np.exp(np.interp(np.arange(s.n)/s.st/16,[p[0] for p in P],[np.log(p[1]) for p in P]));s.T[k]=_bar(s.T[k],f,res,float(SR))
    def abre(s,k,g):
        """Anchura de una pista: 1 como está en el disco, 0 al centro."""
        m=s.T[k].mean(1,keepdims=True);s.T[k]=m+(s.T[k]-m)*g
    calla=Cinta.calla
from mpc import _barre as _bar

# ================= la mesa: el peso de cada cosa y el color, los de sus discos (docs/SIETE.md)
PESO=dict(hh=dict(d=-2.3,b=-8.,m=-6.3),ho=dict(d=-2.6,b=-7.,m=-6.2))   # dB sobre el total: batería, bajo, música. Se ajusta con lo medido en los 122 avances
BANDA=[20,60,120,250,500,1000,2000,4000,8000,16000]
def _ref(fam):
    M=json.load(open(S+'/v48/m1.json'));F=dict(hh=('tribe','nas','peterock','pharcyde'),ho=('nelson','stussy','veen'))[fam];K=[k for k in M if k.split('-')[0] in F];return np.array([np.median([M[k][f'b{b}'] for k in K]) for b in BANDA[:-1]])
def bandas(x):
    m=x.mean(1);n=4096;k=len(m)//n;E=(np.abs(np.fft.rfft(m[:k*n].reshape(k,n)*np.hanning(n),axis=1))**2);p=E.sum(1);E=E[p>p.max()*.02].mean(0);f=np.fft.rfftfreq(n,1/SR);return np.array([10*np.log10(E[(f>=a)&(f<b)].sum()/E.sum()+1e-9) for a,b in zip(BANDA[:-1],BANDA[1:])])
def curva_eq(x,g):
    """La misma curva suave para todas las pistas: así la suma sigue siendo la mezcla."""
    N=len(x);M=soxr and int(2**np.ceil(np.log2(N)));f=np.fft.rfftfreq(M,1/SR);c=np.sqrt(np.array(BANDA[:-1])*np.array(BANDA[1:]));G=np.interp(np.log(f+1),np.log(c+1),g);return np.stack([np.fft.irfft(np.fft.rfft(x[:,q],M)*10**(G/20),M)[:N] for q in range(2)],1)
GR=lambda k:'d' if k in 'kchx' else 'b' if k=='b' else 'm'
def remata(t,fam,rel,AG=None,SA=None,ec=None,peso=None,tope=3.,sala_=1.):
    """rel: dB de unas pistas respecto a otras de su mismo grupo (batería: k c h x; música: lo demás). El peso de cada grupo lo pone PESO."""
    t.roces();T=t.T
    if 'x' in T:
        a,_=golpes_(T['x'].mean(1));b,wb=golpes_(sum(T[k].mean(1) for k in 'kc' if k in T),90,14000,.25);e=np.array([a[np.argmin(np.abs(a-q))]-q for q in b])/SR*1000;e=e[np.abs(e)<70];print(t.i,'nuestros golpes contra los del disco: %+.0f ms de media, %.0f%% a menos de 12 ms, %.0f%% entre 15 y 70'%(np.median(e),100*np.mean(np.abs(e)<12),100*np.mean(np.abs(e)>15)),flush=True)
    act=lambda x:10*np.log10(np.mean(x**2)+1e-12)
    for k in list(T):
        if np.abs(T[k]).max()<1e-7:del T[k]
    T['k']=doma(T['k'],8. if fam=='hh' else 6.)
    for k in T:T[k]=T[k]*dB(-20+rel.get(k,0)-niv2(T[k]))
    R_=np.zeros((t.n,2))
    for k,(g,rt) in (SA or {}).items():
        if k in T:R_+=moja(corta(T[k],300,9000),sala(rt,5+ord(k[0]),.018,300,8000))*g
    for k,(g,n4,f) in (ec or {}).items():
        m=corta(T[k].mean(1),400,3600);d=int(n4*t.st)
        for q in range(1,6):R_[d*q:,q%2]+=m[:t.n-d*q]*g*f**(q-1);R_[d*q:,1-q%2]+=m[:t.n-d*q]*g*f**(q-1)*.4
    if np.abs(R_).max()>0:T['r']=R_
    for k,(p,f) in (AG or {}).items():
        if k in T:T[k]=T[k]*aparta(t.n,t.GK,p,60/t.bpm*1000*f)
    T.update({k:(centro(v) if k!='k' else v) for k,v in T.items()});P=dict(PESO[fam],**(peso or {}))
    for _ in range(2):
        G={g:sum(v for k,v in T.items() if GR(k)==g) for g in 'dbm'};
        for k in T:T[k]=T[k]*dB(-14+P[GR(k)]-act(G[GR(k)]))
    g=np.clip(_ref(fam)-bandas(sum(T.values())),-tope,tope);g[0]=min(g[0],1.5);g=np.convolve(np.pad(g,1,'edge'),[.2,.6,.2],'valid');T={k:curva_eq(v,g) for k,v in T.items()};b=bandas(sum(T.values()));print(t.i,'eq',g.round(1).tolist(),'| bandas',b.round(1).tolist(),flush=True)
    V=None
    if getattr(t,'V_',None):   # la voz, medida contra la base solo donde canta
        V,gv=t.V_;M=sum(T.values());n=len(V)//4410*4410;b=lambda x:(corta(x,150)[:n].reshape(-1,4410,2)**2).mean((1,2));e=b(V);q=e>np.percentile(e,99)*.03;V=V*dB(10*np.log10(b(M)[q].mean()/e[q].mean())+gv)
    return deja(t.i,t.bpm,t.key,t.men,t.com,t.par,T,t.L,t.LK,t.LC,t.LH,V=V)
