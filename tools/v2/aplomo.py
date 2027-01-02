"""aplomo.py id… : el revisor del techno. Mide la canción ya hecha y dice qué no cumple. Los topes salen de «Inferno», «Ce Soir» y ocho temas más de su familia, y de «Corriente».
   1. el bombo suena en la tónica (±15 centésimas) y el retumbe también   2. cada pista, en tono y dentro de la escala   3. las notas, detrás: ninguna franja de 260 Hz para arriba pasa del tope
   4. peso de 45 a 180 Hz, y arriba lo justo   5. fuerza de disco"""
import sys,glob,json,numpy as np,soundfile as sf
from scipy.signal import stft
from scipy.ndimage import median_filter
from limpio import D
N='Do Do# Re Re# Mi Fa Fa# Sol Sol# La La# Si'.split();TOPE=dict(zip((130,260,390,520,780,1040,2080,4160),(-11,-17.5,-20,-21,-22,-24,-30,-31)))
def pico(x,sr,lo,hi,L=1<<14,c=1):   # ventanas cortas: con largas, el vaivén de la compresión parte cada nota en dos y parece que desafina
    w=np.hanning(L);P=sum(abs(np.fft.rfft(x[a:a+L]*w,4*L)) for a in range(0,max(1,len(x)-L),L//2));q=np.fft.rfftfreq(4*L,1/sr);P[(q<lo)|(q>hi)]=0;o=[];M=P.max()
    for _ in range(c):
        j=int(P.argmax())
        if P[j]<M*.18:break
        o.append(69+12*np.log2(q[j]/440));P[(q>q[j]/1.045)&(q<q[j]*1.045)]=0
    return o
nom=lambda p:f'{N[round(p)%12]}{round(p)//12-1}{(p-round(p))*100:+.0f}'
def mira(i):
    J=json.load(open(f'{D}/{i}.json'));key=J['key'];mal=[];esc={(key+k)%12 for k in(0,1,2,3,5,7,8,10)};out=[]
    for f in sorted(glob.glob(f'{D}/limpia/{i}.*.flac')):
        k=f.split('.')[-2]
        if k=='d':continue
        x,sr=sf.read(f);x=x.mean(1);n=len(x)
        if k=='k':   # el cuerpo del bombo: de 80 ms en adelante, cuando ya ha llegado a su nota
            b=60/J['bpm']*sr;G=[q for q,v in J['K'] if v>.8 and q==int(q)];seg=[x[int(q*b+.07*sr):int(q*b+.20*sr)] for q in G[40:90]];m=max(map(len,seg));y=np.mean([np.pad(s,(0,m-len(s))) for s in seg],0)*np.hanning(m);P=abs(np.fft.rfft(y,1<<19));q=np.fft.rfftfreq(1<<19,1/sr);P[(q<35)|(q>110)]=0;p=[69+12*np.log2(q[P.argmax()]/440)]
        else:p=pico(x[int(n*.3):int(n*.85)],sr,*((35,80) if k=='r' else (35,140) if k=='b' else (100,900)),c=1 if k in'rb' else 2)
        out.append(k+' '+' '.join(map(nom,p)))
        if k in'kr' and (round(p[0])-key)%12:mal.append(f'{k} no está en la tónica ({nom(p[0])})')
        for z in p[:1]:   # la que más suena: las demás son armónicos
            if k!='b' and abs(z-round(z))>(.35 if k in'rb' else .15):mal.append(f'{k} desafina {nom(z)}')
            if round(z)%12 not in esc:mal.append(f'{k} fuera de escala {nom(z)}')
    x,sr=sf.read(f'{D}/master/{i}.flac');x=x.mean(1);n=len(x);r=10*np.log10((x[int(n*.2):int(n*.85)]**2).mean());y=np.concatenate([x[int(n*a):int(n*a)+8*sr] for a in(.35,.6,.75)]);q,_,Z=stft(y,sr,nperseg=8192,noverlap=6144);P=abs(Z)**2;P=P[q<18000];q=q[q<18000];A=np.sqrt(P);H=median_filter(A,(1,15));V=median_filter(A,(31,1));Q=P*H**2/(H**2+V**2+1e-15)*(H>1.8*V);T=P.sum();K=list(TOPE)
    b=lambda a,c,W=P:10*np.log10(W[(q>=a)&(q<c)].sum()/T+1e-9);nt=[b(a,c,Q) for a,c in zip(K,K[1:]+[8000])]
    for a,v in zip(K,nt):
        if v>TOPE[a]+.5:mal.append(f'notas de {a} Hz: {v:.0f}, tope {TOPE[a]}')
    g=[b(20,40),b(40,90),b(90,180),b(180,350),b(350,1400),b(1400,5600),b(5600,18000)]
    for v,lo,hi,t in((g[1],-4.5,-.9,'40-90'),(g[2],-9.5,-4,'90-180'),(g[5],-30,-16.5,'1,4-5,6 k'),(g[6],-30,-20,'de 5,6 k arriba'),(r,-9.7,-7,'fuerza')):
        if not lo<=v<=hi:mal.append(f'{t}: {v:.1f} (entre {lo} y {hi})')
    print(i,'|',' · '.join(out),'\n   notas',' '.join('%.0f'%v for v in nt),'| bandas',' '.join('%.1f'%v for v in g),'| fuerza %.1f'%r,'| limitador',J['lim'],'\n   ','BIEN' if not mal else 'MAL: '+'; '.join(mal),flush=True);return mal
if __name__=='__main__':
    for i in sys.argv[1:]:mira(i)
