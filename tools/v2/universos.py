"""universos.py id… : una canción de cada universo (motores.py), dos veces. La primera (ID_1) es la que sale de natural; critica.py le saca los fallos
   y la segunda (ID) cambia las decisiones que fallaban. Las dos se quedan: la app deja comparar."""
from cortes import *
from techno import bombo
from temas import tk_,redoble
def apila(L,ms=260,caja=1):
    y=capas(L,ms);return estante(campana(y,210,-3,.9),5000,1.5) if caja else y
def bat(t,q,K,ka,C,kc,ch,kh,vh=.6,pan=.2,no=()):
    """Batería con golpes propios de la canción. K, C: ya apilados; ch: (kit, golpe, ms)."""
    t.bombo(K,ka,q,no=[(c,None) for c in no])
    if C is not None:t.pega('c',C,kc,q,.9,no=no,lista=t.LC,hum=.03)
    if ch:t.pega('h',seco(ch[0],ch[1],3500,None,ch[2]),kh,q,vh,pan,no=no,lista=t.LH,hum=.07)
# ================= 01 SOUL
def ys1_1():
    """Gente seria. Primera versión: el riff del barítono en bucle de cuatro y una batería de caja en dos y cuatro."""
    with motor('soul',91.72,.58):
        d=Disco('ua2',0);b=Disco('br1-1');t=Cinta('ys1_1','hiphop',d,[(4,'El disco'),(12,'Primera'),(8,'Los metales'),(12,'Segunda'),(4,'Sin batería'),(12,'Los metales'),(4,'Se va')],sw=.58,L=-12.)
        t.gira('p',d,0,4,4,4,bajo=False);t.gira('p',d,4,12,4,4);t.gira('p',d,16,8,16,4);t.gira('p',d,24,12,8,4);t.gira('p',d,36,4,4,4,bajo=False);t.gira('p',d,40,12,16,4);t.gira('p',d,52,4,4,4,bajo=False);t.bajo()
        t.filtra('p',[(0,700),(3.9,2500),(4,3000),(15.9,4500),(16,9000),(24,4000),(35.9,6000),(36,900),(39.8,7000),(40,11000),(52,5000),(55.6,500)])
        K=cuerpo(apila(BO['polvo'],None,0),grave_de(t.key),230,1.15);C=caja_('crujido')
        bat(t,'1 3',K,'9.....6.9..5.... 9.....6...9..5..',C,'....9.......9...',('h90','Charles 1',60),'8.5.8.5.8.5.8.5.');bat(t,'2 5',K,'9.....6.9..5.... 9..6..6...9..5..',C,'....9..2....9..3',('h90','Charles 1',60),'8.5.8.5.8.5.8.57')
        t.rotura(b,'2 3 5',.8);redob(t,15);redob(t,35);t.calla([(15,8,8),(39,8,8)],['p','b'])
        return fin(t)
