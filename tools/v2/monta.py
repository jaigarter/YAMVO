"""monta.py [salida] : con las canciones elegidas (tools/v2/obra.json) y lo que dejó arma.py, hace el banco de la V2.
   salida/bank: pistas enteras en mp3 (cada archivo con su clic delante), las tomas que se tiraron, kits e instrumentos elegidos, banco.js y obra.js"""
import hashlib,sys,os,json,re,subprocess,shutil,numpy as np,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
SR=44100;S='/tmp/claude-0/s/762393244951/scratchpad';D=os.environ.get('D',S+'/v40/obra');R=os.path.abspath(os.path.dirname(__file__)+'/../..');SAL=sys.argv[1] if len(sys.argv)>1 else R+'/v2/sal';BK=SAL+'/bank';os.makedirs(BK,exist_ok=True)
META=json.load(open(os.environ.get('M',R+'/tools/v2/obra.json')))
KITS='spu sph bna 909 808 swi jre mic abi so2 sou dus bit h90 ess cng rra rrb rrd dha dhb dhc esc pie pgr mad jmx jak rho nga tr8 odx dmx urb dig main'.split()   # las fichas las deja baterias.py (sin botones mudos ni golpes cortados)
INST='pi3 stb cp8 r77 sui wur pnt fmp chi det kni org igl sha shi jzb ngr azu cjz con ba1 ba3 cb2 mbs mo3 tb1 hnd cs5 emi vbl wsx trm ten tpt fba cba ody s1a pdl sdt nub'.split()   # fuera el 1 de enero de 2027, por desafinados, ruidosos o pobres al medirlos: s09 fai or2 thr fad gru obs sub cmo mb9 mo1 sns tb2 jsu ep3 or1 sno s1f gu1 gu3 mst. El 2 de enero, por tener pocas notas grabadas y otro mejor al lado: par ep1 rlk or5 rus
def lu(x):
    m=x.mean(1);w=SR//2;q=np.array([np.mean(m[i:i+w]**2) for i in range(0,len(m)-w,w)]);q=q[q>q.max()*.01];return round(float(10*np.log10(q.mean()+1e-9)),1)
def mp3(x,f,q):
    c=np.zeros((int(.27*SR),x.shape[1]),'f4');n0=int(.05*SR);c[n0]=.99;y=np.concatenate([c,x,np.zeros((int(.08*SR),x.shape[1]),'f4')]) # el clic va delante, y la música empieza fuera de los 200 ms donde la app lo busca: si no, un bombo en el uno se confunde con él
    import hashlib;h=hashlib.sha256(y.astype('f4').tobytes()+str(q).encode()).hexdigest();s=f'{D}/hechos/{f}.txt';os.makedirs(f'{D}/hechos',exist_ok=True)
    if os.environ.get('YA') and os.path.exists(f'{BK}/{f}') and os.path.exists(s) and open(s).read()==h:return .22   # YA=1: lo que no ha cambiado no se convierte otra vez (se compara el sonido, no el nombre)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','-','-c:a','libmp3lame',*(['-abr','1','-b:a',q] if isinstance(q,str) else ['-q:a',str(q)]),'-compression_level','1',f'{BK}/{f}'],input=y.astype('f4').tobytes(),check=True);open(s,'w').write(h);return .22
