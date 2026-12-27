# entonación: cuánto sube y baja el tono dentro de cada frase (semitonos), y cuánto cambia la fuerza de sílaba a sílaba
import sys,numpy as np,soundfile as sf,librosa,torch,torchcrepe
def ento(f):
    x,sr=sf.read(f,dtype='float32',always_2d=True);x=librosa.resample(x.mean(1),orig_sr=sr,target_sr=16000)
    f0,p=torchcrepe.predict(torch.from_numpy(x)[None],16000,160,60,700,'tiny',batch_size=1024,device='cpu',return_periodicity=True,decoder=torchcrepe.decode.viterbi);f0=f0[0].numpy();p=p[0].numpy();e=librosa.feature.rms(y=x,frame_length=640,hop_length=160)[0][:len(f0)];s=12*np.log2(f0[:len(e)]/55);ok=(p[:len(e)]>.5)&(e>e.max()*.05);n=200;R=[];D=[]
    for a in range(0,len(e),n):
        o=ok[a:a+n]
        if o.sum()<50:continue
        q=s[a:a+n][o];q=q[abs(q-np.median(q))<9];R.append(np.percentile(q,95)-np.percentile(q,5));d=20*np.log10(e[a:a+n][o]+1e-5);D.append(np.std(d))
    return round(float(np.mean(R)),1),round(float(np.mean(D)),1),round(float(55*2**(np.median(s[ok])/12)))
if __name__=='__main__':
    for f in sys.argv[1:]:print(f,*ento(f),flush=True)
