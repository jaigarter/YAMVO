"""nuevos.py [id…]: instrumentos grabados nota a nota, a la forma del banco. Todos con licencia que deja venderlos (ver LIC).
   De cada nota se mide la afinación de verdad y se guarda con decimales, para que la app la toque en su sitio; las fuerzas se igualan de volumen y conservan su timbre.
   Deja los archivos en la carpeta bank/ y la ficha en tools/v2/nuevos.json, que lee monta.py."""
import glob,json,os,re,subprocess,sys,warnings;warnings.filterwarnings('ignore')
import numpy as np,soundfile as sf,librosa
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import butter,sosfiltfilt
R='/home/user/YAMVO';S='/tmp/claude-0/s/762393244951/scratchpad';SR=44100;SF='/home/user/sfzinstruments/';DAT=S+'/v19/lib/dat/';VC='/home/user/sgossner/vcsl/'
PC=dict(c=0,db=1,d=2,eb=3,e=4,f=5,gb=6,g=7,ab=8,a=9,bb=10,b=11);PC.update({'c#':1,'d#':3,'f#':6,'g#':8,'a#':10})
P='Pianos y Rhodes';B='Bajos';G='Guitarras y mazas';V='Vientos y cuerdas';O='Órganos'
# id: nombre, grupo, archivos, expresión (nota, octava, fuerza), fuerzas de floja a fuerte con su tope, notas, cada cuántos semitonos, segundos, grave que se quita, canales, autor
Q=dict(
 cp8=('CP80, el eléctrico de cola',P,SF+'gregsullivan.e-pianos/CP80/Samples/*.flac',r'-([A-G]#?)(\d)-(\w+)\.',dict(PP=.3,MP=.58,F=.82,FF=1),(27,91),3,3.6,30,2,'gs'),
 pnt=('Pianet T',P,SF+'gregsullivan.e-pianos/Pianet T/Samples/*.flac',r'_([A-G]#?)(\d)_(P|FF)\.',dict(P=.62,FF=1),(29,88),3,3.,35,1,'gs'),
 stb=('Steinway B de cola',P,VC+'Chordophones/Zithers/Grand Piano, Steinway B/Sus/*_rr1.wav',r'Close_([A-G]#?)(\d)_(vl\d)',dict(vl2=.45,vl3=.78,vl4=1),(28,92),4,4.2,28,2,'vs'),
 kni=('Piano de pared Knight',P,VC+'Chordophones/Zithers/Upright Piano, Knight/Sustains/*.wav',r'(vl\d)_rr1_([A-G]#?)(-?\d)',dict(vl1=.6,vl2=1),(33,91),4,3.4,35,2,'vs'),
 chi=('Piano house Chicago',P,S+'/v45/hpC/HPS_PianoC_*.wav',r'_([A-G]#?)(\d)\.',{'':1},(36,86),2,3.,40,2,'hps'),
 det=('Piano house Detroit',P,S+'/v45/hpA/HPS_PianoA_*.wav',r'_([A-G]#?)(\d)\.',{'':1},(36,86),2,3.,40,2,'hps'),
 ngr=('Bajo negro, de dedos',B,SF+'karoryfer.black-and-blue-basses/Samples/darkblack/reg/*_rr2.wav',r'black_([a-g]b?)(\d)_(\w+?)_rr',dict(p=.4,mp=.62,mf=.84,f=1),(28,60),2,3.2,28,1,'kf'),
 azu=('Bajo azul, de púa',B,SF+'karoryfer.black-and-blue-basses/Samples/babyblue/reg/*_rr3.wav',r'blue_([a-g]b?)(\d)_(\w+?)_rr',dict(f=.7,ff=1),(28,60),2,3.2,28,1,'kf'),
 jzb=('Jazz Bass',B,SF+'karoryfer.growlybass/sustain/*_rr1.wav',r'^([a-g]b?)(\d)_(\w+?)_rr',dict(pp=.3,p=.55,f=.82,ff=1),(28,60),2,3.,30,1,'kf'),
 cjz=('Contrabajo de jazz',B,DAT+'karoryfer.meatbass/Samples/pizz/*_rr1.wav',r'^([a-g]b?)(\d)_(vl\d)',dict(vl3=.7,vl4=1),(24,62),2,2.8,30,1,'kf'),
 emi=('Guitarra de Emily',G,SF+'karoryfer.emilyguitar/notes/*_rr1.wav',r'^([a-g]b?)(\d)_(\w+?)_rr',dict(p=.35,mp=.6,mf=.82,f=1),(40,86),3,3.2,70,1,'kf'),
 wsx=('Saxo alto de jazz',V,DAT+'karoryfer.weresax/Samples/alto/*_rr1*.wav',r'^([a-g]b?)(\d)_([fp])_rr',dict(p=.6,f=1),(49,82),2,3.,110,1,'kf'),
 vbl=('Vibráfono de maza blanda',G,VC+'Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/*.wav',r'soft_([A-G]#?)(\d)_(v\d)',dict(v1=.6,v2=1),(53,84),3,3.4,120,1,'vs'),
 org=('Órgano M1',O,S+'/v45/es/M1 Style Organ *.wav',r'Organ ([A-G]#?)(\d)',{'':1},(36,90),2,3.,40,2,'hps'),
 sha=('Guitarra archtop al micro',G,SF+'karoryfer.shinyguitar/Samples/acoustic/*_rr1_1.wav',r'^([a-g]b?)(\d)_(vl\d)_rr',dict(vl1=.4,vl2=.65,vl3=.85,vl4=1),(40,84),3,3.2,70,1,'kf'),
 shi=('Guitarra archtop por la pastilla',G,SF+'karoryfer.shinyguitar/Samples/electric/*_rr1_2.wav',r'^([a-g]b?)(\d)_(vl\d)_rr',dict(vl1=.4,vl2=.65,vl3=.85,vl4=1),(40,84),3,3.2,70,1,'kf'),
 fmp=('Piano FM de los 90',P,VC+'Electrophones/TX81Z/FM Piano/*.wav',r'Piano_([A-G]#?)(\d)_(vl\d)',dict(vl1=.45,vl2=.75,vl3=1),(36,91),4,3.2,35,1,'vs'),
 trm=('Trompeta con sordina Harmon',V,DAT+'VSCO-2-CE/Brass/Trumpet/harmonM-sus/*_rr1.wav',r'sus_([A-G]#?)(\d)_(v\d)',dict(v1=.6,v3=1),(56,84),2,3.,180,1,'vs'),
)
LIC=dict(gs='Greg Sullivan (CC BY 3.0)',vs='Versilian Studios (CC0)',kf='Karoryfer Samples (CC0)',hps='')
def toma(a):
    f,seg,hp,ch,pc,lo,hi=a
    try:x,sr=sf.read(f,always_2d=True)
    except Exception as e:return None
    x=x[:int((seg+1.5)*sr)]
    if sr!=SR:x=librosa.resample(x.T,orig_sr=sr,target_sr=SR).T
    if x.shape[1]==1 and ch==2:x=np.repeat(x,2,1)
    x=x.mean(1,keepdims=True) if ch==1 else x[:,:2]
    x=sosfiltfilt(butter(2,hp,'high',fs=SR,output='sos'),x,axis=0);m=x.mean(1);e=np.sqrt(np.convolve(m**2,np.ones(132)/132,'same'));p=e.max()
    i=int(np.argmax(e>p*.16));b=i
    while b>0 and i-b<int(.03*SR) and e[b]>p*.02:b-=1
    y=x[max(0,b-int(.002*SR)):][:int(seg*SR)].copy();ruido=20*np.log10(np.sqrt(np.mean(m[:max(200,b-400)]**2))/p+1e-7) if b>1500 else -99
    # afinación: en la parte estable, con la octava elegida entre las posibles
    z=y.mean(1)[int(.12*SR):int(.12*SR)+int(1.1*SR)]
    if len(z)<9000:return None
    c=[n for n in range(lo-12,hi+13) if n%12==pc];W=np.abs(np.fft.rfft(z*np.hanning(len(z)),2**18));fr=SR/2**18
    def suma(n):
        f0=440*2**((n-69)/12);s=0
        for h in range(1,9):
            k=f0*h/fr
            if k*1.03>len(W):break
            q=W[int(k*.975):int(k*1.025)+2];s+=np.log(q.max()+1e-6)/h**.5
        # entre los armónicos tiene que haber poco
        for h in(.5,1.5,2.5,3.5):k=f0*h/fr;s-=np.log(W[int(k*.985):int(k*1.015)+2].max()+1e-6)/2
        return s
    return dict(f=f,y=y,m=m,z=z,c=c,s=[suma(n) for n in c],ru=ruido,ini=(i-b)/SR*1000)
