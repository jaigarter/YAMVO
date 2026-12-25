#!/usr/bin/env python3
"""Mide cada archivo de los packs bajados (duración, tempo, tono, nivel). Uso, desde la carpeta de los packs: python3 cata.py PACK…"""
import os,re,json,sys,wave,struct
import numpy as np, soundfile as sf
from multiprocessing import Pool
R=[('voz',r'vox|vocal|voice|adlib|ad-lib|acapel|sing|choir|phrase'),
('bajo',r'bass(?!drum)|\bsub|b-?line|808_|slapbs|\bbs\d'),
('golpe-bombo',r'\bkick|_kick|kik|bdrum|\bbd\b|_bd|bass ?drum|bdr'),('golpe-caja',r'snare|snr|\bsd\b|_sd|rim|sidestk|sstick'),('golpe-palma',r'clap|clp|snap'),
('golpe-charles',r'hat|hh|clhat|ohat|opht'),('golpe-plato',r'crash|ride|cym|splash|china|gong'),('golpe-tom',r'tom'),
('perc',r'perc|conga|bongo|shaker|shkr|tamb|cowbell|cabasa|clave|guiro|agogo|triang|maraca|timbal|djemb|tabla|wood|block|udu|cajon'),
('bateria',r'beat|drum|break|groove|kit|brk|tops|fill|loop kit'),
('piano',r'piano|pno'),('rhodes',r'rhod|epiano|e-?pno|elpiano|wurl|clav|keys|fmpiano|elekt'),('organo',r'organ|hammond|b3'),
('guitarra',r'guit|gtr|wah|strat|tele|acou'),('metal',r'brass|horn|sax|trump|tromb|flute|flt'),('cuerdas',r'string|orch|violin|cello|pizz'),
('acorde',r'chord|chrd|stab'),('pad',r'pad|atmos|texture|drone|ambien|swoosh'),('efecto',r'fx|sweep|riser|noise|impact|effect|scratch|vinyl|crackle|hit|drop|uplift|downlift|reverse|zap|laser'),
('sinte',r'synth|lead|arp|seq|pluck|moog|line|riff|acid|303|101|mini|juno|poly|melod|hook|loop')]
def role(f,d):
    n=re.sub(r'[\d#]+',' ',os.path.basename(f).lower()); 
    for s in (n,os.path.basename(os.path.dirname(f)).lower(),f.lower()):
        for k,r in R:
            if re.search(r,s): return k
    return '?'
def one(f):
    try: x,sr=sf.read(f,dtype='float32',always_2d=True)
    except Exception as e: return None
    if len(x)<200: return None
    m=x.mean(1);d=len(x)/sr;pk=float(np.abs(x).max());
    if pk<1e-3: return None
    rms=float(np.sqrt((m**2).mean()));side=float(np.sqrt((((x[:,0]-x[:,-1])/2)**2).mean()))
    n=os.path.basename(f);b=None
    for s in (n,f):
        q=re.search(r'(\d{2,3}) ?bpm',s,re.I)
        if q: b=int(q[1]);break
    if not b:
        q=re.search(r'(?<!\d)(\d{2,3})(?!\d)',re.sub(r'(TR-?|SH-?|[-_ ](?=\d{2}\.wav))','',n))
        if q and 65<=int(q[1])<=180: b=int(q[1])
    q=re.search(r'(?<=[\d_\-\] ])([A-G](?:#|b)?)(min|maj|m)?(?=[-_ .(]|$)',n[:-4]+' ')
    k=(q[1]+('m' if q[2] in('min','m') else '')) if q else None
    beats=d*b/60 if b else 0
    sp=np.abs(np.fft.rfft(m[:sr*8]*np.hanning(len(m[:sr*8]))))**2;fr=np.fft.rfftfreq(len(m[:sr*8]),1/sr);c=np.cumsum(sp);hi=float(fr[np.searchsorted(c,c[-1]*.999)]) if c[-1]>0 else 0
    clip=int((np.abs(x)>=.9999).sum());i=int(np.argmax(np.abs(m)>pk*.05))/sr
    return dict(f=f,r=role(f,d),d=round(d,3),sr=sr,ch=x.shape[1],bpm=b,key=k,beats=round(beats,2),pk=round(pk,3),rms=round(20*np.log10(rms+1e-9),1),side=round(20*np.log10(side+1e-9),1),hi=round(hi),clip=clip,on=round(i,4))
if __name__=='__main__':
    p=sys.argv[1:] or sorted(d for d in os.listdir('mr') if os.path.isdir('mr/'+d) and os.path.exists(f'mr/{d}/.ok'))
    os.makedirs('cat',exist_ok=True)
    with Pool(4) as P:
        for k in p:
            o=f'cat/{k}.json'
            if os.path.exists(o): continue
            F=[os.path.join(a,f) for a,_,g in os.walk('mr/'+k) for f in g if re.search(r'\.(wav|aif|aiff|flac)$',f,re.I) and not f.startswith('._')]
            json.dump([x for x in P.map(one,F,8) if x],open(o,'w'))
