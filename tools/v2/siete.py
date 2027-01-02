"""siete.py id… : las canciones hechas como las hacían los siete: un disco tocado por personas, girado, cortado y con su batería encima. Qué se aprendió de cada uno: docs/SIETE.md"""
from cantan import *
def bomb(L,f=None,v=5.):return sp12(capas(L),0,v)
def caj(L,ms=260,v=5.):return estante(campana(sp12(capas(L,ms),0,v),210,-2,.9),5000,1.5)
def bate_(t,q,K,ka,C,kc,no=(),vc=.9):
    t.bombo(K,ka,q,no=[(c,None) for c in no]);t.pega('c',C,kc,q,vc,no=no,lista=t.LC,hum=.03)
def si1():
    """Fa menor. El disco: «Some Things Happen» (Cosmic Analog Ensemble), un semitono más lento. Cuatro compases de teclas y un bajo que baja por Si bemol, La bemol y Sol."""
    d=Vinilo(94687,98.27*2**(-1/12));t=Mesa('si1','hiphop',d,[(4,'El disco'),(12,'Primera'),(8,'Estribillo'),(12,'Segunda'),(4,'Sin batería'),(8,'Estribillo'),(4,'A trozos'),(12,'Última'),(4,'Se va')],5,L=-12.)
    t.gira({'p':'m'},0,4,0,4);t.gira({'p':'m','b':'bass'},4,12,16,4);t.gira({'p':'m','b':'bass'},16,8,8,8);t.gira({'p':'m','b':'bass'},24,12,32,4);t.gira({'p':'m'},36,4,24,4);t.gira({'p':'m','b':'bass'},40,8,24,8)
    t.gira({'p':'m','b':'bass'},48,4,16,4,[0,1,0,1,4,5,6,6,8,9,8,9,12,13,14,15]);t.gira({'p':'m','b':'bass'},52,12,40,8);t.gira({'p':'m'},64,4,0,4)
    t.filtra('p',[(0,700),(3.8,3500),(4,17000),(35.9,17000),(36,1200),(39.8,17000),(64,17000),(67.6,500)])
    t.gira({'x':'drums'},4,32,0,8);t.gira({'x':'drums'},40,24,0,8)
    K=bomb([('so2','Bombo 2',1.,30,None,0),('dus','Bombo 2',.5,60,6000,0)]);C=caj([('jre','Caja 1',1.,140,None,0),('jmx','Caja 3',.6,170,None,0)])
    bate_(t,'1 3 7',K,'9......6..9..... 9......68.9....5',C,'....9.......9...',no=[15,35]);bate_(t,'2 5 6',K,'9......6..9..6.. 9......68.9....5',C,'....9..2....9..3',no=[51])
    t.calla([(15,8,8),(35,12,4),(51,12,4)],['p','b'])
    t.T['b']=corta(t.T['b'],None,3200)   # la separación deja chasquidos finos en el bajo
    G='0.6.2.C5.8 0.8.6.Ab4.8 1.3.2.Bb4.7 1.5.9.F4.8 2.6.2.Ab4.7 2.8.3.C5.8 2.11.5.Bb4.8 3.6.8.G4.7';musico_(t,'g','shi',frase(t,24,G)+frase(t,36,'0.4.8.C5.8 1.2.4.Eb5.9 1.6.8.C5.8 2.4.8.Bb4.8 3.2.12.Ab4.7')+frase(t,62,'0.6.2.C5.8 0.8.6.Ab4.8 1.3.2.Bb4.7 1.5.9.F4.8 2.4.8.Eb4.7 3.2.12.C4.7'))
    rapea(t,'suave',[(10,8,8),(2,8,16),(18,8,28),(26,8,40),(34,8,54)],-.5)   # «be cool»
    return remata(t,'hh',dict(k=-5,c=-7,x=0,g=-5),SA=dict(c=(.06,.6),g=(.10,1.1)),ec=dict(g=(.12,3,.4)))
