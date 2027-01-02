"""mas.py [kit|instrumento…]: los sonidos de «más de todo».
   Baterías grabadas: swi (Swirly Drums, Karoryfer, CC0), pgr y mad (VCSL, Versilian Studios, CC0). La nuestra: bna, los bombos del techno (suelo.pum) en las doce notas, para poner el que toca con cada canción.
   Instrumentos: el órgano de tubos, grabado nota a nota, y el sinte y la nube del techno (suelo.piedra) pasados a teclas."""
import nuevos
from baterias import *
from suelo import pum,_piedra,TRES,SIETE
V='/home/user/sgossner/vcsl/';SW='/home/user/sfzinstruments/karoryfer.swirly-drums/Samples/';IS=V+'Idiophones/Struck Idiophones/';MS=V+'Membranophones/Struck Membranophones/'
def une(*F):
    Y=[abre_(f)*v for f,v in F];o=np.zeros((max(map(len,Y)),2))
    for y in Y:o[:len(y)]+=y
    return o
def rec(f,seg,lo=None,hi=None):y=pule(abre_(f),seg,lo=lo);y=corta(y,None,hi) if hi else y;return y/np.abs(y).max()*.9
def swi():
    k=lambda v,r:une((f'{SW}marching_kick/marching_kick_vl{v}_rr{r}_beater.wav',.6),(f'{SW}marching_kick/marching_kick_vl{v}_rr{r}_reso.wav',1.));c=lambda q,p,v,r:une((f'{SW}{q}/{p}_vl{v}_rr{r}_top.wav',1.),(f'{SW}{q}/{p}_vl{v}_rr{r}_btm.wav',.45));g=lambda q,p,v,s,lo=60,hi=None,r=1:rec(f'{SW}{q}/{p}_vl{v}_rr{r}.wav',s,lo,hi)
    return [('Bombo de piel','Bombo',pule(k(14,1),.8,lo=30)),('Bombo de piel, flojo','Bombo',pule(k(8,2),.7,lo=30)),('Bombo de cajón','Bombo',pule(une((SW+'cajon_kick/cajon_kick_vl10_rr1_front.wav',1.),(SW+'cajon_kick/cajon_kick_vl10_rr1_rear.wav',.7)),.6,lo=35)),('Caja de escobilla','Caja',pule(c('snare_main','snare_hit',11,1),.7,lo=70)),('Caja suave','Caja',pule(c('snare_main','snare_hit',6,2),.6,lo=70)),('Caja al borde','Caja',pule(c('snare_edge','snare_edge',9,1),.6,lo=70)),('Caja hundida','Caja',pule(c('snare_dig','snare_dig',6,1),.5,lo=70)),
     ('Charles cerrado','Charles',g('hat_closed','hh_closed',9,.25,300,11000)),('Charles prieto','Charles',g('hat_tight','hh_tight',9,.18,300,11000)),('Charles con el pie','Charles',g('hat_foot','hh_foot',6,.25,300,11000)),('Charles a medias','Abierto',g('hat_half','hh_half',6,.7,300,11000)),('Charles abierto','Abierto',g('hat_open','hh_open',9,1.,300,11000)),('Ride','Plato',g('ride','ride',9,1.6,250,10000)),('Plato','Plato',g('crash','crash',9,2.2,200,10000)),
     ('Tom de suelo','Tom',g('tom_floor','tom_floor',10,1.1,40)),('Tom grave','Tom',g('tom_mlow','tom_mlow',10,1.,45)),('Tom medio','Tom',g('tom_xmed','tom_xmed',8,.9,50)),('Arrastre','Mano',rec(SW+'snare_stir/stir_dl1_rr1.wav',.9,200,9000))]
