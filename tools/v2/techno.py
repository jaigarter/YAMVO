"""techno.py id… : techno donde manda el bombo.
   Medido contra dos discos de referencia (pulso medio de un tiempo, banda a banda): el bombo va solo delante y todo lo demás vive en el hueco que deja.
   · bombo desde el primer compás, en las cuatro negras: golpe, cuerpo con armónicos (se oye también en un móvil) y un retumbe que rueda hasta el siguiente
   · el riff, los acordes y la sala se agachan de verdad con cada golpe, y vuelven a contratiempo
   · charles y palmas por debajo del bombo, nunca por encima
   · se cocina: cada ocho o dieciséis compases entra algo; en el corte se va el grave, avisa un redoble y cae
   · en dos de ellas el piano es de Rachmaninov y de Bach (partituras.json), y el riff sigue su mano izquierda
   Todo se fabrica al doble de resolución, en estéreo, y se mezcla sin recortar."""
import sys,numpy as np
from numba import njit
from limpio import *
from scipy.signal import lfilter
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
def bombo(f0=47.,sucio=1.,larga=.10,cuerpo=.15,click=1.):
    """PUM. Dos capas del mismo tono: una limpia que lleva el peso y otra pasada por saturación, sin graves, que lleva la voz del golpe. Delante, el ataque de un 909 grabado."""
    N=int(.43*HR);t=np.arange(N)/HR;f=f0*(1.21-.21*(1-np.exp(-np.maximum(t-cuerpo,0)/.07)))+92*np.exp(-t/.030)+130*np.exp(-t/.0175)+260*np.exp(-t/.0035);ph=2*np.pi*np.cumsum(f)/HR
    e=np.where(t<cuerpo,1,np.exp(-np.maximum(t-cuerpo,0)/larga));d=.7+1.3*np.exp(-t/.05);y=np.tanh(d*np.sin(ph+2.81)*e)/np.tanh(d)
    # la voz: el mismo tono saturado; una saturación un poco torcida da armónicos pares, que son los que dan redondez
    g=np.exp(-t/.085);z=np.tanh((5.5*sucio+1.5)*(np.sin(ph+2.81)+.22)*g**.5)*g;z=sosfilt(butter(2,120,'highpass',fs=HR,output='sos'),z);z=sosfilt(butter(2,2600,'lowpass',fs=HR,output='sos'),z);y=y+.42*sucio*z
    y[-1600:]*=np.linspace(1,0,1600);y[:12]*=np.linspace(0,1,12);y=baja(y);q=golpe('909','Bombo 1').mean(1);q=corta(q,900,9000,1);q=q[:int(.03*SR)]*np.exp(-np.arange(min(len(q),int(.03*SR)))/SR/.006);c=np.zeros(len(y));c[:len(q)]=q/np.abs(q).max();y=y+.24*click*c
    y=campana(y,380,-3,.9);return y/np.abs(y).max()*.95
def retumbe(K,GK,st,f0,n):
    """El eco del bombo en una nave, solo lo grave: rueda entre golpe y golpe y se aparta cuando llega el siguiente."""
    x=corta(K.mean(1),None,190);N=int(.9*SR);t=np.arange(N)/SR;ir=corta(np.random.default_rng(4).standard_normal(N)*np.exp(-t/.16),36,150);ir/=np.sqrt((ir**2).sum());w=oaconvolve(x,ir)[:n];d=int(2*st);w=w*.7+np.r_[np.zeros(d),w[:-d]]*.6
    w=np.tanh(1.6*w/np.percentile(np.abs(w),99.5));w=campana(corta(w,38,210),f0*2,3,1.2);return np.stack([w,w],1)*aparta(n,GK,26,st*3.1/SR*1000)
