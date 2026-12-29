"""elige.py oido.txt [n] : junta lo que dijo el oído de cada toma (tres trozos de cada una) y ordena. Con --obra id=toma… escribe tools/v2/obra.json"""
import sys,re,json,os,collections,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from fichas import ficha
G=collections.defaultdict(list)
for f in sys.argv[1].split(','):
    for l in open(f):
        m=re.match(r'(\w\w\d-\d)-(\d)\S*\s+(-?[\d.]+) \| ([-\d. ]+) \| ([-\d. ]+) \|',l)
        if m:G[m[1]].append([float(m[3])]+[float(x) for x in m[4].split()]+[float(x) for x in m[5].split()])
# gusto | duro niebla hipnot goofy cursi chillon | disfr util compl prod
T={k:np.mean(v,0) for k,v in G.items()}
def nota(k):
    v=T[k];e=k[:2];g=v[0]/(2 if e in('hh','lf') else 1);return .9*(v[7]-7)+.8*(v[10]-7.7)+.9*(v[9]-5.6)+.5*g+(1.2*v[2]+.8*v[1] if e in('ni','du') else 0)-1.1*max(0,v[4]-.25)-1.5*max(0,v[6]-.08)
def dice(k,otras):  # qué le pasó a cada toma, en llano, comparada con sus hermanas
    v=T[k];m=np.mean([T[o] for o in otras],0);D=[(v[9]-m[9],'Más capas y más cosas pasando','Más simple'),((v[7]-m[7])*1.1,'La que más engancha','No engancha igual'),((v[10]-m[10])*1.3,'La que mejor suena','Suena más apagada'),((m[4]-v[4])*4,'La más seria','Le sale un punto de juguete'),((m[6]-v[6])*5,'Sin agudos que molesten','Algún agudo que pincha')];return D
if __name__=='__main__':
    if '--obra' not in sys.argv:
        for k in sorted(T,key=lambda k:(k[:3],-nota(k))):v=T[k];print(k,'nota %+.2f'%nota(k),'gusto %.2f'%v[0],'duro %.2f niebla %.2f goofy %.2f cursi %.2f chillón %.2f'%(v[1],v[2],v[4],v[5],v[6]),'| disfr %.1f compl %.1f prod %.1f'%(v[7],v[9],v[10]))
    else:
        VA={l.split()[0]:int(re.search(r'más largo (\d+)',l)[1]) for l in open(os.environ['VARIA'])} if 'VARIA' in os.environ else {};O=[];EL=sys.argv[sys.argv.index('--obra')+1:];A=json.load(open('tools/v2/ajustes.json')) if os.path.exists('tools/v2/ajustes.json') else {}
        for a in EL:
            H=sorted([k for k in T if k[:3]==a[:3] and (k==a or k not in EL)]);m=dict(ficha(a));K=m.pop('kits');tm=[]
            for k in H:
                D=dice(k,H);d=max(D,key=lambda q:q[0] if k==a else -q[0]);tm.append(dict(id=k,d=d[1] if k==a else 'Se repetía demasiado' if VA.get(k,0)>=40 else d[2],q=[round(float(T[k][q]),2) for q in(7,10,9)],**({'si':1} if k==a else {})))
            O.append(dict(id=a,tomas=tm,kit={'id':K[0]},**m));O[-1].update(A.get(a,{}))
        json.dump(O,open('tools/v2/obra.json','w'),ensure_ascii=False,indent=1);print(len(O),'canciones')
