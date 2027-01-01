"""critica.py id[:motor] … : el crítico. Ninguna canción se acepta a la primera: se mide, se dicen los fallos y se hace otra que corrija justo esos.
   Contesta a las siete preguntas del ADN (docs/ADN.md) con medidas de las pistas y con el oído artificial, de 0 a 10. Por debajo de 6 es un fallo.
   Escribe D/critica/ID.json. Lo que no puede medir nadie (si gusta) lo decide quien escucha: los votos."""
import sys,os,json,re,numpy as np,soundfile as sf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from motores import M,DE
S='/tmp/claude-0/s/762393244951/scratchpad';D=os.environ.get('D',S+'/v47/obra');SR=44100
r_=lambda v,a,b:float(np.clip((v-a)/(b-a),0,1))          # a = mal (0), b = bien (1)
en=lambda v,a,b,c,d:min(r_(v,a,b),r_(v,d,c))              # bien entre b y c
def reja(L,com):
    R=np.zeros((com,16))
    for b,v in L:
        q=int(round(b*4+1e-3));c,x=divmod(q,16)
        if c<com:R[c,x]=max(R[c,x],v)
    return R
def lee(i,k):
    f=f'{D}/limpia/{i}.{k}.flac'
    return sf.read(f,dtype='float32',always_2d=True)[0].mean(1) if os.path.exists(f) else None
def ataques(y,hop=441,fa=None):
    from scipy.signal import find_peaks
    n=len(y)//hop;e=np.sqrt((y[:n*hop].reshape(n,hop)**2).mean(1)+1e-12);l=20*np.log10(e/e.max()+1e-5);d=np.maximum(0,l-np.r_[l[:1],l[:1],l[:-2]]);p,_=find_peaks(d,height=4.,distance=8);return p[l[p]>-34]*hop/SR
def notas_bajo(y,hop=441):
    """Los ataques del bajo. La energía se mide a lo largo de dos vueltas de la cuerda: más corto, la propia vibración parece una nota."""
    from scipy.signal import find_peaks
    from scipy.ndimage import uniform_filter1d as uf
    e=np.sqrt(uf(y.astype('f8')**2,int(.045*SR))[::hop].clip(0)+1e-12);l=20*np.log10(e/np.percentile(e,99)+1e-4);d=np.maximum(0,l[5:]-l[:-5]);p,_=find_peaks(d,height=3.5,distance=9);p=p+3;return p[l[np.minimum(p+3,len(l)-1)]>-16]*hop/SR
FH=lambda:f'{D}/critica/_huellas.json'
huellas=lambda:json.load(open(FH())) if os.path.exists(FH()) else {}
def huella(i,f=None):
    """Lo que oye el oído artificial de una canción, guardado para no volver a escucharla si no ha cambiado."""
    f=f or f'{D}/master/{i}.flac';H=huellas();ma=os.path.getmtime(f)
    if i in H and H[i]['t']==ma:return H[i]
    sys.path.insert(0,S+'/v38/oido')
    import oido as E
    ID=list(M);TX=E.txt([M[k]['es'] for k in ID]+[M[k]['no'] for k in ID]+['cheap synthetic midi music','music released on a serious independent underground record label','clean sterile digital production','dusty warm textured sampled sound']);W=E.ventanas(E.lee(f),4);e=E.emb(W);m=e.mean(0);H=huellas();H[i]=dict(t=ma,e=[round(float(q),5) for q in m/np.linalg.norm(m)],s=[round(float(q),4) for q in (e@TX.T).mean(0)],n=[round(float(q),3) for q in E.nota(W).mean(0)]);os.makedirs(D+'/critica',exist_ok=True);json.dump(H,open(FH(),'w'));return H[i]
