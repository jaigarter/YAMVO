# guia.py : mezcla base + voz guía (la vieja, que clava letra, compás y nota) para el modo versión
import json,soundfile as sf,numpy as np,librosa
B='base/';O='guias/'
def guia(can,k,db=2,st=0,solo=False):
    j=json.load(open(f'{B}{can}.json'));v=json.load(open(f'{O}{can}.json'));z=j['plan'][k];assert abs(z['at']-v['plan'][k]['at'])<.01,(z['at'],v['plan'][k]['at']);bpm=j['P']['bpm'];d=z['c']*240/bpm
    x,_=sf.read(f'{B}{can}.flac',start=int(z['at']*48000),stop=int((z['at']+d)*48000),dtype='float32');g,s=sf.read(f'{O}{can}-voz.flac',start=int((z['at']-v['ini'])*44100),stop=int((z['at']-v['ini']+d)*44100),dtype='float32');g=librosa.resample(g if g.ndim==1 else g.mean(1),orig_sr=44100,target_sr=48000)
    n=min(len(x),len(g));x=x[:n];g=g[:n];a=abs(g)>.02;g=g*(x.std()/(g[a].std()+1e-9))*10**(db/20);y=g[:,None].repeat(2,1) if solo else x+g[:,None];y=y/max(1,abs(y).max());f=f"src/g{can}-{k}{'s' if solo else ''}.flac";sf.write(f,y,48000);return f
if __name__=='__main__':
    for c,k in ((2,0),(2,1)):print(guia(c,k),guia(c,k,solo=True))
