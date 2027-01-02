"""taller.py: con qué se hacen las canciones de esta tanda (las canciones están en temas.py).
   · El tiempo: rejilla recta. Cada grabación se adelanta lo que tarda en llegar a la mitad de su fuerza, así que lo que cae en su sitio es el golpe que se oye, no el principio del archivo.
     Los acordes suenan de una vez, no en abanico. Los ecos van a negras: nunca caen en un hueco del dibujo.
   · Las notas: una melodía se escribe entera (motivo, respuesta, subida, descanso) y roces() avisa si alguien pisa a alguien, la voz incluida.
   · Las pistas se miden donde suenan y se colocan respecto al bombo."""
import sys
from numba import njit
from teclas import *
from musicos import _midi
from techno import bombo,retumbe,acido,HR,baja
from casa import filtro
import voces
hz=lambda m:440*2**((m-69)/12)
NT=lambda t:_midi(t)
# ================= sintetizadores
@njit(cache=True)
def _sierra(o,ini,dur,fre,vel,det,pan,ata,sue,sr,seed):
    """Acordes: cada nota, varias sierras un pelín separadas y repartidas de lado a lado."""
    n=len(o)
    for q in range(len(ini)):
        a=int(ini[q]*sr);L=int((dur[q]+sue)*sr);D=dur[q]*sr
        for d in range(len(det)):
            f=fre[q]*2**(det[d]/12);ph=((q*37+d*61+seed*17)%97)/97.;dt=f/sr;gl=min(1.,1-pan[d]);gr=min(1.,1+pan[d])
            for i in range(L):
                ph+=dt
                if ph>=1:ph-=1
                k=a+i
                if k<0 or k>=n:continue
                y=2*ph-1
                if ph<dt:t=ph/dt;y-=t+t-t*t-1
                elif ph>1-dt:t=(ph-1)/dt;y-=t*t+t+t+1
                e=min(1.,i/(ata*sr))
                if i>D:e*=max(0.,1-(i-D)/(sue*sr))**2
                y*=e*vel[q];o[k,0]+=y*gl;o[k,1]+=y*gr
@njit(cache=True)
def _linea(n,ini,dur,fre,vel,det,pan,des,ata,sue,vib,forma,sr):
    """Una melodía de una sola voz que resbala de nota a nota: el tono no salta, llega. forma: 0 sierra, 1 cuadrada, 2 seno."""
    o=np.zeros((n,2));ph=np.zeros(len(det))
    for d in range(len(det)):ph[d]=(d*.37)%1
    j=-1;f=fre[0];ft=f;e=0.;fin=0.;v=0.;kg=1-np.exp(-1/(des*sr));ka=1-np.exp(-1/(ata*sr));ks=1-np.exp(-1/(sue*sr));t0=0
    for i in range(n):
        while j+1<len(ini) and i>=ini[j+1]*sr:
            j+=1
            if ini[j]*sr>fin+.05*sr:f=fre[j]
            ft=fre[j];fin=(ini[j]+dur[j])*sr;v=vel[j];t0=i
        f+=(ft-f)*kg;on=i<fin;e+=((v if on else 0.)-e)*(ka if on else ks)
        if e<1e-5 and not on:continue
        w=1+vib*min(1.,max(0.,(i-t0)/sr-.25)*2)*np.sin(2*np.pi*4.8*i/sr)
        for d in range(len(det)):
            dt=f*w*2**(det[d]/12)/sr;ph[d]+=dt
            if ph[d]>=1:ph[d]-=1
            p=ph[d]
            if forma==2:y=np.sin(2*np.pi*p)
            else:
                y=2*p-1
                if p<dt:t=p/dt;y-=t+t-t*t-1
                elif p>1-dt:t=(p-1)/dt;y-=t*t+t+t+1
                if forma==1:
                    p2=p+.5
                    if p2>=1:p2-=1
                    z=2*p2-1
                    if p2<dt:t=p2/dt;z-=t+t-t*t-1
                    elif p2>1-dt:t=(p2-1)/dt;z-=t*t+t+t+1
                    y=y-z
            o[i,0]+=y*e*min(1.,1-pan[d]);o[i,1]+=y*e*min(1.,1+pan[d])
    return o