def ys1():
    """Gente seria. Segunda versión. El riff ya no es un bucle: se parte en pregunta (medio compás) y respuesta, y tarda un minuto en oírse entero. Batería escrita
    a cuatro compases distintos, con golpes fantasma y sin el plato de siempre; un pasaje de tres negras contra cuatro; y huecos de verdad."""
    with motor('soul',91.72,.60):
        d=Disco('ua2',0);t=Cinta('ys1','hiphop',d,[(3,'Solo el bajo'),(9,'La pregunta'),(6,'La respuesta'),(8,'La pregunta'),(2,'Nadie'),(12,'Todos'),(5,'Tres por cuatro'),(8,'Todos'),(3,'Solo el bajo')],sw=.60,L=-12.)
        t.gira('p',d,0,3,5,3);t.T['p'][:]=0                                     # el contrabajo abre y cierra él solo
        def pregunta(a,n,src=4):                                               # medio riff y silencio: la cabeza completa lo que falta
            for c in range(n):
                q=src+c%4;t.corta('p',d,[(a+c,q,1.5)] if c%4!=3 else [(a+c,q,1.),(a+c+.5,q+.5,1.),(a+c+.75,q+.5,.5),(a+c+.875,q+.5,.5)],bajo=False)
                t.corta('b_',d,[(a+c,q,4.)],v=0)
        pregunta(3,9);t.gira('p',d,12,3,15,3);t.gira('p',d,15,3,19,3);pregunta(18,8,8)
        t.corta('p',d,[(26,16,1.)],bajo=False)
        H=[(0,16,1.5),(.375,16.5,1.),(.625,16.,1.5),(1,17,2.),(1.5,17.,1.),(1.75,17.5,1.),(2,20,1.5),(2.375,16.5,1.),(2.625,20.25,1.5),(3,15,1.),(3.25,15.,.5),(3.375,15.,.5),(3.5,15.5,2.)]
        for a in(28,32,36):t.corta('p',d,[(a+x,y,n) for x,y,n in H])
        t.corta('p',d,[(40+k*.75,8 if k%2==0 else 9,3.) for k in range(6)]+[(44.5,9.5,2.)]);
        for a in(45,49):t.corta('p',d,[(a+x,y,n) for x,y,n in H])
        n0=t.T['p'].copy();t.gira('p',d,53,3,5,3);t.T['p']=n0
        t.T.pop('b_',0);t.bajo(real=1.,sub=.85,drv=2.4)
        t.filtra('p',[(0,2500),(3,1800),(11.9,2600),(12,9000),(17.9,9000),(18,2200),(25.9,4200),(26,1500),(28,12000),(39.9,12000),(40,1100),(44.9,7000),(45,12000),(53,12000)])
        K=cuerpo(apila([('sou','Bombo 2',1.,30,None,0),('man','Bass Drum',.45,60,2500,0)],None,0),grave_de(t.key),200,1.1);C=apila([('sou','Caja 2',1.,130,None,-1),('man','Cajon 02',.5,200,None,0),('so2','Caja 3',.4,1800,None,0)],240);F=apila([('so2','Caja 2',1.,180,6000,0)],90)
        KA='9.5...6...9..... 9......5.69..... 9.5...6...9...5. ....9.6..59.....';KB='9..6...5..9.6... 9.....59.....5.. 9..6...5..9.6... 9..6..9...9...7.';CA='....9.......9... ....9..3....9... ....9.......9..2 ....9....2.49...'
        bat(t,'1',K,KA,C,CA,('sou','Charles 2',70),'8...6...8...6.4.',.55);bat(t,'3',K,KA,C,CA,('sou','Charles 2',70),'8...6...8...6.4.',.55)
        bat(t,'2',K,KB,C,CA,('so2','Abierto',120),'..7...7...7...7.',.5);bat(t,'5 7',K,KB,C,'....9..2....9... ....9....3..9..2 ....9..2....9... ....9....3.69.69',('so2','Abierto',120),'..7...7...7...76',.55)
        t.pega('h',seco('sou','Charles 1',4000,None,45),'6.4.6.436.4.6.4.','5 7',.35,.25,lista=t.LH,hum=.09);bat(t,'6',K,'9.....9.....9...',C,'....9.......9... ....9..3....9... ....9.......9..2 ....9..3.2..9... ....9...9.9.9999',None,'')
        t.pega('c',F,'.........2...... ..............3.','1 3 5 7',.55,-.08,lista=t.LC,hum=.12);t.pega('x',seco('sou','Aro',400,7000,70),'....7.......7.5.','0 4 8',.7,-.15)
        t.pega('x',seco('man','Conga 01',110,6000,200),'......6.....5.7. ...5......6...6.','2 5 7',.5,.3);t.calla([(11,10,6),(25,8,8),(39,12,4),(52,10,6)],['p','b']);t.calla([(17,12,4)],['b','p'])
        return fin(t,s=1.5,b=1.,h=-16.5,x=-12.,SA=dict(p=(.06,1.1),c=(.10,.4),x=(.12,.8)))