def pgr():
    t=lambda f,s,lo=28,hi=None:rec(MS+f,s,lo,hi)
    return [('Bombo de orquesta','Bombo',t('Bass Drum 1/BDrumNew_hit_v5_rr1_Sum.wav',1.8)),('Bombo de orquesta, seco','Bombo',t('Bass Drum 2/bassdrum_hit_mf2.wav',.55)),('Bombo de orquesta, flojo','Bombo',t('Bass Drum 1/BDrumNew_hit_v3_rr1_Sum.wav',1.2)),('Timbal muy grave','Tom',t('Timpani 1/Hit/Timpani1_Hit_v4_rr1_Sum.wav',1.6)),('Timbal grave','Tom',t('Timpani 1/Hit/Timpani2_Hit_v4_rr1_Sum.wav',1.6)),('Timbal medio','Tom',t('Timpani 1/Hit/Timpani3_Hit_v3_rr1_Sum.wav',1.5)),('Timbal alto','Tom',t('Timpani 1/Hit/Timpani4_Hit_v3_rr1_Sum.wav',1.5)),
     ('Pandero grande','Mano',t('Frame Drum/HDrumL_Hit_v2_rr1_Sum.wav',1.,40)),('Pandero con la mano','Mano',t('Frame Drum/HDrumL_Hand_rr1_Sum.wav',.8,40)),('Pandero chico','Mano',t('Frame Drum/HDrumS_Hit_v2_rr2_Sum.wav',.8,60)),('Pandero tapado','Mano',t('Frame Drum/HDrumS_HitMuted_v2_rr1_Sum.wav',.4,60)),('Tom de maza','Tom',t('Tom 2/Mallet/TomL_HitM_v4_rr1_Mid.wav',1.1,40)),('Tom alto de maza','Tom',t('Tom 1/Mallet/TomH_HitM_v4_rr1_Mid.wav',1.,50)),('Caja de banda','Caja',t('Snare Drum, Modern 1/Snare2_HitSN_v7_rr1_Mid.wav',.6,80,11000)),('Caja sin bordón','Caja',t('Snare Drum, Modern 1/Snare2_HitNS_v5_rr2_Mid.wav',.6,80,11000)),('Aro','Aro',t('Snare Drum, Modern 2/Snare3M_Xstick_v2_rr2_Mid.wav',.3,150,9000))]
def mad():
    f=lambda p,s,lo=200,hi=9000:rec(IS+p,s,lo,hi);g=lambda p:sorted(glob.glob(IS+p))
    return [('Cabasa','Sacudir',f('Cabasa/Cabasa1_Hit_rr1_Mid.wav',.3)),('Cabasa, roce','Sacudir',f('Cabasa/Cabasa1_Rub_v2_rr2_Mid.wav',.4)),('Claves','Perc',f('Claves/Claves1_Hit_v1_rr1_Mid.wav',.25)),('Claves graves','Perc',f('Claves/Claves2_Hit_v3_rr1_Mid.wav',.25)),('Shaker abajo','Sacudir',f('Shaker, Small/Mid_ShakerDouble_Down_rr1.wav',.3,300,10000)),('Shaker arriba','Sacudir',f('Shaker, Small/Mid_ShakerLowFaster_Up_rr1.wav',.25,300,10000)),('Shaker seco','Sacudir',f('Shaker, Small/Mid_Shaker_Slap_rr2.wav',.25,300,10000)),('Shaker grande','Sacudir',f('Shaker, Large/LShaker_Hit_rr1_Mid.wav',.35,300,10000)),
     ('Pandereta','Sacudir',f('Tambourine 1/Tamb1_Hit_v1_rr1_Mid.wav',.35,400,10000)),('Pandereta, vaivén','Sacudir',f('Tambourine 2/Tamb2_Shake_rr3_Mid.wav',.3,400,10000)),('Caja china','Perc',f('Woodblock/wood_click_ff.wav',.2)),('Tronco grave','Perc',f('Slit Drum/LogDrumLo_MedM_v3_rr1_Sum.wav',.7,60)),('Tronco alto','Perc',f('Slit Drum/LogDrumHi_MedM_v1_rr1_Sum.wav',.6,80)),('Güiro corto','Perc',f('Guiro/Legacy/guiro_short4.wav',.3)),('Llanta de coche','Metal',f('Brake Drum/BrakeDrum2_Hammer1_v1_rr1_Mid.wav',.4,200,6000)),('Palmas de una persona','Palmas',f('Claps/Clap_rr1.wav',.3)),('Palmas, otra','Palmas',f('Claps/Clap_rr6.wav',.3)),('Yunque tapado','Metal',f('Anvil/Anvil_Hit1_v1_rr1_Mid.wav',.35,150,4500))]
