"""nueve.py id… : «más de todo». Tercera tanda de discos tocados por personas: una cancha, una fachada con toldos y una noche en vela. Mismo oficio que siete.py y ocho.py."""
from ocho import *
from scipy.signal import fftconvolve
def ensancha(t,k,g=.3,lo=350,seg=.014,se=7):
    """Un disco grabado en mono, abierto a los lados: lo de los lados es el mismo sonido rebotado en catorce milésimas. Sumado a mono desaparece, así que no cambia nada en un móvil."""
    m=corta(t.T[k].mean(1)[:,None],lo,9000)[:,0];n=int(seg*SR);r=np.random.default_rng(se);h=np.zeros(n);j=r.choice(n,26,replace=False);h[j]=r.choice([-1.,1.],26)*np.exp(-j/n*2.2);h/=np.sqrt((h**2).sum());s=fftconvolve(m,h)[:len(m)]*g;t.T[k]=t.T[k]+np.stack([s,-s],1)
def nc1():
    """Do menor, 99. «Intersecting Lines» (Cosmic Analog Ensemble), un semitono más rápido. Cuatro compases de piano que nunca cambian: aquí se cortan de tres maneras, y en la segunda mitad el bajo lo toca otro y los acordes parecen nuevos."""
    d=Vinilo(94710,93.43*2**(1/12));t=Mesa('nc1','hiphop',d,[(2,'El piano'),(12,'Primera'),(8,'Dado la vuelta'),(2,'Nadie'),(12,'Otro bajo'),(8,'A trozos'),(4,'Piano solo'),(12,'Todo junto'),(8,'La guitarra'),(4,'Se va')],0,L=-12.2)
    P={'p':'piano'};B={'b':'bass'};X=dict(lo=60)
    A=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];V=[8,9,10,11,4,5,6,7,0,1,2,3,12,13,12,13];Q=[0,1,0,1,4,5,6,7,8,9,8,9,14,15,14,15]
    t.gira(P,0,2,0,2);t.gira({**P,**B},2,12,0,4);t.gira({**P,**B},14,8,4,4,V);t.gira(P,22,2,2,2);t.gira(P,24,12,0,4);t.gira(P,36,8,0,4,Q);t.gira(B,36,8,0,4,Q);t.gira(P,44,4,28,4);t.gira({**P,**B},48,12,28,4);t.gira({**P,**B},60,8,4,4,V);t.gira(P,68,4,0,4)
    t.gira({'x':'drums'},2,20,0,16,**X);t.gira({'x':'drums'},24,20,12,16,**X);t.gira({'x':'drums'},48,20,8,20,**X)
    t.pica('o','piano',14,8,0,4,'................ ............9-9- ................ ......9--.9-9---',v=.8);t.pica('o','piano',36,8,4,4,'..9--.9---...... ........9-..9--- ................ ....9--.9---9-9-',v=.9);t.pica('o','piano',52,8,0,4,'................ ................ ................ ........9-9-9---',v=.8)
    t.gira({'s':'other'},24,12,12,4);t.gira({'s':'guitar'},48,12,16,10)
    # el otro bajo: las notas largas que pide el acorde, no las del disco
    L='0.0.3.Eb2.9 0.3,5.2.Eb2.6 0.8.3.G1.8 0.11.4.Bb1.7 1.0.3.G1.9 1.6.2.Bb1.6 1.8.5.C2.9 1.14.2.D2.6 2.0.3.Eb2.9 2.6.2.D2.6 2.8.3.G1.8 2.12.3.F1.7 3.0.5.G1.9 3.6.2.G1.6 3.8.3.C2.8 3.11.2.Bb1.7 3.14.2.D2.6'
    y=corta(musico('ngr').toca(frase(t,24,L)+frase(t,28,L)+frase(t,32,L),t.n,.04,0.),34,1500);z=niv2(t.T['b'][:int(t.t(14)*SR)]);t.T['b']+=y*dB(z+1.-niv2(y))
    t.filtra('p',[(0,700),(1.9,2600),(2,4200),(13.9,9000),(14,17000),(21.9,17000),(22,800),(23.8,7000),(24,17000),(43.9,17000),(44,1300),(47.8,9000),(48,17000),(68,9000),(71.8,450)]);t.filtra('o',[(0,6500),(72,6500)],.9);t.filtra('b',[(0,15000),(72,15000)],.9)
    K=bomb([('jre','Bombo 1',1.,30,None,0),('dus','Bombo 2',.45,65,5000,0)]);C=caj([('dus','Caja 1',1.,160,None,0),('so2','Caja 1',.5,280,None,1)])
    bate_(t,'1',K,'9.......7.6..... 9......6..6..... 9.......7.6..... 9..6....7.6...5.',C,'....9.......9...',no=[13]);bate_(t,'2 5',K,'9..6......6..... 9......6..6...6. 9..6......6..... 9......66.6.....',C,'....9.......9... ....9..2....9..3',no=[21,43]);bate_(t,'4 7',K,'9.......7.6..... 9......6..6...5. 9..6....7.6..... 9......6..6..66.',C,'....9.......9... ....9.......9..3',no=[35,59]);bate_(t,'8',K,'9..6......6..... 9......6..6.....',C,'....9.......9...')
    t.calla([(13,12,4),(21,8,8),(35,12,4),(43,8,8),(59,12,4),(67,12,4)],['p','b','x','o','s'])
    G='0.6.2.G4.8 0.8.5.Bb4.8 0.14.6.C5.9 1.6.8.Bb4.8 2.4.3.G4.7 2.7.3.F4.7 2.10.8.Eb4.8 3.6.10.D4.7 4.6.2.G4.8 4.8.4.Bb4.8 4.12.8.D5.9 5.6.4.C5.8 5.10.8.Bb4.8 6.4.4.G4.7 6.8.4.F4.7 6.12.6.Eb4.7 7.4.12.C4.8'
    musico_(t,'g','shi',frase(t,60,G)+frase(t,68,'0.6.2.G4.7 0.8.5.Bb4.7 0.14.10.C5.8 2.4.3.Bb4.6 2.7.16.G4.7'))
    return remata(t,'hh',dict(k=-4,c=-6,x=0,p=0,o=-5,s=-9,g=-3),SA=dict(c=(.05,.5),o=(.09,1.2),p=(.03,.7),g=(.10,1.2),s=(.06,1.)),ec=dict(g=(.12,3,.4),o=(.10,3,.3)),peso=dict(d=-3.,b=-7.6,m=-5.6))