# ================= 02 GROOVE
def yg1_1():
    """Sótano dos. Primera versión: el bajo de goma y la guitarra en vueltas de cuatro, bombo a negras y caja."""
    with motor('groove',123.22,.57):
        d=Disco('ub3',0);t=Cinta('yg1_1','house',d,[(8,'Batería'),(8,'El bajo'),(16,'Primera'),(8,'Respira'),(16,'Segunda'),(4,'Nada'),(16,'Todo'),(8,'Se va')],sw=.57,L=-11.8)
        t.gira('p',d,4,4,8,4,bajo=False);t.gira('p',d,8,8,8,4);t.gira('p',d,16,16,8,8);t.gira('p',d,32,8,12,4,bajo=False);t.gira('p',d,40,16,16,8);t.gira('p',d,56,4,20,4,bajo=False);t.gira('p',d,60,16,24,8);t.gira('p',d,76,8,8,4);t.bajo(real=.9,sub=1.)
        t.filtra('p',[(4,500),(8,900),(15.9,2500),(16,4000),(31.9,7000),(32,1200),(39.8,6000),(40,8000),(56,900),(59.8,9000),(60,11000),(76,5000),(83.6,300)])
        K=cuerpo(apila([('dhb','Bombo 1',1.,28,None,0),('909','Bombo 2',.4,120,7000,0)],None,0),grave_de(t.key),190,1.05);C=apila([('dha','Caja 1',1.,160,None,0),('jmx','Palmas 2',.5,500,None,0)])
        for q in('0','1','2 4 6','7'):bat(t,q,K,PUM,C if q!='0' else None,'....9.......9...',('909','Charles 1',45),'5.7.5.7.5.7.5.7.',.4)
        t.pega('h',seco('909','Abierto',3500,None,170),'..8...8...8...8.','1 2 4 6',.5,-.12,hum=.05);t.pega('x',seco('man','Conga 02',150,8000,200),'...5..6....5..6.','2 4 6',.5,.35);redob(t,59,'garage','7...7...7.7.7999') if 0 else None;t.calla([(31,8,8),(55,12,4)],['p','b'])
        return fin(t,AG=AGH,c=-2.,h=-17.,x=-13.,SA=dict(p=(.08,1.),c=(.08,.5),x=(.05,.6)))
