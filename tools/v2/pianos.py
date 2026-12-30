"""pianos.py id… : canciones llevadas por un piano. La armonía y las melodías están escritas aquí; cómo se colocan las manos lo decide teclas.py, que no deja que dos teclas se muerdan.
   Lo aprendido de pianistas de verdad (loops tocados por personas, pasados a notas): uno o dos golpes por segundo, dos o tres notas por golpe, flojo, y dejar sonar hasta el acorde siguiente.
   Melodía: (casilla, dura, nota) dentro de la vuelta de cuatro compases. mano = cuándo se posan los acordes: (casilla, dura)."""
import sys
from teclas import *
from musicos import _midi
NOTA=lambda t:_midi(t)
def frase(*C):
    """Cuatro compases escritos como texto: '0 6 G5, 6 2 Eb5' (casilla, dura, nota)."""
    return[(c*16+float(a),float(b),NOTA(n)) for c,t in enumerate(C) for a,b,n in(x.split() for x in t.split(',') if x.strip())]
estante_g=lambda K:campana(K,62,3,.8)
P={}
# ---------------------------------------------------------------- hip hop
P['pn1']=dict(n='Traje negro',est='hiphop',bpm=90,key=0,sw=.56,piano='steinway',bat='hh1',bajo='contrabajo',eco='r77',L=-13.6,
 ac='Cm9 Abmaj7 Fm9 G7',acb='Abmaj7 Bb7sus Cm9 Gm7',mano=[[(0,9),(10,6)],[(0,9),(10,6)]],
 a=frase('2 2 C5, 4 2 D5, 6 9 Eb5','2 2 Eb5, 4 2 D5, 6 9 C5','2 2 C5, 4 2 D5, 6 4 Eb5, 10 6 G5','0 4 F5, 4 4 D5, 8 7 B4'),
 a2=frase('2 2 C5, 4 2 D5, 6 9 Eb5','2 2 Eb5, 4 2 D5, 6 9 C5','2 2 C5, 4 2 D5, 6 4 Eb5, 10 6 G5','0 4 F5, 4 4 G5, 8 7 D5'),
 b=frase('0 6 G5, 6 2 Eb5, 8 7 C5','0 6 F5, 6 2 D5, 8 7 Bb4','0 4 Eb5, 4 2 D5, 6 9 G4','0 4 Bb4, 4 4 D5, 8 7 F5'))
P['pn2']=dict(n='Catorce escalones',est='hiphop',bpm=94,key=7,sw=.57,piano='yamaha',bat='hh2',bajo='contrabajo',eco='wur',L=-13.4,
 ac='Gm9 Ebmaj7 Cm9 D7',acb='Cm9 F13 Bbmaj7 D7',mano=[[(0,5),(6,9)],[(0,5),(6,9)]],
 a=frase('0 3 D5, 3 3 F5, 6 8 D5','0 3 D5, 3 3 Bb4, 6 8 G4','0 3 D5, 3 3 F5, 6 8 G5','0 4 D5, 4 4 C5, 8 6 A4'),
 a2=frase('0 3 D5, 3 3 F5, 6 8 D5','0 3 D5, 3 3 Bb4, 6 8 G4','0 3 D5, 3 3 F5, 6 8 G5','0 4 A5, 4 4 F#5, 8 6 D5'),
 b=frase('2 2 G5, 4 2 F5, 6 6 Eb5, 12 3 D5','2 2 Eb5, 4 2 D5, 6 8 C5','2 2 D5, 4 2 F5, 6 8 D5','0 4 C5, 4 4 A4, 8 6 D5'))
P['pn3']=dict(n='Medio cigarro',est='hiphop',bpm=88,key=2,sw=.56,piano='yamaha',bat='hh1',bajo='contrabajo',eco='r77',L=-13.6,
 ac='Dm9 G13 Bbmaj9 A7',acb='Gm9 C13 Fmaj7 A7',mano=[[(0,6),(7,3),(10,6)],[(0,6),(7,9)]],
 a=frase('4 2 A4, 6 2 C5, 8 7 E5','4 2 G4, 6 2 B4, 8 7 D5','4 2 A4, 6 2 C5, 8 7 D5','4 2 A4, 6 2 C#5, 8 7 E5'),
 b=frase('0 6 A5, 6 2 F5, 8 7 D5','0 6 G5, 6 2 E5, 8 7 D5','0 4 E5, 4 4 C5, 8 7 A4','0 4 G4, 4 4 A4, 8 7 C#5'))