def nc2():
    """Do menor, 124. «New City Ants» (Cosmic Analog Ensemble), un disco de funk tres semitonos más rápido. El piano, el bajo y los platos son suyos; el bombo es nuestro, a negras y afinado a la quinta, y eso lo convierte en house."""
    from suelo import son
    d=Vinilo(94702,104.*2**(3/12));t=Mesa('nc2','house',d,[(8,'Las cuatro de la tarde'),(8,'Asoma el piano'),(16,'Entra el bajo'),(8,'Medio compás'),(12,'La guitarra'),(4,'Pasa una nube'),(16,'A pleno sol'),(8,'Solo el bajo'),(4,'Se recoge')],0,L=-12.6)
    P={'p':'m'};B={'b':'bass'};X=dict(lo=170);V=[0,1,2,3,0,1,2,3,8,9,10,11,8,9,14,15];W=[0,1,0,1,4,5,6,7,8,9,8,9,12,13,14,15]
    t.gira({'x':'drums'},0,52,0,16,**X);t.gira({'x':'drums'},56,24,20,16,**X);t.gira({'x':'drums'},80,4,4,4,**X)
    t.gira(P,4,4,12,4);t.gira(P,8,8,0,8);t.gira(P,16,16,4,16);t.gira(P,32,8,8,4,V);t.gira(P,40,12,20,12);t.gira(P,52,4,0,4);t.gira(P,56,16,36,12);t.gira(P,80,4,48,4)
    t.gira(B,16,16,4,16);t.gira(B,32,8,8,4,V);t.gira(B,40,12,20,12);t.gira(B,56,8,36,8);t.gira(B,64,8,44,4,W);t.gira(B,72,8,28,8)
    t.pica('o','m',32,8,4,4,'..9-..9-..9-..9- ..9-..9-..9-.... ..9-..9-..9-..9- ..9-..9--.9---9-',v=.8);t.pica('o','m',60,12,0,4,'................ ......9-..9-.... ................ ..9-..9-..9-9-9-',v=.8)
    t.pica('o','m',76,4,8,4,'..9-.......9-... ................ ..9-.......9-... ..........9--...',v=.7)
    t.filtra('p',[(0,300),(8,500),(15.9,4200),(16,8000),(31.9,17000),(52,17000),(52.1,700),(55.8,8000),(56,17000),(80,9000),(83.8,350)]);t.filtra('o',[(0,5500),(40,5500),(60,7000),(72,7000),(76,2600),(84,1200)],1.)
    K=bomb([('909','Bombo 2',1.,28,None,0),('dhb','Bombo 1',.4,60,3000,0)]);K=son(K,0,(7,),40,90);C=caj([('dha','Caja 1',1.,170,None,0),('jmx','Palmas 2',.35,320,None,0)])
    bate_(t,'0 2 4 6',K,PUM*3+'9...9...9..79...',C,'................',no=[31,51]);bate_(t,'1 3',K,PUM,C,'................',no=[15]);bate_(t,'7',K,PUM,C,'................');bate_(t,'2 4 6',K,'................',C,'....9.......9... ....9.......9..3',vc=.75)
    t.pega('h',seco('909','Abierto',3000,9000,130),'..8...8...8...8.','2 4 6',.5,.1,lista=t.LH,hum=.03);t.pega('x',seco('cng','Conga',120,5000,260),'................ ......6..7......','2 3 4 6',.25,-.3,hum=.04) if 'x' in t.T else None
    t.calla([(15,8,8),(31,12,4),(51,8,8),(71,12,4)],['p','b','o'])
    G='0.3.2.G4.8 0.6.3.Bb4.8 0.10.5.C5.9 1.6.2.Bb4.7 1.8.6.G4.8 2.3.2.F4.7 2.6.3.G4.8 2.10.5.Bb4.8 3.2.3.G4.7 3.6.8.Eb4.8';G2='0.3.2.G4.8 0.6.3.Bb4.8 0.10.5.D5.9 1.6.2.C5.8 1.8.6.Bb4.8 2.3.2.C5.8 2.6.3.Bb4.7 2.10.5.G4.8 3.2.3.F4.7 3.6.8.G4.8'
    musico_(t,'g','shi',frase(t,40,G)+frase(t,44,G2)+frase(t,48,G)+frase(t,64,G2)+frase(t,68,G))
    t.T['b']=np.roll(t.T['b'],-int(.010*SR),0)   # el bajista del disco va un pelo por detrás: con bombo a negras se nota
    t.T['p']=campana(t.T['p'],900,-2.5,.9);ensancha(t,'p',.42);ensancha(t,'x',.3,500,se=8);ensancha(t,'o',.5,se=9)
    return remata(t,'ho',dict(k=0,c=-9,x=-4,h=-15,p=0,o=-5,g=-4),AG=dict(b=(-6.,.5),p=(-3.,.5),o=(-3.,.5)),SA=dict(c=(.06,.6),o=(.12,1.6),g=(.12,1.4),p=(.03,.8)),ec=dict(o=(.12,3,.45),g=(.12,3,.4)),peso=dict(d=-2.4,b=-6.6,m=-6.6))