@njit(cache=True)
def _fm(o,ini,fre,vel,ra,idx,ti,ta,fb,sr):
    """Dos osciladores, uno moviendo al otro: metal, tubos, cuerdas de hierro."""
    n=len(o)
    for q in range(len(ini)):
        a=int(ini[q]*sr);p=0.;m=0.;y=0.;L=int(ta*7*sr)
        for i in range(L):
            k=a+i
            if k>=n:break
            t=i/sr;p+=fre[q]/sr;m+=fre[q]*ra/sr;w=np.sin(2*np.pi*m);y=np.sin(2*np.pi*p+idx*vel[q]*np.exp(-t/ti)*w+fb*y);o[k]+=y*vel[q]*np.exp(-t/ta)*min(1.,t/.0008)
ANCHO5=(np.array([-.11,-.05,0.,.045,.10]),np.array([-.9,.5,0.,-.45,.9]));ANCHO3=(np.array([-.09,0.,.085]),np.array([-.7,0.,.7]));UNO=(np.zeros(1),np.zeros(1))
def colchon(N,n,ata=.25,sue=.5,a=ANCHO5):
    o=np.zeros((n,2));N=sorted(N);q=[np.array(x,float) for x in zip(*[(t,d,hz(m),v) for t,d,m,v in N])];_sierra(o,q[0],q[1],q[2],q[3],a[0],a[1],ata,sue,float(SR),3);return o*.1
def linea(N,n,des=.035,ata=.008,sue=.12,vib=.0025,forma=0,a=ANCHO5):
    N=sorted(N);q=[np.array(x,float) for x in zip(*[(t,d,hz(m),v) for t,d,m,v in N])];return _linea(n,q[0],q[1],q[2],q[3],a[0],a[1],des,ata,sue,vib,forma,float(SR))*.2
def metal(N,n,ra=1.41,idx=4.,ti=.05,ta=.12,fb=.2):
    o=np.zeros(n);q=[np.array(x,float) for x in zip(*[(t,hz(m),v) for t,d,m,v in sorted(N)])];_fm(o,q[0],q[1],q[2],ra,idx,ti,ta,fb,float(SR));return np.stack([o,o],1)*.3
def riff(E,n,ab,fb=420.,famt=2.2,tau=.15,res=3.,pul=.55,seno=.4,drv=1.15):
    """El ácido, a doble resolución y en estéreo. E: (segundo, dura, nota, acento 0..1, resbala); ab: la mano en el filtro, en octavas, muestra a muestra."""
    E=sorted(E);n2=2*n;ini,du,fr,ac,ds=[np.array(x) for x in zip(*[(t*HR,d*HR,hz(m),a,z) for t,d,m,a,z in E])];fx=np.repeat(ab,2)[:n2];V=lambda det,sd:baja(acido(n2,ini.astype(float),du.astype(float),fr*(1+det),ac.astype(float),ds.astype(np.int64),1.,float(fb),float(famt),float(tau),float(res),float(pul),.0015,float(seno),float(drv),float(HR),fx,float(sd)))
    c_,l_,r_=V(0,1),V(-.0013,2),V(.0014,3);X=c_[:,None]*.8+corta(np.stack([l_,r_],1),260)*.42;X=corta(X,34);X=campana(X,1500,-2,.8);X=estante(X,5000,-3);bj=sosfiltfilt(bw(180,'lowpass'),X.mean(1));return X-sosfiltfilt(bw(180,'lowpass'),X,axis=0)+bj[:,None]
# ================= músicos a tiempo
def tarda(I,j):
    """Segundos desde que empieza la grabación hasta que el golpe llega a la mitad de su fuerza."""
    if not hasattr(I,'_lat'):I._lat={}
    if j not in I._lat:
        y=np.abs(I._m(j)).max(1)[:int(.08*SR)];e=maximum_filter1d(y,int(.0015*SR));I._lat[j]=float(np.argmax(e>.5*e.max()))/SR
    return I._lat[j]
def toca(I,N,n,sol=.08,ancho=1.):
    o=np.zeros((n,2))
    for t,d,m,v in N:
        v=float(np.clip(v,.05,1));c=min(I.fz,key=lambda f:abs(f-v));j=min((j for j in range(len(I.L)) if I.L[j][1]==c),key=lambda j:abs(I.L[j][0]-m));pon(o,I.nota(m,v,d,sol),(t-tarda(I,j)/2**((m-I.L[j][0])/12)+.0008)*SR)
    if ancho!=1:c=o.mean(1,keepdims=True);o=c+(o-c)*ancho
    return o
