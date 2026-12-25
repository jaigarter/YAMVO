import sys,numpy as np,soundfile as sf,json
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
from lines import L
SR=48000; VZ=sys.argv[1]; rng=np.random.default_rng(7)
gap=dict(a=.25,b=.3,c=.75,d=.45,e=.6,f=.5,g=.35,h=.55,i=.6,j=.75,l=1.9)
t=.35; TL={}; V=[]
for k,_ in L:
    y,sr=sf.read(f"w_{VZ}/{k}.wav"); y=resample_poly(y,2,1) if sr==24000 else resample_poly(y,SR,sr)
    TL[k]=[round(t,3),round(t+len(y)/SR,3)]; V.append((t,y)); t+=len(y)/SR+gap[k]
D=round(t,2); N=int(D*SR); voz=np.zeros(N); mus=np.zeros((N,2)); fx=np.zeros((N,2))
for s,y in V: i=int(s*SR); y=y[:N-i]; voz[i:i+len(y)]+=y
voz=sosfilt(butter(2,80,"hp",fs=SR,output="sos"),voz); voz/=np.abs(voz).max()
def put(b,s,y,g=1,pan=0):
    i=int(s*SR)
    if i>=N or i<0:return
    y=y[:N-i]; b[i:i+len(y),0]+=y*g*(1-pan)**.5; b[i:i+len(y),1]+=y*g*(1+pan)**.5
def pluck(f,d=3.):
    n=int(SR/f); m=int(d*SR); e=rng.uniform(-1,1,n); e=np.convolve(np.r_[e,e],np.ones(9)/9,"same")[:n]
    from scipy.signal import lfilter
    x=np.zeros(m); x[:n]=e; a=np.zeros(n+2); a[0]=1; a[n]=-.996*.5; a[n+1]=-.996*.5
    y=lfilter([1],a,x); return y/np.abs(y).max()*np.minimum(1,np.arange(m)[::-1]/(.3*SR))
hz=lambda m:440*2**((m-69)/12)
ch=[[45,52,57,60,64],[41,48,53,57,60],[38,50,53,57,62],[40,47,52,56,59]]
beat=60/84; k=0; s=0
while s<D-1.2:
    c=ch[(k//8)%4]; q=[0,2,3,4,3,2,4,3][k%8]; lv=.5 if s<TL["d"][0]-.7 else .8
    if not(TL["d"][0]-.75<s<TL["d"][0]-.05): put(mus,s,pluck(hz(c[q]+(0 if q==0 else 12*(k%16==11)))),lv*(1 if q==0 else .62),(-.3,.3)[k%2])
    k+=1; s+=beat/2
x=np.arange(N)/SR; dr=np.zeros(N)
for f,g in((55,.5),(82.41,.25),(110,.12)): dr+=g*np.sin(2*np.pi*f*x+.6*np.sin(2*np.pi*.11*x))
mus+= (dr*.16*np.clip(x/2,0,1)*np.clip((D-x)/1.5,0,1))[:,None]
def boom(d=1.4): 
    m=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*(42*m+9*(1-np.exp(-m*18))))*np.exp(-m*3.6)+rng.normal(0,.25,len(m))*np.exp(-m*45)
def tick(): m=np.arange(int(.05*SR))/SR; return np.sin(2*np.pi*2100*m)*np.exp(-m*150)
def whoosh(d=.6):
    m=int(d*SR); y=sosfilt(butter(2,[400,2600],"bp",fs=SR,output="sos"),rng.normal(0,1,m)); return y*np.linspace(0,1,m)**2.5
def scratch(): m=int(.28*SR); y=sosfilt(butter(2,[1500,6000],"bp",fs=SR,output="sos"),rng.normal(0,1,m)); return y*np.sin(np.linspace(0,np.pi,m))
def pop(f): m=np.arange(int(.07*SR))/SR; return np.sin(2*np.pi*f*m*(1+m*4))*np.exp(-m*55)
for i in range(28): put(fx,.05+i*.045,pop(420+18*(i%9)),.13,(i%5-2)/4)
d0=TL["d"][0]; put(fx,d0-.6,whoosh(),.35); put(fx,d0+.42,boom(),.95)
put(fx,TL["f"][0]-.35,whoosh(.35),.2)
f0,f1=TL["f"]; put(fx,f0+(f1-f0)*.66,boom(2),.55)
g0,g1=TL["g"]; gd=g1-g0; X=[g0+gd*.76,g0+gd*.91]
for z in X: put(fx,z,scratch(),.3); put(fx,z,boom(.5),.35)
h0,h1=TL["h"]; TK=[h0+.3+(h1-.1-h0-.3)*j/20 for j in range(20)]
for j,z in enumerate(TK): put(fx,z,tick(),.2,(-.4,.4)[j%2])
put(fx,TL["j"][0]-.3,whoosh(.3),.18); ja,jb=TL["j"]; put(fx,ja+(jb-ja)*.76,boom(),.5)
ir=rng.normal(0,1,(int(1.8*SR),2))*np.exp(-np.arange(int(1.8*SR))/SR*3.4)[:,None]; ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(mus[:,c],ir[:,c])[:N] for c in(0,1)],1); mus=mus*.8+wet*.35
env=np.convolve(np.abs(voz),np.ones(9600)/9600,"same"); env=np.clip(env/.08,0,1); duck=(1-.55*env)[:,None]
o=voz[:,None]*.78+mus/np.abs(mus).max()*.42*duck+fx*.6*(1-.25*env)[:,None]
o*=np.clip((D-x)/.5,0,1)[:,None]; o=np.tanh(o*1.05); sf.write(f"mix_{VZ}.wav",o/np.abs(o).max()*.93,SR)
json.dump(dict(D=D,TL=TL,X=X,TK=TK),open(f"w_{VZ}/tl.json","w")); print(D,TL)