def nc3():
    """El encargo (Frank Dukes, Coltrane, 140, lofi), otra vez desde cero y ahora con un disco. Si bemol dórico, 142 contado a medio tiempo. «No Map Territories» (Cosmic Analog Ensemble), cuatro semitonos más lento: dos acordes que se miran, como en «Impressions», y todo lo que pasa pasa encima."""
    d=Vinilo(94689,89.44*2**(-4/12));t=Mesa('nc3','lofi',d,[(2,'El flexo'),(10,'Dos acordes'),(8,'Alguien habla'),(2,'Nadie'),(8,'A trozos'),(8,'La guitarra'),(2,'Se para'),(8,'Todos despiertos'),(4,'Se apaga')],10,L=-12.8)
    M={'p':'m','b':'bass'};X=dict(lo=230);t.gira({'x':'drums'},2,18,8,18,**X);t.gira({'x':'drums'},22,16,26,16,**X);t.gira({'x':'drums'},40,8,10,8,**X)   # la caja y los platos son del disco; su bombo pega dos veces seguidas y embarra, así que el bombo es nuestro
    t.gira({'p':'m'},0,2,0,2);t.gira(M,2,10,0,10);t.gira(M,12,8,38,8);t.gira({'p':'m'},20,2,8,2)
    t.gira(M,22,8,22,8,[0,1,2,3,4,5,4,5,8,9,10,11,14,15,14,14,16,17,18,19,20,21,22,23,24,25,24,25,30,31,30,30]);t.pica('o','m',22,8,40,4,'................ ........9-..9--- ................ ......9--.9-9---',v=.9)
    t.gira(M,30,8,14,8);t.gira({'p':'m'},38,2,30,2);t.gira(M,40,8,30,8);t.gira({'p':'m','b':'bass'},48,4,46,4);t.pica('o','m',40,8,10,4,'................ ............9--- ................ ........9---9---',v=.7)
    t.filtra('p',[(0,600),(1.9,2200),(2,3600),(11.9,7500),(12,17000),(19.9,17000),(20,900),(21.8,5000),(22,17000),(37.9,17000),(38,700),(39.8,6000),(40,17000),(48,9000),(51.8,400)]);t.filtra('o',[(0,5200),(52,5200)],.9);t.T['p']=campana(t.T['p'],900,-2.,.9)
    # la batería: la del disco manda, y debajo un bombo de ahora, hondo, con el platillo a 140
    K=bomb([('so2','Bombo 1',1.,28,None,0),('bit','Bombo 1',.5,60,4000,0)]);C=caj([('sou','Caja 1',1.,170,None,0),('jaz','Caja 2',.5,280,None,0)])
    bate_(t,'1 5',K,'9.....6...9..... 9.....6...9...5.',C,'....9.......9...',no=[11],vc=.85);bate_(t,'2 7',K,'9.....6...9..... 9..5..6...9..6..',C,'....9.......9... ....9..2....9..3',no=[19,47],vc=.9);bate_(t,'4',K,'9.........9..... 9..6......9...6.',C,'....9.......9..2',vc=.85)
    t.pega('h',seco('esc','Charles 1',3200,8500,60),'5.3.5.3.5.3.5.34 5.3.5.3.5.345.3.','2 4 5 7',.5,.22,lista=t.LH,hum=.08)
    t.calla([(11,12,4),(19,8,8),(29,12,4),(37,8,8),(47,12,4)],['p','b','x','o','h'])
    G='0.4.4.F4.7 0.8.7.Ab4.8 1.2.10.Bb4.9 2.4.3.Db5.8 2.7.3.C5.7 2.10.9.Ab4.8 3.8.7.F4.7 4.4.3.Eb4.7 4.7.3.F4.8 4.10.10.Ab4.8 5.8.3.Bb4.7 5.11.8.C5.8 6.4.4.Db5.9 6.8.4.C5.8 6.12.4.Ab4.7 7.2.14.Bb4.9'
    G2='0.6.2.Bb4.7 0.8.8.Db5.9 1.4.3.C5.8 1.7.8.Ab4.7 2.6.2.F4.7 2.8.10.Ab4.8 3.10.6.G4.7 4.6.2.F4.7 4.8.4.Ab4.8 4.12.8.Bb4.8 5.10.6.Ab4.7 6.4.4.F4.7 6.8.6.Eb4.7 7.0.14.F4.8'
    musico_(t,'g','sha',frase(t,30,G)+frase(t,40,G2)+frase(t,48,'0.4.4.F4.6 0.8.7.Ab4.7 1.2.12.Bb4.7 2.8.20.F4.6'))
    t.T['x']=doma(t.T['x'],9.)
    return remata(t,'hh',dict(k=1,c=-4,h=-15,x=0,p=0,o=-5,g=-2),SA=dict(c=(.06,.7),o=(.12,1.6),g=(.13,1.6),p=(.04,.9)),ec=dict(g=(.13,3,.4)),peso=dict(d=-3.3,b=-6.6,m=-5.2))
if __name__=='__main__':
    for i in sys.argv[1:]:globals()[i]()
