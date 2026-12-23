import numpy as np,subprocess,sys,glob,os
from multiprocessing import Pool
B=[(25,45),(45,70),(70,110),(110,180),(180,300),(300,500),(500,900),(900,1600),(1600,2800),(2800,5000),(5000,8500),(8500,14000),(14000,19000)]
def rd(f,ss=None,t=None):
    c=['ffmpeg','-v','error']+(['-ss',str(ss)] if ss else [])+(['-t',str(t)] if t else [])+['-i',f,'-ac','2','-ar','44100','-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).reshape(-1,2)
def med(a):
    f,ss,t=a; x=rd(f,ss,t)
    if len(x)<44100*5: return None
    m=(x[:,0]+x[:,1])/2; s=(x[:,0]-x[:,1])/2; N=8192; w=np.hanning(N); n=(len(x)-N)//N
    M=np.zeros(N//2+1);S=np.zeros(N//2+1)
    for i in range(n): M+=abs(np.fft.rfft(m[i*N:i*N+N]*w))**2; S+=abs(np.fft.rfft(s[i*N:i*N+N]*w))**2
    fr=np.fft.rfftfreq(N,1/44100); tot=[];wd=[]
    for lo,hi in B:
        k=(fr>=lo)&(fr<hi); p=(M[k]+S[k]).sum(); tot.append(10*np.log10(p+1e-12)); wd.append(10*np.log10((S[k].sum()+1e-12)/(M[k].sum()+1e-12)))
    tot=np.array(tot)-10*np.log10(sum(10**(v/10) for v in tot))
    rms=20*np.log10(np.sqrt((x**2).mean())); pk=20*np.log10(abs(x).max())
    b=x[:len(x)//4410*4410].reshape(-1,4410,2); e=np.sqrt((b**2).mean((1,2)))+1e-6; cr=np.median(20*np.log10(abs(b).max((1,2))/e))
    return tot,np.array(wd),rms,pk-rms,cr
def tab(name,L):
    L=[l for l in L if l]; T=np.median([l[0] for l in L],0);W=np.median([l[1] for l in L],0)
    print(f'{name:14s} n={len(L):2d} | '+' '.join(f'{v:6.1f}' for v in T)+f' | rms {np.median([l[2] for l in L]):.1f} cresta {np.median([l[3] for l in L]):.1f} golpe {np.median([l[4] for l in L]):.1f}'); print(f'{"  ancho":20s} | '+' '.join(f'{v:6.1f}' for v in W)); return T,W
if __name__=='__main__':
    R=sorted(glob.glob('/tmp/claude-0/s/762393244951/scratchpad/v7/ref/Electrobyte/audio/*/*.mp3'))[::2][:44]
    with Pool(4) as p:
        print(' '*20,'| '+' '.join(f'{b[0]:6d}' for b in B)); tr=tab('REFERENCIA',p.map(med,[(f,55,45) for f in R]))
        for f in sys.argv[1:]: t=tab(os.path.basename(f)[:14],[med((f,60,60))]); print('  diferencia         | '+' '.join(f'{a-b:6.1f}' for a,b in zip(t[0],tr[0])))