def si2():
    """DESCARTADA: la melodía roza el bajo a medio tono. Si menor. El disco: «In Matacumbo» (Cosmic Analog Ensemble), un semitono más rápido. El bajo resbala dos notas hasta la quinta y vuelve. La melodía no aparece hasta el compás 24, y cuando llega se corta."""
    d=Vinilo(94703,94.31*2**(1/12));t=Mesa('si2','hiphop',d,[(2,'Aguja'),(14,'Primera'),(8,'Asoma'),(16,'La flauta'),(2,'Silencio'),(8,'Cortada'),(12,'Segunda'),(12,'La flauta'),(4,'Se va')],11,L=-12.)
    t.gira({'p':'m','x':'drums'},0,2,8,2);M={'p':'n','b':'bass','x':'drums'};t.gira(M,2,14,8,4);t.gira(M,16,8,4,4);t.gira(M,24,16,16,8);t.gira({'o':'vocals'},24,16,16,8)
    t.gira({'p':'n'},40,2,18,2);t.gira(M,42,8,28,4);t.pica('o','vocals',42,8,18,2,'9--.9--.9---.... ..9--.9---..9-9. 9--.9--.9------- ....9---9--.9-9-',v=1.)
    t.gira(M,50,12,24,4);t.gira(M,62,12,48,12);t.gira({'o':'vocals'},62,12,48,12);t.gira({'p':'n','x':'drums'},74,4,64,4)
    t.filtra('p',[(0,900),(1.9,2500),(2,17000),(39.9,17000),(40,1500),(41.8,9000),(42,17000),(74,17000),(77.8,600)]);t.filtra('o',[(0,17000),(42,2600),(49.9,9000),(50,17000)],1.1)
    K=bomb([('bit','Bombo 1',1.,30,None,0),('so2','Bombo 1',.5,80,5000,0)]);C=caj([('sou','Caja 1',1.,120,None,-1),('so2','Caja 1',.5,300,None,0)])
    bate_(t,'1 3 6',K,'9.......9..6.... 96......9..6....',C,'....9.......9...',no=[15,39]);bate_(t,'2 5 7',K,'9.......9..6..5. 96......69.6....',C,'....9.......9..4',no=[23,49])
    t.calla([(15,12,4),(23,8,8),(49,8,8),(61,12,4)],['p','b','o'])
    return remata(t,'hh',dict(k=-5,c=-7,x=0,p=0,o=-1),SA=dict(c=(.05,.5),o=(.08,1.2)))
def musico_(t,k,ins,N,v=1.,lo=160,hi=6500,gir=0.):
    """Un músico nuestro encima del disco: notas con el baile del batería del disco, no con la rejilla."""
    y=corta(toca(musico(ins),[(a,d,m+gir,w) for a,d,m,w in N],t.n,.12,1.),lo,hi);o=t.pista(k);o+=y*v/(10**(niv2(y)/20)+1e-9)*.1
def frase(t,a,txt,v=.8):
    """'compás.casilla.dura.Nota.fuerza', contado desde el compás a de la canción."""
    return [(t.t(a+int(c),float(x.replace(',','.'))),float(d.replace(',','.'))*t.b,NT(n),v*int(w)/9) for c,x,d,n,w in (z.split('.') for z in txt.split())]