# lo que cada frase puntúa de media (24 canciones: las de la fábrica y los discos de referencia de quien la encarga); sin restarlo, unas frases ganan siempre
SES=np.array([.326,.419,.299,.197,.383,.356,.315,.359,.348,.269,.197,.022])
def critica(i,mo=None,oido=True):
    o=json.load(open(f'{D}/{i}.json'));com=o['com'];bpm=o['bpm'];ba=240/bpm;m=mo or o.get('mo') or DE.get(o.get('est'),'soul');U=M[m];negras=m in('groove','industrial');F={};Q={}
    K,C,H=[reja(o[k],com) for k in 'KCH'];T=np.hstack([K,C,H]);viva=np.flatnonzero(T.sum(1)>.5);V=T[viva];n=max(1,len(viva));d=lee(i,'d')
    # 1. el ritmo: lo que pasa fuera de las negras, las notas fantasma, la fuerza de cada golpe y el baile de verdad
    fuera=(K[viva][:,[x for x in range(16) if x%4]]>.1).sum(1).mean();fant=((C[viva]>.05)&(C[viva]<.62)).sum(1).mean();h=H[viva];rel=float(np.std(h[h>.05])) if (h>.05).any() else 0;seg=(h>.05).sum(1).mean()
    t=ataques(d);b16=ba/16;x=(t/b16)%2;imp=t[(x>.75)&(x<1.6)];bai=float(np.median((imp/b16)%2)-1) if len(imp)>20 else 0.
    Q['ritmo']=10*(.28*(r_(fuera,0,2.) if not negras else r_(fuera+(C[viva][:,[x for x in range(16) if x%4]]>.05).sum(1).mean()*.5+fant*.5,0,1.6))+.27*en(fant,0,1.1,3.,6.)+.25*r_(rel,.03,.17)+.2*(en(bai,.0,.06,.34,.5) if m!='industrial' else 1-.5*r_(bai,.16,.4)))
    # 2. el bajo: cuántas notas, cuánto cambia de un compás a otro y si habla con el bombo (ni pegado a él ni a su aire)
    b=lee(i,'b')
    if b is None:b=lee(i,'k')*0
    from librosa import pyin
    from scipy.signal import resample_poly
    y=resample_poly(b,1,20).astype('f4');f,v,_=pyin(y,fmin=30,fmax=200,sr=SR/20,frame_length=256,hop_length=64,resolution=.2);mi=np.where(v,np.round(69+12*np.log2(np.nan_to_num(f,nan=440.)/440)),0);dt=64*20/SR;ca=np.array([j for j in range(3,len(mi)-3) if mi[j]>0 and mi[j]!=mi[j-1] and mi[j]==mi[j+1]==mi[j+2]==mi[j+3] and not(mi[j-2]==mi[j] or mi[j-3]==mi[j])])*dt;at=np.unique(np.round(np.r_[notas_bajo(b),ca]/(b16*.9)))*b16*.9
    RB=np.zeros((com,16))
    for z in at:
        c,q=divmod(int(round(z/b16)),16)
        if c<com:RB[c,q]=1
    hb=np.flatnonzero(RB.sum(1)>0);R2=RB[hb];nt=R2.sum(1).mean() if len(hb) else 0;jun=float((R2*(K[hb]>.3)).sum()/max(1,R2.sum()));son=[np.bincount(mi[int(c*ba/dt):int((c+1)*ba/dt)].astype(int)%12*(mi[int(c*ba/dt):int((c+1)*ba/dt)]>0),minlength=12) for c in hb];nc=np.mean([(s[1:]>.06*s.sum()).sum()+(s[0]>.06*s.sum()) for s in son]) if son else 0
    # una frase se reconoce si vuelve (misma nota en la misma casilla al cabo de uno, dos, cuatro u ocho compases) sin volver calcada; y en un móvil solo se oye lo que tiene por encima de 150 Hz
    NB=np.array([[mi[min(len(mi)-1,int((c*16+x+.5)*b16/dt))] for x in range(16)] for c in hb])%12 if len(hb) else np.zeros((1,16));vz={c:j for j,c in enumerate(hb)};fra=max([np.mean([(NB[j]==NB[vz[c-l]]).mean() for c,j in vz.items() if c-l in vz] or [0]) for l in(1,2,3,4,6,8)]);P=np.abs(np.fft.rfft(b[:len(b)//65536*65536].reshape(-1,65536)*np.hanning(65536),axis=1)).__pow__(2).sum(0);hz=np.fft.rfftfreq(65536,1/SR);med=10*np.log10(P[(hz>150)&(hz<700)].sum()/P[(hz>28)&(hz<120)].sum()+1e-9)
    Q['bajo']=10*(.25*en(nt,1.2,2.6,6.,10.)+.25*en(jun,.05,.24,.72,.98)+.3*en(fra,.25,.55,.90,1.)+.2*r_(med,-24,-11))
    # 3. la batería: cuántos compases distintos hay, cuántos remates y cuánto cambia su sonido
    cu=np.round(V*3);dis=len({tuple(q) for q in cu})/max(1,n/8);rem=sum(1 for j in range(1,len(viva)) if np.abs(V[j][:32]-V[j-1][:32]).sum()>1.6)/max(1,n/8)
    w=int(ba*SR);esp=[]
    for c in viva:
        z=d[int(c*ba*SR):int(c*ba*SR)+w]
        if len(z)==w:P=np.abs(np.fft.rfft(z[:w//2*2]))**2;P=np.add.reduceat(P,np.unique(np.geomspace(20,len(P)-1,24).astype(int)));esp.append(10*np.log10(P+1e-9))
    esp=np.array(esp);mov=float(np.abs(esp-np.median(esp,0)).mean()) if len(esp) else 0
    Q['batería']=10*(.4*r_(dis,.35,1.6)+.3*r_(rem,.15,1.2)+.3*r_(mov,.8,3.6))
    # 4. el desarrollo: cuánto aguanta sin que cambie nada, y si las partes miden todas lo mismo
    N={k:np.array(v,float).clip(-50) for k,v in o['en'].items() if k!='r'};X=np.array([N[k][:com] for k in N]).T/6.;me=[]
    for k in [q for q in N if q not in 'kdb']:
        y=lee(i,k);me.append([ (lambda P:10*np.log10(np.add.reduceat(P,np.unique(np.geomspace(30,len(P)-1,10).astype(int)))+1e-7))(np.abs(np.fft.rfft(y[int(c*ba*SR):int(c*ba*SR)+w]*1.))**2) if int(c*ba*SR)+w<=len(y) else np.zeros(10)-70 for c in range(com)])
    for q in me:
        L=min(map(len,q));X=np.hstack([X,np.array([z[:L] for z in q]).clip(-40)/14.])
    X=np.hstack([X,T/1.6]);g=4;Bq=[X[a:a+g].mean(0) for a in range(0,com-g+1,g)];di=np.array([np.abs(Bq[j]-Bq[j-1]).mean() for j in range(1,len(Bq))]);qui=ma=0
    for z in di:qui=qui+1 if z<.055 else 0;ma=max(ma,qui)
    par=[p[0] for p in o['par']]+[com];lar=[z-a for a,z in zip(par,par[1:])];sim=max(lar.count(z) for z in lar)/len(lar)
    Q['desarrollo']=10*(.4*r_(np.median(di),.03,.12)+.35*r_(ma*g,24,6)+.25*r_(sim,.85,.35))
    Mm=dict(sincopa=fuera,fantasmas=fant,relieve=rel,baile=bai,bajo_notas=nt,bajo_con_bombo=jun,bajo_sonidos=nc,bajo_frase=fra,bajo_medios=med,compases_distintos=dis,remates=rem,bateria_se_mueve=mov,cambio=float(np.median(di)),quieto=ma*g,partes_iguales=sim)
    if oido:
        h=huella(i);HU=huellas();e=np.array(h['e']);s=np.array(h['s'])-SES;ID=list(M);j=ID.index(m);pro,gen=s[j],s[4+j];otro=max(s[k] for k in range(4) if k!=j)
        ve=sorted(((float(np.dot(e,np.array(q['e']))),k) for k,q in HU.items() if ':' not in k and re.sub(r'_1$','',k)!=re.sub(r'_1$','',i)),reverse=True)[:1] or [(.8,'')]
# los discos de referencia se parecen entre sí de .50 a .86, y suenan a sello serio más que a barato (de +.05 a +.22 en bruto)
        Q['previsible']=10*(.6*r_(pro-gen,-.14,.16)+.4*r_(pro-otro,-.08,.06));Q['creíble']=10*(.25*r_(h['n'][3],6.6,8.3)+.25*r_(h['n'][0],6.6,8.1)+.5*r_(s[9]-s[8]+SES[9]-SES[8],-.14,.12));Q['identidad']=10*r_(ve[0][0],.955,.80)
        Mm.update(propio=pro,generico=gen,otro_universo=otro,engancha=h['n'][0],produccion=h['n'][3],textura=s[11]-s[10],parecida=ve[0])
    Q={k:round(v,1) for k,v in Q.items()};Mm={k:round(v,3) if isinstance(v,(float,int,np.floating)) and not isinstance(v,bool) else v for k,v in Mm.items()}
    # los fallos, dichos en llano, y qué decisión toca (una decisión, no una capa más)
    f=lambda c,t,q:F.update({c:[t,q]})
    if Q['ritmo']<6:f('ritmo','La batería va cuadrada.' if fant<.6 else 'Tanta nota fantasma tapa el baile.' if fant>4 else 'Todos los golpes pegan igual de fuerte.' if rel<.1 else 'El bombo no sorprende.','Más baile, golpes fantasma de caja y bombos fuera de sitio.')
    if Q['bajo']<6:f('bajo','El bajo solo calca el bombo.' if jun>.7 else 'El bajo va por su cuenta.' if jun<.14 else 'El bajo no para y no deja una frase que se quede.' if nt>7.5 or fra<.42 else 'El bajo casi no se mueve.' if nt<2 else 'El bajo solo se nota con altavoces grandes.' if med<-19 else 'El bajo acompaña, pero no dice nada.','Reescribir el bajo para que conteste al bombo.')
    if Q['batería']<6:f('batería','La batería repite el mismo compás.','Un dibujo que cambie cada dos y cada ocho, y remates distintos.')
    if Q['desarrollo']<6:f('desarrollo',f'Pasa {ma*g} compases sin que cambie nada.' if ma*g>=12 else 'Las partes miden casi todas lo mismo.' if sim>.6 else 'Los cambios son tan suaves que no se notan.','Partes de distinto largo y un suceso que no se espere.')
    if oido and Q['previsible']<6:f('previsible','Suena a otro universo.' if otro>pro else 'Se acerca a la música de relleno.','Cambiar el sample, la armonía o el dibujo.')
    if oido and Q['creíble']<6:f('creíble','No suena a disco de verdad.' ,'Rehacer la mezcla y cambiar lo que suena barato.')
    if oido and Q['identidad']<6:f('identidad',f'Se parece demasiado a «{ve[0][1]}».','Buscar un sonido que solo tenga esta.')
    R=dict(id=i,mo=m,q=Q,media=round(float(np.mean(list(Q.values()))),1),fallos=F,medidas=Mm);os.makedirs(D+'/critica',exist_ok=True);json.dump(R,open(f'{D}/critica/{i}.json','w'),ensure_ascii=False,indent=0);return R
if __name__=='__main__':
    s='SIN' not in os.environ
    for a in sys.argv[1:]*s:huella(a.partition(':')[0])
    for a in sys.argv[1:]:
        i,_,m=a.partition(':');R=critica(i,m or None,s);print(i,R['mo'],R['media'],R['q'],'\n   ',{k:v[0] for k,v in R['fallos'].items()},'\n   ',R['medidas'],flush=True)
