"""pianos.py id… : canciones llevadas por un piano. Las melodías están escritas nota a nota; las toca un piano grabado (hay tres distintos) y todos los músicos comparten el mismo pulso.
   Notación: (casilla, dura, notas, fuerza), en semicorcheas dentro de la vuelta. ac = acordes (mano izquierda), a y b = tema y segunda idea."""
import sys
from musicos import *
Q=lambda t:[tuple(x) for x in t]
# acorde: casillas donde se posa la mano izquierda
def mano(ac,pat,L=16):return[(c*L+s,d,A,v) for c,A in enumerate(ac) for s,d,v in pat[c%len(pat)]]
estante_g=lambda K:campana(K,62,3,.8)
P={}
# ---------------------------------------------------------------- hip hop
P['pi1']=dict(n='Traje negro',est='hiphop',bpm=91,key=0,sw=.56,piano='cola',eco='r77',bat='hh1',bajo='contrabajo',L=-13.6,
 raiz=[[48-12],[53-12],[44-12+12],[43]],
 ac=[[51,55,58,62],[51,55,56,60],[51,55,58,60],[53,56,59,62]],acb=[[51,55,58,60],[53,56,59,63],[51,55,58,62],[56,60,61,65]],raizb=[[44],[43],[36],[46-12]],
 a=[(3,1,67,.5),(4,2,72,.62),(6,2,74,.6),(8,5,75,.8),(14,2,74,.52), (16,3,72,.68),(20,2,68,.5),(22,6,67,.66),(30,2,72,.5), (35,1,68,.5),(36,2,72,.6),(38,2,75,.66),(40,5,79,.86),(46,2,77,.56), (48,3,77,.72),(52,2,74,.6),(54,5,71,.66),(60,2,68,.48),(62,2,67,.52)],
 a2=[(3,1,67,.5),(4,2,72,.62),(6,2,74,.6),(8,3,75,.8),(12,1,77,.5),(13,1,75,.45),(14,2,74,.52), (16,3,72,.68),(20,2,68,.5),(22,6,67,.66),(28,1,67,.4),(29,1,68,.45),(30,2,72,.5), (35,1,68,.5),(36,2,72,.6),(38,2,75,.66),(40,5,79,.86),(46,2,80,.6), (48,3,79,.76),(52,2,77,.6),(54,5,74,.66),(60,2,71,.5),(62,2,74,.5)],
 b=[(0,6,84,.86),(6,2,82,.6),(8,4,79,.72),(12,4,75,.6), (16,3,77,.72),(20,2,80,.7),(22,6,79,.78),(28,4,71,.55), (32,3,72,.62),(35,3,74,.62),(38,6,75,.76),(46,2,79,.62), (48,6,77,.76),(54,2,73,.58),(56,6,72,.7),(62,2,70,.5)])
