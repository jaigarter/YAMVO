"""Locución frase a frase con Supertonic 3 en español. Uso: say.py VOZ [velocidad]  (1 = mujer, 5 = hombre)"""
import sys,os,glob,numpy as np,soundfile as sf,sherpa_onnx as s
from lines import L
D=glob.glob("supertonic/*supertonic*")[0]+"/"
v=int(sys.argv[1]); sp=float(sys.argv[2]) if len(sys.argv)>2 else 1.05
t=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(duration_predictor=D+"duration_predictor.int8.onnx",text_encoder=D+"text_encoder.int8.onnx",vector_estimator=D+"vector_estimator.int8.onnx",vocoder=D+"vocoder.int8.onnx",tts_json=D+"tts.json",unicode_indexer=D+"unicode_indexer.bin",voice_style=D+"voice.bin"),num_threads=2),max_num_sentences=1))
os.makedirs(f"w_{v}",exist_ok=True); T=0
for k,x in L:
    g=s.GenerationConfig(); g.sid=v; g.speed=sp; g.num_steps=20; g.extra={"lang":"es"}
    a=t.generate(x,g); y=np.asarray(a.samples,dtype=np.float32); sr=a.sample_rate
    y=y/np.abs(y).max()*.9; e=np.where(np.abs(y)>.01)[0]; y=y[max(0,e[0]-int(.05*sr)):e[-1]+int(.08*sr)]
    n=int(.01*sr); y[:n]*=np.linspace(0,1,n); y[-n:]*=np.linspace(1,0,n)
    sf.write(f"w_{v}/{k}.wav",y,sr); T+=len(y)/sr
print("voz",v,"total",round(T,1),"s")
