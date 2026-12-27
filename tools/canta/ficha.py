# ficha.py trabajos.json carpeta [ids…] : letra entendida, tono, entonación, naturalidad de cada toma ya separada
import sys,json,os,re,glob,difflib,numpy as np,soundfile as sf,librosa,torch,torchcrepe,sherpa_onnx as so
import oido,afi,ento
D=os.environ.get('YAMVO_VOZ','.');d=glob.glob(D+'/asr/*small.en')[0]
R=so.OfflineRecognizer.from_whisper(encoder=d+'/small.en-encoder.int8.onnx',decoder=d+'/small.en-decoder.int8.onnx',tokens=d+'/small.en-tokens.txt',num_threads=4)
d2=glob.glob(D+'/asr/*base')[0];ES=None
pal=lambda t:re.findall(r"[a-záéíóúñü']+",re.sub(r'\[.*?\]','',t).lower())
def oye(x,i):
    global ES
    r=R
    if i=='es':
        if ES is None:ES=so.OfflineRecognizer.from_whisper(encoder=d2+'/base-encoder.int8.onnx',decoder=d2+'/base-decoder.int8.onnx',tokens=d2+'/base-tokens.txt',language='es',num_threads=4)
        r=ES
    T=[];n=16000*28
    for a in range(0,len(x),n):
        if len(x)-a<16000:break
        s=r.create_stream();s.accept_waveform(16000,x[a:a+n]);r.decode_stream(s);T.append(s.result.text)
    return ' '.join(T)
def tono(x):
    f,p=torchcrepe.predict(torch.from_numpy(x)[None],16000,160,60,900,'tiny',batch_size=1024,device='cpu',return_periodicity=True);f=f[0].numpy();p=p[0].numpy()
    e=librosa.feature.rms(y=x,frame_length=512,hop_length=160)[0][:len(f)];ok=(p[:len(e)]>.55)&(e>e.max()*.08);s=12*np.log2(f[:len(e)][ok]/55)
    return s
def mira(f,l,i='en',ver=1):
    x,sr=sf.read(f,dtype='float32',always_2d=True);x=librosa.resample(x.mean(1),orig_sr=sr,target_sr=16000);x=x/(abs(x).max()+1e-9)*.9
    ref=pal(l);t=oye(x,i);m=100*sum(b.size for b in difflib.SequenceMatcher(None,ref,pal(t),False).get_matching_blocks())/max(1,len(ref));s=tono(x)
    h=55*2**(np.median(s)/12) if len(s) else 0
    r=dict(letra=round(m),hz=round(float(h)),mueve=round(float(np.percentile(s,90)-np.percentile(s,10)),1),**oido.oido(f),texto=t);return r
if __name__=='__main__':
    J=json.load(open(sys.argv[1]));C=sys.argv[2];P=C+'/fichas.json';F=json.load(open(P)) if os.path.exists(P) else {}
    for j in J:
        if len(sys.argv)>3 and j['id'] not in sys.argv[3:]:continue
        f=f"{C}/{j['id']}.flac"
        if j['id'] in F or not os.path.exists(f):continue
        r=F[j['id']]=mira(f,j['l'],j.get('i','en'))
        if 'key' in j:r['escala']=afi.tono(f,j['key'])[0]
        r["ento"]=ento.ento(f)[0]
        json.dump(F,open(P,'w'));print(j['id'],{k:v for k,v in r.items() if k!='texto'},r['texto'][:300],flush=True)
