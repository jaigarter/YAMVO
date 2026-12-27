# oido.py audio… : a qué suena cada voz, según CLAP (audio y texto en el mismo espacio). Para cada par de frases, cuánto tira hacia la buena
import sys,os,torch,numpy as np,soundfile as sf,librosa
from transformers import ClapModel,ClapProcessor
torch.set_grad_enabled(False);D=os.environ.get('YAMVO_VOZ','.');m=ClapModel.from_pretrained(D+'/clap').eval();p=ClapProcessor.from_pretrained(D+'/clap')
PR=dict(rap=("a real man rapping with rhythm and energy","a monotone text to speech voice reading"),cantada=("a soulful singer performing with emotion","a robotic synthetic voice"),grave=("a deep low raspy male voice","a high pitched thin voice"),negro=("African American rapper, 90s hip hop vocals","white man speaking calmly"),adulta=("a mature woman with a rich warm soul voice","a creepy little girl doll singing"),fuerza=("an expressive powerful vocal performance","a bored flat emotionless voice"),limpia=("a clean studio a cappella vocal recording","distorted noisy low quality audio"))
v=lambda o:torch.nn.functional.normalize(o if torch.is_tensor(o) else o.pooler_output,dim=-1)
T={k:v(m.get_text_features(**p(text=list(q),return_tensors='pt',padding=True))) for k,q in PR.items()}
def oido(f):
    x,sr=sf.read(f,dtype='float32',always_2d=True);x=librosa.resample(x.mean(1),orig_sr=sr,target_sr=48000);n=480000;X=[x[a:a+n] for a in range(0,max(1,len(x)-n//2),n)];g=max(q.std() for q in X);X=[q/abs(q).max()*.8 for q in X if q.std()>g*.3][:4]
    try:i=p(audio=X,sampling_rate=48000,return_tensors='pt')
    except Exception:i=p(audios=X,sampling_rate=48000,return_tensors='pt')
    A=v(m.get_audio_features(**i));return {k:round(float(((A@t.T)@torch.tensor([1.,-1.])).mean())*100,1) for k,t in T.items()}
if __name__=='__main__':
    for f in sys.argv[1:]:print(os.path.relpath(f,D).ljust(18),oido(f),flush=True)
