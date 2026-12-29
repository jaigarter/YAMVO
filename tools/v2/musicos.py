"""musicos.py: instrumentos grabados nota a nota, tocados con fuerza, pedal y soltando la tecla. Cada nota se apaga del todo antes de que se oiga el soplo de la grabación."""
import glob,re
from limpio import *
from limpio import _banco,_arch
LIB=S+'/v19/lib/dat';NN={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def _midi(t):
    m=re.match(r'([a-gA-G])(#|b)?(-?\d)',t);return NN[m[1].lower()]+{'#':1,'b':-1}.get(m[2],0)+12*(int(m[3])+1)
def _tono(x):
    """Nota de una grabación, por autocorrelación de su espectro."""
    y=x[int(.08*SR):int(.9*SR)].mean(1);N=1<<17;P=np.abs(np.fft.rfft(y*np.hanning(len(y)),N));f=np.fft.rfftfreq(N,1/SR);b=[-1e9]
    L=np.log(P+P.max()*1e-4)
    for m in np.arange(21,109,.1):
        f0=440*2**((m-69)/12);h=[k for k in range(1,9) if f0*k<9000];v=np.mean([L[int(f0*k*N/SR+.5)]-.5*(L[int(f0*(k-.5)*N/SR+.5)]+L[int(f0*(k+.5)*N/SR+.5)]) for k in h])+.02*len(h);b=max(b,[v,m])
    return b[1]
def _fino(x,m):
    """Centésimas de más o de menos sobre la nota que toca, mirando sus tres primeros armónicos."""
    y=x[int(.1*SR):int(1.2*SR)].mean(1);N=1<<18;P=np.abs(np.fft.rfft(y*np.hanning(len(y)),N));f0=440*2**((m-69)/12);v=[]
    for h in(1,2,3):
        a,b=int(f0*h*2**(-.6/12)*N/SR),int(f0*h*2**(.6/12)*N/SR)+2
        if f0*h<8000:j=a+int(np.argmax(P[a:b]));v.append((12*np.log2(j*SR/N/f0/h),P[j]))
    v.sort(key=lambda q:-q[1]);return round(float(v[0][0]),3) if abs(v[0][0])<.55 else 0.
def _lista(que):
    """[(nota, fuerza 0..1, archivo)]"""
    if que=='cola':return[(_midi(os.path.basename(g)),{'5':.42,'10':.85}[re.search(r'v(\d+)\.',g)[1]],g) for g in glob.glob(LIB+'/SalamanderGrandPiano/Samples/*.flac')]
    if que=='pared':return[(_midi(re.search(r'Sus_([A-G]\d)',g)[1])+12,{'1':.3,'2':.6,'3':.95}[re.search(r'vl(\d)',g)[1]],g) for g in sorted(glob.glob(LIB+'/VCSL/Chordophones/Zithers/Upright Piano, Yamaha/Sustains/*rr1.wav'))]
    if que=='salon':return[(None,{'1':.3,'2':.6,'3':.95}[re.search(r'dyn(\d)',g)[1]],g) for g in sorted(glob.glob(LIB+'/VSCO-2-CE/Keys/Upright Piano/*.wav'))]
    if que=='contrabajo':return[(_midi(os.path.basename(g)),{'3':.5,'4':.95}[re.search(r'vl(\d)',g)[1]],g) for g in glob.glob(LIB+'/karoryfer.meatbass/Samples/pizz/*rr1.wav')]
    return[(z[0],z[4] if len(z)>4 else .7,z) for z in next(x for x in _banco()['I'] if x[0]==que)[4]]
class Musico:
    """que: cola, pared, salon, contrabajo, o cualquier instrumento del banco (r77 Rhodes, wur Wurlitzer, ba3 bajo con dedos, or2 órgano…)."""
    def __init__(s,que):
        s.q=que;s.L=_lista(que);s.M={}
        if que=='salon':s._afina()
        s.fz=sorted({f for _,f,_ in s.L})
    def _afina(s):
        """El de salón viene numerado: la nota es 21 + 2 por número, y lo que se aparte de ahí se corrige."""
        c=f'{D}/salon.json';os.makedirs(D,exist_ok=True);k=lambda g:int(re.search(r'_(\d+)\.wav',g)[1])
        if not os.path.exists(c):json.dump({str(k(g)):_fino(s._lee(g),21+2*k(g)) for _,_,g in s.L if 'dyn2' in g},open(c,'w'))
        o=json.load(open(c));s.L=[(21+2*k(g)+o[str(k(g))],f,g) for _,f,g in s.L]
    def _lee(s,g):
        if isinstance(g,list):
            x,k=_arch(g[1]);y=x[int(k+(g[2]-.05)*SR):int(k+(g[2]-.05+g[3])*SR)].copy()
        else:
            y,sr=sf.read(g,dtype='float64',always_2d=True)
            if sr!=SR:y=resample_poly(y,147,160,axis=0) if sr==48000 else resample_poly(y,SR//100,sr//100,axis=0)
            y=np.repeat(y,2,1) if y.shape[1]==1 else y
        return y
    def _m(s,j):
        if j not in s.M:
            y=s._lee(s.L[j][2]);e=np.abs(y).max(1);p=e.max();i=int(np.argmax(e>.04*p));y=y[max(0,i-60):];y[:40]*=np.linspace(0,1,40)[:,None]
            r=np.sqrt(np.mean(y[int(.02*SR):int(.3*SR)]**2))+1e-9;s.M[j]=y/r*.12   # todas las grabaciones a la misma altura: la fuerza la pone quien toca
        return s.M[j]
    def nota(s,m,v,dur,sol=.11):
        """Una nota: dur en segundos con la tecla (o el pedal) pisada, sol lo que tarda el apagador."""
        c=min(s.fz,key=lambda f:abs(f-v));j=min((j for j in range(len(s.L)) if s.L[j][1]==c),key=lambda j:abs(s.L[j][0]-m));y=s._m(j);k=2**((m-s.L[j][0])/12);n=min(int((dur+sol*4)*SR),int((len(y)-2)/k));t=np.arange(n)*k;i=t.astype(int);f=(t-i)[:,None]
        # interpolación de cuarto orden: subir o bajar un tono no añade suciedad
        a,b,d,e=[y[np.clip(i+q,0,len(y)-1)] for q in(-1,0,1,2)];o=b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)))
        g=np.ones(n);h=int(dur*SR)
        if h<n:g[h:]=np.exp(-np.arange(n-h)/SR/sol)
        r=np.sqrt(uniform_filter1d((o**2).mean(1),2205));bajo=np.flatnonzero(r[2000:]<.12*dB(-52));
        if len(bajo):q=2000+bajo[0];w=min(n-q,int(.4*SR));g[q:q+w]*=np.linspace(1,0,w);g[q+w:]=0
        z=int(min(n//3,.03*SR));g[-z:]*=np.linspace(1,0,z);o=o*g[:,None]*(.12+.88*v**1.5)/1.
        co=1100+15000*v**1.35   # flojo es más oscuro, no solo más bajo
        return sosfilt(bw(min(co,17000),'lowpass',1),o,axis=0) if co<14000 else o
    def toca(s,N,n,sol=.11,ancho=1.):
        """N: [(segundo, dura, nota, fuerza)]"""
        o=np.zeros((n,2))
        for t,d,m,v in N:pon(o,s.nota(m,float(np.clip(v,.05,1)),d,sol),t*SR)
        if ancho!=1:c=o.mean(1,keepdims=True);o=c+(o-c)*ancho
        return o
@lru_cache(None)
def bate(que,mic=(('mid',.55),('oh',.7),('snaremic',.35))):
    """Un golpe de la batería grabada con varios micros (virtuosity_drums, CC0): se suman como en una mesa."""
    d=que.split('_')[0];o=None
    for m,g in(mic if d!='kick' else(('kickmic',1.),('mid',.4),('oh',.3))):
        f=f'{LIB}/virtuosity_drums/Samples/{m}/{d}/{m}_{que}.flac'
        if not os.path.exists(f):continue
        x,sr=sf.read(f,dtype='float64',always_2d=True);x=resample_poly(x,147,160,axis=0) if sr==48000 else x;x=np.repeat(x,2,1) if x.shape[1]==1 else x;x=x*g;n=max(len(x),0 if o is None else len(o));o=np.pad(x,((0,n-len(x)),(0,0)))+(0 if o is None else np.pad(o,((0,n-len(o)),(0,0))))
    e=np.abs(o).max(1);i=int(np.argmax(e>.05*e.max()));o=o[max(0,i-40):];return o/np.abs(o).max()
