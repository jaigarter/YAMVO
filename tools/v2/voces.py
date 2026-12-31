"""voces.py: voces de personas (ccMixter, CC BY) puestas a tono y a tiempo sin que se note.
   Afinar: cada nota se corrige girando la velocidad una pizca (nunca más de 45 centésimas), que no deja rastro de máquina; el tiempo que eso mueve se recupera después.
   Colocar: cada nota larga y cada principio de frase va a su sitio de la rejilla; entre medias se estira o encoge muy poco, buscando siempre un empalme donde la onda encaja.
   CORTES dice de qué archivo sale cada voz, en qué compás empieza y a qué cuadrícula canta."""
import sys,subprocess,json,numpy as np,librosa
from numba import njit
from limpio import *
CC=S+'/v46/cc/'
# archivo, tempo, desfase del archivo en semicorcheas (se suma), cuadrícula de las notas (en semicorcheas), fuerza con la que se colocan, corrección de tono, si es cantada
CORTES=dict(
 cerca=dict(f='62096.1.mp3',g=['62096.2.mp3'],bpm=139,des=-2.2,cua=2,fz=.85,tono=.85),
 cubre=dict(f='28374.0.mp3',bpm=120,des=.95,cua=2,fz=.9,tono=.85),
 cubre2=dict(f='28374.1.mp3',bpm=120,des=.45,cua=2,fz=.9,tono=.85),
 cuelga=dict(f='60053.0.mp3',bpm=125,des=-.2,cua=1,fz=.7,tono=.6),
 ciudad=dict(f='z46692.1/City Life Pell Dry 88BPM.wav',bpm=88,des=-.08,cua=1,fz=.5,tono=0),
 hotel=dict(f='z41323.2/VOX Lead.flac',bpm=140,des=0,cua=0,fz=0,tono=0))
def lee(f,sr=SR):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype('f8')
@njit(cache=True)
def wsola(x,mapa,L,H,B):
    """Cambia la duración sin tocar el tono: trozos de L muestras cada H, buscando ±B el punto donde la onda casa con lo que ya sonaba. mapa: para cada salto, qué muestra de x toca."""
    n=len(mapa)*H+L;o=np.zeros(n);w=np.zeros(n);v=.5-.5*np.cos(2*np.pi*(np.arange(L)+.5)/L);p=int(mapa[0])
    for k in range(len(mapa)):
        q=int(mapa[k])
        if k:
            t=p+H   # por donde seguiría la onda
            if abs(q-t)<3:q=t
            else:
                b=-1e18;m=q
                for d in range(-B,B+1,3):
                    a=q+d
                    if a<0 or a+L>=len(x) or t<0 or t+L>=len(x):continue
                    c=0.;e=1e-9
                    for i in range(0,L,5):c+=x[a+i]*x[t+i];e+=x[a+i]**2
                    c/=np.sqrt(e)
                    if c>b:b=c;m=a
                q=m
        if q<0 or q+L>=len(x):
            p=q;w[k*H:k*H+L]+=v;continue
        for i in range(L):o[k*H+i]+=x[q+i]*v[i];w[k*H+i]+=v[i]
        p=q
    return o/np.maximum(w,.2)
def notas(x):
    """[(ini, fin, midi, nivel)] en segundos."""
    sr=22050;y=librosa.resample(x,orig_sr=SR,target_sr=sr);h=128;f0,vo,_=librosa.pyin(y,fmin=75,fmax=800,sr=sr,frame_length=1024,hop_length=h,resolution=.12);m=librosa.hz_to_midi(np.where(vo,f0,np.nan));e=librosa.feature.rms(y=y,frame_length=512,hop_length=h)[0][:len(m)];m[e<e.max()*.03]=np.nan;N=[];i=0
    while i<len(m):
        if np.isnan(m[i]):i+=1;continue
        j=i+1;l=[m[i]]
        while j<len(m) and not np.isnan(m[j]) and abs(m[j]-np.median(l[-24:]))<.62:l.append(m[j]);j+=1
        if(j-i)*h/sr>.075:N.append((i*h/sr,j*h/sr,float(np.median(l)),float(e[i:j].mean())))
        i=j
    return N
mov=lambda v,w:np.maximum(uniform_filter1d(v,w),0)
def limpia(x):
    """Sin graves de sala, puerta suave entre frases, eses sujetas y nivel parejo como lo haría una mano en el volumen."""
    x=corta(x,95,15500);w=int(.01*SR);e=np.sqrt(mov(x**2,int(.05*SR)));t=np.percentile(e[e>e.max()*.02],60);g=np.clip((e/(t*.055))**1.6,0,1);g=maximum_filter1d(g,int(.09*SR));g=uniform_filter1d(g,int(.05*SR));x=x*g
    a=corta(x,5200,None,2);ea=np.sqrt(mov(a**2,w));et=np.sqrt(mov(x**2,w))+1e-9;r=np.clip((ea/et-.38)/.4,0,1)*np.clip(ea/(t*.5),0,1);x=x-a*uniform_filter1d(r,w)*.62
    e=np.sqrt(mov(x**2,int(.12*SR)))+1e-6;c=np.where(e>t*.12,(t/np.maximum(e,t*.25))**.55,1.);c=uniform_filter1d(np.clip(c,.4,2.2),int(.08*SR));x=x*c;return x/np.percentile(np.abs(x[np.abs(x)>1e-3]),99.5)*.7
