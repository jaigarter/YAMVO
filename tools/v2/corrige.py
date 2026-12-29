"""corrige.py carpeta_de_másters id… : oye la canción TERMINADA (con sus golpes, sus bombeos y su limitador), la compara con los discos de referencia del estilo
   y apunta en D/<id>.cor.json lo que aún se separa. La siguiente pasada de pule.py lo suma. Con dos vueltas el color queda en su sitio."""
import sys,os,json,numpy as np,soundfile as sf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from pule import esp,ref,B,D
m=np.sqrt(B[:-1]*B[1:]);w=((m>90)&(m<3000)).astype(float)
for i in sys.argv[2:]:
    x,sr=sf.read(f'{sys.argv[1]}/{i}.flac');v=esp(x,sr);c=ref(i[:2])-v;c=c-np.average(c,weights=w);c=np.convolve(np.pad(c,1,'edge'),[.25,.5,.25],'valid')
    p=f'{D}/{i}.cor.json';a=np.array(json.load(open(p))['c']) if os.path.exists(p) else np.zeros(len(m))
    n=np.clip(a+.6*np.clip(c,-5,np.where(m>4500,3,4)),-6,np.where(m>4500,3.5,np.where(m<45,5,5)));json.dump(dict(c=[round(float(q),2) for q in n],queda=round(float(np.sqrt(np.average(c**2,weights=(m>40)&(m<14000)))),2)),open(p,'w'));print(i,'separación media de los discos %.1f dB'%np.sqrt(np.average(c**2,weights=(m>40)&(m<14000))),'|',' '.join(f'{int(a_)}:{q:+.0f}' for a_,q in zip(m[::3],c[::3])),flush=True)