def afina(z,n):
    f0=440*2**((n-69)/12);y=librosa.resample(z,orig_sr=SR,target_sr=22050);v=librosa.yin(y,fmin=max(22,f0*.75),fmax=f0*1.34,sr=22050,frame_length=8192 if f0<60 else 4096 if f0<160 else 2048);d=12*np.log2(v/f0);return float(np.median(d)),float(np.percentile(np.abs(d-np.median(d)),80))
def hace(k):
    nom,gr,pat,rx,ca,(lo,hi),paso,seg,hp,ch,au=Q[k];L=[]
    for f in sorted(glob.glob(pat)):
        m=re.search(rx,os.path.basename(f))
        if not m:continue
        g=m.groups()
        if k=='kni':g=(g[1],g[2],g[0])
        c=g[2] if len(g)>2 else ''
        if c in ca:L.append((f,PC[g[0].lower()],int(g[1]),c))
    of=None;X=[]
    # una octava de desfase común a todo el juego: se decide con todas las notas
    T=[toma((f,seg,hp,ch,pc,12,94)) for f,pc,oc,c in L[::max(1,len(L)//26)]];vo=[]
    for t,(f,pc,oc,c) in zip(T,L[::max(1,len(L)//26)]):
        if t:
            nn=12*(oc+1)+pc;cand={o:t['s'][t['c'].index(nn+12*o)] for o in(-2,-1,0,1,2) if nn+12*o in t['c']};vo.append(cand)
    of=max((-2,-1,0,1,2),key=lambda o:np.sum([v.get(o,-50) for v in vo]));N={}
    for f,pc,oc,c in L:N.setdefault(12*(oc+1)+pc+12*of,{})[c]=f
    sel=[];ult=-99
    for n in sorted(N):
        if lo<=n<=hi and n-ult>=paso:sel.append(n);ult=n
    C=[];malas=[]
    for n in sel:
        cs=[c for c in ca if c in N[n]];
        for j,c in enumerate(cs):
            t=toma((N[n][c],seg,hp,ch,n%12,12,94))
            if t is None:malas.append((n,c,'corta'));continue
            d,mv=afina(t['z'],n)
            if abs(d)>.6 or mv>.35:malas.append((n,c,round(d,2),round(mv,2)));continue
            y=t['y'];fo=int(min(.5,seg*.18)*SR);fo=min(fo,len(y)//3);y[-fo:]*=(np.cos(np.linspace(0,np.pi/2,fo))**2)[:,None];C.append(dict(n=n+d,nn=n,c=1. if j==len(cs)-1 else ca[c],cn=c,y=y,ru=t['ru'],ini=t['ini']))
    niv=lambda y:10*np.log10(np.mean(y[:int(.6*SR)]**2)+1e-12)
    l=np.array([niv(c['y']) for c in C]);nn=np.array([c['nn'] for c in C]);co=np.polyfit(nn,l,1) if gr!=B else [0,np.median(l)];obj=np.polyval(co,nn)   # se iguala dejando la caída natural del teclado
    pend=max(-.14,min(0,co[0]));obj=np.median(l)+pend*(nn-np.median(nn))
    for c,o,a in zip(C,obj,l):c['y']=c['y']*10**((o-a)/20)
    pk=max(np.abs(c['y']).max() for c in C);
    for c in C:
        c['y']=c['y']*(.89/pk)
    return k,nom,gr,C,malas,of
def empaqueta(k,C,tope=1.9e6):
    ch=C[0]['y'].shape[1];bps=27000 if ch==1 else 31000;i=0;q=0;Z=[];TT=0;p=1323
    while i<len(C):
        t=np.zeros((int(.25*SR),ch));t[int(.05*SR)]=.9;part=[t];pos=len(t);s=pos;q+=1;f=f'i-{k}-{q}{"m" if ch==1 else ""}.mp3'
        while i<len(C) and (pos==s or pos/SR*bps<tope):
            c=C[i];y=c['y'];z=np.zeros((p,ch));Z.append([round(c['n'],3),f,round((pos+p-int(.05*SR))/SR,5),round(len(y)/SR,5)]+([c['c']] if len({x['c'] for x in C})>1 else []));part+=[z,y,z];pos+=len(y)+2*p;i+=1
        raw=(np.clip(np.concatenate(part),-1,1)*32767).round().astype('<i2').tobytes();subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-q:a','1' if ch==1 else '0','-compression_level','1',f'{R}/bank/{f}'],input=raw,check=True);TT+=os.path.getsize(f'{R}/bank/{f}')
    return Z,TT
def todo(k):
    k,nom,gr,C,malas,of=hace(k)
    for z in glob.glob(f'{R}/bank/i-{k}-*'):os.remove(z)
    Z,t=empaqueta(k,C);lu=round(float(10*np.log10(np.median([np.mean(c['y'][:SR]**2) for c in C]))),1);d=np.array([c['n']-c['nn'] for c in C])*100
    print('%-4s %-28s %3d tomas, %d notas %d–%d, octava %+d | desafinación corregida: mediana %.0f, máx %.0f cent | silencio previo %.0f dB | ataque %.0f ms | %.1f MB%s'%(k,nom,len(C),len({c['nn'] for c in C}),C[0]['nn'],C[-1]['nn'],of,np.median(np.abs(d)),np.abs(d).max(),np.median([c['ru'] for c in C]),np.median([c['ini'] for c in C]),t/1e6,' | fuera '+str(malas[:8]) if malas else ''),flush=True);return [k,nom,gr,lu,Z]
def retoca(k):
    """Uno de los viejos con alguna nota torcida: se mide cada grabación y se apunta su afinación real. La que no se deja medir, fuera."""
    s=open(R+'/bank/banco.js').read();x=next(x for x in json.loads(s[s.index('Y.BANCO = ')+10:].rstrip().rstrip(';'))['I'] if x[0]==k);Z=[]
    for z in x[4]:
        y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(z[2]+.1),'-t','1.1','-i',f'{R}/bank/{z[1]}','-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32);n=round(z[0]);d,mv=afina(y,n)
        if mv>.3 or abs(d)>.7:print(k,n,'fuera',round(d,2),round(mv,2));continue
        if abs(n+d-z[0])>.05:print(k,n,'decía %.2f, es %.2f'%(z[0],n+d))
        Z.append([round(n+d,3)]+z[1:])
    return x[:4]+[Z]
VIEJOS=['cb2','s1a','mo3','ba3']
if __name__=='__main__':
    K=sys.argv[1:] or list(Q)+VIEJOS;F=R+'/tools/v2/nuevos.json';V_={x[0]:x for x in json.load(open(F))} if os.path.exists(F) else {}
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(todo,[k for k in K if k in Q]):V_[r[0]]=r
    for k in K:
        if k in VIEJOS:V_[k]=retoca(k)
    json.dump([V_[k] for k in list(Q)+VIEJOS if k in V_],open(F,'w'),ensure_ascii=False,separators=(',',':'))