PUM='9...9...9...9...'
def si7():
    """Do sostenido menor. El disco: «Effects of Elevation», de Revolution Void, en la versión de Citizen Prime, frenado un semitono. El bajo cuenta siete mientras el bombo cuenta cuatro: cada vuelta cae en otro sitio."""
    d=Vinilo(39539,132.03*2**(-1/12));t=Mesa('si7','house',d,[(8,'Andén'),(8,'El bajo'),(16,'Se cruzan'),(7,'Túnel'),(16,'Vuelve'),(8,'Solo bajo'),(16,'Todo'),(6,'Se va')],1,L=-13.2)
    B=dict(lo=130);t.gira({'x':'drums'},0,32,15,15,**B);t.gira({'x':'drums'},39,24,39,12,**B);t.gira({'x':'drums'},63,22,15,15,**B)
    t.gira({'p':'m'},0,8,4,8);t.gira({'b':'bass'},8,24,15,8);t.gira({'p':'m'},12,20,27,4);t.gira({'p':'m'},32,7,32,7);t.gira({'b':'bass'},39,40,15,8);t.gira({'p':'m'},39,16,27,4)
    t.gira({'p':'m'},59,20,27,4);t.pica('o','m',63,16,27,4,'................ ........9-9.9-.. ................ ....9-9---..9-9-');t.gira({'p':'m'},79,6,4,6)   # del 23 al 26 y del 39 en adelante el teclado del disco pisa al bajo: no se usan
    t.filtra('p',[(0,500),(7.9,4000),(12,700),(15.9,9000),(16,17000),(59,900),(62.9,9000),(63,17000),(79,9000),(84.8,350)]);t.filtra('b',[(0,16000),(55,16000),(55.1,500),(60,1200),(63,16000)],1.)
    K=bomb([('909','Bombo 2',1.,28,None,0),('dhb','Bombo 1',.4,60,3000,0)]);C=caj([('jmx','Palmas 2',.7,300,None,0),('dha','Caja 1',.7,160,None,0)])
    bate_(t,'1 2 4',K,PUM,C,'....9.......9...',no=[30],vc=.8);bate_(t,'0',K,PUM,C,'................');bate_(t,'5',K,PUM,C,'............6...');bate_(t,'6',K,PUM+'9...9...9..79...',C,'....9.......9..3',vc=.85);bate_(t,'7',K,PUM,C,'................')
    t.calla([(54,8,8)],['p','b','x','k'])
    t.T['b']=campana(t.T['b'],380,-3.,.8);t.abre('p',.55);t.abre('b',.3);t.abre('o',.9)
    e='E Major - 128 - ';A=e+'Dont Walk Away';Y=e+'With You 1';C_=e+'We Cant Go On';Z=e+'Lost My Mind With You'
    canta(t,[(A,18),(Y,20),(C_,22),(e+'The Sun is Going Down',24),(Z,27),(e+'Just Try',30),(A,41),(Y,43),(C_,45),(e+'Your Love',47),(e+'Forever',49),(Z,52),(A,65),(Y,67),(e+'The Sun is Going Down',69),(Z,72),(e+'Forever',75)],-2.)
    return remata(t,'ho',dict(k=0,c=-8,x=-4,p=0,o=-1),AG=dict(b=(-5.,.5),p=(-3.,.6)),SA=dict(c=(.06,.6),o=(.10,1.6)),ec=dict(o=(.10,3,.4)),tope=5.5,peso=dict(d=-2.2,b=-7.,m=-7.2))
