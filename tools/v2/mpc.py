"""mpc.py: hacer canciones como se hacían, con discos cortados. Las canciones están en cortes.py.
   Un disco da el sample (de 180 Hz para arriba) y también el bajo (lo que toca el contrabajo, de 180 para abajo, con un grave limpio que le sigue la nota).
   Encima va la batería: bombos y cajas apilados, y una rotura tocada por debajo que pone lo humano. El volumen de cada cosa es el medido en discos de verdad: la batería manda y el sample va detrás."""
from taller import *
from disco_ import abre,bucles,uno as cual_uno,DIS,CA
import json as _j
PED={j['id']:j for f in('d1','d2','d3','d4','d5','d6') if os.path.exists(f'{S}/v47/{f}.json') for j in _j.load(open(f'{S}/v47/{f}.json'))}
def lp4(x,f):return sosfiltfilt(bw(f,'lowpass',2),x,axis=0)
from motores import pide,motor
class Disco:
    def __init__(s,i,st=0,u=None,a=None):
        """a: tempo exacto al que tiene que ir (para que dos discos encajen se le da un pelín más o menos de velocidad)."""
        pide('disco',i)
        if a:b=abre(i,st,PED[i]['b'])['bpm'];st=st+12*np.log2(a/b)
        R=abre(i,st,PED[i]['b']);s.i,s.R=i,R;s.x=R['x'].astype('f8');s.x/=np.sqrt(np.mean(s.x**2))*8;s.s=R['s'];s.bpm=R['bpm'];s.key=R['key'];s.u=cual_uno(R)[0] if u is None else u;s.n=int((len(s.x)/s.s-s.u)/4);g=lp4(s.x,170).mean(1);s.g=g;s.f=s._nota(g)
    def _nota(s,g):
        """La nota del bajo a cada momento (para doblarlo con un seno limpio)."""
        import librosa;fi=f'{CA}/{s.i}.{round((s.bpm*1000))}.npy'
        if os.path.exists(fi):m=np.load(fi)
        else:
            y=resample_poly(g,1,20).astype('f4');f,v,_=librosa.pyin(y,fmin=32,fmax=170,sr=SR/20,frame_length=256,hop_length=32,resolution=.1,switch_prob=.02);m=np.where(v,np.round(69+12*np.log2(np.nan_to_num(f,nan=440.)/440)),0);n=len(m);q=np.r_[0,np.flatnonzero(np.diff(m))+1,n];R=[[a,b,m[a]] for a,b in zip(q,q[1:])]
            while True:   # lo que dura menos de una décima no es una nota: es el roce del dedo al atacar la siguiente
                k=min((k for k in range(len(R)) if (R[k][1]-R[k][0])*640/SR<(.10 if s.bpm<115 else .065) or R[k][2]==0),key=lambda k:R[k][1]-R[k][0],default=None)
                if k is None or len(R)<2:break
                j=k+1 if k+1<len(R) and R[k+1][2] else k-1 if k and R[k-1][2] else min(k+1,len(R)-1) if k+1<len(R) else k-1;R[j][0]=min(R[j][0],R[k][0]);R[j][1]=max(R[j][1],R[k][1]);R.pop(k);O=[]
                for r in R:
                    if O and O[-1][2]==r[2]:O[-1][1]=r[1]
                    else:O.append(r)
                R=O
            for a,b,h in R:m[a:b]=h
            np.save(fi,m)
        s.gm=m;s.cam=int((np.diff(m)!=0).sum());j=np.minimum((np.arange(len(g))/640).round().astype(int),len(m)-1);return 440*2**((m[j]-69)/12)
    def seno(s,piso=36.):
        """El mismo bajo, hecho con un seno: sigue la nota y la fuerza del músico."""
        f=s.f.copy();
        while (f<piso).any():f[f<piso]*=2
        f=np.where(f>piso*2,f/2,f);f=uniform_filter1d(f,int(.008*SR));e=np.sqrt(uniform_filter1d(s.g**2,int(.03*SR)).clip(0));return np.sin(2*np.pi*np.cumsum(f)/SR)*e*1.4
    def trozo(s,n0,n,pre=.010,post=.002):
        """De la negra n0 (contada desde el primer compás), n negras, con un pelín de más a cada lado para que el empalme no se note."""
        a=(s.u+n0)*s.s;return int(round(a-pre*SR)),int(round(a+n*s.s+post*SR)),pre,post
