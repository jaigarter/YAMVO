"""motores.py: los cuatro universos de Yamvo. Cada uno tiene su tempo, sus discos, sus baterías, su baile y su vara de medir, y no se prestan nada.
   with motor('soul'): … : si una canción coge algo de otro universo o se sale de tempo, se para con un error. No es una etiqueta: es una valla."""
import contextlib
M=dict(
 soul=dict(n='Yamvo Soul',d='Hip hop, jazz rap, boom bap y soul sampleado. Baterías con polvo.',bpm=(88,100),sw=(.55,.66),disco=('ua','rh','pn','hn','gt','sl','fl','br'),kit='so2 sou dus bit cha vin sua jre jmx h90 dhb ess man rho'.split(),
   es='underground 1990s east coast boom bap hip hop beat with dusty drums and a chopped soul jazz sample',no='generic royalty-free lo-fi background music, cheerful and clean'),
 groove=dict(n='Yamvo Groove',d='Deep house y garage. Bajos con goma, mucho baile y percusión.',bpm=(122,130),sw=(.54,.64),disco=('ub','gn','kv','cs','br'),kit='909 jak dha dhb dhc rrb jmx vin rho 808 sua man sha'.split(),
   es='underground deep house and garage house record with a swinging groove and a funky bassline',no='generic commercial EDM house, happy and predictable'),
 textures=dict(n='Yamvo Textures',d='Lofi y experimento. Cinta gastada, samples raros y atmósfera.',bpm=(70,100),sw=(.50,.60),disco=('uc','fd','br'),kit='dus so2 jre vin sua man urb bal dig moo'.split(),
   es='experimental lo-fi beat with strange degraded tape samples, deep atmosphere and dusty drums',no='generic relaxing study music, pleasant and clean'),
 industrial=dict(n='Yamvo Industrial',d='Techno house duro. Bajo agresivo, metal e hipnosis.',bpm=(130,145),sw=(.50,.57),disco=('ud',),kit='909 jmx jak rra rrb rrd h90 dhc sua 808'.split(),
   es='underground industrial warehouse techno with distorted percussion and an aggressive hypnotic bassline',no='generic festival EDM with a cheerful melody and a predictable drop'))
# lo que había antes de los universos, en el suyo
DE=dict(hiphop='soul',lofi='textures',house='groove',deep='groove',garage='groove',tecnocasa='industrial',niebla='industrial',duro='industrial')
_ya=[None]
def pide(que,id_):
    """La valla: la llaman los discos y los kits cada vez que se usan."""
    m=_ya[0]
    if not m:return
    ok=id_.startswith(M[m]['disco']) if que=='disco' else id_ in M[m]['kit']
    if not ok:raise ValueError(f"{que} «{id_}» no es del universo {M[m]['n']}")
@contextlib.contextmanager
def motor(m,bpm,sw=None):
    a,b=M[m]['bpm'];assert a-.5<=bpm<=b+.5,f"{bpm} BPM se sale de {M[m]['n']} ({a}-{b})"
    if sw is not None:assert M[m]['sw'][0]-1e-6<=sw<=M[m]['sw'][1]+1e-6,f"ese baile ({sw}) no es de {M[m]['n']}"
    _ya[0]=m
    try:yield M[m]
    finally:_ya[0]=None
