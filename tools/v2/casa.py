"""casa.py id… : canciones de piano moderno.
   El piano es un gancho, no un concierto: dos acordes, golpes cortos en 0, 3 y 6, y otra vez. Lo que cambia es cuánto se abre el filtro, quién lo acompaña y la respuesta del último compás.
   Leído en los propios loops del paquete «Classic House Piano» de MusicRadar (el patrón de golpes y la mano izquierda doblando el grave); los acordes son de aquí.
   El piano entra y sale: en cada canción hay partes enteras sin él."""
import sys
from teclas import *
from musicos import _midi
from techno import bombo
from scipy.signal import sosfiltfilt
hz=lambda m:440*2**((m-69)/12)
def voz(t):
    """'C3 / Eb4 G4 Bb4' → (grave, [notas])"""
    a,b=t.split('/');return _midi(a.strip()),[_midi(x) for x in b.split()]
# ---- figuras: (casilla, dura, cuál de los acordes del compás)
FIG=dict(
 chi=[(0,1.8,0),(3,1.8,0),(6,1.5,0),(8,1.8,1),(11,1.8,1),(14,1.6,1)],            # la de Chicago: 3-3-2, 3-3-2
 chi2=[(0,1.8,0),(3,1.8,0),(6,1.5,0),(8,1.8,1),(11,4.6,1)],                       # igual, y la última se queda
 par=[(0,.9,0),(2,1.7,0),(6,.9,0),(8,1.7,0),(11,.9,1),(13,2.4,1)],                 # dos y dos y dos
 par2=[(0,.9,0),(2,1.7,0),(6,.9,1),(8,5.5,1)],                                    # dos y dos… y ya
 con=[(2,1.4,0),(6,1.4,0),(10,1.4,1),(14,1.4,1)],                                 # a contratiempo
 det=[(0,1.2,0),(3,1.2,0),(10,1.4,1)],                                            # Detroit: tres golpes y el eco hace el resto
 det2=[(2,1.2,0),(9,1.2,1),(12,1.2,1)],
 lar=[(0,5.6,0),(7,2.2,0),(10,5.4,1)],                                            # larga, corta, larga
 lar2=[(0,4.6,0),(6,1.8,0),(10,5.6,1)],
 hop=[(0,5.4,0),(7,2.6,0),(10,5.,1)],
 una=[(0,10.,0)],una2=[(0,6.,0),(10,5.,1)],nada=[])
P={}
# ac: los acordes, con su mano izquierda. A y B: compases «figura acorde acorde». R: el compás que responde al final de cada ocho.
# bj: el bajo de cada compás (casilla, dura, semitonos sobre el grave). mel: el gancho que llega tarde (compás, casilla, dura, nota)
P['ch1']=dict(n='Dos teclas',est='house',bpm=125,key=0,sw=.53,piano='chicago',bajo='organo',ref=49.,L=-10.2,mapa='chicago',
 ac=dict(c='C3 / Eb4 G4 C5',b='Bb2 / D4 F4 Bb4',a='Ab2 / Eb4 G4 C5',d='Bb2 / F4 Bb4 D5',f='F2 / Eb4 Ab4 C5',g='G2 / D4 G4 Bb4'),
 A=['chi c b','chi a d'],B=['chi f g','chi a d'],R='chi2 a g',bj=[(2,1.6,0),(5,.9,0),(6,1.6,0),(10,1.6,0),(13,.9,12),(14,1.6,0)],
 mel=[(0,0,6,'G5'),(0,8,6,'F5'),(1,0,10,'Eb5'),(2,0,6,'G5'),(2,8,6,'Bb5'),(3,0,12,'C6')])
P['ch2']=dict(n='Ventanas tintadas',est='house',bpm=126,key=5,sw=.52,piano='chicago',bajo='fm',ref=43.7,L=-10.2,mapa='nocturno',
 ac=dict(f='F2 / Ab3 Eb4 G4 C5',d='Db2 / Ab3 F4 C5',e='Eb2 / G3 Bb3 F4 Bb4',b='Bb1 / Ab3 Db4 F4 Bb4'),
 A=['par f d','par2 d e'],B=['par b d','par2 d e'],R='par2 e e',bj=[(0,.9,0),(3,1.4,0),(6,.9,12),(7,1.4,0),(10,.9,0),(11,1.4,0),(14,1.4,0)],
 mel=[(0,0,3,'C5'),(0,3,3,'Eb5'),(0,6,8,'F5'),(2,0,3,'C5'),(2,3,3,'Eb5'),(2,6,9,'C5')])
