"""disco_.py: un disco grabado para samplear. Se endereza el pulso, se busca su afinación y se pasa a otro tono girándolo más deprisa o más despacio
   (como en la SP-1200: nada se estira). El tempo de la canción sale de ahí. También dice qué compases dan los mejores bucles, de dos, tres y cuatro."""
import sys,os,json,numpy as np,soundfile as sf,librosa
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pulso import tuerce
SR=44100;S='/tmp/claude-0/s/762393244951/scratchpad';DIS=os.environ.get('DIS',S+'/v47/dis');CA=S+'/v47/ana';os.makedirs(CA,exist_ok=True)
def nov(x,sr,H=240,N=1024):
    """Ataques por bandas: graves (el contrabajo), medios (teclas y vientos) y aire."""
    w=np.hanning(N).astype('f4');Z=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(np.pad(x,(N//2,N)),N)[::H]*w,axis=1));f=np.fft.rfftfreq(N,1/sr);o=0
    for a,b,p in((40,200,.8),(200,900,1.),(900,3500,1.),(3500,12000,.7)):
        L=np.log1p(20*Z[:,(f>=a)&(f<b)]);d=np.maximum(0,np.diff(L,axis=0,prepend=L[:1])).mean(1);d=np.maximum(0,d-np.convolve(d,np.ones(61)/61,'same'));o=o+p*d/(d.std()+1e-9)
    return o,H/sr
def tempo(o,dt,b0):
    t=np.arange(len(o))*dt;B=np.arange(b0*.96,b0*1.04,.02);v=np.array([sum(p*abs(np.exp(-2j*np.pi*t*b/60*m)@o) for m,p in((1,.8),(2,1.),(4,.5))) for b in B]);v*=np.exp(-.5*((B/b0-1)/.03)**2);b=B[v.argmax()];s=60/b
    F=np.arange(0,s,.003);g=lambda f:np.interp(np.arange(f,t[-1]-.05,s),t,o).mean();f=[g(x)+.45*g((x+s/2)%s) for x in F];return b,float(F[int(np.argmax(f))]),float(v.max()/np.median(v))
def recta(o,dt,b,f0):
    """Camino suave del pulso: cuánto se adelanta o se atrasa el músico en cada negra."""
    s=60/b;t=np.arange(len(o))*dt;N=int((t[-1]-f0-.1)/s);D=np.arange(-.075,.0751,.005);n=np.arange(N)
    O=np.array([np.interp(f0+n*s+d,t,o)+.4*np.interp(f0+(n+.5)*s+d,t,o) for d in D]).T;w=np.hanning(14)[1:-1];P=np.array([np.convolve(O[:,k],w,'same') for k in range(len(D))]).T;P/=P.max(1,keepdims=True)+.3*np.median(P.max(1))+1e-9
    pen=.05*np.abs(np.arange(len(D))[:,None]-np.arange(len(D))[None])**1.5;A=P[0]-np.abs(D)*2;B=[]
    for q in P[1:]:M=A[None]-pen;k=M.argmax(1);B.append(k);A=M[np.arange(len(D)),k]+q
    k=int(A.argmax());R=[k]
    for z in B[::-1]:k=int(z[k]);R.append(k)
    g=np.hanning(11)[1:-1];g/=g.sum();return n,np.convolve(np.pad(D[R[::-1]],4,'edge'),g,'valid')
def afina(x,sr):
    N=16384;w=np.hanning(N);F=np.fft.rfftfreq(N,1/sr);z=0
    for a in range(0,len(x)-N,N//2):
        Z=np.abs(np.fft.rfft(x[a:a+N]*w));j=np.flatnonzero((Z[1:-1]>Z[:-2])&(Z[1:-1]>=Z[2:])&(Z[1:-1]>Z.max()*.05))+1;j=j[(F[j]>110)&(F[j]<1800)]
        if not len(j) or Z.max()<1e-3:continue
        l=np.log(Z+1e-9);d=.5*(l[j-1]-l[j+1])/(l[j-1]-2*l[j]+l[j+1]-1e-12);z=z+(np.sqrt(Z[j])*np.exp(2j*np.pi*(69+12*np.log2((j+d)*sr/N/440)))).sum()
    return float(np.angle(z)/(2*np.pi)*100),float(abs(z))
Pm=np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17]);PM=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88])
def tono(C):return max((np.corrcoef(np.roll(p,k),C)[0,1],k,m) for m,p in((1,Pm),(0,PM)) for k in range(12))
def abre(i,st=0,bpm0=None,forz=None):
    """El disco i listo: {x: estéreo recto y afinado, bpm, uno: muestra del primer compás, s: muestras por negra, key, men}. st: semitonos de más al girarlo."""
    f=f'{CA}/{i}.json'
    x,sr=sf.read(f'{DIS}/{i}.flac',dtype='float32',always_2d=True)
    if not os.path.exists(f) or forz:
        m=x.mean(1);o,dt=nov(m,sr);b,f0,cl=tempo(o,dt,bpm0);n,d=recta(o,dt,b,f0);ce,_=afina(m,sr);json.dump(dict(bpm=b,f0=f0,cl=cl,d=[round(float(v),4) for v in d],ce=ce),open(f,'w'))
    A=json.load(open(f));n=np.arange(len(A['d']));k=2**((st-A['ce']/100)/12);bpm=A['bpm']*k;s=60/bpm*SR;L=int((len(n)-1)*s);u=np.arange(L)/s;pos=(A['f0']+u*60/A['bpm']+np.interp(u,n,A['d']))*sr
    if k*sr/SR>1.02:
        from scipy.signal import butter,sosfiltfilt;x=sosfiltfilt(butter(8,min(.98,.95*SR/k/sr),output='sos'),x,axis=0).astype('f4')
    y=tuerce(x,pos);C=librosa.feature.chroma_cqt(y=y.mean(1),sr=SR,hop_length=2048,fmin=65.4,n_octaves=5,tuning=0);T=tono(C.mean(1));return dict(x=y,bpm=bpm,s=s,key=T[1],men=T[2],kc=T[0],C=C,dr=float(np.std(A['d'])*1000),cl=A['cl'],ce=A['ce'])