def yg1():
    """Sótano dos. Segunda versión. Otro disco: el bajo de goma se parecía demasiado a «Planta baja»; este lleva un órgano que camina por debajo y un saxo que tarda en decir
    algo. La caja deja de ir clavada, el bombo se salta el tercero cuando menos lo esperas, y las partes se vacían de verdad (sin bajo, sin órgano, sin bombo)."""
    with motor('groove',125.95,.60):
        d=Disco('ub2',0);t=Cinta('yg1','house',d,[(4,'Manos'),(12,'El órgano'),(6,'Se para'),(14,'Primera'),(8,'El saxo'),(4,'Sin bombo'),(14,'Segunda'),(6,'A trozos'),(10,'Última'),(4,'Manos')],sw=.60,L=-11.8)
        V=[0,1,2,3,4,5,6,7,8,9,10,11,4,5,14,15]
        t.gira('p',d,4,12,12,4);t.gira('p',d,16,6,20,4,[0,1,2,3,0,1,2,3,8,9,10,11,8,9,10,11],bajo=False);t.gira('p',d,22,14,4,8)
        G=[(0,22,1.5),(.375,22.25,.5),(.5,22.5,2.),(1,23,2.),(1.5,23,1.),(1.75,23.75,1.)]   # el saxo dice otra cosa con sus mismas palabras
        for a in(36,40):t.corta('p',d,[(a+x,y,n) for x,y,n in G]+[(a+2,20,4.),(a+3,21 if a==36 else 31,4.)])
        t.gira('p',d,44,4,28,4,bajo=False);t.gira('p',d,48,14,24,8)
        for c in range(62,68):
            if c%2==0:t.pica('p',d,c,1,20+(c-62)%4,1,'9--.9-9--.9-9-..')
            else:t.corta('p',d,[(c,20+(c-62)%4,4.)])
        t.gira('p',d,68,10,28,4,V);t.bajo(real=1.05,sub=.95,drv=2.6)
        t.calla([(c,0,2) for c in (27,31,53,57,69,73)]+[(22,0,32),(58,0,24)],['b']);t.calla([(30,0,32),(54,0,16)],['p'])   # el sitio del bombo, y los vacíos
        t.filtra('p',[(4,450),(15.9,2600),(16,1100),(21.9,5000),(22,3500),(35.9,7000),(36,9000),(43.9,2500),(44,900),(47.8,11000),(48,9000),(61.9,9000),(62,3000),(68,13000),(77.9,6000)],1.05)
        K=cuerpo(apila([('dhb','Bombo 1',1.,28,None,0),('909','Bombo 2',.4,120,7000,0)],None,0),grave_de(t.key),190,1.05);C=apila([('dha','Caja 1',1.,160,None,0),('jmx','Palmas 2',.35,500,None,0)],220);F=apila([('dha','Caja 1',1.,250,7000,0)],70)
        KA='9...9...9...9... 9...9...9...9..5 9...9...9...9... 9...9...9..69...';KB='9...9...9...9... 9...9...9...9..6 9...9...9..69... 9...9.....6.9..5';KR='9...9.....6.9... 9...9..5....9..5';CA='....9.......9... ....9....2..9... ....9.......9..2 ....9..3....9..4'
        bat(t,'1',K,KA,None,'',None,'');bat(t,'3',K,KA,C,CA,None,'');bat(t,'4 7',K,KR,C,CA,None,'',no=[61]);bat(t,'6 8',K,KB,C,CA,None,'');bat(t,[61],K,'9...9...........',None,'',None,'')
        t.pega('h',seco('909','Abierto',3500,None,170),'..7...7...7...74 ..7...7..47...7.','1 3 6 8',.55,-.12,lista=t.LH,hum=.07);t.pega('h',seco('909','Charles 1',3500,None,45),'6.4.7.46.4.7.4.7','3 4 6 7 8',.4,.2,lista=t.LH,hum=.1);t.pega('x',seco('rho','Perc 2',300,7000,90),'...6..6...5..6..','2 4 7',.5,-.25);t.pega('h',seco('sha','Cabassa 01',3500,None,70),'..4.6..3..5.6..4 ..4.6.35..4.6.5.','3 4 6 8',.5,.3,lista=t.LH,hum=.1)
        t.pega('x',seco('man','Conga 02',140,8000,210),'...5..6......5.. ..5......6....4.','0 1 2 3 5 6 8 9',.5,.35,hum=.1);t.pega('x',seco('man','Conga 01',110,8000,260),'..........7..... ..............7.','0 1 2 3 5 6 8 9',.5,.2,hum=.1);t.pega('x',seco('man','Bongo 02',250,8000,140),'...4......4..... ...4......4..5..','2 4 5 7',.5,-.35,hum=.1)
        t.pega('c',F,'......2......... ..........2.....','4 6 8',.5,-.1,lista=t.LC,hum=.12);t.pega('c',C,'............6.79',[47],.8,lista=t.LC);t.calla([(15,8,8),(35,12,4),(61,8,8)],['p','b'])
        return fin(t,s=.5,b=.5,AG=AGH,c=-1.5,h=-16.,x=-11.,SA=dict(p=(.10,1.3),c=(.10,.45),x=(.09,.7)),ec=dict(p=(.07,3,.45)))
