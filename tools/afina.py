# cuánto desafina cada frase: notas sostenidas contra la escala temperada (descontando que toda la frase esté un pelo alta o baja)
import json,subprocess,sys,numpy as np,torch,torchcrepe
torch.set_num_threads(1)
i,n=int(sys.argv[1]),int(sys.argv[2]);R='';L=[x for x in json.load(open('tomas/medidas/voz.json'))][i::n];O={}
for x in L:
    p=subprocess.run(['ffmpeg','-v','error','-ss',str(x['at']),'-t',str(x['d']),'-i',x['p'],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout;y=torch.tensor(np.frombuffer(p,np.float32).copy())[None]
    f,c=torchcrepe.predict(y,16000,320,80,900,'tiny',batch_size=512,return_periodicity=True,decoder=torchcrepe.decode.weighted_argmax);f=f[0].numpy();c=c[0].numpy();m=69+12*np.log2(f/440);ok=c>.5;S=[];j=0
    while j<len(m):
        k=j
        while k+1<len(m) and ok[k+1] and abs(m[k+1]-np.median(m[j:k+1]))<.6:k+=1
        if ok[j] and k-j>=5:S.append((float(np.median(m[j:k+1])),k-j+1,float(np.std(m[j:k+1]))))
        j=k+1
    if not S:O[x['id']]=[None,None,0,float(ok.mean())];continue
    v=np.array([s[0] for s in S]);w=np.array([s[1] for s in S],float);best=min((float((w*abs(((v-o+.5)%1)-.5)).sum()/w.sum()),o) for o in np.arange(-.5,.5,.02));cr=float((w*abs(((v+.5)%1)-.5)).sum()/w.sum())
    O[x['id']]=[round(best[0]*100),round(cr*100),len(S),round(float(ok.mean()),2),[[round(a,2),int(b)] for a,b,_ in S]]
json.dump(O,open(f'tomas/medidas/afina{i}.json','w'))