P['ch3']=dict(n='Planta catorce',est='house',bpm=123,key=9,sw=.54,piano='chicago',bajo='organo',ref=55.,L=-10.2,mapa='chicago',dos=1,
 ac=dict(a='A2 / A4 C5',g='A2 / G4 B4',e='A2 / E4 A4',c='F2 / C5 E5',b='F2 / G4 B4',f='F2 / A4 C5',h='G2 / G4 B4'),
 A=['chi a g','par2 a e','chi c b','par2 f h'],B=['chi c b','par2 f h','chi a g','par2 a e'],R='chi2 f h',bj=[(2,1.5,0),(3,.8,0),(6,1.5,0),(10,1.5,0),(11,.8,12),(14,1.5,0)],
 mel=[(0,0,10,'E5'),(1,0,6,'D5'),(1,8,6,'C5'),(2,0,12,'A4'),(3,0,12,'B4')])
P['de1']=dict(n='Cuatro de la mañana',est='deep',bpm=122,key=2,sw=.54,piano='detroit',bajo='fm',ref=49.,L=-10.8,mapa='detroit',eco=1,
 # Detroit: una sola forma de mano, y se mueve entera arriba y abajo
 ac=dict(d='D2 / A3 C4 F4 C5',f='F2 / C4 Eb4 Ab4 Eb5',c='C2 / G3 Bb3 Eb4 Bb4',g='G1 / D4 F4 Bb4 F5'),
 A=['det d d','det2 d f','det d d','det2 d c'],B=['det f f','det2 f d','det g g','det2 c c'],R='det c c',bj=[(0,1.8,0),(3,.9,0),(6,2.2,0),(11,.9,7),(12,1.6,0)],mel=[])
P['de2']=dict(n='Cristal',est='deep',bpm=120,key=7,sw=.55,piano='noche',bajo='organo',ref=49.,L=-10.8,mapa='detroit',eco=1,
 ac=dict(g='G2 / F4 Bb4 D5',c='C3 / Eb4 G4 Bb4',e='Eb2 / D4 G4 Bb4',d='D2 / F4 A4 C5'),
 A=['lar g c','lar2 e d'],B=['lar c g','lar2 e d'],R='lar2 e d',bj=[(0,1.8,0),(6,1.5,0),(7,.8,12),(10,2.,0),(14,1.2,0)],
 mel=[(0,0,12,'D5'),(1,0,6,'F5'),(1,8,7,'G5'),(2,0,12,'D5'),(3,0,14,'C5')])
P['hh1']=dict(n='Sin cobertura',est='hiphop',bpm=94,key=5,sw=.55,piano='detroit',bajo='sub',bat='hh1',L=-12.4,mapa='hop',
 ac=dict(f='F3 / Ab3 Eb4 G4 C5',d='Db3 / Ab3 F4 C5',e='Eb3 / G3 Bb3 F4 Bb4'),
 A=['hop f f','una d'],B=['hop f e','una d'],R='una2 d e',bj=[(0,5.,0),(7,2.4,0),(10,4.5,0)],
 mel=[(0,4,2,'C5'),(0,6,2,'Eb5'),(0,8,6,'F5'),(1,4,2,'Eb5'),(1,6,8,'C5')])
P['hh2']=dict(n='Precio justo',est='hiphop',bpm=89,key=11,sw=.57,piano='chicago',bajo='con',bat='hh2',L=-12.4,mapa='hop',dos=1,
 ac=dict(b='B2 / D4 A4',g='G2 / B3 F#4',e='E3 / D4 G4',f='F#2 / E4 A4'),
 A=['hop b b','una2 g g'],B=['hop e e','una2 g f'],R='una2 g f',bj=[(0,5.5,0),(7,2.2,0),(10,3.,0),(14,1.5,12)],
 mel=[(0,2,4,'F#5'),(0,8,6,'E5'),(1,2,12,'D5')])
P['lo1']=dict(n='Andén dos',est='lofi',bpm=78,key=4,sw=.56,piano='r77',bajo='con',bat='lf1',L=-13.6,mapa='lofi',
 ac=dict(e='E2 / G3 D4 F#4 B4',c='C3 / G3 B3 E4 B4',a='A2 / G3 C4 E4 B4',b='B2 / A3 D4 F#4'),
 A=['una2 e e','una2 c c'],B=['una2 a a','una2 b b'],R='una2 c b',bj=[(0,6.,0),(7,2.,0),(10,4.,0)],
 mel=[(0,4,3,'B4'),(0,8,7,'D5'),(1,4,10,'B4')])
