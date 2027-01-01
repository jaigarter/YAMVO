"""baterias.py: cuatro baterías nuevas y el arreglo de las que se quedan.
   Nuevas: la batería de jazz grabada con micro antiguo y con sala (Virtuosity Drums, CC0), percusión de mano (CC0) y los golpes que llevan las canciones, pasados por la SP-1200.
   Arreglo: fuera los botones mudos, y final suave en los golpes que venían cortados en seco. Deja bank/b-*.flac y tools/v2/baterias.json, que lee monta.py."""
import glob,subprocess
from siete import *
R='/home/user/YAMVO';VD='/home/user/sfzinstruments/virtuosity_drums/Samples/';FUERA='bal jaz moo ver s90'.split();VIEJAS='808 909 tr8 jmx jak rho nga dha dhb dhc main h90 ess odx dmx dus bit urb dig jre sou so2 rra rrb rrd'.split()
def abre_(f):
    y,sr=sf.read(f,always_2d=True);y=soxr.resample(y,sr,SR) if sr!=SR else y;return np.repeat(y,2,1) if y.shape[1]==1 else y[:,:2]
def micro(f,M):
    """Los micros a la vez, con su retraso natural: {micro: volumen}."""
    Y=[abre_(VD+f.format(m,m))*v for m,v in M.items()];o=np.zeros((max(map(len,Y)),2))
    for y in Y:o[:len(y)]+=y
    return o