def si6():
    """Mi menor. El disco: «Time Flux», de Revolution Void, un semitono más rápido. Guitarra a contratiempo sobre dos compases de Mi, uno partido en Si siete y La menor. El bajo se toca aparte, mirando esos acordes."""
    d=Vinilo(39580,115*2**(1/12));t=Mesa('si6','house',d,[(4,'Guitarra'),(8,'Entra el pie'),(12,'El bajo'),(8,'Abajo del todo'),(16,'Primera'),(6,'Parada'),(18,'Segunda'),(4,'Otra calle'),(12,'Última'),(4,'Se va')],4,L=-13.2)
    Q=[35,36,37,38,39,40,41,42];R=[(c,Q[c%8] if c<60 else Q[(c+4)%8],4) for c in range(24,48)]
    t.gira({'p':'guitar'},0,4,27,4);t.pone('p','guitar',[(c,Q[c%4],4) for c in range(4,24)]+[(c,27+c%4,4) for c in range(24,32)]+[(c,Q[c%8],4) for c in range(32,48)]);t.gira({'p':'guitar'},48,6,27,4);t.pone('p','guitar',[(c,Q[(c-54)%8],4) for c in range(54,72)]+[(c,Q[c%8],4) for c in range(76,88)]+[(c,27+c%4,4) for c in range(88,92)])
    t.gira({'o':'other'},72,4,11,4);t.gira({'o':'other'},48,4,11,4);B=dict(lo=160)
    t.pone('x','drums',[(c,Q[c%4],4) for c in range(8,24)]+[(c,Q[c%8],4) for c in range(32,48)]+[(c,Q[(c-54)%8],4) for c in range(54,72)]+[(c,23+c%3,4) for c in range(72,76)]+[(c,Q[c%8],4) for c in range(76,92)],**B)
    A='{0}.0.2.E1.9 {0}.3.1,4.E2.5 {0}.6.1,5.E1.7 {0}.8.1,6.B1.9 {0}.11.1.D2.5 {0}.12.2.A1.9 {0}.15.,8.B1.5 ';D='{0}.0.2.A1.9 {0}.3.1,4.A2.5 {0}.6.1,5.E2.6 {0}.8.1,6.A1.8 {0}.11.1.G1.5 {0}.13.1,4.A1.7 {0}.15.,8.B1.5 '
    L=''.join(A.format(c) for c in(0,1,2))+D.format(3)+''.join(A.format(c) for c in(4,5))+D.format(6)+D.format(7);l4=''.join(A.format(c) for c in(0,1,2))+D.format(3);M=D.format(0)+D.format(1)
    N=t.notas(l4,'2',4,.8)+t.notas(M,'3',2,.72)+t.notas(L,'4',8,.82)+t.notas(L,'6',8,.85)+t.notas(L,'8',8,.88);y=musico('ngr').toca(N,t.n,.04,0.);t.T['b']=campana(corta(y,34,3200),95,2.,.8)
    t.filtra('p',[(0,16000),(4,900),(12,2200),(23.9,9000),(24,1400),(31.8,16000),(88,9000),(91.8,500)])
    K=bomb([('909','Bombo 2',1.,28,None,0),('so2','Bombo 1',.3,80,5000,0)]);C=caj([('dha','Caja 1',1.,160,None,0),('sou','Caja 1',.4,300,None,2)])
    bate_(t,'1 2 3',K,PUM,C,'................',no=[23]);bate_(t,'4 6 8',K,PUM+PUM+PUM+'9...9...9..79...',C,'....9.......9... ....9.......9..3',vc=.8);bate_(t,'2',K,'................',C,'............7...');bate_(t,'7',K,'9.........6.....',C,'................')
    t.pega('h',seco('909','Abierto',4000,None,150),'..8...8...8...8.','4 6 8',.5,.1,hum=.03)
    t.calla([(23,8,8),(53,12,4),(71,8,8)],['p','b','x','h'])
    e='E minor - 125 - ';O=e+'In Your Eyes';N_=e+'All Night Long 2';F=e+'On Fire';W=e+'What You Do to Me 1'
    canta(t,[(N_,20),(O,32),(N_,33),(F,35),(W,38),(O,40),(N_,41),(F,43),(W,46),(e+'What You Do to Me 2',48),(O,49),(F,50),(O,54),(N_,55),(F,57),(W,60),(O,62),(e+'All Night Long 1',63),(F,65),(W,68),(O,80),(N_,81),(F,83),(W,86)],-2.)
    return remata(t,'ho',dict(k=0,c=-8,x=-5,h=-15,p=0,o=-6),AG=dict(b=(-5.,.5),p=(-2.,.5)),SA=dict(c=(.06,.6),o=(.12,1.8),p=(.04,.9)),ec=dict(o=(.15,3,.5)))
