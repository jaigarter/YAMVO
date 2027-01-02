"""ocho.py id… : la segunda tanda de discos de verdad. Mismo oficio que siete.py; lo que cambia es la norma: ninguna vuelta del disco se pone dos veces seguidas igual, y cada canción guarda una parte que solo suena una vez."""
from siete import *
def oc1():
    """Si bemol menor. El disco: «Positive Space» (Cosmic Analog Ensemble), un semitono más rápido. Un bajo que baja de medio en medio tono y una guitarra que no llega hasta el compás 36."""
    d=Vinilo(94692,94.06*2**((1-.02)/12));t=Mesa('oc1','hiphop',d,[(2,'Aguja'),(12,'Primera'),(8,'Cortes'),(2,'Solo el bajo'),(12,'Segunda'),(8,'La guitarra'),(4,'Sin batería'),(12,'Tercera'),(12,'Todo junto'),(4,'Se va')],10,L=-12.4)
    M={'p':'m','b':'bass','x':'drums'}
    t.gira({'p':'m'},0,2,8,2);t.gira(M,2,12,0,12);t.gira(M,14,8,8,8,[0,1,2,3,4,5,2,3,8,9,10,11,8,9,14,15,16,17,18,19,16,17,22,23,24,25,26,27,28,28,30,31]);t.gira({'b':'bass','x':'drums'},22,2,18,2);t.gira(M,24,12,18,12)
    t.gira(M,36,8,37,8);t.gira({'p':'m'},44,4,30,4);t.gira(M,48,12,26,10);t.gira(M,60,12,38,12);t.gira({'p':'m','b':'bass'},72,4,48,4)
    t.pica('o','m',14,8,10,4,'................ ............9-9- ......9--..9---- ................ ....9--.....9-9- ................ ........9-9-9--- ................',v=.9);t.pica('o','m',60,12,40,4,'................ ........9-..9--- ................ ......9-9-..9-9-',v=.8)
    t.filtra('p',[(0,700),(1.9,2600),(2,2800),(13.9,5200),(14,17000),(35.9,17000),(36,17000),(44,1100),(47.8,8000),(48,17000),(72,9000),(75.8,450)]);t.filtra('o',[(0,6000),(76,6000)],.9)
    K=bomb([('so2','Bombo 1',1.,30,None,0),('sou','Bombo 1',.5,65,5000,0)]);C=caj([('so2','Caja 1',1.,150,None,1),('dus','Caja 1',.5,250,None,0)])
    bate_(t,'1 4',K,'9....7.8.....7.. 9....8......6...',C,'....9.......9...',no=[13,35]);bate_(t,'2 5',K,'9....7.8.....7.. 9..5.8......6.6.',C,'....9..2....9..3',no=[21]);bate_(t,'7 8',K,'9....7.8..5..7.. 9....8....6.6... 9....7.8.....7.. 9..6.8......7.6.',C,'....9.......9... ....9..2....9..3',no=[59])
    t.calla([(13,12,4),(21,8,8),(35,12,4),(59,8,8)],['p','b','x'])
    return remata(t,'hh',dict(k=-5,c=-7,x=0,p=0,o=-4),SA=dict(c=(.05,.5),o=(.09,1.3),p=(.04,.7)),peso=dict(d=-3.1,b=-7.6,m=-5.4))