def pule(y,seg,ms=45,lo=None):
    m=np.abs(y).max(1);i=max(0,int(np.argmax(m>m.max()*.03))-44);y=y[i:i+int(seg*SR)].copy();y=corta(y,lo or 24,None);f=min(len(y)//2,int(max(ms/1000,seg*.25)*SR));y[-f:]*=(np.cos(np.linspace(0,np.pi/2,f))**2)[:,None];return y/np.abs(y).max()*.9
JZ=[('Bombo 1','Bombo','{}/kick/{}_kick_snoff_vl4_rr1',.8),('Bombo 2','Bombo','{}/kick/{}_kick_snon_vl4_rr2',.8),('Bombo flojo','Bombo','{}/kick/{}_kick_snoff_vl2_rr1',.7),('Caja 1','Caja','{}/snare/{}_snare_center_vl34',.9),('Caja 2','Caja','{}/snare/{}_snare_offcenter_vl30',.9),('Caja 3','Caja','{}/snare/{}_snare_center_vl26',.8),('Caja floja','Caja','{}/snare/{}_snare_center_vl12',.6),('Aro','Aro','{}/snare/{}_snare_crossstick_vl12',.5),('Charles 1','Charles','{}/hh/{}_hh_closed_vl4_rr1',.35),('Charles 2','Charles','{}/hh/{}_hh_closed_vl3_rr2',.35),('Charles pie','Charles','{}/hh/{}_hh_pedal_vl3_rr1',.4),('Medio abierto','Abierto','{}/hh/{}_hh_half_vl3_rr1',1.2),('Abierto','Abierto','{}/hh/{}_hh_open_vl3_rr1',1.5),('Tom alto','Tom','{}/htom/{}_htom_center_vl13',1.1),('Tom bajo','Tom','{}/ltom/{}_ltom_center_vl13',1.3),('Ride','Plato','{}/flatride/{}_flatride_ride_vl3_rr1',2.2)]
MA=[('Conga grave','Mano','tumba/Tumba_24_HitN_71_100',.8),('Conga','Mano','conga/Conga_22_HitN_51_100',.7),('Conga aguda','Mano','conga/Conga_17_HitHM1_71_127',.6),('Conga floja','Mano','conga/Conga_22_HitN_1_50',.6),('Bongó grave','Mano','bongol/BongoL_Hit1_v3',.5),('Bongó agudo','Mano','bongoh/BongoH_Hit1_v3',.45),('Bongó flojo','Mano','bongoh/BongoH_Hit1_v1',.4),('Agitador','Sacudir','shaker/LShaker_Shake1D',.3),('Agitador vuelta','Sacudir','shaker/LShaker_Shake1U',.3),('Cabasa','Sacudir','cabasa/Cabasa1_Rub_v2',.3),('Pandereta','Sacudir','tambourine/Tamb1_Shake',.35),('Claves','Metal','claves/Claves1_Hit_v2',.3),('Cencerro','Metal','cowbell/Cowbell1_Normal_v2',.4),('Güiro','Perc','guiro/Guiro_Med',.6)]
def uno(p):
    L=sorted(glob.glob(VD+p.format('lofi','lofi')+'*'));
    if not L:raise SystemExit('no está '+p)
    return os.path.relpath(L[0],VD).replace('lofi/','{}/').replace('lofi_','{}_')
def jazz(M,seg=1.,lo=None):return [(n,t,pule(micro(uno(p),M),s*seg,lo=lo)) for n,t,p,s in JZ]
def manos():
    o=[]
    for n,t,p,s in MA:
        L=sorted(glob.glob(f'{VD}perc/close/{p}*'));o.append((n,t,pule(abre_(L[min(2,len(L)-1)])*1.+np.zeros((1,2)),s,lo=70)))
    return o
def spu():
    K=[('Bombo de «Doble seis»',bomb([('jre','Bombo 1',1.,30,None,0),('so2','Bombo 1',.4,70,5000,0)])),('Bombo de «Ceniza»',bomb([('sou','Bombo 1',1.,30,None,0),('bit','Bombo 1',.45,70,5000,0)])),('Bombo de «Bajar andando»',bomb([('so2','Bombo 2',1.,30,None,0),('dus','Bombo 2',.5,60,6000,0)])),('Bombo de «Onda media»',bomb([('bit','Bombo 1',1.,32,2500,0),('dus','Bombo 2',.3,80,4000,0)]))]
    C=[('Caja de «Doble seis»',caj([('dus','Caja 1',1.,160,None,0),('jaz','Caja 2',.5,300,None,0)])),('Caja de «Ceniza»',caj([('so2','Caja 1',1.,170,None,0),('jre','Caja 1',.5,200,None,1)])),('Caja de «Bajar andando»',caj([('jre','Caja 1',1.,140,None,0),('jmx','Caja 3',.6,170,None,0)])),('Caja de «Onda media»',caj([('jaz','Caja 1',1.,150,9000,0),('dig','Caja 1',.35,300,7000,0)]))]
    H=[(n,t,sp12(seco(k,g,300,None,ms),0,3.)) for n,t,k,g,ms in(('Charles 1','Charles','so2','Charles 1',220),('Charles 2','Charles','jre','Charles 1',220),('Charles 3','Charles','sou','Charles 1',220),('Abierto','Abierto','so2','Abierto',700),('Aro','Aro','so2','Aro',250),('Tom','Tom','so2','Tom 2',700))]
    return [(n,'Bombo',pule(y,.75)) for n,y in K]+[(n,'Caja',pule(y,.6)) for n,y in C]+[(n,t,pule(y,len(y)/SR)) for n,t,y in H]
def sph():
    K=[('Bombo de «Última estación»',bomb([('909','Bombo 2',1.,28,None,0),('dhb','Bombo 1',.4,60,3000,0)])),('Bombo de «Taxi libre»',bomb([('909','Bombo 2',1.,28,None,0),('so2','Bombo 1',.3,80,5000,0)])),('Bombo de «Farmacia»',bomb([('909','Bombo 2',1.,28,None,0),('jre','Bombo 1',.35,70,4000,0)]))]
    C=[('Caja de «Última estación»','Palmas',caj([('jmx','Palmas 2',.7,300,None,0),('dha','Caja 1',.7,160,None,0)])),('Caja de «Taxi libre»','Caja',caj([('dha','Caja 1',1.,160,None,0),('sou','Caja 1',.4,300,None,2)])),('Caja de «Farmacia»','Caja',caj([('sou','Caja 1',.9,200,None,1),('dha','Caja 1',.6,300,None,0)]))]
    H=[(n,t,sp12(seco(k,g,300,None,ms),0,3.)) for n,t,k,g,ms in(('Charles 1','Charles','909','Charles 1',160),('Charles 2','Charles','so2','Charles 1',200),('Abierto','Abierto','909','Abierto',320),('Abierto largo','Abierto','sou','Abierto',600),('Aro','Aro','909','Aro',200),('Conga','Mano','dha','Mano 1',400))  if _hay(k,g)]
    return [(n,'Bombo',pule(y,.7)) for n,y in K]+[(n,t,pule(y,.6)) for n,t,y in C]+[(n,t,pule(y,len(y)/SR)) for n,t,y in H]
_t=open(R+'/bank/banco.js').read();BAN=json.loads(_t[_t.index('Y.BANCO = ')+10:].rstrip().rstrip(';'));KT={k[0]:k for k in BAN['D']}
def _hay(k,g):
    if any(p[0]==g for p in KT[k][2]):return True
    print('sin',k,g);return False
def pinta(k,G):
    """Un archivo por número de canales, con su clic delante (como los demás)."""
    P=[None]*len(G)
    for z in glob.glob(f'{R}/bank/b-{k}-*'):os.remove(z)
    for ch in(1,2):
        I=[i for i,(n,t,y) in enumerate(G) if (1 if np.std(y[:,0]-y[:,1])<.02*np.std(y) else 2)==ch]
        if not I:continue
        c=np.zeros((int(.25*SR),ch));c[int(.05*SR)]=.9;part=[c];pos=len(c);z=np.zeros((1323,ch));f=f'b-{k}-{ch}{"m" if ch==1 else ""}.flac'
        for i in I:y=G[i][2].mean(1,keepdims=True) if ch==1 else G[i][2];P[i]=[G[i][0],G[i][1],f,round((pos+1323-int(.05*SR))/SR,5),round(len(y)/SR,5)];part+=[z,y,z];pos+=len(y)+2646
        sf.write(f'{R}/bank/{f}',np.clip(np.concatenate(part),-1,1),SR,subtype='PCM_16')
    return P
def repasa(k):
    """Una de las viejas: sin botones mudos y sin cortes en seco. Sale con otro nombre de archivo para no tocar la original."""
    A={};G=[];mu=[];co=[]
    for n,t,f,a,d in KT[k][2]:
        if f not in A:
            A[f]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{R}/bank/{f}','-ac','2','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype('f8')
        y=A[f][int(round(a*SR)):int(round((a+d)*SR))].copy();p=np.abs(y).max() if len(y) else 0
        if p<1e-3:mu.append(n);continue
        fin=np.sqrt(np.mean(y[-441:]**2))/p
        if fin>10**(-46/20):
            co.append(n);e=np.sqrt(uniform_filter1d((y**2).mean(1),441));q=int(min(len(y)*.45,(.18 if t in('Abierto','Plato') else .07)*SR));y[-q:]*=(np.cos(np.linspace(0,np.pi/2,q))**2)[:,None]
        G.append((n,t,y))
    return G,mu,co
if __name__=='__main__':
    O=[]
    for k,n,f in(('spu','SP-1200, hip hop',spu),('sph','SP-1200, house',sph),('mic','Jazz con micro antiguo',lambda:jazz(dict(lofi=1.,kickmic=.0),lo=35)),('abi','Jazz en sala',lambda:jazz(dict(oh=.8,room=.55,mid=.5)))  ,('cng','Percusión de mano',manos)):
        G=f();O.append([k,n,pinta(k,G)]);print(k,n,len(G),'golpes',[os.path.getsize(x)//1000 for x in glob.glob(f'{R}/bank/b-{k}-*')],'KB',flush=True)
    for k in VIEJAS:
        G,mu,co=repasa(k);O.append([k,KT[k][1],pinta('z'+k,G)]);print(k,len(G),'golpes','| mudos fuera:',mu,'| final arreglado:',len(co),flush=True)
    json.dump(O,open(R+'/tools/v2/baterias.json','w'),ensure_ascii=False,separators=(',',':'))