def si5():
    """Re menor. El disco: «Somehows And Somewhats» (Cosmic Analog Ensemble), un semitono más lento. Dos compases que no cambian nunca, así que lo que cambia es por dónde se entra en ellos."""
    d=Vinilo(94697,94.09*2**(-1/12));t=Mesa('si5','lofi',d,[(4,'Dial'),(10,'Emisora'),(8,'Se queda en uno'),(12,'Con la noche'),(4,'Sin batería'),(8,'A trozos'),(12,'Emisora'),(4,'Se apaga')],2,L=-13.5)
    M={'p':'m','b':'bass'};X=dict(lo=250)
    t.gira({'p':'m'},0,4,0,4);t.gira(M,4,10,2,10);t.gira(M,14,8,12,4,[2,3,2,3,0,1,2,3,6,7,6,7,4,5,6,7]);t.gira(M,22,12,24,12);t.gira({'p':'m'},34,4,8,4)
    t.gira(M,38,8,44,4,[0,1,2,2,4,4,6,7,0,1,2,3,7,6,7,7]);t.gira(M,46,12,36,12);t.gira({'p':'m'},58,4,48,4)
    t.gira({'x':'drums'},4,30,2,16);t.gira({'x':'drums'},38,24,20,12);t.pica('o','m',38,8,45,2,'........9-...9-- ......9-....9-9-',v=.9)
    t.filtra('p',[(0,1400),(3.9,1400),(4,12000),(33.9,15000),(34,900),(37.8,6000),(38,15000),(58,9000),(61.8,400)]);t.T['p'][:int(4*16*t.st)]=corta(t.T['p'][:int(4*16*t.st)],380,None)
    K=bomb([('bit','Bombo 1',1.,32,2500,0),('dus','Bombo 2',.3,80,4000,0)]);C=caj([('jaz','Caja 1',1.,150,9000,0),('dig','Caja 1',.35,300,7000,0)])
    bate_(t,'1 3',K,'9.......9..5.... 9.....6.9.......',C,'....9.......9...',no=[13,33],vc=.8);bate_(t,'2',K,'9.........7..... 9.........7..5..',C,'....9.......9...',vc=.8);bate_(t,'5 6',K,'9..5....9..6.... 9.....69........',C,'....9..2....9..2',no=[45],vc=.85)
    t.calla([(13,12,4),(33,8,8),(45,12,4)],['p','b'])
    G='0.4.4.E4.7 0.8.6.G4.8 1.2.12.A4.8 2.4.3.C5.8 2.7.3.A4.7 2.10.8.G4.8 3.8.7.E4.7 4.4.4.D4.7 4.8.6.E4.8 5.2.5.G4.7 5.8.8.A4.8 6.4.3.C5.8 6.7.3.D5.8 6.10.8.A4.8 7.8.7.G4.7 8.2.6.E5.9 8.10.6.D5.8 9.2.5.C5.7 9.8.8.A4.8 10.4.4.G4.7 10.8.6.E4.7 11.2.12.D4.7';musico_(t,'g','sha',frase(t,46,G)+frase(t,22,' '.join(G.split()[:13])))   # una guitarra de caja al micro: doce compases que solo pasan una vez
    return remata(t,'hh',dict(k=-3,c=-5,x=0,p=0,o=-5,g=-4),SA=dict(c=(.05,.5),o=(.10,1.5),g=(.10,1.2)),peso=dict(d=-3.5,b=-6.,m=-5.))