def oc2():
    """Do menor. Dos discos del mismo músico, «Aluminium Cedar» y «Astronauts On Earth», los dos tonos arriba que les daba el plato a 105. A la mitad se cambia el disco y la canción ya no vuelve a ser la misma."""
    A=Vinilo(94700,93.70*2**(2/12));B=Vinilo(94691,A.bpm);t=Mesa('oc2','hiphop',A,[(2,'Aguja'),(12,'El piano'),(8,'La melodía'),(2,'Nadie'),(10,'Más cortado'),(8,'La melodía'),(2,'Se para el plato'),(16,'El otro disco'),(4,'Solo el bajo'),(12,'Se abre'),(4,'Vuelve el primero')],0,L=-12.4)
    M={'p':'piano','b':'bass','x':'drums'}
    t.gira({'p':'piano'},0,2,0,2);t.gira(M,2,12,0,12);t.gira(M,14,8,12,8);t.gira({'o':'other'},14,8,12,8);t.gira({'p':'piano'},22,2,2,2)
    t.gira(M,24,10,20,10,[0,1,2,3,4,5,6,7,8,9,10,11,12,13,0,1,16,17,18,19,20,21,20,21,24,25,26,27,24,25,30,31,32,33,34,35,36,37,0,1]);t.gira(M,34,8,44,8);t.gira({'o':'other'},34,8,44,8)
    t.pica('o','other',24,10,12,8,'................ ............9-9- ................ ......9---..9--- ................ ............9--- ................ ....9-----..9-9- ................ ................',v=.9)
    t.gira({'p':'piano','b':'bass'},42,2,2,2)
    K=bomb([('jre','Bombo 1',1.,30,None,0),('so2','Bombo 1',.45,70,5000,0)]);C=caj([('sou','Caja 1',1.,170,None,1),('dus','Caja 1',.5,240,None,0)])
    bate_(t,'1',K,'9.......9....... 9.......9.7..... 9.......9..6.... 9..6....8.......',C,'....9.......9...',no=[13]);bate_(t,'2 5',K,'9.......9....... 9..5....9.7..... 9.......9..6.... 9..6....8.....6.',C,'....9.......9... ....9..2....9..3',no=[21,41]);bate_(t,'4',K,'9.......9..6.... 9..5....9.7.....',C,'....9..2....9... ....9.......9..3')
    t.D_=B;N={'p':'m','b':'bass','x':'drums'};m=dict(d=B)
    t.gira(N,44,16,4,16,**m);t.gira({'b':'bass','x':'drums'},60,4,32,4,**m);t.gira(N,64,12,20,12,**m);t.pica('o','m',64,12,24,4,'................ ............9-9- ................ ........9--.9---',v=.7,**m)
    K2=bomb([('so2','Bombo 1',1.,30,None,0),('sou','Bombo 1',.45,65,5000,0)]);C2=caj([('jaz','Caja 2',1.,260,None,0),('so2','Caja 1',.6,140,None,0)])
    bate_(t,'7',K2,'9.....8...7..... 9.....7......... 9....6.8...7.... 9.....8....7....',C2,'....9.......9... ....9.......9..2',no=[59]);bate_(t,'9',K2,'9.....8...7...6. 9.....7.......5. 9....6.8...7.... 9..5..8....7..6.',C2,'....9..2....9... ....9.......9.23',no=[75]);bate_(t,'8',K2,'9.....8...7.....',C2,'....9.......9...',vc=.8)
    t.D_=A;t.gira({'p':'piano','o':'other'},76,4,28,4)
    t.filtra('p',[(0,600),(1.9,2400),(2,3400),(13.9,7000),(14,17000),(21.9,17000),(22,900),(23.8,6000),(24,17000),(42,9000),(43.9,350),(44,17000),(63.9,17000),(64,17000),(76,9000),(79.8,450)]);t.filtra('o',[(0,7000),(76,7000),(79.8,700)],.9)
    t.calla([(13,12,4),(21,8,8),(33,12,4),(43,12,4),(59,8,8),(75,12,4)],['p','b','x','o'])
    return remata(t,'hh',dict(k=-5,c=-7,x=0,p=0,o=-3),SA=dict(c=(.05,.5),o=(.09,1.2),p=(.03,.6)),peso=dict(d=-2.9,b=-7.6,m=-5.6))
