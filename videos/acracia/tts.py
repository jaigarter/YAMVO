import sherpa_onnx as s,soundfile as sf,sys
def mk(v):
    if v[0]=="k":
        d="kokoro/kokoro-multi-lang-v1_0/"
        m=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=d+"model.onnx",voices=d+"voices.bin",tokens=d+"tokens.txt",data_dir=d+"espeak-ng-data",lang="es"),num_threads=2)
    else:
        n={"d":"davefx","s":"sharvard"}[v[0]]; d=f"{n}/vits-piper-es_ES-{n}-medium/"
        m=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=d+f"es_ES-{n}-medium.onnx",tokens=d+"tokens.txt",data_dir=d+"espeak-ng-data"),num_threads=2)
    return s.OfflineTts(s.OfflineTtsConfig(model=m,max_num_sentences=1))
if __name__=="__main__":
    v=sys.argv[1]; t=mk(v); sid=int(v[1:] or 0)
    a=t.generate("En España quedan veintiocho mujeres con este nombre. Se llaman Acracia. En griego: sin gobierno. Nacieron, de media, en mil novecientos treinta y siete.",sid=sid,speed=1.0)
    sf.write(f"t_{v}.wav",a.samples,a.sample_rate); print(v,len(a.samples)/a.sample_rate,a.sample_rate,t.num_speakers)