def si8():
    """Do sostenido menor. El disco: «Telluric Undercurrent», de Revolution Void, un semitono más rápido. Un bajo sin trastes dice cuatro notas en dos compases; todo lo demás espera su turno."""
    d=Vinilo(39583,116*2**(1/12));t=Mesa('si8','house',d,[(6,'El bajo solo'),(10,'Persiana'),(16,'Guitarra'),(8,'Piano, sin nadie'),(16,'Los dos'),(4,'Cierra'),(18,'Todo'),(6,'El bajo solo')],1,L=-13.2)
    b=lambda a,Q:[(a+i,q,4) for i,q in enumerate(Q)];G=[36,37,38,39,40,41,42,35];P=[44,45,46,47,24,25,26,43]
    t.pone('b','bass',b(0,[0,1]*3)+b(6,range(2,12))+b(16,G+G[:6]+[16,17])+b(32,range(20,27))+b(40,[44,45,46,47,4,5,6,43]*2)+b(60,[36,37,38,39,12,13,14,15,44,45,46,47,40,41,42,43,16,17])+b(78,[0,1]*3))
    t.pone('p','m',b(16,G*2)+b(32,list(range(20,27))+[45])+b(40,P*2)+b(60,[44,45,46,47,36,37,38,39,44,45,46,47,24,25,26,43,44,45])+b(78,[36,37]*2))
    D=[35,36,37,38,39,40,41,42];e=Vinilo(39580,d.bpm);t.pone('x','drums',b(6,D+[35,36])+b(16,D*2)+b(40,D*2)+b(56,[23,24,25,26])+b(60,D*2+[35,26]),d=e,lo=160)   # la batería es la de «Time Flux»: la de este disco se adelanta 30 ms en la caja y con un bombo a negras se pisan
    t.filtra('p',[(0,1500),(16,1500),(24,16000),(77.9,16000),(78,5000),(81.9,500)]);t.filtra('b',[(0,16000),(77.9,16000),(78,9000),(83.9,700)],.9)
    K=bomb([('909','Bombo 2',1.,28,None,0),('jre','Bombo 1',.35,70,4000,0)]);C=caj([('sou','Caja 1',.9,200,None,1),('dha','Caja 1',.6,300,None,0)])
    bate_(t,'1 2',K,PUM,C,'............7...',no=[15]);bate_(t,'4',K,PUM+PUM+PUM+'9...9...9..79...',C,'....9.......9...',vc=.8);bate_(t,'5',K,'9...9...9...9...',C,'................',no=[59]);bate_(t,'6',K,PUM+'9...9...9.7.9...',C,'....9.......9..3',vc=.85)
    t.pega('h',seco('909','Abierto',4500,None,140),'..8...8...8...8.','4 6',.5,-.1,hum=.03);t.calla([(15,8,8),(59,8,8)],['p','b','x'])
    t.T['b']=corta(t.T['b'],None,3800);t.abre('b',.25);t.abre('p',.8)
    e='E Major - 128 - ';A=e+'I Feel Something';Y=e+'Its Real';C_=e+'Lose Yourself 1'
    canta(t,[(A,21),(Y,24),(C_,27),(A,41),(Y,44),(C_,46),(e+'You Got Me Goin Crazy',50),(Y,60),(A,62),(C_,66),(C_,70),(e+'You Got Me Goin Crazy',72)],-2.)
    return remata(t,'ho',dict(k=0,c=-8,x=-4,h=-16),AG=dict(b=(-5.,.5),p=(-2.5,.5)),SA=dict(c=(.06,.6),p=(.03,.8)))
def si3():
    """Re menor. El disco: «Mapping Emptiness» (Cosmic Analog Ensemble), ocho décimas de semitono más lento para que caiga justo en Re. Un bajo que pregunta y se contesta él solo."""
    d=Vinilo(94719,96.36*2**(-.815/12));t=Mesa('si3','hiphop',d,[(4,'Solo el bajo'),(12,'Primera'),(8,'Se enciende'),(2,'Parón'),(14,'Segunda'),(6,'Ceniza'),(8,'Se enciende'),(10,'Última'),(4,'Solo el bajo')],6,L=-12.)
    t.gira({'b':'bass'},0,4,0,4);t.gira({'x':'drums'},2,2,2,2,lo=900);M={'p':'m','b':'bass','x':'drums'}
    t.gira(M,4,12,16,8);t.gira(M,16,8,8,8);t.gira({'p':'m'},24,2,8,2,[0,1,2,3,0,0,0,None]);t.gira({'b':'bass','x':'drums'},26,14,18,14);t.gira({'p':'m'},28,12,20,12)
    t.gira({'x':'drums','p':'m'},40,6,24,6,[0,1,2,3,0,1,2,3,8,9,10,11,8,9,10,11,0,1,2,3,16,17,18,19]);t.gira({'b':'bass'},42,4,26,4)
    t.gira(M,46,8,8,8);t.gira(M,54,10,24,10);t.gira({'b':'bass'},64,3,0,3);t.pone('p','m',[(67,35,4)]);t.pone('b','bass',[(67,35,2)])
    t.pica('o','m',16,8,8,8,'............9-9- ................ ......9-....9--- ................',v=.9);t.pica('o','m',46,8,8,8,'............9-9- ........9-..9-.. ......9-....9--- ................',v=.9)
    t.filtra('p',[(0,3000),(4,2600),(15.9,2600),(16,17000),(24,1500),(25.9,9000),(28,9000),(40,1100),(45.8,9000),(46,17000)]);
    K=bomb([('sou','Bombo 1',1.,30,None,0),('bit','Bombo 1',.45,70,5000,0)]);C=caj([('so2','Caja 1',1.,170,None,0),('jre','Caja 1',.5,200,None,1)])
    bate_(t,'1 4 7',K,'9.9....6..9..... 9......6.6..9...',C,'....9.......9...',no=[15,39]);bate_(t,'2 6',K,'9.9....6..9..6.. 9......69.6..6..',C,'....9..3....9..2',no=[53]);bate_(t,'5',K,'9...............',C,'............9...')
    t.calla([(15,12,4),(39,8,8),(53,8,8)],['p','b','x'])
    return remata(t,'hh',dict(k=-5,c=-7,x=0,p=0,o=-3),SA=dict(c=(.05,.5),o=(.08,1.2),p=(.07,.7)))
