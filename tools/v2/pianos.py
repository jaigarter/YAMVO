"""pianos.py id… : canciones llevadas por un piano.
   Siete las escribieron Beethoven, Chopin y Satie (partituras.json: las notas exactas de obras en dominio público). Dos están escritas aquí, con acordes de jazz.
   interpreta() es el pianista: la melodía canta por encima, el acompañamiento va flojo, la frase crece y se recoge cada cuatro compases, y el pedal cambia cuando cambia la armonía.
   El contrabajo toca la mano izquierda del autor, así que nadie se inventa una nota."""
import sys
from teclas import *
from musicos import _midi
NOTA=lambda t:_midi(t)
PAR=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/partituras.json'))
def frase(*C):
    """Un compás por texto: '0 6 G5, 6 2 Eb5' (casilla, dura, nota). '~' delante de la nota: se entra resbalando desde la tecla de al lado."""
    o=[]
    for c,t in enumerate(C):
        for x in t.split(','):
            if x.strip():
                a,b,n=x.split();m=NOTA(n.strip('~'));o.append((c,float(a),float(b),m,'m'))
                if n[0]=='~':o.append((c,float(a)-.38,.36,m-1,'r'))
    return o
# ---- quién lleva la melodía en cada partitura: (compás, tiempo, dura, nota, pista, notas que empiezan con ella en su pista) → m melodía, i acompañamiento, g grave, r adorno
def _luna(s,d,m,t,J):return 'g' if t==2 and m<51 else 'm' if m>=64 and (s%1<.01 or abs(s%1-.75)<.01) else 'i'
def _gno1(s,d,m,t,J):return 'g' if t==2 and m<49 and s==0 else 'r' if d<.2 else 'm' if t==1 and m>=66 else 'i'
def _gno3(s,d,m,t,J):return 'g' if t==2 and m<51 and s==0 else 'r' if d<.2 else 'm' if t==1 and m>=66 and not(m==69 and {60,64}<=J and max(J)==69) else 'i'
def _cuatro(s,d,m,t,J):return 'r' if d<.2 else 'm' if t==1 else 'i'
def _veinte(s,d,m,t,J):return 'g' if t==2 else 'm' if m==max(J) else 'i'
def _gota(s,d,m,t,J):return('g' if m==min(J) and m<50 else 'm') if t==2 else 'i' if m in(56,68) and not(68 in J and {63,64}&J and 71 in J) or m in(59,71) else 'm'
def _noct(s,d,m,t,J):return('g' if s in(0,2) and m<48 else 'i') if t==2 else 'r' if d<.12 else 'm' if m==max(J) else 'i'
ROL=dict(luna=_luna,gno1=_gno1,gno3=_gno3,cuatro=_cuatro,veinte=_veinte,gota=_gota,nocturno=_noct)
def partitura(k,cc,q=4):
    """Los compases cc de una obra como notas con papel: (compás, casilla, dura, nota, papel). q casillas por negra."""
    N=PAR[k]['n'];o=[]
    for j,c in enumerate(cc):
        A=[n for n in N if n[0]==c]
        for _,s,d,m,t in A:
            J={x[3] for x in A if x[4]==t and abs(x[1]-s)<.02};S=j*4*q+s*q;o.append((int(S//16),S%16,d*q,m,ROL[k](s,d,m,t,J)))
    return o
def escrita(ac,mano,mel,arp=0):
    """Lo mismo para las que están escritas aquí: acordes con su mano y una melodía."""
    o=list(mel);ant=None
    for c,ch in enumerate(ac.split()):
        me=sorted({x[3] for x in mel if x[4]=='m' and x[0]*16+x[1]<c*16+16 and x[0]*16+x[1]+x[2]>c*16});V=ant=postura(ch,ant,me,50,69);R=acorde(ch)[0]+36;R=R if R>=38 else R+12
        if arp:
            W=V+[V[-2]] if len(V)==3 else V[:4]
            for j,m in enumerate([W[0],W[2],W[1],W[3]]*2):o.append((c,2.*j,2.,m,'i'))
        else:
            for s,d in mano[c%len(mano)]:o+=[(c,s,d,m,'i') for m in V]
        o.append((c,0.,8. if not arp else 15.,R,'g'))
        if not arp and c%2:o.append((c,10.,5.,R+7 if R+7<54 else R,'g'))
    return o
def pedales(E,L):
    """Cuándo se pisa otra vez el pedal: al cambiar el grave o el acorde de debajo."""
    P=[0.];ult=None
    for t in np.arange(0,L*16,4.):
        g=[x for x in E if x[4]=='g' and t-.01<=x[0]*16+x[1]<t+3.99];a={x[3]%12 for x in E if x[4]=='i' and t-.01<=x[0]*16+x[1]<t+1.9 and x[2]>=1.9};k=(min(x[3] for x in g)%12 if g else ult and ult[0],frozenset(a) or (ult and ult[1]))
        if t%16==0 or(ult and (k[0]!=ult[0] or(k[1]!=ult[1] and len(k[1] or ())>=3 and not k[1]<=(ult[1] or k[1])))):
            if t:P.append(t)
        ult=k
    return P+[L*16.]
def interpreta(E,L,r,fz=1.,cantar=1.,ruta=.010,pedal=1):
    """Notas escritas → notas tocadas: (casilla, dura, nota, fuerza, papel, segundos de más)."""
    P=pedales(E,L);E=sorted((x[0]*16+x[1],x[2],x[3],x[4]) for x in E);T=[]
    mm=[x[2] for x in E if x[3]=='m'] or [72];lo,hi=min(mm),max(mm)
    for i,(s,d,m,p) in enumerate(E):
        f=s+d
        if pedal and p!='r':
            z=next((q for q in P if q>s+.01),L*16.)
            if z>f:
                f=z
                for s2,d2,m2,p2 in E[i+1:]:     # el pedal no emborrona: una nota se suelta cuando entra su vecina
                    if s2>=f:break
                    if s2>=s+d-.05 and abs(m2-m) in(1,2,13):f=max(s+d,s2);break
        for s2,d2,m2,p2 in E[i+1:]:             # la misma tecla otra vez: hay que soltarla antes
            if s2>=f:break
            if m2==m and s2>s+.05:f=s2-.12;break
        arco=np.sin(np.pi*((s/16)%4)/4);alt=(m-lo)/max(1,hi-lo)
        v=dict(m=.50+.09*arco+.07*alt+.03*min(1,d/8),r=.36,i=.30+.05*arco+(.025 if s%4<.1 else 0),g=.40+.05*arco)[p]
        if p=='m':v*=cantar
        J=[x for x in E if abs(x[0]-s)<.02 and x[3]!='m'];k=sorted(x[2] for x in J).index(m) if p!='m' else 0
        T.append((s,f-s,m,v*fz*r.uniform(.965,1.035),p,(ruta*.7*k if p!='m' else ruta*.6)+float(np.clip(r.normal(0,.0025),-.005,.005))))
    return T
R=range
P={}
# ---------------------------------------------------------------- hip hop
P['ma1']=dict(n='Escolta',est='hiphop',bpm=84,key=0,sw=.56,piano='steinway',bat='hh1',eco='r77',L=-13.4,de='veinte',A=partitura('veinte',R(4)),B=partitura('veinte',R(4,8)),la=4,lb=4,mapa='h4',fz=1.12)
P['ma2']=dict(n='Humo en la escalera',est='hiphop',bpm=88,key=9,sw=.55,piano='yamaha',bat='hh2',eco='r77',L=-13.4,de='gno3',A=partitura('gno3',[0,1,2,3,4,5,6,8]),B=partitura('gno3',[15,16,17,18,19,20,21,2]),la=8,lb=8,mapa='h8',fz=1.05)
P['ma3']=dict(n='Goteras',est='hiphop',bpm=82,key=1,sw=.54,piano='steinway',bat='hh2',eco='r77',L=-13.4,de='gota',A=partitura('gota',R(8)),B=partitura('gota',R(8,16)),la=8,lb=8,mapa='h8',fz=1.1)
P['jz1']=dict(n='Medio cigarro',est='hiphop',bpm=88,key=2,sw=.56,piano='yamaha',bat='hh1',eco='r77',L=-13.4,mapa='h8',la=8,lb=8,
 A=escrita('Dm9 G13 Cmaj9 Am9 Dm9 G13 Em7 A7',[[(0,6),(7,3),(10,6)],[(0,6),(7,9)]],frase('2 2 A4, 4 2 C5, 6 7 ~E5, 14 2 F5','0 4 E5, 4 2 D5, 6 8 B4','2 2 G4, 4 2 B4, 6 7 ~D5, 14 2 E5','0 4 C5, 4 2 B4, 6 8 G4','2 2 A4, 4 2 C5, 6 6 ~E5, 12 2 F5, 14 2 A5','0 6 G5, 6 2 E5, 8 7 D5','0 4 D5, 4 4 B4, 8 4 G4, 12 3 B4','0 6 ~C#5, 6 9 A4')),
 B=escrita('Fmaj7 Em7 Dm9 G13 Fmaj7 Em7 Bbmaj9 A7',[[(0,6),(6,10)],[(0,16)]],frase('0 6 A5, 6 2 G5, 8 7 E5','0 6 G5, 6 2 E5, 8 7 D5','0 4 F5, 4 4 E5, 8 7 C5','0 6 B4, 6 9 E5','0 6 A5, 6 2 ~C6, 8 7 A5','0 6 G5, 6 2 B5, 8 7 G5','0 4 F5, 4 4 D5, 8 7 C5','0 14 ~C#5')))
# ---------------------------------------------------------------- lofi
P['ma4']=dict(n='Luna de sodio',est='lofi',bpm=74,key=1,sw=.5,tres=1,piano='steinway',bat='lf1',eco='r77',L=-14,de='luna',A=partitura('luna',R(4)),B=partitura('luna',R(4,8)),la=4,lb=4,mapa='h4',fz=.98,ruta=.014)
P['ma5']=dict(n='Nocturno de periferia',est='lofi',bpm=70,key=4,sw=.5,tres=1,piano='yamaha',bat='lf2',eco='r77',L=-14,de='nocturno',A=partitura('nocturno',R(4)),B=partitura('nocturno',R(8,12)),la=4,lb=4,mapa='h4',fz=1.02,ruta=.014)
P['jz2']=dict(n='El último tranvía',est='lofi',bpm=82,key=11,sw=.55,piano='yamaha',bat='lf2',eco='r77',L=-14,mapa='h8',la=8,lb=4,fz=1.,ruta=.016,
 A=escrita('Bm9 Gmaj7 Em9 F#7 Bm9 Gmaj7 A7sus Dmaj9',0,frase('0 10 F#5, 10 2 E5, 12 3 D5','0 12 ~B4, 12 3 D5','0 8 G5, 8 4 F#5, 12 3 D5','0 8 E5, 8 7 C#5','0 10 F#5, 10 2 A5, 12 3 F#5','0 12 D5, 12 3 B4','0 8 E5, 8 7 D5','0 14 ~F#5'),1),
 B=escrita('Gmaj7 A7sus F#m7 Bm9',0,frase('0 8 D5, 8 7 F#5','0 8 E5, 8 7 B5','0 8 A5, 8 7 E5','0 14 F#5'),1))
# ---------------------------------------------------------------- house
P['ma6']=dict(n='Cuatro paredes',est='house',bpm=122,key=4,sw=.53,piano='yamaha',bat='ho1',bajo='ba3',eco='r77',L=-11.8,de='cuatro',A=partitura('cuatro',R(12)),B=partitura('cuatro',R(12)),la=12,lb=12,mapa='c12',stab=1,fz=1.25)
P['ma7']=dict(n='Fosa azul',est='deep',bpm=119,key=5,sw=.53,piano='steinway',bat='ho1',bajo='ba3',eco='r77',L=-11.8,de='gno1',A=partitura('gno1',R(8),8),B=partitura('gno1',[18,19,20,8,26,27,28,29,30,8],8)[:],la=16,lb=20,mapa='c16',fz=1.1)
# ---------------------------------------------------------------- baterías: patrones de siempre, sin experimentos. K bombo, C caja o palma
BAT=dict(hh1=dict(kit='h90',K=[[0,10],[0,7,10]],C='Caja 1',KN='Bombo 1',hat='real'),hh2=dict(kit='ess',K=[[0,2,10],[0,10,11]],C='Caja 1',KN='Bombo 1',hat='real'),
 lf1=dict(kit='so2',K=[[0,10],[0,8,10]],C='Caja 1',KN='Bombo 1',hat='real'),lf2=dict(kit='h90',K=[[0,10],[0,7,10]],C='Caja 2',KN='Bombo 2',hat='real'),
 ho1=dict(kit='909'),ho2=dict(kit='909'))
estante_g=lambda K:campana(K,62,3,.8)
# (tema, desde, cuántos compases, capas): p acompañamiento, m melodía, b bajo, e Rhodes que dobla la melodía, h platos, d batería, c palmas, 8 melodía también una octava abajo
MAPA=dict(
 h4=[('a',0,4,'pm','El piano solo'),('a',0,4,'pmbh','Entra el contrabajo'),('a',0,8,'pmbhd','Cae la batería'),('b',0,4,'pmbhde','La melodía sube'),('a',0,8,'pmbhd','Vuelve el tema'),('b',0,4,'pm','El piano solo otra vez'),('b',0,4,'pmbhde8','Lo más grande'),('a',0,8,'pmbhde8','El tema, con todos'),('b',0,4,'pmbh','Se va la batería'),('a',0,4,'pm','El piano, y fin')],
 h8=[('a',0,4,'pm','El piano solo'),('a',4,4,'pmbh','Entra el contrabajo'),('a',0,8,'pmbhd','Cae la batería'),('b',0,8,'pmbhde','La melodía sube'),('a',0,8,'pmbhd','Vuelve el tema'),('b',0,4,'pm','El piano solo otra vez'),('b',4,4,'pmbhde8','Lo más grande'),('a',0,8,'pmbhde8','El tema, con todos'),('a',0,8,'pm','El piano, y fin')],
 c12=[('a',0,8,'dh','Bombo y platos'),('a',0,12,'dhp','Se asoma el piano'),('a',0,12,'dhpbc','Entran bajo y palmas'),('a',0,12,'dhpmbc','Llega la melodía'),('a',0,12,'pm','El piano solo, como lo escribió'),('a',0,12,'dhpmbce','Cae todo'),('a',0,12,'dhpmbce8','Lo más alto'),('a',0,8,'dhpb','Se va quitando')],
 c16=[('a',0,8,'dh','Bombo y platos'),('a',0,8,'dhpm','Se asoma el piano'),('a',8,8,'dhpmbc','Entran bajo y palmas'),('b',0,12,'dhpmbce','La melodía sube'),('b',12,8,'pm','El piano solo, como lo escribió'),('a',0,16,'dhpmbce8','Cae todo'),('b',0,8,'dhpmbce8','Lo más alto'),('a',8,8,'dhpmb','Se va quitando'),('a',14,4,'dhb','Salida')])
def fiel(i,p,pia,baj,b16):
    """En una obra escrita por otro no se corrige nada, pero tampoco se añade: dos teclas pegadas solo pueden sonar juntas si el autor las puso juntas."""
    Q=set()
    for E in(p['A'],p['B']):
        E=[(x[0]*16+x[1],x[2],x[3]) for x in E]
        for a,d,m in E:
            for b,e,k in E:
                if muerde(m,k) and a<b+e+.3 and b<a+d+.3:Q.add((min(m,k)%12,max(m,k)%12))
    A=sorted((x[0],x[0]+x[1],x[2]) for x in pia+baj if x[1]>.12);mal=[]
    for j,(a,b,m) in enumerate(A):
        for a2,b2,m2 in A[j+1:]:
            if a2>=b:break
            if min(b,b2)-a2>.8*b16 and muerde(m,m2) and (min(m,m2)%12,max(m,m2)%12) not in Q:mal.append((round(a2/b16/16,2),m,m2))
    if mal:raise ValueError(f'{i}: {len(mal)} choques que no están en la partitura: {mal[:8]}')
def hace(i):
    p=P[i];bpm=p['bpm'];house=p['est'] in('house','deep');b16=60/bpm/4;sw=p['sw'];M=MAPA[p['mapa']];com=sum(m[2] for m in M);n=int(com*16*b16*SR)+int(3*SR);r=np.random.default_rng(sum(map(ord,i))*7)
    t16=lambda s:(s+(2*sw-1 if int(np.floor(s+1e-6))%2 else 0))*b16       # el swing: el mismo para todos
    pia=[];col=[];baj=[];LK=[];LC=[];LH=[];KK=[];CC=[];HH=[];PE=[];c0=0;par=[]
    hu=lambda s=.003:float(np.clip(r.normal(0,s),-.006,.006));fz=p.get('fz',1.)
    for q,(tema,de,l,cap,nom) in enumerate(M):
        par.append([c0,nom]);E0=p[tema.upper()];LT=p['l'+tema];E=[((c-de)%LT+k,s,d,m,z) for k in range(0,l+LT,LT) for c,s,d,m,z in E0 if (c-de)%LT+k<l]
        sale=interpreta(E,l,r,fz*(.93 if 'd' not in cap else 1.),ruta=p.get('ruta',.010));PD=pedales(E,l);solo='b' not in cap
        rit=(lambda s:s) if q<len(M)-1 or house else (lambda s:s+max(0,s-(l*16-16))**2*.035)      # el final se frena un poco, como lo haría cualquiera
        ts=lambda s:(t16(c0*16+rit(s)) if not p.get('tres') or s>l*16-16 else (c0*16+rit(s))*b16)
        if 'p' in cap or 'm' in cap:
            for s,d,m,v,z,x in sale:
                if z in 'mr' and 'm' not in cap or z in 'ig' and 'p' not in cap:continue
                if z=='g' and not solo:
                    if house:continue
                    v*=.8
                if p.get('stab') and z=='i' and not solo:continue
                t=ts(s)+x;f=max(t+.03,ts(s+d));pia.append((t,f-t,m,v))
                if z=='m' and '8' in cap and not any(a-.01<s+d and s<a+b and abs(mm-(m-12)) in(0,1,2,13) for a,b,mm,_,zz,_ in sale if zz!='m'):pia.append((t+.004,f-t,m-12,v*.62))
                if z=='m' and 'e' in cap:col.append((t,(f-t)*.95,m,.42))
            if p.get('stab') and not solo and 'p' in cap:   # house: los acordes del autor, con la figura de siempre
                for c in range(l):
                    for a,b in((0,3),(3,3),(6,2),(8,3),(11,3),(14,2)):
                        V=[x for x in E if x[4]=='i' and x[0]==c and abs(x[1]-a//2*2)<.1] or [x for x in E if x[4]=='i' and x[0]==c and x[1]<=a]
                        u=max(x[1] for x in V);h=hu()
                        for j,x in enumerate(sorted((x for x in V if x[1]==u),key=lambda x:x[3])):pia.append((ts(c*16+a)+h+.004*j,b*b16*.9,x[3],(.52 if a in(0,6) else .42)*fz*r.uniform(.96,1.04)))
        if 'b' in cap:   # el contrabajo lee la mano izquierda
            for a,b in zip(PD,PD[1:]):
                g=[x for x in E if x[4]=='g' and a-.01<=x[0]*16+x[1]<a+3.9] or [x for x in E if x[4] in 'gi' and a-.01<=x[0]*16+x[1]<b]
                if not g:continue
                m=min(x[3] for x in g);m=m-12*((m-28)//12) if m>=28 else m+12
                m=m+12 if m<(31 if house else 28) else m
                if house:H=[(s,min(d,b-s-.2)) for s,d in((a,2.4),(a+3,1.4),(a+6,3.),(a+10,2.),(a+14,1.6)) if s<b-.5] if b-a<=16 else [(a+16*k+s,d) for k in range(int((b-a)//16)) for s,d in((0,2.4),(3,1.4),(6,3.),(10,2.),(14,1.6))]
                else:H=[(a,min(b-a,9.4))]+([(a+10,min(b-a-10,5.4))] if b-a>=14 else [])+([(a+16,9.),(a+26,5.)] if b-a>=30 else [])
                for k,(s,d) in enumerate(H):baj.append((ts(s)+hu(.002),d*b16*.95,m,(.84 if k==0 or s%16==0 else .64)*r.uniform(.96,1.03)))
        for v0 in range(0,l,4):
            B0=(c0+v0)*16;ult=v0+4>=l
            if 'd' in cap and q>=2:
                for c in range(min(4,l-v0)):
                    for s in range(16):
                        if house:
                            if s%2==0 or s%4==3:PE.append((t16(B0+c*16+s),(0,.5,.3,.42)[s%4]*.8*r.uniform(.85,1.1) if s%4 else .26,'sa'))
                            if s in ((3,6,11,14) if c%2==0 else (3,7,10,14,15)) and q>=3:PE.append((t16(B0+c*16+s),(.5 if s in(3,11) else .7)*r.uniform(.9,1.08),'m1' if s in(3,10,11) else 'm2'))
                        elif s%2==0 and not p.get('tres'):PE.append((t16(B0+c*16+s)+hu(.002),(.34 if s%4==0 else .6)*r.uniform(.88,1.08),'sa'))
                    if not house and 'e' in cap:
                        for s in(4,12):PE.append((t16(B0+c*16+s)+.006,.5,'pa'))
            for c in range(min(4,l-v0)):
                g=B0+c*16;fin=ult and c==min(4,l-v0)-1
                if house:
                    if 'd' in cap:
                        for s in(0,4,8,12):
                            if fin and s==12 and q in(1,2,3):continue
                            KK.append((t16(g+s),1.,0));LK.append((g/4+s/4,1))
                    if 'c' in cap:
                        for s in(4,12):CC.append((t16(g+s),.9,0));LC.append((g/4+s/4,.9))
                    if 'h' in cap:
                        for s in range(16):
                            if s%4==2:HH.append((t16(g+s),.8*r.uniform(.95,1.04),'ab'));LH.append((g/4+s/4,.8))
                            elif q>=2 and s%2:HH.append((t16(g+s),(.30 if s%4==3 else .2)*r.uniform(.85,1.1),'ch'));LH.append((g/4+s/4,.3))
                            if 'e' in cap and s%4==0:HH.append((t16(g+s),.34,'ri'))
                elif 'd' in cap or 'h' in cap:
                    B=BAT[p['bat']]
                    if 'd' in cap:
                        for s in ([0,10.667] if c%2==0 else [0,6.667,10.667]) if p.get('tres') else B['K'][c%2]:KK.append((t16(g+s),1. if s==0 else .86,0));LK.append((g/4+s/4,1 if s==0 else .8))
                        for s in(4,12):CC.append((t16(g+s)+.004,1.*r.uniform(.96,1.02),0));LC.append((g/4+s/4,.95))
                        if fin:CC.append((t16(g+(15 if not p.get('tres') else 14.667)),.34,1));LC.append((g/4+3.75,.4))
                    for s in ([0,2,4,6,8,10,12,14] if not p.get('tres') else [0,2.667,4,6.667,8,10.667,12,14.667]):
                        v=(.72 if s%4==0 else .5)*r.uniform(.9,1.06)
                        if fin and s>=14 and 'd' in cap:HH.append((t16(g+s),.6,'ab'))
                        else:HH.append((t16(g+s)+hu(.002),v*(.8 if 'd' not in cap else 1),'ch'))
                        LH.append((g/4+s/4,v))
        c0+=l
    fiel(i,p,pia,baj,b16) if 'de' in p else revisa(i,dict(piano=[x for x in pia if x[1]>.12],bajo=baj),b16)
    if os.environ.get('MIRA'):print(i,p['n'],'%d s'%(com*16*b16),'notas de piano',len(pia),'bajo',len(baj),'escrita aquí, sin choques' if 'de' not in p else PAR[p['de']]['autor']);return pia,baj
    pi_=Pianista(p['piano'])
    if os.environ.get('SOLO'):
        x=pi_.toca([z for z in pia if z[0]<75],int(76*SR),.09,.85);os.makedirs(D+'/solo',exist_ok=True);x=x+moja(x,sala(1.7,22,.022,350,7000))*.1;sf.write(f'{D}/solo/{i}.flac',x/np.abs(x).max()*.8,SR);json.dump([z for z in pia if z[0]<75],open(f'{D}/solo/{i}.txt','w'));return
    # ---- cada músico con su instrumento, y su sitio
    T={};cu=sala(.45,21,.008,300,9000);gr=sala(2.1,22,.026,320,6500);X=pi_.toca(pia,n,.09,.9)
    X=corta(X,50 if not house else 110);X=campana(X,280,-1.8,.8);X=estante(X,3200,dict(yamaha=2,steinway=1.5,vertical=.5,sala=2.5)[p['piano']]);X=doma(X,12.5);T['p']=X+moja(X,cu)*.09+moja(corta(X,350,6000),gr)*(.19 if not house else .14)
    bj=p.get('bajo','contrabajo')
    if baj:Y=Musico(bj).toca(baj,n,.05,.0);Y=corta(Y,32,2600 if not house else 3500);Y=campana(Y,95,2,.8);Y=campana(Y,300,-2.5,.9);T['b']=doma(Y,8)
    if col:e=corta(Musico(p['eco']).toca(col,n,.35,1.1),180,2400);T['o']=e+moja(e,gr)*.4
    if PE:
        U=np.zeros((n,2));sh=corta(golpe(*(('jak','Sacudir') if house else ('h90','Sacudir'))),2500,11000);mk=dict(sa=(sh,-.35,.5),m1=(corta(golpe('jak','Mano 1'),180),.35,.8),m2=(corta(golpe('jak','Mano 2'),180),.45,.8),pa=(corta(golpe('jak','Palmas 1'),500),.2,.8))
        for t,v,z in PE:w,pn,g=mk[z];pon(U,w,t*SR,v*g,pn)
        T['x']=U+moja(U,cu)*.12
    K=np.zeros((n,2));C_=np.zeros((n,2));H=np.zeros((n,2))
    if house:
        kg=golpe('909','Bombo 2');kg=corta(kg,30);pa=corta(golpe('909','Palmas'),380);pb=corta(golpe('jak','Palmas 1'),500);ab=corta(golpe('909','Abierto'),4200);ch=corta(golpe('909','Charles 2'),6500);ri=corta(golpe('909','Plato 2'),5500)
        for t,v,_ in KK:pon(K,kg,t*SR,v)
        for t,v,_ in CC:pon(C_,pa,t*SR,v*.8);pon(C_,pb,t*SR,v*.35,.15)
        for t,v,z in HH:pon(H,dict(ab=ab,ch=ch,ri=ri*np.exp(-np.arange(len(ri))/SR/.15)[:,None])[z],t*SR,v*(.6 if z=='ab' else .5),dict(ab=.08,ch=-.3,ri=.2)[z])
        C_+=moja(C_,sala(.7,31,.006,500,10000))*.14
    else:
        B=BAT[p['bat']];kg=corta(golpe(B['kit'],B['KN']),34);sn=corta(golpe(B['kit'],B['C']),130);sr_=bate('snare_center_vl31');ho=bate('snare_center_vl13')
        hc=[corta(bate(f'hh_closed_vl{v}_rr{q}',(('oh',.8),('mid',.35))),900) for v in(2,3) for q in(1,2)];ha=corta(bate('hh_half_vl3_rr1',(('oh',.8),('mid',.35))),900);ha=ha*np.exp(-np.arange(len(ha))/SR/.12)[:,None]
        for t,v,_ in KK:pon(K,kg,t*SR,v)
        for t,v,g in CC:
            if g:pon(C_,ho,t*SR,v*.5)
            else:pon(C_,sn,t*SR,v*.85);pon(C_,corta(sr_,200),t*SR,v*.22)
        for j,(t,v,z) in enumerate(HH):pon(H,ha if z=='ab' else hc[(2 if v>.6 else 0)+j//2%2],t*SR,v*(.5 if z=='ab' else .62),.22)
        C_+=moja(C_,cu)*.13;H+=moja(H,cu)*.06
    K=doma(estante_g(K),11 if not house else 8.5);C_=doma(C_,13.5);H=doma(H,14);T.update(k=K,c=C_,h=H);GK=[t*SR for t,_,_ in KK];b1=60/bpm*1000
    if house:
        for k,d in(('b',7.),('p',3.),('o',5.)):
            if k in T:T[k]=T[k]*aparta(n,GK,d,b1*.55)
    else:T['b']=T['b']*aparta(n,GK,2.5,150)
    # volúmenes: medidos donde suena cada uno
    OBJ=dict(k=-15.5,c=-19.5,h=-31,b=-16,p=-17.5,o=-29,x=-33) if not house else dict(k=-12,c=-22,h=-27,b=-16,p=-18.5,o=-29,x=-28)
    if p['est']=='lofi':OBJ.update(k=-17,c=-21.5,h=-33,p=-17)
    for k in T:
        x=T[k];z=x[:len(x)//22050*22050].reshape(-1,22050,2);q=(z**2).mean((1,2));q=q[q>q.max()*.03];T[k]=centro(x*dB(OBJ[k]-10*np.log10(q.mean()+1e-12)),120)
    return deja(i,bpm,p['key'],1,com,par,T,p['L'],LK,LC,LH)
if __name__=='__main__':
    for i in sys.argv[1:] or P:hace(i)