@lru_cache(None)
def musico(q):return Pianista(q) if q in CASA or q in('yamaha','vertical','sala') else Musico(q)
def apaga(y,ms):return y*np.exp(-np.arange(len(y))/SR/(ms/1000))[:,None]
def seco(kit,nom,lo=None,hi=None,ms=None,tono=0):
    """Un golpe grabado, recortado para que empiece en su sitio."""
    from motores import pide;pide('kit',kit)
    y=golpe(kit,nom)
    if tono:y=transpon(y,tono)
    y=corta(y,lo,hi);e=maximum_filter1d(np.abs(y).max(1),60);i=int(np.argmax(e>.5*e.max()));y=y[max(0,i-60):]
    if ms:y=apaga(y,ms)
    return y/np.abs(y).max()
niv2=lambda x:(lambda q:10*np.log10(q[q>q.max()*.03].mean()+1e-12))((x[:len(x)//22050*22050].reshape(-1,22050,2)**2).mean((1,2)))
# ================= la canción
class Tema:
    def __init__(s,i,est,bpm,key,par,ref=49.,sw=.5,L=-9.):
        s.i,s.est,s.bpm,s.key,s.ref,s.sw,s.L=i,est,bpm,key,ref,sw,L;s.b=60/bpm/4;s.st=s.b*SR;s.Z=[];a=0
        for l,_ in par:s.Z.append((a,a+l));a+=l
        s.com=a;s.par=[[z[0],p[1]] for z,p in zip(s.Z,par)];s.n=int(a*16*s.st)+int(3*SR);s.r=np.random.default_rng(sum(map(ord,i))*7);s.T={};s.tono={};s.GK=[];s.LK=[];s.LC=[];s.LH=[];s.env={};s.V=None;s.nv=[]
    def t(s,c,x=0.):   # segundo de la casilla x del compás c; con swing, las impares llegan un poco después para todos a la vez
        x=c*16+x;return (x+((2*s.sw-1) if int(np.floor(x+1e-6))%2 else 0))*s.b
    def z(s,q):   # '1-3 5' → secciones
        o=[]
        for p in str(q).split():a,_,b=p.partition('-');o+=range(int(a),int(b or a)+1)
        return [s.Z[k] for k in o]
    def c(s,q):return [c for a,b in s.z(q) for c in range(a,b)]
    def pista(s,k):return s.T.setdefault(k,np.zeros((s.n,2)))
    def curva(s,P):
        """[(compás, valor)…] → muestra a muestra"""
        return np.interp(np.arange(s.n)/s.st/16,[p[0] for p in P],[p[1] for p in P])
    def pega(s,k,y,pat,q,v=1.,pan=0.,no=(),lista=None,hum=.04):
        """Golpes: pat son dieciséis casillas (o múltiplos) del 1 al 9; '.' silencio."""
        pat=pat.replace(' ','');o=s.pista(k);l=len(pat)//16
        for c in (s.c(q) if not isinstance(q,(list,range)) else q):
            if c in no:continue
            for x in range(16):
                g=pat[(c%l)*16+x]
                if g!='.':
                    w=int(g)/9;pon(o,y,s.t(c,x)*SR,v*w*(1+s.r.normal(0,hum)),pan)
                    if lista is not None:lista.append((c*4+x/4,round(w,2)))
    def bombo(s,y,pat,q,no=(),corto=None):
        """El bombo: los golpes de las negras mandan y abren el hueco; los de en medio van más cortos."""
        pat=pat.replace(' ','');o=s.pista('k');l=len(pat)//16;yc=y[:int(1.45*s.st)].copy();yc[-500:]*=np.linspace(1,0,500) if y.ndim==1 else np.linspace(1,0,500)[:,None]
        for c in (s.c(q) if not isinstance(q,(list,range)) else q):
            for x in range(16):
                g=pat[(c%l)*16+x]
                if g!='.' and (c,x) not in no and (c,None) not in no:
                    sig=pat[(c%l)*16+x+1] if x<15 else '.';pon(o,yc if sig!='.' or x%4 else y,s.t(c,x)*SR,int(g)/9);s.GK.append(s.t(c,x)*SR);s.LK.append((c*4+x/4,round(int(g)/9,2)))
        s.GK.sort()
    def notas(s,txt,q,cic,v=.8,tras=0,corre=0):
        """'compás.casilla.dura.Nota(.fuerza)' repetido cada cic compases dentro de cada sección."""
        E=[]
        for w in txt.split():
            p=w.split('.');E.append((int(p[0]),float(p[1].replace(',','.')),float(p[2].replace(',','.')),NT(p[3])+tras,int(p[4])/9 if len(p)>4 else 1.))
        o=[]
        for a,b in s.z(q):
            for c in range(a+corre,b,cic):
                for k,x,d,m,f in E:
                    if c+k<b:o.append((s.t(c+k,x),min(d,(b-c-k)*16-x+.0)*s.b,m,v*f*(1+s.r.normal(0,.02))))
        return o
    def acordes(s,prog,q,fig=None,v=.75,bajo=True,oct8=0,arriba=0,llena=.94):
        """prog: ['A2 / C4 E4 G4', …], uno por compás (o 'x | y' dos por compás). fig: 'casilla.dura casilla.dura…'; sin figura, el acorde entero."""
        o=[];F=[tuple(map(float,w.split('.'))) for w in fig.split()] if fig else None
        for a,b in s.z(q):
            for c in range(a,b):
                A=[voz_(x) for x in prog[(c-a)%len(prog)].split('|')]
                for x,d in F or [(k*16/len(A),16/len(A)) for k in range(len(A))]:
                    g,R_=A[min(len(A)-1,int(x*len(A)/16+1e-6))];d=min(d,16-x)
                    for j,m in enumerate(([g] if bajo and g else [])+R_+([max(R_)+12] if oct8 else [])):o.append((s.t(c,x),d*s.b*llena,m+arriba,v*(.8 if j==0 and bajo else 1)*(1 if x%4==0 else .92)*(.5 if m>max(R_) else 1)))
        return o
    def tonos(s,**k):   # lo que toca cada uno, para el juez
        for a,b in k.items():s.tono.setdefault(a,[]).extend(b)
    def voz(s,k,trozos,pre=2.6,sal=.30,eco=.16,ancho=.2,g=0.,seg=0,lo=130):
        """Trozos de una voz: (compás de origen, cuántos compases, compás de destino). Con seg=1 el origen va en segundos: (desde, hasta, compás, casilla)."""
        x,N=voces.prepara(k);V=np.zeros(s.n)
        for z in trozos:
            if seg:a,b,c,q=z[:4];a_=int(a*SR);y=x[a_:int(b*SR)].copy();d=int(s.t(c,q)*SR)
            else:
                a,l,c=z[:3];q=pre if len(z)<4 else z[3];a_=int((a*16-q)*s.st);b_=int(((a+l)*16-q+.4)*s.st);y=x[max(0,a_):b_].copy();d=int((c*16-q)*s.st)+max(0,-a_)
                s.nv+=[((c-a)*16*s.b+n0*s.b,n1*s.b,m) for n0,n1,m in N if a*16-q<=n0<(a+l)*16-q]
            f=int(.012*SR);y[:f]*=np.linspace(0,1,f);y[-f*3:]*=np.linspace(1,0,f*3);j=min(s.n,d+len(y));V[d:j]+=y[:j-d]
        V=corta(V,lo,None);V=campana(campana(V,280,-2,.9),3400,2.2,.7);V=estante(V,9500,1.5);E=np.repeat(V[:,None],2,1)
        w=int(.013*SR);t=np.arange(s.n);lat=np.stack([np.interp(t-w-26*np.sin(2*np.pi*.31*t/SR),t,V),np.interp(t-int(w*1.45)-26*np.cos(2*np.pi*.27*t/SR),t,V)],1);E=E+corta(lat,350)*ancho
        m=corta(V,450,4200);N4=int(4*s.st);ec=np.zeros((s.n,2))
        for r in range(1,5):ec[N4*r:,r%2]+=m[:s.n-N4*r]*.52**(r-1);ec[N4*r:,1-r%2]+=m[:s.n-N4*r]*.52**(r-1)*.45
        pl=moja(corta(E,380,8000),sala(1.9,63,.028,380,8500));dq=np.sqrt(uniform_filter1d(V**2,int(.18*SR)).clip(0));dq=np.clip(dq/(np.percentile(dq[dq>1e-4],70)),0,1)[:,None]
        V=E+(pl*sal+ec*eco)*(1-.45*dq);s.V=V if s.V is None else s.V+V;s.gv=g
    def roces(s):
        """Nadie pisa a nadie: ni entre instrumentos ni con la voz."""
        t=revisa(s.i,s.tono,s.b,1.);mal={}
        for a,d,m in s.nv:
            if d<2.2*s.b:continue
            for k,N in s.tono.items():
                if k in('bajo','grave'):continue
                for a2,d2,m2,_ in N:
                    if min(a+d,a2+d2)-max(a,a2)>1.2*s.b and (round(m)-m2)%12 in(1,11):mal[(round(a/s.b/16-.02,1),k)]=(round(m),m2)
        if mal:print(s.i,'la voz roza:',list(mal.items())[:14],flush=True)
        return t
    def cierra(s,OBJ,AG,SA=None,sub=0.,ec=None):
        """OBJ: volumen de cada pista respecto al bombo. AG: cuánto se aparta con él (dB, parte de la negra). SA: cuánto manda cada una a la sala: {pista:(cantidad, segundos)}."""
        s.roces()
        if os.environ.get('MIRA'):print(s.i,'%d s'%(s.com*16*s.b),{k:len(v) for k,v in s.tono.items()});return
        tm=60/s.bpm*1000;T=s.T;r0=niv2(T['k']);base=-11.5 if s.est in('duro','niebla','tecnocasa') else -13
        for k in T:
            if k=='k':T[k]=T[k]*dB(base-r0)
            elif k in OBJ and np.abs(T[k]).max()>1e-6:T[k]=T[k]*dB(base+OBJ[k]-niv2(T[k]))
        for k,ms in getattr(s,'mueve',{}).items():d=int(ms*SR/1000);T[k]=np.concatenate([np.zeros((d,2)),T[k][:-d]])   # medido ya montado: lo que asomaba antes del golpe, a su sitio
        R_=np.zeros((s.n,2))
        for k,(g,rt) in (SA or {}).items():
            if k in T:R_+=moja(corta(T[k],330,9000),sala(rt,5+ord(k[0]),.018,330,8000))*g
        for k,(g,n4,f) in (ec or {}).items():   # ecos a negras (o a lo que diga n4, en casillas)
            m=corta(T[k].mean(1),450,3400);d=int(n4*s.st)
            for q in range(1,6):R_[d*q:,q%2]+=m[:s.n-d*q]*g*f**(q-1);R_[d*q:,1-q%2]+=m[:s.n-d*q]*g*f**(q-1)*.4
        if s.env.get('sube'):   # aire oscuro que crece antes de una caída
            t=np.arange(s.n)/s.st/16;e=np.zeros(s.n)
            for a,b in s.env['sube']:q=(t>=a)&(t<b);e[q]=((t[q]-a)/(b-a))**2.4
            R_+=corta(np.random.default_rng(7).standard_normal((s.n,2)),450,3600)*e[:,None]*dB(base-10+sub)
        if np.abs(R_).max()>0:T['r']=T.get('r',0)+R_
        for k,(p,f) in AG.items():
            if k in T:T[k]=T[k]*aparta(s.n,s.GK,p,tm*f)
        T={k:(centro(v) if k!='k' else v) for k,v in T.items()};V=None
        if s.V is not None:
            M=sum(T.values());act=np.sqrt(uniform_filter1d((s.V**2).mean(1),int(.12*SR)).clip(0));on=act>act.max()*.12;q=on[:len(on)//22050*22050].reshape(-1,22050).mean(1)>.4;lv=lambda x:10*np.log10((corta(x,150)[:len(on)//22050*22050].reshape(-1,22050,2)**2).mean((1,2))[q].mean()+1e-12);V=s.V*dB(max(lv(M),base-8.5)-lv(s.V)+s.gv)
        return deja(s.i,s.bpm,s.key,1,s.com,s.par,T,s.L,s.LK,s.LC,s.LH,V=V)
def voz_(t):
    a,b=t.split('/');a=a.strip();return (NT(a) if a!='-' else None),[NT(x) for x in b.split()]