# ================= 03 TEXTURES
def yt1_1():
    """Patio interior. Primera versión: los ocho compases de trompeta y armonio, y una batería de lofi debajo."""
    with motor('textures',75.56,.56):
        d=Disco('uc3',0);t=Cinta('yt1_1','lofi',d,[(4,'El patio'),(8,'Entra'),(16,'La trompeta'),(4,'Solo el patio'),(12,'La trompeta'),(4,'Se va')],sw=.56,L=-12.)
        t.gira('p',d,0,4,8,4,bajo=False);t.gira('p',d,4,8,8,8);t.gira('p',d,12,16,12,8);t.gira('p',d,28,4,8,4,bajo=False);t.gira('p',d,32,12,12,8);t.gira('p',d,44,4,8,4,bajo=False);t.bajo(real=.9,sub=.9)
        t.filtra('p',[(0,700),(3.9,2500),(4,3000),(12,4500),(27.9,5500),(28,1000),(31.9,4500),(32,6000),(44,4000),(47.6,500)])
        K=cuerpo(apila([('dus','Bombo 1',1.,30,None,0),('vin','Bombo 1',.5,80,4000,0)],None,0),grave_de(t.key),230,1.);C=apila([('jre','Caja 2',1.,140,None,0),('dus','Caja 3',.5,500,None,0)])
        bat(t,'1 2 4',K,'9......6..9..... 9.....5...9.....',C,'....8.......8...',('dus','Charles 2',60),'6.4.6.4.6.4.6.4.',.5);t.calla([(27,8,8)],['p','b'])
        return fin(t,s=2.,b=-.5,h=-18.)
def frena(t,c,x,l,ks):
    """La mano en el carrete: la cinta pierde velocidad hasta pararse en l casillas."""
    a=int(t.t(c,x)*SR);n=int(l*t.st);u=np.arange(n)/n;pos=np.cumsum((1-u)**1.3);g=np.minimum(1,(1-u)*6)
    for k in ks:
        if k in t.T:y=t.T[k][a:a+n].copy();i=np.minimum(pos,n-1);t.T[k][a:a+n]=np.stack([np.interp(i,np.arange(len(y)),y[:,z]) for z in(0,1)],1)*g[:,None];r=int(.005*SR);t.T[k][a+n:a+n+r]*=np.linspace(0,1,r)[:,None]   # y vuelve sin chasquido