P['pi2']=dict(n='Catorce escalones',est='hiphop',bpm=95,key=7,sw=.57,piano='pared',eco='wur',bat='hh2',bajo='contrabajo',L=-13.4,
 raiz=[[43],[43,48],[39],[38]],raizb=[[36],[41],[46-12],[38]],
 ac=[[53,57,58,62],[52,58,60,62],[55,58,62,65],[54,60,63,65]],acb=[[55,58,60,63],[55,57,60,63],[53,57,58,62],[54,60,63,65]],
 a=[(0,3,74,.84),(3,1,72,.55),(4,2,70,.66),(6,3,67,.6),(10,2,70,.6),(12,2,72,.66),(14,2,74,.6), (16,3,77,.86),(19,1,74,.55),(20,5,72,.7),(26,2,70,.56),(28,2,69,.6),(30,2,70,.5), (32,3,79,.88),(35,1,77,.56),(36,2,74,.66),(38,3,70,.6),(42,2,74,.6),(44,2,77,.66),(46,2,79,.62), (48,3,78,.84),(51,1,74,.55),(52,5,72,.7),(58,2,77,.62),(60,4,74,.66)],
 a2=[(0,3,74,.84),(3,1,72,.55),(4,2,70,.66),(6,3,67,.6),(10,1,70,.5),(11,1,72,.5),(12,2,74,.66),(14,2,75,.6), (16,3,77,.86),(19,1,74,.55),(20,5,72,.7),(26,2,70,.56),(28,2,69,.6),(30,2,70,.5), (32,3,79,.88),(35,1,77,.56),(36,2,74,.66),(38,3,70,.6),(42,2,74,.6),(44,2,77,.66),(46,2,82,.66), (48,3,81,.82),(51,1,78,.55),(52,3,74,.66),(56,2,72,.6),(58,2,69,.55),(60,4,67,.66)],
 b=[(0,4,79,.8),(4,2,75,.6),(6,4,72,.62),(12,2,70,.52),(14,2,72,.56), (16,4,77,.8),(20,2,75,.6),(22,4,72,.62),(28,4,69,.56), (32,4,74,.78),(36,2,77,.62),(38,6,81,.76),(46,2,79,.55), (48,6,78,.8),(56,2,75,.56),(58,2,72,.56),(60,4,70,.6)])
# ---------------------------------------------------------------- lofi con alma
P['pi3']=dict(n='Carta sin enviar',est='lofi',bpm=86,key=5,sw=.57,piano='salon',eco='r77',bat='lf1',bajo='contrabajo',L=-14.2,
 raiz=[[37],[36],[41],[39,44]],raizb=[[46-12],[39],[44],[36]],
 ac=[[53,56,60,63],[52,58,61,67-12],[51,55,56,60],[49,53,54,58]],acb=[[53,56,61,65],[53,55,58,61],[51,55,58,60],[52,58,61,63]],
 a=[(0,4,72,.62),(4,2,77,.6),(6,6,75,.72),(12,4,72,.5), (16,6,70,.6),(24,2,73,.55),(26,2,72,.5),(28,4,67,.52), (32,6,68,.62),(38,2,67,.46),(40,7,72,.66), (48,3,70,.55),(51,3,73,.58),(54,4,77,.7),(58,2,75,.52),(60,4,72,.56)],
 a2=[(0,4,72,.62),(4,2,77,.6),(6,3,75,.72),(9,1,77,.45),(10,2,75,.5),(12,4,72,.5), (16,6,70,.6),(24,2,73,.55),(26,2,76,.55),(28,4,79,.6), (32,6,80,.68),(38,2,79,.5),(40,7,75,.62), (48,3,70,.55),(51,3,73,.58),(54,4,77,.7),(58,2,75,.52),(60,2,72,.56),(62,2,75,.5)],
 b=[(0,6,82,.74),(6,2,80,.55),(8,6,77,.64),(14,2,75,.5), (16,6,79,.7),(22,2,77,.52),(24,6,73,.6), (32,6,75,.66),(38,2,72,.5),(40,4,68,.55),(44,2,70,.5),(46,2,72,.52), (48,6,76,.7),(54,2,73,.52),(56,6,72,.6),(62,2,70,.45)])