def oc3():
    """La menor, 140 a medio tiempo. El encargo otra vez (Frank Dukes, Coltrane, 140, lofi), desde cero: los acordes bajan de tercera en tercera mayor, como en Giant Steps pero en menor y sin correr, y vuelven solos. Guitarra de caja, Rhodes, contrabajo, escobillas y un saxo que solo habla una vez."""
    from casatec import suena,bajo_,cede,toca_,NN12
    t=Tema('oc3','lofi',140,9,[(4,'Alguien enciende'),(16,'El Rhodes y las escobillas'),(16,'La guitarra'),(8,'Medio vacío'),(16,'El saxo'),(4,'Nadie'),(16,'Los cuatro'),(8,'La guitarra sola')],ref=55.,sw=.54,L=-14.2)
    A=['A2 / G3 C4 E4 B4','A2 / G3 C4 E4','F2 / Ab3 C4 Eb4 G4','F2 / Ab3 C4 Eb4','C#3 / G#3 B3 E4 D#4','C#3 / G#3 B3 E4','E2 / G#3 B3 D4','E2 / G3 B3 D4'];A[4]='C#3 / G#3 B3 E4 F#4'.replace(' F#4','')
    B=['A2 / G3 C4 E4 B4','A2 / G3 C4 E4','D2 / F3 A3 C4 E4','D2 / F3 A3 C4','B2 / F3 A3 D4','B2 / F3 A3 D4','E2 / G#3 B3 D4','E2 / G#3 B3 D4'];P=A+B
    M1='0.4.4.E4.7 0.8.6.A4.8 1.0.10.C5.9 1.12.4.B4.6 2.0.8.C5.8 2.10.6.Ab4.7 3.2.12.F4.7 4.0.6.G#4.8 4.8.8.B4.8 5.2.6.E5.9 5.10.6.C#5.7 6.0.10.B4.8 6.12.4.D5.6 7.0.14.B4.7 '
    M2='8.4.4.C5.8 8.8.6.E5.9 9.0.12.D5.8 10.0.8.F5.9 10.10.6.C5.7 11.2.12.A4.7 12.0.6.D5.8 12.8.8.B4.8 13.2.12.F4.7 14.0.8.E4.7 14.10.6.G#4.8 15.2.12.B4.8'
    M3='0.8.4.A4.7 0.12.4.C5.8 1.0.14.E5.9 2.4.6.Eb5.8 2.12.4.C5.7 3.0.14.Ab4.8 4.4.4.G#4.7 4.8.6.C#5.8 5.0.12.E5.9 6.4.6.D5.8 6.12.4.B4.7 7.0.14.G#4.8 8.6.4.A4.7 8.10.6.B4.7 9.0.12.C5.8 10.2.6.A4.7 10.8.8.F5.9 11.2.12.E5.8 12.2.6.D5.8 12.10.6.A4.7 13.0.14.B4.8 14.4.4.G#4.7 14.8.8.D5.8 15.2.12.B4.6'
    ME=t.notas(M1+M2,'2',16,.78)+t.notas(M3,'6',16,.8)+t.notas(M1,'7',8,.66)
    SX='0.6.10.C5.8 1.0.4.B4.6 1.4.10.A4.7 3.0.6.Ab4.7 3.6.8.C5.7 4.4.12.E5.8 5.2.4.D#5.5 5.6.10.C#5.7 7.0.14.B4.7 8.4.6.A4.7 8.10.6.C5.8 9.0.14.E5.8 10.4.6.D5.7 10.10.14.F5.8 12.4.12.D5.7 13.0.12.B4.7 14.4.6.G#4.7 14.10.20.B4.7'
    SA_=t.notas(SX,'4',16,.72)
    li=[]   # el contrabajo: dos dibujos que se turnan, y el segundo compás de cada acorde camina hacia el siguiente
    R=['A1','F1','C#2','E1','A1','D2','B1','E1'];T3=[3,3,3,4,3,3,3,4];Q5=[7,7,7,7,7,7,6,7]
    for c,r in enumerate(R):
        s_=NT(R[(c+1)%8]);n=NT(r);pa=s_-1 if s_-1!=n else s_+1;nn=lambda m:NN12('C0',m-12);a,b=c*2,c*2+1
        li+=[f'{a}.0.7.{nn(n)}.9',f'{a}.10.5.{nn(n+Q5[c])}.7']+([f'{b}.0.5.{nn(n)}.8',f'{b}.6.5.{nn(n+T3[c])}.6',f'{b}.12.3,5.{nn(n+Q5[c])}.7'] if c%2 else [f'{b}.2.6.{nn(n+12)}.7',f'{b}.10.5.{nn(n+Q5[c])}.7'])
    BJ=t.notas(' '.join(li),'1 2 4 6',16,.85)+t.notas(' '.join(x for x in li if int(x.split('.')[0])<8 and x.split('.')[1]=='0'),'3',8,.7);bajo_(t,'cjz',BJ,hi=1100,sub=.35)
    N=toca_(t,'0',P[:4],['0:14'],.55)+toca_(t,'1',P,['0:6 10:5','4:3 8:7','0:10 14:2','6:9'],.68)+toca_(t,'2',P,['0:9','8:7','2:5 10:5','6:9'],.56)+toca_(t,'3',P,['0:15','12:3'],.6)+toca_(t,'4',P,['0:6 8:6','4:10','0:4 6:3 12:3','4:3 10:5'],.56)+toca_(t,'5',P[4:8],['0:15'],.55)+toca_(t,'6',P,['0:6 10:5','4:3 8:7','2:5 10:5','4:10'],.58)
    N=cede(N,ME,SA_,BJ);suena(t,'p','sui',N,[(0,.25),(4,.6),(20,.45),(36,.7),(44,.5),(60,.25),(63.8,.8),(64,.6),(84,.5)],lo=130,hi=6500,sol=.12,ancho=1.15,tono='acorde')
    suena(t,'g','shi',ME,[(0,.7),(84,.7)],lo=150,hi=6500,sol=.15);suena(t,'o','wsx',SA_,[(0,.55),(60,.62)],lo=160,hi=5200,sol=.1)
    K=capas([('esc','Bombo de piel',1.,30,6000,0),('so2','Bombo 1',.45,35,2500,0)]);C=capas([('esc','Escobilla fuerte',1.,160,None,0),('dus','Caja 1',.35,200,7000,0)])
    bate_(t,'1',K,'9.........6..... 9.....7.........',C,'........9....... ........9......2');bate_(t,'2 4',K,'9.........6..... 9.....7.....5... 9.........6..... 9..5..7.........',C,'........9....... ........9..2.... ........9....... ........9.....23',no=[35]);bate_(t,'6',K,'9.....7...6..... 9.........6..5.. 9.....7......... 9..5......7..5.',C,'........9..2.... ........9......2 ........9....2.. ........9..2..23')
    t.pega('h',seco('esc','Charles 1',3500,None,70),'6...5...6...5..3 6...5..36...5...','1 2 4 6',.55,.2,lista=t.LH,hum=.1);t.pega('h',seco('esc','Arrastre corto',900,9000,240),'....6.......6... ....6.......6.4.','1 2 4 6',.6,-.2,hum=.1);t.pega('h',seco('esc','Plato de acompañar',1500,9000,700),'7...........5... ....6...........','4 6',.5,.35,hum=.1);t.pega('h',seco('esc','Charles pie',3000,None,90),'....6.......6...','3',.7,0,lista=t.LH)
    t.pega('x',seco('pie','Cajón grave',50,2500,260),'..............6. ................','2 6',.5,-.25);t.pega('x',seco('pie','Golpe seco',300,7000,120),'...........5.... ......4.........','4 6',.45,.35)
    t.T['k']=doma(t.T['k'],8.);t.T['c']=doma(t.T['c'],8.)   # los picos de la piel y la escobilla, antes de la mezcla: así el limitador no aplasta nada
    return t.cierra(dict(b=-4.5,p=-6.5,g=-7.5,o=-7.5,c=-3.5,h=-15,x=-14),dict(b=(3,.35),p=(1.5,.3)),dict(p=(.10,1.3),g=(.14,1.4),o=(.24,1.9),c=(.10,.8),h=(.05,.7),x=(.10,.8)),ec=dict(g=(.10,6,.4),o=(.10,6,.4)))
if __name__=='__main__':
    for i in sys.argv[1:]:globals()[i]()