def yt1():
    """Patio interior. Segunda versión. Fuera la batería de lofi: la hacen un tambor de piel, un cajón y un manojo de semillas. A mitad, el mismo carrete a media velocidad
    (la trompeta se vuelve un animal grande) y ahí vive el estribillo. Los cambios los da la cinta al frenarse, no un redoble."""
    with motor('textures',75.56,.58):
        d=Disco('uc3',0);h=Disco('uc3',-12);h.u=d.u;t=Cinta('yt1','lofi',d,[(2,'El carrete'),(9,'La trompeta'),(6,'Media velocidad'),(7,'Solo el patio'),(8,'La trompeta'),(8,'Media velocidad'),(5,'El carrete')],sw=.58,L=-12.)
        t.gira('p',d,0,2,0,2,bajo=False);t.gira('p',d,2,9,8,8,[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,28,29])
        for c,q in((11,12),(13,16),(15,18),(32,12),(34,16),(36,18),(38,13)):t.corta('g',h,[(c,q,4.)],lo=90,bajo=False)     # un compás del carrete lento dura dos
        t.corta('p',d,[(17,14,2.),(18,14.25,1.),(18.75,14,1.),(19,15,3.),(20,14,2.),(21,14.25,1.),(21.5,15.25,2.),(22,10,4.),(23,11,4.)],bajo=False)
        t.gira('p',d,24,8,16,4,[0,1,2,3,8,9,10,11,4,5,6,7,12,13,14,15]);t.gira('p',d,40,5,0,2,bajo=False)
        # el bajo del pasaje lento se reescribe: pocas notas, las del contrabajo, y ninguna encima del tambor
        for c,N in((11,'Db2 . Ab1'),(13,'Db2 . E2'),(15,'F2 . Gb2'),(32,'Db2 . Ab1'),(34,'Db2 . E2'),(36,'F2 . Gb2'),(38,'Gb2 . Db2')):
            q=N.split(' . ');t.nb=getattr(t,'nb',[])+[(t.t(c,2),9*t.b,NT(q[0]),.9),(t.t(c,14),3*t.b,NT(q[1]),.6),(t.t(c+1,6),8*t.b,NT(q[1]),.8)]
        t.bajo(real=1.,sub=.85,drv=2.4);L_=corta(linea(t.nb,t.n,.03,.012,.3,0,1,UNO),35,420);t.T['b']=t.T['b']/np.sqrt(np.mean(t.T['b'][np.abs(t.T['b']).max(1)>1e-4]**2)+1e-12)+L_/np.sqrt(np.mean(L_[np.abs(L_).max(1)>1e-4]**2)+1e-12)*.9
        frena(t,10,8,8,['p','b']);frena(t,23,10,6,['p','b']);frena(t,31,12,4,['p','b']);frena(t,44,0,16,['p'])
        t.filtra('p',[(0,1800),(2,2600),(10.9,6000),(17,1300),(23.9,3500),(24,8000),(31.9,8000),(40,4000),(44.9,1200)]);t.filtra('g',[(0,3500),(32,3500),(39.9,9000)])
        K=cuerpo(apila([('man','Big Cow Hide Drum',1.,30,5000,0),('man','Bass Drum',.5,60,3000,0)],None,0),grave_de(t.key),260,.9);C=apila([('man','Cajon 01',1.,140,None,0),('dus','Caja 1',.45,900,None,0)],260);F=apila([('man','Cajon 02',1.,200,7000,0)],110)
        KA='9.....5..59..... 9.5.......9..5.. 9.....5..59..... ......9.5.9.....';KB='9.........9..... 9.....6......... 9.........9...5. 9..6......9..6..';CA='....9.......9... ....9..3....9... ....9....2..9... ....9..3....9.3.'
        bat(t,'1 4',K,KA,C,CA,None,'');bat(t,'2 5',K,KB,C,CA,None,'');t.bombo(K,'9...............','3')
        t.pega('c',F,'..2........2.... .......3......2.','1 3 4 5',.6,-.15,lista=t.LC,hum=.14);t.pega('h',seco('urb','Sacudir',1500,11000,130),'6..4..6.5..4..6. 5..4.5..6.4..5.3','1 4',.5,.3,lista=t.LH,hum=.12);t.pega('h',seco('bal','Sacudir',1200,9000,180),'..6.....6.4..... ..6...5...6...4.','2 3 5',.5,-.3,lista=t.LH,hum=.12)
        t.pega('x',seco('man','Frame Drum 01',80,5000,420),'............6... ......5.........','2 3 5',.6,.25);t.pega('x',seco('moo','Perc 2',150,5000,300),'................ ..........6.....','1 3 5',.5,-.4)
        return fin(t,s=2.,b=0.,g=-8.5,h=-16.,x=-12.,aire=5,SA=dict(p=(.05,1.2),g=(.10,2.4),c=(.16,.9),x=(.2,1.6)))
# ================= 04 INDUSTRIAL
def _nave(t,**k):
    D=dict(b=-9.,p=-11.,o=-10.,s=-16.,h=-19.,x=-15.,c=-15.);D.update(k.pop('OBJ',{}));return t.cierra(D,k.pop('AG',dict(b=(14,.5),p=(9,.5),o=(10,.5),h=(3,.3),x=(3,.3),r=(14,.8))),k.pop('SA',dict(p=(.10,1.4),x=(.22,1.2),c=(.25,1.))),**k)
