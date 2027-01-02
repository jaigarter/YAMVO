"""casatec.py id… : TECHNO HOUSE. El PA PA PA PA de Inferno y Ce Soir, pero más lento (122-131), con una melodía bonita detrás.
   Lo medido en Yan Cook («Inferno» 140, «Fog Catcher» 130, «Drifted Island» 128), Simone Zino («Ce Soir» 146), Vince Watson, Innellea y Massano (docs/SIETE.md):
   · el bombo se lleva casi todo (de −0,6 a −2 dB del total) y va a negras sin faltar; lo demás se agacha cuando llega
   · la melodía vive en medio, entre La3 y Re5, tapada por un filtro que se abre muy despacio: de ahí la niebla
   · casi nada por encima de 4 kHz: los platos asoman, no mandan. Palmas, ninguna o una que casi no se oye
   · nadie repite ocho compases iguales: o cambia la frase, o el acorde de debajo, o lo que toca la percusión
   Las melodías las tocan instrumentos grabados nota a nota; el bombo y el retumbe son los de techno.py."""
from taller import *
from temas import tk_,redoble,P909
import warnings;warnings.filterwarnings('ignore')
def suena(t,k,ins,N,F=None,v=1.,lo=None,hi=None,sol=.12,ancho=1.,tono='linea'):
    """Un músico toca N y pasa por la mano en el filtro: F [(compás, abierto 0..1)…]."""
    y=toca(musico(ins),N,t.n,sol,ancho)
    if F:y=filtro(y,np.clip(t.curva(F)*.88+.12,0,1))
    y=campana(corta(y,lo,hi),1900,3.5,.6);m=y.mean(1,keepdims=True);y=m+(y-m)*1.45
    o=t.pista(k);o+=y*v/(10**(niv2(y)/20)+1e-9)*.1
    t.tonos(**{f'{tono}_{ins}':N});return N
def bajo_(t,ins,N,hi=260,sub=.9):
    """El bajo grabado, con un seno de la misma nota por debajo para que tenga suelo en cualquier altavoz."""
    y=toca(musico(ins),N,t.n,.03,0.);y=corta(y,30,hi);s=corta(linea(N,t.n,.004,.005,.03,0,2,UNO),30,180);n=lambda z:z/(10**(niv2(z)/20)+1e-9)*.1;t.T['b']=n(y)+n(s)*sub;t.tonos(bajo=N)
def cede(N,*M,cambia=False):
    """El acompañamiento deja pasar a la melodía: la nota que queda a medio tono de otra que suena a la vez se calla (o, con cambia, se va a la de la melodía)."""
    o=[];M=sorted(z for m in M for z in m)
    for a,d,n,v in sorted(N,key=lambda z:(z[0],-z[2])):
        q=[z for z in M if min(a+d,z[0]+z[1])-max(a,z[0])>.02 and (z[2]-n)%12 in(1,11)];r=[z for z in o if min(a+d,z[0]+z[1])-max(a,z[0])>.02 and (z[2]-n)%12 in(1,11)]
        if q and cambia:
            m=q[0][2]
            while m-n>6:m-=12
            while n-m>6:m+=12
            q=[z for z in M if min(a+d,z[0]+z[1])-max(a,z[0])>.02 and (z[2]-m)%12 in(1,11)];n=m
        if not q and not r:o.append((a,d,n,v))
    return o
PA='9...9...9...9...'
AG_=dict(b=(15,.55),p=(6,.55),g=(5,.5),o=(4,.5),s=(8,.75),h=(2.,.3),x=(2.5,.3),r=(11,.8))
def ct1():
    """Si menor, 128. Tres notas que suben y bajan detrás de la niebla (un Pianet de verdad), y el filtro tarda tres minutos en abrirse. A mitad, la misma frase una tercera más arriba."""
    t=Tema('ct1','tecnocasa',128,11,[(8,'Solo el bombo'),(16,'Asoma entre la niebla'),(16,'Entra el grave'),(8,'La respuesta'),(8,'Sin suelo'),(16,'Cae, más arriba'),(8,'Medio cargador'),(16,'Abierta del todo'),(8,'Vuelve la niebla')],ref=46.25,L=-9.2)
    B=bombo(46.25,.85,.115,.15,.85);t.bombo(B,PA*3+'9...9...9...9..6','0-2 3 5',no=[(39,12),(47,12)]);t.bombo(B,PA,'6-8',no=[(79,12),(103,None)]);tk_(t,12,46.25,q=[(48,56)])
    H=['B1 / D4 F#4 A4','B1 / C#4 D4 F#4','G1 / D4 F#4 A4','G1 / B3 D4 F#4','E2 / D4 F#4 G4','E2 / B3 D4 G4','F#1 / C#4 E4 A4','F#1 / C#4 E4 A4']
    A='0.0.6.F#4.9 0.6.4.D4.6 0.10.6.E4.8 1.0.10.B3.7 1.12.4.C#4.5 2.0.6.D4.9 2.6.4.B3.6 2.10.6.F#4.8 3.0.14.A3.7 '
    Bq='4.0.6.G4.9 4.6.4.E4.6 4.10.6.F#4.8 5.0.10.D4.7 5.12.4.B3.5 6.0.6.C#4.9 6.6.4.E4.6 6.10.6.A4.8 7.0.14.F#4.7 '
    A2='8.0.6.F#4.9 8.6.4.D4.6 8.10.6.E4.8 9.0.6.B3.7 9.6.10.F#4.6 10.0.6.B4.9 10.6.4.A4.6 10.10.6.F#4.8 11.0.14.D4.7 '
    B2='12.0.6.B4.9 12.6.4.G4.6 12.10.6.F#4.8 13.0.10.E4.7 13.12.4.D4.5 14.0.10.E4.8 14.10.6.C#4.7 15.0.14.C#4.6 '
    alta='0.0.6.A4.9 0.6.4.F#4.6 0.10.6.B4.8 1.0.10.D5.7 1.12.4.C#5.5 2.0.6.B4.9 2.6.4.F#4.6 2.10.6.A4.8 3.0.14.D4.7 4.0.6.B4.9 4.6.4.G4.6 4.10.6.D5.8 5.0.14.B4.7 6.0.6.A4.9 6.6.4.E4.6 6.10.6.C#5.8 7.0.14.A4.7 8.0.6.F#4.9 8.6.4.B4.6 8.10.6.D5.8 9.0.14.F#5.7 10.0.10.D5.8 10.10.6.B4.6 11.0.14.A4.7 12.0.6.G4.9 12.6.10.B4.7 13.0.14.D5.7 14.0.10.C#5.8 14.10.6.A4.6 15.0.12.F#4.7 '
    F=[(0,.0),(8,.05),(24,.22),(40,.38),(47,.5),(48,.12),(55.5,.6),(56,.45),(71,.62),(72,.3),(80,.75),(95,.95),(96,.5),(104,.0)]
    N=t.notas(A+Bq+A2+B2,'1 2',16,.72)+t.notas(A+Bq,'3',8,.75)+t.notas(alta,'5',16,.74)+t.notas(A+B2.replace('12.','4.').replace('13.','5.').replace('14.','6.').replace('15.','7.'),'6 8',8,.66)+t.notas(alta,'7',16,.8)
    suena(t,'o','pnt',N,F,lo=170,hi=5200,sol=.35);suena(t,'o','pnt',[(a,d,m+12,v*.55) for a,d,m,v in N if t.Z[7][0]*16*t.b<=a<t.Z[8][0]*16*t.b],F,.28,lo=300,hi=4200,sol=.3)
    # la respuesta: un System-100 de verdad, muy lejos, que solo habla cuando el Pianet calla
    R='1.10.6.F#4 2.0.4.E4 3.2.12.D4 5.10.6.B3 6.0.4.C#4 7.2.12.E4';RR=cede(t.notas(R,'3',8,.7)+t.notas(R,'7',8,.75),N);suena(t,'p','s1a',RR,[(0,.3),(40,.25),(48,.5),(80,.45),(96,.6)],lo=200,hi=3400,sol=.3)
    pa=t.acordes(H,'1-3 6 7',None,.62,0)+t.acordes(H,'4',None,.75,0);suena(t,'s','pdl',cede(pa,N,RR),[(0,0),(8,.02),(24,.12),(40,.2),(48,.25),(55,.55),(56,.18),(80,.3),(96,.3),(104,.05)],lo=240,hi=3000,sol=.6,ancho=1.2,tono='acorde')
    L='0.2.2.B1 0.6.2.B1 0.10.2.B1 0.14.2.B1.7 1.2.2.B1 1.6.2.B1 1.10.1.B1 1.11.1.B1.6 1.14.2.A1.8 2.2.2.G1 2.6.2.G1 2.10.2.G1 2.14.2.G1.7 3.2.2.G1 3.6.2.G1 3.10.1.G1 3.11.1.G1.6 3.14.2.D2.8 4.2.2.E2 4.6.2.E2 4.10.2.E2 4.14.2.E2.7 5.2.2.E2 5.6.2.E2 5.10.1.E2 5.11.1.E2.6 5.14.2.B1.8 6.2.2.F#1 6.6.2.F#1 6.10.2.F#1 6.14.2.F#1.7 7.2.2.F#1 7.6.2.F#1 7.10.1.F#1 7.11.1.F#1.6 7.14.2.A1.8'
    bajo_(t,'mo3',t.notas(L,'2 3 5 7',8,.8))
    t.pega('h',P909('Charles 2',lo=6000,ms=42),'..8...8...8...8.','1-3 5-7',.8,.1,lista=t.LH);t.pega('h',seco('jak','Charles 1',6500,None,26),'4.2.5.2.4.2.5.23','2 3 5 7',.45,-.35,lista=t.LH);t.pega('h',seco('909','Plato 2',5200,11000,120),'5...4...5...4...','7',.35,.25)
    ar=seco('808','Aro',500,6500,45);t.pega('x',ar,'...7......7..... ...7......7..5.. ...7......7..... ...7..5...7..5.7','2 3 5 7',.5,-.3);t.pega('x',seco('jak','Mano 1',180,4200,150),'.......6........ .......6......5. ..........6..... .......6..5...6.','1 2 5 7',.55,.3);t.pega('x',seco('909','Tom 1',90,1800,140,-3),'................ ................ ................ ..........7..7..','2 5 7',.6,.1)
    redoble(t,P909('Caja 1',lo=220,hi=7000,ms=90),53,3,v=.45);t.env['sube']=[(20,24),(52,56)]
    return t.cierra(dict(b=-11,o=-9.5,p=-13.5,s=-15,h=-19,x=-16.5,c=-17),AG_,dict(o=(.34,2.6),p=(.5,3.2),s=(.35,3.),x=(.3,1.6)),ec=dict(o=(.20,3,.55),p=(.22,6,.5),x=(.10,3,.45)))
