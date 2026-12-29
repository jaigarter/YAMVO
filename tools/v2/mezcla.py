"""mezcla.py másters tomas id… : cuenta en D/<id>.mz.json cómo entró la canción y cómo sale, contra los discos de referencia (lo enseña la Fábrica)
   an: dB de los lados sobre el centro en medios-graves · gr, me, ag: lo que se separa de los discos en graves, medios y agudos · pg: pegada del bombo"""
import sys,os,json,numpy as np,soundfile as sf
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from pule import esp,ref,B,D
from scipy.signal import butter,sosfiltfilt,resample_poly
m=np.sqrt(B[:-1]*B[1:]);w=((m>90)&(m<3000)).astype(float)
def mide(f,e):
    x,sr=sf.read(f,dtype='float32')
    if sr!=44100:x=resample_poly(x,441,sr//100,axis=0);sr=44100
    c=esp(x,sr)-ref(e);c=c-np.average(c,weights=w);z=lambda a,b:round(float(c[(m>=a)&(m<b)].mean()),1);s=butter(3,[250,1000],'band',fs=sr,output='sos');M=sosfiltfilt(s,x.mean(1));S=sosfiltfilt(s,(x[:,0]-x[:,1])/2)
    return dict(an=round(float(10*np.log10((S**2).mean()/(M**2).mean()+1e-6)),1),gr=z(50,110),me=z(200,700),ag=z(6000,13000),ld=round(float(np.sqrt(np.average(c**2,weights=(m>40)&(m<14000)))),1))
def uno(i):
    r=[mide(f'{sys.argv[2]}/{i}.flac',i[:2]),mide(f'{sys.argv[1]}/{i}.flac',i[:2])];json.dump(dict(a=r[0],b=r[1]),open(f'{D}/{i}.mz.json','w'));return i,r
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex:
        for i,r in ex.map(uno,sys.argv[3:]):print(i,*(f"{k} {r[0][k]:+.1f}→{r[1][k]:+.1f}" for k in r[0]),flush=True)