def yi1_1():
    """Turno de noche. Primera versión: bombo a negras, la máquina en vueltas de cuatro y un plato abierto."""
    with motor('industrial',140.13,.5):
        d=Disco('ud2',0);t=Cinta('yi1_1','duro',d,[(8,'La puerta'),(16,'El bombo'),(16,'La máquina'),(8,'Sin suelo'),(24,'La máquina'),(8,'Medio'),(8,'Se apaga')],sw=.5,L=-8.6,key=4)
        t.gira('p',d,0,8,0,8,bajo=False);t.gira('p',d,8,16,0,4,bajo=False);t.gira('p',d,24,16,20,4);t.gira('p',d,40,8,16,4,bajo=False);t.gira('p',d,48,24,24,4);t.gira('p',d,72,8,20,4);t.gira('p',d,80,8,0,8,bajo=False);t.bajo(real=.8,sub=1.)
        t.filtra('p',[(0,900),(8,1500),(23.8,5000),(24,2500),(39.9,6000),(40,1200),(47.8,11000),(48,8000),(71.9,12000),(72,4000),(87.6,500)],1.)
        B=bombo(41.2,1.15,.085,.13,1.05);t.bombo(B,PUM,'1 2 4 5',no=[(39,12),(47,12)]);t.bombo(B,PUM,'6');tk_(t,11,41.2)
        t.pega('h',P909_('Abierto',4200,150),'..8...8...8...8.','2 4',.8,-.1,lista=t.LH);t.pega('h',P909_('Charles 2',6500,28),'5.3.7.3.5.3.7.3.','1 2 4 5',.6,.25,lista=t.LH);t.pega('x',seco('808','Aro',500,7000,40),'...7..7....7..7.','2 4 5',.5,-.3);redoble(t,P909_('Caja 1',200,110),45,3,v=.7)
        return _nave(t)