def bna():
    N='Do Do# Re Re# Mi Fa Fa# Sol Sol# La La# Si'.split();o=[]
    for m in list(range(28,36))+list(range(24,28)):y=pum(440*2**((m+ (0 if m>=28 else 12)-69)/12),60/130,.108,.044);o.append((f'Bombo en {N[m%12]}','Bombo',np.repeat(y.reshape(-1,1),2,1) if y.ndim==1 else y))
    return o
# ---- teclas
nuevos.Q.update(igl=('Órgano de tubos, registro callado','Órganos',V+'Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet/*.wav',r'Quiet_([A-G]#?)(-?\d)_rr',{'':1},(24,76),3,4.5,28,2,'vs'))
def sinte(k,nom,gr,notas,seg,sue,ca,**p):
    """El sinte del techno, nota a nota y con dos fuerzas: la fuerza abre el filtro, como al tocarlo."""
    C=[]
    for m in notas:
        for v in ca:
            n=int((seg+sue+.05)*SR);o=np.zeros((n,2));det=p['det'];_piedra(o,np.array([0.]),np.array([seg]),np.array([440*2**((m-69)/12)]),np.array([v]),det[0],det[1],p['ata'],sue,p['fb'],p['fe'],p['tau'],p['res'],np.zeros(n)+p.get('ab',0.),float(SR));o/=np.percentile(np.abs(o),99.9)+1e-9
            if p.get('drv'):o=np.tanh(o*p['drv'])/np.tanh(p['drv'])
            o=corta(o,p.get('lo',30),p['hi']);f=int(.12*SR);o[-f:]*=(np.cos(np.linspace(0,np.pi/2,f))**2)[:,None];C.append(dict(n=float(m),nn=m,c=1. if v==ca[-1] else v,cn=str(v),y=o,ru=-99,ini=0))
    niv=lambda y:10*np.log10(np.mean(y[:int(.6*SR)]**2)+1e-12);l=np.median([niv(c['y']) for c in C])
    for c in C:c['y']=c['y']*10**((l-niv(c['y']))/20)
    pk=max(np.abs(c['y']).max() for c in C)
    for c in C:c['y']*=.89/pk
    for z in glob.glob(f'{R}/bank/i-{k}-*'):os.remove(z)
    Z,t=nuevos.empaqueta(k,C);lu=round(float(10*np.log10(np.median([np.mean(c['y'][:SR]**2) for c in C]))),1);print(k,nom,len(C),'notas %.1f MB'%(t/1e6),flush=True);return [k,nom,gr,lu,Z]
SINT=dict(sdt=lambda:sinte('sdt','Sinte de piedra, el de «Basalto»','Sintes',range(33,73,3),1.1,.25,(.6,1.),det=TRES,ata=.002,fb=300.,fe=2.4,tau=.11,res=1.2,drv=1.2,hi=3600,lo=60),
 nub=lambda:sinte('nub','Nube de techno','Sintes',range(40,77,4),4.2,1.,(1.,),det=SIETE,ata=.25,fb=620.,fe=0.,tau=.5,res=.8,hi=1900,lo=90),
 hnd=lambda:sinte('hnd','Bajo de suelo','Bajos',range(26,51,3),1.4,.12,(.7,1.),det=(np.array([0.,.03]),np.array([-.01,.01])),ata=.003,fb=170.,fe=1.6,tau=.16,res=1.,drv=1.5,hi=900,lo=28))
KI=dict(swi=('Escobillas y pieles, tocadas por una persona',swi),pgr=('Pieles grandes de orquesta',pgr),mad=('Madera y shakers',mad),bna=('Bombos de techno afinados, uno por nota',bna))
if __name__=='__main__':
    A=sys.argv[1:] or [*KI,*SINT,'igl'];FB=R+'/tools/v2/baterias.json';FN=R+'/tools/v2/nuevos.json'
    for k in A:
        if k in KI:
            n,f=KI[k];G=f();x=[k,n,pinta(k,G)];J=[q for q in json.load(open(FB)) if q[0]!=k]+[x];json.dump(J,open(FB,'w'),ensure_ascii=False,separators=(',',':'));print(k,n,len(G),'golpes',sum(os.path.getsize(z) for z in glob.glob(f'{R}/bank/b-{k}-*'))//1000,'KB',flush=True)
        else:x=SINT[k]() if k in SINT else nuevos.todo(k);J=[q for q in json.load(open(FN)) if q[0]!=k]+[x];json.dump(J,open(FN,'w'),ensure_ascii=False,separators=(',',':'))