P['pn4']=dict(n='Humo y corbata',est='hiphop',bpm=92,key=5,sw=.54,piano='steinway',bat='hh2',bajo='contrabajo',eco='r77',L=-13.6,arp=1,
 ac='Fm9 Dbmaj7 Bbm9 C7',acb='Dbmaj7 Eb7sus Abmaj7 C7',mano=[[(0,16)]],
 a=frase('0 12 C5, 12 3 G4','0 12 F5, 12 3 Eb5','0 12 Db5, 12 3 C5','0 8 E5, 8 7 G5'),
 b=frase('0 8 F5, 8 7 Ab5','0 8 Bb5, 8 7 F5','0 8 Eb5, 8 7 C5','0 8 Bb4, 8 7 E5'))
# ---------------------------------------------------------------- lofi
P['pn5']=dict(n='Carta sin enviar',est='lofi',bpm=82,key=1,sw=.57,piano='sala',bat='lf1',bajo='contrabajo',eco='r77',L=-14.2,rueda=.022,
 ac='C#m9 Amaj7 F#m9 B7sus',acb='Amaj7 B7sus G#m7 C#m9',mano=[[(0,10),(10,6)],[(0,16)]],
 a=frase('0 6 G#5, 6 2 E5, 8 7 D#5','0 6 C#5, 6 2 B4, 8 7 G#4','0 4 A4, 4 4 C#5, 8 7 G#5','0 6 F#5, 6 2 E5, 8 7 C#5'),
 b=frase('0 4 E5, 4 4 G#5, 8 7 B5','0 4 A5, 4 4 F#5, 8 7 E5','0 4 D#5, 4 4 F#5, 8 7 B5','0 14 G#5'))
P['pn6']=dict(n='Cama de hotel',est='lofi',bpm=78,key=9,sw=.57,piano='steinway',bat='lf2',bajo='contrabajo',eco='wur',L=-14,rueda=.028,suave=1,
 ac='Am9 Fmaj7 Dm9 Em7',acb='Dm9 G13 Cmaj7 E7',mano=[[(0,16)],[(0,10),(10,6)]],
 a=frase('6 2 E5, 8 2 C5, 10 6 B4','6 2 C5, 8 2 A4, 10 6 G4','6 2 F5, 8 2 E5, 10 5 C5','4 2 D5, 6 2 E5, 8 7 G5'),
 b=frase('0 4 A5, 4 2 F5, 6 9 E5','0 4 E5, 4 2 D5, 6 9 B4','0 4 E5, 4 2 G5, 6 9 B4','0 4 D5, 4 4 B4, 8 7 G#4'))
P['pn7']=dict(n='El último tranvía',est='lofi',bpm=85,key=11,sw=.55,piano='vertical',bat='lf2',bajo='contrabajo',eco='r77',L=-14,arp=1,rueda=.02,
 ac='Bm9 Gmaj7 Em9 F#7',acb='Gmaj7 A7sus F#m7 Bm9',mano=[[(0,16)]],
 a=frase('0 12 F#5, 12 3 D5','0 12 B4','0 12 G5, 12 3 F#5','0 8 E5, 8 7 C#5'),
 b=frase('0 8 D5, 8 7 F#5','0 8 E5, 8 7 B5','0 8 A5, 8 7 E5','0 14 F#5'))
# ---------------------------------------------------------------- house: acordes cortos, siempre la misma figura, y la melodía encima
P['pn8']=dict(n='Suelo de madera',est='house',bpm=123,key=2,sw=.53,piano='yamaha',bat='ho1',bajo='ba3',eco='or2',L=-12,stab=1,
 ac='Dm9 Bbmaj7 Gm9 A7',acb='Gm9 C13 Fmaj7 A7',mano=[[(0,2),(3,2),(6,3),(10,2),(13,2)]],
 a=frase('6 9 A5','6 9 F5','6 9 D5','6 4 E5, 10 5 G5'),
 b=frase('2 4 D5, 6 9 A5','2 4 E5, 6 9 G5','2 4 C5, 6 9 E5','2 4 C#5, 6 9 E5'))
P['pn9']=dict(n='Agua negra',est='deep',bpm=121,key=7,sw=.53,piano='steinway',bat='ho1',bajo='ba3',eco='r77',L=-12,
 ac='Gm9 Ebmaj9 Cm9 Dm7',acb='Ebmaj9 F13 Gm9 Dm7',mano=[[(0,3),(6,4),(11,5)],[(0,3),(6,10)]],
 a=frase('8 7 D5','8 7 Bb4','8 7 G4','8 7 A4'),
 b=frase('0 6 G5, 6 9 F5','0 6 D5, 6 9 C5','0 6 Bb4, 6 9 D5','0 6 F5, 6 9 A4'))