P['pi4']=dict(n='El último tranvía',est='lofi',bpm=89,key=4,sw=.56,piano='cola',eco='wur',bat='lf2',bajo='contrabajo',L=-14,
 raiz=[[40],[36],[45-12],[47-12]],raizb=[[36],[38],[40],[45-12]],
 ac=[[55,59,62,66],[55,59,60,64],[55,59,60,64],[54,57,61,64]],acb=[[55,59,62,64],[54,57,61,64],[55,59,62,66],[55,60,64,66]],
 a=[(0,2,71,.62),(2,2,76,.6),(4,2,78,.62),(6,6,79,.78),(14,2,78,.5), (16,2,76,.62),(18,2,79,.58),(20,2,83,.66),(22,6,79,.72),(30,2,76,.48), (32,2,72,.6),(34,2,76,.58),(36,2,79,.62),(38,6,76,.7),(46,2,74,.48), (48,4,73,.62),(52,2,76,.55),(54,6,78,.68),(62,2,74,.46)],
 a2=[(0,2,71,.62),(2,2,76,.6),(4,2,78,.62),(6,4,79,.78),(10,2,81,.55),(12,2,79,.52),(14,2,78,.5), (16,2,76,.62),(18,2,79,.58),(20,2,83,.66),(22,6,84,.74),(30,2,83,.52), (32,2,79,.62),(34,2,76,.58),(36,2,72,.6),(38,6,76,.7),(46,2,78,.48), (48,4,81,.66),(52,2,78,.55),(54,6,74,.64),(62,2,71,.46)],
 b=[(0,4,83,.76),(4,4,79,.62),(8,6,76,.66),(14,2,78,.5), (16,4,81,.74),(20,4,78,.6),(24,6,73,.62),(30,2,74,.48), (32,6,79,.74),(38,2,78,.52),(40,6,74,.62),(46,2,76,.5), (48,4,76,.66),(52,2,79,.6),(54,8,84,.76)])
# ---------------------------------------------------------------- house: la mano derecha son golpes de acorde, con la melodía en la nota de arriba
H1=lambda A,T,v=(.84,.66,.74,.6,.78,.62):[(s,1.5 if i%2 else 2,A+[t],w) for (s,t),w,i in zip(T,v*2,range(99))]
P['pi5']=dict(n='Suelo de madera',est='house',bpm=124,key=9,sw=.53,piano='cola',eco='or2',bat='ho1',bajo='ba3',L=-12,
 raiz=[[45-12],[41],[38],[40]],raizb=[[41],[43],[45-12],[40]],
 ac=[[52,55,60],[52,57,60],[53,57,60],[50,56,62]],acb=[[52,57,60],[53,57,59],[52,55,60],[50,56,60]],
 stab=1,top=[[(0,76),(3,76),(6,74),(10,72),(13,74)],[(0,76),(3,76),(6,79),(10,76),(13,74)],[(0,77),(3,77),(6,76),(10,74),(13,72)],[(0,74),(3,74),(6,71),(10,72),(13,74)]],
 topb=[[(0,81),(3,79),(6,76),(11,77),(14,79)],[(0,79),(3,77),(6,74),(11,76),(14,77)],[(0,76),(3,79),(6,84),(11,83),(14,79)],[(0,80),(3,76),(6,74),(11,76),(14,80)]],
 lin=[(4,3,88,.5),(8,6,84,.55),(20,3,83,.5),(24,6,79,.52),(36,3,81,.5),(40,6,77,.52),(52,3,80,.5),(56,7,76,.55)])
P['pi6']=dict(n='Persianas',est='house',bpm=122,key=6,sw=.54,piano='pared',eco='r77',bat='ho2',bajo='ba3',L=-12,
 raiz=[[42],[38],[35],[37]],raizb=[[38],[40],[42],[37]],
 ac=[[52,57,61],[54,57,61],[54,57,62],[53,59,62]],acb=[[54,57,61],[52,56,59],[52,57,61],[53,59,62]],
 stab=1,top=[[(2,73),(5,73),(8,76),(11,73),(14,71)],[(2,73),(5,73),(8,78),(11,76),(14,73)],[(2,74),(5,74),(8,78),(11,74),(14,73)],[(2,71),(5,71),(8,74),(11,73),(14,71)]],
 topb=[[(0,78),(3,78),(6,81),(10,78),(13,76)],[(0,76),(3,76),(6,80),(10,76),(13,75)],[(0,81),(3,81),(6,85),(10,81),(13,80)],[(0,80),(3,80),(6,83),(10,81),(13,77)]],
 lin=[(0,6,85,.55),(8,3,81,.5),(12,3,80,.48),(16,10,78,.55),(32,6,83,.55),(40,3,81,.5),(44,3,78,.48),(48,10,77,.55)])
