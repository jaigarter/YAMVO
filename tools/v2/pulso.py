# pulso.py archivo bpm : tempo exacto, dónde cae el uno, y cuánto se mueve a lo largo de la canción (ms)
import sys,numpy as np,soundfile as sf,librosa
def on(x,sr,H=240,N=1024):
    w=np.hanning(N).astype('f4');S=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(np.pad(x,(N//2,N)),N)[::H]*w,axis=1));f=np.fft.rfftfreq(N,1/sr)
    def fl(a,b):
        L=np.log1p(30*S[:,(f>=a)&(f<b)]);d=np.maximum(0,np.diff(L,axis=0,prepend=L[:1])).mean(1);return np.maximum(0,d-np.convolve(d,np.ones(81)/81,'same'))
    return fl(30,160),fl(1500,9000),H/sr
def mide(x,sr,b0,cuatro):
    k,h,dt=on(x,sr);t=np.arange(len(k))*dt;o=k/(k.std()+1e-9)+.6*h/(h.std()+1e-9)
    B=np.arange(b0*.975,b0*1.025,.01);M=[(1,1.),(2,.8),(4,.6)]
    pun=np.array([sum(p*abs(np.exp(-2j*np.pi*t*b/60*m)@o) for m,p in M) for b in B]);b=B[pun.argmax()]
    # fase con la corchea y luego qué corchea es el pulso
    g=lambda s,q,e:np.interp(q,t,s)
    q=lambda f0,e:np.arange(f0,t[-1]-.05,60/b*e)
    F=np.arange(0,60/b,.002);fs=[g(k,q(f0,1),1).sum()+.5*g(h,q(f0,1),1).sum() for f0 in F];f0=F[int(np.argmax(fs))]
    # compás: dónde cae el bombo fuerte y la caja en 2 y 4
    T=q(f0,1);kk=np.array([k[max(0,int(u/dt)-6):int(u/dt)+7].max() for u in T]);hh=np.array([h[max(0,int(u/dt)-6):int(u/dt)+7].max() for u in T])
    pc=[kk[i::4].mean()+kk[(i+2)%4::4].mean()*.4+hh[(i+1)%4::4].mean()*.8+hh[(i+3)%4::4].mean()*.8 for i in range(4)]
    # deriva por tramos de 16 pulsos
    dr=[]
    for a in range(0,len(T)-16,8):
        s=np.arange(-.06,.0601,.002);v=[g(o,T[a:a+16]+d,1).sum() for d in s];dr.append(s[int(np.argmax(v))]*1000)
    return b,f0,int(np.argmax(pc)),np.array(dr)
if __name__=='__main__':
    for a in sys.argv[1:]:
        f,b=a.split('=');x,sr=sf.read(f,dtype='float32',always_2d=True);r=mide(x.mean(1),sr,float(b),1);print(f.split('/')[-1],'bpm %.2f'%r[0],'fase %.3f'%r[1],'uno',r[2],'deriva',np.round(r[3]).astype(int).tolist())