# ---------------------------------------------------------------- baterías: patrones de siempre, sin experimentos. K bombo, C caja o palma
BAT=dict(hh1=dict(kit='h90',K=[[0,10],[0,7,10]],C='Caja 1',KN='Bombo 1',hat='real'),hh2=dict(kit='ess',K=[[0,2,10],[0,10,11]],C='Caja 1',KN='Bombo 1',hat='real'),
 lf1=dict(kit='so2',K=[[0,10],[0,8,10]],C='Caja 1',KN='Bombo 1',hat='real'),lf2=dict(kit='h90',K=[[0,10],[0,7,10]],C='Caja 2',KN='Bombo 2',hat='real'),
 ho1=dict(kit='909'),ho2=dict(kit='909'))
# p acordes, m melodía, b bajo, e fondo (Rhodes u órgano, con las mismas notas que el piano), h platos, d batería, c palmas, 8 melodía también una octava abajo
MAPA=dict(hip=[('a',4,'p','El piano solo'),('a',8,'pmbh','Entran melodía y contrabajo'),('a',8,'pmbhd','Cae la batería'),('b',8,'pmbhde','La melodía sube'),('a',8,'pbhd','Solo los acordes'),('b',4,'pm','El piano solo otra vez'),('b',8,'pmbhde8','Lo más grande'),('a',8,'pmbhde','Vuelve el tema'),('a',4,'pm','El piano, y fin')],
 hip2=[('a',8,'pm','El piano solo'),('a',8,'pmbhd','Entra el grupo'),('b',8,'pmbhde','Segunda parte'),('a',8,'pmbhd','Vuelve el tema'),('b',4,'pmb','Se va la batería'),('b',8,'pmbhde8','Lo más grande'),('a',8,'pbhde','Solo los acordes'),('a',4,'pm','El piano, y fin')],
 house=[('a',8,'dh','Bombo y platos'),('a',8,'dhp','Se asoma el piano'),('a',16,'dhpbc','Entran bajo y palmas'),('a',8,'dhpmbce','Llega la melodía'),('b',8,'pme','El piano solo'),('b',16,'dhpmbce','Cae todo'),('a',8,'dhpmbce8','Lo más alto'),('a',8,'dhpb','Se va quitando'),('a',4,'dh','Salida')])
