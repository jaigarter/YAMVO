# python cata.py carpeta : el oído puntúa cada trozo y da la mezcla por bandas
import sys;sys.path.insert(0,'oido');from gusto import *
import glob
z=np.load('oido/escala.npz');Fs=[f for d in sys.argv[1:] for f in sorted(glob.glob(d+'/*.flac'))]+['vot/'+k for k in os.listdir('vot') if 0]
Q=['hard techno with a pounding distorted kick drum','foggy hazy atmospheric melody','dark hypnotic deep techno','goofy silly music','cheesy trance','shrill high-pitched synth']
X=[ventanas(lee(f),1)[0] for f in Fs];E=emb(X);A=nota(X);g=((rasgos(E)-z['mu'])/z['sd'])@P/P.sum();T=E@txt(Q).T
print('gusto | duro niebla hipnot goofy cursi chillon | disfr util compl prod | sub gra bajo mbaj med alto aire dB')
for f,x,a,v,t in zip(Fs,X,A,g,T):
    s=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2;h=np.fft.rfftfreq(len(x),1/48000);b=[10*np.log10(s[(h>=l)&(h<u)].sum()/s.sum()+1e-9) for l,u in((20,60),(60,120),(120,300),(300,800),(800,2500),(2500,6000),(6000,16000))]
    print(os.path.basename(f)[:-7][:16].ljust(16),f'{v:5.2f} |',*(f'{q:.2f}' for q in t),'|',*(f'{q:.1f}' for q in a),'|',*(f'{q:4.0f}' for q in b))