# ---------------------------------------------------------------- temas que compuso el músico artificial tocando el piano solo; aquí los toca un piano de verdad (temas.py)
TEMAS=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/temas.json'))
for k,t,o in(('pj1','pa-1',dict(n='Humo y corbata',est='hiphop',sw=.55,piano='cola',eco='r77',bat='hh1',bajo='contrabajo',L=-13.6)),
             ('pj2','pb-1',dict(n='Cama de hotel',est='lofi',sw=.56,piano='salon',eco='wur',bat='lf1',bajo='contrabajo',L=-14)),
             ('pj3','pd-1',dict(n='Medio cigarro',est='hiphop',bpm=90,sw=.56,piano='pared',eco='r77',bat='hh2',bajo='contrabajo',L=-13.4)),
             ('pj4','ph-1',dict(n='Nadie llama',est='lofi',bpm=84,sw=.55,piano='cola',eco='r77',bat='lf2',bajo='contrabajo',L=-14)),
             ('pj5','pe-1',dict(n='Agua negra',est='deep',bpm=123,sw=.53,piano='cola',eco='r77',bat='ho1',bajo='ba3',L=-12)),
             ('pj6','pf-1',dict(n='Antes de que amanezca',est='house',bpm=123,sw=.53,piano='cola',eco='or2',bat='ho1',bajo='ba3',L=-12)),
             ('pj7','pg-1',dict(n='Tercer piso',est='house',bpm=125,sw=.53,piano='pared',eco='or2',bat='ho2',bajo='ba3',L=-12))):
    if t in TEMAS:P[k]={**TEMAS[t],**o,'src':t}
# ---------------------------------------------------------------- baterías: patrones de siempre, sin experimentos. K bombo, C caja o palma
BAT=dict(hh1=dict(kit='h90',K=[[0,10],[0,7,10]],C='Caja 1',KN='Bombo 1',hat='real'),hh2=dict(kit='ess',K=[[0,2,10],[0,10,11]],C='Caja 1',KN='Bombo 1',hat='real'),
 lf1=dict(kit='so2',K=[[0,10],[0,8,10]],C='Caja 1',KN='Bombo 1',hat='real'),lf2=dict(kit='h90',K=[[0,10],[0,7,10]],C='Caja 2',KN='Bombo 2',hat='real'),
 ho1=dict(kit='909'),ho2=dict(kit='909'))
MAPA=dict(hip2=[('a',8,'p','El piano solo'),('a',8,'pbh','Entra el contrabajo'),('b',8,'pbhd','Cae la batería'),('a',8,'pbhde','Vuelve el tema'),('b',4,'pe','Solo el piano'),('b',12,'pbhdeg8','Lo más grande'),('a',8,'pbhd','Se va quitando'),('a',4,'p','El piano solo, y fin')],
 house2=[('a',4,'dh','Bombo y platos'),('a',12,'dhb','Entra el bajo'),('a',16,'dhpbc','Entra el piano'),('b',8,'dhpbce','Cambian los acordes'),('a',8,'pe','El piano solo'),('a',16,'dhpbce8','Cae todo'),('b',16,'dhpbce','Otra vez la segunda parte'),('a',8,'dhb','Se va el piano'),('a',4,'dh','Salida')],
 hip=[('a',4,'p','El piano solo'),('a',4,'pbh','Entra el contrabajo'),('a',8,'pbhd','Cae la batería'),('b',8,'pbhde','La melodía sube'),('a',8,'pbhdg','Vuelve el tema'),('b',4,'pbe','Se va la batería'),('b',8,'pbhdeg8','Lo más grande'),('a',8,'pbhd','El tema otra vez'),('a',4,'p','El piano solo, y fin')],
 house=[('a',8,'dh','Bombo y platos'),('a',8,'dhpf','Se asoma el piano'),('a',16,'dhpbc','Entran bajo y palmas'),('b',8,'dhpbce','Cambian los acordes'),('b',8,'pe','El piano solo'),('a',16,'dhpbcel','Cae todo'),('b',8,'dhpbcel8','Lo más alto'),('a',8,'dhpb','Se va quitando'),('a',4,'dh','Salida')])
