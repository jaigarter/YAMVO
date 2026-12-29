"""techno.py id… : techno de bombo a negras, con el chasis que se midió en Inferno compás a compás (las melodías y los riffs son nuestros):
   · bombo en las cuatro negras, siempre: golpe, cuerpo de 47 Hz que retumba hasta media corchea después, y silencio justo antes del siguiente
   · un riff de sinte de una sola nota (y poco más) que asoma en ese hueco; no cambia de notas, cambia lo que se abre el filtro
   · charles abierto a contratiempo, palma en el dos y el cuatro, y una segunda voz que contesta en la segunda mitad
   · timbales y maderas que ruedan por debajo, sin salirse de su dibujo
   · 16 compases de riff a oscuras, y luego cada 16 entra algo; en los cortes se va TODO el grave ocho compases y vuelve de golpe
   Todo se fabrica al doble de resolución, en estéreo, y se mezcla sin recortar."""
import sys,numpy as np
from numba import njit
from limpio import *
HR=2*SR
@njit(cache=True)
def acido(n,ini,dur,fre,ace,des,paso,fb,famt,tau,res,pul,atk,seno,drv,sr,abre,seed):
    """Sierra con filtro de estado variable. Cada nota abre el filtro según su acento; abre es la mano en el filtro a lo largo de la canción."""
    y=np.zeros(n);ph=.13*seed%1;ps=.31*seed%1;a=b=env=amp=0.;j=-1;f=fre[0];ft=f;fin=0.;ac=0.
    kg=1-np.exp(-1/(.012*sr));ka=1-np.exp(-1/(atk*sr));kr=1-np.exp(-1/(.006*sr));kt=np.exp(-1/(tau*sr));up=0.
    for i in range(n):
        while j+1<len(ini) and i>=ini[j+1]:
            j+=1;fin=ini[j]+dur[j];ft=fre[j]
            if des[j]==0:f=ft;up=ace[j]
            ac=ace[j]
        f+=(ft-f)*kg;dt=f*(1+.0007*np.sin(6.2832*.31*i/sr+seed))/sr;ph+=dt
        if ph>=1:ph-=1
        d=2*ph-1
        if ph<dt:t=ph/dt;d-=t+t-t*t-1
        elif ph>1-dt:t=(ph-1)/dt;d-=t*t+t+t+1
        ps+=dt*.5
        if ps>=1:ps-=1
        d+=seno*np.sin(6.2831853*ps)
        if up>0:
            env+=(up-env)*ka*3
            if env>up*.97:up=0.
        else:env*=kt
        on=1. if i<fin else 0.;amp+=((.8+.2*ac)*on-amp)*(ka if on>0 else kr)
        fc=fb*2**(famt*env+abre[i]);fc=min(max(fc,40.),15000.);g=np.tan(3.14159265*fc/sr);k_=1/(res*(.75+.5*env));a1=1/(1+g*(g+k_));v3=d-b;v1=a1*(a+g*v3);v2=b+g*v1;a=2*v1-a;b=2*v2-b
        y[i]=np.tanh((pul*v2+(1-pul)*v1*k_**.5)*drv)*amp
    return y
baja=lambda y:resample_poly(y,1,2,axis=0)
def bombo(f0=47.,larga=.0903,click=1.,cuerpo=.15):
    """Un tono puro que cae, con cuerpo, y un clic corto. La curva es la que se midió; el tono, el de cada canción."""
    N=int(.42*HR);t=np.arange(N)/HR;f=f0*(1.21-.21*(1-np.exp(-np.maximum(t-cuerpo,0)/.07)))+87.6*np.exp(-t/.0296)+112*np.exp(-t/.0184)+240*np.exp(-t/.0035);e=np.where(t<cuerpo,1,np.exp(-np.maximum(t-cuerpo,0)/larga));d=.45+1.15*np.exp(-t/.045);y=np.tanh(d*np.sin(2*np.pi*np.cumsum(f)/HR+2.81)*e)/np.tanh(d)
    y[-1600:]*=np.linspace(1,0,1600);y[:16]*=np.linspace(0,1,16);y=baja(y);g=golpe('909','Bombo 1').mean(1);g=corta(g,1500,9000,1);g=g[:int(.03*SR)]*np.exp(-np.arange(min(len(g),int(.03*SR)))/SR/.006);c=np.zeros(len(y));c[:len(g)]=g/np.abs(g).max();y=y+.17*click*c;y=campana(y,420,-6,.7);return y/np.abs(y).max()*.9
