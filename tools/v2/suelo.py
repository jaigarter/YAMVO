"""suelo.py id… : TECHNO desde abajo. Lo que se aprendió de cinco canciones votadas que no (casatec.py) y una que sí («Corriente»):
   · el bombo es un instrumento afinado: su cuerpo suena en la tónica exacta, y el retumbe, el bajo y los timbales van con él. Antes se quedaba donde caía y todo lo de encima sonaba desafinado
   · las notas viven en la octava 3, como en «Inferno» y «Ce Soir» (Re3-Si3), casi nunca más arriba, y detrás del bombo: cada franja, a −21 dB o menos del total
   · nadie «toca una melodía»: un motivo de pocas notas clavado a la rejilla, que cambia por el filtro, por dónde acaba la frase y por lo que tiene debajo
   · el peso está de 45 a 180 Hz, y los platos asoman sin pasar de 9 kHz
   aplomo.py mide todo esto y no deja salir una canción que no cumpla."""
from taller import *
from temas import P909,redoble
import warnings;warnings.filterwarnings('ignore')
def pum(f0,T,dura=.105,cae=.042,sucio=1.,click=1.,pecho=1.):
    """El bombo: corto y con hueco detrás. Baja en 40 ms hasta la tónica, así que lo que suena es una nota de la canción. Cuatro capas: el peso (la tónica), el pecho (su octava, 60 ms), la voz (armónicos del mismo tono, que se oyen en un móvil) y el palo de un 909 grabado.
    Lo que da la pegada es lo de después: antes del golpe siguiente el grave cae más de 15 dB."""
    N=int(.40*HR);t=np.arange(N)/HR;f=f0*(1+4.2*np.exp(-t/.0055)+1.3*np.exp(-t/.0125));ph=2*np.pi*np.cumsum(f)/HR;e=np.where(t<dura,1-.12*t/dura,.88*np.exp(-np.maximum(t-dura,0)/cae));q=golpe('909','Bombo 1').mean(1);q=corta(q,800,6500,1)[:int(.03*SR)];q=q*np.exp(-np.arange(len(q))/SR/.006);q/=np.abs(q).max()
    def hazlo(p):
        y=np.tanh((1.2+1.8*np.exp(-t/.04))*np.sin(ph+p)*e)/np.tanh(1.4)+.85*pecho*np.sin(2*(ph+p)+.6)*np.exp(-t/.048);z=np.tanh(4.5*sucio*(np.sin(ph+p)+.25)*np.exp(-t/.09))*np.exp(-t/.075);z=sosfilt(butter(2,80,'highpass',fs=HR,output='sos'),z);z=sosfilt(butter(1,1500,'lowpass',fs=HR,output='sos'),z);y=y+.9*sucio*z;y/=np.abs(y).max();return np.tanh(2.4*y)/np.tanh(2.4)
    y=max((hazlo(p) for p in np.arange(0,6.28,.4)),key=lambda y:np.sqrt((y**2).mean())/np.abs(y).max())   # por dónde empieza la onda: la que reparte mejor el pico, para que el máster no tenga que apretar
    y[:10]*=np.linspace(0,1,10);y[-2400:]*=np.linspace(1,0,2400)**1.5;y=baja(y);y[:len(q)]+=.45*click*q;y=np.tanh(2.*y/np.abs(y).max());return y/np.abs(y).max()*.95