class Cinta(Tema):
    """Una canción hecha con discos. El tempo lo pone el disco principal."""
    def __init__(s,i,est,d,par,sw=.56,L=-11.,key=None):
        Tema.__init__(s,i,est,d.bpm,d.key if key is None else key,par,sw=sw,L=L);s.D=d;s.B=np.zeros((s.n,2))
    def corta(s,k,d,L,bajo=True,v=1.,lo=170,sue=0,vb=1.):
        """L: [(compás.negra de destino, compás.negra del disco, negras)] en compases con decimales (12.5 = la tercera negra del doce). Con bajo, el grave del mismo trozo va a la pista del bajo."""
        o=s.pista(k);X=getattr(d,'_hi',None)
        if X is None or d._lo!=lo:X=d._hi=d.x-lp4(d.x,lo);d._lo=lo;d._sub=d.seno()
        for z in L:
            c,q,n=z[:3];w=z[3] if len(z)>3 else 1.;a,b,p,r=d.trozo(q*4,n);m0=max(0,-a);y=X[max(0,a):b].copy();P=int(p*SR)-m0
            f=np.ones(len(y));Q=min(int(.012*SR),len(y)//3);w_=np.sin(np.linspace(0,np.pi/2,Q));f[:Q]*=w_;f[-Q:]*=w_[::-1];i=s.lugar(c)-P;pon(o,y*f[:,None],i,v*w)
            if bajo:g=np.stack([d.g,d._sub],1)[max(0,a):b]*f[:,None];pon(s.B,g,i,w*vb)
    def pica(s,k,d,a,n,src,l,pat,**kw):
        """Picar el disco: en cada casilla marcada de pat suena, desde su principio, la negra del disco que toca en ese momento. Los huecos son silencio. Un número menor de 9 suena más flojo."""
        pat=pat.replace(' ','');P=len(pat)//16
        for c in range(n):
            q=pat[(c%P)*16:(c%P)*16+16]
            for x in range(16):
                if q[x] in '.-':continue
                j=x+1
                while j<16 and q[j]=='-':j+=1   # los guiones alargan
                s.corta(k,d,[(a+c+x/16,src+c%l+(x//4)/4,min((j-x)/4,1.),int(q[x])/9)],**kw)
    def lugar(s,c):
        """Dónde cae el compás c: los trozos que entran en una semicorchea de las que bailan, bailan con la batería."""
        b=int(c+1e-6);x=(c-b)*16;return s.t(b,int(round(x)))*SR if abs(x-round(x))<.02 and round(x)%2 else c*16*s.st
    def gira(s,k,d,a,n,src,l,mapa=None,**kw):
        """Da vueltas a l compases del disco desde src, n compases a partir de a. mapa: en qué orden, por negras (0,1,2…); sin mapa, tal cual."""
        for c in range(0,n,l):
            m=min(l,n-c)
            if mapa is None:s.corta(k,d,[(a+c,src,m*4)],**kw)
            else:
                M=mapa[:m*4];i=0
                while i<len(M):   # junta las negras seguidas para no cortar de más
                    j=i+1
                    while j<len(M) and M[j]==M[j-1]+1 and M[i] is not None:j+=1
                    if M[i] is not None:s.corta(k,d,[(a+c+i/4,src+M[i]/4,j-i)],**kw)
                    i=j
    def bajo(s,real=1.,sub=.9,hi=170,drv=1.6):
        """Junta el contrabajo del disco y su seno, y le saca un poco de cuerpo para que se oiga en un móvil."""
        r=lp4(s.B[:,0],hi)*real+s.B[:,1]*sub;m=np.abs(r).max()+1e-9;ca=np.tanh(corta(r,60,None)/m*drv*2.2);ca=corta(ca,110,520)*m*.22;y=r+ca;s.T['b']=corta(np.stack([y,y],1),30)
    def filtra(s,k,P,res=.7):
        """La mano en el filtro: P=[(compás, hercios)…]. Es como se abre un sample en la SP-1200."""
        f=np.exp(np.interp(np.arange(s.n)/s.st/16,[p[0] for p in P],[np.log(p[1]) for p in P]));s.T[k]=_barre(s.T[k],f,res,float(SR))
    def calla(s,Q,ks):
        """Mutes, como en la mesa: Q=[(compás, casilla, casillas)…]"""
        g=np.ones(s.n)
        for c,x,l in Q:g[int(s.t(c,x)*SR-.004*SR):int(s.t(c,x+l)*SR-.004*SR)]=0
        g=uniform_filter1d(g,int(.006*SR))[:,None]
        for k in ks:
            if k in s.T:s.T[k]=s.T[k]*g
    def rotura(s,d,q,v=1.,src=0,l=2,lo=140,hi=11000,k='x',no=()):
        """La batería tocada, por debajo de los golpes: pone el suelo, las notas fantasma y la sala."""
        X=corta(d.x,lo,hi);o=s.pista(k);A=s.c(q);r=SR and d.s/(s.st*4)
        for n,c in enumerate(A):
            if c in no:continue
            for b in range(4):   # negra a negra: aunque el disco vaya a otro tempo, cada golpe cae en el suyo
                a=int((d.u+((src+n%l)*4+b))*d.s-.004*SR);w=int(min(d.s,s.st*4)+.008*SR);y=X[max(0,a):a+w].copy();f=int(.004*SR);y[:f]*=np.linspace(0,1,f)[:,None];y[-f:]*=np.linspace(1,0,f)[:,None];pon(o,y,(c*16+b*4)*s.st-.004*SR,v)
@njit(cache=True)
def _barre(x,f,q,sr):
    """Filtro de estado variable de dos polos que se mueve sin saltos."""
    o=np.zeros_like(x)
    for c in range(x.shape[1]):
        a1=0.;a2=0.
        for i in range(len(x)):
            g=np.tan(np.pi*min(f[i],sr*.45)/sr);k=1/q;h=1/(1+g*(g+k));v3=x[i,c]-a2;v1=h*(a1+g*v3);v2=a2+g*v1;a1=2*v1-a1;a2=2*v2-a2;o[i,c]=v2
    return o
def pule(T,c=9.5):
    """Batería lista: cajas sin caja de cartón (menos 200 Hz) y picos sujetos golpe a golpe, para que el máster no tenga que aplastar nada."""
    return doma(T,c)
def capas(L,ms=None):
    """Varios golpes en uno: [(kit, golpe, volumen, desde Hz, hasta Hz, semitonos)]. Todos arrancan a la vez y con la onda hacia el mismo lado."""
    Y=[]
    for k,n,v,lo,hi,st in L:
        y=seco(k,n,lo,hi,ms,st);w=y[:int(.012*SR)].mean(1)
        if Y:
            r=Y[0][:int(.012*SR)].mean(1);m=min(len(r),len(w));y=y*(1 if np.dot(r[:m],w[:m])>=0 else -1)
        Y.append(y*v)
    o=np.zeros((max(map(len,Y)),2))
    for y in Y:o[:len(y)]+=y
    return o/np.abs(o).max()
def cuerpo(y,f,ms=150,v=.8,sube=1.6):
    """Un grave limpio debajo del bombo: un seno que cae hasta la nota f y se apaga en ms. Es lo que se siente en el pecho."""
    n=int(ms*3/1000*SR);t=np.arange(n)/SR;g=f*(1+sube*np.exp(-t/.018));s=np.sin(2*np.pi*np.cumsum(g)/SR)*np.exp(-t/(ms/1000/1.6))*np.minimum(1,t/.0015);s[-400:]*=np.linspace(1,0,400);z=corta(y,48);o=np.zeros((max(n,len(y)),2));o[:len(y)]+=z;r=y[:int(.02*SR)].mean(1);w=s[:len(r)]
    if np.dot(r,w[:len(r)])<0:s=-s
    o[:n]+=s[:,None]*v;return o/np.abs(o).max()
def grave_de(key,lo=43.,hi=62.):
    """La nota de la canción que mejor le sienta al bombo: la tónica o la quinta, en la zona que mueve el altavoz."""
    L=[440*2**((m-69)/12) for m in range(24,48) if (m-key)%12 in(0,7)];L=[f for f in L if lo<=f<=hi];return min(L,key=lambda f:abs(f-51)) if L else 50.
