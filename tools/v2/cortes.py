"""cortes.py id… : las canciones hechas con discos (mpc.py). Cada una sigue la manera de trabajar de alguien; ninguna usa una melodía suya: los discos se grabaron para esto."""
from mpc import *
# ---- cajas y bombos apilados, como hacían ellos: uno pone el golpe, otro el cuerpo y otro el aire
# (elegidos midiendo cuáles se parecen más a los golpes de cada referencia: color y duración)
BO=dict(seco=[('bit','Bombo 1',1.,30,None,0),('so2','Bombo 1',.6,80,5000,0)],gordo=[('dhb','Bombo 2',1.,28,None,0),('cha','Bombo 1',.5,100,6000,0)],tapado=[('so2','Bombo 3',1.,28,3500,0),('vin','Bombo 3',.5,80,3500,0)],polvo=[('so2','Bombo 2',1.,30,None,0),('dus','Bombo 2',.6,60,6000,0)],
    casa=[('jmx','Bombo 2',1.,28,None,0),('jak','Bombo 1',.4,120,7000,0)],disco=[('dha','Bombo 3',1.,28,None,0),('vin','Bombo 2',.5,100,6000,0)],hondo=[('rrb','Bombo 2',1.,28,None,0),('909','Bombo 2',.35,150,7000,0)],garaje=[('jak','Bombo 1',1.,28,None,0),('909','Bombo 2',.5,90,7000,0)])
CJ=dict(crujido=[('jre','Caja 1',1.,140,None,0),('jmx','Caja 3',.7,170,None,0),('h90','Caja 2',.3,900,None,0)],madera=[('tr8','Caja 2',1.,130,None,0),('rho','Caja 3',.7,200,None,0),('sua','Aro 2',.5,300,None,0)],gorda=[('sou','Caja 1',1.,120,None,-1),('909','Caja 3',.6,200,None,0),('sua','Palmas 3',.3,600,11000,0)],seca=[('jre','Caja 2',1.,140,None,0),('808','Caja 3',.7,180,None,0),('dus','Caja 2',.4,900,None,0)],pellizco=[('so2','Caja 1',1.,150,None,0),('sua','Palmas 3',.55,500,None,0),('jmx','Caja 2',.4,200,None,0)],
    aro=[('jre','Aro',1.,250,11000,0),('sua','Aro 2',.6,300,None,0)],garage=[('jak','Caja 1',1.,160,None,0),('909','Caja 2',.4,180,None,0)],chasca=[('sua','Palmas 3',1.,300,None,0),('808','Caja 1',.45,180,None,0)],palma=[('909','Palmas',1.,500,None,0),('rho','Palmas 1',.6,400,11000,0)])
def caja_(cj,ms=260):
    y=capas(CJ[cj],ms);return y if cj in('aro','palma') else estante(campana(y,210,-3,.9),5000,1.5)
def golpes(t,q,bo,ka,cj,kc,ch,kh,no=(),vh=.6,pan=.2,ab=None,dur=230,sv=1.15):
    """bo/cj: nombres de arriba; ka, kc, kh: dieciséis casillas por compás. ch: (kit, golpe, ms)."""
    s_=[(c,None) for c in no];K=cuerpo(capas(BO[bo]),grave_de(t.key),dur,sv);t.bombo(K,ka,q,no=s_);C=caja_(cj);t.pega('c',C,kc,q,.9,no=no,lista=t.LC,hum=.03);t.pega('h',seco(ch[0],ch[1],3500,None,ch[2]),kh,q,vh,pan,no=no,lista=t.LH,hum=.07)
    if ab:t.pega('h',seco(ab[0],ab[1],3000,None,ab[2]),ab[3],q,vh*.8,pan,no=no,hum=.05)
def redob(t,c,cj='crujido',pat='............5.79'):t.pega('c',caja_(cj,200),pat,[c],.8,lista=t.LC)
def fin(t,s=0,x=0,b=0,AG=None,SA=None,ec=None,aire=8,**kw):
    """El volumen de cada cosa, el de los discos medidos: batería delante, bajo pegado a ella y el sample detrás. s, x, b: retoques en dB."""
    P=lambda v:20*np.log10(np.percentile(np.abs(v).max(1),99.93)+1e-9);t.T['k']=doma(t.T['k'],6. if t.est=='house' else 7.5);tk=P(t.T['k'])-niv2(t.T['k']);O=dict(b=-4.5+b,p=-10.+s,g=-11.+s,o=-11.+s,s=-13.+s);D_=dict(c=0.,h=-15.5,x=-10.+x);D_.update({k:kw.pop(k) for k in 'chx' if k in kw});O.update(kw)
    for k in t.T:   # la primera nota entra en 3 ms: el corte del disco puede empezar a media onda
        if k not in 'kd' and len(t.T[k])>140:q=np.linspace(0,1,132);t.T[k][:132]*=q if t.T[k].ndim==1 else q[:,None]
    for k in 'pgo':   # un sample oscuro se abre un poco arriba (nunca más de 8 dB) para que se oiga claro detrás de la batería
        if k in t.T and np.abs(t.T[k]).max()>1e-6:
            e=lambda a,b:10*np.log10(np.mean(corta(t.T[k],a,b)**2)+1e-12);r=e(1000,4000)-e(250,1000);q=float(np.clip(-7.5-r,0,aire))
            if q>.5:t.T[k]=estante(t.T[k],1700,q)
    for k,m in(('b',8.),('p',11.),('g',11.),('o',11.),('s',12.)):
        if k in t.T:t.T[k]=doma(t.T[k],m)
    for k,d in D_.items():   # los golpes se igualan por su pegada, no por su media
        if k in t.T:t.T[k]=limita(t.T[k],P(t.T[k])+1.,.05)[0];O[k]=niv2(t.T[k])-P(t.T[k])+tk+d
    return t.cierra(O,AG or HUE,SA or dict(p=(.05,.9),c=(.09,.45)),ec=ec)