def rueda_(t,f0,b,lo=85,hi=230):
    """El retumbe: la cola del bombo en una nave, pasada por una etapa que sufre. Es la tónica exacta con sus armónicos, casi sin el fundamental (ese sitio es del bombo), y un poco de aire que la ensucia. Nace en cada golpe y se aparta del siguiente."""
    n=t.n;r=np.random.default_rng(4);e=np.zeros(n);L=int(4*t.st);q=np.arange(L)/t.st;c=np.minimum(1,q/.9)*np.exp(-np.maximum(q-1.6,0)/1.3)
    for i in t.GK:i=int(i);z=min(n,i+L);e[i:z]=np.maximum(e[i:z],c[:z-i])
    k=np.arange(0,n+SR//9,SR//9);te=np.interp(np.arange(n),k,.65+.35*r.random(len(k)));R=np.zeros((n,2))
    for d in(0,1):a=corta(r.standard_normal(n),90,700);R[:,d]=np.tanh(3.4*(np.sin(2*np.pi*f0*np.arange(n)/SR)*te+.25+.32*a/a.std()*.5))
    R=corta(corta(R,lo),None,hi,1)*e[:,None]*aparta(n,t.GK,26,t.st*2.6/SR*1000);t.pista('r');t.T['r']+=R*dB(niv2(t.T['k'])-b-niv2(R))
@njit(cache=True)
def _piedra(o,ini,dur,fre,vel,det,pan,ata,sue,fb,fe,tau,res,abre,sr):
    """Un sinte con cuerpo: sierras casi juntas y un filtro de cuatro polos por nota, que se abre con el golpe y se cierra solo."""
    n=len(o);k1=1/res
    for q in range(len(ini)):
        a=int(ini[q]*sr);D=dur[q]*sr;L=int((dur[q]+sue)*sr);s=np.zeros(8);ph=np.zeros(len(det));am=0.
        for d in range(len(det)):ph[d]=(d*.381+.13)%1
        for i in range(L):
            k=a+i
            if k<0 or k>=n:continue
            l=0.;r=0.
            for d in range(len(det)):
                dt=fre[q]*2**(det[d]/12)/sr;ph[d]+=dt
                if ph[d]>=1:ph[d]-=1
                p=ph[d];y=2*p-1
                if p<dt:u=p/dt;y-=u+u-u*u-1
                elif p>1-dt:u=(p-1)/dt;y-=u*u+u+u+1
                l+=y*min(1.,1-pan[d]);r+=y*min(1.,1+pan[d])
            e=min(1.,i/(ata*sr))
            if i>D:e*=max(0.,1-(i-D)/(sue*sr))**2
            fc=fb*2**(fe*vel[q]*np.exp(-i/(tau*sr))*min(1.,i/(ata*sr))+abre[k]);fc=min(max(fc,50.),7000.);g=np.tan(3.14159265*fc/sr);a1=1/(1+g*(g+k1))
            for c in range(2):
                x=l if c==0 else r
                for et in range(2):
                    j=c*4+et*2;kk=k1 if et==1 else 1.4;h=1/(1+g*(g+kk));v3=x-s[j+1];v1=h*(s[j]+g*v3);v2=s[j+1]+g*v1;s[j]=2*v1-s[j];s[j+1]=2*v2-s[j+1];x=v2
                o[k,c]+=x*e*vel[q]
TRES=(np.array([-.055,0.,.06]),np.array([-.75,0.,.75]));SIETE=(np.array([-.09,-.05,-.02,0.,.025,.055,.085]),np.array([-.9,.6,-.35,0.,.35,-.6,.9]))
def piedra(t,k,N,F,v=1.,fb=160.,fe=2.4,tau=.10,res=1.1,ata=.002,sue=.05,det=TRES,drv=1.,lo=110,hi=3600,tono='motivo'):
    """N suena con ese sinte en la pista k. F: la mano en el filtro, en octavas, [(compás, octavas)…]."""
    N=sorted(N);o=np.zeros((t.n,2));q=[np.array(x,float) for x in zip(*[(a,d,hz(m),w) for a,d,m,w in N])];_piedra(o,q[0],q[1],q[2],q[3],det[0],det[1],ata,sue,fb,fe,tau,res,t.curva(F),float(SR));o/=np.percentile(np.abs(o),99.7)+1e-9
    if drv:o=np.tanh(o*drv)/np.tanh(drv)
    o=corta(o,lo,hi);p=t.pista(k);p+=o*v*.1/(10**(niv2(o)/20)+1e-9);t.tonos(**{tono:N})
def bajo(t,N,voz=1.1,hi=420,sue=.03,hondo=.4,ata=.003):
    """El bajo: manda su octava (90-180), con el fundamental debajo a media voz. Así se entiende en cualquier altavoz y no le quita el suelo al bombo."""
    s=linea(N,t.n,ata,.006,sue,0,2,UNO);s/=np.abs(s).max()+1e-9;z=corta(np.tanh(3.2*(s+.24*np.abs(s))),80,hi,2);t.T['b']=corta(s,30)*hondo+z*voz;t.tonos(bajo=N)
def pared(t,v,seg=1.,lo=620,hi=3200,de='xho',se=5):
    """Lo que hay entre golpe y golpe en un disco de techno: la percusión y el motivo rebotando en una nave, apretados. No es una nota ni un plato: es el aire de la sala."""
    X=sum(corta(t.T[k],300,5000)/(10**(niv2(t.T[k])/20)+1e-9)*(.5 if k=='h' else 1.) for k in de if k in t.T);Y=moja(X,sala(seg,se,.012,250,5000));e=np.percentile(np.abs(Y),97)+1e-9;Y=np.tanh(1.8*Y/e);Y=corta(Y,lo,hi);t.T['n']=Y*dB(niv2(t.T['k'])-v-niv2(Y))
def cuaja(t,OBJ,AG,SA=None,muro=13.,**kw):
    """Antes de mezclar: el golpe de pecho (90-180), la pared, y fuera lo que no aporta por abajo."""
    pared(t,muro,de=[k for k in'xhop' if k in t.T])
    for q in t.T:
        if q not in'kbrn':y=t.T[q];e=np.abs(y).max(1);c=np.percentile(np.maximum.reduceat(e,np.arange(0,len(e),4410))[np.maximum.reduceat(e,np.arange(0,len(e),4410))>e.max()*.05],60)*.75+1e-9;t.T[q]=np.tanh(y/c)*c   # ningún golpe suelto asoma por encima del bombo
    for q in'kb':t.T[q]=corta(campana(t.T[q],125,2.,.9),30,o=1)
    y=t.T['k'];p=np.abs(y).max();t.T['k']=p*np.tanh(1.8*y/p)/np.tanh(1.8);N=t.T.pop('n')*aparta(t.n,t.GK,9,t.st*3/SR*1000);r0=niv2(y)
    t.pista('r');t.T['r']=(t.T['r']+N)*dB(-11.5-r0);return t.cierra(OBJ,AG,SA,**kw)
def son(y,key,g=(0,7),lo=60,hi=420):
    """Un timbal también tiene nota: se mide y se lleva a la tónica o a la quinta más cercana."""
    x=y.mean(1);L=1<<17;P=np.abs(np.fft.rfft(x*np.exp(-np.arange(len(x))/SR/.25),L));q=np.fft.rfftfreq(L,1/SR);P[(q<lo)|(q>hi)]=0;m=69+12*np.log2(q[P.argmax()]/440);c=min((k for k in range(20,90) if (k-key)%12 in g),key=lambda k:abs(k-m));y=transpon(y,c-m);return y/np.abs(y).max()
PA='9...9...9...9...'
AGA=dict(b=(18,.62),o=(7,.6),p=(7,.62),s=(10,.8),g=(8,.6),h=(2.,.3),x=(2.5,.3),r=(2,.3))
def sl1():
    """La menor, 132. De la casa de «Inferno»: el bajo rueda en las tres casillas que deja el bombo y encima hay cuatro notas graves, siempre las mismas, que solo cambian por el filtro y por cómo acaban."""
    t=Tema('sl1','tecnocasa',132,9,[(8,'Solo el bombo'),(8,'Rueda el bajo'),(16,'Cuatro notas'),(4,'Parón'),(16,'Más abierto'),(8,'Se hunde'),(4,'Sube'),(24,'Todo el peso'),(8,'Se cierra'),(8,'Solo el bombo')],ref=55.,L=-7.8)
    B=pum(55.,60/132);t.bombo(B,PA*7+'9...9...9..79...','0-2 4',no=[(31,12),(51,12)]);t.bombo(B,PA*7+'9...9...9...9.7.','7-9',no=[(103,None)]);rueda_(t,55.,9)
    R='0.2.1.A1.7 0.3.1.A1.8 0.6.1.A1.7 0.7.1.A1.8 0.10.1.A1.7 0.11.1.A1.8 0.14.1.A1.7 0.15.1.{}.8 ';L=''.join(R.format(n).replace('0.',f'{c}.',1).replace(' 0.',f' {c}.') for c,n in enumerate(('A1','A1','A1','G1','A1','A1','C2','E2')));bajo(t,t.notas(L,'1 2 4 7 8',8,.85),.7,260)
    A='0.0.2.A2.9 0.3.2.C3.7 0.6.2.E3.8 0.10.3.A2.7 0.14.2.G3.6 1.0.2.A2.9 1.3.2.C3.7 1.6.3.E3.8 1.11.2.D3.7 1.14.2.C3.6 ';C=A.replace('1.','3.').replace('0.','2.') if 0 else ''
    w=lambda s,d:' '.join(f'{int(z.split(".",1)[0])+d}.'+z.split('.',1)[1] for z in s.split())+' '
    f1='0.0.2.A2.9 0.3.2.C3.7 0.6.2.E3.8 0.10.3.A2.7 0.14.2.D3.7 1.0.2.A2.9 1.3.2.C3.7 1.6.3.E3.8 1.11.2.G3.8 1.14.2.E3.6 ';f2='0.0.2.A2.9 0.3.2.C3.7 0.6.2.E3.8 0.10.3.G3.8 0.14.2.E3.6 1.0.2.F3.9 1.3.2.E3.7 1.6.2.C3.8 1.10.2.G2.8 1.13.3.A2.7 '
    M=A+w(f1,2)+w(A,4)+w(f2,6);M=''.join(M);NN=t.notas(M,'2 4 7 8',8,.85)+t.notas(A,'5',2,.7)
    F=[(16,-.6),(31,.5),(36,.1),(51.5,1.1),(52,.2),(59,-.3),(64,.6),(80,.9),(87.5,1.35),(88,-.1),(96,-.8),(104,-1.6)];piedra(t,'o',NN,F,1.,210,2.3,.09,1.2,drv=1.2);piedra(t,'o',[(a,d,m+12,v*.8) for a,d,m,v in NN if a>=t.t(72,0) and a<t.t(88,0)],F,.35,150,1.9,.07,1.,drv=0)
    # el fondo: dos voces muy tapadas que se cruzan cada cuatro compases
    H=['A2 / A3 C4','A2 / A3 C4','A2 / G3 C4','A2 / G3 C4','F2 / A3 C4','F2 / A3 C4','A2 / G3 C4','F2 / A3 C4'];pa=t.acordes(H,'3-7',None,.7,0);piedra(t,'s',pa,[(28,-.3),(36,0),(52,.1),(60,.3),(63.8,1.3),(64,.2),(88,.3)],1.,260,.0,.5,.8,.35,.6,SIETE,0,170,1500,'acorde')
    dr=t.notas('0.0.16.A1.8','3 5 6',1,.8);piedra(t,'g',[(a,d*1.02,m,v) for a,d,m,v in dr]+[(a,d*1.02,m+7,v*.5) for a,d,m,v in dr],[(32,-.5),(35.8,.8),(36,-1),(52,-.2),(60,.2),(63.9,1.9)],1.,170,0,.5,1.4,.02,.06,SIETE,1.5,60,2200,'acorde')
    T1=son(seco('909','Tom 1',60,1500,190),9);T2=son(seco('808','Tom 2',60,1500,210),9);t.pega('x',T1,'...5..7......5.. ......7..5...7..','1 2 4 7 8',.8,.2);t.pega('x',T2,'................ ..........6..7..','2 4 7',.8,-.25)
    t.pega('h',P909('Abierto',lo=2300,hi=8500,ms=90),'..8...8...8...8.','1-2 4 7 8',.8,0,lista=t.LH);t.pega('h',P909('Charles 2',lo=3300,hi=8500,ms=26),'5.3.5.3.5.3.5.35','2 4 7',.5,.3,lista=t.LH);t.pega('x',seco('808','Aro',400,4200,45),'...7..7....7.... ...7..7....7..5.','2 4 7 8',.5,-.3);t.pega('h',seco('909','Plato 2',2800,8500,120),'5...5...5...5...','7',.35,.1)
    redoble(t,P909('Caja 1',lo=180,hi=4000,ms=90),62,2,v=.45);t.env['sube']=[(33,36),(60,64)]
    return cuaja(t,dict(b=-7.5,o=-13.5,s=-16,g=-13.5,h=-19,x=-11,c=-14),AGA,dict(o=(.12,1.2),s=(.3,2.6),x=(.22,1.)),ec=dict(o=(.07,3,.4)))
def sl2():
    """Sol sostenido menor, 127. Un acorde, no una melodía: cuatro notas graves a contrapié, con eco. El acorde de debajo cambia cada cuatro compases y por eso parece que canta."""
    t=Tema('sl2','tecnocasa',127,8,[(8,'El acorde'),(8,'El bombo'),(16,'El bajo'),(8,'Cambia debajo'),(8,'Sin suelo'),(16,'Abierto'),(4,'Parón'),(20,'Todo'),(8,'Se aleja')],ref=51.91,L=-7.8)
    B=pum(51.91,60/127,.112,.045);t.bombo(B,PA,'1-3 5',no=[(39,8),(39,12),(63,12)]);t.bombo(B,PA*7+'9...9...9...9..6','7',no=[(87,None)]);t.bombo(B,PA,range(88,92));rueda_(t,51.91,9)
    H=['G#1 / G#2 B2 D#3 F#3']*4+['E1 / G#2 B2 E3 G#3']*2+['C#2 / G#2 C#3 E3 G#3','D#2 / A#2 C#3 D#3 F#3'];I=['G#1 / G#2 B2 D#3 F#3']*2+['G#1 / G#2 B2 D#3 G#3']*2
    f=['2.2 9.2','2.2 6.1,5 11.2','2.2 9.2 14.1,5','3.2 10.3'];G=[]
    for q,P,v in(('0-2',I,.7),('3',H,.75),('4',H,.7),('5',H,.8),('6',I,.7),('7',H,.85),('8',I,.65)):
        for a,b in t.z(q):
            for c in range(a,b):
                for z in f[(c-a)%4].split():
                    x,d=(float(y.replace(',','.')) for y in z.split('.'));G+=[(t.t(c,x),d*t.b,m,v) for m in voz_(P[(c-a)%len(P)])[1]]
    F=[(0,-1.3),(8,-.8),(24,-.3),(32,-.5),(39.8,.2),(40,-.4),(47.8,1.1),(48,-.1),(63,.5),(64,-.9),(67.8,.7),(68,.1),(84,.7),(88,-.2),(96,-1.6)];piedra(t,'p',G,F,1.,230,1.9,.11,.8,.002,.07,SIETE,.9,120,2800,'acorde')
    # lo bonito, muy atrás: una línea de dos notas por cada cuatro compases, en la octava de una voz grave
    M='0.0.30.D#3.8 2.0.14.F#3.7 3.0.14.G#3.8 4.0.30.B3.8 6.0.14.G#3.7 7.0.14.F#3.7';N=t.notas(M,'3 4 5 7',8,.75);piedra(t,'s',N,[(32,-.2),(40,.3),(47.9,1.),(48,0),(64,.2),(68,.1),(88,.5)],1.,330,.0,.5,.8,.25,.5,SIETE,0,150,1700)
    bb=lambda n,a,z:f'{n}.3.1,5.{a}.8 {n}.6.1,5.{a}.7 {n}.10.1,5.{a}.8 {n}.13.1.{a}.6 {n}.14.1,5.{z}.8 ';Lb=''.join(bb(c,a,z) for c,(a,z) in enumerate((('G#1','G#1'),('G#1','F#1'),('G#1','G#1'),('G#1','D#2'),('E2','E2'),('E2','B1'),('C#2','C#2'),('D#2','D#2'))));Li=''.join(bb(c,a,z) for c,(a,z) in enumerate((('G#1','G#1'),('G#1','G#1'),('G#1','G#1'),('G#1','D#1'))))
    bajo(t,t.notas(Li,'2',4,.85)+t.notas(Lb,'3 5 7',8,.85),ata=.007)
    T1=son(seco('808','Tom 1',60,1400,210),8);t.pega('x',T1,'.......6..7..... .......6..7..5..','2 3 5 7',.8,.2);t.pega('x',son(seco('808','Mano 2',110,2600,170),8,lo=110,hi=500),'...6........6... ...6..4.....6...','1-3 5 7',.6,-.3)
    t.pega('h',P909('Abierto',lo=1700,hi=8000,ms=80),'..8...8...8...8.','2 3 5 7',.8,0,lista=t.LH);t.pega('h',seco('808','Charles 1',3200,8500,28),'3.35..3.3.35..3.','1-3 5 7',.5,.3,lista=t.LH);t.pega('x',seco('jak','Sacudir',2500,7500,55),'4...4...4...4...','3 5 7',.35,-.2);t.pega('c',seco('909','Aro',300,4000,60),'....6.......6...','3 5 7',.5,0,lista=t.LC)
    t.env['sube']=[(28,32),(44,48),(66,68)]
    return cuaja(t,dict(b=-6.5,p=-5.5,s=-9.5,h=-18.5,x=-12,c=-20),AGA,dict(p=(.2,2.2),s=(.35,3.),x=(.25,1.2)),ec=dict(p=(.20,3,.55)))
def sl3():
    """Fa sostenido menor, 124. Una rueda de dieciséis notas graves que no para, con el filtro casi cerrado. Lo que se oye como melodía es la nota que sobresale de cada vuelta."""
    t=Tema('sl3','tecnocasa',124,6,[(8,'La rueda'),(8,'El bombo'),(16,'El bajo'),(16,'Se ve algo'),(8,'Sin bombo'),(24,'Abierto'),(4,'Solo bombo'),(12,'Otra vez'),(8,'La rueda')],ref=46.25,L=-8.3)
    B=pum(46.25,60/124,.12,.048);t.bombo(B,PA,'1-3 5-7',no=[(31,12),(47,8),(47,12),(79,12)]);t.bombo(B,PA,range(96,100));rueda_(t,46.25,9)
    G=[('F#1','F#2 C#3 F#3 A3'),('F#1','F#2 C#3 F#3 G#3'),('D2','F#2 D3 F#3 A3'),('D2','F#2 D3 E3 F#3'),('B1','F#2 B2 F#3 D3'),('B1','F#2 B2 F#3 E3'),('C#2','G#2 C#3 E3 G#3'),('C#2','G#2 C#3 E3 F#3')]
    or_=(0,1,2,3,1,2,0,3,1,2,3,0,1,3,2,1);ac=(7,4,5,9,4,5,6,8,4,5,9,4,5,8,5,4);N=[]
    for q,l,v in(('0',2,.7),('1',2,.72),('2 3',8,.78),('4',8,.75),('5',8,.85),('7',8,.82),('8',2,.65)):
        for a,b in t.z(q):
            for c in range(a,b):
                P=G[(c-a)%l][1].split();N+=[(t.t(c,x),.85*t.b,NT(P[or_[x]]),v*ac[x]/9) for x in range(16)]
    F=[(0,-1.2),(8,-.9),(31,-.1),(32,-.3),(47,.4),(48,-.5),(55.8,1.3),(56,.1),(76,.9),(79.5,1.1),(80,-1),(84,.4),(95,.9),(96,-.3),(104,-1.5)];piedra(t,'p',N,F,1.,240,2.,.075,1.25,.0015,.035,TRES,1.1,110,3000)
    pa=t.acordes([f'{a} / '+{'F#1':'F#3 A3','D2':'F#3 A3','B1':'F#3 B3','C#2':'E3 G#3'}[a] for a,_ in G],'3 4 5 7',None,.7,0);piedra(t,'s',pa,[(32,-.4),(47,.1),(48,.1),(55.8,1.1),(56,.1),(80,.4),(96,.2)],1.,290,.0,.5,.8,.4,.7,SIETE,0,160,1500,'acorde')
    L=''.join(f'{c}.2.1,5.{a}.8 {c}.6.1,5.{a}.8 {c}.10.1,5.{a}.8 {c}.14.1.{a}.8 {c}.15.1.{z}.6 ' for c,(a,z) in enumerate((('F#1','F#1'),('F#1','C#2'),('D2','D2'),('D2','A1'),('B1','B1'),('B1','F#1'),('C#2','C#2'),('C#2','G#1'))));bajo(t,t.notas(L,'2 3 5 7',8,.85))
    T1=son(seco('808','Tom 2',60,1300,230),6);t.pega('x',T1,'................ ..........7..6..','1-3 5 7',.9,.15);t.pega('x',son(seco('909','Tom 2',70,1500,180),6),'...5............ ...5..6.........','2 3 5 7',.7,-.25)
    t.pega('h',P909('Abierto',lo=1700,hi=8000,ms=85),'..8...8...8...8.','2 3 5 7',.8,0,lista=t.LH);t.pega('h',seco('rho','Charles 1',3200,8500,26),'3.3.5.3.3.3.5.34','3 5 7',.5,.3,lista=t.LH);t.pega('x',seco('jmx','Aro',350,4200,45) if 0 else seco('808','Aro',350,4200,45),'......6...6..... ......6...6...6.','2 3 5 7',.45,-.3)
    redoble(t,son(seco('808','Mano 1',110,2600,120),6,lo=110,hi=500),54,2,v=.35);t.env['sube']=[(28,32),(52,56)]
    return cuaja(t,dict(b=-6,p=-12,s=-12,h=-18.5,x=-9,c=-15),AGA,dict(p=(.15,1.8),s=(.35,3.),x=(.25,1.2)),ec=dict(p=(.06,3,.45)))
def sl4():
    """Si bemol menor, 134. Hermana de «Corriente» y prima de «Ce Soir»: el bombo arrastra un golpe flojo, y el único que habla es un bajo ácido que no sube de la octava 3."""
    t=Tema('sl4','tecnocasa',134,10,[(8,'El golpe'),(16,'Primer dibujo'),(16,'Se carga'),(4,'Parón'),(20,'Segundo dibujo'),(8,'Sin suelo'),(24,'Al rojo'),(8,'El golpe')],ref=58.27,L=-7.7)
    B=pum(58.27,60/134,.1,.04,1.1);P2='9..29...9..29... 9..29...9..29.3.';t.bombo(B,P2,'0-2 4 6-7',no=[(23,12),(23,14),(39,12),(39,14),(63,12),(63,14),(103,None)]);rueda_(t,58.27,9)
    D_=dict(a='Bb1 . Bb1 ^Bb2 . Bb1 . Ab2~ Bb1 . ^Db3 . Bb1 Ab2~ . F2',b='Bb1 Bb1 . ^Bb2 Ab2~ . Bb1 . ^Db3 . Bb1 C3~ . Bb1 ^F2 Ab2',c='^Bb1 . Bb2 Bb1 ^Db3~ C3 . Bb1 Bb2 . ^F3 . Eb3~ Db3 ^Bb2 Ab2');U=dict(a='Bb1 . Bb1 ^Bb2 . Bb1 . Db3~ C3 . ^Bb2 . Ab2 F2~ . Ab2',b='Bb1 Bb1 . ^Db3 C3~ . Bb1 . ^Eb3 . Db3 C3~ . Bb2 ^Ab2 F2',c='^Bb1 . Bb2 Bb1 ^Eb3~ Db3 . C3 Db3 . ^F3 . Gb3~ F3 ^Db3 C3')
    E_=lambda p,q:[(t.t(c,x),t.b*.88,NT(k.strip('^~')),1. if '^' in k else .3,1 if '~' in k else 0) for a,b in t.z(q) for c in range(a,b) for x,k in enumerate((U if (c-a)%4==3 else D_)[p].split()) if k!='.']
    ab=t.curva([(0,-2.5),(8,-1.5),(23.9,-.5),(24,-.9),(39,.2),(40,-.8),(43.8,.9),(44,-.5),(63,.4),(64,-.7),(71.8,1.2),(72,-.1),(90,.6),(95,.8),(96,-.6),(104,-2.4)]);E=E_('a','1 2')+E_('b','3 4')+E_('a','5')+E_('c','6')+E_('a','7');X=riff(E,t.n,ab,300,2.1,.12,2.6,.55,.4,1.3);t.T['o']=corta(X,95,3400);t.tonos(motivo=[(a,d,m,v) for a,d,m,v,_ in E])
    H=['Bb1 / F3 Ab3 Db4','Bb1 / F3 Ab3 Db4','Gb1 / F3 Bb3 Db4','Gb1 / Gb3 Bb3 Db4','Bb1 / F3 Bb3 Db4','Bb1 / F3 Ab3 Db4','Eb2 / Gb3 Bb3 Db4','F2 / F3 Ab3 C4'];H=['- / F3 Bb3']*4+['- / F3 Ab3']*2+['- / F3 Bb3']*2;piedra(t,'s',t.acordes(H,'2-6',None,.7,0),[(24,-.6),(40,.2),(43.8,.9),(44,0),(64,.2),(71.8,1.2),(72,.2),(96,.3)],1.,280,.0,.5,.8,.4,.7,SIETE,0,160,1400,'acorde')
    bajo(t,t.notas(' '.join(f'0.{x}.1,6.Bb1.{v}' for x,v in((2,8),(6,8),(10,8),(14,8))),'1 2 4 6',1,.85),.8)
    T1=son(seco('808','Tom 1',60,1400,180),10);t.pega('x',T1,'................ ................ ................ ....7..7..6.6...','1 2 4 6',.9,.2);t.pega('x',seco('808','Aro',400,4200,40),'6..6..6...6.6... 6..6..6..6..6.6.','2 4 6',.45,-.3)
    t.pega('h',P909('Abierto',lo=2300,hi=8500,ms=100),'..8...8...8...8.','1 2 4 6',.8,0,lista=t.LH);t.pega('h',P909('Charles 2',lo=3300,hi=8500,ms=26),'5.3.6.3.5.3.6.3.','2 4 6',.5,.25,lista=t.LH);t.pega('h',seco('909','Plato 2',2800,8500,110),'5...5...5...5...','6',.35,-.1)
    redoble(t,P909('Caja 1',lo=180,hi=4000,ms=90),69,3,v=.5);t.env['sube']=[(20,24),(41,44),(68,72)]
    return cuaja(t,dict(b=-7.5,o=-12.5,s=-14.5,h=-18.5,x=-11.5,c=-15),dict(AGA,o=(10,.55)),dict(o=(.14,1.5),s=(.35,3.),x=(.25,1.2),c=(.2,1.)),ec=dict(o=(.06,4,.4)))
def sl5():
    """Sol menor, 130. El motivo va de tres en tres casillas y el bombo de cuatro en cuatro: cada vuelta cae en otro sitio, y a los cuatro compases se encuentran. Lo que cambia es ese roce, no las notas."""
    t=Tema('sl5','tecnocasa',130,7,[(8,'Solo el bombo'),(8,'Tres contra cuatro'),(16,'El bajo'),(8,'Se tapa'),(16,'Cambia el suelo'),(4,'Parón'),(20,'Todo'),(8,'Solo bajo y bombo'),(8,'Se va')],ref=49.,L=-7.9)
    B=pum(49.,60/130,.112,.045,1.05);t.bombo(B,PA*7+'9...9...9..79...','0-4 6-8',no=[(31,12),(55,8),(55,12),(95,None)]);rueda_(t,49.,9)
    # el motivo: 21 golpes en cuatro compases, uno cada tres casillas, y una nota larga al final que lo cierra
    m1='G2 D3 G3 F3 D3 G2 Bb2 D3 G3 F3 D3 C3 G2 D3 G3 Bb3 F3 D3 C3 Bb2 F2'.split();m2='G2 D3 G3 F3 D3 G2 Bb2 D3 Bb3 G3 F3 D3 Eb3 Bb2 G3 F3 Eb3 D3 C3 D3 F2'.split();ac=(9,5,7,6,8,5,7)
    def M(q,L_,v):
        o=[]
        for a,b in t.z(q):
            for c in range(a,b,4):
                A=L_[((c-a)//4)%len(L_)];o+=[(t.t(c+i*3//16,i*3%16),(1.6 if i<20 else 3.6)*t.b,NT(n),v*ac[i%7]/9) for i,n in enumerate(A) if c+i*3//16<b]
        return o
    N=M('1 2',[m1],.8)+M('3',[m1],.72)+M('4',[m1,m2],.85)+M('5',[m1],.8)+M('6',[m1,m2],.88)+M('8',[m1],.7)
    F=[(8,-1.3),(16,-.7),(31.5,.4),(32,-1.1),(39.5,-.4),(40,0),(55.5,.7),(56,.2),(59.8,1.4),(60,.2),(72,.8),(79.5,1.2),(88,-.4),(96,-1.7)];piedra(t,'o',N,F,1.,220,2.2,.085,1.3,.0015,.045,TRES,1.2,110,3200)
    L='';S_=('G1','G1','G1','G1','Eb2','Eb2','C2','D2')
    for c,a in enumerate(S_):L+=f'{c}.2.1.{a}.7 {c}.3.1.{a}.8 {c}.6.1,5.{a}.8 {c}.10.1.{a}.7 {c}.11.1.{a}.8 {c}.14.1,5.{"F1" if c==3 else "D2" if c==5 else a}.8 '
    Lo=' '.join(z for z in L.split() if int(z[0])<4);bajo(t,t.notas(Lo,'2 3 7',4,.85)+t.notas(L,'4 6',8,.87),.9,360,ata=.006)
    H=['G2 / F3 Bb3','G2 / G3 Bb3','G2 / F3 Bb3','G2 / D3 Bb3','Eb2 / G3 Bb3','Eb2 / F3 Bb3','C2 / G3 C4','D2 / F3 A3'];pa=t.acordes(H,'3-6',None,.7,0);piedra(t,'s',pa,[(32,-.2),(39.8,.5),(40,0),(56,.2),(59.8,1.3),(60,.1),(80,.5)],1.,275,.0,.5,.8,.4,.7,SIETE,0,160,1500,'acorde')
    # un golpe de acorde apagado, una vez cada dos compases: contesta al motivo
    G=[(t.t(c,x),.7*t.b,NT(n),v) for q in('4','6') for a,b in t.z(q) for c in range(a,b) if c%2 for x,v in((6,.8),(9,.55)) for n in(('D3','F3','Bb3') if (c-a)%8<4 else ('Eb3','G3','Bb2'))];piedra(t,'p',G,[(40,-.3),(56,.3),(60,.1),(80,.8)],1.,230,1.5,.08,.8,.002,.07,SIETE,.8,140,1500,'acorde')
    T1=son(seco('909','Tom 2',60,1400,200),7);t.pega('x',T1,'................ ......6...7..... ................ ......6...7..7..','1-4 6 7',.9,.2);t.pega('x',son(seco('808','Mano 2',110,2600,150),7,lo=110,hi=500),'...5......5..... ...5......5..4..','2 4 6 7',.55,-.3)
    t.pega('h',P909('Abierto',lo=2000,hi=8300,ms=85),'..8...8...8...8.','1 2 4 6 7',.8,0,lista=t.LH);t.pega('h',P909('Charles 2',lo=3300,hi=8500,ms=26),'5..35..35..35.3.','2 4 6',.5,.28,lista=t.LH);t.pega('x',seco('909','Aro',380,4000,45),'......6......6.. ...6......6.....','2 4 6 7',.45,-.25)
    t.pega('h',seco('909','Plato 2',2800,8500,115),'5...5...5...5...','6',.35,.1);redoble(t,P909('Caja 1',lo=180,hi=4000,ms=90),58,2,v=.45);t.env['sube']=[(29,32),(56,60)]
    return cuaja(t,dict(b=-7,o=-13,s=-15,p=-14.5,h=-18.5,x=-11,c=-15),AGA,dict(o=(.14,1.4),s=(.35,3.),p=(.2,2.),x=(.25,1.2)),ec=dict(o=(.05,3,.35),p=(.15,3,.5)))
if __name__=='__main__':
    for i in sys.argv[1:]:globals()[i]()