P909_=lambda n,lo,ms:seco('909',n,lo,None,ms)
def yi1():
    """Turno de noche. Segunda versión. El bajo del disco se oía solo con altavoces grandes: fuera. Ahora es un motor con voz en los medios que solo habla cuando el bombo calla,
    con la misma frase torcida (mi, sol, si bemol). La máquina deja de ser una alfombra: entra a golpes. Y cada ocho compases falta algo."""
    with motor('industrial',140.13,.5):
        d=Disco('ud2',0);t=Cinta('yi1','duro',d,[(6,'La puerta'),(10,'El bombo'),(12,'El motor'),(4,'Corte'),(16,'La máquina'),(6,'Sin suelo'),(14,'Más arriba'),(10,'Todo'),(4,'Se apaga')],sw=.5,L=-8.6,key=4)
        t.gira('p',d,0,6,0,2,bajo=False);R_=['9-...9-..9-....','9-.9-...9-..9-..','....9-....9-.9-.','9-..9-....999...']
        for c in list(range(32,48))+list(range(68,78)):t.pica('p',d,c,1,20+c%4,1,(R_[c%4 if c%8<4 else 3-c%4]+'.')[:16],bajo=False)
        t.gira('p',d,48,6,38,4,bajo=False);t.gira('p',d,78,4,0,2,bajo=False)
        B=bombo(41.2,1.25,.08,.12,1.1);no=[(15,8),(15,12),(27,12),(39,12),(53,12),(67,8),(67,12)];t.bombo(B,'9...9...9...9... 9...9...9...9..5 9...9...9...9... 9...9...9..79...','1 2 4 6 7',no=no);tk_(t,11,41.2)
        P=dict(a='. . E1 E1 . ^E2 . E1 . . G1~ F#1 . E1 . ^Bb1',b='. E1 E1 ^G1 . E1 . ^Bb1~ . A1 . E1 . ^E2 D2~ E1',c='. ^E2 E1 G1 . ^F#1 E1 . . E1 ^Bb1~ A1 . G1 F#1 E1',d='. ^E1 . ^G1 . ^G1 A1 . . ^Bb1 A1~ G1 . ^E2 . ^E2',e='. . E1 . . . ^E1 . . . G1~ F#1 . . . .')
        E=[]
        def pon_(q,o,tr=0):
            for a,b in t.z(q):
                for c in range(a,b):
                    for x,k in enumerate(P[o[(c-a)%len(o)]].split()):
                        if k!='.':E.append((t.t(c,x),t.b*.9,NT(k.strip('^~'))+tr,1. if '^' in k else .35,1 if '~' in k else 0))
        pon_('1','e');pon_('2','aaba');pon_('4','abad');pon_('6','cbcd',3);pon_('7','cdbd');pon_('5','e')
        ab=t.curva([(6,-2.2),(15.9,-.6),(16,-1.),(27.9,.5),(32,-.4),(47.8,1.1),(48,-1.6),(53.9,1.5),(54,.2),(67.9,1.3),(68,.7),(77.9,1.6),(78,0),(82,-2)]);X=riff(E,t.n,ab,430,2.3,.11,4.6,.5,.5,1.9);X=X+corta(np.tanh(X/np.abs(X).max()*6),220,3200)*np.abs(X).max()*.20;t.T['b']=corta(X,38)
        t.filtra('p',[(0,1200),(5.9,3000),(32,3500),(47.9,9000),(48,1000),(53.8,10000),(68,11000),(78,3000),(81.6,400)],1.1);t.calla([(c,0,1) for c in range(16,78)]+[(27,8,8),(53,12,4)],['b'])
        ME=seco('rra','Metal 1',350,7000,110);M2=seco('808','Metal 2',600,7000,80,-5);T1=seco('909','Tom 1',70,2500,170,-3);T2=seco('909','Tom 2',60,2000,210,-5);CA=seco('909','Caja 2',250,7000,90)
        t.pega('x',ME,'......7......... ......7...5..... ...5..7......... ......7....5..7.','1 2 4 6 7',.7,.3,hum=.06);t.pega('x',M2,'..5....3..5..... .....4....5..3.. ..5....3......5. .3...4..5..3....','3 4 5 6 7',.5,-.35,hum=.08)
        t.pega('x',T1,'..........6..... ..............7. ..........6.5... .......5..6.7.7.','1 2 4 6 7',.9,.15);t.pega('x',T2,'.............7.. ...5............ .............7.. ............8.8.','2 4 6 7',.9,-.15)
        t.pega('c',CA,'.......2....7... ..2.........7..3 .......2....7... ..2..3......7.56','4 6 7',.7,0,lista=t.LC,hum=.1);t.pega('c',CA,'.......2.....2.. ..2......2....3.','2',.7,0,lista=t.LC,hum=.1)
        t.pega('h',P909_('Abierto',4200,140),'..8...8...8...8. ..8...8...8...86','2 4 6 7',.7,-.1,lista=t.LH);t.pega('h',seco('jmx','Charles 1',6000,None,30),'.4.3.5.3.4.3.5.3 .4.35..3.4.3.535','4 6 7',.5,.25,lista=t.LH,hum=.1)
        redoble(t,CA,45,3,v=.55);redoble(t,CA,51,3,v=.6);t.env['sube']=[(28,32),(50,54)]
        return _nave(t,OBJ=dict(b=-7.,p=-11.,x=-9.5,h=-15.,c=-12.5),AG=dict(b=(16,.45),p=(11,.5),h=(3,.3),x=(3,.3),r=(14,.8)),SA=dict(p=(.16,1.8),b=(.03,.8),x=(.26,1.4),c=(.3,1.2)),ec=dict(x=(.10,3,.45)))
UNI='ys1 yg1 yt1 yi1'.split()
if __name__=='__main__':
    for i in sys.argv[1:] or [u+'_1' for u in UNI]+UNI:globals()[i]()