def partes(o,m):
    """Cada parte se llama por lo que cambia al llegar: qué entra, qué se va, si sube o si baja."""
    C=[p[0] for p in o['par']]+[o['com']];D_={k:np.array(v) for k,v in o['en'].items()};X=dict(d='batería',b='bajo',p='piano',g='guitarra',o='melodía',v='voz');X.update(m.get('nc') or {});X={k:('las ' if v.endswith('as') or v=='voces' else 'los ' if v.endswith('os') else 'la ' if v.endswith('a') or v=='voz' else 'el ')+v for k,v in X.items()};T_=lambda a,b:10*np.log10(sum(np.mean(10**(np.maximum(-60,v[a:b])/10)) for v in D_.values()));me=lambda k,a,b:max(float(np.mean(D_[k][a:b])),float(np.percentile(D_[k],85))-30)
    R=[[C[0],'Entrada']];t=[T_(a,b) for a,b in zip(C[:-1],C[1:])];cu=int(np.argmax([x if b-a>=4 else -99 for x,a,b in zip(t,C[:-1],C[1:])]))
    for q in range(1,len(C)-1):
        a0,a,b=C[q-1],C[q],C[q+1];d={k:me(k,a,b)-me(k,a0,a) for k in D_};k=max(d,key=lambda z:abs(d[z]));e=t[q]-t[q-1]
        n='Salida' if q==len(C)-2 and o['par'][q][1]=='Salida' else f'Entra {X[k]}' if d[k]>6 else f'Se va {X[k]}' if d[k]<-6 else 'Cumbre' if q==cu else 'Sube' if e>1 else 'Baja' if e<-1 else 'Sigue'
        if n==R[-1][1] and n!='Sigue':n='Sube' if e>0 else 'Baja'   # dos veces lo mismo no dice nada
        if n=='Sigue' and R[-1][1] in('Sigue','Cumbre','Entrada') and a-R[-1][0]<16:continue   # nada cambió: es la misma parte
        R.append([a,n])
    return R
def final(o):
    """Quita los compases mudos del final. Si la toma se corta de golpe, se apaga poco a poco: devuelve cuántos compases dura."""
    t=[max(v[c] for v in o['en'].values()) for c in range(o['com'])];c=max(q for q,v in enumerate(t) if v>-50)+1;f=0 if c<o['com'] or t[-1]<-26 else 8 if o['bpm']<105 else 6
    o['com']=c;o['en']={k:v[:c] for k,v in o['en'].items()};o['par']=[p for p in o['par'] if p[0]<=c-2];return f
def negras(o,m,P):
    """Techno: el bombo va a negras. Si el de la toma va a saltos se cambia por uno grabado, y si no hay rotura se hace: ocho compases sin batería antes de la parte más fuerte."""
    if m['est'] not in('niebla','duro','tecnocasa') or not m.get('kit'):return m.get('kit'),P
    G={round(b) for b,v in o['K'] if abs(b-round(b))<.06 and v>.4};D_=[c for c in range(o['com']) if o['en']['d'][c]>-34];cu=np.mean([(c*4+q in G) for c in D_ for q in range(4)])
    print(o['id'],'bombo a negras en la toma: %d %%'%(cu*100));k=dict(m['kit'],cuatro=1,**({'neg':m['neg']} if 'neg' in m else {})) if cu<.88 or 'neg' in m else m['kit']
    if any(n in('Se va la batería','Respiro') for _,n in P):return k,P
    mu=np.array([10*np.log10(sum(10**(v[c]/10) for q,v in o['en'].items() if q not in 'db')) for c in range(o['com'])]);C=[c for c in range(D_[0]+24,D_[-1]-18) if c%4==0 or c in [p[0] for p in P]]
    if not C or 'cuatro' not in k:return k,P
    b=max(C,key=lambda c:mu[c:c+8].mean()+.6*mu[c-8:c].mean()+(3 if c in [p[0] for p in P] else 0)-abs(c/o['com']-.6)*6);R=[p for p in P if not b-8<=p[0]<=b]+[[b-8,'Respiro'],[b,'Cumbre']];return k,[[c,'Sigue' if n=='Cumbre' and c!=b else n] for c,n in sorted(R)]