def prepara(k,forza=0):
    """La voz entera, colocada: la muestra 0 es el principio del compás 0 de su archivo. Devuelve (señal, notas en semicorcheas, informe)."""
    c=CORTES[k];d=f'{S}/v46/voz';os.makedirs(d,exist_ok=True);fo=f'{d}/{k}.flac'
    if os.path.exists(fo) and not forza:return sf.read(fo)[0],json.load(open(f'{d}/{k}.json'))
    x=lee(CC+c['f']);x=sum([x]+[np.pad(lee(CC+g),(0,len(x)))[:len(x)]*.45 for g in c.get('g',[])]);x=limpia(x);b=60/c['bpm']/4
    if not c['cua']:sf.write(fo,x,SR,subtype='PCM_24');json.dump([],open(f'{d}/{k}.json','w'));return x,[]
    N=notas(x)
    # ---- tono
    if c['tono']:
        af=np.angle(sum((n[1]-n[0])*np.exp(2j*np.pi*n[2]) for n in N))/2/np.pi;co=np.zeros(len(x))
        for a,z,m,_ in N:
            q=np.clip(round(m-af)-m,-.45,.45)*c['tono'] if z-a>.13 else 0;co[int(a*SR):int(z*SR)]=q
        co=uniform_filter1d(co,int(.05*SR));v=2**(co/12);p=np.r_[0,np.cumsum(v)[:-1]]   # p: qué muestra del original suena en cada instante
        i=np.clip(p.astype(int),1,len(x)-3);f=p-i;A,B_,C_,D_=x[i-1],x[i],x[i+1],x[i+2];y=B_+.5*f*(C_-A+f*(2*A-5*B_+4*C_-D_+f*(3*(B_-C_)+D_-A)));pos=lambda t:np.interp(t*SR,p,np.arange(len(p)))/SR
    else:y=x;pos=lambda t:t;af=0
    # ---- tiempo: anclas (donde está en y → donde debe estar)
    fr=[];
    for a,z,m,e in N:
        if fr and a-fr[-1][-1][1]<.35:fr[-1].append((a,z,m,e))
        else:fr.append([(a,z,m,e)])
    A=[(0.,0.)];mo=[]
    for F in fr:
        fu=[n for j,n in enumerate(F) if n[1]-n[0]>.1];
        if not fu:continue
        g=lambda t:t/b+c['des'];cu=c['cua'];r=[(round(g(n[0])/cu)*cu-g(n[0])) for n in fu];cm=float(np.clip(np.median(r),-.6,.6))   # la frase entera se corre lo que se corre la mayoría
        for n in fu:
            s=g(n[0])+cm;o=round(s/cu)*cu;ds=o-s
            if n[1]-n[0]<1.6*b or abs(ds)>.75:continue
            T=(s+ds*c['fz'])*b;P_=pos(n[0])
            if T-A[-1][1]>.09 and P_-A[-1][0]>.09 and .72<(P_-A[-1][0])/(T-A[-1][1])<1.38 or P_-A[-1][0]>1.2:A.append((P_,T));mo.append(abs(o-g(n[0]))*b*1000)
        Pz=pos(F[-1][1]);Tz=A[-1][1]+Pz-A[-1][0]
        if Pz-A[-1][0]>.05:A.append((Pz,Tz))
    A.append((A[-1][0]+20,A[-1][1]+20));H=256;n=int((A[-2][1]+3)*SR/H);t=np.arange(n)*H/SR;src=np.interp(t,[q[1] for q in A],[q[0] for q in A])*SR;y=wsola(np.pad(y,(0,4*SR)),src,1536,H,320) 
    N2=notas(y);R=[[round(a/b,2),round((z-a)/b,2),round(m,2)] for a,z,m,e in N2];sf.write(fo,np.clip(y,-1,1),SR,subtype='PCM_24');json.dump(R,open(f'{d}/{k}.json','w'))
    L=[n for n in N2 if n[1]-n[0]>1.8*b];cu=c['cua'];de=np.array([(n[0]/b+cu/2)%cu-cu/2 for n in L])*b*1000;to=np.array([(n[2]+.5)%1-.5 for n in L])*100;print(f"{k}: tono de la grabación {af*100:+.0f} cent · anclas {len(A)} · movidas {np.median(mo):.0f} ms · notas largas {len(L)}: desvío del tiempo mediano {np.median(np.abs(de)):.0f} ms (90 %: {np.percentile(np.abs(de),90):.0f}) · del tono {np.median(np.abs(to)):.0f} cent (90 %: {np.percentile(np.abs(to),90):.0f})",flush=True);return y,R
if __name__=='__main__':
    for k in sys.argv[1:] or CORTES:prepara(k,1)