def ct2():
    """Do menor, 126. Detroit: un Rhodes que da acordes de novena siempre a contrapié y nunca encima del bombo. La melodía llega tarde, con un sinte de los setenta, y cambia de acorde de llegada cada vez."""
    t=Tema('ct2','tecnocasa',126,0,[(8,'Los acordes solos'),(8,'El bombo'),(16,'El bajo anda'),(16,'Habla el sinte'),(4,'Un hueco'),(16,'Otra calle'),(12,'Se vacía'),(16,'Con todo'),(8,'Se queda el Rhodes')],ref=49.,L=-9.4)
    B=bombo(49.,.8,.12,.15,.9);t.bombo(B,PA*7+'9...9...9...9.7.','1-3 5',no=[(31,12),(47,12)]);t.bombo(B,PA,'6 7',no=[(79,None)]);t.bombo(B,PA,range(96,100));tk_(t,12,49.)
    H=['C2 / Eb4 G4 Bb4 D5','C2 / Eb4 G4 Bb4 D5','Ab1 / Eb4 G4 C5','Ab1 / C4 Eb4 G4','F1 / C4 Eb4 G4','F1 / Eb4 Ab4 C5','G1 / D4 F4 Bb4','Bb1 / D4 F4 Ab4'];J=['Ab1 / C4 Eb4 G4','Ab1 / C4 Eb4 Bb4','Eb2 / D4 G4 Bb4','Eb2 / D4 F4 Bb4','F1 / C4 Eb4 G4','F1 / C4 Eb4 Ab4','C2 / Eb4 G4 Bb4','C2 / D4 Eb4 G4'];J[-1]='C2 / Eb4 G4 D5'
    st='3.2 6.3 11.2 14.1,6';sb='2.2 5.3 10.2 13.3';f=lambda s:s.replace(',','.')
    def golpe_(q,P,fig,v=.75):
        o=[]
        for a,b in t.z(q):
            for c in range(a,b):
                for z in fig[(c-a)%len(fig)].split():
                    x,d=z.split(':');o+=[(t.t(c,float(x)),float(d)*t.b,m,v*(1 if float(x)%8<6 else .85)) for m in voz_(P[(c-a)%len(P)])[1]]
        return o
    F1=['3:2 6:3 11:2','3:2 6:3 11:2 14:1.6'];F2=['2:2 5:3 10:2 13:2.6','2:2 5:3 11:4'];F3=['3:5 11:4','3:2 6:3 11:2 14:1.6']
    N=golpe_('0 1',H,F1,.62)+golpe_('2 3',H,F1,.74)+golpe_('5',J,F2,.72)+golpe_('6',H,F3,.6)+golpe_('7',H,F1,.8)+golpe_('8',H,F3,.55)
    M='0.0.12.G4 0.12.4.F4.7 1.0.14.Eb4 2.0.6.Eb4 2.6.10.G4 3.0.14.C4.8 4.0.6.Eb4 4.6.10.C5 5.0.8.Ab4 5.8.8.G4.7 6.0.14.F4 7.0.8.F4.8 7.8.6.D4 8.0.12.Bb4 8.12.4.G4.7 9.0.14.D5 10.0.6.C5 10.6.10.G4 11.0.14.Eb4.8 12.0.6.G4 12.6.10.Eb5 13.0.8.C5 13.8.8.Ab4.7 14.0.14.Bb4 15.0.14.F4.8'
    M2='0.0.14.Eb5.8 1.0.6.C5 1.6.10.Bb4 2.0.14.G4 3.0.6.F4 3.6.10.D4.8 4.0.14.G4 5.0.6.Ab4 5.6.10.C5 6.0.14.Bb4 7.0.14.G4.8 8.0.6.C5 8.6.10.Eb5 9.0.14.C5.8 10.0.6.Bb4 10.6.10.D5 11.0.14.Bb4.8 12.0.14.C5 13.0.14.Ab4.8 14.0.10.G4 14.10.6.Bb4 15.0.14.G4.8'
    ME=t.notas(M,'3 7',16,.72)+t.notas(M2,'5',16,.7);N=cede(N,ME);suena(t,'o','s1a',ME,[(0,.2),(32,.22),(47,.5),(52,.3),(67,.62),(80,.45),(95,.8)],lo=200,hi=4200,sol=.25)
    suena(t,'p','ep1',N,[(0,.05),(8,.25),(16,.4),(32,.5),(47,.7),(48,.2),(52,.55),(67,.7),(68,.15),(79,.75),(80,.6),(95,.85),(96,.5),(104,.05)],lo=190,hi=6000,sol=.14,ancho=1.15,tono='acorde')
    w='0.0.1,6.{0} 0.3.1.{0}.6 0.4.2.{0}.5 0.7.1,5.{0} 0.10.2.{1}.8 0.13.1,4.{0}.7 0.15.,8.{2}.6 ';L=''.join(w.format(a,b,c).replace('0.',f'{i}.',0) if 0 else ' '.join(f'{i}'+q[1:] for q in w.format(a,b,c).split())+' ' for i,(a,b,c) in enumerate([('C2','G1','Bb1'),('C2','G1','Bb1'),('Ab1','Eb2','Ab1'),('Ab1','Eb2','G1'),('F1','C2','F1'),('F1','C2','F#1'),('G1','D2','G1'),('Bb1','F1','B1')]))
    K=''.join(' '.join(f'{i}'+q[1:] for q in w.format(a,b,c).split())+' ' for i,(a,b,c) in enumerate([('Ab1','Eb2','Ab1'),('Ab1','Eb2','D2'),('Eb2','Bb1','Eb2'),('Eb2','Bb1','E1'),('F1','C2','F1'),('F1','C2','B1'),('C2','G1','C2'),('C2','G1','G1')]))
    bajo_(t,'ngr',t.notas(L,'2 3 7',8,.8)+t.notas(K,'5',8,.8),hi=900,sub=.7)
    suena(t,'s','elk',cede(t.acordes(H,'3 7',None,.6,0)+t.acordes(J,'5',None,.6,0),ME,N),[(0,.1),(32,.05),(48,.2),(68,.1),(80,.15),(96,.3)],lo=260,hi=2600,sol=.5,ancho=1.2,tono='colchon')
    t.pega('h',P909('Abierto',lo=4500,ms=110),'..7...7...7...7.','2 3 5 7',.75,-.1,lista=t.LH);t.pega('h',seco('dhb','Charles 1',6000,None,30),'5.27.25.5.27.256','1-3 5 7',.5,.3,lista=t.LH);t.pega('h',seco('dhb','Charles 2',6000,None,45),'....6.......6...','6',.5,.2)
    t.pega('x',seco('808','Mano 1',150,4000,170),'...7..5....7.... ...7..5...6..7..','2 3 5 7',.6,.35);t.pega('x',seco('808','Mano 2',120,3600,170),'.......6......5. .......6.......6','2 3 5 7',.6,-.3);t.pega('x',seco('jak','Sacudir',3500,11000,60),'3.5.3.5.3.5.3.5.','3 7',.35,-.15);t.pega('c',seco('909','Aro',400,6500,55),'....6.......6...','3 5 7',.55,.05,lista=t.LC)
    redoble(t,seco('808','Mano 1',150,4000,120),77,3,v=.4);t.env['sube']=[(28,32),(76,80)]
    return t.cierra(dict(b=-10,p=-10.5,o=-11.5,s=-16.5,h=-19,x=-16,c=-17.5),AG_,dict(p=(.16,1.6),o=(.4,2.8),s=(.3,2.6),x=(.22,1.2)),ec=dict(p=(.16,3,.5),o=(.18,6,.5)))