MAPA2=('pi2','pi4','pi6','pj1','pj4','pj6')   # la mitad de las canciones se cuentan en otro orden
def saca(T,v0):
    """De un tema tocado (ocho compases): las notas de este bloque, y por compás el bajo y el acorde que suenan debajo."""
    z=(v0%8)*16;N=[[s-z,d,m,v] for s,d,m,v in T if z<=s<z+64];ra=[];ac=[];u=None
    for c in range(4):
        q=[]
        for h in(0,8):
            L=[m for s,d,m,v in N if c*16+h<=s<c*16+h+6 and m<60];u=min(L) if L else u;q.append(u)
        q=[x if x is not None else min(m for _,_,m,_ in N) for x in q];q=[28+(x-28)%12 for x in q];ra.append(q if q[0]!=q[1] else q[:1])
        W={}
        for s,d,m,v in N:
            if c*16<=s<c*16+16:W[m%12]=W.get(m%12,0)+d*v
        ac.append(sorted(52+(k-52)%12 for k in sorted(W,key=lambda k:-W[k])[:4]))
    return N,ra,ac
def hace(i):
    p=P[i];bpm=p['bpm'];house=p['est'] in('house','deep');b16=60/bpm/4;sw=p['sw'];M=MAPA[('house' if house else 'hip')+('2' if i in MAPA2 else '')];com=sum(m[1] for m in M);n=int(com*16*b16*SR)+int(3*SR);r=np.random.default_rng(sum(map(ord,i))*7)
    t16=lambda s:(s+(2*sw-1 if int(np.floor(s))%2 else 0))*b16       # el swing: el mismo para todos
    pia=[];col=[];baj=[];lin=[];gui=[];LK=[];LC=[];LH=[];KK=[];CC=[];HH=[];seg=[];PE=[];c0=0;par=[]
    hu=lambda s=.0035:float(np.clip(r.normal(0,s),-.007,.007))      # unos milisegundos de persona, nunca más de siete
    for q,(tema,l,cap,nom) in enumerate(M):
        par.append([c0,nom])
        for v0 in range(0,l,4):
            B0=(c0+v0)*16;ult=v0+4>=l;TT=None
            if 'src' in p:TT,ra,ac=saca(p[tema],v0)
            else:ac=p['acb' if tema=='b' else 'ac'];ra=p['raizb' if tema=='b' else 'raiz']
            f=.82 if cap=='p' else 1.
            if 'p' in cap:
                if TT:
                    hs={}
                    for s,d,m,v in TT:
                        h=hs.setdefault(s,hu());pia.append((t16(B0+s)+h+.0012*(m%5),d*b16*1.03,m,v*r.uniform(.95,1.05)*f))
                        if '8' in cap and s%8==0 and m>=70 and m==max(q_[2] for q_ in TT if q_[0]==s) and m<84:pia.append((t16(B0+s)+h+.006,d*b16,m+12,v*.5))
                elif p.get('stab'):
                    tp=p['topb' if tema=='b' else 'top']
                    for c in range(4):
                        for (s,d,A,v) in H1(ac[c],tp[c]):
                            if 'f' in cap and s>8:v*=.8
                            h=hu(.0025)
                            for j,m in enumerate(A):pia.append((t16(B0+c*16+s)+h+.0015*j,(d*.92 if 'd' in cap or c%2==0 else d*1.6)*b16,m,v*(.9 if j<len(A)-1 else 1.08)*r.uniform(.95,1.04)*f))
                        if tema=='b' or q in(5,6):
                            for s in(0,6):pia.append((t16(B0+c*16+s)+hu(.002),2.4*b16,ra[c][0]+12 if ra[c][0]<43 else ra[c][0],.5))
                else:
                    T=p['b'] if tema=='b' else (p['a2'] if (v0//4)%2 else p['a'])
                    for s,d,m,v in T:
                        h=hu();pia.append((t16(B0+s)+h,d*b16*1.04,m,v*r.uniform(.94,1.05)*f))
                        if '8' in cap and s%16 in(0,6,8):pia.append((t16(B0+s)+h+.004,d*b16,m-12,v*.62))
                    pt=[[(0,7,.44),(10,5,.34)],[(0,6,.42),(7,2,.28),(10,5,.34)]] if tema=='a' else [[(0,9,.46),(10,5,.36)]]
                    for s,d,A,v in mano(ac,pt):
                        h=hu()
                        for j,m in enumerate(A):pia.append((t16(B0+s)+h+.007*j,d*b16*1.02,m,v*r.uniform(.92,1.06)*f))
                    if 'b' not in cap:
                        for c in range(4):pia.append((t16(B0+c*16)+hu(),14*b16,ra[c][0] if ra[c][0]>=36 else ra[c][0]+12,.42*f))
            if 'e' in cap:
                for c in range(4):
                    for j,m in enumerate(ac[c]):col.append((t16(B0+c*16)+.01*j,15*b16,m+(12 if j==0 and house else 0),.42+.04*r.random()))
            # el segundo piano, otro distinto: contesta arriba y flojito donde la melodía respira
            if ('e' in cap or 'g' in cap) and not('l' in cap and 'lin' in p):
                for c in ((1,3) if tema=='a' else (0,2)):
                    A=sorted(ac[c]);A=[A[-1]+12,A[-2]+12,A[1]+12,A[-1]+12] if c%2 else [A[1]+12,A[-2]+12,A[-1]+12,A[1]+24]
                    for s,m,v in zip((9,10,12,14) if c==3 else (11,12,14),A,(.34,.38,.42,.3)):seg.append((t16(B0+c*16+s)+hu(),(3 if s<14 else 6)*b16,m,v))
            if 'd' in cap and q>=2:
                for c in range(4):
                    for s in range(16):
                        if house:
                            if s%2==0 or s%4==3:PE.append((t16(B0+c*16+s),(0,.5,.3,.42)[s%4]*.8*r.uniform(.85,1.1) if s%4 else .26,'sa'))
                            if s in ((3,6,11,14) if c%2==0 else (3,7,10,14,15)) and q>=3:PE.append((t16(B0+c*16+s),(.5 if s in(3,11) else .7)*r.uniform(.9,1.08),'m1' if s in(3,10,11) else 'm2'))
                        elif s%2==0:PE.append((t16(B0+c*16+s)+hu(.002),(.34 if s%4==0 else .6)*r.uniform(.88,1.08),'sa'))
                    if not house and tema=='b':
                        for s in(4,12):PE.append((t16(B0+c*16+s)+.006,.5,'pa'))
            if 'l' in cap and 'lin' in p:
                for s,d,m,v in p['lin']:lin.append((t16(B0+s)+hu(),d*b16,m,v))
            if 'g' in cap and not TT:   # contesta en los huecos de la melodía, con las notas del acorde
                for c in range(4):
                    A=ac[c]
                    for s,j,d in((12,1,1.6),(13.999 if 0 else 14,2,2.2)) if c%2 else ((10,3,3),):gui.append((t16(B0+c*16+s)+hu(),d*b16,A[j]+12,.5))
            if 'b' in cap:
                for c in range(4):
                    R0=ra[c][0];R1=ra[c][-1];sg=ra[(c+1)%4][0];ap=sg+(-1 if sg>R1 else 1)
                    if house:pa=[(0,1.4,R0,.8),(3,1.2,R0,.6),(6,2.2,R0+12 if R0<40 else R0,.7),(10,1.4,R0,.72),(11,1,R0,.5),(14,1.6,R0+7 if R0<38 else R0-5,.66)] if c%2==0 else [(0,1.4,R0,.8),(3,1.2,R0,.6),(6,2.2,R0+12 if R0<40 else R0,.7),(10,1.4,R0,.7),(13,1,R0+7 if R0<38 else R0-5,.55),(14,1.8,ap,.62)]
                    else:pa=[(0,6.5,R0,.84),(7,1.8,R0,.5),(10,3.4,R1 if len(ra[c])>1 else R0+7 if R0<38 else R0-5,.7),(14,1.8,ap,.56)] if (c+v0//4)%2 else [(0,8,R0,.84),(10,4.6,R1 if len(ra[c])>1 else R0,.72),(15,.9,ap,.46)]
                    if cap=='pbe':pa=[(0,14,R0,.7)]
                    for s,d,m,v in pa:baj.append((t16(B0+c*16+s)+hu(.002),d*b16*.95,m+12 if m<28 else m-12 if m>46 else m,v*r.uniform(.95,1.04)))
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
    if os.environ.get('SOLO'):   # solo el piano, para que lo juzgue el oído
        q0=8*16*b16;x=Musico(p['piano']).toca([(t-(4 if house else 0)*0,d,m,v) for t,d,m,v in pia if t<40*16*b16],int(40*16*b16*SR),.14,.8);os.makedirs(D+'/solo',exist_ok=True);sf.write(f'{D}/solo/{i}.flac',x/np.abs(x).max()*.8,SR);return
    # ---- cada músico con su instrumento, y su sitio
    T={};cu=sala(.45,21,.008,300,9000);gr=sala(1.7,22,.022,350,7000);pianista=Musico(p['piano']);X=pianista.toca(pia,n,.14,.8)
    X=corta(X,75 if not house else 130);X=campana(X,280,-3,.8);X=campana(X,650,-1.5,.8);X=estante(X,2600,dict(cola=5.5,pared=3.5,salon=4)[p['piano']]-(2 if house else 0));X=doma(X,10.5);T['p']=X+moja(X,cu)*.12+moja(corta(X,400,5000),gr)*(.16 if not house else .10)
    if baj:
        Y=Musico(p['bajo']).toca(baj,n,.05,.0);Y=corta(Y,32,2600 if not house else 3500);Y=campana(Y,95,2,.8);Y=campana(Y,300,-2.5,.9);Y=doma(Y,8);T['b']=Y
    e=corta(Musico(p['eco']).toca(col,n,.35,1.1),180,2600 if p['eco']!='or2' else 1800);T['o']=(e+moja(e,gr)*.35)
    if lin:Y=Musico('r77' if p['eco']!='r77' else 'cola').toca(lin,n,.2,1.);Y=corta(Y,300,5200);T['g']=Y+moja(Y,gr)*.5
    if seg:
        q2=dict(cola='salon',pared='cola',salon='cola')[p['piano']];Y=corta(Musico(q2).toca(seg,n,.3,1.1),350,6000);Y=Y+moja(Y,gr)*.45;Y=Y/np.sqrt((Y[np.abs(Y).max(1)>1e-3]**2).mean()+1e-9)*.05
        if gui:
            G_=Musico('gu1').toca(gui,n,.08,.6);G_=corta(G_,220,4200);G_=G_+moja(G_,cu)*.25;Y=Y+G_/np.sqrt((G_[np.abs(G_).max(1)>1e-3]**2).mean()+1e-9)*.05
        T['s']=Y
    if gui and not seg:Y=Musico('gu1').toca(gui,n,.08,.6);Y=corta(Y,220,4200);T['g']=Y+moja(Y,cu)*.25+moja(Y,gr)*.2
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
