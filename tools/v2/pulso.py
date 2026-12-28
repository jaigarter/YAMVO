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
def sigue(o,dt,f0,s,kb):
    """Por dónde va de verdad el pulso. El músico se adelanta y se atrasa poco a poco (camino suave), y a veces mete una pausa que no mide lo justo (salto).
    Solo con las negras, para que el swing no engañe. Devuelve los tramos: [negra inicial, negra final, desplazamiento, negras de la curva, curva en segundos]."""
    N=int((len(o)*dt-.1-f0)/s);t=np.arange(len(o))*dt;nd=int(round(s/.003));D=np.arange(nd)/nd*s;D=np.where(D>=s/2,D-s,D)
    O=np.array([np.interp(f0+np.arange(N)*s+d,t,o) for d in D]).T;w=np.hanning(18)[1:-1];C=np.arange(0,N,4)
    P=np.array([sum(w[k]*O[c+k-8] for k in range(16) if 0<=c+k-8<N) for c in C]);P/=np.maximum(P.max(1,keepdims=True),.35*np.median(P.max(1)))+1e-9
    c0=np.abs(np.arange(nd)[:,None]-np.arange(nd)[None]);c0=np.minimum(c0,nd-c0);pen=np.where(c0<=6,.03*c0,2.6);A=P[0]-np.abs(D)/s*2;B=[]
    for q in P[1:]:M=A[None]-pen;b=M.argmax(1);B.append(b);A=M[np.arange(nd),b]+q
    k=int(A.argmax());R=[k]
    for b in B[::-1]:k=int(b[k]);R.append(k)
    R=np.array(R[::-1]);dif=lambda x,y:(x-y+nd/2)%nd-nd/2;sal=[q for q in range(1,len(R)) if abs(dif(R[q],R[q-1]))>6]
    cor=[0]+sal+[len(R)];G=[[a,b] for a,b in zip(cor[:-1],cor[1:])]
    q=1
    while q<len(G):   # si va y vuelve al mismo sitio, o el tramo es un suspiro, no hubo salto: era un adorno
        if len(G)>q+1 and abs(dif(np.median(R[G[q-1][0]:G[q-1][1]][-4:]),np.median(R[G[q+1][0]:G[q+1][1]][:4])))<8:R[G[q][0]:G[q][1]]=int(np.median(R[G[q-1][0]:G[q-1][1]][-4:]));G[q-1][1]=G[q+1][1];del G[q:q+2]
        elif G[q][1]-G[q][0]<4 and q==len(G)-1:R[G[q][0]:]=R[G[q][0]-1];G[q-1][1]=G[q][1];del G[q]
        else:q+=1
    q=1               # media negra de salto casi siempre es confundir el charles con el bombo: manda el bombo
    KB=np.array([np.interp(f0+np.arange(N)*s+d,t,kb) for d in D]).T
    while q<len(G):
        (a,b),(b,c)=G[q-1],G[q];x=dif(np.median(R[b:b+4]),np.median(R[max(a,b-4):b]))
        if abs(abs(x)-nd/2)<nd*.12:
            pk=lambda a,b,m:np.mean([KB[C[z]:C[z]+4,(R[z]+m)%nd].sum() for z in range(a,b)]);h=nd//2;v1=pk(a,b,h)/(pk(a,b,0)+1e-9);v2=pk(b,c,h)/(pk(b,c,0)+1e-9)
            if max(v1,v2)>1.15:
                if v1>=v2:R[a:b]=(R[a:b]+h)%nd
                else:R[b:c]=(R[b:c]+h)%nd
                u=int(dif(np.median(R[b:b+4]),np.median(R[max(a,b-4):b])))
                if abs(u)<10:G[q-1][1]=c;del G[q];continue
        q+=1
    if len(G)>1 and G[0][1]<4:R[:G[0][1]]=R[G[0][1]];G[1][0]=0;del G[0]
    g=np.exp(-.5*(np.arange(-6,7)/2.2)**2);g/=g.sum();T=[]
    for a,b in G:
        v=np.concatenate([[0],np.cumsum([dif(R[x+1],R[x]) for x in range(a,b-1)])])*s/nd+D[R[a]];T.append([int(C[a]),int(C[b]) if b<len(C) else N,0,C[a:b],np.convolve(np.pad(v,6,'edge'),g,'valid')])
    for x,y in zip(T[:-1],T[1:]):   # el punto justo del salto
        c=x[1];L=range(max(x[0]+4,c-14),min(y[1]-4,c+10));e=lambda n,q:np.interp(f0+n*s+np.interp(n,q[3],q[4]),t,o);v=[sum(e(n,x) for n in range(L[0],b))+sum(e(n,y) for n in range(b,L[-1]+1)) for b in L];x[1]=y[0]=int(L[int(np.argmax(v))])
    return T
_K=None
def tuerce(X,pos):
    """Lee X (muestras x canales) en posiciones que no son enteras, con un seno cardinal de 32 puntos: no pierde agudos."""
    global _K
    F=4096;T=16
    if _K is None:q=np.arange(-T+1,T+1)[None]-np.arange(F+1)[:,None]/F;_K=(np.sinc(q)*(.5+.5*np.cos(np.pi*np.clip(q/T,-1,1)))).astype('f4');_K/=_K.sum(1,keepdims=True)
    P=np.pad(X,((T,T+1),(0,0)));Y=np.zeros((len(pos),X.shape[1]),'f4')
    for a in range(0,len(pos),60000):
        p=np.clip(pos[a:a+60000],0,len(X)-1);i=p.astype(np.int64);k=_K[np.round((p-i)*F).astype(int)];Y[a:a+60000]=np.einsum('nt,ntc->nc',k,P[i[:,None]+np.arange(1,2*T+1)[None]],optimize=True)
    return Y
if __name__=='__main__':
    for a in sys.argv[1:]:
        f,b=a.split('=');x,sr=sf.read(f,dtype='float32',always_2d=True);r=mide(x.mean(1),sr,float(b),1);print(f.split('/')[-1],'bpm %.2f'%r[0],'fase %.3f'%r[1],'uno',r[2],'deriva',np.round(r[3]).astype(int).tolist())