MAPA2=('pn2','pn4','pn6')
def hace(i):
    p=P[i];bpm=p['bpm'];house=p['est'] in('house','deep');b16=60/bpm/4;sw=p['sw'];M=MAPA['house' if house else 'hip2' if i in MAPA2 else 'hip'];com=sum(m[1] for m in M);n=int(com*16*b16*SR)+int(3*SR);r=np.random.default_rng(sum(map(ord,i))*7)
    t16=lambda s:(s+(2*sw-1 if int(np.floor(s+1e-6))%2 else 0))*b16       # el swing: el mismo para todos
    pia=[];col=[];baj=[];LK=[];LC=[];LH=[];KK=[];CC=[];HH=[];PE=[];c0=0;par=[]
    hu=lambda s=.003:float(np.clip(r.normal(0,s),-.006,.006));ruta=p.get('rueda',.009);fl=.86 if p.get('suave') else 1.
    ant=None;PO={}
    for te in 'ab':   # las posturas se eligen una vez: el pianista ya se sabe la canción
        AC=(p['acb'] if te=='b' else p['ac']).split();ME=p[te]+p.get('a2',[]) if te=='a' else p[te]
        for c,ch in enumerate(AC):
            me=sorted({m for s,d,m in ME if s<c*16+16 and s+d>c*16});PO[te,c]=ant=postura(ch,ant,me,50 if not house else 53,69 if not house else 71)
    for q,(tema,l,cap,nom) in enumerate(M):
        par.append([c0,nom])
        for v0 in range(0,l,4):
            B0=(c0+v0)*16;ult=v0+4>=l;AC=(p['acb'] if tema=='b' else p['ac']).split();T=p[tema] if tema=='b' or not(v0//4)%2 else p.get('a2',p['a'])
            f=fl*(.9 if 'd' not in cap else 1.);fin_=q==len(M)-1 and ult
            if 'p' in cap:
                for c in range(4):
                    V=PO[tema,c];G=p['mano'][(c+v0)%len(p['mano'])];g=B0+c*16
                    if fin_ and c==3:G=[(0,16)]
                    if p.get('arp') and not(fin_ and c==3):   # la mano derecha abre el acorde en corcheas y todo queda sonando hasta el siguiente
                        W=(V+[V[-2]] if len(V)==3 else V[:4]);O=[W[0],W[2],W[1],W[3]]*2
                        for j,m in enumerate(O):pia.append((t16(g+2*j)+hu(),(16-2*j if j<4 else 16-2*j)*b16*.97 if j>=4 else 7.8*b16,m,(.42 if j%4==0 else .33)*r.uniform(.94,1.06)*f))
                    else:
                        for s,d in G:
                            h=hu();sig=.40 if s==0 else .34
                            if p.get('stab'):sig=(.56 if s in(0,6) else .47)
                            for j,m in enumerate(V):pia.append((t16(g+s)+h+ruta*(j if s==0 else j*.4),d*b16*(.97 if not p.get('stab') else .9),m,sig*(1.06 if j==len(V)-1 else .96)*r.uniform(.95,1.05)*f))
                    if 'b' not in cap:   # sin bajo, la mano izquierda pone la fundamental
                        R=acorde(AC[c])[0];R=R+36 if R+36>=38 else R+48;pia.append((t16(g)+hu(),15.4*b16,R,.36*f))
            if 'm' in cap:
                top=max(m for _,_,m in T)
                for s,d,m in T:
                    v=(.5+.10*min(1,d/8)+.05*(m==top)-(.06 if s%4 else 0))*(1.1 if house else 1.)*r.uniform(.96,1.04)*f;h=hu()+.004;dd=(t16(B0+s+d)-t16(B0+s))*.98;pia.append((t16(B0+s)+h,dd,m,v))
                    if '8' in cap and m-12>max(PO[tema,int(s//16)])+1:pia.append((t16(B0+s)+h+.004,dd,m-12,v*.6))
            if 'e' in cap:
                for c in range(4):
                    for j,m in enumerate(PO[tema,c]):col.append((t16(B0+c*16)+.012*j,15.2*b16,m,.4))
            if 'd' in cap and q>=2:
                for c in range(4):
                    for s in range(16):
                        if house:
                            if s%2==0 or s%4==3:PE.append((t16(B0+c*16+s),(0,.5,.3,.42)[s%4]*.8*r.uniform(.85,1.1) if s%4 else .26,'sa'))
                            if s in ((3,6,11,14) if c%2==0 else (3,7,10,14,15)) and q>=3:PE.append((t16(B0+c*16+s),(.5 if s in(3,11) else .7)*r.uniform(.9,1.08),'m1' if s in(3,10,11) else 'm2'))
                        elif s%2==0:PE.append((t16(B0+c*16+s)+hu(.002),(.34 if s%4==0 else .6)*r.uniform(.88,1.08),'sa'))
                    if not house and tema=='b':
                        for s in(4,12):PE.append((t16(B0+c*16+s)+.006,.5,'pa'))
            if 'b' in cap:
                for c in range(4):
                    R0=acorde(AC[c])[0]+24;R0=R0 if R0>=28 else R0+12;Q5=R0+7 if R0<=36 else R0-5;q5=acorde(AC[c])[1]!='m7b5'
                    if house:pa=[(0,1.5,R0,.8),(3,1.4,R0,.6),(6,2.4,R0+12 if R0<34 else R0,.7),(10,2,R0,.7),(14,1.6,Q5,.58)]
                    elif c%2:pa=[(0,9,R0,.84),(10,3.6,Q5,.6),(14,1.7,R0,.5)]
                    else:pa=[(0,9.4,R0,.84),(10,5.4,R0,.66)]
                    for s,d,m,v in pa:baj.append((t16(B0+c*16+s)+hu(.002),d*b16*.95,m,v*r.uniform(.96,1.03)))
            for c in range(4):
                g=B0+c*16;fin=ult and c==3
                if house:
                    if 'd' in cap:
                        for s in(0,4,8,12):
                            if fin and s==12 and q in(1,3,5):continue
                            KK.append((t16(g+s),1.,0));LK.append((g/4+s/4,1))
                    if 'c' in cap:
                        for s in(4,12):CC.append((t16(g+s),.9,0));LC.append((g/4+s/4,.9))
                    if 'h' in cap:
                        for s in range(16):
                            if s%4==2:HH.append((t16(g+s),.8*r.uniform(.95,1.04),'ab'));LH.append((g/4+s/4,.8))
                            elif q>=2 and s%2:HH.append((t16(g+s),(.30 if s%4==3 else .2)*r.uniform(.85,1.1),'ch'));LH.append((g/4+s/4,.3))
                            if q in(5,6) and s%4==0:HH.append((t16(g+s),.34,'ri'))
                elif 'd' in cap or 'h' in cap:
                    B=BAT[p['bat']]
                    if 'd' in cap:
                        for s in B['K'][(c+(v0//4)*0)%2]:KK.append((t16(g+s),1. if s==0 else .86,0));LK.append((g/4+s/4,1 if s==0 else .8))
                        for s in(4,12):CC.append((t16(g+s)+.004,1.*r.uniform(.96,1.02),0));LC.append((g/4+s/4,.95))
                        if fin:CC.append((t16(g+15),.34,1));LC.append((g/4+3.75,.4))
                    for s in range(0,16,2):
                        v=(.72 if s%4==0 else .5)*r.uniform(.9,1.06)
                        if fin and s==14 and 'd' in cap:HH.append((t16(g+s),.6,'ab'))
                        else:HH.append((t16(g+s)+hu(.002),v*(.8 if 'd' not in cap else 1),'ch'))
                        LH.append((g/4+s/4,v))
        c0+=l
    cho=revisa(i,dict(piano=pia,fondo=col,bajo=baj),b16)
    if os.environ.get('MIRA'):
        N='C Db D Eb E F Gb G Ab A Bb B'.split();print(i,p['n'],'parejas de notas a la vez',cho,'choques 0 |',' | '.join((p['acb'] if te=='b' else p['ac']).split()[c]+': '+' '.join(N[m%12]+str(m//12-1) for m in V) for (te,c),V in PO.items()));return
    pi_=Pianista(p['piano'])
    if os.environ.get('SOLO'):
        a_=(M[0][1]+(M[1][1] if house else 0)+(16 if house else 0))*16*b16;L_=24*b16*16 if house else 28*b16*16;x=pi_.toca([(t-a_,d,m,v) for t,d,m,v in pia if a_<=t<a_+L_],int((L_+2)*SR),.065,.85);os.makedirs(D+'/solo',exist_ok=True);x=x+moja(x,sala(1.7,22,.022,350,7000))*.1;sf.write(f'{D}/solo/{i}.flac',x/np.abs(x).max()*.8,SR);return
    # ---- cada músico con su instrumento, y su sitio
    T={};cu=sala(.45,21,.008,300,9000);gr=sala(1.7,22,.022,350,7000);X=pi_.toca(pia,n,.065,.85)
    X=corta(X,60 if not house else 120);X=campana(X,300,-1.5,.8);X=estante(X,3000,dict(yamaha=2,steinway=1.,vertical=0.,sala=2.5)[p['piano']]);X=doma(X,11.5);T['p']=X+moja(X,cu)*.08+moja(corta(X,400,6000),gr)*(.14 if not house else .10)
    if baj:Y=Musico(p['bajo']).toca(baj,n,.05,.0);Y=corta(Y,32,2600 if not house else 3500);Y=campana(Y,95,2,.8);Y=campana(Y,300,-2.5,.9);T['b']=doma(Y,8)
    if col:e=corta(Musico(p['eco']).toca(col,n,.35,1.1),180,2200 if p['eco']!='or2' else 1600);T['o']=e+moja(e,gr)*.35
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
    K=doma(estante_g(K),11 if not house else 9.5);C_=doma(C_,13.5);H=doma(H,14);T.update(k=K,c=C_,h=H);GK=[t*SR for t,_,_ in KK];b1=60/bpm*1000
    if house:
        for k,d in(('b',6.),('p',2.2),('o',5.),('g',3.)):
            if k in T:T[k]=T[k]*aparta(n,GK,d,b1*.55)
    else:T['b']=T['b']*aparta(n,GK,2.5,150)
    # volúmenes: medidos donde suena cada uno
    OBJ=dict(k=-16.5,c=-20.5,h=-31,b=-15.5,p=-18,o=-28,g=-27,s=-27,x=-33) if not house else dict(k=-13,c=-22.5,h=-26,b=-16.5,p=-19,o=-28,g=-27,s=-28,x=-28)
    if p['est']=='lofi':OBJ.update(k=-18,c=-22.5,h=-33,p=-17.5)
    for k in T:
        x=T[k];z=x[:len(x)//22050*22050].reshape(-1,22050,2);q=(z**2).mean((1,2));q=q[q>q.max()*.03];T[k]=centro(x*dB(OBJ[k]-10*np.log10(q.mean()+1e-12)),120)
    return deja(i,bpm,p['key'],1,com,par,T,p['L'],LK,LC,LH)
if __name__=='__main__':
    for i in sys.argv[1:] or P:hace(i)
