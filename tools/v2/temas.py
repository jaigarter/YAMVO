"""temas.py carpeta_de_notas pianos.json : de cada piano que compuso el músico (ya pasado a notas) saca los ocho compases que mejor funcionan como tema y como segunda parte.
   Todas empiezan en el uno: los cambios de acorde caen siempre en la primera negra (medido).
   Quita las notas fantasma (armónicos), lleva cada nota a su casilla y deja solo lo que cabe en dos manos. Escribe temas.json: [casilla, dura, nota, fuerza]."""
import sys,json,glob,os,numpy as np
W=np.array([0.]);A=sys.argv[1];J={j['id']:j for j in json.load(open(sys.argv[2]))};O={}
KK={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'F#':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
def limpia(N):
    N=sorted(N);o=[]
    for a,b,m,v in N:
        if v<28 or b-a<.035 or m>90 or m<30:continue
        if any(abs(a-c)<.045 and m-k in(12,19,24,28,31,34,36) and v<w*(.80 if m-k==12 else .95) and m>74 for c,_,k,w in N if k<m):continue
        o.append([a,b,m,v])
    return o
for g in sorted(glob.glob(A+'/*.json')):
    i=os.path.basename(g)[:-5];j=J[i];N=limpia(json.load(open(g))['n'])
    if len(N)<80:continue
    t0=np.array([n[0] for n in N]);w0=np.array([n[3] for n in N],float)
    R=max((abs((w0*np.exp(2j*np.pi*t0*t/15)).sum())/w0.sum(),t) for t in np.arange(j['b']*.965,j['b']*1.035,.02));bpm=R[1];st=15/bpm;ph=np.angle((w0*np.exp(2j*np.pi*t0/st)).sum())/(2*np.pi)*st;c=(t0-ph)/st;q=np.round(c).astype(int);b=np.array([n[2] for n in N])
    s0=0;nb=max(q)//16;key=KK[j['k'].split()[0]];esc={(key+x)%12 for x in(0,2,3,5,7,8,10,11,9)}
    V=[]
    for k in range(0,nb):
        X=[(int(q[z]-k*16),N[z]) for z in range(len(N)) if k*16<=q[z]<(k+1)*16];ch=np.zeros((16,49))
        for s,n in X:
            if 36<=n[2]<85:ch[s,n[2]-36]=1
        V.append(dict(n=len(X),ch=ch,fu=np.mean([(n[2]%12) not in esc for _,n in X]) if X else 1,dv=np.mean([abs(c[z]-s0-(q[z]))*st for z in range(len(N)) if k*16<=q[z]<(k+1)*16]) if X else 1,al=np.mean(sorted([n[2] for _,n in X])[-4:]) if X else 0))
    cos=lambda x,y:float((x*y).sum()/np.sqrt((x**2).sum()*(y**2).sum()+1e-9));C=[]
    for k in range(0,nb-7,4):
        Q=V[k:k+8];d=np.array([v['n'] for v in Q]);
        if d.min()<4:continue
        rep=np.mean([cos(V[k+a]['ch'],V[k+a+4]['ch']) for a in range(4)]);C.append((rep*1.2-abs(np.median(d)-13)*.035-np.mean([v['fu'] for v in Q])*2-np.mean([v['dv'] for v in Q])*25,k))
    if not C:continue
    C.sort(reverse=True);a=C[0][1];otras=[x for x in C if abs(x[1]-a)>=8] or [x for x in C if abs(x[1]-a)>=4] or C[:1];bb=max(otras,key=lambda x:x[0]+.02*np.mean([V[x[1]+z]['al'] for z in range(8)]))
    def corta(k):
        o={}
        for z in range(len(N)):
            s=int(q[z]-k*16)
            if 0<=s<128:
                n=N[z];l=max(1,min(18,(n[1]-n[0])/st));v=round(float(np.clip((n[3]-20)/85,.2,.95)),2);h=o.get((s,n[2]))
                if not h or h[3]<v:o[(s,n[2])]=[s,round(float(l),1),n[2],v]
        L=[]
        for s in sorted({k_[0] for k_ in o}):
            T=sorted([v for (a_,_),v in o.items() if a_==s],key=lambda x:-x[3])[:7];L+=sorted(T,key=lambda x:x[2])
        return L
    O[i]=dict(bpm=round(j['b']),key=key,nota=round(C[0][0],2),a=corta(a),b=corta(bb[1]));print(i,j['k'],'bpm %.2f enganche %.2f'%(bpm,R[0]),'giro',s0,'tema compás',a,'%.2f'%C[0][0],'segunda',bb[1],'%.2f'%bb[0],'notas/compás %.0f'%(len(O[i]['a'])/8))
json.dump(O,open(os.path.dirname(os.path.abspath(__file__))+'/temas.json','w'),separators=(',',':'))