def ct3():
    """Re menor, 131. La prima lenta de «Ce Soir»: el bombo lleva un segundo golpe flojo pegado al siguiente, y el bajo rueda entre los dos. Un CP80 contesta con dos notas secas. La melodía es una trompeta con sordina, lejos, que toca dieciséis compases sin repetir una frase."""
    t=Tema('ct3','tecnocasa',131,2,[(8,'El golpe'),(8,'El bajo rueda'),(16,'Dos notas'),(16,'La trompeta'),(7,'Sin suelo'),(1,'Aire'),(16,'Cae'),(12,'Solo la máquina'),(20,'Vuelve más lejos'),(8,'El golpe')],ref=55.,L=-9.2)
    B=bombo(49.,.95,.10,.14,1.);P2='9..29...9..29... 9..29...9..29.3.';t.bombo(B,P2,'0-3 6-9',no=[(15,14),(31,14),(47,12),(47,14),(83,12),(83,14),(111,None)]);tk_(t,11.5,49.,q=[(55,56)])
    H=['D2 / F4 A4 C5','D2 / E4 F4 A4','Bb1 / D4 F4 A4','Bb1 / D4 F4 C5','G1 / D4 F4 Bb4','G1 / Bb3 D4 A4','A1 / E4 G4 C5','A1 / E4 G4 B4'];H[1]='D2 / E4 A4 C5';H[5]='G1 / D4 F4 A4'
    w=lambda R:' '.join(f'{c}.{x}.{str(d).replace(".",",")}.{NN(n,o)}.{v}' for c,n in enumerate(R) for x,d,o,v in((2,1.5,0,9),(3,.9,0,5),(6,1.5,0,8),(7,.9,12,4),(10,1.5,0,9),(11,.9,0,5),(14,1.5,7 if c%2 else 0,8)))
    def NN(n,o):m=NT(n)+o;return 'C C# D D# E F F# G G# A A# B'.split()[m%12]+str(m//12-1)
    bj=t.notas(w(('D1','D1','Bb1','Bb1','G1','G1','A1','A1')),'2 3 6 8',8,.8)+t.notas(w(('D1','D1','D1','F1')),'1 7',4,.8);bajo_(t,'mo3',bj,hi=420,sub=.8)
    M='0.0.14.A4.8 1.4.4.G4.7 1.8.8.F4 2.4.12.D5.9 3.4.4.C5.7 3.8.8.A4 4.2.14.Bb4.9 5.4.4.A4.7 5.8.8.F4.8 6.2.14.G4.8 7.4.12.E4.7 8.2.6.F4.8 8.8.8.A4.9 9.4.4.C5.7 9.8.8.E5.9 10.2.14.D5.9 11.4.4.Bb4.7 11.8.8.F4.8 12.2.14.A4.8 13.4.4.Bb4.7 13.8.8.D5.9 14.2.14.C5.9 15.4.10.A4.7'
    M2='0.2.14.D5.9 1.8.8.C5.7 2.2.14.A4.8 3.8.8.F4.7 4.2.6.D5.8 4.8.8.F5.9 5.8.8.D5.7 6.2.14.E5.9 7.4.10.C5.7'
    ME=t.notas(M,'3',16,.75)+t.notas(M2,'4',8,.7)[:9]+t.notas(M,'6',16,.8)+t.notas(M2+' '+' '.join(f'{int(z.split(".")[0])+8}.'+z.split('.',1)[1] for z in M.split()[:11]),'8',20,.75);ME=[z for z in ME if not 55*16*t.b<=z[0]<56*16*t.b and z[0]<104*16*t.b]
    suena(t,'o','trm',ME,[(0,.2),(32,.2),(47,.45),(55,.65),(56,.4),(72,.6),(84,.25),(104,.5)],lo=230,hi=4600,sol=.3)
    f=['2:1.3 5:1.3 10:1.3','2:1.3 8:1 13:1.3','2:1.3 5:1.3 10:1.3 15:1','3:1.3 10:2'];N=[]
    for a,b in t.z('2 3 6 7 8'):
        for c in range(a,b):
            V=voz_(H[(c-a)%8])[1]
            for k,z in enumerate(f[(c-a)%4].split()):x,d=map(float,z.split(':'));N+=[(t.t(c,x),d*t.b,m,.78*(1 if k%2==0 else .8)) for m in (V[:2] if k%2==0 else V[1:])]
    for c in range(48,55):N+=[(t.t(c,0),15*t.b,m,.55) for m in voz_(H[(c-48)%8])[1]]
    N=cede(N,ME);suena(t,'p','cp8',N,[(0,.1),(16,.12),(31,.45),(32,.3),(47,.5),(54.9,.7),(56,.45),(72,.3),(83,.8),(84,.5),(104,.5)],lo=210,hi=6500,sol=.1,ancho=1.15,tono='acorde')
    suena(t,'s','elk',cede(t.acordes(H,'3 6 8',None,.6,0)+t.acordes(H[:7],'4',None,.7,0),ME,N),[(0,.1),(32,.05),(48,.25),(54.8,.55),(56,.15),(72,.2),(84,.15),(104,.3)],lo=250,hi=2800,sol=.6,ancho=1.2,tono='colchon')
    t.pega('h',P909('Abierto',lo=4300,ms=95),'..7...7...7...7.','1-3 6-8',.75,.1,lista=t.LH);t.pega('h',P909('Charles 2',lo=6200,ms=30),'4.243.424.243.43','2 3 6-8',.45,-.3,lista=t.LH);t.pega('h',seco('909','Plato 2',5000,10500,130),'..5...5...5...5.','6 8',.3,.25)
    t.pega('x',seco('909','Tom 2',80,1900,150,-2),'.......6..5..... ................ .......6..5..6.. ..............5.','1-3 6-8',.65,.25);t.pega('x',seco('808','Aro',500,7000,40),'....6..5....6... ....6..5....6..4','2 3 6-8',.5,-.3);t.pega('x',seco('jmx','Perc 1',260,5200,90),'...........5.... .....4.....5....','3 6 7 8',.45,.4)
    redoble(t,P909('Caja 1',lo=200,hi=8000,ms=95),53,2,v=.5);t.env['sube']=[(28,32),(51,55),(80,84)]
    return t.cierra(dict(b=-10,o=-11.5,p=-10.5,s=-15,h=-18.5,x=-16,c=-16.5),AG_,dict(o=(.55,3.2),p=(.24,1.8),s=(.35,3.),x=(.28,1.3)),ec=dict(o=(.2,6,.5),p=(.14,3,.5)))
def ct4():
    """Sol menor, 127. La hermana lenta de «Corriente»: el ácido ya no corre, respira por debajo, y encima hay un Rhodes que toca una frase de ocho compases que no se cierra hasta la segunda vuelta."""
    t=Tema('ct4','tecnocasa',127,7,[(8,'A oscuras'),(16,'Respira'),(16,'El Rhodes'),(8,'Sin suelo'),(20,'Sube un peldaño'),(8,'Solo el ácido'),(16,'Los dos a la vez'),(8,'Se descarga')],ref=49.,L=-9.)
    B=bombo(49.,.95,.11,.15,1.);t.bombo(B,PA*3+'9...9...9...9..7','0 1 2 4 6',no=[(39,12),(67,12)]);t.bombo(B,PA,'5 7',no=[(75,12),(99,None)]);tk_(t,11,49.)
    P=dict(a='G1 . . G1 . ^Bb1~ . G1 . . ^D2 . F1 . G1 .',b='. G1 ^G2~ . G1 . . Bb1 . ^C2 . G1 . F2~ D2 .',c='G1 . ^D2 . . Bb1~ G1 . ^F2 . . D2~ . G1 . ^C2',d='. ^G1 . Bb1 G2~ . . D2 . G1 ^F2 . D2~ . C2 Bb1')
    fin=dict(a='G1 . . G1 . ^Bb1~ . C2 . . ^D2 . F2~ . D2 .',b='. G1 ^G2~ . Bb1 . . ^D2 . F2~ . D2 C2 . Bb1 .',c='G1 . ^D2 . . F2~ G2 . ^F2 . D2 . C2~ . Bb1 .',d='. ^G1 . Bb1 D2~ . F2 . ^G2 . F2~ D2 . C2 . Bb1')
    def E_(p,q,tr=0):return [(t.t(c,x),t.b*.9,NT(k.strip('^~'))+tr,1. if '^' in k else .3,1 if '~' in k else 0) for a,b in t.z(q) for c in range(a,b) for x,k in enumerate((fin if (c-a)%4==3 else P)[p].split()) if k!='.']
    ab=t.curva([(0,-2.4),(8,-1.2),(16,-.9),(23.9,-.3),(24,-.9),(40,-.1),(41,-.6),(47.8,.9),(48,-.4),(67,.1),(68,-.2),(75.8,1.1),(76,-.2),(91,.5),(92,.2),(100,-2.4)]);X=riff(E_('a','0 1')+E_('b','2 3')+E_('c','4',3)+E_('d','5')+E_('b','6')+E_('a','7'),t.n,ab,360,2.2,.15,3.6,.6,.35,1.2)
    t.T['g']=corta(X,70,4800)*t.curva([(0,.6),(8,.9),(24,.7),(40,.9),(48,.72),(68,1.),(76,.75),(92,.8),(100,0)])[:,None]
    H=['G2 / D4 G4 Bb4','G2 / D4 F4 Bb4','Eb2 / D4 G4 Bb4','Eb2 / Eb4 G4 Bb4','C2 / Eb4 G4 Bb4','C2 / Eb4 G4 C5','D2 / D4 F4 A4','D2 / D4 F4 A4']
    M='0.0.6.D5 0.6.4.Bb4.7 0.10.6.C5.8 1.0.14.G4 2.0.6.Bb4 2.6.4.G4.7 2.10.6.Bb4.8 3.0.14.D4 4.0.6.Eb4 4.6.10.G4.8 5.0.8.C5 5.8.8.Bb4.7 6.0.12.A4 6.12.4.F4.6 7.0.14.D4.8 8.0.6.D5 8.6.4.Bb4.7 8.10.6.F5.8 9.0.14.D5 10.0.6.Bb4 10.6.4.D5.7 10.10.6.G4.8 11.0.14.Bb4 12.0.6.C5 12.6.10.Eb5.8 13.0.8.D5 13.8.8.C5.7 14.0.12.A4 14.12.4.C5.6 15.0.14.D5.8'
    S_='0.0.14.G4.7 1.0.6.Bb4 1.6.8.A4.7 2.0.14.G4 3.0.10.D4.8 4.0.14.C5.7 5.0.6.D5 5.6.8.C5.7 6.0.14.A4 7.0.10.F4.8'
    N=t.notas(M,'2 6',16,.7)+t.notas(M,'4',16,.72,3);N=[z for z in N if not(t.Z[4][0]+16)*16*t.b<=z[0]<t.Z[5][0]*16*t.b]+[(t.t(t.Z[4][0]+16+c,x)*1.,d*t.b,NT(m)+3,.6) for c,x,d,m in((0,0,14,'D5'),(1,0,14,'Bb4'),(2,0,14,'A4'),(3,0,10,'D4'))]+t.notas(S_,'3',8,.62)
    suena(t,'p','r77',N,[(0,.2),(24,.25),(40,.55),(48,.5),(68,.7),(76,.55),(92,.8),(100,.3)],lo=180,hi=5600,sol=.4)
    pa=t.acordes(H,'2 3 6',None,.6,0)+t.acordes(H,'4',None,.6,0,0,3);suena(t,'s','pdl',cede(pa,N),[(0,0),(24,.05),(40,.3),(47.8,.6),(48,.15),(68,.25),(76,.15),(92,.35)],lo=250,hi=2800,sol=.6,ancho=1.2,tono='acorde')
    bj=t.notas('0.2.2.G1 0.6.2.G1 0.10.2.G1 0.14.2.G1.8','1 5',1,.8)+t.notas(' '.join(f'{c}.{x}.2.{n}.{9 if x<14 else 7}' for c,n in enumerate(('G1','G1','Eb1','Eb1','C2','C2','D2','D2')) for x in(2,6,10,14)),'2 6',8,.8)+t.notas(' '.join(f'{c}.{x}.2.{n}.{9 if x<14 else 7}' for c,n in enumerate(('Bb1','Bb1','Gb1','Gb1','Eb2','Eb2','F1','F1')) for x in(2,6,10,14)),'4',8,.8);bajo_(t,'cs5',bj,hi=240)
    t.pega('h',P909('Charles 2',lo=6200,ms=34),'5.3.7.3.5.3.7.3.','1 2 4 6',.55,.25,no=range(8,16),lista=t.LH);t.pega('h',P909('Abierto',lo=4200,ms=130),'..7...7...7...7.','2 4 6',.75,-.1,lista=t.LH)
    t.pega('x',seco('808','Aro',500,7000,40),'7..7......7.7... 7..7......7....7','1 2 4 6',.45,-.3);t.pega('x',seco('808','Tom 1',80,2200,170),'................ ................ ................ ....7..7..6.6...','1 2 4 6',.7,.25);t.pega('x',seco('jmx','Perc 2',300,6000,80),'.....5.......5.. .....5..5.......','4 6',.4,.4)
    redoble(t,P909('Caja 1',lo=200,hi=8000,ms=100),45,3,v=.5);t.env['sube']=[(20,24),(44,48),(72,76)]
    return t.cierra(dict(b=-11.5,g=-12,p=-9.5,s=-15.5,h=-19,x=-16,c=-16.5),dict(AG_,g=(9,.5)),dict(p=(.3,2.2),g=(.12,1.6),s=(.4,3.),x=(.28,1.2)),ec=dict(p=(.17,3,.5),g=(.06,4,.4)))
def ct5():
    """Fa sostenido menor, 123. Una guitarra eléctrica de verdad puntea seis notas que no caen en los tiempos; el bombo las ordena. Por encima, muy arriba en la sala, un sinte que casi no se ve."""
    t=Tema('ct5','tecnocasa',123,6,[(8,'La guitarra'),(8,'El bombo'),(16,'Anda'),(12,'Se asoma alguien'),(6,'Sin bombo'),(16,'Otro acorde debajo'),(8,'Se queda en uno'),(16,'Todo'),(8,'La guitarra')],ref=46.25,L=-9.8)
    B=bombo(46.25,.8,.13,.16,.85);t.bombo(B,PA,'1-3 5-7',no=[(31,12),(43,None),(73,12)]);t.bombo(B,PA,range(90,94));tk_(t,12,46.25)
    fig=(0,3,6,9,12,14);V=(8,5,7,5,8,5)
    def gt(q,C,v=.7,sube=None):
        o=[]
        for a,b in t.z(q):
            for c in range(a,b):
                g=C[(c-a)%len(C)].split()
                for x,m,w in zip(fig,g,V):
                    if m!='.':o.append((t.t(c,x),(3.6 if x<12 else 2.6)*t.b,NT(m),v*w/8))
        return o
    G=['F#3 C#4 A4 F#4 C#4 G#4','F#3 C#4 A4 B4 A4 F#4','D3 A3 F#4 E4 A3 F#4','D3 A3 C#5 A4 F#4 E4','B2 F#3 D4 C#4 F#3 B3','B2 F#3 D4 F#4 D4 C#4','C#3 G#3 E4 F#4 G#3 E4','C#3 G#3 E4 B3 E4 G#3']
    G2=['D3 A3 F#4 A4 F#4 E4','D3 A3 C#5 . A4 F#4','E3 B3 G#4 B4 G#4 F#4','E3 B3 E4 . G#4 B3','F#3 C#4 A4 C#5 A4 G#4','F#3 C#4 A4 . F#4 C#4','C#3 G#3 E4 G#4 E4 B3','C#3 G#3 E4 . G#4 F#4']
    N=gt('0 1',G[:4],.62)+gt('2 3',G,.7)+gt('4',G[4:],.6)+gt('5',G2,.72)+gt('6',G[:1]+G[1:2],.66)+gt('7',G,.76)+gt('8',G[:4],.55)
    M='0.0.14.C#5.8 1.0.10.A4 1.10.6.B4.7 2.0.14.A4.8 3.0.14.F#4 4.0.14.D5.8 5.0.10.B4 5.10.6.C#5.7 6.0.14.G#4 7.0.12.E4.8 8.0.14.A4.8 9.0.10.C#5 9.10.6.B4.7 10.0.14.F#4.8 11.0.14.A4 12.0.14.B4.8 13.0.14.D5 14.0.14.C#5.8 15.0.12.G#4'
    M2='0.0.14.F#5.7 1.0.14.C#5 2.0.14.B4.8 3.0.14.G#4 4.0.14.A4.8 5.0.14.C#5 6.0.14.B4.8 7.0.14.G#4'
    ME=t.notas(M,'3 7',16,.66)+t.notas(M2,'5',8,.64);N=cede(N,ME,cambia=True);suena(t,'o','s1a',ME,[(0,.2),(32,.15),(44,.45),(50,.3),(66,.55),(74,.4),(90,.7)],lo=240,hi=3600,sol=.4)
    suena(t,'g','emi',N,[(0,.3),(8,.45),(32,.6),(44,.35),(49,.75),(50,.6),(66,.4),(74,.8),(90,.55),(98,.15)],lo=110,hi=7000,sol=.3)
    C_=['F#2 / C#4 F#4 A4','F#2 / C#4 F#4 A4','D2 / D4 F#4 A4','D2 / C#4 F#4 A4','B1 / D4 F#4 B4','B1 / C#4 D4 F#4','C#2 / E4 G#4 B4','C#2 / E4 G#4 B4'];C_[5]='B1 / D4 F#4 A4';D_=['D2 / D4 F#4 A4','D2 / C#4 F#4 A4','E2 / E4 G#4 B4','E2 / E4 G#4 B4','F#2 / C#4 F#4 A4','F#2 / C#4 F#4 A4','C#2 / E4 G#4 B4','C#2 / E4 G#4 B4']
    suena(t,'s','pdl',cede(t.acordes(C_,'2 3 7',None,.6,0)+t.acordes(C_[4:],'4',None,.7,0)+t.acordes(D_,'5',None,.6,0),ME,N),[(0,0),(16,.05),(32,.18),(44,.25),(49.5,.6),(50,.2),(66,.1),(74,.3),(90,.3)],lo=260,hi=2800,sol=.7,ancho=1.2,tono='acorde')
    lb=lambda R:' '.join(f'{c}.{x}.{d}.{n}.{w}' for c,n in enumerate(R) for x,d,w in((3,2,8),(6,2,6),(11,2,8),(14,1,6)));bajo_(t,'mo3',t.notas(lb(('F#1','F#1','D2','D2','B1','B1','C#2','C#2')),'2 3 7',8,.8)+t.notas(lb(('D2','D2','E1','E1','F#1','F#1','C#2','C#2')),'5',8,.8)+t.notas(lb(('F#1',)),'6',1,.7))
    t.pega('h',seco('rho','Charles 1',5500,None,40),'..7...7...7...7.','1-3 5-7',.75,.1,lista=t.LH);t.pega('h',seco('jak','Sacudir',3500,11000,70),'4.24.24.4.24.25.','2 3 5 7',.4,-.3);t.pega('h',seco('909','Plato 1',5000,10500,140),'..4...4...4...4.','7',.35,.3)
    t.pega('x',seco('jak','Mano 2',140,3600,160),'....5..6........ ....5..6.....5.. ....5..6........ ....5..6..5..6..','2 3 5 7',.55,.3);t.pega('x',seco('909','Aro',450,6000,50),'..........6..... ..........6....4','3 5 6 7',.45,-.3);t.pega('x',seco('808','Tom 2',80,1600,200,-2),'................ ................ ................ .............7..','2 3 5 7',.6,0)
    t.env['sube']=[(28,32),(46,50),(70,74)]
    return t.cierra(dict(b=-10.5,g=-9.,o=-12.5,s=-15.5,h=-19,x=-16.5),dict(AG_,g=(4.5,.5)),dict(g=(.22,2.),o=(.55,3.4),s=(.35,3.),x=(.26,1.4)),ec=dict(g=(.20,3,.5),o=(.2,6,.5)))
# ================= house, con las mismas manos: la línea de «Planta baja» (Stussy, Nelson, Veen). Ninguna voz, ninguna palma de estadio
def toca_(t,q,P,figs,v=.75,cae=.85):
    """Acordes cortos: figs, una lista de compases con 'casilla:dura'. Las notas salen de P, compás a compás."""
    o=[]
    for a,b in t.z(q):
        for c in range(a,b):
            for z in figs[(c-a)%len(figs)].split():
                x,d=map(float,z.split(':'));o+=[(t.t(c,x),d*t.b,m,v*(1 if x%8<6 else cae)) for m in voz_(P[(c-a)%len(P)])[1]]
    return o
def ca1():
    """Fa menor, 127. Un bajo con goma que no se para nunca en la misma nota, un piano FM de los noventa que solo da golpes cortos y una guitarra de jazz que entra cuando ya no la esperas."""
    t=Tema('ca1','house',127,5,[(8,'Percusión'),(8,'El bajo'),(16,'Golpes cortos'),(8,'Sin bombo'),(16,'La guitarra'),(8,'Bajo y pieles'),(20,'Todos'),(8,'Otra vuelta'),(8,'Percusión')],ref=46.25,sw=.545,L=-10.2)
    B=bombo(46.25,.5,.11,.13,.75);t.bombo(B,PA*3+'9...9...9..79...','0-2 4-8',no=[(15,12),(31,12),(55,12),(83,12),(99,None)])
    H=['F2 / G3 Ab3 C4 Eb4','F2 / G3 Ab3 C4 Eb4','Db2 / F3 Ab3 C4 Eb4','Db2 / F3 Ab3 C4','Bb1 / F3 Ab3 C4 Db4','Bb1 / F3 Ab3 Db4','C2 / G3 Bb3 Eb4','C2 / G3 Bb3 D4 Eb4'];H[4]='Bb1 / F3 Ab3 C4';H[7]='C2 / G3 Bb3 D4';H[0]='F2 / Ab3 C4 Eb4 G4';H[1]='F2 / Ab3 C4 Eb4'
    J=['Ab1 / G3 C4 Eb4','Ab1 / F3 C4 Eb4','Bb1 / F3 Ab3 Db4','Bb1 / F3 Ab3 C4','C2 / Eb3 G3 Bb3','C2 / Eb3 G3 D4','F2 / Ab3 C4 Eb4','F2 / G3 C4 Eb4']
    L1='0.0.1,5.F1.9 0.3.1.F1.6 0.5.1.C2.7 0.6.2.Eb2.8 0.10.1.F1.7 0.11.2.Ab1.8 0.14.1,5.C2.7 1.0.1,5.F1.9 1.3.1.F2.5 1.6.1,5.Eb2.8 1.8.1.C2.6 1.10.2.Ab1.8 1.13.1.G1.6 1.14.1,5.Eb1.8 2.0.1,5.Db2.9 2.3.1.Db2.6 2.5.1.Ab1.7 2.6.2.C2.8 2.10.1.Db2.7 2.11.2.F1.8 2.14.1,5.Ab1.7 3.0.1,5.Db2.9 3.3.1.Db2.5 3.6.1,5.F2.8 3.9.1.Eb2.6 3.10.2.Db2.8 3.14.1.C2.7 3.15.1.Ab1.6 '
    L2='4.0.1,5.Bb1.9 4.3.1.Bb1.6 4.5.1.F1.7 4.6.2.Ab1.8 4.10.1.Bb1.7 4.11.2.Db2.8 4.14.1,5.F2.7 5.0.1,5.Bb1.9 5.3.1.Bb1.5 5.6.1,5.Ab1.8 5.8.1.F1.6 5.10.2.Ab1.8 5.13.1.Bb1.6 5.14.1,5.B1.7 6.0.1,5.C2.9 6.3.1.C2.6 6.5.1.G1.7 6.6.2.Bb1.8 6.10.1.C2.7 6.11.2.Eb2.8 6.14.1,5.G1.7 7.0.1,5.C2.9 7.3.1.C2.5 7.6.1,5.Bb1.8 7.9.1.G1.6 7.10.2.Eb1.8 7.13.1.E1.6 7.14.1,5.E1.7'
    K='0.0.1,5.Ab1.9 0.3.1.Ab1.6 0.6.2.C2.8 0.10.1.Eb2.7 0.11.2.C2.8 0.14.1,5.Ab1.7 1.0.1,5.Ab1.9 1.5.1.Eb2.6 1.6.2.C2.8 1.10.2.Ab1.8 1.13.1.A1.6 1.14.1,5.A1.7 2.0.1,5.Bb1.9 2.3.1.Bb1.6 2.6.2.Db2.8 2.10.1.F2.7 2.11.2.Db2.8 2.14.1,5.Ab1.7 3.0.1,5.Bb1.9 3.5.1.F1.6 3.6.2.Ab1.8 3.10.2.Bb1.8 3.13.1.B1.6 3.14.1,5.B1.7 4.0.1,5.C2.9 4.3.1.C2.6 4.6.2.Eb2.8 4.10.1.G2.7 4.11.2.Eb2.8 4.14.1,5.Bb1.7 5.0.1,5.C2.9 5.5.1.G1.6 5.6.2.Bb1.8 5.10.2.C2.8 5.13.1.Eb2.6 5.14.1,5.E2.7 6.0.1,5.F2.9 6.3.1.F1.6 6.6.2.C2.8 6.10.1.Eb2.7 6.11.2.C2.8 6.14.1,5.Ab1.7 7.0.1,5.F1.9 7.3.1.F1.6 7.6.1,5.Eb2.8 7.9.1.C2.6 7.10.2.Ab1.8 7.14.1,5.G1.7'
    BJ=t.notas(L1+L2,'1 2 5 6',8,.85)+t.notas(K,'4 7',8,.85);bajo_(t,'mo3',BJ,hi=1500,sub=.55)
    G='0.6.5.C5.8 0.11.2.Bb4.6 0.13.3.Ab4.7 1.2.10.G4.8 2.6.3.Ab4.7 2.9.2.Bb4.6 2.11.5.C5.8 3.2.4.Ab4.7 3.6.8.F4.8 4.6.5.F4.8 4.11.2.G4.6 4.13.3.Ab4.7 5.2.10.C5.9 6.6.3.Bb4.7 6.9.2.G4.6 6.11.5.Eb4.8 7.3.10.D4.7'
    G2='0.3.3.Eb5.9 0.6.2.C5.6 0.8.6.G4.8 1.3.3.Ab4.7 1.6.8.C5.8 2.3.3.Db5.9 2.6.2.Bb4.6 2.8.6.Ab4.8 3.6.9.F4.8 4.3.3.G4.9 4.6.2.Bb4.6 4.8.6.D5.8 5.3.3.Eb5.7 5.6.8.Bb4.8 6.3.3.C5.9 6.6.2.Ab4.6 6.8.6.G4.8 7.6.8.Eb4.7'
    ME=t.notas(G2,'4 7',8,.72)+t.notas(G,'6',8,.78);ME=[z for z in ME if not t.Z[6][0]*16*t.b<=z[0]<(t.Z[6][0]+4)*16*t.b]
    suena(t,'g','shi',ME,[(0,.3),(40,.35),(55,.7),(64,.55),(83,.8),(84,.6),(91,.5)],lo=150,hi=6500,sol=.12)
    F1=['3:1.4 6:1.2 11:1.6','3:1.4 9:1.1 14:1.4'];F2=['2:1.3 5:1.3 8:1.2 11:1.6','3:1.4 6:1.2 14:1.6'];F3=['6:3','3:1.4 11:3']
    N=toca_(t,'2',H,F1,.7)+toca_(t,'3',H,['0:13','2:1.3 5:1.3 8:6'],.6)+toca_(t,'4 7',J,F2,.7)+toca_(t,'6',H,F1[:1]+F2[1:]+F1[1:]+F3[1:],.78);N=cede(N,ME,BJ)
    suena(t,'p','fmp',N,[(0,.1),(16,.15),(31,.5),(32,.2),(39.9,.85),(40,.45),(56,.4),(64,.5),(83,.75),(84,.5),(92,.2)],lo=170,hi=7000,sol=.05,ancho=1.2,tono='acorde')
    suena(t,'s','elk',cede(t.acordes(H,'3 6',None,.6,0)+t.acordes(J,'7',None,.6,0),ME,N,BJ),[(0,.1),(32,.1),(39.5,.5),(40,.1),(64,.1),(84,.25)],lo=260,hi=2600,sol=.5,ancho=1.2,tono='colchon')
    t.pega('c',seco('sou','Caja 1',190,8500,120),'....8.......8... ....8.......8..2','1 2 4 6 7',.75,0,lista=t.LC);t.pega('c',seco('909','Aro',400,7000,60),'............7... ....5......6....','0 5 8',.6,.05,lista=t.LC)
    t.pega('h',P909('Abierto',lo=4500,ms=120),'..8...8...8...8.','1 2 4 6 7',.7,.1,lista=t.LH);t.pega('h',seco('esc','Charles 1',4500,None,60),'4.26.3.54.26.3.5','0-2 4-8',.45,-.3,lista=t.LH);t.pega('h',seco('esc','Arrastre corto',1500,9000,260),'....5.......5...','2 4 6',.35,.3)
    t.pega('x',seco('pie','Darbuka',180,7000,220),'..5..7....5..7.. ..5..7..4.5...76','0 1 4-8',.5,.35);t.pega('x',seco('pie','Djembé grave',70,3000,300),'.......7........ .......7......5.','0 2 4-8',.5,-.3);t.pega('x',seco('pie','Darbuka floja',250,8000,120),'4..4...4.4..4..4','2 5 6',.35,-.15);t.pega('x',seco('pie','Tambor de marco',60,2000,500),'................ ................ ................ ..........8.....','0 3 5 6',.55,.1)
    redoble(t,seco('sou','Caja 1',190,8500,90),37,3,v=.35);t.env['sube']=[(36,40),(80,84)]
    return t.cierra(dict(b=-7.5,p=-8.5,g=-9,s=-16,h=-15.5,x=-14,c=-12),dict(AG_,b=(8,.5),p=(4,.5),g=(2.5,.4)),dict(p=(.14,1.4),g=(.22,1.8),s=(.3,2.4),x=(.14,.9),c=(.08,.7)),ec=dict(p=(.20,3,.5),g=(.14,3,.4)))
def ca2():
    """La menor, 130 con mucho balanceo. Órgano de los noventa caminando por abajo, Rhodes de maleta y una flauta baja que toca una frase larga y se calla. En la línea de Grant Nelson."""
    t=Tema('ca2','garage',130,9,[(8,'Organillo'),(16,'Camina'),(8,'Respira'),(16,'La flauta'),(4,'Nadie'),(16,'Dos pasos'),(8,'Camina'),(16,'La flauta'),(8,'Organillo')],ref=55.,sw=.58,L=-10.2)
    B=bombo(52.,.45,.085,.11,.75);t.bombo(B,PA+PA+PA+'9...9...9.7.9...','1 2 3 6 7',no=[(23,12),(47,12),(83,12)]);t.bombo(B,'9.........9..... 9.....7...9..... 9.........9..... 9..7......9...7.','5');t.bombo(B,PA,'8',no=[(99,None)])
    H=['A1 / G3 B3 C4 E4','A1 / G3 C4 E4','D2 / F3 A3 C4 E4','D2 / F3 A3 C4','F1 / A3 C4 E4','G1 / A3 B3 D4','E2 / G3 B3 D4','E2 / G3 B3 D4'];H[0]='A1 / G3 C4 E4 G4';H[5]='G1 / B3 D4 F4';H[2]='D2 / A3 C4 F4'
    J=['F1 / A3 C4 E4','F1 / A3 C4 G4','E2 / G3 B3 D4','E2 / G3 B3 E4','D2 / F3 A3 C4','D2 / F3 C4 E4','A1 / G3 C4 E4','A1 / G3 B3 E4']
    w=lambda R,q:' '.join(f'{c}.{x}.{str(d).replace(".",",")}.{n if o==0 else NN12(n,o)}.{v}' for c,n in enumerate(R) for x,d,o,v in q[c%len(q)])
    q1=[((0,1.6,0,9),(3,1.2,0,6),(6,1.2,7,7),(7,1.2,12,8),(10,1.4,0,8),(13,1.2,10,7),(14,1.2,12,6)),((0,1.6,0,9),(3,1.2,12,6),(5,1.,10,6),(8,1.4,7,8),(11,1.2,0,7),(14,1.4,-2,8))]
    bj=t.notas(w(('A2','A2','D2','D2','F2','G2','E2','E2'),q1),'1 3 6 7',8,.85)+t.notas(w(('F2','F2','E2','E2','D2','D2','A2','A2'),[q1[0][:1]+q1[0][3:5],q1[1][:2]+q1[1][4:]]),'5',8,.85)+t.notas(w(('A2','A2','D2','D2'),[q1[0][:4],q1[1][:3]]),'0 8',4,.7)
    y=toca(musico('org'),[(a,d,m,v) for a,d,m,v in bj],t.n,.03,0.);y=corta(y,45,2200);sb=corta(linea([(a,d,m-12,v) for a,d,m,v in bj],t.n,.004,.005,.03,0,2,UNO),30,150);nn_=lambda z:z/(10**(niv2(z)/20)+1e-9)*.1;t.T['b']=nn_(filtro(y,t.curva([(0,.15),(8,.45),(24,.5),(31,.25),(32,.5),(52,.55),(68,.5),(92,.3),(100,.05)])))+nn_(sb)*.85;t.tonos(bajo=bj)
    M='0.2.5.E4.8 0.7.3.G4.7 0.10.6.A4.9 1.2.10.C5.8 2.2.5.A4.8 2.7.3.F4.7 2.10.14.E4.9 4.2.5.C5.8 4.7.3.A4.7 4.10.4.G4.7 4.14.6.B4.8 5.8.7.D5.9 6.2.5.B4.8 6.7.3.G4.6 6.10.16.E4.9 8.2.5.G4.8 8.7.3.A4.7 8.10.6.C5.9 9.2.10.E5.8 10.2.5.F5.9 10.7.3.E5.6 10.10.14.C5.8 12.2.5.A4.8 12.7.3.C5.7 12.10.4.E5.8 12.14.6.D5.8 13.8.7.B4.7 14.2.5.D5.8 14.7.3.B4.6 14.10.14.G4.9'
    ME=t.notas(M,'3 7',16,.78);suena(t,'o','fba',ME,[(0,.5),(32,.5),(47,.75),(76,.6),(91,.85)],lo=170,hi=7000,sol=.2)
    S_='0.6.3.C5.7 0.10.5.E5.8 2.6.3.B4.7 2.10.5.D5.8 4.6.3.A4.7 4.10.5.C5.8 6.6.3.G4.7 6.10.6.B4.8';N2=t.notas(S_,'5',8,.7)
    N=toca_(t,'0',H[:4],['3:1.3 7:1.3 10:1.3'],.6)+toca_(t,'1',H,['3:1.3 7:1.3 10:1.3','3:1.3 6:1.2 13:1.5'],.7)+toca_(t,'2',H,['0:14'],.6)+toca_(t,'3 7',H,['3:1.3 7:1.3 10:1.3','3:1.3 9:1.2 13:1.5','6:4 13:1.3'],.66)+toca_(t,'4',J[:4],['0:15'],.55)+toca_(t,'5',J,['0:2 7:1.3 10:1.4 15:1','3:1.3 7:3'],.72)+toca_(t,'6',J,['3:1.3 7:1.3 10:1.3','3:1.3 6:1.2 13:1.5'],.72)+toca_(t,'8',H[:4],['3:1.3 7:1.3 10:1.3'],.55)
    N=cede(N,ME,N2,bj);suena(t,'p','sui',N,[(0,.15),(7.9,.6),(8,.45),(24,.3),(31.9,.9),(32,.5),(48,.4),(52,.6),(68,.5),(76,.55),(92,.3),(100,.05)],lo=160,hi=7500,sol=.06,ancho=1.2,tono='acorde')
    suena(t,'g','shi',N2,.0 and None,lo=160,hi=6500,sol=.1)
    t.pega('c',seco('sou','Caja 1',190,9000,140),'....9.......9... ....9..2....9..3','1 3 5 6 7',.8,0,lista=t.LC);t.pega('c',seco('909','Aro',400,7000,60),'....6..4....6...','0 2 8',.6,.05,lista=t.LC)
    t.pega('h',seco('909','Abierto',4500,None,130),'..8...8...8...8.','1 3 6 7',.65,.1,lista=t.LH);t.pega('h',seco('esc','Charles 1',4500,None,60),'5.35.24.5.35.24.','0-3 5-8',.5,-.3,lista=t.LH);t.pega('h',seco('esc','Charles 2',4500,None,90),'..7...7..57...7.','5',.5,.15,lista=t.LH)
    t.pega('x',seco('pie','Bongó agudo',250,8000,160),'5..4..5..4..5.4.','1 3 5-7',.4,.4);t.pega('x',seco('pie','Bongó grave',150,5000,220),'......7.......6. ......7...4...6.','1 3 5-7',.5,-.35);t.pega('x',seco('jak','Sacudir',3500,11000,60),'3.5.3.5.3.5.3.5.','3 7',.3,.2)
    redoble(t,seco('sou','Caja 1',190,8500,90),50,2,v=.4);t.env['sube']=[(28,32),(72,76)]
    return t.cierra(dict(b=-7.5,p=-9,o=-8,g=-10,h=-13,x=-13.5,c=-9.5),dict(AG_,b=(7,.5),p=(3.5,.5),o=(1.5,.4),g=(2,.4)),dict(p=(.12,1.2),o=(.22,2.),g=(.2,1.6),x=(.12,.9),c=(.08,.7)),ec=dict(p=(.14,3,.45),o=(.14,6,.4),g=(.18,3,.5)))
def NN12(n,o):m=NT(n)+o;return 'C C# D D# E F F# G G# A A# B'.split()[m%12]+str(m//12-1)
if __name__=='__main__':
    for i in sys.argv[1:]:globals()[i]()
