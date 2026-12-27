# guiar.py : la voz guía del rap con la entonación dibujada: más arriba, el doble de subidas y bajadas, y los acentos marcados
import json,sys,numpy as np,soundfile as sf,librosa,pyworld as pw
from guia import B,O
def guiar(can,k,st=3,ex=1.7,sub=None,n=None):
    j=json.load(open(f'{B}{can}.json'));v=json.load(open(f'{O}{can}.json'));z=j['plan'][k];assert abs(z['at']-v['plan'][k]['at'])<.01;d=z['c']*240/j['P']['bpm'];a=z['at']-v['ini'];n=n or f"src/w{can}-{k}{'' if sub is None else '-%d'%sub[0]}.flac"
    if sub:a+=d*sub[0]/sub[1];d/=sub[1]
    g,s=sf.read(f'{O}{can}-voz.flac',start=int(max(0,a)*44100),stop=int((a+d)*44100),dtype='float64');g=g if g.ndim==1 else g.mean(1)
    f,t=pw.harvest(g,s,f0_floor=55,f0_ceil=280,frame_period=5);f=pw.stonemask(g,f,t,s);sp=pw.cheaptrick(g,f,t,s);ap=pw.d4c(g,f,t,s);on=f>0;L=np.zeros(len(f));L[on]=12*np.log2(f[on]/100);m=np.median(L[on])
    L=np.where(on,np.clip(L,m-7,m+9),0);i=np.arange(len(f));c=np.interp(i,i[on],L[on]);k0=np.hanning(9);c=np.convolve(np.pad(c,4,'edge'),k0/k0.sum(),'valid');lento=np.hanning(301);b=np.convolve(np.pad(c,150,'edge'),lento/lento.sum(),'valid')
    e=librosa.feature.rms(y=g,frame_length=2048,hop_length=int(s*.005))[0][:len(f)];e=np.pad(e,(0,len(f)-len(e)));p=e/(np.convolve(np.pad(e,150,'edge'),lento/lento.sum(),'valid')+1e-4);p=np.convolve(np.clip(p,0,2.5)-1,np.hanning(25)/np.hanning(25).sum(),'same')
    c=m+st+(b-m)*1.3+(c-b)*ex+np.clip(p,-1,1.2)*1.6;q=np.where(on,100*2**(c/12),0);y=pw.synthesize(q,sp,ap,s,5.0)[:len(g)];y=librosa.resample(y/abs(y).max()*.8,orig_sr=s,target_sr=48000).astype('f4');sf.write(n,y,48000);return n
if __name__=='__main__':
    for c,k in ((1,1),(1,2),(1,3),(5,0),(5,1),(5,2),(5,3),(4,0),(4,2)):print(guiar(c,k,0,1.9,n=f'src/x{c}-{k}.flac'),flush=True)
