"""temas.py id… : las canciones. Cada una tiene su mapa, su dibujo de bombo, su grave y su manera de moverse; no comparten molde.
   Techno: el bombo va a negras siempre; lo que cambia es lo que hay entre golpe y golpe. Palmas, casi ninguna: el pulso lo marcan aros, cajas de metal, timbales y redobles.
   Las que llevan voz están escritas encima de la voz: sus acordes son los que piden las notas que canta. Sin ella siguen enteras, porque la melodía la lleva también un instrumento."""
from taller import *
from limpio import _banco
P909=lambda n,**k:seco('909',n,**k)
def tk_(n,b,ref,q=()):
    """El retumbe del bombo, listo para sumar a su pista; q: tramos (en compases) en los que se calla."""
    K=n.T['k'];R=retumbe(K,n.GK,n.st,ref,n.n);R=R*dB(niv2(K)-b-niv2(R))
    if q:
        g=np.ones(n.n)
        for a,z in q:g[int(a*16*n.st):int(z*16*n.st)]=0
        R=R*uniform_filter1d(g,900)[:,None]
    n.T['k']=K+R
def redoble(t,y,a,l,pan=0.,k='c',v=.8):
    """Un redoble que se aprieta: negras, corcheas, semicorcheas, subiendo."""
    N=[(c,x) for c in range(l) for x in (range(0,16,4) if c<l/2 else range(0,16,2) if c<l*3/4 else range(16))];o=t.pista(k)
    for c,x in N:
        if c==l-1 and x>12:continue
        u=(c+x/16)/l;pon(o,corta(y,None,900+u**2*9000),t.t(a+c,x)*SR,v*(.18+.82*u**1.5),pan);t.LC.append(((a+c)*4+x/4,round(.3+.6*u,2)))