HUE=dict(b=(2.5,.3),p=(1.2,.3),g=(1.,.3),r=(1.5,.3))
def sn1():
    """Portal 41. Piano oscuro, batería dura y poco más. El sample es uno, pero cada ocho compases se corta de otra manera."""
    d=Disco('pn1-1',2);b1=Disco('br1-1');t=Cinta('sn1','hiphop',d,[(4,'La escalera'),(8,'Primera'),(4,'Cortes'),(12,'Segunda'),(4,'Sin batería'),(4,'Cortes'),(12,'Tercera'),(4,'Cortes'),(6,'La puerta')],sw=.55,L=-12.)
    L4=lambda a,n,s=4:[(a+k*4,s+(k%4)*4,min(16,(n-k*4)*4)) for k in range((n+3)//4)]
    t.corta('p',d,[(0,0,12),(3,2.5,4)],0)
    for a,n in((4,8),(16,12),(36,12)):t.corta('p',d,L4(a,n))
    H=[(0,4,1.5),(.375,4,1.),(.625,4.5,1.5),(1,5,1.5),(1.375,5,1.),(1.625,5.5,1.5),(2,6,1.5),(2.375,6.25,1.),(2.625,6.5,1.5),(3,7,1.),(3.25,7.,1.),(3.5,7.5,2)]
    for a in(12,32,48):t.corta('p',d,[(a+x,y,n) for x,y,n in H])
    t.corta('p',d,[(28,0,12),(31,6,4)],0);t.corta('p',d,[(52,4,16),(56,3,4)]);t.bajo()
    t.filtra('p',[(0,700),(3.9,2600),(4,2300),(11.9,2300),(12,9000),(15.9,9000),(16,2600),(24,5000),(27.9,5000),(28,900),(31.5,6000),(32,11000),(35.9,11000),(36,3500),(47.9,7000),(48,11000),(52,8000),(58,500)])
    golpes(t,'1','gordo','9......5..9..... 9.....7...9..6..','crujido','....9.......9...',('dus','Charles 1',60),'7.5.7.5.7.5.7.57')
    golpes(t,'2 5 7','gordo','9..6....9.6..... 9......69.9.....','crujido','....9..3....9..4',('dus','Charles 1',60),'7.5.7.5.7.5.7.5.',ab=('dus','Abierto',150,'..............6.'))
    golpes(t,'3 6','gordo','9......5..9..... 9..7..7...9..6.. 9......5..9..... 9.6....7..9.....','crujido','....9.......9..3',('dus','Charles 1',60),'7.5.7.5.7.5.7.57',no=[27])
    t.rotura(b1,'1 3 6',.8);redob(t,27,'crujido','9.7.9.7.8.8.9999');t.calla([(11,12,4),(19,8,2),(23,12,4),(39,14,2),(43,8,8)],['p','b'])
    return fin(t)
PUM='9...9...9...9...'
def casa(t,q,bo='casa',cj='garage',cl='....9.......9...',ch=('jak','Charles 1',45),kh='5.7.5.7657.5.7.6',ab=('jak','Abierto',170),ka='..8...8...8...8.',vh=.55,sh=None,no=(),dur=190,sv=1.05,k=PUM,cajas=1):
    """La batería de house: bombo a negras, caja o palma en dos y cuatro, el plato abierto entre medias y semicorcheas que bailan."""
    if k:t.bombo(cuerpo(capas(BO[bo]),grave_de(t.key),dur,sv),k,q,no=[(c,None) for c in no])
    if cajas:t.pega('c',caja_(cj),cl,q,.9,no=no,lista=t.LC,hum=.03)
    if kh:t.pega('h',seco(ch[0],ch[1],4500,None,ch[2]),kh,q,vh*.7,.18,no=no,lista=t.LH,hum=.08)
    if ab:t.pega('h',seco(ab[0],ab[1],3500,None,ab[2]),ka,q,vh,-.12,no=no,hum=.05)
    if sh:t.pega('h',seco(sh[0],sh[1],3000,None,90),sh[2],q,vh*.6,-.3,hum=.12)
AGH=dict(b=(5.,.45),p=(3.,.4),g=(3.,.4),o=(3.,.4),s=(3.,.45),r=(4.,.5),h=(1.,.2))
def st1():
    """La vuelta larga. Un bucle de tres compases contra una batería de cuatro: el Rhodes nunca cae en el mismo sitio. Contrabajo, caja seca, y la batería entra tarde."""
    d=Disco('rh1-1',1);b=Disco('br1-1');t=Cinta('st1','hiphop',d,[(3,'El bucle'),(12,'De tres en tres'),(3,'Solo contrabajo'),(12,'Se abre'),(4,'Otro sitio'),(12,'De tres en tres'),(3,'Aire'),(9,'Todo'),(3,'Se va')],sw=.57,L=-12.)
    t.gira('p',d,0,3,10,3,bajo=False);t.gira('p',d,3,12,10,3);t.gira('p',d,18,12,10,3);t.gira('g',d,30,4,18,4);t.gira('p',d,34,12,10,3);t.gira('p',d,46,3,2,3);t.gira('p',d,49,12,10,3)
    t.corta('q_',d,[(15,10,12)],v=0);t.T.pop('q_',0);t.bajo();t.filtra('p',[(0,900),(2.9,1500),(3,2600),(14.9,3200),(18,3200),(24,9000),(33,9000),(34,3200),(45,6000),(46,900),(48.9,7000),(49,11000),(58,11000),(60.9,900)])
    golpes(t,'1 5','tapado','9.....6.9..5.... 9.....6...9..5..','seca','....9..2....9...',('so2','Charles 1',55),'7.4.8.4.7.4.8.45',dur=170)
    golpes(t,'3 4 7','tapado','9.....6.9..5.... 9.6.......9..5.7','seca','....9..2.2..9..3',('so2','Charles 1',55),'7.4.8.4.7.4.8.45',ab=('so2','Abierto',160,'......5.........'),dur=170,no=[45])
    t.rotura(b,'3 4 7',.8,l=4);t.pega('c',capas(CJ['aro'],120),'....7.......7...','2',.6,lista=t.LC);redob(t,17,'seca','............6.79');t.calla([(14,8,8),(29,12,4),(41,4,4),(57,0,3)],['p','b'])
    return fin(t,s=1.,SA=dict(p=(.05,.8),c=(.07,.4)))
def sn2():
    """El mundo es de otro. Dos acordes de piano que dan esperanza y una batería que no se la cree. A mitad, el disco cambia de cara."""
    d=Disco('pn2-1',1);b=Disco('br1-1');t=Cinta('sn2','hiphop',d,[(2,'El piano'),(10,'Primera'),(8,'Gira'),(12,'Segunda'),(4,'La cara B'),(4,'Se sostiene'),(12,'Tercera'),(8,'Gira'),(4,'Se queda el piano')],sw=.56,L=-12.)
    t.gira('p',d,0,2,2,2,bajo=False);t.gira('p',d,2,10,0,2);t.gira('p',d,12,8,12,4);t.gira('p',d,20,12,4,4,[0,1,2,3,4,5,6,7,0,1,2,3,12,13,14,15]);t.gira('p',d,32,4,8,4,bajo=False);t.gira('p',d,36,4,8,4);t.gira('p',d,40,12,16,4);t.gira('p',d,52,8,12,4);t.gira('p',d,60,4,0,2,bajo=False)
    t.bajo();t.filtra('p',[(0,3500),(2,3500),(11.9,4500),(12,12000),(19.9,12000),(20,5000),(31.9,6000),(32,1100),(39.8,9000),(40,12000),(60,7000),(63.5,800)])
    golpes(t,'1','gordo','9.6....6..9..... 9.6....6..9...5.','madera','....9.......9...',('h90','Charles 1',60),'8.5.8.5.8.5.8.5.');golpes(t,'2 7','gordo','9.6....6..9..... 9.6....6..9.6...','madera','....9.......9..3',('h90','Charles 1',60),'8.5.8.5.8.5.8.5.',ab=('so2','Abierto',170,'..............6.'))
    golpes(t,'3 5 6','gordo','9..6...6..9..... 9.6....6.99.....','madera','....9..2....9.2.',('h90','Charles 1',60),'8.5.8.548.5.8.5.',no=[31,39]);t.rotura(b,'2 5 6 7',.8,l=4);redob(t,39,'madera','9...9...8.8.9999');t.calla([(11,8,8),(19,12,4),(31,0,16),(51,10,6)],['b']);t.calla([(19,14,2),(51,14,2)],['p']);return fin(t,s=1.)
def sp1():
    """Los de la esquina. Los metales son el estribillo; en la estrofa el mismo disco va tapado y solo se le oye el bajo. Y al final, cuando ya has recogido, otra canción entera de medio minuto."""
    d=Disco('hn1-1',1);b=Disco('br1-1');t=Cinta('sp1','hiphop',d,[(4,'Los metales'),(12,'Tapado'),(8,'Los metales'),(12,'Tapado'),(4,'Solo el bajo'),(12,'Los metales'),(8,'Medio abierto'),(2,'Silencio'),(8,'La otra canción')],sw=.58,L=-12.)
    e=Disco('fl1-1',2,a=t.bpm);t.gira('g',d,0,4,16,4);t.gira('g',d,4,12,4,4);t.gira('g',d,16,8,16,4);t.gira('g',d,24,12,12,4);t.gira('g',d,36,4,12,4,v=.0);t.gira('g',d,40,12,0,4);t.gira('g',d,52,8,20,4);t.gira('p',e,62,8,4,4,vb=.9)
    H=[(.0,16.,1.5),(1.,16.,1.),(1.5,17.,2.)];
    for a in(16,20,44,48):t.corta('s',d,[(a+2+x,y,n) for x,y,n in H],bajo=False,lo=600)
    t.bajo();t.filtra('g',[(0,9000),(3.9,9000),(4,750),(15.7,950),(16,12000),(23.9,12000),(24,900),(35.9,1600),(36,1600),(40,12000),(51.9,12000),(52,2600),(59.9,1000)]);t.filtra('p',[(62,5000),(69.9,5000),(70,900)])
    golpes(t,'1 3','polvo','9.6....9.6...... 9.6....9..6..5..','crujido','....9.......9...',('vin','Charles 1',60),'8.6.8.6.8.6.8.67');golpes(t,'2 5','polvo','9.6....9.6...... 9.6...49..6..5..','gorda','....9..3....9..4',('vin','Charles 1',60),'8.6.8.6.8.6.8.67',ab=('dus','Abierto',190,'......6.........'))
    golpes(t,'6','polvo','9.6....9.6......','crujido','....9.......9...',('vin','Charles 1',60),'8.6.8.6.8.6.8.67',no=[59]);golpes(t,'8','tapado','9......6..9.....','aro','....8.......8..5',('vin','Charles 2',60),'7...7...7...7.5.');t.rotura(b,'2 4 5',.9,l=4);t.rotura(b,'1 3',.6,l=4)
    redob(t,15,'gorda','............7.99');redob(t,39,'gorda','9..9..9.9.7.9999');t.calla([(3,12,4),(15,12,4),(35,12,4),(59,8,8)],['g','b']);return fin(t,s=1.,SA=dict(g=(.05,.9),s=(.08,1.2),c=(.09,.45),p=(.08,1.2)))
def sp2():
    """Hasta luego, barrio. Un tenor que se despide. Primero solo se le ve el bajo; el saxo aparece en el segundo tercio y se queda hasta que se apaga la luz."""
    d=Disco('hn2-1',0);b=Disco('br1-1');t=Cinta('sp2','hiphop',d,[(4,'De lejos'),(8,'Primera'),(8,'Se acerca'),(12,'El saxo'),(4,'Se para'),(12,'Todo'),(8,'Se acerca'),(4,'De lejos')],sw=.57,L=-12.)
    t.gira('g',d,0,4,8,4,bajo=False);t.gira('g',d,4,8,12,4,[0,1,2,3,4,5,6,7,8,9,10,11,4,5,6,7]);t.gira('g',d,12,8,4,8);t.gira('g',d,20,12,16,12);t.gira('g',d,32,4,16,4,bajo=False);t.gira('g',d,36,12,16,12);t.gira('g',d,48,8,20,8);t.gira('g',d,56,4,8,4)
    t.bajo();t.filtra('g',[(0,500),(3.9,1200),(4,2200),(11.9,2600),(12,5000),(19.9,7000),(20,13000),(47.9,13000),(48,6000),(56,3000),(59.8,400)])
    golpes(t,'1','seco','9.....7.9....... 9.....7.9..6....','crujido','....9.......9...',('so2','Charles 2',60),'8.5.7.5.8.5.7.5.');golpes(t,'2 6','seco','9.....7.9..6.... 9.....7.96.....5','crujido','....9..2....9..3',('so2','Charles 2',60),'8.547.5.8.5.7.5.');golpes(t,'3 5','gordo','9..5..7.9..6.... 9.....7.96....5.','gorda','....9..2.2..9..3',('so2','Charles 2',60),'8.547.5.8.5.7.5.',ab=('jre','Medio abierto',220,'..............6.'),no=[31])
    t.rotura(b,'3 5 6',.9,l=4,src=4);redob(t,31,'crujido','9...............');redob(t,35,'gorda','......7.7.8.9999');t.calla([(11,12,4),(19,8,8),(47,12,4)],['g','b']);return fin(t,s=1.,SA=dict(g=(.07,1.3),c=(.10,.5)))
def sy1():
    """Tres esquinas. Guitarra de jazz cortada a saltos por negras, el contrabajo del mismo disco y una batería que va un pelo por detrás. Se ríe, pero es triste."""
    d=Disco('gt2-1',2);b=Disco('br1-1');t=Cinta('sy1','hiphop',d,[(2,'Dos y ya'),(12,'Las doce'),(8,'Barajada'),(2,'Parón'),(12,'Las doce'),(6,'A tres'),(8,'Barajada'),(12,'Las doce'),(4,'Despedida')],sw=.62,L=-12.)
    V=[0,1,2,3,0,1,6,7,8,9,10,11,14,15,12,13]
    t.gira('g',d,0,2,20,2,bajo=False);t.gira('g',d,2,12,0,12);t.gira('g',d,14,8,12,4,V);t.gira('g',d,22,2,18,2,bajo=False);t.gira('g',d,24,12,12,12);t.gira('g',d,36,6,9,3);t.gira('g',d,42,8,20,4,V);t.gira('g',d,50,12,0,12);t.gira('g',d,62,4,20,2)
    t.bajo();t.filtra('g',[(0,900),(1.9,3000),(2,6000),(22,6000),(24,3500),(35.9,9000),(36,1500),(41.9,5000),(42,12000),(62,9000),(65.6,700)])
    golpes(t,'1 6','polvo','9..5...6.9...... 9..5...6.9....6.','gorda','....9..3.2..9...',('dus','Charles 2',60),'8.5.7.5.8.5.7.5.');golpes(t,'2 4 7','polvo','9..5...6.9....6. 9.6....6.96.....','gorda','....9..3.2..9..4',('dus','Charles 2',60),'8.5.7.5.8.5.7.5.',ab=('dus','Abierto',170,'..............5.'),no=[35]);golpes(t,'5','polvo','9.........9.....','aro','....8.......8...',('dus','Charles 2',60),'7...7...7...7...')
    t.rotura(b,'2 4 6 7',.9,l=2,src=2);redob(t,35,'gorda','9...9..5.5.79.9.');t.pega('x',seco('man','Conga 02',150,8000,200),'..........5..6..','5 6',.5,.35);t.calla([(13,12,4),(21,14,2),(41,8,8),(49,12,4)],['g','b']);return fin(t,s=1.,b=.5)
def sy2():
    """Llueve en el toldo. Soul lento girado tres semitonos más deprisa: la guitarra con trémolo y el Wurlitzer se vuelven dulces, la caja los sujeta."""
    d=Disco('sl1-1',3);b=Disco('br1-1');t=Cinta('sy2','hiphop',d,[(4,'El toldo'),(8,'Primera'),(8,'La guitarra'),(8,'Primera'),(4,'Goteras'),(8,'La guitarra'),(4,'Goteras'),(12,'Todo'),(4,'Escampa')],sw=.58,L=-12.)
    t.gira('p',d,0,4,8,4,bajo=False);t.gira('p',d,4,8,8,4);t.gira('p',d,12,8,4,4);t.gira('p',d,20,8,16,4);t.gira('p',d,32,8,4,4)
    G=[(0,4.,.75),(.1875,4.,.75),(.375,4.25,1.5),(.75,4.5,1.),(1.,5.,.75),(1.1875,5.,.75),(1.375,5.25,1.5),(1.75,5.75,1.)]
    for a in(28,30,40,42):t.corta('p',d,[(a+x,y,n) for x,y,n in G])
    t.gira('p',d,44,8,4,4);t.gira('p',d,52,4,16,4);t.gira('p',d,56,4,20,4,bajo=False);t.bajo();t.filtra('p',[(0,600),(3.9,3000),(4,3800),(11.9,4500),(12,11000),(20,4500),(28,2000),(31.9,9000),(32,12000),(56,8000),(59.7,500)])
    golpes(t,'1 3','gordo','9.....69......5. 9.....69..5.....','pellizco','....9.......9...',('ess','Charles 1',55),'8.4.8.4.8.4.8.45');golpes(t,'2 5 7','gordo','9..5..69......5. 9..5..69..5....6','pellizco','....9..2....9..3',('ess','Charles 1',55),'8.4.8.4.8.4.8.45',ab=('sou','Abierto',180,'......6.........'));golpes(t,'4 6','seco','9.....6.9.....6.','aro','....8..5....8.5.',('ess','Charles 1',55),'8...8...8...8...',no=[43])
    t.rotura(b,'2 5 7',.8,l=4);redob(t,43,'pellizco','9...7...9.7.9.99');t.calla([(11,12,4),(27,8,8),(51,8,2)],['p','b']);return fin(t,s=1.,SA=dict(p=(.06,1.2),c=(.10,.5)))
def sg1():
    """Avenida B. Garage de Nueva York visto desde Londres: órgano que bota, piano a contratiempo y semicorcheas muy bailadas."""
    d=Disco('gn1-1',0);t=Cinta('sg1','house',d,[(8,'Batería'),(8,'El órgano'),(16,'Primera'),(8,'El puente'),(8,'Sin bombo'),(16,'El piano'),(4,'Cortes'),(8,'El puente'),(16,'El piano'),(8,'Batería')],sw=.61,L=-11.8)
    t.gira('o',d,4,4,4,4,bajo=False);t.gira('o',d,8,8,4,4);t.gira('o',d,16,16,8,4);t.gira('o',d,32,8,12,4);t.gira('p',d,40,4,16,4,bajo=False);t.gira('p',d,44,4,28,4,bajo=False);t.gira('p',d,48,8,16,4);t.gira('p',d,56,8,24,4,[0,1,2,3,4,5,6,7,0,1,2,3,12,13,14,15])
    E=[(0,16,1.),(.25,16.,.5),(.4375,16.25,.75),(.625,16.5,.5),(.75,16.75,1.),(1,17,1.),(1.25,17.,.5),(1.4375,17.25,.75),(1.625,17.5,.5),(1.75,17.75,1.)]
    for a in(64,66):t.corta('p',d,[(a+x,y,n) for x,y,n in E])
    t.gira('p',d,68,8,28,4);t.gira('p',d,76,16,16,4);t.gira('o',d,92,4,4,4);t.bajo(real=.8,sub=1.1)
    t.filtra('o',[(0,500),(4,500),(8,1800),(15.9,3000),(16,4500),(24,9000),(39,9000),(92,5000),(96,400)]);t.filtra('p',[(40,900),(47.5,9000),(48,9000),(100,9000)])
    casa(t,'0 1',sh=('sha','Shaker 02','5.6.5.6.5.6.5.67'),bo='garaje',ab=None);casa(t,'2 3 7',bo='garaje',sh=('sha','Shaker 02','5.6.5.6.5.6.5.67'),cl='....9..2....9...',no=[31]);casa(t,'5 8',bo='garaje',cl='....9..2.3..9..4',sh=('sha','Shaker 02','5.6.5.6.5.6.5.67'));casa(t,'6',bo='garaje',kh=None);casa(t,'9',bo='garaje',sh=('sha','Shaker 02','5.6.5.6.5.6.5.67'))
    casa(t,[44,45,46],k=None,ab=None,vh=.4,cajas=0);redob(t,47,'garage','7...7...7.7.7999');redob(t,31,'garage','9...9..7.7..9.9.');t.pega('x',seco('man','Conga 02',150,8000,200),'..5..4....5..46. ..5..4..3...5.6.','3 5 7 8',.6,.35);t.pega('x',seco('man','Conga 01',120,8000,220),'.......5.......5 ......5........4','3 5 7 8',.6,.3)
    t.calla([(31,8,8),(47,14,2)],['p','o','b']);return fin(t,s=0,b=0,AG=AGH,c=-2.,h=-17.,x=-13.,SA=dict(p=(.07,1.),o=(.06,.9),c=(.1,.6)))
def sk1():
    """Ventanas abajo. Un disco de baile de 1979 que nunca salió, en bucles cortos: el filtro cerrado, la mano que lo abre y el bajo tocado por una persona."""
    d=Disco('kv1-1',0);t=Cinta('sk1','house',d,[(8,'Con el filtro'),(16,'Se va abriendo'),(8,'Dos compases'),(4,'Nada'),(16,'Abierto'),(8,'De un compás'),(8,'La otra parte'),(16,'Abierto'),(8,'Con el filtro')],sw=.56,L=-11.8)
    t.gira('g',d,0,8,1,2,bajo=False);t.gira('g',d,8,16,8,4);t.gira('g',d,24,8,12,2,[0,1,2,3,0,1,6,7]);t.gira('g',d,32,4,12,4,bajo=False);t.gira('g',d,36,16,16,4);t.gira('g',d,52,8,17,1);t.gira('g',d,60,8,24,4);t.gira('g',d,68,16,20,4);t.gira('g',d,84,8,17,2);t.bajo(real=1.1,sub=.8)
    t.filtra('g',[(0,350),(8,900),(16,1800),(23.9,4500),(24,3000),(31.9,3000),(32,700),(35.8,9000),(36,11000),(51.9,11000),(52,1200),(59.9,6000),(60,11000),(84,9000),(91.5,300)],1.1)
    casa(t,'0',bo='disco',cj='chasca',ab=None,kh='....5.......5...');casa(t,'1 2 6 8',bo='disco',cj='chasca',ab=('rho','Abierto',160));casa(t,'4 7',bo='disco',cj='chasca',ab=('rho','Abierto',160),sh=('jak','Sacudir','4.6.4.6.4.6.4.6.'),cl='....9.......9..3',no=[51]);casa(t,'5',bo='disco',cj='chasca',ab=None);redob(t,51,'chasca','9.......9.9.9999');t.pega('c',seco('jak','Palmas 1',500,None,160),'....7.......7...','4 7',.45,lista=t.LC)
    t.calla([(31,8,8),(51,12,4)],['g','b']);return fin(t,s=1.5,b=0,AG=AGH,c=-2.,h=-16.,SA=dict(g=(.05,.9),c=(.08,.5)))
def sg2():
    """Domingo entero. Órgano y Rhodes de Londres, 129 y mucho baile en las semicorcheas. Empieza por el final de la noche y se va despertando."""
    d=Disco('gn2-1',0);b=Disco('br3-1');t=Cinta('sg2','house',d,[(8,'Se despierta'),(16,'El bajo'),(16,'Los acordes'),(8,'Medio vacío'),(16,'Todo'),(8,'Se queda el órgano'),(16,'Todo'),(8,'Se acuesta')],sw=.62,L=-11.8)
    t.gira('o',d,0,8,8,8,bajo=False);t.gira('o',d,8,16,8,8);t.gira('o',d,24,16,16,8);t.gira('o',d,40,8,8,2);t.gira('o',d,48,16,0,8);t.gira('o',d,64,8,0,4,bajo=False);t.gira('o',d,72,8,0,8);t.gira('o',d,80,8,32,4);t.gira('o',d,88,8,8,8)
    t.bajo(real=.9,sub=1.05);t.filtra('o',[(0,350),(7.5,1200),(8,600),(24,4500),(25,5000),(39.9,9000),(40,1200),(47.8,6000),(48,13000),(63.9,13000),(64,1500),(71.8,13000),(88,8000),(95.7,300)],.9)
    SH=('sha','Shaker 01','4.6.4.6.4.6.4.67');casa(t,'0',bo='garaje',k=None,ab=None,sh=SH,cajas=0);casa(t,'1',bo='garaje',ab=None,sh=SH);casa(t,'2 7',bo='garaje',sh=SH,cl='....9..2....9...');casa(t,'3',bo='garaje',kh=None,sh=SH);casa(t,'4 6',bo='garaje',sh=SH,cl='....9..2.3..9..4',no=[63,87]);casa(t,'5',bo='garaje',k=None,cajas=0,ab=None,sh=SH)
    t.rotura(b,'4 6',.8,l=4,lo=900);redob(t,71,'garage','7...7...7.7.7999');redob(t,47,'garage','............7.99');t.pega('c',seco('909','Palmas',600,9000,160),'............7...','2 4 6',.4);t.pega('x',seco('man','Bongo 02',250,9000,150),'...5..6...5.....','2 3 4 6',.55,.35);t.pega('x',seco('man','Bongo 01',200,9000,180),'..........7..5..','2 3 4 6',.5,-.3)
    t.calla([(23,12,4),(47,8,8),(63,8,8),(71,14,2)],['o','b']);return fin(t,AG=AGH,c=-2.,h=-17.,x=-12.,SA=dict(o=(.07,1.),c=(.1,.6)))
def sk2():
    """Costa de noche. Un disco de boogie que iba a saltos, picado golpe a golpe hasta que anda recto. Los acordes suben y bajan solos; el bajo contesta."""
    d=Disco('kv2-1',0);b=Disco('br3-1');t=Cinta('sk2','house',d,[(4,'Faro'),(12,'Un golpe'),(16,'Dos golpes'),(8,'La vuelta'),(4,'Marea baja'),(16,'Todo'),(8,'Un golpe'),(16,'Todo'),(8,'Faro')],sw=.57,L=-11.8)
    A='9--..... 9--..9--'.replace(' ','');B='9--9--.. 9-..9-7- 9--9--..9--..9--'.replace(' ','');C='9-.9-.9-..9-..7- 9-.9-.9-9-.9-9--'.replace(' ','')
    t.pica('g',d,0,4,8,4,A,bajo=False);t.pica('g',d,4,12,8,4,A);t.pica('g',d,16,16,8,8,B);t.pica('g',d,32,8,12,4,C);t.pica('g',d,40,4,12,4,'9---....9---....',bajo=False);t.pica('g',d,44,16,16,8,B);t.pica('g',d,60,8,8,4,A);t.pica('g',d,68,16,16,8,C);t.pica('g',d,84,8,8,4,A)
    t.bajo(real=.8,sub=1.15);t.filtra('g',[(0,700),(4,900),(15.9,3500),(16,5000),(32,9000),(39.9,9000),(40,900),(43.9,9000),(44,13000),(59.9,13000),(60,1600),(67.8,8000),(68,13000),(84,6000),(91.5,300)],1.)
    casa(t,'1',bo='disco',cj='palma',ab=None,kh='..5...5...5...5.');casa(t,'2 3',bo='disco',cj='palma',ab=('909','Abierto',160),no=[39]);casa(t,'5 7',bo='disco',cj='palma',ab=('909','Abierto',160),sh=('jak','Sacudir','4.6.4.6.4.6.4.67'),no=[59]);casa(t,'6 8',bo='disco',cj='palma',ab=None);t.rotura(b,'3 5 7',.8,l=4,lo=700);redob(t,39,'garage','9.......9...9.99');redob(t,43,'garage','7...7...7.7.7999')
    t.pega('x',seco('man','Conga 03',130,8000,240),'......6....7.... ......6....7..5.','2 3 5 7',.6,.3);t.calla([(43,14,2),(59,8,8)],['g','b']);return fin(t,s=1.5,AG=AGH,c=-3.,h=-17.,x=-12.,SA=dict(g=(.12,1.4),c=(.08,.5)),ec=dict(g=(.10,3,.45)))
def ss1():
    """Planta baja. Un bajo de goma que no se está quieto, acordes cortos que se van con el eco y una batería hecha de trocitos. No pasa nada y pasa todo."""
    d=Disco('cs1-1',0);b=Disco('br3-1');t=Cinta('ss1','house',d,[(8,'Portería'),(8,'El bajo'),(16,'Primera planta'),(8,'El eco'),(16,'Segunda planta'),(8,'Ascensor'),(24,'Azotea'),(8,'Portería')],sw=.58,L=-11.8)
    t.gira('p',d,8,8,8,8);t.gira('p',d,16,16,8,8);t.gira('p',d,32,8,0,4,bajo=False);t.gira('p',d,40,16,16,8);t.gira('p',d,56,8,0,8,bajo=False);t.gira('p',d,64,24,12,8);t.gira('p',d,88,8,8,4);t.bajo(real=.8,sub=1.15)
    t.filtra('p',[(8,300),(15.9,700),(16,1300),(31.9,2600),(32,7000),(39.8,1800),(40,3500),(55.9,7000),(56,900),(63.7,12000),(64,12000),(87.9,9000),(88,2000),(95.6,250)],1.05)
    H=dict(bo='hondo',cj='chasca',ch=('dha','Charles 1',40),kh='6.36.36.6.36.363');casa(t,'0',ab=None,cajas=0,**H);casa(t,'1',ab=None,**H);casa(t,'2 3',ab=('dhb','Charles 3',150),cl='....9.......9..2',**H,no=[39]);casa(t,'4 6',ab=('dhb','Charles 3',150),sh=('sha','Shaker 03','3.5.3.5.3.5.3.56'),cl='....9..2....9..3',**H,no=[79]);casa(t,'5',k=None,ab=None,cajas=0,**H);casa(t,'7',ab=None,**H)
    t.pega('x',capas(CJ['aro'],70),'...6..6....6..5. ...6..6....6.7..','1 2 4 6 7',.55,-.3);t.pega('x',seco('man','Conga 02',160,8000,180),'.......4..6..... .......4..6...3.','2 3 4 6',.55,.35);t.pega('x',seco('pie','Darbuka',180,7000,200),'..5..6....4..6.. ..5..6..4.4...65',list(range(48,56))+list(range(72,79))+list(range(80,88)),1.05,.4);t.pega('x',seco('pie','Djembé grave',70,3000,260),'.......6........ .......6......4.',list(range(72,79))+list(range(80,88)),.95,-.35)   # las pieles entran en la segunda mitad: cada piso se oye distinto del de abajo
    t.rotura(b,'2 4 6',.9,l=4,lo=1200);redob(t,63,'chasca','7.......7..7.779');t.calla([(39,8,8),(79,8,8),(63,14,2)],['p','b'])
    return fin(t,s=1.,AG=AGH,c=-3.,h=-18.,x=-13.,SA=dict(p=(.12,1.6),c=(.08,.5),x=(.06,.7)),ec=dict(p=(.14,3,.5)))
def ss2():
    """Arena negra. Ocho compases de acordes raros que no se repiten hasta que ya se te han olvidado. El bajo es la melodía."""
    d=Disco('cs2-1',1);b=Disco('br1-1');t=Cinta('ss2','house',d,[(8,'La orilla'),(8,'Medio'),(16,'Los ocho'),(8,'Se hunde'),(16,'Los ocho'),(4,'Nada'),(16,'Todo'),(8,'Medio'),(8,'La orilla')],sw=.57,L=-11.8)
    t.gira('o',d,0,8,0,8,bajo=False);t.gira('o',d,8,8,8,4);t.gira('o',d,16,16,8,8);t.gira('o',d,32,8,12,4);t.gira('o',d,40,16,16,8);t.gira('o',d,56,4,4,4,bajo=False);t.gira('o',d,60,16,20,8);t.gira('o',d,76,8,8,4);t.gira('o',d,84,8,0,8,bajo=False);t.bajo(real=.9,sub=1.05)
    t.filtra('o',[(0,700),(7.9,1600),(8,900),(16,3500),(31.9,8000),(32,500),(39.8,3000),(40,9000),(55.9,9000),(56,3000),(59.8,13000),(76,6000),(91.6,300)],1.)
    H=dict(bo='hondo',cj='garage',ch=('dhc','Charles 1',40),kh='5.7357.35.7357.3');casa(t,'0',cajas=0,ab=None,kh='..5...5...5...5.',bo='hondo',ch=('dhc','Charles 1',40));casa(t,'1 7',ab=None,**H);casa(t,'2 4',ab=('dhc','Charles 3',150),cl='....9..2....9...',**H);casa(t,'3',ab=None,cajas=0,**H);casa(t,'6',ab=('dhc','Charles 3',150),cl='....9..2.2..9..3',sh=('sha','Maracas 02','3.5.3.5.3.5.3.5.'),**H);casa(t,'8',ab=None,cajas=0,**H)
    t.pega('x',seco('dhc','Perc 1',200,9000,160),'......7......5.. ......7..5......','2 4 6',.6,.3);t.pega('x',seco('sua','Perc 3',200,9000,160),'...5........6...','1 2 4 6 7',.5,-.35);t.rotura(b,'2 4 6',.8,l=4,lo=900);redob(t,59,'garage','........7..7.799');t.calla([(31,8,8),(55,12,4),(75,12,4)],['o','b'])
    return fin(t,s=1.5,AG=AGH,c=-3.,h=-18.,x=-13.,SA=dict(o=(.10,1.5),c=(.08,.5),x=(.06,.7)),ec=dict(o=(.08,3,.45)))
def su1():
    """La reunión. Dos discos de jazz en el mismo tono, puestos a más revoluciones: empieza como un tema de hip hop al que le han subido la velocidad y acaba en house. Un poco de cada uno de los siete."""
    d=Disco('rh1-1',6,a=126.5);e=Disco('fl1-1',6,a=126.5);b=Disco('br1-1');t=Cinta('su1','house',d,[(6,'El Rhodes'),(8,'Partido'),(16,'Se endereza'),(8,'El fiscorno'),(12,'De tres en tres'),(8,'Se apaga'),(16,'Los dos'),(8,'Partido'),(6,'El Rhodes')],sw=.60,L=-11.8)
    t.gira('p',d,0,6,10,3,bajo=False);t.gira('p',d,6,8,4,4);t.gira('p',d,14,16,4,4);t.gira('g',e,30,8,4,4);t.gira('p',d,38,12,18,3);t.gira('g',e,50,8,8,4,bajo=False);t.gira('p',d,58,16,20,4);t.gira('g',e,58,16,4,4,bajo=False,v=.45,lo=500) if 0 else None;t.gira('p',d,74,8,4,4);t.gira('p',d,82,6,10,3,bajo=False);t.bajo(real=.85,sub=1.1)
    F=[(0,4.,1.),(.4375,4.,.75),(.75,4.5,1.),(1.25,5.,.75),(1.5,5.25,1.5)]
    for a in(60,64,68,72):t.corta('g',e,[(a+x,y,n) for x,y,n in F],bajo=False,lo=500)
    t.filtra('p',[(0,500),(5.9,2200),(6,2600),(14,3500),(29.9,9000),(38,3000),(49.9,12000),(58,13000),(74,6000),(82,3000),(87.6,300)]);t.filtra('g',[(30,4000),(37.9,9000),(50,700),(57.8,9000),(58,10000)])
    golpes(t,'1 7','gordo','9.....9...9.....','crujido','....9..2....9..3',('vin','Charles 1',55),'8.5.7.5.8.5.7.56');casa(t,'2 3',bo='casa',cj='crujido',cl='....9.......9..3',no=[29,37]);casa(t,'4 6',bo='casa',cj='crujido',cl='....9..2....9..3',sh=('sha','Shaker 02','4.6.4.6.4.6.4.67'));casa(t,'5',k=None,cajas=0,ab=None);t.rotura(b,'1 2 4 6 7',.9,l=4);redob(t,13,'crujido','9...9...9.9.9999');redob(t,57,'crujido','7...7...7.7.7999')
    t.pega('x',seco('man','Conga 02',150,8000,200),'..5..4....5..46.','4 6',.55,.35);t.calla([(13,8,8),(29,12,4),(49,12,4),(57,14,2)],['p','g','b']);return fin(t,s=1.,AG=AGH,c=-1.5,h=-17.,x=-11.,SA=dict(p=(.06,1.),g=(.12,1.5),c=(.09,.5)),ec=dict(g=(.10,3,.45)))
def _cuarto(t,d,b,q,q2):
    """La batería de «Cuatro y cuarto»: a 140 pero a medio tiempo, con la caja en el tres."""
    t.key,t.men=7,1   # el disco va por Do, Fa y Sol: es Sol menor
    if q:golpes(t,q,'tapado','9.........6..... 9..........67...','seca','........9.....2. ......2.9.......',('so2','Charles 1',60),'7...5...7...5.4. 7...5...7.4.5...',dur=210,vh=.5)
    golpes(t,q2,'tapado','9.........6..... 9.....5....67... 9.........6...4. 9..5.......67...','madera','........9.....2. ......2.9....2..',('so2','Charles 1',60),'7...5...7...5.4. 7...5.4.7...545.',ab=('so2','Abierto',200,'............5... ................'),dur=210,vh=.5)
def en1():
    """Cuatro y cuarto. Encargo: Frank Dukes, John Coltrane, 140, lofi, Grammy. Un tenor grave que busca, acordes que se van de sitio por terceras y vuelven solos, y la batería a la mitad."""
    d=Disco('fd5x',0,a=140.);t=Cinta('en1','hiphop',d,[(8,'El disco'),(8,'Entra el bombo'),(16,'El tenor'),(8,'Medio vacío'),(16,'Todo'),(8,'A solas')],sw=.53,L=-12.)
    t.gira('p',d,0,8,24,8,bajo=False);t.gira('p',d,8,8,0,8);t.gira('p',d,16,16,16,16);t.gira('p',d,32,8,8,8);t.gira('p',d,40,16,16,16);t.gira('p',d,56,8,24,8);t.bajo(real=.9,sub=1.)
    t.filtra('p',[(0,600),(7.8,3500),(8,2500),(15.9,5000),(16,9500),(32,4000),(39.8,7000),(40,9500),(56,6000),(63.6,500)],.75)
    _cuarto(t,d,None,'1 3','2 4');redob(t,15,'seca','............5.79');redob(t,39,'madera','........7...7.99');t.pega('x',seco('man','Conga 02',140,7000,220),'...........5..6. ......5.........','2 4',.45,.35);t.calla([(39,12,4)],['b'])
    return fin(t,s=3.5,b=-1.,aire=0,h=-19.,x=-14.,SA=dict(p=(.09,1.7),c=(.08,.7),x=(.08,.8)))
def en1m():
    """Lo mismo, pero la sala es solo la del disco: de aquí sale el loop sin batería."""
    return en1l('en1m',0)
def en1l(i='en1l',bat=1):
    """El loop solo, tres vueltas seguidas: la de en medio se corta y cierra sin costura."""
    d=Disco('fd5x',0,a=140.);t=Cinta(i,'hiphop',d,[(16,'Uno'),(16,'Dos'),(16,'Tres')],sw=.53,L=-12.)
    for a in(0,16,32):t.gira('p',d,a,16,16,16)
    t.bajo(real=.9,sub=1.);t.filtra('p',[(0,9500),(48,9500)],.75)
    _cuarto(t,d,None,'','0 1 2');t.pega('x',seco('man','Conga 02',140,7000,220),'...........5..6. ......5.........','0 1 2',.45,.35)
    return fin(t,s=3.5,b=-1.,aire=0,h=-19.,x=-14.,**(dict(SA=dict(p=(.09,1.7),c=(.08,.7),x=(.08,.8))) if bat else dict(SA=dict(p=(.09,1.7)),AG=dict(b=(0.,.1)))))
CORTES_='sn1 sn2 st1 sp1 sp2 sy1 sy2 sg1 sg2 sk1 sk2 ss1 ss2 su1 en1'.split()
if __name__=='__main__':
    for i in sys.argv[1:] or CORTES_:globals()[i]()
