# La nota de Yamvo: lo que se parece a las referencias y tiene bajo y pegada, menos lo que suena chillón, a videojuego, a campanita o a juguete.
from oido import *
MAL=['shrill high-pitched synth','video game music','bright bell melody','cartoon music','a cheap toy keyboard'];BIEN=['heavy bass and punchy drums','sampled vinyl soul, dusty','warm, deep and dark']
REF=None
def rasgos(e):
    global REF
    if REF is None:
        r=np.load(D+'/../ref.npz');REF=[np.vstack([r[k] for k in r.files]),txt(MAL),txt(BIEN)]
    A,m,b=REF;s=np.sort(e@A.T,1)[:,-3:].mean(1);return np.column_stack([s,-(e@m.T),e@b.T])
P=np.array([1.5,1,1,.6,.6,.6,1,.5,.5])
