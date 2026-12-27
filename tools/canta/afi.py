# afi.py guía toma… : ¿sigue la melodía? desvío mediano en centésimas respecto a la guía, y % de notas largas a menos de 50 centésimas de una nota de la escala
import sys,numpy as np,soundfile as sf,librosa,torch,torchcrepe
def f0(f):
    x,sr=sf.read(f,dtype='float32',always_2d=True);x=librosa.resample(x.mean(1),orig_sr=sr,target_sr=16000);y,p=torchcrepe.predict(torch.from_numpy(x)[None],16000,160,80,800,'tiny',batch_size=1024,device='cpu',return_periodicity=True,decoder=torchcrepe.decode.viterbi);e=librosa.feature.rms(y=x,frame_length=640,hop_length=160)[0][:y.shape[1]];return 69+12*np.log2(y[0].numpy()[:len(e)]/440),(p[0].numpy()[:len(e)]>.6)&(e>e.max()*.07)
def tono(f,key):
    s,o=f0(f);M=[(key+d)%12 for d in (0,2,3,5,7,8,10)];n=[]   # tramos estables de 120 ms
    for a in range(0,len(s)-12,6):
        if o[a:a+12].all() and s[a:a+12].std()<.35:n.append(np.median(s[a:a+12]))
    n=np.array(n);d=np.array([min(abs((q-m+6)%12-6) for m in M) for q in n]) if len(n) else np.array([9.]);return round(float((d<.35).mean()*100)),len(n)
if __name__=='__main__':
    key=int(sys.argv[1]);g,og=f0(sys.argv[2]);print('guía',tono(sys.argv[2],key))
    for f in sys.argv[3:]:
        s,o=f0(f);k=min(len(s),len(g));q=o[:k]&og[:k];d=(s[:k]-g[:k])[q];d=(d+6)%12-6;print(f,'junto a la guía',round(float(q.sum()/og[:k].sum()*100)),'% · desvío',round(float(np.median(abs(d))*100)),'cent · en la escala',*tono(f,key))
