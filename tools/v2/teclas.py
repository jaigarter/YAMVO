"""teclas.py: cómo se toca el piano aquí. La armonía está escrita (Cm9, Abmaj7…) y de ella leen todos: piano, bajo y fondo.
   Colocar un acorde es buscar, entre todas las posturas posibles de la mano, la que menos se mueve desde la anterior sin que haya dos teclas que se muerdan.
   revisa() para la canción si dos notas que suenan a la vez están a un semitono (o a un semitono y octavas)."""
import itertools
from musicos import *
from musicos import _fino,_midi
import musicos as _m
LB=S+'/v43/lib'
CASA=dict(chicago=('hpC','HPS_PianoC_',.8),detroit=('hpA','HPS_PianoA_',.8),noche=('hpB','HPS_PianoB_',.8),organo=('es','M1 Style Organ ',.8),fm=('es','FM Bass ',.8))
PC=dict(C=0,Db=1,D=2,Eb=3,E=4,F=5,Gb=6,G=7,Ab=8,A=9,Bb=10,B=11)
PC.update({'C#':1,'D#':3,'F#':6,'G#':8,'A#':10})
# de cada acorde, qué notas se pueden tocar (desde la fundamental), de la versión con más color a la más sencilla
TIPO={'m9':[(3,7,10,2),(3,10,2),(3,7,10),(7,10,2)],'m7':[(3,7,10),(3,10,0),(7,10,3)],'m11':[(3,10,5),(3,7,10),(10,3,5,0)],'maj7':[(4,7,11),(4,11,2),(4,7,2),(4,7,0)],'maj9':[(4,7,11,2),(4,11,2),(4,7,2),(4,7,0)],
 '7':[(4,10,7),(4,10,0),(4,7,0),(4,10)],'13':[(4,10,9),(4,10,2),(4,10,7),(4,10)],'7sus':[(5,10,2),(5,10,0),(5,7,10),(5,7,0)],'m6':[(3,7,9),(3,9,0)],'m7b5':[(3,6,10),(6,10,0)]}
def acorde(t):
    m=re.match(r'([A-G][b#]?)(.*)',t);return PC[m[1]],m[2]
muerde=lambda a,b:abs(a-b)in(1,13,25,37)
def postura(ch,ant,mel,lo=50,hi=69,n=None):
    """La mano: tres o cuatro notas juntas, claras, por debajo de la melodía y cerca de donde estaba."""
    r,q=acorde(ch);B=None
    for k,c in enumerate(TIPO[q]):
        if n and len(c)>n:continue
        op=[[m for m in range(lo,hi+1) if m%12==(r+i)%12] for i in c]
        for v in itertools.product(*op):
            v=sorted(v)
            if any(muerde(a,b) for a,b in itertools.combinations(v,2)) or v[-1]-v[0]>15 or any(b-a<(3 if a<55 else 2) for a,b in zip(v,v[1:])):continue
            if any(muerde(a,m) or m-a in(0,) or m-a<2 for a in v for m in mel):continue
            co=(sum(min(abs(a-b) for b in ant) for a in v)+sum(min(abs(a-b) for b in v) for a in ant)*.6 if ant else abs(np.mean(v)-59)*2)+k*3.2+abs(np.mean(v)-59)*.55+(2 if any(b-a==2 for a,b in zip(v,v[1:])) else 0)
            if B is None or co<B[0]:B=(co,v)
    if B is None:raise ValueError(f'no hay postura para {ch} con {mel}')
    return B[1]
def revisa(nombre,L,b16,tol=.6):
    """L: listas de notas (segundo, dura, tecla, fuerza) de todos los que tocan tono."""
    A=sorted((x[0],x[0]+x[1],x[2],k) for k,N in L.items() for x in N);mal=[];t=0
    for i,(a,b,m,k) in enumerate(A):
        for a2,b2,m2,k2 in A[i+1:]:
            if a2>=b:break
            if min(b,b2)-a2>tol*b16:
                t+=1
                if muerde(m,m2):mal.append((round(a2/b16/16,2),m,k,m2,k2))
    if mal:raise ValueError(f'{nombre}: {len(mal)} choques de {t}: {mal[:8]}')
    return t
def pianos(que):
    if que=='yamaha':return[(_midi(os.path.basename(g)),{'3':.26,'5':.4,'7':.55,'10':.78}[re.search(r'v(\d+)\.',g)[1]],g) for g in glob.glob(LIB+'/SalamanderGrandPiano/Samples/*.flac')]
    # los de house: Kurzweil K2600 y Roland XP30 pasados por compresores (MusicRadar, «Classic House Piano»), y el órgano al estilo del M1
    if que in CASA:
        d,p,v=CASA[que];return[(_midi(os.path.basename(g)[len(p):]),v,g) for g in sorted(glob.glob(f'{S}/v45/{d}/{p}*.wav'))]
    if que=='vertical':return[(_midi(os.path.basename(g)),.38 if 'vL' in g else .75,g) for g in glob.glob(LB+'/kw/**/*v[LH].flac',recursive=True)]
class Pianista(Musico):
    """Cada grabación se afina al centésimo antes de tocarla."""
    def __init__(s,que):
        if que=='sala':super().__init__('salon');return
        s.q=que;s.M={};c=f'{LB}/{que}.afina.json';L=pianos(que)
        if not os.path.exists(c):json.dump({os.path.basename(g):_fino(s._lee(g),m) if 33<=m<=92 else 0. for m,_,g in L},open(c,'w'))
        o=json.load(open(c));s.L=[(m+o[os.path.basename(g)],f,g) for m,f,g in L];s.fz=sorted({f for _,f,_ in L})
    def nota(s,m,v,dur,sol=.11):
        """Suena la grabación hecha con esa fuerza; entre una y otra no hay salto porque el volumen es continuo."""
        x=super().nota(m,v,dur,sol);return x
