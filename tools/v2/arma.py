"""arma.py id… : una toma elegida (pistas ya separadas) pasa a ser una canción de Yamvo.
   1. El compás: tempo exacto y dónde cae el uno.   2. Las pistas, cortadas para que el primer compás empiece en cero.
   3. Los golpes de la batería, uno a uno, para reforzarlos con bombos y platos grabados de verdad.
   4. Las partes: dónde entra y sale cada cosa.      5. Los loops: los mejores compases de cada pista.
   Deja D/<id>.json y D/pistas/<id>.<pista>.flac"""
import sys,os,json,numpy as np,soundfile as sf,librosa
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from pulso import mide,sigue,tuerce
SR=44100;S='/tmp/claude-0/s/762393244951/scratchpad';E=os.environ.get('E',S+'/v40/sep');D=os.environ.get('D',S+'/v40/obra');os.makedirs(D+'/pistas',exist_ok=True)
J={j['id']:j for f in os.environ.get('T',S+'/ace/v2/tanda.json').split(',') for j in json.load(open(f))}
db=lambda x:20*np.log10(np.sqrt(np.mean(np.square(x)))+1e-9)
FASE={'ho1-2':[(0,18),(24,18),(30,0),(54,0),(56,14),(62,14),(65,0)]}
def banda(x,a,b,N=512,H=64):
    """Energía de una banda a pasos de 1,45 ms, en mono."""
    w=np.hanning(N).astype('f4');P=np.pad(x,(N//2,N));o=[]
    f=np.fft.rfftfreq(N,1/SR);k=(f>=a)&(f<b)
    for i in range(0,len(x),H*20000):
        q=np.lib.stride_tricks.sliding_window_view(P[i:i+H*20000+N-H],N)[::H];o.append((np.abs(np.fft.rfft(q*w,axis=1)[:,k])**2).sum(1))
    return np.sqrt(np.concatenate(o))[:len(x)//H+1]
def golpes(x,lo,hi,paso,umbral,sep):
    """Golpes de una banda: [segundo, fuerza 0..1]. El ataque se afina a la muestra en la onda filtrada."""
    e=banda(x,lo,hi);H=64;d=np.maximum(0,np.log1p(80*e/np.percentile(e,99.5))-np.log1p(80*np.concatenate([np.zeros(6),e])[:len(e)]/np.percentile(e,99.5)))
    from scipy.signal import find_peaks
    p,_=find_peaks(d,height=umbral*np.percentile(d,99.3),distance=max(1,int(sep*SR/H)));o=[]
    ref=np.percentile([e[i:i+16].max() for i in p],90) if len(p) else 1
    for i in p:
        v=e[i:i+16].max()/ref
        if v<.16:continue
        a=max(0,i-14);q=e[a:i+14];t=a+int(np.argmax(q>.25*q.max()));o.append([t*H/SR,float(min(1,v))])
    return o
def rejilla(G,bpm,paso):
    """Cada golpe a su negra; se respeta lo que se mueve el músico, pero lo que cae a menos de 12 ms de la rejilla va clavado."""
    o={}
    for t,v in G:
        b=t*bpm/60;q=round(b/paso)*paso;b=q if abs(b-q)*60/bpm<.012 else b;k=round(b*24)
        if b>=-.01 and (k not in o or v>o[k][1]):o[k]=[round(max(0,b),3),round(v,2)]
    return [o[k] for k in sorted(o)]
def afina(x):
    """Cuántas centésimas se aparta de La 440: todos los picos del espectro votan, con más peso los fuertes, dando la vuelta cada semitono."""
    N=16384;w=np.hanning(N);F=np.fft.rfftfreq(N,1/SR);z=0
    for a in range(0,len(x)-N,N//2):
        S_=np.abs(np.fft.rfft(x[a:a+N]*w));j=np.flatnonzero((S_[1:-1]>S_[:-2])&(S_[1:-1]>=S_[2:])&(S_[1:-1]>S_.max()*.05))+1;j=j[(F[j]>110)&(F[j]<1800)]
        if not len(j) or S_.max()<1e-3:continue
        l=np.log(S_+1e-9);d=.5*(l[j-1]-l[j+1])/(l[j-1]-2*l[j]+l[j+1]-1e-12);c=69+12*np.log2((j+d)*SR/N/440);z=z+(np.sqrt(S_[j])*np.exp(2j*np.pi*c)).sum()
    return float(np.angle(z)/(2*np.pi)*100)
def croma(x):
    c=librosa.feature.chroma_cqt(y=x,sr=SR,hop_length=4096,fmin=65.4,n_octaves=5,tuning=0);return c
def tono(C,m=1):
    P=np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17]);M=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);v=[]
    for me,p in((1,P),(0,M)):
        for k in range(12):v.append((np.corrcoef(np.roll(p,k),C)[0,1]+(.03 if me else 0),k,me))
    return max(v)
def hace(i):
    j=J[i];T={k:sf.read(f'{E}/{i}/{k}.flac',dtype='float32')[0] for k in('drums','bass','guitar','other','piano','vocals')};n=min(map(len,T.values()));T={k:v[:n] for k,v in T.items()};mez=sum(T.values());dr=T['drums'].mean(1)
    # 1. compás
    bpm,f0,uno,der=mide(mez.mean(1),SR,j['b'],1);b2=bpm
    for paso in(.002,):  # afinado fino del tempo con todos los pulsos
        from pulso import on
        k,h,dt=on(mez.mean(1),SR);t=np.arange(len(k))*dt;o=k/(k.std()+1e-9)+.6*h/(h.std()+1e-9);B=np.arange(bpm-.12,bpm+.12,.004);v=[max(np.interp(np.arange(f0+d,t[-1]-.1,60/b),t,o).mean() for d in np.arange(-.02,.021,.002)) for b in B];b2=float(B[int(np.argmax(v))])
    if abs(b2-round(b2))<.03:b2=float(round(b2))
    T0=[np.interp(np.arange(f0+d,t[-1]-.1,60/b2),t,o).mean() for d in np.arange(-.03,.031,.001)];f0=float(f0+np.arange(-.03,.031,.001)[int(np.argmax(T0))]);bpm=b2;s=60/bpm
    # el músico respira: se sigue el pulso y se endereza todo a un tempo fijo, y de paso se afina a 440 (menos de un 1 % de velocidad: no se oye). Si una pausa no mide lo justo, se empalma por compases enteros
    G=sigue(o,dt,f0,s,k/(k.std()+1e-9));b3=float(round(bpm*2)/2) if abs(bpm-round(bpm*2)/2)<bpm*.003 else round(bpm,2);ar=sum(T[z] for z in('bass','other','piano','guitar')).mean(1);af0=afina(ar);b3=round(b3*2**(-af0/1200),2) if abs(af0)>1.5 else b3;s3=60/b3;X=np.concatenate(list(T.values()),1);Z=[]
    for g,(na,nb,_,C,d) in enumerate(G):
        ini=-f0/s3 if g==0 else 0;fin=(n/SR-f0)/s if g==len(G)-1 else nb;q=np.arange(int((ini if g==0 else na)*s3*SR),int(fin*s3*SR))/SR/s3;Y=tuerce(X,(f0+q*s+np.interp(q,C,d))*SR)
        if len(G)>1:   # dónde está el uno de este tramo
            dy=Y[:,0:2].mean(1);h0=f0 if g==0 else 0.;c4=int((len(dy)/SR-h0)/(4*s3))-1;kk=golpes(dy,35,110,0,.3,.11);cc=[z for z in golpes(dy,1800,6000,0,.42,.13)]
            pe=lambda L,u,p:np.mean([max([v for t_,v in L if abs(t_-(h0+(u/2+c*4+p)*s3))<.045] or [0]) for c in range(max(1,c4))]);u=int(np.argmax([1.1*pe(kk,u,0)+.35*pe(kk,u,2)+1.1*(pe(cc,u,1)+pe(cc,u,3))-.8*(pe(cc,u,0)+pe(cc,u,2)) -.5*np.mean([pe(kk,u,q_+.5) for q_ in range(4)]) for u in range(8)]))
            c0=int(round((h0+u/2*s3)*SR));W4=4*s3*SR
            if g>0:Y=Y[c0:]
            if g<len(G)-1:l=int(round((c0 if g==0 else 0)+int((len(Y)-(c0 if g==0 else 0))/W4+.06)*W4));Y=np.pad(Y[:l],((0,max(0,l-len(Y))),(0,0)))
        Z.append(Y)
    m=int(.006*SR);r=np.linspace(0,1,m,dtype='f4')[:,None]
    for a_,b_ in zip(Z[:-1],Z[1:]):a_[-m:]*=1-r;b_[:m//3]*=r[::3][:m//3]
    X=np.concatenate(Z)
    # segundo repaso, con los golpes ya oídos: en qué corchea del compás va cada momento (bombo en el uno, caja en el dos y el cuatro). Si se desliza media negra, se corta y se sigue en el uno
    dy=X[:,0:2].mean(1);oc=s3/2;h0=f0%oc;ne=int((len(dy)/SR-h0)/oc);KE=np.zeros(ne);CE=np.zeros(ne)
    for A_,L in((KE,golpes(dy,35,110,0,.3,.11)),(CE,golpes(dy,1800,6000,0,.42,.13))):
        for t_,v in L:
            e=(t_-h0)/oc;q_=int(round(e))
            if 0<=q_<ne and abs(e-q_)*oc<.05:A_[q_]=max(A_[q_],v)
    wk=np.array([1.1,-.4,.1,-.4,.35,-.4,.1,-.4]);wc=np.array([-.8,-.2,1.1,-.2,-.8,-.2,1.1,-.2]);po=(np.arange(ne)[:,None]-np.arange(8)[None])%8;EM=wk[po]*KE[:,None]+wc[po]*CE[:,None];A_=EM[0].copy();BK=[]
    for v in EM[1:]:
        g_=int(A_.argmax());sa=A_[g_]-12>A_;BK.append(np.where(sa,g_,np.arange(8)));A_=np.where(sa,A_[g_]-12,A_)+v
    ph=[int(A_.argmax())]
    for b_ in BK[::-1]:ph.append(int(b_[ph[-1]]))
    ph=np.array(ph[::-1]);cz=[0]+[q for q in range(1,ne) if ph[q]!=ph[q-1]]+[ne];Z=[];en8=lambda e:int(round((h0+e*oc)*SR))
    for g_,(a_,b_) in enumerate(zip(cz[:-1],cz[1:])):
        u_=ph[a_];d1=a_+(u_-a_)%8;fi=b_-(b_-u_)%8 if g_<len(cz)-2 else None
        if fi is not None and fi<=d1:continue
        Z.append(X[0 if not Z else en8(d1):en8(fi) if fi is not None else len(X)].copy())
    for a_,b_ in zip(Z[:-1],Z[1:]):a_[-m:]*=1-r;b_[:m//3]*=r[::3][:m//3]
    if len(Z)>1:print(i,'deslices de corchea en los compases',[round(q/8,1) for q in cz[1:-1]])
    f0=h0+oc*(ph[0]%8);X=np.concatenate(Z);n=len(X);T={k:X[:,2*z:2*z+2] for z,k in enumerate(T)};mez=sum(T.values());dr=T['drums'].mean(1)
    print(i,'enderezada: %.3f → %.2f, venía %+.0f centésimas, se movía %d ms'%(bpm,b3,af0,max(np.ptp(g[4]) for g in G)*1000),'| tramos (compases)',[round((g[1]-g[0])/4,1) for g in G]);bpm=b3;s=s3
    # el uno: donde más cambian las cosas y donde pega el bombo
    z=lambda v:(np.array(v)-np.mean(v))/(np.std(v)+1e-9)
    e=np.array([db(mez[int((f0+q*s)*SR):int((f0+(q+1)*s)*SR)]) for q in range(int((n/SR-f0)/s)-1)]);low=banda(T['bass'].mean(1)+dr,30,130);W=int(4*s*SR);
    bl=[sum(abs(e[q:q+4].mean()-e[q-4:q].mean()) for q in range(4+u,len(e)-4,4))/(len(e)/4) for u in range(4)]
    cr=librosa.feature.chroma_cqt(y=(T['bass']+T['other']+T['piano']+T['guitar']).mean(1),sr=SR,hop_length=2048);pu=[cr[:,int((f0+q*s)*SR/2048):int((f0+(q+1)*s)*SR/2048)+1].mean(1) for q in range(len(e))];pu=np.array([p/(np.linalg.norm(p)+1e-9) for p in pu]);ca=[np.mean([1-pu[q]@pu[q-1] for q in range(4+u,len(pu),4)]) for u in range(4)]
    # ocho candidatos (cada corchea): el bombo manda en el uno, la caja en el dos y el cuatro, y los acordes cambian con el compás
    kk=golpes(dr,35,110,0,.3,.11);cc=[q for q in golpes(dr,1800,6000,0,.42,.13)];pes=lambda L,u,pos:np.mean([max([v for t,v in L if abs(t-(f0+(u/2+c*4+pos)*s))<.045] or [0]) for c in range(com0)]) ;com0=int((n/SR-f0)/(4*s))-1
    pt=[]
    for u in range(8):
        k0_,k1_,k2_,k3_=[pes(kk,u,q) for q in range(4)];c0,c1,c2,c3=[pes(cc,u,q) for q in range(4)];mitad=np.mean([pes(kk,u,q+.5) for q in range(4)])
        pt.append(1.1*k0_+.35*k2_+.25*(k1_+k3_)*(k0_>.3)*(k2_>.3)-.5*mitad+1.1*(c1+c3)-.8*(c0+c2)+.35*float(np.tanh(z(bl)[u//2] if u%2==0 else -1))+.35*float(np.tanh(z(ca)[u//2] if u%2==0 else -1)))
    u=int(np.argmax(pt));t0=f0+u*s/2
    while t0-4*s>-.35*4*s:t0-=4*s
    a=int(round(t0*SR));cor=lambda x:(x[a:] if a>=0 else np.concatenate([np.zeros((-a,2),'f4'),x]));T={k:cor(v) for k,v in T.items()}
    com=int((min(map(len,T.values()))/SR)/(4*s)+.02);L=int(round(com*4*s*SR));T={k:np.pad(v[:L],((0,max(0,L-len(v))),(0,0))) for k,v in T.items()}
    if i in FASE:   # empujones de milisegundos, compás a compás, donde el seguidor se quedó corto junto a un parón
        fc,fm=zip(*FASE[i]);k_=np.arange(L);k_=k_-np.interp(k_/SR/(4*s),fc,fm)/1000*SR;T={k:tuerce(v,k_) for k,v in T.items()}
    mu={k:T[k] for k in('piano','guitar','other','vocals')};niv={k:db(v) for k,v in mu.items()};mx=max(niv.values());pis={'d':T['drums'],'b':T['bass']}
    # lo que casi no suena se suma al resto: una pista de más con restos solo estorba
    res=mu['other'].copy();nom={'piano':'p','guitar':'g','vocals':'v'}
    for k,q in nom.items():
        if niv[k]>mx-13 and niv[k]>-40:pis[q]=mu[k]
        else:res+=mu[k]
    if db(res)>mx-16 or len(pis)==2:pis['o']=res
    else:
        g=max((k for k in pis if k not in 'db'),key=lambda k:db(pis[k]));pis[g]=pis[g]+res
    dr=pis['d'].mean(1);C4=com
    # 3. golpes
    K=rejilla(golpes(dr,35,110,0,.3,.11),bpm,.25);Cj=[]
    ruido=banda(dr,1800,7000);cu=banda(dr,150,400);sn=golpes(dr,1800,6000,0,.42,.13);H=64
    for tt,v in sn:
        q=int(tt*SR/H);r=ruido[q:q+70].sum()/(ruido[q:q+70].max()+1e-9)
        if r>17:Cj.append([tt,v])
    Cj=rejilla(Cj,bpm,.25);Ha=rejilla(golpes(dr,8000,16000,0,.22,.06),bpm,.25)
    # 4. por compás: cuánto suena cada pista
    ba=4*s*SR;en={k:[round(float(db(v[int(c*ba):int((c+1)*ba)])),1) for c in range(com)] for k,v in pis.items()};act={}
    for k,v in en.items():m=np.percentile(v,85);act[k]=[x>m-14 and x>-46 for x in v]
    F=np.array([np.maximum(-30,np.array(v)-np.percentile(v,85)) for v in en.values()]).T
    G=librosa.feature.chroma_cqt(y=sum(pis[k] for k in pis if k!='d').mean(1),sr=SR,hop_length=4096)
    nov=np.zeros(com)
    for c in range(2,com-1):nov[c]=np.abs(F[c:c+3].mean(0)-F[max(0,c-3):c].mean(0)).sum()
    co=[0]
    cand=sorted(range(4,com-3),key=lambda c:-(nov[c]*(1.35 if c%8==0 else 1.12 if c%4==0 else .7 if c%2==0 else .4)))
    for c in cand:
        if nov[c]<4.5 or len(co)>9:break
        if all(abs(c-q)>=4 for q in co):co.append(c)
    co=sorted(co)
    i2=0
    while i2<len(co):  # nada de partes de más de 24 compases sin nombre: se parten en su cambio más grande
        a0,b0=co[i2],(co+[com])[i2+1]
        if b0-a0>20:c=max(range(a0+8,b0-7,4),key=lambda c:nov[c]);co.insert(i2+1,c)
        i2+=1
    tot=np.array([10*np.log10(sum(10**(en[k][c]/10) for k in en)) for c in range(com)]);pl=np.percentile(tot,85);par=[];nd=0
    for q,c in enumerate(co):
        f=(co+[com])[q+1];o=lambda k:np.mean(act[k][c:f])>.5 if k in act else False;niv2=tot[c:f].mean()-pl
        if q==0:nm='Entrada'
        elif q==len(co)-1 and (niv2<-1.5 or f-c<=8):nm='Salida'
        elif not o('d'):nm='Respiro'
        elif not o('b'):nm='Subida'
        elif niv2>-1.2:nd+=1;nm='Pleno' if nd==1 else f'Pleno {nd}'
        else:nm='Groove'
        par.append([c,nm])
    # tono
    X=sum(pis[k] for k in pis if k!='d').mean(1);cm=croma(X).mean(1);cm=cm/cm.max();k0=tono(cm)
    if f'{i}' in(TO:={'hh4-1':6,'lf2-2':11,'ni4-1':4}):k0=(k0[0],TO[i],1)  # mayor y menor empatan: decide el bajo
    # afinación general en centésimas
    af=afina(X)
    # 5. loops
    loops=[];ES={1:[0,2,3,5,7,8,10],0:[0,2,4,5,7,9,11]}[k0[2]]
    for k,v in pis.items():
        m=v.mean(1);R=[]
        for lar in ((2,4) if k=='d' else (4,8) if com>40 else (4,)):
            for c in range(0,com-lar,2 if k!='d' else 1):
                x=m[int(c*ba):int((c+lar)*ba)];E1=np.array(en[k][c:c+lar]);lle=np.clip((E1.min()-np.percentile(en[k],80)+12)/12,0,1)
                if lle<.35:continue
                # el empalme: lo que viene después del loop se parece a su principio
                w=int(ba/4);p1=m[int(c*ba):int(c*ba)+w];p2=m[int((c+lar)*ba):int((c+lar)*ba)+w]
                if len(p2)<w:continue
                sp=lambda q:np.log1p(np.abs(np.fft.rfft(q*np.hanning(len(q))))[:6000:4]);emp=float(np.corrcoef(sp(p1),sp(p2))[0,1])
                hv=np.array([np.abs(np.fft.rfft(x[int(b*ba/4):int((b+1)*ba/4)],4096))[:700] for b in range(lar*4)]);hv/=np.linalg.norm(hv,axis=1,keepdims=True)+1e-9;mov=1-float((hv@hv.T).mean())
                den=1.
                if k!='d':
                    cc=librosa.feature.chroma_stft(y=x,sr=SR,hop_length=4096,n_fft=8192).mean(1);den=float(sum(cc[(k0[1]+e)%12]**2 for e in ES)/((cc**2).sum()+1e-9))
                cor=nov[c]>6
                R.append(dict(p=k,c=c,l=lar,n=round(float(.34*lle+.26*max(0,emp)+.22*min(1,mov*2.2)+.18*den+(.05 if c%4==0 else 0)+(.03 if cor else 0)),3),d=[round(float(q),2) for q in(lle,max(0,emp),min(1,mov*2.2),den)]))
        R.sort(key=lambda r:-r['n']);ele=[]
        for r in R:
            x=en[k][r['c']:r['c']+r['l']]
            if all(abs(r['c']-q['c'])>=max(r['l'],q['l']) for q in ele):ele.append(r)
            if len(ele)==(3 if k in 'do' else 2):break
        loops+=ele
    for k,v in pis.items():sf.write(f'{D}/pistas/{i}.{k}.flac',v,SR,subtype='PCM_24')
    O=dict(id=i,bpm=round(bpm,3),com=com,key=int(k0[1]),men=int(k0[2]),kn=j['k'],fia=round(float(k0[0]),2),af=round(af,1),t0=round(t0,3),der=int(np.abs(der).max()),par=par,en=en,lu={k:round(float(db(v)),1) for k,v in pis.items()},K=K,C=Cj,H=Ha,loops=loops,s=j['s'],p=j['p'],l=j['l'],cr={k:[int(9*q) for q in (lambda c:c/c.max())(librosa.feature.chroma_stft(y=v.mean(1),sr=SR,n_fft=8192,hop_length=8192).mean(1))] for k,v in pis.items() if k!='d'})
    json.dump(O,open(f'{D}/{i}.json','w'));print(i,'bpm',O['bpm'],'compases',com,'uno',u,'tono',librosa.midi_to_note(60+O['key'])[:-1],'m' if O['men'] else 'M','pedido',j['k'],'af',O['af'],'deriva',O['der'],'| partes',par,'|',O['lu'],'| K C H',len(K),len(Cj),len(Ha),'| loops',[(r['p'],r['c'],r['l'],r['n']) for r in loops],flush=True)
if __name__=='__main__':
    for i in sys.argv[1:]:hace(i)