def uno(R):
    """Qué negra es la primera del compás: donde el grave cambia de acorde y ataca más fuerte."""
    m=R['x'].mean(1);o,dt=nov(m,SR);s=R['s'];N=int(len(m)/s)-1;h=2048;C=R['C'];q=[C[:,int(n*s/h):int((n+1)*s/h)].mean(1) for n in range(N)];cam=np.array([0]+[1-np.corrcoef(q[n],q[n-1])[0,1] for n in range(1,N)]);at=np.array([o[max(0,int(n*s/SR/dt)-6):int(n*s/SR/dt)+7].max() for n in range(N)])
    from scipy.signal import butter,sosfiltfilt
    g=sosfiltfilt(butter(2,150,fs=SR,output='sos'),m);gr=np.array([np.sqrt(np.mean(g[int(n*s):int((n+.6)*s)]**2)) for n in range(N)]);z=lambda v:(v-v.mean())/(v.std()+1e-9);v=1.2*z(cam)+.5*z(at)+.6*z(gr);r=[v[k::4].mean() for k in range(4)];return int(np.argmax(r)),r
def bucles(R,u,L=(2,3,4)):
    """Nota de cada ventana de L compases: que cierre bien (el final lleva al principio), que tenga música dentro y que no pegue saltos de volumen."""
    m=R['x'].mean(1);ba=R['s']*4;C=R['C'];h=2048;N=int((len(m)/R['s']-u)/4);O=[]
    e=np.array([np.sqrt(np.mean(m[int(u*R['s']+c*ba):int(u*R['s']+(c+1)*ba)]**2)) for c in range(N)]);E=20*np.log10(e/e.max()+1e-6);Z=lambda a,b:np.abs(np.fft.rfft(m[a:b]*np.hanning(b-a)))[:3000]
    for l in L:
        for c in range(0,N-l):
            a,b=int(u*R['s']+c*ba),int(u*R['s']+(c+l)*ba);w=int(R['s']);cs=float(np.corrcoef(np.log1p(Z(a,a+w)),np.log1p(Z(b,b+w)))[0,1]) if b+w<len(m) else 0;ch=C[:,int(a/h):int(b/h)];mo=float(np.mean([1-np.corrcoef(ch[:,int(k*ba/h/2):int((k+1)*ba/h/2)].mean(1),ch.mean(1))[0,1] for k in range(2*l)]));O.append((round(cs*1.2+min(mo,.35)*2-.05*(E[c:c+l].max()-E[c:c+l].min())+.02*E[c:c+l].mean(),3),c,l,round(cs,2),round(mo,2),round(float(E[c:c+l].mean()),1)))
    return sorted(O,reverse=True)
if __name__=='__main__':
    J={j['id']:j for f in ('d1','d2','d3','d4','d5','d6') if os.path.exists(f'{S}/v47/{f}.json') for j in json.load(open(f'{S}/v47/{f}.json'))};NN='C Db D Eb E F Gb G Ab A Bb B'.split()
    for i in sys.argv[1:]:
        R=abre(i,0,J[i]['b']);u,r=uno(R);B=bucles(R,u);print(i,'pedido',J[i]['b'],J[i].get('k'),'| sale %.2f'%R['bpm'],NN[R['key']]+('m' if R['men'] else ''),'%.2f'%R['kc'],'claridad %.1f baila %.0f ms afin %+.0f'%(R['cl'],R['dr'],R['ce']),'uno',u,np.round(r,1).tolist(),'|',' '.join(f'c{c}+{l}:{n}' for n,c,l,*_ in B[:5]),flush=True)