# ------------------------------------------------------------------ TECHNO
def tp1():
    """La tercera planta. Fa menor con el semitono de arriba. Los nudillos en la puerta son el estribillo."""
    t=Tema('tp1','duro',140,5,[(8,'Alguien llama'),(16,'El bombo contesta'),(8,'La historia'),(8,'Entra el metal'),(8,'Se va la luz'),(16,'Llaman a la puerta'),(8,'Solo el bombo'),(8,'Suena el teléfono'),(16,'Las tres de la mañana'),(8,'Salida')],ref=43.65,L=-8.4)
    B=bombo(43.65,1.05,.095,.14,1.);t.bombo(B,'9...9...9...9... 9...9...9...9... 9...9...9...9... 9...9...9...9.6.','1-3',no=[(39,12)]);t.bombo(B,'9...9...9...9... 9...9...9...9... 9...9...9...9... 9.6.9...9.6.9...','5 8',no=[(63,12)]);t.bombo(B,'9...9...9...9...','6 9',no=[(103,None),(71,None)]);tk_(t,10,43.65)
    # los nudillos: madera grabada, tres golpes y silencio
    n1=seco('909','Aro',300,5200,60,-7);n2=seco('jak','Mano 2',150,3500,90,-5);nu=np.zeros((max(len(n1),len(n2)),2));nu[:len(n1)]+=n1*.6;nu[:len(n2)]+=n2*.8;nu=nu+0
    for q,p in(('0','9..8..9......... ................ 9..8..9......... ........7..7..9.'),('5','................ ................ 9..8..9......... ................'),('8','................ ........9..8..9. ................ 9..8..9......... '),('3 9','................ ................ ................ ........9..8..9.')):t.pega('x',nu,p,q,1.)
    t.T['x']+=moja(t.T['x'],sala(1.5,12,.03,200,6000))*.55
    r1=seco('jmx','Perc 1',400,6500,40);t2=P909('Tom 1',lo=90,hi=2600,ms=110)
    t.pega('x',r1,'...5..4....5..3.','1 3 5 8',.34,.4);t.pega('x',t2,'......6......... ......6...5.....','3 5 6 8',.5,-.3)
    # charles: solo a contratiempo y cerrados al principio; el abierto se guarda para la caída
    t.pega('h',P909('Charles 2',lo=6500,ms=34),'..7...7...7...7.','1-3 5 6 8 9',.7,.15,lista=t.LH);t.pega('h',P909('Abierto',lo=4000,ms=150),'..8...8...8...8.','5 8',.8,-.1,lista=t.LH);t.pega('h',P909('Plato 2',lo=5500,ms=100),'5...5...5...5...','8',.5,.2,lista=t.LH)
    # el grave contesta al bombo: tres notas, Fa y el Solb que muerde y vuelve
    g=t.notas('0.2.1.F1 0.3.1.F1.6 0.6.2.F1 0.10.1.F1 0.11.1.F1.6 0.14.2.F1 1.2.1.F1 1.3.1.F1.6 1.6.2.F1 1.10.2.Gb1 1.14.2.Gb1 2.2.1.F1 2.3.1.F1.6 2.6.2.F1 2.10.1.F1 2.11.1.F1.6 2.14.2.F1 3.2.2.Ab1 3.6.2.Gb1 3.10.1.F1 3.11.1.F1.6 3.14.1.F1','1 3 5 6 8',4)
    X=linea(g,t.n,.02,.003,.05,0,0,(np.array([-.16,0,.15]),np.array([-.8,0,.8])));ab=t.curva([(0,0),(8,.10),(24,.45),(32,.4),(40,.75),(48,.8),(64,.62),(72,.3),(80,.85),(92,1),(96,.6)]);X=filtro(np.tanh(X*2.2),ab*.78);sb=linea(g,t.n,.01,.003,.04,0,2,UNO);t.T['b']=corta(X,95)*.8+corta(sb,None,160)*1.3
    # el metal: golpes de hierro cada cinco casillas, así nunca caen dos veces igual, y vuelven a casa cada cinco compases
    M=[(t.t(c,x),.1,53+(12 if (i%3)==2 else 0),.9 if i%2 else .6) for q in t.z('3 5 8') for i,(c,x) in enumerate((q[0]+k//16,k%16) for k in range(1,(q[1]-q[0])*16-1,5)) if x%4];t.T['o']=corta(metal(M,t.n,2.76,3.2,.035,.07),420,5200)*.8
    # la sirena lejana: dos notas largas que resbalan, muy abajo
    G=t.notas('0.0.24.C4 1.8.22.Db4 3.0.14.C4 4.0.24.Ab3 5.8.22.Bb3 7.0.14.F3','5 8',8,.8)+t.notas('0.0.30.C4 2.0.30.Db4 4.0.30.Ab3 6.0.28.G3','4 7',8,.9);Z=linea(G,t.n,.16,.12,.5,.004);t.T['s']=corta(filtro(Z,t.curva([(0,.3),(40,.25),(48,.6),(64,.6),(72,.3),(80,.7),(96,.8)])),200,2600)
    D=t.notas('0.0.62.F2 4.0.62.F2 0.0.32.C3 2.0.32.Db3 4.0.32.C3 6.0.30.C3','0 4 7',8,.7);t.T['s']+=corta(colchon(D,t.n,1.2,1.5),70,700)*.9
    sn=seco('909','Caja 1',180,8000,120);redoble(t,sn,44,4,v=.6);redoble(t,sn,76,4,v=.6);t.pega('c',seco('jmx','Caja 1',220,7500,110),'....7.......7...','8',.75,lista=t.LC)
    t.env['sube']=[(36,40),(44,48),(76,80)];t.tonos(grave=g,sirena=G,suelo=D)
    v=[(123.55,129.32,24,0),(129.7,132.55,28,8),(158.05,163.6,40,6),(163.85,168.76,0,0),(173.15,174.7,64,2),(180.38,186.0,0,0),(190.45,191.7,103,0)]
    f=lambda b,a,z:(lambda x:(int(x//16),x%16))(b*16-(z-a)/t.b-1.);v[3]=(163.85,168.76)+f(48,163.85,168.76);v[5]=(180.38,186.0)+f(80,180.38,186.0)
    t.voz('hotel',v,seg=1,sal=.22,eco=.05,ancho=.14,g=1.5,lo=110)
    return t.cierra(dict(b=-8.5,o=-15,s=-15.5,h=-19.5,x=-15,c=-17),dict(b=(16,.55),o=(8,.4),s=(9,.7),h=(3,.3),x=(3,.3),r=(14,.8)),dict(o=(.5,1.8),s=(.4,3.),h=(.12,.6),c=(.2,.9)),ec=dict(o=(.22,4,.5)))
def tp2():
    """Más cerca. La menor. Niebla: los acordes salen de lo que canta ella; el bombo, duro."""
    t=Tema('tp2','niebla',139,9,[(8,'Niebla'),(16,'Entra el bombo'),(16,'La estrofa'),(8,'Se queda sola'),(16,'Más cerca'),(8,'Respira el bombo'),(16,'Medianoche'),(16,'Más cerca, entero'),(8,'Se va')],ref=55.,L=-8.8)
    B=bombo(55.,.9,.09,.14,.95);t.bombo(B,'9...9...9...9...','1 2 4-5 7 8',no=[(39,12),(87,12),(63,12),(111,None)]);t.bombo(corta(B,None,170),'6.......6.......',list(range(4,8))+list(range(80,84)));tk_(t,11,55.,[(40,48),(72,88)])
    ES=['A2 / C4 E4 G4','A2 / C4 E4 G4','F2 / A3 C4 E4 G4','A2 / C4 E4 G4','E2 / G3 B3 D4 G4','E2 / G3 B3 D4 G4','F2 / A3 C4 E4 G4','G2 / B3 D4 G4'];CH=['A2 / C4 E4 G4','D2 / A3 C4 F4 A4','C3 / G3 D4 E4 G4','F2 / A3 C4 E4 G4','F2 / A3 C4 E4 G4','D2 / A3 C4 F4','A2 / C4 E4 G4','E2 / G3 B3 D4 G4'];ME=['A2 / C4 E4 A4','A2 / C4 E4 A4','F2 / A3 C4 E4 A4','F2 / A3 C4 E4 A4','D2 / A3 D4 F4','D2 / A3 D4 F4','A2 / C4 E4 G4','G2 / B3 D4 G4']
    pa=t.acordes(ES,'0 2',bajo=0)+t.acordes(CH,'3 4 7 8',bajo=0)+t.acordes(ME,'6',bajo=0);Z=colchon(pa,t.n,.35,.9);cv=t.curva([(0,.15),(8,.42),(9,.2),(24,.45),(40,.5),(47.9,.9),(48,.62),(64,.3),(72,.35),(86,.75),(88,.85),(104,.6),(112,.1)]);t.T['s']=corta(filtro(Z,cv),180,4200)
    # el grave rueda en semicorcheas y deja libre el sitio del bombo
    pb=lambda A,q,p:[(t.t(c,x),.86*t.b,(lambda m:m-12 if m>=40 else m)(voz_(A[(c-a)%8])[0])+(12 if x in(7,15) else 0),.85 if x%4==2 else .62) for a,b in t.z(q) for c in range(a,b) for x in p];g=pb(ES,'1',(2,3,6,7,10,11,14,15))+pb(ES,'2',(2,6,10,14))+pb(CH,'4 7',(2,3,6,7,10,11,14,15))+pb(CH,'5',(2,6,7,10,14,15))
    X=linea(g,t.n,.004,.003,.04,0,0,ANCHO3);X=filtro(np.tanh(X*1.8),t.curva([(0,.1),(8,.15),(24,.34),(40,.2),(48,.42),(64,.3),(72,.1),(88,.5),(104,.4),(111,.1)]));t.T['b']=corta(X,90)*.7+corta(linea(g,t.n,.004,.003,.04,0,2,UNO),None,170)*1.3
    # el arpegio: tapado, siempre moviéndose, tres notas en grupos de tres sobre cuatro
    ar=[]
    for A,q in((ES,'1 2'),(CH,'4 5 7'),(ME,'6')):
        for a,b in t.z(q):
            for k in range((b-a)*16):
                c=a+k//16;n=voz_(A[(c-a)%8])[1];
                if k%16 in(0,) and q!='6':continue
                ar.append((t.t(c,k%16),.7*t.b,n[(k%3)%len(n)],(.8,.5,.62)[k%3]))
    Y=linea(ar,t.n,.002,.002,.06,0,0,ANCHO3);t.T['p']=filtro(corta(Y,220),t.curva([(8,.0),(16,.22),(24,.35),(40,.3),(48,.62),(64,.3),(72,.15),(87,.8),(88,.7),(104,.5),(112,0)]))
    # la melodía que canta ella, por debajo, en niebla (así la canción está entera también sin voz)
    ml='0.0.15.E4 1.0.7.D4 1.8.8.F4 2.0.8.E4 2.8.8.D4 3.0.7.C4 3.8.29.C4 5.8.14.A3 7.12.4.E4';G=t.notas(ml,'4 7',8,.8)+t.notas('0.0.14.E4 1.0.16.F4 2.0.14.G4 3.0.24.E4 5.0.12.D4 6.0.14.C4 7.8.7.B3','7',8,.55,tras=12)+t.notas('0.8.8.E4 1.8.6.F4 2.0.12.E4 3.0.14.C4 4.8.8.B3 5.0.22.D4 7.0.14.B3','1',8,.6,corre=8);L_=linea(G,t.n,.07,.03,.35,.004);t.T['o']=corta(filtro(L_,t.curva([(0,.4),(48,.5),(64,.45),(88,.62),(104,.5)])),200,3600)
    ch=P909('Charles 2',lo=6500,ms=30);t.pega('h',ch,'..7...7...7...7.','1 2 4 5 7 8',.75,.1,no=range(8,16),lista=t.LH);t.pega('h',ch,'.4.3.4.3.4.3.4.3','4 7',.5,-.35,lista=t.LH);t.pega('h',P909('Plato 2',lo=5200,ms=130),'..6...6...6...6.','7',.75,.2,lista=t.LH);sh=seco('tr8','Sacudir',4000,None,60) if any(p[0]=='Sacudir' for p in next(k for k in _banco()['D'] if k[0]=='tr8')[2]) else seco('jak','Sacudir',3000,None,60);t.pega('x',sh,'5.3.6.3.5.3.6.4.','2 4 5 7',.6,.4)
    t.pega('x',seco('808','Tom 1',90,2200,140,-2),'...........6..5. ................','1 2 4 7',.55,-.3);t.pega('c',corta(P909('Caja 1',ms=170),260,6500),'....6.......6...','7',.7,lista=t.LC);redoble(t,corta(P909('Caja 1',ms=110),260),84,4,v=.55);redoble(t,corta(P909('Caja 1',ms=110),260),46,2,v=.4)
    t.env['sube']=[(20,24),(44,48),(84,88)];t.tonos(niebla=pa,grave=g,linea=G)
    t.voz('cerca',[(17,8,24),(41,7,32),(49,8,40,5),(57,8,48,5),(49,8,56,5),(96,8,73),(129,8,88,5),(137,7,96,5)],sal=.42,eco=.15,ancho=.3,g=.5)
    return t.cierra(dict(b=-9,p=-15,o=-14.5,s=-13,h=-19.5,x=-19,c=-17),dict(b=(15,.55),p=(9,.6),o=(7,.6),s=(10,.75),h=(3,.3),x=(3,.3),r=(12,.85)),dict(p=(.45,2.2),o=(.6,3.),s=(.35,3.2),c=(.4,1.6),h=(.1,.6)),ec=dict(o=(.2,8,.5)))
def tp3():
    """Hormigón. Fa sostenido. El bombo toca la melodía: sube y baja de tono en los redobles. Hierro de tres en tres contra cuatro."""
    t=Tema('tp3','duro',146,6,[(4,'PUM'),(12,'Se llena el hueco'),(16,'Tres contra cuatro'),(8,'El motor'),(8,'Se para la obra'),(24,'Cae el hormigón'),(8,'Hueco'),(16,'Con todo'),(8,'Salida')],ref=46.25,L=-8.0)
    B=bombo(46.25,1.35,.07,.12,1.);cort=lambda s_:(lambda y:y*np.linspace(1,0,len(y))[:,None]**.5)(transpon(np.stack([B,B],1),s_)[:int(.95*t.st)]) if B.ndim==1 else transpon(B,s_)[:int(.95*t.st)]
    t.bombo(B,'9...9...9...9...','0 1 3 6 8',no=[(39,8),(39,12),(103,None)]);t.bombo(B,'9...9...9...9... 9...9...9..69... 9...9...9...9... 9...9.6.9...9...','2 5 7',no=[(31,8),(31,12)]+[(c,x) for c in(55,63,71,87,95) for x in(8,12)])
    for c in(31,39,55,63,71,87,95):   # el redoble del propio bombo: cada golpe a otra altura
        for x,s_ in zip(range(8,16),((0,0,3,3,1,1,-2,0) if c%16<8 else (0,3,0,1,0,3,5,1))):pon(t.pista('k'),cort(s_),t.t(c,x)*SR,.8);t.GK.append(t.t(c,x)*SR);t.LK.append((c*4+x/4,.8))
    t.GK.sort();tk_(t,8.5,46.25,[(40,48)])
    # hierro: FM, cada tres casillas, tres alturas; al cabo de tres compases vuelve a empezar
    M=[];
    for q in t.z('2 3 5 7'):
        for i,k in enumerate(range(0,(q[1]-q[0])*16,3)):
            if k%4 or k%48==0:M.append((t.t(q[0]+k//16,k%16),.1,(54,54,66,54,55,54,66,57)[i%8],(1.,.55,.8,.6)[i%4]))
    I=metal(M,t.n,3.53,4.5,.03,.055,.3);I=np.tanh(corta(I,300)*1.6);t.T['o']=filtro(I,t.curva([(16,.25),(32,.7),(40,.8),(48,.75),(72,.5),(80,.9),(96,.95),(104,.3)]))
    # el motor: un rugido que resbala entre tres notas
    g=t.notas('0.0.3.Gb1 0.4.2.Gb1.7 0.7.4.A1 0.12.4.G1 1.0.3.Gb1 1.4.2.Gb1.7 1.7.4.E1 1.12.4.G1','3 5',2)+t.notas('0.2.2.Gb1 0.6.2.Gb1 0.10.2.A1 0.14.2.G1 1.2.2.Gb1 1.6.2.Gb1 1.10.2.B1 1.14.2.A1 2.2.2.Gb1 2.6.2.Gb1 2.10.2.A1 2.14.2.G1 3.2.4.C2 3.8.3.B1 3.12.4.G1','7',4);X=linea(g,t.n,.045,.004,.05,0,0,(np.array([-.22,-.1,0,.1,.21]),np.array([-.9,.4,0,-.4,.9])));w=.5+.5*np.sin(2*np.pi*np.arange(t.n)/t.st/6);X=filtro(np.tanh(X*3),np.clip(t.curva([(32,.35),(40,.6),(48,.55),(72,.6),(80,.65),(96,.8)])+.22*(w-.5),0,1));t.T['b']=corta(X,75)
    # cuando se para la obra: un acorde ancho y grave que se tensa y no resuelve hasta que cae el bombo
    D=t.acordes(['Gb2 / A3 C#4 E4','Gb2 / A3 C#4 E4','D2 / A3 C#4 F#4','D2 / A3 C#4 F#4','B1 / B3 D4 F#4','B1 / B3 D4 F#4','C#2 / B3 E#4 G#4'.replace('E#4','F4'),'C#2 / B3 F4 G#4'],'4',None,.8);t.T['s']=corta(filtro(colchon(D,t.n,.5,.6),t.curva([(40,.2),(47.5,.95),(48,.3)])),70,4500)
    G=t.notas('0.0.12.C#4 0.12.4.E4 1.0.14.F#4 2.0.10.A4 2.12.4.G#4 3.0.14.F#4 4.0.12.B4 4.12.4.A4 5.0.14.F#4 6.0.16.G#4 7.0.14.F4','4',8,.8);t.T['s']+=corta(linea(G,t.n,.09,.05,.4,.004),250,3000)*1.1
    t.pega('h',P909('Charles 2',lo=6000,ms=26),'.5.5.5.5.5.5.5.5','1 2 5',.6,.2,no=range(4,8),lista=t.LH);t.pega('h',P909('Abierto',lo=3800,ms=130),'..8...8...8...8.','2 3 5 7',.85,-.1,lista=t.LH);t.pega('h',P909('Plato 2',lo=4500,ms=170),'6.4.6.4.6.4.6.4.','7',.7,.25,lista=t.LH)
    t.pega('x',seco('dig','Metal 1',500,7000,60),'..............7. ................ ..........5...7. ................','1 2 5 7 8',.7,-.4);t.pega('x',P909('Tom 2',lo=100,hi=3000,ms=100),'................ ................ ................ ........6.6.5.5.','1 2 5 7',.7,.3)
    redoble(t,P909('Caja 2',lo=200,ms=100),44,4,v=.7);t.pega('c',np.pad(P909('Caja 2',lo=180,hi=9000,ms=130),((0,9),(0,0))),'....7.......7...','7',.6,lista=t.LC)
    t.env['sube']=[(28,32),(42,48),(76,80)];t.tonos(motor=g,acorde=D,linea=G)
    return t.cierra(dict(b=-9,o=-14.5,s=-9,h=-18.5,x=-15.5,c=-17),dict(b=(17,.6),o=(7,.35),s=(0,.5),h=(2,.25),x=(3,.3),r=(14,.8)),dict(o=(.35,1.1),s=(.4,2.6),x=(.5,1.6),c=(.25,.8)),ec=dict(x=(.2,4,.5)))
def tp4():
    """Humo de máquina. Re menor. Profundo: un acorde que se abre y se cierra, y una melodía larga que tarda dieciséis compases en decir lo suyo."""
    t=Tema('tp4','niebla',134,2,[(8,'Una luz al fondo'),(16,'El suelo se mueve'),(16,'El acorde respira'),(16,'La melodía entera'),(8,'Todo quieto'),(16,'Vuelve más hondo'),(8,'La respuesta'),(8,'Se apaga')],ref=36.71*1.3348,L=-9.2)
    B=bombo(49.,.7,.10,.15,.8);t.bombo(B,'9...9...9...9...','1-3 5-7',no=[(39,12),(95,None),(94,8),(94,12)]);tk_(t,9.5,49.,[(56,64)])
    AC=['D2 / A3 C4 F4','D2 / A3 C4 F4','D2 / A3 C4 E4','D2 / G3 Bb3 E4','Bb1 / A3 D4 F4','Bb1 / A3 D4 F4','G1 / G3 Bb3 F4','A1 / G3 D4 E4'];Q=t.acordes(AC,'0-2 5',"2.1 5.1 8.1 11.1",.7,0)+t.acordes(AC,'3 6 7',"2.1 5.1 10.1 13.1",.7,0);Y=colchon(Q,t.n,.002,.16,(np.array([-.13,-.05,.05,.13]),np.array([-.95,.5,-.5,.95])));lf=.5-.5*np.cos(2*np.pi*np.arange(t.n)/t.st/16/16);cv=np.clip(t.curva([(0,.18),(8,.25),(24,.35),(40,.3),(55,.45),(64,.3),(80,.45),(96,.1)])+.35*lf,0,1);t.T['p']=corta(filtro(Y,cv),170)
    lb=lambda A:[(voz_(x)[0]) for x in A];g=[]
    for a,b in t.z('1-3 5 6'):
        for c in range(a,b):
            m=lb(AC)[(c-a)%8];m=m+12 if m<31 else m
            for x,d,v,o in((2,1.6,.9,0),(6,1.6,.7,0),(7,.8,.5,12),(10,1.6,.9,0),(14,1.4,.75,0)) if c%4!=3 else ((2,1.6,.9,0),(6,1.6,.7,0),(10,2.6,.9,0),(13,2.4,.8,-2 if m!=33 else 0)):g.append((t.t(c,x),d*t.b,m+o,v))
    X=linea(g,t.n,.03,.004,.06,0,0,ANCHO3);t.T['b']=corta(filtro(np.tanh(X*1.5),t.curva([(0,.1),(24,.2),(40,.3),(64,.2),(80,.35)])),80)*.6+corta(linea(g,t.n,.02,.004,.05,0,2,UNO),None,170)*1.4
    # la melodía: pregunta de cuatro, la misma un escalón más arriba, sube al Do, y vuelve a casa por el La
    G=t.notas('0.0.10.A3 0.10.6.D4 1.0.20.F4 2.4.12.E4 3.0.16.D4 4.0.10.D4 4.10.6.F4 5.0.20.A4 6.4.6.G4 6.10.6.F4 7.0.16.E4 8.0.10.A4 8.10.6.C5 9.0.24.A4 10.8.8.G4 11.0.16.E4 12.0.8.F4 12.8.8.E4 13.0.16.D4 14.0.8.Bb3 14.8.8.D4 15.0.6.C#4 15.6.10.A3'.replace('C#4','E4'),'3 5',16,.8)+t.notas('0.8.8.D5 1.0.24.C5 2.8.8.A4 3.0.16.C5 4.0.16.A4 5.0.12.F4 5.12.4.G4 6.0.16.G4 7.0.14.E4','6',8,.7);L_=linea(G,t.n,.11,.05,.5,.005);t.T['o']=corta(filtro(L_,t.curva([(40,.35),(56,.6),(64,.4),(80,.65),(88,.7)])),190,3400)
    D=t.notas('0.0.126.D2 0.0.126.A2 0.0.126.F3','0',8,.7)+t.acordes(AC,'4 6',None,.7);t.T['s']=corta(filtro(colchon(D,t.n,.9,1.4),t.curva([(0,.1),(8,.35),(56,.2),(64,.7),(80,.4),(88,.5)])),75,2600)
    t.pega('h',P909('Charles 2',lo=7000,ms=26),'..6...6...6...6.','1-3 5 6 7',.7,.12,lista=t.LH);t.pega('h',seco('808','Charles 1',7500,None,22),'3.2.3.2.3.2.3.24','2 3 5 6',.5,-.4,lista=t.LH);t.pega('x',seco('jak','Mano 1',200,4500,120),'...6..4...5..4.. ...6..4.....6.4.','2 3 5 6',.55,.35);t.pega('x',seco('jak','Mano 2',140,3800,140),'.......5........ ..........5.....','2 3 5 6',.55,-.3);t.pega('c',seco('808','Aro',400,6000,45),'....7.......7..3','3 5 6',.6,.05,lista=t.LC)
    t.env['sube']=[(36,40),(60,64)];t.tonos(acorde=Q,grave=g,linea=G,suelo=D)
    return t.cierra(dict(b=-7.5,p=-12.5,o=-13,s=-15,h=-20,x=-18,c=-20),dict(b=(14,.6),p=(8,.6),o=(5,.6),s=(6,.7),h=(3,.3),x=(3,.3),r=(12,.85)),dict(p=(.55,2.8),o=(.6,3.4),s=(.3,3.),x=(.3,1.4),c=(.3,1.4)),ec=dict(p=(.26,4,.62),o=(.14,8,.5)))
def tp5():
    """Corriente. Sol menor. Un solo instrumento que se va poniendo nervioso: seis dibujos de ácido, cambio de tono a la mitad y vuelta."""
    t=Tema('tp5','duro',137,7,[(8,'A oscuras'),(16,'Primer dibujo'),(16,'Se acelera'),(8,'Sin suelo'),(16,'Cambia de tono'),(8,'Medio cargador'),(16,'Al rojo'),(8,'Se descarga')],ref=49.,L=-8.4)
    B=bombo(49.,1.,.085,.13,1.05);t.bombo(B,'9...9...9...9... 9...9...9...9... 9...9...9...9... 9...9...9...9..7','1 2 4 6',no=[(39,12),(63,12)]);t.bombo(B,'9...9...9...9...','5 7',no=[(95,None)]);tk_(t,11,49.)
    # acento '^', resbala '~'
    P=dict(a='G1 . G1 . Bb1~ G1 . ^G2 . G1 . F1 G1~ . ^D2 .',b='G1 G1 ^G2 . G1 Bb1~ C2 . ^G1 . G1 G2~ F2 . ^D2 C2',c='G1 ^G1 . G2~ G1 . ^Bb1 G1 . G1 ^F2~ G2 . D2 ^C2 Bb1',d='^G1 G2 G1 ^Bb2~ G2 G1 F2 ^G1 G2 G1 ^D2 F2~ G2 G1 ^C2 Bb1')
    def E_(p,q,tr=0,med=0,ult=None):
        o=[]
        for a,b in t.z(q):
            for c in range(a,b):
                w=(ult if ult and c%4==3 else P[p]).split()
                for x,k in enumerate(w):
                    if k=='.' or(med and x%2):continue
                    o.append((t.t(c,x),t.b*.92,NT(k.strip('^~'))+tr,1. if '^' in k else .35,1 if '~' in k else 0))
        return o
    fin='G1 G1 ^G2 . Bb1 ^C2 . Db2~ ^D2 . F2 . ^G2 F2~ D2 Bb1'
    E=E_('a','0 1',ult=fin)+E_('b','2',ult=fin)+E_('b','3',12)+E_('c','4',3,ult=fin)+E_('a','5',0)+E_('d','6',ult=fin)+E_('a','7');ab=t.curva([(0,-2.2),(8,-1.),(16,-.6),(24,.1),(40,1.0),(41,.2),(47.5,1.7),(48,.5),(56,.2),(64,1.1),(65,-.8),(72,-.2),(80,.7),(88,1.35),(89,1.),(96,-2.2)])
    X=riff(E,t.n,ab,380,2.4,.13,5.2,.5,.35,1.35);v=t.curva([(0,.5),(8,.85),(40,1),(48,1),(64,.8),(72,1),(92,1),(96,0)])[:,None];t.T['o']=X*v
    # el acorde: dos notas nada más, largas, que cuentan por dónde va la armonía
    H=['G2 / D4 G4 Bb4','G2 / D4 G4 Bb4','Eb2 / D4 G4 Bb4','Eb2 / D4 G4 Bb4','C2 / Eb4 G4 Bb4','C2 / Eb4 G4 Bb4','D2 / D4 F4 A4','D2 / D4 F4 A4'];pa=t.acordes(H,'2 3 6',None,.7,0)+t.acordes(H,'4',None,.7,0,0,3);t.T['s']=corta(filtro(colchon(pa,t.n,.5,.9),t.curva([(24,.1),(40,.45),(47.5,.85),(48,.4),(64,.5),(72,.4),(88,.6)])),220,3000)
    bj=t.notas('0.2.2.G1 0.6.2.G1 0.10.2.G1 0.14.2.G1','1 2 5 6',1,.8)+t.notas('0.2.2.Bb1 0.6.2.Bb1 0.10.2.Bb1 0.14.2.Bb1','4',1,.8);t.T['b']=corta(linea(bj,t.n,.004,.004,.05,0,2,UNO),34,220)
    t.pega('h',P909('Charles 2',lo=6500,ms=28),'5.3.7.3.5.3.7.3.','1 2 4 6',.6,.25,no=range(8,16),lista=t.LH);t.pega('h',P909('Abierto',lo=4200,ms=160),'..8...8...8...8.','2 4 6',.8,-.1,no=range(24,32),lista=t.LH)
    ar=seco('808','Aro',500,7000,40);t.pega('x',ar,'7..7..7...7.7... 7..7..7..7..7.7.','2 4 6',.5,-.3);t.pega('x',seco('808','Tom 1',80,2500,160),'................ ................ ................ ....8..8..6.6...','1 2 4 6',.75,.25);t.pega('x',seco('808','Tom 1',70,2500,200,-5),'................ ................ ................ ..............8.','1 2 4 6',.8,-.2)
    redoble(t,P909('Caja 1',lo=200,ms=110),45,3,v=.7);redoble(t,P909('Caja 1',lo=200,ms=110),70,2,v=.5);t.env['sube']=[(20,24),(44,48),(68,72)];t.tonos(acorde=pa)
    return t.cierra(dict(b=-10,o=-9.5,s=-16,h=-19,x=-16.5,c=-15),dict(b=(16,.5),o=(11,.5),s=(9,.7),h=(3,.3),x=(3,.3),r=(14,.8)),dict(o=(.22,1.8),s=(.5,3.),x=(.3,1.2),c=(.3,1.)),ec=dict(o=(.10,4,.45),x=(.12,4,.4)))
def tp6():
    """Última bala. Do sostenido menor. Bombo duro y piano: la melodía cuenta algo y el bombo no la deja terminar."""
    t=Tema('tp6','duro',142,1,[(8,'El piano solo'),(16,'El bombo entra debajo'),(16,'La primera vuelta'),(8,'Silencio'),(16,'La melodía entera'),(8,'Solo la rueda'),(8,'Última subida'),(16,'La última'),(8,'Queda el piano')],ref=51.9,L=-8.4)
    B=bombo(51.9,1.15,.085,.13,1.);t.bombo(B,'9...9...9...9... 9...9...9...9... 9...9...9...9... 9...9...9...9.7.','1 2 4 7',no=[(39,12),(63,12),(95,12)]);t.bombo(B,'9...9...9...9...','5');tk_(t,10,51.9)
    AC=['C#3 / G#3 E4','C#3 / G#3 E4','A2 / A3 E4','A2 / A3 E4','F#2 / A3 C#4','F#2 / A3 C#4','G#2 / G#3 C4','G#2 / G#3 C4']
    ml='0.0.6.C#5 0.6.2.B4 0.8.8.G#4 1.0.4.E4 1.4.4.G#4 1.8.8.B4 2.0.6.C#5 2.6.2.B4 2.8.8.A4 3.0.4.E4 3.4.4.A4 3.8.8.C#5 4.0.6.E5 4.6.2.D#5 4.8.8.C#5 5.0.4.A4 5.4.4.C#5 5.8.8.F#5 6.0.6.E5 6.6.2.D#5 6.8.8.C5 7.0.4.G#4 7.4.4.C5 7.8.7.D#5'
    m2='0.0.6.C#5 0.6.2.B4 0.8.8.G#4 2.0.6.C#5 2.6.2.B4 2.8.8.A4 4.0.12.A4 5.0.8.C#5 5.8.8.A4 6.0.12.G#4 7.0.12.C5'
    pm=t.notas(m2,'0 2',8,.66)+t.notas(ml,'3 4 7',8,.74)+t.notas(m2,'8',8,.55);iz=t.acordes(AC,'0 3 8','0.3 3.3 6.2 8.3 11.3 14.2',.5)+t.acordes(AC,'2 4 6 7','0.2 3.2 6.2 8.2 11.2 14.2',.52)
    p=musico('detroit');M=toca(p,pm,t.n,.18);W=toca(p,iz,t.n,.05);cv=t.curva([(0,.5),(8,.45),(24,.55),(39,.85),(40,.6),(47,1),(48,1),(72,.2),(79.5,1),(80,1),(96,.8),(104,.45)]);t.T['p']=corta(M,170)*1.15+filtro(corta(W,120),cv)*.8;t.T['p']=doma(campana(t.T['p'],320,-2.5,.8),11)
    R_=[(t.t(c,x),t.b*.8,voz_(AC[(c-a)%8])[0]-12 if voz_(AC[(c-a)%8])[0]>=45 else voz_(AC[(c-a)%8])[0],.85 if x%4==2 else .6) for a,b in t.z('1 2 4 5 7') for c in range(a,b) for x in((2,3,6,7,10,11,14,15) if a>=48 else (2,6,10,14))];X=linea(R_,t.n,.004,.003,.05,0,0,ANCHO3);t.T['b']=corta(filtro(np.tanh(X*2),t.curva([(8,.1),(24,.2),(40,.35),(48,.42),(72,.2),(80,.5),(96,.3)])),90)*.7+corta(linea(R_,t.n,.004,.003,.04,0,2,UNO),None,170)*1.25
    G=t.notas(ml,'4 7',8,.8,tras=-12)+t.notas(ml,'7',8,.5);L_=linea(G,t.n,.05,.01,.25,.003);t.T['o']=corta(filtro(L_,t.curva([(40,.4),(64,.55),(80,.65),(96,.7)])),200,4000)
    pa=t.acordes(['C#3 / G#3 C#4','C#3 / G#3 C#4','A2 / A3 E4','A2 / A3 E4','F#2 / A3 C#4','F#2 / A3 C#4','G#2 / G#3 C4 F#4','G#2 / G#3 C4 F#4'],'3 4 6 7',None,.6,0);t.T['s']=corta(filtro(colchon(pa,t.n,.3,.8),t.curva([(40,.15),(47.5,.7),(48,.4),(72,.1),(79.5,.9),(80,.55)])),220,3000)
    t.pega('h',P909('Abierto',lo=4000,ms=140),'..8...8...8...8.','2 4 7',.8,-.08,lista=t.LH);t.pega('h',P909('Charles 2',lo=6500,ms=28),'..6...6...6...6.','1 5',.7,.1,lista=t.LH);t.pega('h',P909('Charles 2',lo=6500,ms=26),'.3.4.3.4.3.4.3.4','4 7',.5,.3,lista=t.LH);t.pega('x',seco('urb','Metal 1',500,8000,70),'................ ............6...','1 2 5',.6,-.35);t.pega('x',P909('Tom 1',lo=90,hi=2600,ms=120),'................ ................ ................ ......6...6.6...','1 2 4 5 7',.65,.3)
    redoble(t,P909('Caja 2',lo=200,ms=110),44,4,v=.55);redoble(t,P909('Caja 2',lo=200,ms=110),72,8,v=.8);t.pega('c',P909('Caja 2',lo=220,hi=8000,ms=120),'....6.......6...','7',.6,lista=t.LC);t.env['sube']=[(36,40),(44,48),(74,80)];t.tonos(mano=pm,izquierda=iz,grave=R_,niebla=pa,linea=G)
    return t.cierra(dict(b=-9.5,p=-9,o=-15,s=-15.5,h=-19,x=-17,c=-16),dict(b=(16,.55),p=(6,.45),o=(8,.6),s=(10,.75),h=(3,.3),x=(3,.3),r=(12,.8)),dict(p=(.30,2.6),o=(.5,2.8),s=(.4,3.),x=(.5,1.8),c=(.25,.9)))
# ------------------------------------------------------------------ HOUSE
def casa_bat(t,q,fuerte='',sitio=.5,kit='jak'):
    """Percusión de manos y sacudidor, todo en su casilla."""
    t.pega('x',seco(kit,'Sacudir',3000,12000,60),'3.4.7.4.3.4.7.4.',q,.55,-.35);t.pega('x',seco('jak','Mano 1',180,5000,130),'...6..5....5..6. ...6..5...4..5..',q,.5,.35);t.pega('x',seco('jak','Mano 2',140,4000,150),'.......4........ ..........6.....',q,.5,.45)
def hn1():
    """Perfil bajo. Mi menor. House con la voz de Dusty Zonda: el piano contesta en los huecos que deja."""
    t=Tema('hn1','house',125,4,[(8,'Bombo y bajo'),(8,'Primera estrofa'),(4,'Sube'),(12,'Perfil bajo'),(8,'Segunda estrofa'),(4,'Sube'),(12,'Perfil bajo otra vez'),(8,'El piano solo'),(16,'Vuelve entero'),(8,'Salida')],ref=41.2*1.189,L=-10.)
    B=bombo(49.,.6,.08,.12,.95);t.bombo(B,'9...9...9...9...','0-6 8 9',no=[(19,12),(43,12),(87,None),(19,8),(43,8)])
    V=['E2 / G3 B3 D4','E2 / G3 B3 D4','C2 / G3 B3 E4','D2 / F#3 A3 E4'];S_=['A2 / G3 C4 E4','C2 / G3 C4 E4','D2 / A3 D4 F#4','D2 / A3 D4 F#4'];C=['E2 / G3 B3 D4 G4','C2 / G3 B3 D4 G4','D2 / F#3 A3 D4 F#4','D2 / A3 D4 E4','E2 / G3 B3 D4 G4','C2 / G3 B3 D4 G4','G2 / G3 B3 D4 G4','D2 / A3 D4 F#4']
    p=musico('chicago');chi='0.1 3.1 6.1 8.1 11.1 14.1';pi=t.acordes(V,'1 4','2.1 7.1 10.1',.55,0)+t.acordes(S_,'2 5','0.3 6.3 12.4',.62,0)+t.acordes(C,'3 6 7 8',chi,.72,1)+t.acordes(C,'8',chi,.3,0,0,12)
    t.T['p']=doma(campana(filtro(corta(toca(p,pi,t.n,.04),130),t.curva([(8,.3),(16,.45),(19.8,.8),(20,1),(32,.4),(40,.5),(43.8,.9),(44,1),(56,.45),(63.5,1),(64,1),(88,1)])),320,-2.5,.8),11.5)
    bl=lambda A,q,F:[(t.t(c,x),d*t.b,(lambda m:m+12 if m<28 else m-12 if m>43 else m)(voz_(A[(c-a)%len(A)])[0])+o,v) for a,b in t.z(q) for c in range(a,b) for x,d,o,v in F];F1=((2,1.6,0,.9),(6,1.6,0,.8),(9,.8,0,.6),(10,1.6,0,.9),(14,1.6,0,.85));F2=((2,1.6,0,.9),(5,.8,12,.55),(6,1.6,0,.9),(10,1.6,0,.9),(13,.8,12,.55),(14,1.6,0,.9))
    g=bl(V,'0 1 4 9',F1)+bl(S_,'2 5',((0,14.,0,.8),))+bl(C,'3 6 8',F2);t.T['b']=corta(toca(musico('organo'),g,t.n,.03,0.),90,2600)*.7;sb=linea(g,t.n,.004,.004,.05,0,2,UNO);t.T['b']=t.T['b']*dB(-niv2(t.T['b']))+corta(sb,None,170)*dB(-niv2(sb)+1)
    G=t.notas('0.0.8.E4 0.12.4.E4 1.0.7.E4 1.8.6.D4 2.0.8.F#4 3.0.8.F#4 3.10.3.A4 3.13.3.G4 4.0.10.E4 5.0.7.E4 5.8.8.D4 6.0.14.D4 7.8.8.F#4','8',8,.7)+t.notas('0.0.24.B3 2.0.20.D4 4.0.24.B3 6.0.12.D4 7.0.12.A3','7',8,.7);t.T['o']=corta(linea(G,t.n,.05,.02,.3,.003),220,3200)
    pa=t.acordes(S_,'2 5',None,.7,0)+t.acordes(C,'3 6 7 8',None,.6,0);t.T['s']=corta(filtro(colchon(pa,t.n,.3,.6),t.curva([(16,.1),(20,.6),(21,.35),(40,.1),(44,.6),(45,.35),(56,.2),(64,.7),(65,.4)])),230,2800)
    casa_bat(t,'1 3 4 6 8 9');t.pega('h',P909('Abierto',lo=4200,ms=110),'..8...8...8...8.','3 6 8 9',.75,.08,lista=t.LH);t.pega('h',P909('Charles 2',lo=6500,ms=28),'..6...6...6...6.','0 1 4',.7,.08,lista=t.LH);t.pega('c',seco('808','Aro',400,7000,45),'....7.......7...','0 1 4',.6,.1,lista=t.LC);t.pega('c',corta(P909('Palmas',ms=130),420),'....8.......8...','3 6 8',.8,lista=t.LC)
    t.env['sube']=[(18,20),(42,44),(60,64)];t.tonos(piano=[x for x in pi],bajo=g,niebla=pa,linea=G)
    t.mueve=dict(b=5);t.voz('cuelga',[(8,8,8,9),(16,4,16,1.5),(20,11.3,20,6),(32,8,32,6),(40,4,40,1.5),(44,10.6,44,6),(75,8,56,0),(84,10.6,64,6),(100,2.6,80,6)],sal=.22,eco=.10,ancho=.22,g=.5)
    return t.cierra(dict(b=-4.5,p=-5.5,o=-13,s=-15,h=-15.5,x=-16,c=-13),dict(b=(10,.45),p=(4,.4),o=(5,.6),s=(9,.75),r=(8,.7)),dict(p=(.16,1.9),o=(.45,2.4),c=(.14,.7),x=(.12,.8)))
def hn2():
    """Cúbreme. Do menor. Deep house oscuro alrededor de Rhiannon Ascension: Rhodes, un bajo que respira y nada de palmas."""
    t=Tema('hn2','deep',120,0,[(8,'Dos notas'),(16,'Primera estrofa'),(8,'La manta'),(12,'Cúbreme'),(4,'Sin aire'),(8,'Contesta la niebla'),(16,'Segunda estrofa'),(16,'Cúbreme, más hondo'),(8,'Se queda')],ref=49.,L=-10.8)
    B=bombo(49.,.5,.085,.13,.8);t.bombo(B,'9...9...9...9...',list(range(4,8)));t.bombo(B,'9...9...9...9...','1-3 5 7');t.bombo(B,'9...9...9...9...',list(range(64,72))+list(range(88,92)))
    # acordes abiertos, sin la nota que va a cantar ella: así nunca se rozan
    c_,a_,f_,g_,b_='C2 / G3 Bb3 F4','Ab1 / Eb3 G3 C4','F2 / C4 F4','G1 / F3 Bb3 D4','Bb1 / F3 Bb3 C4'
    W=[c_,c_,a_,a_,c_,c_,a_,g_, c_, c_,a_,f_,c_,c_,a_,f_,c_,c_,a_,f_,g_,c_,a_,f_,g_, a_,a_,b_,b_,a_,a_,b_,c_, c_,g_,a_,f_,c_,g_,a_,a_, a_,a_,c_,c_,c_,a_,b_]
    W+=[c_,a_,f_,g_,c_,a_,f_,g_, c_,c_,c_,a_,f_,c_,c_,a_,f_,g_,a_,a_,b_,b_,a_,a_,b_,b_,c_,g_,a_,f_,c_,g_,a_,f_,c_,g_,c_,f_,c_,g_,c_,c_,c_,a_,f_,c_,c_,c_];assert len(W)==t.com,len(W)
    def ac(q,fig,v,bajo=0,arr=0):
        o=[]
        for a,b in t.z(q):
            for c in range(a,b):
                g,R_=voz_(W[c])
                for x,d in fig[(c-a)%len(fig)]:o+=[(t.t(c,x),d*t.b*.95,m+arr,v*(1 if x%4==0 else .9)) for m in R_]
        return o
    r7=ac('0 1 6',[[(0,7),(10,5)],[(0,5),(6,8)]],.5)+ac('2 4 8',[[(0,15)]],.5)+ac('3 5 7',[[(0,2.5),(3,2.5),(10,5)],[(2,3),(6,2),(11,4)]],.62);t.T['p']=doma(campana(corta(toca(musico('r77'),r7,t.n,.12),110,7500),300,-2.,.8),11)
    pn=ac('3 7',[[(0,1.4),(3,1.4),(6,1.4)],[(8,1.4),(11,1.4),(14,1.4)]],.5,0,12);t.T['g']=filtro(corta(toca(musico('detroit'),pn,t.n,.05),250),t.curva([(32,.35),(43,.8),(72,.4),(87,.95)]))
    g=[]
    for a,b in t.z('1 2 3 5 6 7'):
        for c in range(a,b):
            m=voz_(W[c])[0];m=m+12 if m<31 else m;n=voz_(W[min(c+1,t.com-1)])[0];n=n+12 if n<31 else n
            for x,d,o,v in ((0,2.6,0,.85),(3,1.,0,.55),(6,3.,0,.8),(11,1.,7,.5),(14,1.8,0 if n==m else(1 if n>m else -1)*0,.7)):g.append((t.t(c,x),d*t.b,m+o if not(o==7 and m+7>45) else m-5,v))
    sb=linea(g,t.n,.012,.006,.06,0,2,UNO);fm=corta(toca(musico('fm'),g,t.n,.04,0.),85,1500);t.T['b']=corta(sb,None,190)*dB(-niv2(sb))+fm*dB(-niv2(fm)-3.5)
    G=t.notas('0.8.4.C4 0.12.4.Bb3 1.0.14.Eb4 2.0.6.F4 2.8.4.Eb4 2.12.4.C4 3.0.14.D4 4.8.4.Eb4 4.12.4.F4 5.0.14.G4 6.0.6.Ab4 6.8.4.G4 6.12.4.F4 7.0.14.D4','5',8,.8)+t.notas('0.0.30.G4 2.0.30.F4 4.0.28.G4 6.0.28.Eb4','7',8,0.0001);G=[x for x in G if x[3]>.01];t.T['o']=corta(linea(G,t.n,.08,.04,.4,.004),200,2800)
    pa=ac('2 3 4 5 7 8',[[(0,16)]],.6);t.T['s']=corta(filtro(colchon(pa,t.n,.5,.9),t.curva([(24,.1),(32,.35),(44,.2),(48,.45),(72,.3),(88,.4),(96,.1)])),200,2400)
    t.pega('x',seco('jak','Sacudir',3500,11000,55),'3.2.6.2.3.2.6.3.','1 2 3 5 6 7',.5,-.3,no=range(8,16));t.pega('x',seco('jak','Mano 2',140,3600,150),'......5....5.... ...5......5...4.','2 3 5 7',.5,.35);t.pega('h',P909('Charles 2',lo=6500,ms=30),'..6...6...6...6.','1 2 5 6',.65,.1,lista=t.LH);t.pega('h',P909('Abierto',lo=4500,ms=120),'..7...7...7...7.','3 7',.65,.1,lista=t.LH);t.pega('c',seco('so2','Aro',350,7000,70),'....7.......7... ....7.......7..3','1-3 5-7',.65,-.05,lista=t.LC)
    t.env['sube']=[(28,32),(68,72)];t.tonos(rhodes=r7,piano=pn,bajo=g,niebla=pa,linea=G)
    t.voz('cubre',[(1,39.6,9,8.6)],sal=.28,eco=.10,ancho=.25,g=0);t.voz('cubre2',[(1,41,57,-6)],sal=.28,eco=.10,ancho=.25,g=0)
    return t.cierra(dict(b=-4,p=-6.5,g=-12,o=-13,s=-15.5,h=-16.5,x=-17,c=-15),dict(b=(9,.45),p=(3,.4),g=(4,.4),o=(5,.6),s=(8,.75),r=(7,.7)),dict(p=(.18,2.),g=(.4,2.2),o=(.55,2.8),c=(.3,1.1),x=(.15,.9)),ec=dict(g=(.12,4,.5)))
def hn3():
    """Doble llave. Fa menor. Garage de Londres: el bombo salta el tercer golpe, el bajo de órgano pregunta y los acordes contestan cortos."""
    t=Tema('hn3','garage',131,5,[(8,'Las llaves'),(8,'Entra el bajo'),(16,'El acorde'),(8,'La melodía'),(8,'Se para'),(16,'Doble llave'),(8,'Bajo y batería'),(16,'Con todo'),(8,'Salida')],ref=43.65,sw=.53,L=-10.8)
    B=bombo(49.,.6,.065,.10,1.);t.bombo(B,'9.........8..... 9......5..8.....','0-3 5-8',no=[(95,None)]);sn=seco('s90','Caja 1',160,9000,130);cl=corta(P909('Palmas',ms=90),500)
    t.pega('c',sn,'....9.......9...','1-3 5-7',.8,lista=t.LC);t.pega('c',seco('808','Aro',400,8000,40),'...4...3.4....4. ...4...3.4..5...','0-3 5-8',.45,.25);t.pega('h',P909('Charles 2',lo=6500,ms=30),'7.34..743.7..47.','0-3 5-8',.6,.15,lista=t.LH);t.pega('h',P909('Abierto',lo=4500,ms=90),'..........7..... ......7.........','2 3 5 7',.7,-.1,lista=t.LH);t.pega('x',seco('s90','Charles 1',5000,None,25),'.3...3...3...3..','2 5 7',.5,-.4)
    AC=['F2 / Ab3 C4 Eb4 G4','F2 / Ab3 C4 Eb4 G4','Db2 / Ab3 C4 Eb4 F4','Db2 / Ab3 C4 Eb4 F4','Bb1 / Ab3 C4 Db4 F4'.replace('C4 Db4','Db4'),'Bb1 / Ab3 Db4 F4','C2 / G3 Bb3 Eb4','C2 / G3 Bb3 E4'];P1='0.1 5.1 11.3';pi=t.acordes(AC,'2 3',"3.1 6.2 13.2",.6,0)+t.acordes(AC,'5 7',"0.1 3.1 6.2 11.1 13.2",.68,0)+t.acordes(AC,'4','0.10 10.5',.5,0);t.T['p']=doma(corta(toca(musico('ep1'),pi,t.n,.05),150,7500),11.5)
    lead=t.notas('0.6.2.C5 0.8.4.Eb5 0.13.3.C5 1.3.9.Bb4 2.6.2.Ab4 2.8.4.C5 2.13.3.Ab4 3.3.9.F4 4.6.2.F4 4.8.4.Ab4 4.13.3.Bb4 5.3.9.Db5 6.0.6.C5 6.6.6.Bb4 6.13.3.G4 7.3.9.C5','3 5 7',8,.75);t.T['g']=corta(toca(musico('detroit'),lead,t.n,.12),200)
    F=dict(F='F1',D='Db1',B='Bb1',C='C2');g=t.notas('0.0.3.F1 0.6.1.F2.6 0.7.2.F1 0.11.1.Ab1 0.13.2.C2 1.0.3.F1 1.6.1.F2.6 1.7.2.Eb1 1.13.3.Eb1 2.0.3.Db1 2.6.1.Db2.6 2.7.2.Db1 2.11.1.F1 2.13.2.Ab1 3.0.3.Db1 3.6.1.Db2.6 3.7.2.Db1 3.13.3.C1 4.0.3.Bb1 4.6.1.Bb2.6 4.7.2.Bb1 4.13.2.Ab1 5.0.3.Bb1 5.7.2.F1 5.13.3.Bb1 6.0.3.C2 6.6.1.C3.6 6.7.2.C2 6.13.2.G1 7.0.3.C2 7.7.2.C2 7.13.2.C1','1-3 5-8',8,.85);bo=corta(toca(musico('organo'),g,t.n,.03,0.),80,2400);sb=corta(linea(g,t.n,.006,.004,.05,0,2,UNO),30,180);t.T['b']=bo*dB(-niv2(bo)-1.5)+sb*dB(-niv2(sb))
    pa=t.acordes(AC,'3 4 7',None,.6,0);t.T['s']=corta(filtro(colchon(pa,t.n,.3,.6),t.curva([(32,.2),(40,.3),(47.5,.8),(48,.3),(72,.4)])),230,2600);t.mueve=dict(b=7);t.env['sube']=[(28,32),(44,48),(68,72)];t.tonos(teclas=pi,piano=lead,bajo=g,niebla=pa);redoble(t,sn,46,2,v=.5)
    return t.cierra(dict(b=-4,p=-7.5,g=-8.5,s=-15,h=-15.5,x=-19,c=-7.5),dict(b=(6,.35),p=(3,.3),g=(2,.3),s=(7,.5),r=(5,.5)),dict(p=(.18,1.4),g=(.22,2.),c=(.12,.7)))
def hn4():
    """Suela de goma. Re dórico. House de sótano sin palmas: Rhodes, bajo con dedos y una melodía que entra tarde y se queda."""
    t=Tema('hn4','deep',122,2,[(8,'Suela y suelo'),(16,'El bajo anda'),(16,'El Rhodes'),(8,'Otra luz'),(16,'La melodía'),(8,'A solas'),(16,'Todos'),(8,'Se van yendo')],ref=49.,sw=.52,L=-10.8)
    B=bombo(49.,.45,.09,.13,.75);t.bombo(B,'9...9...9...9...','0-4 6 7',no=[(95,None),(39,12)]);A=['D2 / F3 C4 E4 A4','D2 / F3 C4 E4 A4','G2 / F3 B3 E4 A4','G2 / F3 B3 E4 A4'];O=['Bb1 / F3 A3 D4 G4'.replace(' G4',''),'Bb1 / F3 A3 D4','A1 / G3 D4 E4','A1 / G3 C#4 E4'.replace('C#4','C4')]
    r=t.acordes(A,'2 4 6',"0.2 3.4 10.1 11.4",.58,0)+t.acordes(O,'3 5',"0.6 7.8",.55,0);t.T['p']=doma(campana(corta(toca(musico('r77'),r,t.n,.12),110,7800),300,-2,.8),11)
    bn=lambda q,L_:t.notas(L_,q,4,.85);g=bn('0 1 2 4 6 7','0.0.3.D2 0.4.1.D2.5 0.6.2.F2 0.8.3.G2 0.12.1.A2.6 0.14.2.C2 1.0.3.D2 1.6.2.D2.6 1.10.2.A1 1.13.2.C2 2.0.3.G1 2.4.1.G1.5 2.6.2.B1 2.8.3.D2 2.12.1.D2.6 2.14.2.F2 3.0.3.G2 3.6.2.F2.6 3.10.2.D2 3.13.2.C2')+bn('3 5','0.0.6.Bb1 0.10.4.F2 1.0.6.Bb1 1.10.2.D2 1.13.2.C2 2.0.6.A1 2.10.4.E2 3.0.6.A1 3.10.2.G1 3.13.2.A1');t.T['b']=doma(campana(corta(toca(musico('ba3'),g,t.n,.05,0.),36,3000),95,1.5,.8),8)
    G=t.notas('0.4.4.A4 0.8.4.C5 0.12.8.B4 1.8.8.A4 2.0.12.E4 2.12.4.G4 3.0.14.A4 4.4.4.A4 4.8.4.C5 4.12.8.D5 5.8.8.C5 6.0.10.B4 6.10.6.A4 7.0.14.E4','4 6',8,.75)+t.notas('0.0.12.F4 0.12.4.A4 1.0.14.D5 2.0.12.C5 2.12.4.A4 3.0.14.G4','5',4,.7);t.T['o']=corta(linea(G,t.n,.06,.02,.35,.004),220,3000)
    t.T['g']=corta(toca(musico('gu1'),t.notas('0.2.1.A3 0.5.1.C4 0.10.1.A3 1.2.1.A3 1.5.1.C4 1.13.2.D4 2.2.1.B3 2.5.1.D4 2.10.1.B3 3.2.1.B3 3.7.1.D4 3.13.2.A3','1 2 4 6',4,.6),t.n,.03),200,6500)
    pa=t.acordes(A,'4 6',None,.6,0)+t.acordes(O,'3 5',None,.6,0);t.T['s']=corta(filtro(colchon(pa,t.n,.5,.8),t.curva([(40,.2),(48,.3),(64,.25),(71,.6),(72,.35)])),220,2400)
    casa_bat(t,'1 2 4 6 7');t.pega('h',P909('Abierto',lo=4500,ms=95),'..7...7...7...7.','2 4 6',.65,.1,lista=t.LH);t.pega('h',P909('Charles 2',lo=6500,ms=28),'..6...6...6...6.','0 1 3 7',.65,.1,lista=t.LH);t.pega('c',corta(bate('snare_center_vl13'),200,9000),'....6.......6... ....6..3....6...','1 2 3 4 6',.6,-.05,lista=t.LC);t.pega('c',seco('so2','Aro',350,7000,60),'...4......4.....','2 4 6',.5,.3);t.mueve=dict(g=5);t.env['sube']=[(68,72)];t.tonos(rhodes=r,bajo=g,linea=G,niebla=pa)
    return t.cierra(dict(b=-4,p=-6,g=-13,o=-11.5,s=-16,h=-16.5,x=-15.5,c=-14),dict(b=(7,.4),p=(3,.4),g=(2,.3),o=(4,.5),s=(8,.7),r=(6,.7)),dict(p=(.16,1.8),g=(.25,1.6),o=(.45,2.4),c=(.2,.8),x=(.14,.8)))
# ------------------------------------------------------------------ HIP HOP Y LOFI
def caja_(kit,nom,v=.25):
    a=corta(seco(kit,nom),130);b=corta(bate('snare_center_vl31'),200);o=np.zeros((max(len(a),len(b)),2));o[:len(a)]+=a*.85;o[:len(b)]+=b*v;return o
def charles():return [corta(bate(f'hh_closed_vl{v}_rr{q}',(('oh',.8),('mid',.35))),900) for v,q in((3,1),(2,1),(3,2),(2,2))]
def bat_hh(t,q,K,H,kit,kn,cn,v=.25,no=(),SN='....9.......9...'):
    kg=campana(corta(seco(kit,kn),34),62,2.5,.8);t.bombo(kg,K,q,no=no);t.pega('c',caja_(kit,cn,v),SN,q,.9,no=[c for c,_ in no if _ is None],lista=t.LC,hum=.02);hc=charles()
    t.pega('h',hc[0],H.replace('3','.').replace('4','.'),q,.6,.22,lista=t.LH);t.pega('h',hc[1],''.join(x if x in'34 ' else '.' for x in H),q,.6,.22)
def hp1():
    """El alquiler. Do menor. El rap de Donnie Ozone sobre lo que cuesta quedarse en el barrio, con una base que le deja sitio."""
    t=Tema('hp1','hiphop',88,0,[(4,'Dos acordes'),(8,'Primera estrofa'),(4,'Estribillo'),(8,'Segunda estrofa'),(4,'Estribillo'),(8,'Sin palabras'),(8,'Tercera estrofa'),(4,'Estribillo'),(4,'Salida')],ref=49.,sw=.52,L=-13.2)
    bat_hh(t,'1 3 6','9......7..8..... 9..6......8.....','7.5.7.5.7.5.7.5.','h90','Bombo 1','Caja 1',no=[(11,None),(23,12)]);bat_hh(t,'2 4 7','9......7..8....5 9..6......8..7..','7.5.7.5.7.5.7.7.','h90','Bombo 1','Caja 1',.3);bat_hh(t,'5','9.....6...8..... 9......7..8.....','6.4.6.4.6.4.6.4.','h90','Bombo 1','Caja 1')
    t.pega('c',caja_('h90','Caja 1'),'....9.......9.96',[23],.0001)
    A=['C2 / G3 Bb3 Eb4','Ab1 / G3 C4 Eb4'];Bq=['F2 / Ab3 C4 Eb4','G2 / F3 B3 D4'];r=t.acordes(A,'0 1 3 6 8',"0.6 7.2 10.5",.55,0)+t.acordes([A[0],'Ab1 / Ab3 C4 Eb4']+Bq,'2 4 7',"0.3 3.3 8.3 11.4",.6,0)+t.acordes([A[0],'Ab1 / Ab3 C4 Eb4']+Bq,'5',"0.14",.5,0);t.T['p']=doma(campana(corta(toca(musico('r77'),r,t.n,.12),95,6500),300,-2,.8),11)
    pn=t.notas('1.8.2.G4 1.10.2.F4 1.12.4.G4','1 3 6',2,.5)+t.notas('0.0.3.C5 0.3.3.Bb4 0.6.6.G4 1.0.3.C5 1.3.3.Bb4 1.6.6.Ab4 2.0.3.C5 2.3.3.Ab4 2.6.6.F4 3.0.3.B4 3.3.3.G4 3.6.6.F4','2 4 7',4,.62);t.T['g']=corta(filtro(corta(toca(musico('detroit'),pn,t.n,.14),180),t.curva([(0,.6),(52,.6)])),180,5200)
    g=t.notas('0.0.5.C2 0.7.2.C2.7 0.10.4.Eb2 0.14.2.G1 1.0.5.Ab1 1.7.2.Ab1.7 1.10.3.C2 1.13.2.Bb1','1 3 6',2,.85)+t.notas('0.0.5.C2 0.7.2.C2 0.10.4.G1 1.0.5.Ab1 1.7.2.Ab1 1.10.4.Eb2 2.0.5.F2 2.7.2.F2 2.10.4.C2 3.0.5.G1 3.7.2.G1 3.10.4.B1','2 4 5 7',4,.85);t.T['b']=campana(corta(toca(musico('con'),g,t.n,.06,0.),34,2600),95,2,.8)
    G=t.notas('0.0.10.Eb4 0.10.6.G4 1.0.14.C5 2.0.6.Bb4 2.6.6.Ab4 2.12.4.C5 3.0.12.B4 4.0.10.G4 4.10.6.Bb4 5.0.10.Eb5 5.10.6.Bb4 6.0.6.C5 6.6.6.Ab4 6.12.4.F4 7.0.12.G4','5',8,.8,tras=-12);L_=linea(G,t.n,.05,.03,.25,.005);pa=t.acordes([A[0],'Ab1 / Ab3 C4 Eb4']+Bq,'2 4 5 7',None,.6,0);t.T['o']=corta(filtro(L_,t.curva([(0,.5),(52,.5)])),180,2600);t.T['s']=corta(colchon(pa,t.n,.4,.7),220,1500);t.tonos(rhodes=r,piano=pn,bajo=g,linea=G,niebla=pa)
    t.pega('x',seco('h90','Sacudir',2500,11000,60),'..5...5...5...5.','2 4 5 7',.5,-.35)
    t.voz('ciudad',[(0,25,4,.5),(32,12.8,36,.5)],sal=.07,eco=.03,ancho=.10,g=2.2,lo=95)
    return t.cierra(dict(b=-1.5,p=-4.5,g=-9.5,o=-9,s=-14,h=-15.5,x=-18.5,c=-3.5),dict(b=(3,.25),p=(1.5,.3),s=(3,.3),r=(2,.3)),dict(p=(.08,1.),g=(.14,1.5),o=(.3,1.8),c=(.09,.5),h=(.05,.5)))
def hp2():
    """Dos caras. Mi menor. La primera mitad anda despacio y a oscuras; a la mitad la cinta se para y sale otra base debajo."""
    t=Tema('hp2','hiphop',92,4,[(4,'La cuerda'),(12,'Cara A'),(4,'Sin batería'),(8,'Cara A, más llena'),(2,'La cinta se para'),(12,'Cara B'),(4,'Aire'),(12,'Cara B, entera'),(4,'Salida')],ref=41.2,sw=.52,L=-11.6)
    bat_hh(t,'1 3','9..7......8..... 9......6..8..7..','7.4.7.4.7.4.7.47','ess','Bombo 1','Caja 1');bat_hh(t,'5 7','9.....7.9....... 9..7....9.....7.','7.7.7.7.7.7.7.7.','h90','Bombo 2','Caja 2',.35);t.pega('h',seco('dig','Abierto',3500,None,140),'..............6.','5 7',.5,.2)
    gt=t.notas('0.0.3.E3 0.3.3.B3 0.6.2.G4 0.8.3.F#4 0.11.5.B3 1.0.3.C3 1.3.3.G3 1.6.2.E4 1.8.3.D4 1.11.5.G3 2.0.3.A2 2.3.3.E3 2.6.2.C4 2.8.3.B3 2.11.5.E3 3.0.3.B2 3.3.3.F#3 3.6.2.D4 3.8.3.C#4 3.11.4.A3','0 1 2 3',4,.62);t.T['g']=doma(corta(toca(musico('gu1'),gt,t.n,.12),85,7500),11)
    s1=t.notas('0.0.6.E1 0.10.5.E1 1.0.6.C1 1.10.5.C1 2.0.6.A1 2.10.5.A1 3.0.6.B1 3.10.4.B1','1 3',4,.9);s2=t.notas('0.0.5.B1 0.6.2.B1.7 0.8.4.D2 0.14.2.A1 1.0.5.G1 1.6.2.G1.7 1.8.6.F#1','5 7',2,.9);t.T['b']=corta(linea(s1,t.n,.03,.006,.08,0,2,UNO),30,300)*1.;ba=corta(toca(musico('ba3'),s2,t.n,.05,0.),36,2800);t.T['b']=t.T['b']*dB(-niv2(t.T['b']))+ba*dB(-niv2(ba)+.5)
    B2=['B2 / A3 D4 F#4','G2 / B3 D4 F#4'];r=t.acordes(B2,'5 7',"0.2 3.2 6.4 11.3",.66,0)+t.acordes(['E2 / G3 D4 F#4','G2 / B3 D4 F#4'],'6',"0.14",.5,0);t.T['p']=doma(campana(corta(toca(musico('wur'),r,t.n,.08),120,6500),320,-2,.8),11)
    G=t.notas('0.0.10.B3 0.10.6.E4 1.0.14.D4 2.0.8.C4 2.8.8.B3 3.0.14.A3','3',4,.7)+t.notas('0.0.6.F#4 0.6.6.D4 0.12.4.E4 1.0.14.F#4 2.0.6.A4 2.6.6.F#4 2.12.4.E4 3.0.14.D4','7',4,.75);t.T['o']=corta(filtro(linea(G,t.n,.05,.03,.3,.005),t.curva([(0,.5),(62,.5)])),180,2600)
    y=t.T['g'];a=int(t.t(28)*SR);l=int(t.t(30)*SR)-a;src=a+np.cumsum(np.linspace(1,0,l)**.8)-0;x_=np.stack([np.interp(src,np.arange(len(y)),y[:,c]+t.T['b'][:,c]*.0) for c in(0,1)],1);gt2=toca(musico('gu1'),[(t.t(27.999)+0+k*3*t.b,3*t.b,m,.6) for k,m in enumerate((52,59,67,66,59,48,55,64))],t.n,.12);x_=np.stack([np.interp(src,np.arange(t.n),gt2[:,c]) for c in(0,1)],1);t.T['g'][a:a+l]+=corta(x_,85,7000)*np.linspace(1,.0,l)[:,None]**.4*niv_r(t.T['g'],gt2)   # la cinta se para: la misma guitarra, cada vez más lenta y grave
    t.pega('x',seco('ess','Sacudir',2500,11000,60) if any(p[0]=='Sacudir' for p in next(k for k in _banco()['D'] if k[0]=='ess')[2]) else seco('h90','Sacudir',2500,11000,60),'..5...5...5...5.','3 7',.5,-.35);t.tonos(guitarra=gt,sub=s1,bajo=s2,teclas=r,linea=G)
    return t.cierra(dict(b=-1.5,p=-5,g=-4.5,o=-9.5,h=-15.5,x=-18.5,c=-3.5),dict(b=(3,.25),p=(1.5,.3),g=(1,.3),r=(2,.3)),dict(p=(.10,1.2),g=(.10,1.4),o=(.3,1.8),c=(.09,.5),h=(.05,.5)))
niv_r=lambda a,b:dB(niv2(a)-niv2(b))
def lf5():
    """Última ronda. Fa sostenido menor. Lofi de cierre de bar: Wurlitzer, contrabajo y una guitarra que habla poco."""
    t=Tema('lf5','lofi',80,6,[(4,'Se apagan las luces'),(8,'Entra la batería'),(8,'La guitarra'),(8,'Otra mesa'),(4,'Sin nadie'),(12,'La guitarra vuelve'),(4,'La llave')],ref=46.25,sw=.52,L=-13.2)
    bat_hh(t,'1 2','9......6..8..... 9......6..8..5..','6.4.6.4.6.4.6.4.','so2','Bombo 1','Caja 1',.2);bat_hh(t,'3 5','9..6......8..... 9......6..8.....','6.4.6.4.6.4.6.46','so2','Bombo 1','Caja 1',.2)
    A=['F#2 / A3 C#4 E4 G#4','D2 / A3 C#4 F#4','B1 / A3 D4 F#4','C#2 / B3 E4 G#4'];O=['D2 / A3 C#4 F#4','E2 / G#3 D4 F#4','F#2 / A3 C#4 E4','F#2 / A3 C#4 E4'];r=t.acordes(A,'0 1 2 5 6',"0.6 7.8",.5,0)+t.acordes(O,'3 4',"0.9 10.5",.5,0);t.T['p']=doma(campana(corta(toca(musico('wur'),r,t.n,.14),110,5200),300,-2.5,.8),11)
    g=t.notas('0.0.6.F#1 0.7.2.F#1.7 0.10.4.C#2 1.0.6.D2 1.10.4.A1 2.0.6.B1 2.7.2.B1.7 2.10.4.F#1 3.0.6.C#2 3.10.4.C#2','1 2 5',4,.85)+t.notas('0.0.6.D2 0.10.4.A1 1.0.6.E2 1.10.4.B1 2.0.6.F#1 2.10.4.C#2 3.0.6.F#1 3.10.4.E1','3',4,.85);t.T['b']=campana(corta(toca(musico('con'),g,t.n,.06,0.),32,2400),95,2,.8)
    G=t.notas('0.4.3.C#4 0.8.6.E4 0.14.4.F#4 1.4.10.A4 2.4.3.F#4 2.8.8.D4 3.0.12.E4 4.4.3.C#4 4.8.6.E4 4.14.4.F#4 5.4.6.A4 5.12.4.C#5 6.0.8.B4 6.8.6.A4 7.0.6.G#4 7.8.7.E4','2 5',8,.6)+t.notas('0.0.8.F#4 0.8.8.A4 1.0.14.G#4 2.0.8.E4 2.8.8.C#4','4',4,.5);t.T['g']=doma(corta(toca(musico('gu1'),G,t.n,.16),110,6000),11)
    N=t.notas('0.0.14.A3 1.0.14.B3 2.0.28.C#4 4.0.14.A3 5.0.14.B3 6.0.12.C#4 7.0.12.E4','3',8,.7);pa=t.acordes(O,'3 4',None,.6,0)+t.acordes(A,'5',None,.5,0);t.T['o']=corta(linea(N,t.n,.07,.05,.4,.004),180,2000);t.T['s']=corta(colchon(pa,t.n,.6,.9),220,1300)
    t.pega('x',seco('so2','Aro',300,6000,60),'..........4..... ................','2 5',.5,-.3);t.tonos(teclas=r,bajo=g,guitarra=G,linea=N,niebla=pa)
    return t.cierra(dict(b=-1.5,p=-3.5,g=-6.5,o=-10.5,s=-14.5,h=-16.5,x=-20,c=-5),dict(b=(2,.25),p=(1,.3),r=(1.5,.3)),dict(p=(.10,1.3),g=(.14,1.6),o=(.3,2.),c=(.08,.5),h=(.05,.5)))
if os.environ.get('MIRA'):   # solo la partitura: nada suena, se miran los choques y ya
    _z=lambda N,n,*a,**k:np.zeros((n,2));colchon=linea=metal=_z;toca=lambda I,N,n,*a,**k:np.zeros((n,2));riff=lambda E,n,*a,**k:np.zeros((n,2));_y=lambda x,*a,**k:x;corta=filtro=doma=campana=estante=_y;niv2=lambda x:0.;moja=lambda x,i:x;tk_=lambda *a,**k:0;musico=lambda q:None
TEMAS='tp1 tp2 tp3 tp4 tp5 tp6 hn1 hn2 hn3 hn4 hp1 hp2 lf5'.split()
if __name__=='__main__':
    for i in sys.argv[1:] or TEMAS:globals()[i]()
