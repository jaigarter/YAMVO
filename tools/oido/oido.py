import sys,subprocess,json,numpy as np,torch,torchaudio,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/src')
D=os.path.dirname(os.path.abspath(__file__))
torch.set_num_threads(int(os.environ.get('NT','4')))
from audiobox_aesthetics.model.aes import AesMultiOutput
from safetensors.torch import load_file
from transformers import ClapModel,ClapProcessor
_a=_c=_p=None
def lee(f,sr=48000,ss=None,t=None):
    a=['ffmpeg','-v','error']+(['-ss',str(ss)] if ss else [])+(['-t',str(t)] if t else [])+['-i',f,'-f','f32le','-ac','1','-ar',str(sr),'-']
    return np.frombuffer(subprocess.run(a,capture_output=True).stdout,np.float32).copy()
def carga():
    global _a,_c,_p
    if _a: return
    cfg=json.load(open(D+'/aes/config.json'));_a=AesMultiOutput(**cfg);_a.load_state_dict(load_file(D+'/aes/model.safetensors'));_a.eval();_a.cfg=cfg
    _c=ClapModel.from_pretrained(D+'/clap').eval();_p=ClapProcessor.from_pretrained(D+'/clap')
AX=['CE','CU','PC','PQ']
def nota(X):  # lista de ondas a 48k -> n x 4 (disfrute, utilidad, complejidad, producción)
    carga();o=[]
    for x in X:
        y=torchaudio.functional.resample(torch.tensor(x)[None],48000,16000)[:,:160000];n=y.shape[1];m=torch.zeros(1,1,160000,dtype=torch.bool);m[...,:n]=1;y=torch.nn.functional.pad(y,(0,160000-n))
        with torch.inference_mode(): r=_a({'wav':y[None],'mask':m})
        o.append([float(r[k][0]*_a.cfg['target_transform'][k]['std']+_a.cfg['target_transform'][k]['mean']) for k in AX])
    return np.array(o)
def _v(r): return r if torch.is_tensor(r) else r.pooler_output
def emb(X):
    carga();o=[]
    for i in range(0,len(X),8):
        q=_p.feature_extractor(X[i:i+8],sampling_rate=48000,return_tensors='pt')
        with torch.inference_mode(): e=_v(_c.get_audio_features(**{k:v for k,v in q.items()}))
        o.append(torch.nn.functional.normalize(e,dim=-1).numpy())
    return np.concatenate(o)
def txt(T):
    carga();q=_p.tokenizer(T,padding=True,return_tensors='pt')
    with torch.inference_mode(): e=_v(_c.get_text_features(**q))
    return torch.nn.functional.normalize(e,dim=-1).numpy()
def ventanas(x,n=5,sr=48000,w=10):  # n trozos de 10 s repartidos por lo que suena
    L=w*sr
    if len(x)<=L: return [x]
    return [x[int(a):int(a)+L] for a in np.linspace(len(x)*.08,len(x)*.88-L if len(x)*.88-L>len(x)*.08 else len(x)-L,n)]