P['lo2']=dict(n='Luz de nevera',est='lofi',bpm=84,key=2,sw=.56,piano='sui',bajo='con',bat='lf2',L=-13.6,mapa='lofi',
 ac=dict(d='D2 / F3 C4 E4 A4',b='Bb2 / F3 A3 D4 A4',g='G2 / F3 Bb3 D4 A4',a='A2 / G3 C4 E4'),
 A=['hop d d','una b'],B=['hop g g','una a'],R='una2 b a',bj=[(0,5.,0),(7,2.4,0),(10,4.,0)],
 mel=[(0,4,3,'A4'),(0,8,7,'C5'),(1,4,10,'D5')])
# ---- mapas: (compases, capas, filtro de 0 a 1 al empezar y al acabar, nombre)
# k bombo · c palma o caja · h charles · x percusión · b bajo · p piano · B el piano toca la vuelta B · m gancho · s niebla · 8 piano también una octava arriba · > lo que sube antes del cambio
MAPA=dict(
 chicago=[(8,'kh',0,0,'Bombo y platos'),(8,'khxb',0,0,'Entra el bajo'),(16,'khxbp',.12,.5,'Asoma el piano, tapado'),(16,'khxcbps',.6,1,'Se abre'),(8,'khxcbs',0,0,'Sin piano'),(8,'ps>',.35,1,'El piano solo'),(16,'khxcbps8',1,1,'Cae'),(8,'khxcbpBsm',1,1,'La otra vuelta'),(8,'khxcbpsm8',1,1,'Lo más alto'),(8,'khxb',0,0,'Se va el piano')],
 nocturno=[(8,'k',0,0,'Solo el bombo'),(8,'khb',0,0,'Entra el bajo'),(16,'khxcb',0,0,'Palmas y percusión'),(16,'khxcbp',.15,.8,'Asoma el piano'),(8,'ps>',.5,1,'Se va el bombo'),(16,'khxcbps',1,1,'Cae'),(8,'khxbsm',0,0,'Sin piano, queda el gancho'),(16,'khxcbpBsm8',1,1,'Lo más alto'),(8,'khb',0,0,'Salida')],
 detroit=[(8,'kh',0,0,'Bombo y platos'),(8,'khp',.1,.35,'Un acorde a lo lejos'),(16,'khxbp',.35,.75,'Entra el bajo'),(16,'khxcbpBs',.75,1,'Se abre'),(8,'khxcb',0,0,'Solo el ritmo'),(8,'ps>',.4,.9,'Se va el bombo'),(16,'khxcbpsm',1,1,'Cae'),(8,'khxcbpBsm',1,1,'Lo más alto'),(8,'khxbs',0,0,'Se va el piano')],
 hop=[(4,'p',.25,.45,'El piano, tapado'),(8,'kchbp',1,1,'Cae la batería'),(8,'kchxbpB',1,1,'La otra vuelta'),(8,'kchxbsm',0,0,'Sin piano: niebla y gancho'),(4,'kchb',0,0,'Solo ritmo y bajo'),(8,'kchxbpBm',1,1,'Vuelve entero'),(4,'ps>',.6,.3,'Se para la batería'),(8,'kchxbpsm',1,1,'Lo más grande'),(4,'hp',.6,.2,'Salida')],
 lofi=[(4,'p',.4,.6,'Dos acordes'),(8,'kchbp',.9,1,'Entra la batería'),(8,'kchbsm',0,0,'Sin teclas: niebla y gancho'),(8,'kchxbpB',1,1,'La otra vuelta'),(4,'kchb',0,0,'Solo el ritmo'),(8,'kchxbpms',1,1,'Vuelve'),(4,'ps',.7,.5,'Un respiro'),(8,'kchxbpBms',1,1,'Lo más lleno'),(4,'hp',.6,.3,'Salida')])