def si4():
    """Do sostenido menor. El disco: «Flight Of Stairs» (Cosmic Analog Ensemble), siete décimas de semitono más lento. El bajo corre escaleras arriba y el resto lo mira."""
    d=Vinilo(94704,97.21*2**(-.73/12));t=Mesa('si4','hiphop',d,[(2,'Cae la ficha'),(12,'Primera'),(8,'Aparece'),(6,'Cortes'),(12,'Segunda'),(2,'Nadie'),(16,'Aparece'),(8,'Solo el bajo'),(4,'Cae la ficha')],1,L=-12.)
    M={'p':'m','b':'bass','x':'drums'};t.gira({'p':'m','x':'drums'},0,2,0,2);t.gira(M,2,12,0,12);t.gira(M,14,8,12,8)
    t.gira(M,22,6,6,2,[0,1,0,1,6,7,6,7]);t.gira(M,28,12,2,10);t.gira({'p':'m'},40,2,14,2);t.gira(M,42,16,12,8);t.gira({'b':'bass','x':'drums'},58,8,4,8);t.gira({'p':'m'},66,4,22,2)
    t.pica('o','m',22,6,14,2,'9--.....9--..... ....9--.....9-9-');t.filtra('p',[(0,900),(2,14000),(39.9,17000),(40,1500),(41.9,12000),(42,17000),(66,9000),(69.8,500)]);t.filtra('o',[(0,5000),(70,5000)],.9)
    K=bomb([('jre','Bombo 1',1.,30,None,0),('so2','Bombo 1',.4,70,5000,0)]);C=caj([('dus','Caja 1',1.,160,None,0),('jaz','Caja 2',.5,300,None,0)])
    bate_(t,'1 4',K,'9....6..9.6..... 9.......9.66....',C,'....9.......9...',no=[13,39]);bate_(t,'2 6',K,'9....6..9.6..... 9..6....9.66..6.',C,'....9..2....9..3',no=[49]);bate_(t,'3',K,'9.......9....... 9.......9..6.6..',C,'....9.......9...');bate_(t,'7',K,'9....6..9.6.....',C,'....9.......9...',vc=.8)
    G='0.6.2.G#4.8 0.8.6.E4.8 1.3.2.F#4.7 1.5.7.C#4.8 2.6.2.G#4.8 2.8.3.B4.8 2.11.5.G#4.7 3.4.10.F#4.7 4.6.2.C#5.9 4.8.6.B4.8 5.3.2.G#4.7 5.5.7.E4.8 6.2.2.F#4.7 6.4.3.G#4.8 6.7.7.C#5.9 7.2.4.B4.7 7.6.9.G#4.7';musico_(t,'g','shi',frase(t,50,G)+frase(t,66,'0.6.2.G#4.8 0.8.6.E4.8 1.3.2.F#4.7 1.5.12.C#4.8 3.0.14.G#3.7'))   # una guitarra de caja por la pastilla, en los ocho compases que quedan sin voz
    t.calla([(13,12,4),(39,8,8),(57,12,4)],['p','b','x'])
    rapea(t,'ritmo',[(2,8,6),(10,8,14),(22,8,32),(30,8,42)],-.5)   # «This Beat»: cuenta cómo sale un ritmo de noche, del sueño a la radio
    return remata(t,'hh',dict(k=-5,c=-7,x=0,p=0,o=-4,g=-5),SA=dict(c=(.05,.5),o=(.08,1.2),p=(.05,.7),g=(.10,1.1)),ec=dict(g=(.12,3,.4)))
if __name__=='__main__':
    for i in sys.argv[1:]:globals()[i]()