def voz2(f1,f2,ind,paso,seed=0):
    """La segunda voz: campana grave de FM abierta a los lados, dos notas largas."""
    n=int(sum(d for _,d in f1)*paso*2)+int(.4*HR);o=np.zeros((n,2));return o
def lee(p):
    """'0 . 0 12' → cada casilla una semicorchea: grado en semitonos, '.' silencio, '-' liga, '^' delante = acento, '~' delante = resbala."""
    o=[];q=p.split()
    for i,c in enumerate(q):
        if c in'.-':
            if c=='-' and o:o[-1][1]+=1
            continue
        ac=1. if '^' in c else .5 if '*' in c else .22;o.append([i,.95,int(c.strip('^~*')),ac,1 if '~' in c else 0])
    return o,len(q)
C=dict(
# Brasa: la más cercana al molde. Una nota, un salto de octava, y el filtro lo cuenta todo
te1=dict(per=[(3,0,.7,-.25),(6,1,.55,.25),(10,2,.4,.35),(11,0,.8,-.2),(14,1,.5,.2)],pers=[(13,0,.6,-.3),(15,0,.75,-.1)],n='Brasa',bpm=140,key=6,nota=42,ref=46.2,riff='0 *0 . 0 *0 . ^12 0 0 *0 ^12 *0 . 0 ^12 .',fb=430,famt=2.3,tau=.15,res=3.4,pul=.62,seno=.35,v2=[(9.5,3.2,63,61)],vo='fm',semi=1),
# Turbina: más tenso, el riff baja medio tono al final de cada cuatro
te2=dict(per=[(2,1,.6,.25),(3,0,.75,-.25),(7,2,.4,-.4),(10,1,.6,.25),(11,0,.75,-.25),(15,2,.45,.4)],pers=[(13,0,.6,0),(14,1,.7,.2)],n='Turbina',bpm=142,key=5,nota=41,ref=43.65,riff='^0 . 0 *0 . 0 ^0 . *0 0 . ^3 . 0 *0 -',riff2='^0 . 0 *0 . 0 ^0 . *0 0 . ^-2 . -2 *-2 -',cada=4,fb=430,famt=2.2,tau=.15,res=4.2,pul=.5,seno=.5,v2=[(3,2.4,65,65),(11,3.6,68,67)],vo='fm',semi=1),
# Ceniza: el mismo bombo duro con una melodía nublosa de cuatro acordes por encima
te3=dict(per=[(3,0,.65,-.25),(7,1,.5,.25),(9,2,.35,.4),(14,0,.7,-.2)],pers=[(11,1,.6,.2),(15,0,.7,-.2)],n='Ceniza',bpm=138,key=7,nota=43,ref=49.,riff='0 . *0 0 . *0 0 . ^0 . *0 0 . *7 ^12 .',fb=400,famt=2.0,tau=.15,res=2.6,pul=.7,seno=.45,vo='niebla',ac=[[55,62,67,70,74],[51,58,63,67,74],[50,58,65,69,72],[53,57,62,65,72]],mel=[(0,6,74),(6,2,72),(8,8,70),(16,6,70),(22,2,69),(24,8,67),(32,6,69),(38,2,70),(40,8,72),(48,10,69),(58,6,65)],semi=0),
# Sótano 4: grave y desnudo, para poner una voz encima
te4=dict(per=[(1,2,.35,.4),(3,1,.6,.25),(6,0,.75,-.25),(9,2,.35,-.4),(11,1,.6,.25),(14,0,.7,-.25)],pers=[(13,1,.6,.1),(15,0,.7,0)],n='Puerta de atrás',bpm=139,key=11,nota=35,ref=46.25,riff='. 0 *0 . ^0 0 . *0 . 0 ^0 . *0 ^-5 . 0',fb=420,famt=2.2,tau=.14,res=3.,pul=.58,seno=.4,vo='niebla',ac=[[59,66,69,74],[55,62,66,71],[57,64,67,73],[54,61,66,69]],mel=[(0,3,78),(3,3,76),(6,10,74),(16,3,74),(19,3,73),(22,10,71),(32,3,76),(35,3,74),(38,10,73),(48,14,69)],semi=1),
# Garaje vacío: el riff casi no se mueve, todo lo cuenta el acento
te5=dict(per=[(2,0,.6,-.2),(5,1,.5,.25),(7,2,.35,.4),(11,0,.75,-.2),(13,1,.45,.25)],pers=[(14,0,.7,-.1),(15,1,.6,.2)],n='Garaje vacío',bpm=141,key=2,nota=38,ref=48.99,riff='*0 0 . ^0 . 0 *0 . 0 ^0 . *0 0 . ^12 0',riff2='*0 0 . ^0 . 0 *0 . 0 ^0 . *0 ^-4 . -4 *-2',cada=4,fb=440,famt=2.3,tau=.14,res=3.8,pul=.45,seno=.45,v2=[(6,2.4,62,62),(12.,3.4,65,64)],vo='fm',semi=1),
# Lluvia en el parking: niebla otra vez, más triste y con la melodía más larga
te6=dict(per=[(3,1,.55,.25),(6,0,.7,-.25),(10,2,.35,.4),(11,1,.45,.25),(14,0,.7,-.2)],pers=[(13,1,.6,.2),(15,0,.7,-.1)],n='Lluvia en el parking',bpm=140,key=3,nota=39,ref=51.9,riff='0 *0 . 0 . ^0 0 . *0 0 . ^0 . *12 0 .',fb=420,famt=2.1,tau=.15,res=2.8,pul=.6,seno=.4,vo='niebla',ac=[[51,58,61,66,70],[47,54,58,61,66],[54,58,61,65,70],[49,56,59,63,68]],mel=[(0,8,70),(8,4,73),(12,4,70),(16,12,66),(28,4,68),(32,8,70),(40,4,65),(44,4,66),(48,14,63)],semi=0))
# El mapa, en compases. Dura tres minutos: lo mismo que en el molde, en menos tiempo
MAPA=dict(com=104,kick=[(12,56),(64,96)],hat=[(12,48),(64,92)],pal=[(28,56),(64,88)],ride=[(40,56),(72,88)],semi=[(40,56),(72,88)],voz=[(48,88)],par=[[0,'El riff, a oscuras'],[12,'Entra el bombo'],[28,'Entran las palmas'],[40,'Se abre el filtro'],[56,'Se va todo el grave'],[64,'Cae'],[88,'Se va cerrando'],[96,'Salida']])
en=lambda c,Z:any(a<=c<b for a,b in Z)
hz=lambda m:440*2**((m-69)/12)
def hace(i):
    P=C[i];M=MAPA;bpm=P['bpm'];st=60/bpm/4*SR;com=M['com'];n=int(com*16*st)+int(2.5*SR);r=np.random.default_rng(sum(map(ord,i)));at=lambda c,s:(c*16+s)*st
    # ---- bombo
    kb=bombo(P['ref']);K=np.zeros((n,2));GK=[];LK=[]
    for c in range(com):
        if not en(c,M['kick']):continue
        for q in range(4):
            if c in(27,39,87) and q==3:continue   # un hueco antes de cada cambio: se nota que viene algo
            pon(K,kb,at(c,q*4));GK.append(at(c,q*4));LK.append((c*4+q,1))
    # ---- charles, palmas y plato, de cajas de ritmos grabadas
    H=np.zeros((n,2));A=corta(golpe('909','Abierto'),3500);A2=corta(golpe('tr8','Abierto') if any(p[0]=='Abierto' for p in next(k for k in _banco_()['D'] if k[0]=='tr8')[2]) else golpe('909','Abierto'),4500);CH=corta(golpe('909','Charles 2'),6000);RI=corta(golpe('909','Plato 2'),5000);PA=corta(golpe('909','Palmas'),420);W=np.zeros((n,2));LH=[];LC=[];env=lambda y,ms:y*np.exp(-np.arange(len(y))/SR/(ms/1000))[:,None]
    for c in range(com):
        for s in range(16):
            v=1+r.normal(0,.03)
            if s%4==2 and en(c,M['hat']):pon(H,env(A,170),at(c,s),.80*v,.06);pon(H,env(A2,150),at(c,s),.36*v,-.2);LH.append((c*4+s/4,.9))
            if s%2==1 and en(c,M['semi']) and P['semi']:pon(H,env(CH,30),at(c,s),(.26 if s%4==3 else .15)*v*(1+.1*r.normal()),.35 if s%4==1 else -.35);LH.append((c*4+s/4,.35))
            if s%4==0 and en(c,M['ride']):pon(H,env(RI,120),at(c,s),.15*v,-.12)
            if s in(4,12) and en(c,M['pal']):pon(W,env(PA,120),at(c,s),1.15*v);LC.append((c*4+s/4,.9))
    # las dos caídas llevan un plato que se apaga solo
    for c in(12,64):pon(H,corta(golpe('909','Plato 1'),2500),at(c,0),.30,.1)
    W=W+moja(corta(W,500),sala(.55,77,.004,400,12000))*.16
    # ---- riff
    n2=2*n;no,l=lee(P['riff']);n3,_=lee(P.get('riff2',P['riff']));E=[]
    for c in range(com):
        for s,d,g,a,z in(n3 if 'riff2' in P and c%P['cada']==P['cada']-1 else no):E.append(((c*16+s)*st*2,d*st*2,hz(P['nota']+g),np.clip(a*(1+r.normal(0,.08)),0,1.2),z))
    # la mano en el filtro, en octavas, por compases: a oscuras, se asoma, se abre, se vacía en el corte y cae abierto
    fx=np.interp(np.arange(n2)/2/st/16,[0,8,12,28,40,54,56,60,63.6,64,72,88,96,com],[-1.6,-.5,-.35,-.1,.45,.8,.3,.9,1.9,.7,.9,.5,-.5,-2.2])
    ini,du,fr,ac,ds=map(np.array,zip(*E));V=lambda det,sd,f=1.:acido(n2,ini.astype(float),du.astype(float),fr*(1+det)*f,ac.astype(float),ds.astype(np.int64),st*2,float(P['fb']),float(P['famt']),float(P['tau']),float(P['res']),float(P['pul']),.0018,float(P['seno']),1.15,float(HR),fx,float(sd))
    c_,l_,r_=[baja(V(*a)) for a in((0,1),(-.0013,2),(.0014,3))];lat=corta(np.stack([l_,r_],1),260);X=c_[:,None]*.8+lat*.42
    X=corta(X,34);X=campana(X,430,5,.7);X=campana(X,1500,-2.5,.8);X=estante(X,5000,-3);bj=sosfiltfilt(bw(180,'lowpass'),X.mean(1));X=X-sosfiltfilt(bw(180,'lowpass'),X,axis=0)+bj[:,None]
    vol=np.interp(np.arange(n)/st/16,[0,10,12,56,57,63,64,96,com],[.16,.95,1.0,1.05,1.0,1.05,1.15,1.05,.0]);X=X/np.abs(X[int(at(66,0)):int(at(80,0))]).max()*vol[:,None]
    # en los cortes, el grave del riff se va también
    q=np.ones(n);f=int(.02*SR)
    for a,b in((0,12),(56,64)):q[int(at(a,0)):int(at(b,0))]=0
    q=uniform_filter1d(q,f)[:,None];lo=sosfiltfilt(bw(190,'lowpass'),X,axis=0);X=X-lo*(1-q)
    # ---- percusión que rueda por debajo: timbales graves afinados a la canción y una caja de madera, siempre el mismo dibujo; en la cuarta vuelta contesta
    U=np.zeros((n,2));tk=[corta(golpe(k_,m_),b_,a_) for k_,m_,b_,a_ in(('909','Tom 1',150,3000),('808','Tom 1',150,2600),('jmx','Perc 1',320,5200),('ver','Perc 2',500,6000))];tk=[t*np.exp(-np.arange(len(t))/SR/q)[:,None] for t,q in zip(tk,(.11,.10,.05,.035))]
    for c in range(com):
        if not en(c,[(20,56),(64,94)]):continue
        for s,j,v,pn in P['per']+(P['pers'] if c%4==3 else []):
            if c<28 and j>1:continue
            pon(U,tk[j],at(c,s),v*(1+r.normal(0,.05)),pn)
        if en(c,[(48,56),(72,92)]):
            for s in range(16):
                if s%4:pon(U,tk[3],at(c,s),[0,.10,.05,.14][s%4]*(1+r.normal(0,.12)),.5 if s%2 else -.5)
    U=U*.55;U+=moja(U,sala(.9,41,.012,300,5000))*.35
    # ---- la segunda voz
    Z=np.zeros((n,2))
    if P['vo']=='fm':
        for s,d,m0,m1 in P['v2']:
            N=int(d*st)+int(.5*SR);t=np.arange(N)/st;tt=np.arange(N)/SR;pi=np.interp(t,[0,.45*d,.55*d,d],[m0,m0,m1,m1]);am=np.interp(t,[0,.3,d*.85,d],[0,1,.8,0])*(1 if 1 else 0);y=np.zeros((N,2))
            for c in(0,1):
                ph=2*np.pi*np.cumsum(hz(pi+(.03 if c else -.03)))/SR;ix=np.interp(t,[0,.5,d],[1.7,1.15,.6]);y[:,c]=np.sin(ph+ix*np.sin(ph*.5+c*.9))+.35*np.sin(ph*.5)
            y*=am[:,None]
            for c in range(com):
                if en(c,M['voz']) and c%2==(0 if s<8 else 1 if len(P['v2'])>1 else c%2):pon(Z,y,at(c,s),.15)
        Z=corta(Z,320,5200)
    else:
        # niebla: acordes muy abiertos y lentos, sin brillo, con una melodía que respira por encima
        T_=np.zeros((n,2));NB=len(P['ac']);z0=40
        def pad(m,N,sd,br):
            t=np.arange(N)/SR;y=np.zeros((N,2));rr=np.random.default_rng(sd)
            for c in(0,1):
                for dt in(-.07,.0,.08):
                    f=hz(m+dt+(.02 if c else -.02));p0=rr.uniform(0,6.28)
                    for h in range(1,9):
                        if f*h<6000:y[:,c]+=np.sin(2*np.pi*f*h*t+p0*h+.25*np.sin(2*np.pi*(.17+.05*h)*t+p0))/h**br
            return y/3
        for a,b,g in((40,56,.5),(56,64,1.),(64,88,.8),(88,96,.55)):
            for c in range(a,b,2):
                A_=P['ac'][(c//2)%NB];N=int(32*st)+int(.9*SR);e=np.minimum(1,np.arange(N)/(.35*SR))*np.minimum(1,(N-np.arange(N))/(.9*SR))
                for q,m in enumerate(A_):pon(T_,pad(m,N,m*7+c,2.1)*e[:,None],at(c,0),.05*g,[-.4,.35,-.2,.25,0][q%5])
        for a,b,g in((48,56,.7),(56,64,1.),(64,88,.9)):
            for c in range(a,b,8 if NB==4 else 4):
                for s,d,m in P['mel']:
                    if c*16+s>=b*16:continue
                    N=int(d*st)+int(.6*SR);e=np.minimum(1,np.arange(N)/(.05*SR))*np.minimum(1,(N-np.arange(N))/(.55*SR));pon(Z,pad(m-12,N,m,1.6)*e[:,None],at(c,s),.13*g)
        Z=corta(Z,220,3200)+corta(T_,200,1900,1)
    # ---- sala y ecos: solo de medios para arriba, y se agachan con el bombo
    src=corta(X*.30+Z*.9,350);sal=moja(src,sala(2.4,5))*.30;e3=int(3*st);m_=corta((X*.3+Z*.7).mean(1),500,3400,1)
    for q in range(1,5):sal[e3*q:,q%2]+=m_[:n-e3*q]*.26*.52**(q-1)
    sal+=moja(H,sala(.6,9,.003,1500,12000))*.16
    U=U*aparta(n,GK,5.,60/bpm*1000*.4);X=X*aparta(n,GK,7.,60/bpm*1000*.52);Z=Z*aparta(n,GK,4.5,60/bpm*1000*.5);sal=sal*aparta(n,GK,10,60/bpm*1000*.8)
    T=dict(k=K,h=H*1.45,c=W,x=U,o=X,s=Z*1.5,r=sal*1.6);T={k:(centro(v) if k!='k' else v) for k,v in T.items()}
    par=[[c,t] for c,t in M['par']]
    return deja(i,bpm,P['key'],1,com,par,T,-10,LK,LC,LH)
from limpio import _banco as _banco_
if __name__=='__main__':
    for i in sys.argv[1:] or C:hace(i)
