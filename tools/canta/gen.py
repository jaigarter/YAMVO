# gen.py trabajos.json [modelo] : compone cada trabajo (latentes en lat/) y al final los pasa a audio (out/, 48 kHz)
import sys,json,time,os,gc
import torch,soundfile as sf,numpy as np
torch.set_num_threads(4);torch.set_grad_enabled(False)
import ctypes
def suelta():gc.collect();ctypes.CDLL('libc.so.6').malloc_trim(0)
D=os.environ.get('YAMVO_VOZ','.');J=json.load(open(sys.argv[1]));M=sys.argv[2] if len(sys.argv)>2 else 'xl';os.makedirs(D+'/lat',exist_ok=True)
L=lambda j:f"{D}/lat/{j['id']}.pt"
O=lambda j:f"{D}/out/{j['id']}.flac"
def audio(f):
    x,sr=sf.read(f,dtype='float32',always_2d=True);assert sr==48000;return torch.from_numpy(np.repeat(x.T,2,0) if x.shape[1]==1 else x.T.copy())
justo=lambda x,n:torch.nn.functional.pad(x,(0,max(0,n-x.shape[1])))[:,:n]
if len(sys.argv)<4:
    # las bases y las voces de muestra se codifican antes, solas, sin el modelo grande delante
    from diffusers import AceStepPipeline
    from diffusers.pipelines.ace_step import modeling_ace_step as A
    F=[j for j in J if not os.path.exists(L(j)) and not os.path.exists(O(j))]
    if F:
        x={}
        if any('src' in j and j.get('t')=='cover' for j in F): x=dict(audio_tokenizer=A.AceStepAudioTokenizer.from_pretrained(f'{D}/xl/audio_tokenizer',torch_dtype=torch.bfloat16),audio_token_detokenizer=A.AceStepAudioTokenDetokenizer.from_pretrained(f'{D}/xl/audio_token_detokenizer',torch_dtype=torch.bfloat16))
        p=AceStepPipeline.from_pretrained(f'{D}/{M}',torch_dtype=torch.bfloat16,low_cpu_mem_usage=True,**x);p.vae.to(torch.float32);p.set_progress_bar_config(disable=True);enc0=p.vae.encode;MEM={}
        class LD:
            def __init__(s,z):s.z=z;s.latent_dist=s
            def sample(s,generator=None):return s.z
        def enc(x,**k):   # el codificador, a trozos y con memoria: la misma base y la misma voz de muestra se repiten mucho
            import hashlib;h=hashlib.md5(x.numpy().tobytes()).hexdigest();f=f'{D}/lat/enc-{h}.pt'
            if h in MEM:return LD(MEM[h])
            if os.path.exists(f):MEM[h]=torch.load(f,weights_only=True);return LD(MEM[h])
            n=x.shape[-1]//1920;P,S=200,12;o=[]
            for a in range(0,n,P):
                i=max(0,a-S);e=min(n,a+P+S);z=enc0(x[:,:,i*1920:e*1920]).latent_dist.mode();o.append(z[:,:,a-i:a-i+min(n,a+P)-a])
            MEM[h]=torch.cat(o,2);suelta();torch.save(MEM[h].clone(),f);return LD(MEM[h])
        p.vae.encode=enc
    for j in F:
        nf=int(np.ceil(round(j['d']*25,3)));j['d']=nf/25+.002   # marcos justos: la base y la duración tienen que medir lo mismo
        t=time.time();k=dict(prompt=j['p'],lyrics=j['l'],audio_duration=float(j['d']),vocal_language=j.get('i','en'),num_inference_steps=j.get('n',8),shift=3.0,bpm=j.get('b'),keyscale=j.get('k'),timesignature='4',generator=torch.Generator().manual_seed(j.get('s',1)),output_type='latent',guidance_scale=j.get('g',1.0))
        if 'ref' in j:k['reference_audio']=audio(j['ref'])
        if 'src' in j:
            k.update(src_audio=justo(audio(j['src']),nf*1920),task_type=j.get('t','lego'),track_name=j.get('tr'))
            if 'c' in j:k['audio_cover_strength']=j['c']
        z=p(**k).audios.to(torch.float32);torch.save(z.clone(),L(j));suelta();print(j['id'],f"{j['d']}s: difusión {time.time()-t:.0f}s",flush=True)
    os.execv(sys.executable,[sys.executable,__file__,sys.argv[1],M,'audio'])
from diffusers import AutoencoderOobleck
v=AutoencoderOobleck.from_pretrained(f'{D}/xl/vae',torch_dtype=torch.float32).eval()
for j in J:
    if os.path.exists(O(j)) or not os.path.exists(L(j)):continue
    t=time.time();z=torch.load(L(j),weights_only=True)
    if z.shape[1]!=64:z=z.transpose(1,2)
    N=z.shape[2];P,S=250,16;out=[]
    for a in range(0,N,P):   # a trozos con solape, para que quepa en memoria
        i=max(0,a-S);f=min(N,a+P+S);y=v.decode(z[:,:,i:f]).sample[0];h=y.shape[1]//(f-i);out.append(y[:,(a-i)*h:(a-i)*h+(min(N,a+P)-a)*h])
    y=torch.cat(out,1);y=y/max(1e-6,float(y.abs().max()))*.95;sf.write(O(j),y.T.numpy(),48000);print(j['id'],f"audio {time.time()-t:.0f}s",flush=True)
print('FIN')