def lee(p):
    """'0 . 0 12' → cada casilla una semicorchea: grado en semitonos, '.' silencio, '-' liga, '^' delante = acento, '~' delante = resbala."""
    o=[];q=p.split()
    for i,c in enumerate(q):
        if c in'.-':
            if c=='-' and o:o[-1][1]+=1
            continue
        ac=1. if '^' in c else .5 if '*' in c else .22;o.append([i,.95,int(c.strip('^~*')),ac,1 if '~' in c else 0])
    return o,len(q)
# Las seis. riff: dieciséis casillas; ac y mel: la niebla de encima; obra y cc: partitura y compases; sucio: cuánta voz tiene el bombo; estab: golpes de acorde
C=dict(
pu1=dict(per=[(3, 0, 0.7, -0.25), (6, 1, 0.55, 0.25), (10, 2, 0.4, 0.35), (11, 0, 0.8, -0.2), (14, 1, 0.5, 0.2)],pers=[(13, 0, 0.6, -0.3), (15, 0, 0.75, -0.1)],n='Brasa',bpm=140,key=6,nota=42,ref=46.2,riff='0 *0 . 0 *0 . ^12 0 0 *0 ^12 *0 . 0 ^12 .',fb=430,famt=2.3,tau=0.15,res=3.4,pul=0.62,seno=0.35,sucio=1.0,ac=[[54, 61, 66, 69, 73], [50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [49, 56, 61, 64, 68]],mel=[(0, 10, 73), (12, 4, 71), (16, 14, 69), (32, 6, 66), (38, 2, 68), (40, 8, 69), (48, 14, 68)],estab=[(3, 0.8), (6, 0.6), (11, 0.9), (14, 0.5)]),
pu2=dict(per=[(2, 1, 0.6, 0.25), (3, 0, 0.75, -0.25), (7, 2, 0.4, -0.4), (10, 1, 0.6, 0.25), (11, 0, 0.75, -0.25), (15, 2, 0.45, 0.4)],pers=[(13, 0, 0.6, 0), (14, 1, 0.7, 0.2)],n='Preludio negro',bpm=142,key=1,nota=37,ref=51.9,riff='0 0 *0 0 ^0 0 *0 0 0 0 *0 0 ^0 0 *0 0',fb=430,famt=2.2,tau=0.15,res=4.2,pul=0.5,seno=0.5,sucio=1.1,obra='rach',cc=[0, 0, 0, 1, 2, 3, 4, 5],estab=[]),
pu3=dict(per=[(3, 0, 0.65, -0.25), (7, 1, 0.5, 0.25), (9, 2, 0.35, 0.4), (14, 0, 0.7, -0.2)],pers=[(11, 1, 0.6, 0.2), (15, 0, 0.7, -0.2)],n='Ceniza',bpm=138,key=7,nota=43,ref=49.0,riff='0 . *0 0 . *0 0 . ^0 . *0 0 . *7 ^12 .',fb=400,famt=2.0,tau=0.15,res=2.6,pul=0.7,seno=0.45,ac=[[55, 62, 67, 70, 74], [51, 58, 63, 67, 74], [50, 57, 65, 69, 72], [53, 57, 62, 65, 72]],mel=[(0, 6, 74), (6, 2, 72), (8, 8, 70), (16, 8, 70), (24, 8, 67), (32, 6, 69), (38, 2, 70), (40, 8, 72), (48, 10, 69), (58, 6, 65)],sucio=0.8,estab=[(6, 0.7), (14, 0.6)]),
pu4=dict(L=-8.8,per=[(1, 2, 0.35, 0.4), (3, 1, 0.6, 0.25), (6, 0, 0.75, -0.25), (9, 2, 0.35, -0.4), (11, 1, 0.6, 0.25), (14, 0, 0.7, -0.25)],pers=[(13, 1, 0.6, 0.1), (15, 0, 0.7, 0)],n='Puerta de atrás',bpm=139,key=11,nota=35,ref=46.25,riff='. 0 *0 . ^0 0 . *0 . 0 ^0 . *0 ^-5 . 0',fb=420,famt=2.2,tau=0.14,res=3.0,pul=0.58,seno=0.4,ac=[[59, 66, 69, 74], [55, 62, 66, 71], [57, 64, 67, 73], [54, 61, 66, 69]],mel=[(0, 3, 78), (3, 3, 76), (6, 10, 74), (16, 6, 74), (22, 10, 71), (32, 6, 76), (38, 10, 73), (48, 14, 69)],sucio=0.95,estab=[(3, 0.6), (11, 0.8)]),
pu5=dict(L=-8.8,per=[(2, 0, 0.6, -0.2), (5, 1, 0.5, 0.25), (7, 2, 0.35, 0.4), (11, 0, 0.75, -0.2), (13, 1, 0.45, 0.25)],pers=[(14, 0, 0.7, -0.1), (15, 1, 0.6, 0.2)],n='Contrapunto',bpm=140,key=0,nota=36,ref=49.0,riff='. 0 *0 0 . 0 ^0 0 . 0 *0 0 . ^0 *0 0',fb=440,famt=2.3,tau=0.14,res=3.8,pul=0.45,seno=0.45,sucio=1.05,obra='bach',cc=[0, 1, 2, 3, 4, 5, 6, 7],estab=[]),
pu6=dict(per=[(3, 1, 0.55, 0.25), (6, 0, 0.7, -0.25), (10, 2, 0.35, 0.4), (11, 1, 0.45, 0.25), (14, 0, 0.7, -0.2)],pers=[(13, 1, 0.6, 0.2), (15, 0, 0.7, -0.1)],n='Lluvia en el parking',bpm=140,key=3,nota=39,ref=51.9,riff='0 *0 . 0 . ^0 0 . *0 0 . ^0 . *12 0 .',fb=420,famt=2.1,tau=0.15,res=2.8,pul=0.6,seno=0.4,ac=[[51, 58, 61, 66, 70], [47, 54, 58, 61, 66], [54, 58, 61, 66, 70], [49, 56, 59, 63, 68]],mel=[(0, 8, 70), (8, 4, 73), (12, 4, 70), (16, 12, 66), (28, 4, 68), (32, 8, 70), (40, 4, 68), (44, 4, 66), (48, 14, 63)],sucio=0.85,estab=[(6, 0.6), (14, 0.5)],piano=1))
# El mapa, en compases. El bombo está desde el primer golpe; lo demás se va cocinando
MAPA=dict(com=104,kick=[(0,48),(56,104)],hat=[(8,48),(56,96)],pal=[(16,48),(56,96)],ride=[(40,48),(72,96)],semi=[(32,48),(64,96)],per=[(12,48),(56,100)],voz=[(32,96)],par=[[0,'Solo el bombo'],[8,'Entra el riff'],[16,'Entran las palmas'],[32,'Asoma la melodía'],[48,'Se va el grave'],[56,'Cae'],[72,'Con todo'],[96,'Salida']])
PAR=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/partituras.json'))
def obra(P):
    """La partitura en casillas: acordes y melodía para el piano, y la nota más grave que suena en cada casilla para el riff."""
    N=PAR[P['obra']]['n'];o=[];G=np.zeros(len(P['cc'])*16,int)
    for j,c in enumerate(P['cc']):
        for _,s,d,m,t in(x for x in N if x[0]==c):o.append((j*16+s*4,d*4,m,t))
    t2=max(x[3] for x in o)
    for q in range(len(G)):
        A=[x for x in o if x[3]==t2 and x[0]<=q+.01 and(x[2]<52 if P['obra']=='bach' else x[2]<46 and x[1]>=2)];
        if A:u=max(x[0] for x in A);G[q]=min(x[2] for x in A if x[0]==u)%12
        else:G[q]=G[q-1]
    if P['obra']=='bach':G=np.repeat([min((x[0],x[2]) for x in o if x[3]==t2 and x[0]//16==j)[1]%12 for j in range(len(P['cc']))],16)   # un bajo por compás: la primera nota
    return o,G
en=lambda c,Z:any(a<=c<b for a,b in Z)
hz=lambda m:440*2**((m-69)/12)
def revisa_():
    """Ninguna nota larga de la melodía (ni su octava de abajo) a un semitono de una nota del acorde que suena."""
    for k,P in C.items():
        for s_,d,m in P.get('mel',[]):
            for a in P['ac'][int(s_//16)]:
                if d>2 and(abs(m-a) in(1,13) or abs(m-12-a) in(1,13)):raise ValueError(f'{k}: la nota {m} de la casilla {s_} choca con {a}')
def hace(i):
    P=C[i];M=MAPA;bpm=P['bpm'];st=60/bpm/4*SR;com=M['com'];n=int(com*16*st)+int(2.5*SR);r=np.random.default_rng(sum(map(ord,i)));at=lambda c,s:(c*16+s)*st
    # ---- bombo
    kb=bombo(P['ref'],P['sucio']);km=corta(kb,None,300);kc=kb[:int(1.6*st)].copy();kc[-600:]*=np.linspace(1,0,600);K=np.zeros((n,2));GK=[];LK=[]
    for c in range(com):
        if not en(c,M['kick']):continue
        for q in range(4):
            if c in(31,71) and q==3:continue   # un hueco antes de cada cambio: se nota que viene algo
            pon(K,kb,at(c,q*4));GK.append(at(c,q*4));LK.append((c*4+q,1))
        if c in(15,39,63,87):pon(K,kc,at(c,14),.8);GK.append(at(c,14))   # PUM PUM PUM PUM-PUM
    GR=list(GK);RB=[]
    for c,ss in((52,(0,4,8,12)),(53,(0,4,8,12)),(54,range(0,16,2)),(55,range(0,12))):   # el redoble que avisa: el mismo bombo detrás de una pared, cada vez más cerca
        for s_ in ss:RB.append((c-52+s_/16,at(c,s_)))
    for x,t_ in RB:pon(K,corta(kc,60+60*x,220+x**2*90),t_,.30+.12*x)
    KR=retumbe(K,GK,st,P['ref'],n)
    q=np.ones(n);q[int(at(48,0)):int(at(56,0))]=0;KR=KR*uniform_filter1d(q,800)[:,None]
    # ---- charles, palmas y plato, de cajas de ritmos grabadas
    H=np.zeros((n,2));A=corta(golpe('909','Abierto'),3500);A2=corta(golpe('tr8','Abierto') if any(p[0]=='Abierto' for p in next(k for k in _banco_()['D'] if k[0]=='tr8')[2]) else golpe('909','Abierto'),4500);CH=corta(golpe('909','Charles 2'),6000);RI=corta(golpe('909','Plato 2'),5000);PA=corta(golpe('909','Palmas'),420);W=np.zeros((n,2));LH=[];LC=[];env=lambda y,ms:y*np.exp(-np.arange(len(y))/SR/(ms/1000))[:,None]
    for c in range(com):
        for s in range(16):
            v=1+r.normal(0,.03)
            if s%4==2 and en(c,M['hat']):pon(H,env(A,170),at(c,s),.80*v,.06);pon(H,env(A2,150),at(c,s),.36*v,-.2);LH.append((c*4+s/4,.9))
            if s%2==1 and en(c,M['semi']):pon(H,env(CH,30),at(c,s),(.26 if s%4==3 else .15)*v*(1+.1*r.normal()),.35 if s%4==1 else -.35);LH.append((c*4+s/4,.35))
            if s%4==0 and en(c,M['ride']):pon(H,env(RI,120),at(c,s),.15*v,-.12)
            if s in(4,12) and en(c,M['pal']):pon(W,env(PA,120),at(c,s),1.15*v);LC.append((c*4+s/4,.9))
    # las tres caídas llevan un plato que se apaga solo
    for c in(16,56,72):pon(H,corta(golpe('909','Plato 1'),2500),at(c,0),.30,.1)
    W=W+moja(corta(W,500),sala(.55,77,.004,400,12000))*.16
    # ---- riff
    n2=2*n;no,l=lee(P['riff']);E=[];OB,GB=obra(P) if 'obra' in P else ([],None)
    LG=lambda pc:P['nota']+((pc-P['nota']+6)%12)-6
    for c in range(com):
        for s,d,g,a,z in no:E.append(((c*16+s)*st*2,d*st*2,hz((P['nota'] if GB is None else LG(GB[((c%8)*16+s)%len(GB)]))+g),np.clip(a*(1+r.normal(0,.08)),0,1.2),z))
    # la mano en el filtro, en octavas, por compases: a oscuras, se asoma, se abre, se vacía en el corte y cae abierto
    fx=np.interp(np.arange(n2)/2/st/16,[0,8,16,32,40,47,48,52,55.6,56,72,88,96,com],[-2.,-1.2,-.4,.1,.5,.8,.2,.8,1.6,.6,.95,.6,-.4,-2.2])
    ini,du,fr,ac,ds=map(np.array,zip(*E));V=lambda det,sd,f=1.:acido(n2,ini.astype(float),du.astype(float),fr*(1+det)*f,ac.astype(float),ds.astype(np.int64),st*2,float(P['fb']),float(P['famt']),float(P['tau']),float(P['res']),float(P['pul']),.0018,float(P['seno']),1.15,float(HR),fx,float(sd))
    c_,l_,r_=[baja(V(*a)) for a in((0,1),(-.0013,2),(.0014,3))];lat=corta(np.stack([l_,r_],1),260);X=c_[:,None]*.8+lat*.42
    X=corta(X,34);X=campana(X,430,5,.7);X=campana(X,1500,-2.5,.8);X=estante(X,5000,-3);bj=sosfiltfilt(bw(180,'lowpass'),X.mean(1));X=X-sosfiltfilt(bw(180,'lowpass'),X,axis=0)+bj[:,None]
    vol=np.interp(np.arange(n)/st/16,[0,7.9,8,16,48,49,55,56,96,com],[0,0,.75,1.0,1.05,.7,.85,1.1,1.05,.0]);X=X/np.abs(X[int(at(58,0)):int(at(72,0))]).max()*vol[:,None]
    # en los cortes, el grave del riff se va también
    q=np.ones(n);f=int(.02*SR)
    for a,b in((48,56),):q[int(at(a,0)):int(at(b,0))]=0
    q=uniform_filter1d(q,f)[:,None];lo=sosfiltfilt(bw(190,'lowpass'),X,axis=0);X=X-lo*(1-q)
    # ---- percusión que rueda por debajo: timbales graves afinados a la canción y una caja de madera, siempre el mismo dibujo; en la cuarta vuelta contesta
    U=np.zeros((n,2));tk=[corta(golpe(k_,m_),b_,a_) for k_,m_,b_,a_ in(('909','Tom 1',150,3000),('808','Tom 1',150,2600),('jmx','Perc 1',320,5200),('ver','Perc 2',500,6000))];tk=[t*np.exp(-np.arange(len(t))/SR/q)[:,None] for t,q in zip(tk,(.11,.10,.05,.035))]
    for c in range(com):
        if not en(c,M['per']):continue
        for s,j,v,pn in P['per']+(P['pers'] if c%4==3 else []):
            if c<24 and j>1:continue
            pon(U,tk[j],at(c,s),v*(1+r.normal(0,.05)),pn)
        if en(c,[(40,48),(72,96)]):
            for s in range(16):
                if s%4:pon(U,tk[3],at(c,s),[0,.10,.05,.14][s%4]*(1+r.normal(0,.12)),.5 if s%2 else -.5)
    U=U*.55;U+=moja(U,sala(.9,41,.012,300,5000))*.35
    # ---- encima: niebla (acordes abiertos y una melodía sin brillo), golpes de acorde a contratiempo, y el piano
    Z=np.zeros((n,2));PN=[]
    def capa(m,N,sd,br):
        """Una voz de la niebla: siete sierras blandas un pelín separadas, repartidas de lado a lado."""
        t=np.arange(N)/SR;y=np.zeros((N,2));rr=np.random.default_rng(sd)
        for dt,pn in((-.11,-.9),(-.06,.6),(-.02,-.3),(0,0),(.03,.35),(.07,-.65),(.11,.9)):
            f=hz(m+dt);p0=rr.uniform(0,6.28);w=np.zeros(N)
            for h in range(1,12):
                if f*h<5000:w+=np.sin(2*np.pi*f*h*t+p0*h+.3*np.sin(2*np.pi*(.13+.04*h)*t+p0))/h**br
            y+=w[:,None]*np.array([min(1,1-pn),min(1,1+pn)])
        return y/4
    if 'ac' in P:
        T_=np.zeros((n,2));NB=len(P['ac'])
        for a,b,g in((32,48,.6),(48,56,1.),(56,72,.75),(72,96,.9),(96,104,.5)):
            lc=1 if a==72 else 2   # en la parte más fuerte los acordes van el doble de deprisa
            for c in range(a,b,lc):
                A_=P['ac'][(c//lc)%NB];N=int(16*lc*st)+int(.9*SR);e=np.minimum(1,np.arange(N)/(.25*SR))*np.minimum(1,(N-np.arange(N))/(.9*SR))
                for q,m in enumerate(A_):pon(T_,capa(m,N,m*7+c,1.7)*e[:,None],at(c,0),.05*g,[-.3,.25,-.15,.2,0][q%5])
        for a,b,g in((40,48,.7),(48,56,1.),(56,72,.9),(72,96,.95)):
            lc=1 if a==72 else 2
            for c in range(a,b,4*lc):
                for s,d,m in P['mel']:
                    s*=lc;d*=lc
                    if c*16+s>=b*16:continue
                    N=int(d*st)+int(.6*SR);e=np.minimum(1,np.arange(N)/(.03*SR))*np.minimum(1,(N-np.arange(N))/(.55*SR));pon(Z,capa(m-12,N,m,1.35)*e[:,None],at(c,s),.15*g)
                    if P.get('piano'):PN+=[(at(c,s)/SR,d*st/SR,m,.55*(1 if a!=48 else .9)),(at(c,s)/SR,d*st/SR,m-12,.38)]
        Q=np.zeros((n,2))   # golpes de acorde, oscuros
        for c in range(72,96):
            for s,v in P['estab']:
                N=int(.5*SR);t=np.arange(N)/SR
                for j,m in enumerate(P['ac'][c%NB][1:4]):pon(Q,capa(m,N,m*3,.9)*(np.exp(-t/.09)*np.minimum(1,t/.002))[:,None],at(c,s),.09*v,[-.4,0,.4][j])
        Q=corta(Q,260,1900);Z=corta(Z,220,3600)+corta(T_,200,2300,1)+Q*.8
    else:
        # el piano: la obra entera en el corte y en la caída; antes solo asoma
        for c0,l,v in((32,16,.44),(48,8,.60),(56,16,.56),(72,24,.60)):
            for k in range(c0,c0+l,8):
                for s,d,m,t_ in OB:
                    grave=m<52
                    if grave and c0!=48:continue
                    if t_==1 and P['obra']=='rach' and m<56:continue   # la mano izquierda ya la tiene el riff
                    hum=float(np.clip(r.normal(0,.002),-.004,.004));vv=v*(1.08 if s%4<.1 else .9 if s%2 else 1.)*r.uniform(.96,1.04)*(1.12 if m>=67 else 1)
                    PN.append((at(k,s)/SR+hum,max(d*1.9 if P['obra']=='bach' else d*1.25,1.6)*st/SR,m,vv))
        T_=np.zeros((n,2))   # una nota larga detrás, la del bajo: niebla sin acorde que estorbe
        for a,b,g in((32,48,.6),(48,56,1.),(56,96,.8)):
            for c in range(a,b):
                for s in range(0,16,4):
                    pc=GB[((c%8)*16+s)%len(GB)]
                    if s and pc==GB[((c%8)*16+s-4)%len(GB)]:continue
                    d=next((q for q in range(4,17-s,4) if s+q>=16 or GB[((c%8)*16+s+q)%len(GB)]!=pc),16-s);N=int(d*st)+int(.25*SR);e=np.minimum(1,np.arange(N)/(.06*SR))*np.minimum(1,(N-np.arange(N))/(.22*SR));pon(T_,capa(48+pc if pc<8 else 36+pc,N,pc+c,1.5)*e[:,None],at(c,s),.07*g)
        Z=corta(T_,170,1500,1)
    PI=None
    if PN:
        from teclas import Pianista
        PI=Pianista('steinway').toca([(t,d,m,float(np.clip(v,.1,.8))) for t,d,m,v in sorted(PN) if t<(n/SR-1)],n,.08,1.);PI=corta(PI,150,7000);PI=campana(PI,300,-2.5,.8);PI=doma(PI,11)
    # el viento que sube antes de cada caída, oscuro
    t=np.arange(n)/st/16;W0=np.random.default_rng(7).standard_normal((n,2));sub=np.zeros(n)
    for a,b in((28,32),(52,56),(68,72)):q=(t>=a)&(t<b);sub[q]=((t[q]-a)/(b-a))**2.2
    VI=corta(W0,500,3800)*sub[:,None]*.05
    # ---- cada cosa a su distancia del bombo, medida en la parte fuerte: el bombo es el cero
    s0,s1=int(at(72,0)),int(at(88,0));ref=lambda x:10*np.log10((x[s0:s1]**2).mean()+1e-12);pone=lambda x,d:x*dB(ref(K)+d-ref(x)) if ref(x)>-110 else x
    KR=pone(KR,-11);X=pone(X,-12.5);U=pone(U,-18.5);H=pone(H,-21);W=pone(W,-18);Z=pone(Z,-16.5 if PI is None else -20);PI=None if PI is None else pone(PI,-14)
    # ---- sala y ecos: solo de medios para arriba, y se agachan con el bombo
    pi_=0 if PI is None else PI;src=corta(X*.25+Z*.9+pi_*.8,350);sal=moja(src,sala(2.6,5))*.34;e3=int(3*st);m_=corta((X*.25+Z*.6+pi_*.4).mean(1),500,3400,1)
    for q in range(1,5):sal[e3*q:,q%2]+=m_[:n-e3*q]*.24*.52**(q-1)
    sal+=moja(H,sala(.6,9,.003,1500,12000))*.16+moja(W,sala(.8,77,.004,500,9000))*.2+VI*dB(ref(K)+14)
    # ---- el hueco: cuando el bombo pega, lo demás se quita de en medio y vuelve a contratiempo
    tm=60/bpm*1000;U=U*aparta(n,GK,6.,tm*.4);X=X*aparta(n,GK,15.,tm*.62);Z=Z*aparta(n,GK,10,tm*.75);sal=sal*aparta(n,GK,15,tm*.85);H=H*aparta(n,GK,3,tm*.3)
    if PI is not None:PI=PI*aparta(n,GK,7,tm*.45)
    T=dict(k=K+KR,h=H,c=W,x=U,o=X,s=Z,r=sal)
    if PI is not None:T['p']=PI
    T={k:(centro(v) if k!='k' else v) for k,v in T.items()}
    return deja(i,bpm,P['key'],1,com,[[c,t] for c,t in M['par']],T,P.get('L',-8.2),LK,LC,LH)
from limpio import _banco as _banco_
if __name__=='__main__':
    revisa_()
    for i in sys.argv[1:] or C:hace(i)