BAT=dict(hh1=dict(kit='h90',K=[[0,7,10],[0,3,10]],C='Caja 1',KN='Bombo 1'),hh2=dict(kit='ess',K=[[0,2,10],[0,10,11]],C='Caja 1',KN='Bombo 1'),lf1=dict(kit='so2',K=[[0,10],[0,7,10]],C='Caja 1',KN='Bombo 1'),lf2=dict(kit='h90',K=[[0,10],[0,8,10]],C='Caja 2',KN='Bombo 2'))
def filtro(x,cv):
    """La mano en el filtro: cv de 0 (tapado) a 1 (abierto), muestra a muestra. Filtros sin giro de fase, mezclados, para que no silbe."""
    F=[420,800,1500,2800,5200,0];u=np.clip(cv,0,1)*(len(F)-1);o=np.zeros_like(x)
    for i,f in enumerate(F):
        g=np.clip(1-np.abs(u-i),0,1)
        if g.max()>0:o+=(x if not f else sosfiltfilt(butter(1,f,'lowpass',fs=SR,output='sos'),x,axis=0))*g[:,None]
    return o
def niebla(N,n,ata=.30,sue=.35,br=1.8):
    """Colchón de sierras blandas y anchas, sin brillo. N: (segundo, dura, nota, fuerza)"""
    o=np.zeros((n,2))
    for t0,d,m,v in N:
        L=int((d+sue)*SR);t=np.arange(L)/SR;e=np.minimum(1,t/ata)*np.minimum(1,(L/SR-t)/sue);r=np.random.default_rng(m*7+int(t0*9));y=np.zeros((L,2))
        for dt,pn in((-.10,-.9),(-.05,.55),(0,0),(.04,-.5),(.09,.9)):
            f=hz(m+dt);p0=r.uniform(0,6.28);w=np.zeros(L)
            for h in range(1,10):
                if f*h<4500:w+=np.sin(2*np.pi*f*h*t+p0*h+.3*np.sin(2*np.pi*(.12+.04*h)*t+p0))/h**br
            y+=w[:,None]*np.array([min(1,1-pn),min(1,1+pn)])
        pon(o,y*e[:,None]*v*.05,t0*SR)
    return o
