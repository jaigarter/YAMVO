"""pule.py id… : le da a cada canción el color de los discos de referencia de su estilo (media de su espectro, por tercios de octava),
   sube la música si se quedó detrás de la batería, deja el bajo en el centro y calcula los volúmenes. Deja D/pule/<id>.<pista>.flac y D/<id>.mx.json"""
import sys,os,json,glob,numpy as np,soundfile as sf
SR=44100;S='/tmp/claude-0/s/762393244951/scratchpad';D=os.environ.get('D',S+'/v40/obra');os.makedirs(D+'/pule',exist_ok=True);RF=S+'/v40/ref'
REF=dict(hh=['Pete_Rock','The_Roots','Toto'],ho=['Bring_It','Ritmo','Julie'],de=['Bring_It','Ritmo','Kiss'],ga=['Ritmo','Julie','Kiss'],ni=['Inferno','Ce_Soir-35'],du=['Inferno','Ce_Soir-35'])
B=np.geomspace(28,16500,29)
def esp(x,sr=SR):
    x=x.mean(1) if x.ndim>1 else x;N=8192;w=np.hanning(N);P=0;n=0
    for i in range(0,len(x)-N,N):P=P+np.abs(np.fft.rfft(x[i:i+N]*w))**2;n+=1
    f=np.fft.rfftfreq(N,1/sr);return np.array([10*np.log10(P[(f>=a)&(f<max(b,a+6))].mean()*(b-a)/n+1e-9) for a,b in zip(B[:-1],B[1:])])
def ref(e,c={}):
    if e not in c:
        L=[]
        for n in REF[e]:
            for g in glob.glob(f'{RF}/{n}*'):x,sr=sf.read(g);v=esp(x,sr);L.append(v-10*np.log10((10**(v/10)).sum()))
        c[e]=np.mean(L,0)
    return c[e]
def fir(db,lim=(-4.5,6)):
    db=np.convolve(np.pad(db,1,'edge'),[.25,.5,.25],'valid');db=np.clip(db,*lim);m=np.sqrt(B[:-1]*B[1:]);N=8192;f=np.fft.rfftfreq(N,1/SR);g=np.interp(np.log(np.maximum(f,15)),np.log(m),db);g[f<24]=-30;g[f>17500]=min(0,db[-1]);h=np.fft.irfft(10**(g/20));return np.roll(h,N//2)*np.hanning(N)
from scipy.signal import oaconvolve,butter,sosfiltfilt
lu=lambda x:(lambda q:10*np.log10(q[q>q.max()*.02].mean()+1e-12))(np.array([np.mean(x[i:i+SR//2]**2) for i in range(0,len(x)-SR//2,SR//2)]))
def hace(i):
    e=i[:2];T={os.path.basename(g).split('.')[1]:sf.read(g,dtype='float32')[0] for g in glob.glob(f'{D}/pistas/{i}.*.flac')};mz=sum(T.values());v=esp(mz);v=v-10*np.log10((10**(v/10)).sum());c=ref(e)-v;m=np.sqrt(B[:-1]*B[1:]);c=(c-np.average(c,weights=((m>90)&(m<3000)).astype(float)))*.65;c=np.clip(c,-4,np.where(m>4500,3.5,np.where(m<45,4,5)));h=fir(c)  # arriba, con cuidado: subir mucho el aire saca soplido
    O={k:oaconvolve(x,h[:,None],mode='same',axes=0) for k,x in T.items()}
    if 'b' in O:  # por debajo de 150 Hz, el bajo al centro
        s=butter(3,150,'low',fs=SR,output='sos');lo=sosfiltfilt(s,O['b'],axis=0);O['b']=O['b']-lo+lo.mean(1,keepdims=True)
    mu=[k for k in O if k not in 'dbv'];lm=10*np.log10(sum(10**(lu(O[k])/10) for k in mu)) if mu else -99;ld=lu(O['d']);sube=float(np.clip((ld-(5.5 if e in('hh','de') else 7))-lm,0,3)) if mu else 0
    tot=lu(sum(O.values()));g=10**((-17-tot)/20)
    for k,x in O.items():
        y=x*g*(10**(sube/20) if k in mu else 1);p=np.abs(y).max();y=y if p<.98 else y*(.98/p);sf.write(f'{D}/pule/{i}.{k}.flac',y.astype('f4'),SR,subtype='PCM_24')
    json.dump(dict(sube=round(sube,1),eq=[round(float(q),1) for q in c]),open(f'{D}/{i}.eq.json','w'));print(i,'música +%.1f'%sube,'| eq',' '.join(f'{int(a)}:{q:+.0f}' for a,q in zip(m[::3],c[::3])),flush=True)
if __name__=='__main__':
    for i in sys.argv[1:]:hace(i)