L=[];OBRA=[]
def hace(m):
    i=m['id'];o=json.load(open(f'{D}/{i}.json'));lim=o.get('limpia');o['key']=m.get('key',o['key']);fun=0 if lim else final(o);filas=[];en={};on={};mx=dict(m.get('mx',{}));mm=[]
    for k in o['en']:
        x=sf.read(f'{D}/{"limpia" if lim else m.get("dir","pule")}/{i}.{k}.flac',dtype='float32')[0];mm.append(x)
        if k in 'bk':x=x.mean(1,keepdims=True)
        g=.92/np.abs(x).max();e=x.mean(1) if k!='d' or not lim else (x+sf.read(f'{D}/limpia/{i}.k.flac',dtype='float32')[0]).mean(1);h=o['com']*8;n=60/o['bpm']/2*SR if lim else len(e)/h;v=np.array([np.sqrt(np.mean(e[int(q*n):int((q+1)*n)]**2)) for q in range(h)]);v=np.clip((20*np.log10(v/(np.percentile(v,97)+1e-9)+1e-6)+34)/34,0,1)
        on[k]=''.join('0123456789abcdefghijklmnopqrstuvwxyz'[int(round(q*35))] for q in v);f=f'o-{i}-{k}.mp3';at=mp3(x*g,f,dict(k=7,d=6,b=6,p=4,g=5,o=7,s=7,r='48k',v=5)[k] if lim else 4 if k=='b' else 3);d=round(len(x)/SR,4)
        mx[k]=round(float(-20*np.log10(g))+m.get('dv',{}).get(k,0),2);filas.append([f'o.{i}.{k}',f"{m['n']}: {k}",dict(d='bateria',b='bajo',p='piano',g='guitarra',o='sinte',v='voz',k='bombo',s='sinte',r='pad')[k],o['bpm'],0,-1 if k in 'dk' else o['key'],''.join(map(str,o['cr'].get(k,[]))),lu(x*g),f,at,d,'','',''])
    fm=f'{D}/master/{i}.flac'
    if os.path.exists(fm):x=sf.read(fm,dtype='float32')[0];at=mp3(x*min(1,.92/np.abs(x).max()),f'm-{i}.mp3',2);filas.append([f'm.{i}',m['n'],'textura',0,0,-1,'',lu(x),f'm-{i}.mp3',at,round(len(x)/SR,4),'','',''])
    f1=f'{D}/master/{i}_1.flac'   # la primera versión, la que no se aceptó: se guarda para oír la diferencia
    if m.get('cri') and os.path.exists(f1):x1=sf.read(f1,dtype='float32')[0];at=mp3(x1*min(1,.92/np.abs(x1).max()),f'm-{i}-1.mp3',5);filas.append([f'm.{i}.1',m['n']+', la primera','textura',0,0,-1,'',lu(x1),f'm-{i}-1.mp3',at,round(len(x1)/SR,4),'','',''])
    fv=f'{D}/master/{i}.v.flac'   # lo que le falta al máster para llevar voz: va aparte, al mismo volumen, y la app lo enciende o lo apaga
    if os.path.exists(fv):y=sf.read(fv,dtype='float32')[0];at=mp3(y*min(1,.92/np.abs(x).max()),f'mv-{i}.mp3',3);filas.append([f'm.{i}.v',m['n']+', la voz','voz',0,0,-1,'',lu(x),f'mv-{i}.mp3',at,round(len(y)/SR,4),'','',''])
    for q,t in enumerate(m.get('tomas',[])):
        fp=f"{D}/tomas/{t['id']}.flac"
        if os.path.exists(fp):x=sf.read(fp,dtype='float32')[0];at=mp3(x,f't-{i}-{q}.mp3',5);filas.append([f't.{i}.{q}',f"{m['n']}, toma {q+1}",'textura',0,0,-1,'',lu(x),f't-{i}-{q}.mp3',at,round(len(x)/SR,4),'','',''])
    kit,PA=(None,o['par']) if lim else negras(o,m,m.get('par') or partes(o,m));m=dict(m,kit=kit)
    if fun:PA=[p for p in PA if p[0]<o['com']-fun]+[[o['com']-fun,'Se apaga']]
    if kit and kit.get('cuatro'):mx.setdefault('K',-5);mx['b']=round(mx.get('b',0)-2,2)   # bombo delante, bajo un paso atrás
    L.extend(filas);O={k:m[k] for k in('n','est','art','enc','apr','nm','nc','kit','fx','mez','out','pasos','rit','mo','ped','cri') if k in m};O.update(id=i,bpm=o['bpm'],key=o['key'],men=o['men'],com=o['com'],fun=fun,par=PA,en=o['en'],on=on,cr=o['cr'],loops=o['loops'],mx=mx,tomas=[dict(d=t['d'],q=t['q'],**({'si':1} if t.get('si') else {})) for t in m.get('tomas',[])]);mz=f'{D}/{i}.mz.json'
    if os.path.exists(mz):O['mz']=json.load(open(mz))
    O.update(dict(limpia=1,lim=o['lim'],out=o['out']) if lim else {});O.update({k:o[k] for k in 'KCH'} if m.get('kit') or lim else dict(K=[],C=[],H=[]));return O