def compas(t):q=t.split();return FIG[q[0]],q[1:]
def hace(i):
    p=P[i];bpm=p['bpm'];house=p['est'] in('house','deep');b16=60/bpm/4;M=MAPA[p['mapa']];com=sum(m[0] for m in M);n=int(com*16*b16*SR)+int(3*SR);r=np.random.default_rng(sum(map(ord,i))*7);sw=p['sw']
    t16=lambda s:(s+(2*sw-1 if int(np.floor(s+1e-6))%2 else 0))*b16;hu=lambda s=.0022:float(np.clip(r.normal(0,s),-.005,.005))
    AC={k:voz(v) for k,v in p['ac'].items()};teclas=p['piano'] in CASA;pia=[];col=[];baj=[];nie=[];KK=[];CC=[];HH=[];PE=[];LK=[];LC=[];LH=[];par=[];VI=[];cv=np.zeros(n);c0=0
    for q,(l,cap,f0,f1,nom) in enumerate(M):
        par.append([c0,nom]);A=p['B' if 'B' in cap else 'A'];a,b=int(t16(c0*16)*SR),int(t16((c0+l)*16)*SR);cv[a:b]=np.linspace(f0,f1,b-a) if 'p' in cap else f0
        if q==len(M)-1:cv[b:]=f1
        if '>' in cap:VI.append((c0+l-2,c0+l))
        ANT=None
        for c in range(l):
            g=(c0+c)*16;resp=c%8==7 or(l==4 and c==3);fig,no=compas(p['R'] if resp else A[c%len(A)]);no=no*2 if len(no)==1 else no;fin=c==l-1
            if 'p' in cap:
                for s,d,k in fig:
                    lh,rh=AC[no[k]];ac=(1.,.9,.95)[0 if s%8==0 else 1 if s%2 else 2]
                    if fin and '>' in M[(q+1)%len(M)][1] and s>12:continue
                    h=hu();V=[(lh+(12 if lh<43 else 0),.62)]+[(m,.86 if m==max(rh) else .74) for m in rh]
                    if '8' in cap and house:V.append((max(rh)+12,.34))
                    for j,(m,v) in enumerate(V):pia.append((t16(g+s)+h+.0025*j*(1 if house else 3.5),d*b16*(.92 if house else 1.02),m,v*ac*r.uniform(.96,1.03)))
            if 's' in cap:
                for k in(0,1):
                    if k and no[1]==no[0]:continue
                    cam=next((s for s,_,kk in fig if kk==1),8);lh,rh=AC[no[k]];d=16. if no[0]==no[1] else (cam,16-cam)[k]-.5   # cambia cuando cambia el piano
                    for m in rh:nie.append((t16(g+cam*k),d*b16,m-(12 if m>=72 and not any(muerde(m-12,x) for x in rh+[lh]) else 0),.8))
            if 'm' in cap and p['mel']:
                for cc,s,d,m in p['mel']:
                    LM=1+max(x[0] for x in p['mel'])
                    if cc!=c%LM:continue
                    m=_midi(m);X=[x for k,(lh,rh) in((k,AC[no[k]]) for k in(0,1)) for x in rh+[lh] if(s<8 if k==0 else s+d>8.2)]
                    for _ in range(3):   # si la nota roza el acorde que suena en la respuesta, baja a la tecla de al lado que sí pega
                        if any((m-x)%12 in(1,11) for x in X):m-=1 if not any((m-1-x)%12 in(1,11) for x in X) else 2
                    if not any((m-x)%12 in(1,11) for x in X):col.append((t16(g+s)+hu(),d*b16,m,.62))
            if 'b' in cap:
                for s,d,iv in p['bj']:
                    k=0
                    for a_,_,kk in fig:
                        if a_<=s+.5:k=kk
                    if not fig:k=0
                    R_=AC[no[k]][0];R_=R_-12*((R_-(28 if not house else 29))//12)
                    if p['bajo']=='organo' and R_<33:R_+=12
                    sig=[x[0] for x in p['bj'] if x[0]>s];d=min(d,(sig[0] if sig else 16)-s-.1);baj.append((t16(g+s),d*b16,R_+iv,(.9 if iv==0 else .66)*r.uniform(.97,1.03)))
            # ---- batería
            if house:
                if 'k' in cap:
                    for s in(0,4,8,12):
                        if fin and s==12 and 'k' in M[min(q+1,len(M)-1)][1] and q:continue
                        KK.append((t16(g+s),1.));LK.append(((c0+c)*4+s/4,1))
                if 'c' in cap:
                    for s in(4,12):CC.append((t16(g+s),1.,0));LC.append(((c0+c)*4+s/4,.95))
                    if c%4==3:CC.append((t16(g+15),.32,0))
                if 'h' in cap:
                    for s in range(16):
                        if s%4==2 and(q or c>=4):HH.append((t16(g+s),.8*r.uniform(.95,1.04),'ab'));LH.append(((c0+c)*4+s/4,.8))
                        elif s%2 or s%4==0:HH.append((t16(g+s),(.16,.24,0,.34)[s%4]*r.uniform(.85,1.12),'ch'));LH.append(((c0+c)*4+s/4,.3))
                        if '8' in cap and s%4==0:HH.append((t16(g+s),.32,'ri'))
                if 'x' in cap:
                    for s in range(16):PE.append((t16(g+s),(.22,.34,.5,.38)[s%4]*r.uniform(.85,1.1),'sa'))
                    for s,v,z in(((3,.55,'m1'),(6,.8,'m2'),(11,.5,'m1'),(14,.75,'m2')) if c%2==0 else ((3,.55,'m1'),(7,.7,'m2'),(10,.5,'m1'),(13,.4,'m1'),(14,.8,'m2'))):PE.append((t16(g+s),v*r.uniform(.92,1.06),z))
            else:
                Bt=BAT[p['bat']]
                if 'k' in cap and not(fin and 'k' not in M[min(q+1,len(M)-1)][1] and False):
                    for s in Bt['K'][c%2]:KK.append((t16(g+s),1. if s==0 else .86));LK.append(((c0+c)*4+s/4,1 if s==0 else .8))
                if 'c' in cap:
                    for s in(4,12):CC.append((t16(g+s)+.003,1.*r.uniform(.97,1.02),0));LC.append(((c0+c)*4+s/4,.95))
                    if c%4==3:CC.append((t16(g+15),.3,1))
                if 'h' in cap:
                    for s in range(0,16,2):
                        if resp and s==14 and 'k' in cap:HH.append((t16(g+s),.6,'ab'))
                        else:HH.append((t16(g+s)+hu(.0015),(.7 if s%4==0 else .5)*r.uniform(.92,1.06),'ch'))
                        LH.append(((c0+c)*4+s/4,.5))
                if 'x' in cap:
                    for s in range(2,16,4):PE.append((t16(g+s),.5*r.uniform(.9,1.08),'sa'))
                    for s in(4,12):PE.append((t16(g+s)+.005,.5,'pa'))
        c0+=l
    revisa(i,dict(piano=[x for x in pia if x[1]>.1],bajo=baj,gancho=col,niebla=nie),b16,1.)
    con=sum(m[0] for m in M if 'p' in m[1])
    if os.environ.get('MIRA'):print(i,p['n'],'%d s'%(com*16*b16),'golpes de piano',len(pia),'compases con piano %d de %d'%(con,com),'gancho',len(col));return
    T={};pi_=Pianista(p['piano']) if teclas else Musico(p['piano']);X=pi_.toca(pia,n,.045 if house else .10,1.);GK=[t*SR for t,_ in KK];tm=60/bpm*1000
    # ---- el piano: claro y con pegada; la profundidad la ponen una placa y un eco a corchea con puntillo, los dos sin graves y agachados con el bombo
    X=corta(X,130 if house else 75);X=campana(X,320,-2.5,.8)
    if teclas:X=campana(X,2400,1.8,.7);X=estante(X,7500,-1.5)
    X=doma(X,11.5);ab=np.clip(uniform_filter1d(cv,int(.08*SR)),0,1);X=filtro(X,ab);pl=moja(corta(X,380,6500),sala(2.4 if house else 1.6,44,.024,380,6500))*(.20 if house else .15)
    e3=int((3 if house else 6)*b16*SR);m_=corta(X.mean(1),500,3200,1);ec=np.zeros((n,2));g0=.30 if p.get('eco') else .13
    for q in range(1,6):
        if e3*q<n:ec[e3*q:,q%2]+=m_[:n-e3*q]*g0*.58**(q-1)
    ec=ec+moja(ec,sala(1.6,45,.01,400,4000))*.25;ag=aparta(n,GK,9 if house else 3,tm*.7);T['p']=centro(X,300)*aparta(n,GK,4. if house else 1.5,tm*.4)+(pl+ec)*ag
    # ---- el bajo
    if p['bajo'] in CASA:
        Y=Pianista(p['bajo']).toca(baj,n,.03,0.);Y=corta(Y,34,2800 if p['bajo']=='organo' else 1600);t=np.arange(n)/SR;sb=np.zeros(n)
        for t0,d,m,v in baj:   # un seno debajo, para que el grave sea redondo
            L=int((d+.05)*SR);a=int(t0*SR);u=np.arange(L)/SR;f=hz(m if m<41 else m-12);w=np.sin(2*np.pi*f*u)*np.minimum(1,u/.004)*np.minimum(1,(L/SR-u)/.05)*v;w=w[:n-a];sb[a:a+len(w)]+=w
        q=lambda z:np.sqrt((z**2).mean()+1e-12);Y=corta(Y,90)/q(Y)*.8+(np.repeat(corta(sb,None,160)[:,None],2,1)/q(sb))
    else:Y=corta(Musico(p['bajo']).toca(baj,n,.05,0.),32,2600);Y=campana(Y,95,1.5,.8)
    Y=campana(Y,300,-2.5,.9);T['b']=doma(Y,8)*aparta(n,GK,11. if house else 3.,tm*.45 if house else 150)
    # ---- el gancho: la misma niebla, tocada como melodía, con el piano muy flojo doblándola
    if col:
        G=corta(niebla([(a,b,m-12 if m>=72 else m,v) for a,b,m,v in col],n,.02,.35,1.4),200,3200)
        if teclas:G=G*1.+corta(pi_.toca([(a,b,m,.4) for a,b,m,v in col],n,.2,1.),250,4500)*.5
        T['o']=(G+moja(G,sala(2.2,46,.02,350,5000))*.4)*aparta(n,GK,6 if house else 2,tm*.6)
    if nie:
        Z=corta(niebla(nie,n),220,2400,1);sub=np.zeros(n)
        for a,b in VI:   # lo que sube antes de caer: aire oscuro
            a,b=int(t16(a*16)*SR),int(t16(b*16)*SR);sub[a:b]=np.linspace(0,1,b-a)**2.2
        T['s']=Z*aparta(n,GK,10 if house else 3,tm*.75);q=np.sqrt((T['s']**2).mean());T['s']=T['s']+corta(np.random.default_rng(7).standard_normal((n,2)),500,3500)*sub[:,None]*q*.9
    # ---- batería de cajas de ritmos grabadas
    K=np.zeros((n,2));C_=np.zeros((n,2));H=np.zeros((n,2));cu=sala(.45,21,.008,300,9000)
    if house:
        kg=bombo(p['ref'],.55,.075,.11,.9);pa=corta(golpe('909','Palmas'),380);pb=corta(golpe('jak','Palmas 1'),500);ab_=corta(golpe('909','Abierto'),4200);ch=corta(golpe('909','Charles 2'),6500);ri=corta(golpe('909','Plato 2'),5500);ri=ri*np.exp(-np.arange(len(ri))/SR/.15)[:,None];ab_=ab_*np.exp(-np.arange(len(ab_))/SR/.11)[:,None]
        for t,v in KK:pon(K,kg,t*SR,v)
        for t,v,_ in CC:pon(C_,pa,t*SR,v*.8);pon(C_,pb,t*SR,v*.35,.15)
        for t,v,z in HH:pon(H,dict(ab=ab_,ch=ch,ri=ri)[z],t*SR,v*(.6 if z=='ab' else .5),dict(ab=.08,ch=-.3,ri=.2)[z])
        C_+=moja(C_,sala(.7,31,.006,500,10000))*.14
        for t in sorted({par[j][0] for j in range(1,len(par)) if 'c' in M[j][1] and('c' not in M[j-1][1] or '8' in M[j][1])}):pon(H,corta(golpe('909','Plato 1'),2500),t16(t*16)*SR,.34,.1)
    else:
        kg=corta(golpe(Bt['kit'],Bt['KN']),34);sn=corta(golpe(Bt['kit'],Bt['C']),130);sr_=bate('snare_center_vl31');ho=bate('snare_center_vl13');hc=[corta(bate(f'hh_closed_vl{v}_rr{q}',(('oh',.8),('mid',.35))),900) for v in(2,3) for q in(1,2)];ha=corta(bate('hh_half_vl3_rr1',(('oh',.8),('mid',.35))),900);ha=ha*np.exp(-np.arange(len(ha))/SR/.12)[:,None]
        for t,v in KK:pon(K,kg,t*SR,v)
        for t,v,g in CC:
            if g:pon(C_,ho,t*SR,v*.5)
            else:pon(C_,sn,t*SR,v*.85);pon(C_,corta(sr_,200),t*SR,v*.2)
        for j,(t,v,z) in enumerate(HH):pon(H,ha if z=='ab' else hc[(2 if v>.6 else 0)+j//2%2],t*SR,v*(.5 if z=='ab' else .62),.22)
        C_+=moja(C_,cu)*.13;H+=moja(H,cu)*.06
    if PE:
        U=np.zeros((n,2));mk=dict(sa=(corta(golpe(*(('jak','Sacudir') if house else ('h90','Sacudir'))),2500,11000),-.35,.5),m1=(corta(golpe('jak','Mano 1'),180),.35,.8),m2=(corta(golpe('jak','Mano 2'),180),.45,.8),pa=(corta(golpe('jak','Palmas 1'),500),.2,.8))
        for t,v,z in PE:w,pn,g=mk[z];pon(U,w,t*SR,v*g,pn)
        T['x']=doma(U+moja(U,cu)*.12,13)
    T.update(k=doma(K if house else campana(K,62,3,.8),10),c=doma(C_,13.5),h=doma(H,14))
    # ---- volúmenes, medidos donde suena cada uno: el bombo manda, el piano es lo segundo
    OBJ=dict(k=-11.5,c=-21.5,h=-26,x=-27,b=-15.5,p=-16.5,o=-23,s=-25) if house else dict(k=-15,c=-19,h=-31,x=-33,b=-15.5,p=-17.5,o=-25,s=-27)
    if p['est']=='lofi':OBJ.update(k=-16.5,c=-21,h=-33,p=-16.5)
    for k in T:
        x=T[k];z=x[:len(x)//22050*22050].reshape(-1,22050,2);q=(z**2).mean((1,2));q=q[q>q.max()*.03];T[k]=centro(x*dB(OBJ[k]-10*np.log10(q.mean()+1e-12)),120)
    return deja(i,bpm,p['key'],1,com,par,T,p['L'],LK,LC,LH)
if __name__=='__main__':
    for i in sys.argv[1:] or P:hace(i)
