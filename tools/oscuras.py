# cada bucle: tono, menor o mayor, cuánto tiene de agudo y hasta qué nota llega
import json,subprocess,sys,numpy as np
i,n=int(sys.argv[1]),int(sys.argv[2]);R='bank/';S='tomas/medidas/';L=json.load(open(S+'loops.json'))[i::n];O={}
MA=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);MI=np.array([6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
for x in L:
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(x['at']),'-t',str(x['d']),'-i',R+x['f'],'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,np.float32)
    N=8192
    if len(y)<N:continue
    F=np.array([abs(np.fft.rfft(y[a:a+N]*np.hanning(N)))**2 for a in range(0,len(y)-N,4096)]);p=F.mean(0);f=np.fft.rfftfreq(N,1/22050);e=lambda a,b:p[(f>=a)&(f<b)].sum()+1e-12;t=e(30,11000)
    m=np.round(69+12*np.log2(np.maximum(f,1)/440)).astype(int);b=(f>60)&(f<2100);sp=np.sqrt(p);c=np.array([sp[b&(m%12==k)].sum() for k in range(12)]);c=c/c.sum()
    K=[(np.corrcoef(np.roll(q,k),c)[0,1],k,g) for g,q in((1,MI),(0,MA)) for k in range(12)];K.sort(reverse=True);k=K[0]
    alt=[]
    for g in F[::2]:
        g=np.where((f>180)&(f<2500),g,0)
        if g.sum()<1e-9:continue
        pk=[j for j in range(2,len(g)-2) if g[j]>g[j-1] and g[j]>=g[j+1] and g[j]>.12*g.max()]
        if pk:alt.append(m[max(pk)])
    O[x['id']]=dict(key=int(k[1]),men=k[2],seg=round(float(k[0]),2),otra=round(float(max(q[0] for q in K if q[2]!=k[2])),2),agu=round(float(10*np.log10(e(2500,11000)/t)),1),cen=round(float((f*p).sum()/p.sum())),alto=int(np.percentile(alt,85)) if alt else None,ten3=round(float(c[(k[1]+3)%12]/(c[(k[1]+4)%12]+1e-6)),2))
json.dump(O,open(S+f'loops{i}.json','w'))