with ThreadPoolExecutor(3) as ex:OBRA=list(ex.map(hace,META))
for g in json.load(open(R+'/tools/v2/guardadas.json')) if not os.environ.get('M') else []:   # canciones de otra tanda que tienen un sí: se quedan tal cual, con sus archivos de entonces
    for f in {r[8] for r in g['filas']}:shutil.copy(f'{S}/guardadas/{f}',f'{BK}/{f}')
    L.extend(g['filas']);OBRA.insert(g['sitio'],g['obra'])
open(BK+'/obra.js','w').write('/* Generado con tools/v2/monta.py */\nwindow.Y = window.Y || {}; Y.OBRA = '+json.dumps(OBRA,ensure_ascii=False,separators=(',',':'))+';\nY.CREDITOS = '+json.dumps(json.load(open(R+'/tools/v2/creditos.json')),ensure_ascii=False)+';\n')
js=open(R+'/bank/banco.js').read();B=json.loads(subprocess.run(['node','-e',"global.window=global;eval(require('fs').readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(Y.BANCO))",R+'/bank/banco.js'],capture_output=True,text=True,check=True).stdout)
NV=json.load(open(R+'/tools/v2/nuevos.json'));I=sorted([x for x in [x for x in B['I'] if x[0] not in {q[0] for q in NV}]+NV if x[0] in INST],key=lambda x:INST.index(x[0]));K=sorted([x for x in json.load(open(R+'/tools/v2/baterias.json')) if x[0] in KITS],key=lambda x:KITS.index(x[0]));assert len(I)==len(INST) and len(K)==len(KITS);F={z[1] for x in I for z in x[4]}|{p[2] for x in K for p in x[2]}
NF={z[1] for x in NV for z in x[4]}|{p[2] for x in K for p in x[2]}
for f in F|{'separa.bin'}:
    o=f'{R}/bank/{f}';b=f'{BK}/{f}'
    if f.startswith('i-') and '1m' not in f and '2m' not in f and '3m' not in f and os.path.getsize(o)>7e5:   # instrumentos en estéreo muy largos: de V0 a V2, que no se distingue, para que quepan más canciones (el original se queda en bank/)
        h=hashlib.sha256(open(o,'rb').read()).hexdigest()+'V2';c=f'{D}/hechos/{f}';os.makedirs(f'{D}/hechos',exist_ok=True)
        if not os.path.exists(c) or open(c+'.txt').read()!=h:subprocess.run(['ffmpeg','-v','error','-y','-i',o,'-c:a','libmp3lame','-q:a','2','-compression_level','1',c],check=True);open(c+'.txt','w').write(h)
        o=c if os.path.getsize(c)<.93*os.path.getsize(o) else o
    if not os.path.exists(b) or os.path.getsize(b)!=os.path.getsize(o) or f in NF:shutil.copy(o,b)
open(BK+'/banco.js','w').write('window.Y = window.Y || {}; Y.BANCO = '+json.dumps(dict(packs=[['o','Pistas',''],['m','Discos',''],['t','Tomas','']],L=L,I=I,D=K,V={},T=[]),ensure_ascii=False,separators=(',',':'))+';\n')
hay={r[8] for r in L}|F|{'separa.bin','obra.js','banco.js'}
for f in os.listdir(BK):
    if f not in hay:os.remove(f'{BK}/{f}')  # de una vuelta anterior de este mismo programa
peso=lambda P:sum(os.path.getsize(f'{BK}/{f}') for f in os.listdir(BK) if f.startswith(P))/1e6
print('canciones',len(OBRA),'| pistas %.1f'%peso('o-'),'discos %.1f'%peso('m-'),'tomas %.1f'%peso('t-'),'total %.1f MB'%peso(''))
