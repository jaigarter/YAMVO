"""atiempo.py id… : ¿va el sample con la batería? Por cada sección, cuánto se separan los ataques del sample y del bajo de su sitio en la rejilla (ms), y cuántos caen en su sitio."""
import sys,json,os,numpy as np,soundfile as sf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from disco_ import nov
from scipy.signal import find_peaks
D=os.environ['D']
def pista(i,k,bpm,sw):
    x,sr=sf.read(f'{D}/limpia/{i}.{k}.flac',always_2d=True);x=x.mean(1).astype('f4');o,dt=nov(x,sr,120,1024);b=15/bpm;p,_=find_peaks(o,height=np.percentile(o,99.5)*.35,distance=int(.07/dt));t=p*dt+.003;w=o[p]
    # rejilla con el baile de la canción: las impares van sw más tarde; también vale la recta, y el tresillo
    n=np.arange(int(len(x)/sr/b)+2);G=np.sort(np.r_[n*b,(n[1::2]+2*sw-1)*b]);j=np.searchsorted(G,t).clip(1,len(G)-1);e=np.where(abs(t-G[j-1])<abs(t-G[j]),t-G[j-1],t-G[j]);N=n[::4]*b*1.;f=np.array([(abs(t-g)<.045).any() for g in N]);q=np.array([e_ for t_,e_ in zip(t,e) if abs((t_/b/2+.5)%1-.5)*2*b<.045])*1000;return float(np.median(q)) if len(q) else 0,float(np.percentile(abs(q-np.median(q)),80)) if len(q) else 0,float(np.mean([abs((x/b/2+.5)%1-.5)*2*b<.045 for x in t])),len(t)
for i in sys.argv[1:]:
    J=json.load(open(f'{D}/{i}.json'));r=[]
    for k in('k','d','b','p','g','o','s'):
        if os.path.exists(f'{D}/limpia/{i}.{k}.flac'):m,s,f,n=pista(i,k,J['bpm'],J.get('sw',.56));r.append(f'{k} {m:+.0f}±{s:.0f} ms ({100*f:.0f}% en corcheas, {n})')
    print(i,'%.1f'%J['bpm'],' | '.join(r),flush=True)
