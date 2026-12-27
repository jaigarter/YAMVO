# pide.py salida.json canción:parte[+parte] rapero|cantante semillas [n pasos] [ref] [st] : trabajos de voz para una parte de una canción
import json,sys,soundfile as sf,numpy as np,os,librosa
B='base/';N="C C# D D# E F F# G G# A A# B".split()
PR=dict(rapero="A clear lead rap vocal by a Black American man from New York with a very deep, raspy, chesty baritone voice, rapping every word with attitude, swagger, strong accents and lively pitch inflection, 90s East Coast boom bap hip hop. Dry, close, up-front male vocal.",
cantante="A clear lead vocal by a mature Black American female soul singer with a warm, rich, full-bodied low alto voice, singing every word clearly with long sustained notes, gospel phrasing, natural vibrato and real emotion. Deep soulful house. Dry, close, up-front female vocal.")
PR['rapero_es']="Una voz de rap clara y en primer plano de un hombre negro con voz muy grave, rasgada y de pecho, que rapea en español cada palabra con actitud, chulería, acentos fuertes y entonación viva, hip hop boom bap de los 90."
def haz(can,partes,quien,sem,n=30,ref=None,st=0,pro=None,g=7.0,pre=0,pos=0):
    j=json.load(open(f'{B}{can}.json'));p=[j['plan'][int(k)] for k in partes];bpm=j['P']['bpm'];s=60/bpm;a=p[0]['at']-pre*s;b=p[-1]['at']+(p[-1]['c']*4+pos)*s;r=2**(st/12)
    x,sr=sf.read(f'{B}{can}.flac',start=max(0,int(a*48000)),stop=int(b*48000),dtype='float32')
    if st:x=librosa.resample(x.T,orig_sr=48000*r,target_sr=48000,res_type='soxr_hq').T
    nm=f"src/{can}-{'_'.join(map(str,partes))}{f'-t{st}' if st else ''}{f'-p{pre}' if pre else ''}.flac";sf.write(nm,x,48000);es=j['l'].get('id')=='es' or can=='5'
    L='\n\n'.join(('[Chorus' if z['coro'] else '[Verse')+(' - rap]' if quien=='rapero' else ']')+'\n'+'\n'.join(z['L']) for z in p)
    out=[]
    for q in sem:
        d=dict(id=f"{quien[0]}{can}-{'_'.join(map(str,partes))}-{q}"+(f't{st}' if st else ''),p=pro or PR[quien+('_es' if es and quien=='rapero' else '')],l=L,d=round(len(x)/48000,2),b=round(bpm*r),k=N[(j['P']['key']+st)%12]+' minor',src=nm,t='lego',tr='vocals',n=n,g=g,s=q,st=st,i='es' if es else 'en')
        if ref:d['ref']=ref
        out.append(d)
    return out
