import sys,os,numpy as np,soundfile as sf
from tts import mk; from lines import L
v=sys.argv[1]; sp=float(sys.argv[2]); t=mk(v); sid=int(v[1:] or 0); os.makedirs("w_"+v,exist_ok=True); T=0
for k,x in L:
    a=t.generate(x,sid=sid,speed=sp); y=np.asarray(a.samples,dtype=np.float32)
    e=np.where(np.abs(y)>0.006)[0]; y=y[max(0,e[0]-1600):e[-1]+1500]
    sf.write(f"w_{v}/{k}.wav",y,a.sample_rate); T+=len(y)/a.sample_rate
print(v,"total",round(T,1),"s")
