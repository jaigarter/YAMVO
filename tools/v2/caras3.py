"""caras3.py : las portadas de las canciones hechas con discos (cortes.py). Trece maneras distintas de dibujar; las usa portadas.py."""
from portadas import *
def papel(c='#efe6d2',k=.07,s=4):return np.ones((T,T,3),'f4')*hx(c)*(1-k/2+k*nube(X*60,Y*60,s,3)+.03*nube(X*3,Y*3,s+5,4)-.015)[...,None]
def estampa(A,m,c,k=.0,g=150,s=3):
    """Una tinta sobre papel: cubre casi todo y deja ver el grano."""
    ga=nube(X*g,Y*g,s,3)+.22*nube(X*4,Y*4,s+5,4);return mez(A,A*hx(c),np.clip(m,0,1)*ss(.26,.40,ga+k))
def redondo(x,y,w,h,r):q=np.hypot(np.maximum(np.abs(x)-w+r,0),np.maximum(np.abs(y)-h+r,0))+np.minimum(np.maximum(np.abs(x)-w+r,np.abs(y)-h+r),0)-r;return q
def texto(t,f,tam,x,y,m=2,an='mm',giro=0):
    from PIL import ImageFont;i,d=lienzo(m);d.text((T*m*x,T*m*y),t,fill=255,font=ImageFont.truetype(f,int(tam*T*m)),anchor=an)
    return baja(i.rotate(giro,Image.BICUBIC,center=(T*m*x,T*m*y)) if giro else i)
FT='/mnt/skills/examples/canvas-design/canvas-fonts/'
def sn1(): # Portal 41: ladrillo de noche y una bombilla
    h,w=.030,.092;f=np.floor(Y/h);u=X/w+.5*(f%2)+.013*(nube(X*9,Y*9,3,2)-.5);c=np.floor(u);dx=np.minimum(u%1,1-u%1)*w;dy=np.minimum((Y/h)%1,1-(Y/h)%1)*h;la=ss(.0012,.0032,np.minimum(dx,dy)+.0016*(nube(X*140,Y*140,2,3)-.5));r=np.vectorize(lambda a:(math.sin(a*12.9898)*43758.5453)%1)
    t=((np.sin(c*12.9898+f*78.233)*43758.5453)%1).astype('f4');b=np.array([.34,.125,.085])*(.62+.62*t)[...,None]+np.array([.05,.03,.0])*((t*7)%1)[...,None];tx=.72+.5*nube(X*120,Y*120,7,4);A=np.where(la[...,None]>.5,b*tx[...,None],np.array([.17,.155,.14])*tx[...,None])
    H=la*.7+.4*nube(X*160,Y*160,9,3);lx,ly=.5,.215;d=np.hypot(X-lx,(Y-ly)*1.0);gy,gx=np.gradient(gf(H,.8)*T/900);n=np.clip(1+((X-lx)*-gx+(Y-ly)*-gy)/(d+.05)*1.5,.3,1.9);L=.05+2.6*np.exp(-(d/.30)**1.25)*n
    A=A*L[...,None]*np.array([1.16,.92,.56]);pu=redondo(X-.5,Y-.76,.155,.44,.0);ma=(pu<.022)&(pu>0);A=np.where(ma[...,None],np.array([.22,.20,.17])*(.05+1.5*np.exp(-(d/.34)**1.3))[...,None]*np.array([1.15,.94,.62]),A)
    v=redondo(np.abs(X-.5)-.074,Y-.70,.058,.27,.004);p=pu<0;ho=np.array([.028,.075,.062]);A=np.where(p[...,None],ho*(.12+2.1*np.exp(-(d/.40)**1.5))[...,None]*(1+.12*(nube(X*8,Y*120,4,3)-.5))[...,None],A);cr=p&(v<0);nb=nube(X*30,Y*22,14,3);A=np.where(cr[...,None],np.array([.85,.52,.20])*(.05+.34*ss(.95,.40,Y)*(.55+.9*nb))[...,None],A);A=np.where((p&(np.abs(v)<.004))[...,None],np.array([.30,.24,.15])*np.exp(-(d/.5))[...,None],A)
    pl=redondo(X-.5,Y-.292,.052,.030,.006);A=np.where((pl<0)[...,None],np.array([.92,.86,.70])*(.98-.35*(Y-.262)/.06)[...,None],A);A=mez(A,np.array([.05,.045,.05]),texto('41',FT+'BigShoulders-Bold.ttf',.056,.5,.291));bu=np.hypot(X-lx,Y-ly);A=np.where((bu<.0165)[...,None],np.array([3.,2.5,1.6]),A);A=np.where(((np.abs(X-lx)<.0085)&(Y<ly-.012)&(Y>ly-.036))[...,None],np.array([.08,.07,.06]),A);A+=(np.exp(-(bu/.055)**1.0)*.55)[...,None]*np.array([1.,.72,.36]);return grano(halo(A/(1+.25*A),.75,18,.5),.05)
def st1(): # La vuelta larga: tres vueltas contra cuatro esquinas, linóleo
    A=papel('#f0e4c6');x,y=X-.5,Y-.5;r=np.hypot(x,y);a=np.arctan2(y,x);c4=np.maximum(np.abs(x),np.abs(y));k=.5+.5*np.sin(r*9);q=r*(1-.55*ss(.08,.48,r))+c4*(.55*ss(.08,.48,r));u=(q/.052-3*a/(2*math.pi));gu=nube(X*70+Y*18,Y*70-X*18,5,3);b=np.abs(u%1-.5)*2+.24*(gu-.5);on=ss(.40,.46,b)*(q<.452)*(q>.032);tz=np.floor(u)%3
    for i,c in enumerate(('#d8371f','#15402f','#1a1612')):A=estampa(A,on*(tz==i),c,.10,170,3+i)
    p=np.minimum(1,(r<.020)*1.);A=estampa(A,p,'#1a1612',.2);return grano(A,.022)
def sp1(): # Los de la esquina: tres campanas de metal, de frente
    A=np.ones((T,T,3),'f4')*np.array([.115,.016,.02])*(1.25-.8*np.hypot(X-.4,Y-.4))[...,None];A*=(1+.20*(nube(X*3,Y*3,2,5)-.5))[...,None]
    for cx,cy,R_,g in((.70,.26,.20,.4),(.245,.42,.265,-.5),(.635,.735,.33,.15)):
        sx,sy=X-cx-.035,Y-cy-.055;so=ss(R_*1.22,R_*.72,np.hypot(sx,sy));A*=(1-.8*so)[...,None];x,y=X-cx,Y-cy;r=np.hypot(x,y)/R_;an=np.arctan2(y,x);t=np.clip(r,0,1);hu=t**.42;per=1/(.16+t*1.05);b=0
        for p,w,q in((-2.2+g,5.,1.05),(.75+g,9.,.75),(2.35+g,14.,.35),(-.6+g,22.,.30)):b=b+q*np.exp(-(np.abs(((an-p+math.pi)%(2*math.pi))-math.pi)*w*.30)**2)
        l=(.10+b*(.35+.65*t))*ss(.05,.42,t)+.55*np.exp(-((t-.955)/.018)**2)*(.35+b)+.16*np.exp(-((t-.60)/.10)**2)*(.4+b);l*=(1+.05*np.sin(t*150));m=tinta(np.clip(l,0,1.25)/1.25,[(0,'#120502'),(.18,'#4a1d06'),(.42,'#b06a17'),(.66,'#f0bb4e'),(.85,'#ffe9ab'),(1,'#fffdf2')]);A=mez(A,m,ss(1.004,.996,r));gol=ss(.17,.05,r);A=mez(A,np.array([.012,.004,.003]),gol)
    return grano(halo(A,.8,14,.4),.036)
def sp2(): # Hasta luego, barrio: lo que se ve por la ventanilla cuando arranca
    r=np.random.default_rng(41);A=tinta(np.clip(Y*1.25,0,1),[(0,'#140f2b'),(.35,'#3b2257'),(.62,'#a8456a'),(.80,'#f0865c'),(1,'#ffd08a')])
    sk=np.zeros((T,T),'f4');yy=Y[:,0]
    for cap,(b0,am,c,fl) in enumerate(((.66,.17,'#2a1a45',16),(.76,.22,'#160e2b',34),(.92,.20,'#07060f',90))):
        w=int(T*1.6);h=np.zeros(w);p=0
        while p<w:
            a=int(r.integers(40,150)*(1+cap*.5));h[p:p+a]=b0-am*r.random()**1.4;p+=a
        h=h[200:200+T];m=(Y>h[None,:]).astype('f4');win=np.zeros((T,T),'f4');s=17+cap*9
        for i in range(0,T,s):
            for j in range(int(T*.35),T,int(s*1.35)):
                if r.random()<(.30,.23,.10)[cap] and j/T>h[min(T-1,i)]+.02:win[j:j+int(s*.45),i:i+int(s*.42)]=.4+.6*r.random()
        k=np.ones(fl)/fl;from scipy.ndimage import uniform_filter1d as uf;m=uf(m,fl,1);win=uf(win,fl,1)*(1+cap*.7);A=mez(A,hx(c),m);A+=win[...,None]*m[...,None]*np.array([1.5,1.05,.52])
    for _ in range(9):yl=.80+.17*r.random();x0=r.random();l=.15+.5*r.random();A+=(np.exp(-((Y-yl)/.0028)**2)*ss(0,.1,X-x0)*ss(l,l-.1,X-x0))[...,None]*(np.array([1.3,.75,.3]) if r.random()<.6 else np.array([.9,.25,.22]))*.8
    q=redondo(X-.5,Y-.5,.435,.40,.09);A=mez(A*.0+np.array([.030,.032,.038])*(1.5-Y)[...,None],A,ss(.002,-.002,q));A+=(np.exp(-((q-.008)/.006)**2)*(.10+.30*(1-Y)))[...,None]*np.array([.75,.8,.9]);re=ss(.03,.0,np.abs((X-Y*.35)-.42))*.05+ss(.012,.0,np.abs((X-Y*.35)-.50))*.045;A+=(re*(q<0))[...,None];return grano(halo(A,.85,12,.4),.04)
def sy1(): # Tres esquinas: plano del barrio, en tres tintas que no casan
    A=papel('#f3ecd9');x,y=X-.5,Y-.5;c,s=math.cos(.32),math.sin(.32);u,v=x*c+y*s,-x*s+y*c
    f=lambda a,p:np.abs(((a/p+.5)%1)-.5)*p;ca=np.minimum(np.minimum(f(u,.118)-.0085,f(v,.082)-.0075),np.minimum(np.abs(u*.80+v*.60-.05)-.020,np.abs(u*-.35+v*.94-.13)-.016));mz=ca>0;iu,iv=np.floor(u/.118+.5),np.floor(v/.082+.5);lado=(u*.80+v*.60-.05)>0;h=((np.sin(iu*12.9+iv*78.2+lado*37.7)*43758.5)%1);tr=(np.abs(u*.80+v*.60-.05)<.075)
    lot=np.minimum(f(u+iu*.01,.0197)-.0011,f(v,.041)-.0011)>0;des=lambda M,dx,dy:np.roll(np.roll(M,int(dx*T),1),int(dy*T),0)
    A=estampa(A,des(gf((mz&(h<.42)).astype('f4'),.7),.004,.003),'#ffd23f',.12,160,3);A=estampa(A,des(gf((mz&(h>.60)&lot).astype('f4'),.6),-.004,.002),'#ff5b6e',.10,170,4);A=estampa(A,des(gf((mz&(h>.30)&(h<.68)).astype('f4'),.6)*(np.sin((u+v)*620)>.0),.002,-.004),'#0e7c86',.12,190,5);A=estampa(A,gf((mz&(ca<.0016)).astype('f4'),.6),'#123a5a',.2,200,6)
    for a,b in((-.060,.076),(.185,-.030),(.02,-.232)):
        px,py=a*c-b*s,a*s+b*c;r=np.hypot(x-px,y-py);A=np.where((r<.050)[...,None],papel('#f3ecd9'),A);A=estampa(A,ss(.047,.044,r)*ss(.018,.021,r),'#e2263c',.3,180,7)
    return grano(A,.02)
def sy2(): # Llueve en el toldo
    a=-.16;u=X+(Y-.5)*a+.010*np.sin(Y*9+X*4);on=.5+.5*np.cos(u/.158*2*math.pi);t=ss(.47,.53,on);fo=.55+.45*np.sin((Y+.05*np.sin(X*7))*math.pi*1.05+.4);pl=nube(X*2.2,Y*5,4,4);A=mez(np.ones((T,T,3),'f4')*np.array([.055,.27,.17]),np.array([.86,.83,.70]),t);te=.94+.06*np.sin(X*T*1.3)*np.sin(Y*T*1.3);A*=((.36+.62*fo)*(.75+.5*pl)*te)[...,None]
    r=np.random.default_rng(6);H=np.zeros((T,T),'f4');M=np.zeros((T,T),'f4')
    for _ in range(620):
        cx,cy=r.random()*T,r.random()*T;ra=T*(.0022+.0125*r.random()**4);x0,x1,y0,y1=int(max(0,cx-ra*2)),int(min(T,cx+ra*2)),int(max(0,cy-ra*3)),int(min(T,cy+ra*2))
        if x1-x0<3 or y1-y0<3:continue
        xx,yy=X[y0:y1,x0:x1]*T-cx,Y[y0:y1,x0:x1]*T-cy;d=np.hypot(xx*(1+.25*(yy<0)*(-yy/ra)),yy*(.86))/ra;h=np.sqrt(np.clip(1-d*d,0,1))*ra;q=h>H[y0:y1,x0:x1];H[y0:y1,x0:x1]=np.where(q,h,H[y0:y1,x0:x1]);M[y0:y1,x0:x1]=np.maximum(M[y0:y1,x0:x1],ss(1.02,.90,d))
    for _ in range(16):
        x0=r.random();y0=r.random()*.7;l=.12+.35*r.random();w=.0022+.0022*r.random();px=x0+.006*np.sin(Y*30+x0*90);d=np.abs(X-px)/w;q=(Y>y0)&(Y<y0+l);h=np.sqrt(np.clip(1-d*d,0,1))*w*T*.7*q;H=np.maximum(H,h);M=np.maximum(M,ss(1.,.7,d)*q)
    gy,gx=np.gradient(gf(H,.7));dx=-gx*9;dy=-gy*9;B=np.stack([mc(A[...,i],[Y*T+dy*M*1.6,X*T+dx*M*1.6],order=1,mode='nearest') for i in range(3)],-1);n=np.stack([-gx,-gy,np.ones_like(gx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);l=v3(-.5,-.75,.55);l/=np.linalg.norm(l);sp=np.clip((n*l).sum(-1),0,1)**26;so=gf(np.roll(np.roll(M,4,0),3,1),2.2);A=A*(1-.45*so*(1-M))[...,None];A=mez(A,B*1.12,M);A+=(sp*M*.95)[...,None]*np.array([.92,1.,1.]);A*=(1.05-.55*np.hypot(X-.45,Y-.42)**1.5)[...,None];return grano(A,.03)
def sg1(): # Avenida B: los registros de un órgano, cada uno a su altura
    A=np.ones((T,T,3),'f4')*np.array([.17,.062,.028]);ve=nube(X*2.4+Y*.3,Y*46,5,5);A*=(.45+1.15*ve)[...,None]*(1.2-.6*Y)[...,None]
    n=9;L=[.62,.80,.36,.70,.50,.28,.57,.40,.74];C=['#5c2413','#5c2413','#efe8d6','#efe8d6','#17130f','#efe8d6','#17130f','#17130f','#efe8d6'];w=.043
    for i in range(n):
        cx=.5+(i-4)*.0985;yb=L[i]+.09;x=X-cx;ra=ss(.0165,.0145,np.abs(x))*(Y<yb-.03);A*=(1-.55*ss(.050,.0,np.abs(x-.020))*(Y<yb+.055)*(Y>-.1))[...,None];me=.20+.75*np.exp(-((x+.006)/.0050)**2)+.18*np.exp(-((x-.008)/.004)**2);A=mez(A,np.stack([me*.92,me*.90,me*.84],-1),ra);tk=ra*(np.abs(((Y/.0365)%1)-.5)>.46)*(Y<yb-.05);A*=(1-.55*tk)[...,None]
        q=redondo(x,Y-yb,w,.058,.022);z=np.sqrt(np.clip(1-(x/w)**2*.96,0,1));lu_=.30+.55*z+.65*np.exp(-((x+.018)/.0085)**2)*ss(.0,-.02,q)*ss(.055,.035,np.abs(Y-yb));lu_*=.78+.32*np.clip((yb-Y)/.058,-1,1);A=mez(A,(hx(C[i])*lu_[...,None]*1.12+(.12*np.exp(-((x+.018)/.007)**2)*ss(.05,.03,np.abs(Y-yb)))[...,None]),ss(.0012,-.0012,q))
    A*=(1.08-.7*np.hypot(X-.45,Y-.5)**2)[...,None];return grano(halo(A,.85,10,.35),.03)
def sg2(): # Domingo entero: el sol por la persiana
    A=np.ones((T,T,3),'f4')*np.array([.80,.40,.235]);A*=(.90+.14*nube(X*5,Y*5,3,5)+.05*nube(X*160,Y*160,4,2))[...,None];x,y=X-.5,Y-.5;c,s=math.cos(-.20),math.sin(-.20);u,v=x*c+y*s+.18*y,-x*s+y*c
    q=redondo(u+.03,v,.335,.405,.0);r=(v/.0435);ba=np.abs((r%1)-.5)*2;d=.10+.22*ss(-.4,.45,v+u*.2);l=ss(.50-d,.50+d,ba)*ss(.005+.012*(v+.5),-.005-.012*(v+.5),q);l*=1-.9*ss(.0075,.0045,np.abs(u+.03));ho=np.zeros((T,T),'f4')
    for k,(a,L_,b) in enumerate(((-1.95,.50,.20),(-1.55,.56,-.10),(-1.15,.47,-.25),(-2.35,.44,.35),(-.75,.36,-.4),(-2.8,.33,.5))):
        t=np.linspace(0,1,70)
        for z in t:
            px=.27+math.cos(a+b*z)*L_*z;py=.60+math.sin(a+b*z)*L_*z
            for sg in(1,-1):
                if z<.12:continue
                an=a+b*z+sg*(1.05-.35*z);le=.135*math.sin(math.pi*min(1,z*.92+.06))**.8;dx,dy=u-px,v-py;al=dx*math.cos(an)+dy*math.sin(an);pe=-dx*math.sin(an)+dy*math.cos(an);w=.0042*np.clip(1-al/le,0,1)**.6;ho=np.maximum(ho,(np.abs(pe)<w)*(al>0)*(al<le))
    ho=gf(ho,3.2);l=l*(1-.96*np.clip(ho*1.25,0,1));l=gf(l,1.2);A=A*(np.array([.30,.24,.36])+(l*1.0)[...,None]*np.array([1.05,1.02,.78]));A+=(gf(l,40)*.06)[...,None]*np.array([1.,.7,.4]);return grano(halo(A,.8,20,.35),.032)
def sk1(): # Ventanas abajo: lo que queda atrás, en el retrovisor
    from scipy.ndimage import uniform_filter1d as uf;A=tinta(np.clip(Y+.10*(nube(X*2,Y*8,3,4)-.5),0,1),[(0,'#12304a'),(.30,'#2f6d82'),(.47,'#d9a066'),(.52,'#5a4326'),(1,'#1d160d')]);r=np.random.default_rng(3);n=nube(X*1.2,Y*70,8,4);A*=(.78+.45*n)[...,None];A=uf(A,70,axis=1)
    x,y=X-.50,Y-.50;c,s=math.cos(-.07),math.sin(-.07);u,v=x*c+y*s,-x*s+y*c;q=redondo(u-.03*v,v*(1+.10*u),.375,.235,.13);so=ss(.09,-.02,redondo(u-.02,v-.035,.375,.235,.13));A*=(1-.6*so)[...,None]
    a,b=u/.375,v/.235;sun=np.hypot(a-.30,(b-.02)*.63);cie=tinta(np.clip((b+1)/1.10,0,1),[(0,'#27153f'),(.35,'#8a2f5e'),(.62,'#f0603c'),(.86,'#ffb84a'),(1,'#ffe9a0')]);cie+=(np.exp(-(sun/.23)**1.4)*.55)[...,None]*np.array([1.,.8,.4]);cie=np.where((sun<.125)[...,None],np.array([1.5,1.35,.95]),cie);hz=.10+.035*np.sin(a*7)*.4+.05*nube(a*3+5,a*0+1,4,4);ti=b>hz;pr=np.clip((b-hz)/.95,1e-3,1);W=(a-.18-(-.30)*pr)/(pr*.95+.004);ro=np.abs(W)<.62;tie=np.array([.16,.062,.07])*(.6+.8*nube(a*6/np.clip(pr,.05,1),1/pr*.6,5,3))[...,None];tie=np.where(ro[...,None],np.array([.135,.085,.105])*(1.2-.5*pr)[...,None],tie);dis=(np.abs(W)<.022)&(((np.log(pr+.02)*3.2)%1)<.55);bl=(np.abs(np.abs(W)-.56)<.014);tie=np.where((dis|bl)[...,None],np.array([1.,.72,.42]),tie);tie+=(np.exp(-pr*9)*.55)[...,None]*np.array([1.,.45,.22]);E=np.where(ti[...,None],tie,cie)
    A=mez(A,np.array([.030,.030,.036])*(1.6-1.1*(v/.25))[...,None],ss(.030,.027,q));A+=(np.exp(-((q-.0255)/.0028)**2)*ss(.1,-.25,v))[...,None]*.40;A=mez(A,E,ss(.0008,-.0012,q));A+=(np.exp(-((q+.004)/.004)**2)*.25)[...,None]*np.array([.7,.6,.7]);return grano(halo(A,.88,16,.4),.034)
def sk2(): # Costa de noche: la luna rota en el agua
    hz=.40;A=tinta(np.clip(Y/hz,0,1),[(0,'#04101c'),(.6,'#0a2a3b'),(1,'#1a5560')]);lx,ly=.60,.205;d=np.hypot(X-lx,Y-ly);A+=(np.exp(-(d/.16)**1.1)*.30)[...,None]*np.array([.9,1.,.86]);cr=nube(X*16+3,Y*16,5,5);A=np.where((d<.078)[...,None],np.array([1.02,.98,.82])*(.80+.32*cr)[...,None]*ss(.0785,.0765,d)[...,None]+A*(1-ss(.0785,.0765,d))[...,None],A)
    p=np.clip((Y-hz)/(1-hz),1e-4,1);z=1/(p+.035);on=nube((X-.5)*z*2.6+7,z*4.2,3,5);on2=nube((X-.5)*z*11,z*17+2,6,4);w=.030+.30*p**1.15;env=np.exp(-((X-lx+.05*p)/w)**2);v=on*.62+on2*.38;cor=ss(.64-.24*env,.68-.24*env,v)*env;agua=tinta(np.clip(p*1.1+.35*(v-.5),0,1),[(0,'#16474f'),(.25,'#0a2b38'),(1,'#030b14')]);agua=agua+(cor*(1.15-.35*p))[...,None]*np.array([1.,.95,.76]);agua+=(ss(.60,.75,v)*.045)[...,None]*np.array([.5,.9,1.]);A=np.where((Y>hz)[...,None],agua,A)
    cb=.40-.055*ss(.36,.0,X)*(.6+.8*nube(X*7,X*0,9,5));A=np.where(((Y>cb)&(Y<hz+.0025)&(X<.36))[...,None],np.array([.008,.018,.026]),A)
    for a,b,c,k in((.055,.378,'#ffb35c',1.),(.108,.386,'#ffd9a0',.7),(.142,.382,'#ff9a4a',.9),(.21,.392,'#ffcf8a',.7),(.262,.394,'#ff8f56',.6)):e=np.hypot(X-a,Y-b);A+=(np.exp(-(e/.0032)**2)*1.6*k+np.exp(-(e/.016)**1.2)*.22*k)[...,None]*hx(c);A+=(np.exp(-((X-a)/(.004+.012*p))**2)*(Y>hz)*np.exp(-p*7)*ss(.40,.62,v)*.8*k)[...,None]*hx(c)
    return grano(halo(A,.8,14,.45),.04)
def ss1_(): # Planta baja: la botonera del ascensor
    ce=nube(X*4,Y*420,3,3);A=np.ones((T,T,3),'f4')*np.array([.50,.475,.43])*(.62+.62*ce)[...,None]*(1.08-.55*np.abs(X-.36))[...,None];A*=(.93+.14*nube(X*2,Y*2,8,3))[...,None]
    for i,(fx,fy,t) in enumerate([(a,b,None) for b in range(4) for a in range(3)]):
        cx,cy=.5+(fx-1)*.245,.5+(fy-1.5)*.232;x,y=X-cx,Y-cy;r=np.hypot(x,y);R_=.079;on=(fx==1 and fy==3);A*=(1-.55*ss(R_*1.35,R_*.95,np.hypot(x-.008,y-.012)))[...,None];an=np.arctan2(y,x);ar=.35+.75*np.clip(np.cos(an+2.3),0,1)**2+.35*np.clip(np.cos(an-.8),0,1)**4;A=np.where((r<R_)[...,None],np.array([.62,.58,.50])*ar[...,None],A);A=np.where((r<R_*.90)[...,None],np.array([.05,.048,.045]),A)
        f=ss(R_*.86,R_*.84,r);cu=.86-.30*(y/R_)-.22*(x/R_);b=(np.array([1.5,.80,.22])*(1.25-.75*(r/R_)**2)[...,None]) if on else np.array([.80,.76,.66])*cu[...,None];A=mez(A,b,f);n=['8','9','10','5','6','7','2','3','4','-1','PB','1'][i];A=mez(A,np.array([.10,.05,.02]) if on else np.array([.09,.085,.08]),texto(n,FT+'BigShoulders-Bold.ttf',.074 if n!='PB' else .070,cx,cy+.002)*.95)
        if on:A+=(np.exp(-(r/.15)**1.5)*.50*(r>R_*.88))[...,None]*np.array([1.,.55,.16])
    return grano(halo(A,.95,22,.5),.03)
def ss2_(): # Arena negra
    w=nube(X*1.7,Y*1.7,3,4);w2=nube(X*3.1+5,Y*2.4,7,3);u=Y*1.0+X*.34+.34*(w-.5)+.05*(w2-.5);per=.0265*(1+.35*(nube(X*2,Y*2,9,2)-.5));f=(u/.0265+1.6*(w2-.5))%1;h=np.where(f<.72,f/.72,(1-f)/.28);h=h**1.25;am=.35+.65*ss(.25,.6,nube(X*3,Y*3,11,3));du=nube(X*1.1+2,Y*1.3,13,3);H=gf(h*am,2.2)*.0095+du*.16;gy,gx=np.gradient(H*T);n=np.stack([-gx,-gy,np.ones_like(H)*.55],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);l=v3(.38,-.80,.34);l/=np.linalg.norm(l);df=np.clip((n*l).sum(-1),0,1);g=np.random.default_rng(4).random((T,T)).astype('f4');A=tinta(np.clip(df**1.15*1.22,0,1),[(0,'#050608'),(.35,'#1a1d23'),(.65,'#4d5057'),(.88,'#a59f98'),(1,'#e8ddcf')]);A*=(.80+.40*g)[...,None];ch=(g>.9975)*df*1.0;A+=gf(ch,.5)[...,None]*2.2*np.array([1.,.95,.85]);A*=(1.12-.6*np.hypot(X-.62,Y-.3))[...,None];return grano(A,.03)
def su1(): # La reunión: siete discos en la mesa
    A=np.ones((T,T,3),'f4')*np.array([.30,.155,.075]);ve=nube(X*2+Y*.2,Y*34,5,5);ta=np.floor(Y/.25);A*=(.52+.95*ve+.06*np.sin(ta*9))[...,None];A*=(1-.7*ss(.0035,.001,np.abs(((Y/.25+.5)%1)-.5)*.25))[...,None];r_=np.random.default_rng(7)
    P=[(.50,.50),(.80,.43),(.71,.77),(.36,.80),(.17,.55),(.29,.23),(.63,.18)];C=[('#f2c53d','#1a1a1a'),('#c8321f','#f4e8cf'),('#1d5c4a','#f0dcb0'),('#efe6d2','#b3242c'),('#274a8f','#f2ead8'),('#e87a2a','#22160f'),('#6e2a4d','#f3c9a5')]
    for i in (1,2,3,4,5,6,0):
        cx,cy=P[i];x,y=X-cx,Y-cy;r=np.hypot(x,y);R_=.152;A*=(1-.62*ss(R_*1.16,R_*.90,np.hypot(x-.012,y-.018)))[...,None];an=np.arctan2(y,x);su_=.5+.5*np.sin(r*T*1.9);br=np.abs(np.cos(an-.9-i*.35))**26*.55+np.abs(np.cos(an+.35-i*.35))**60*.30;v=.030+.035*su_+br*(.55+.45*su_);v*=1-.6*(np.abs(((r/R_)*6.3)%1-.5)<.035)
        A=mez(A,np.stack([v*1.02,v,v*.98],-1),ss(R_+.0008,R_-.0008,r));e=hx(C[i][0]);q=hx(C[i][1]);et=np.ones((T,T,3),'f4')*e;k=i%4;g=.4+i;xx,yy=x*math.cos(g)+y*math.sin(g),-x*math.sin(g)+y*math.cos(g);m=[(yy>.0),(np.abs(((r/.0125)%1)-.5)<.17),(np.abs(yy)<.012)|(np.abs(yy-.028)<.004),(xx*yy>0)][k];et=np.where(m[...,None],q,et);et*=(1.0-.25*(x+y)/.1)[...,None];A=mez(A,et,ss(.0545,.0530,r));A=np.where((r<.0048)[...,None],np.array([.12,.06,.03]),A)
    A*=(1.16-.75*np.hypot(X-.42,Y-.38)**1.4)[...,None];return grano(halo(A,.9,10,.3),.032)
def sn2(): # El mundo es de otro: la bola del mundo encendida, y la casa a oscuras
    cx,cy,R_=.5,.445,.315;x,y=(X-cx)/R_,(Y-cy)/R_;r=np.hypot(x,y);z=np.sqrt(np.clip(1-r*r,0,1));A=tinta(np.clip(Y+.10*(nube(X*2,Y*2,2,3)-.5),0,1),[(0,'#0b0a10'),(.74,'#17121a'),(.80,'#2a1710'),(1,'#120a08')]);A+=(np.exp(-(np.maximum(r-1,0)/.55)**1.0)*.20)[...,None]*np.array([1.,.55,.22])
    c,s_=math.cos(.41),math.sin(.41);X1,Y1=x*c-y*s_,x*s_+y*c;la=np.arcsin(np.clip(-Y1,-1,1));lo=np.arctan2(X1,z)+.55;P_=lambda a,b,e,k:nube(np.cos(la)*np.cos(lo)*e+a,np.cos(la)*np.sin(lo)*e+np.sin(la)*e*1.7+b,k,6)
    t=P_(3,7,1.5,21)*.72+P_(1,2,4.2,9)*.28;ti=ss(.505,.520,t);co=np.exp(-((t-.512)/.010)**2);mar=np.array([.93,.60,.27])*(1.02+.10*(P_(5,5,9,4)-.5))[...,None];tie=tinta(np.clip((t-.51)*5+.35*(P_(8,1,12,5)-.5),0,1),[(0,'#8a3216'),(.5,'#5d1f12'),(1,'#a4501f')]);B=mez(mar,tie,ti);B*=(1-.55*co)[...,None]
    g=lambda a,p:np.abs(((a/p+.5)%1)-.5)*p;gr=np.maximum(np.exp(-(g(la,math.pi/12)/.0055)**2),np.exp(-(g(lo,math.pi/12)*np.cos(la)/.0055)**2));ec=np.exp(-(la/.012)**2);B*=(1-.30*gr*ss(1.35,1.1,np.abs(la))-.35*ec)[...,None]
    luz=.42+.95*np.exp(-((x-.16)**2+(y-.20)**2)/.42);B*=(luz*(.30+.70*z**.55))[...,None];B+=(np.exp(-((x+.42)**2+(y+.50)**2)/.012)*.30)[...,None]*np.array([1.,.93,.82]);A=mez(A,B,ss(1.003,.997,r))
    an=np.arctan2(y,x);q=np.abs(r-1.105);me=ss(.032,.026,q)*((np.cos(an-math.pi-.41)>-.02)|((an>1.5)&(an<2.1)));lu=.35+.9*np.clip(np.cos(an-2.5),0,1)**3+.5*np.exp(-((r-1.092)/.008)**2);A=mez(A,np.array([.62,.42,.17])*lu[...,None],me)
    for a in(-math.pi/2+.41,math.pi/2+.41):px,py=x-1.05*math.cos(a),y-1.05*math.sin(a);A=mez(A,np.ones((T,T,3),'f4')*np.array([.70,.48,.20]),ss(.050,.044,np.hypot(px,py)))
    w=.020+.030*np.exp(-((Y-.815)/.016)**2)+.018*np.exp(-((Y-.86)/.010)**2);pa=ss(1.,.93,np.abs(X-cx)/w)*(Y>.79)*(Y<.885);ci=np.sqrt(np.clip(1-((X-cx)/w)**2,0,1));A=mez(A,(np.array([.58,.38,.15])*(.25+.55*ci+.8*np.exp(-(((X-cx)/w+.45)/.16)**2))[...,None]),pa)
    b=np.hypot((X-cx)/.150,(Y-.893)/.026);A*=(1-.55*np.exp(-(np.hypot((X-cx)/.23,(Y-.915)/.034))**2))[...,None];A=mez(A,np.array([.40,.25,.10])*(.45+.75*np.exp(-(((X-cx)/.15+.4)/.25)**2)+.5*np.exp(-((b-.9)/.05)**2)*(Y<.893))[...,None],ss(1.01,.98,b))
    A+=(np.exp(-(np.hypot((X-cx)/.30,(Y-.93)/.045))**2)*.16*(Y>.80))[...,None]*np.array([1.,.55,.22]);return grano(halo(A,.80,20,.45),.034)
def en1(): # Cuatro y cuarto: el reloj de la estación, solo, con todo apagado
    cx,cy,R_=.55,.46,.265;x,y=X-cx,Y-cy;r=np.hypot(x,y);an=np.arctan2(x,-y);hu=nube(X*2.2,Y*2.2,17,5);A=tinta(np.clip(Y*.9+.25*(hu-.5),0,1),[(0,'#060d18'),(.5,'#0c1c2c'),(1,'#04080f')]);A+=(np.exp(-(np.maximum(r-R_,0)/.17)**.9)*.34*(.55+.9*hu))[...,None]*np.array([1.,.72,.36])
    A=mez(A,np.ones((T,T,3),'f4')*np.array([.012,.014,.018]),ss(.012,.009,np.abs(X-cx))*(Y<cy-R_));A=mez(A,np.array([.05,.052,.058])*(1.+1.6*np.clip(np.cos(an+.7),0,1)**6)[...,None],ss(R_*1.115,R_*1.105,r));ca=np.array([1.12,.93,.66])*(1.03-.42*(r/R_)**2.2)[...,None]*(.95+.10*nube(X*5,Y*5,8,4))[...,None];A=mez(A,ca,ss(R_*1.002,R_*.995,r))
    ng=np.array([.055,.045,.045]);k=np.round(an/(math.pi/6));da=np.abs(an-k*math.pi/6)*r;qu=(np.round(k)%3)==0;A=mez(A,np.ones((T,T,3),'f4')*ng,ss(.0085,.0070,np.where(qu,da*.62,da*1.25))*ss(R_*.70,R_*.71,r)*ss(R_*.92,R_*.91,r));k=np.round(an/(math.pi/30));da=np.abs(an-k*math.pi/30)*r;A=mez(A,np.ones((T,T,3),'f4')*ng,ss(.0024,.0014,da)*ss(R_*.86,R_*.87,r)*ss(R_*.92,R_*.91,r))
    for a,l,w in((4.25*math.pi/6,.50,.0135),(math.pi/2,.80,.0095)):
        for dx,dy,co,f in((.008,.011,ca*.62,.6),(0,0,np.ones((T,T,3),'f4')*ng,1.)):
            u=(x-dx)*math.sin(a)-(y-dy)*math.cos(a);v=(x-dx)*math.cos(a)+(y-dy)*math.sin(a);A=mez(A,co,f*ss(w+.0012,w-.0002,np.abs(v)*(1+.25*u/R_))*(u>-R_*.17)*(u<R_*l))
    A=mez(A,np.ones((T,T,3),'f4')*np.array([.55,.10,.06]),ss(.0165,.0150,r));br=np.exp(-((x*.8+y*1.1+.17)/.030)**2)*(r<R_*.985)*.13;A+=br[...,None];ll=nube(X*70+Y*9,Y*2.2,23,3);A+=(ss(.70,.80,ll)*.055*np.exp(-(r/.62)**2))[...,None]*np.array([1.,.85,.65]);return grano(halo(A,.80,24,.55),.034)
# ---- una canción de cada universo
def ys1(): # Gente seria: cuatro de espaldas en la barra, y una sola lámpara
    A=tinta(np.clip(.05+1.05*np.exp(-np.hypot((X-.5)*.85,(Y-.30)*1.05)/.24)*(1+.25*nube(X*5,Y*5,4,5)),0,1),[(0,'#06101c'),(.25,'#12385a'),(.55,'#3f86a0'),(.8,'#c9d8c0'),(1,'#fff4d6')])
    i,d=lienzo();T2=2*T;P=lambda a,b:(a*T2,b*T2)
    def uno(x,y,s,sombrero,g=0):
        q=lambda a,b:P(x+a*s,y+b*s);d.ellipse([q(-.060,-.085),q(.060,.065)],fill=255);d.polygon([q(-.034,.03),q(.034,.03),q(.045,.11),q(-.045,.11)],fill=255)
        d.polygon([q(-.045,.085),q(.045,.085),q(.10,.115),q(.172,.155),q(.198,.22),q(.215,.75),q(-.215,.75),q(-.198,.22),q(-.172,.155),q(-.10,.115)],fill=255)
        if sombrero:d.ellipse([q(-.118+g,-.062),q(.118+g,-.026)],fill=255);d.polygon([q(-.066,-.045),q(-.060,-.118),q(-.030,-.136),q(.0,-.124),q(.032,-.136),q(.060,-.118),q(.066,-.045)],fill=255)
    uno(.14,.54,1.02,1);uno(.385,.50,1.10,0);uno(.635,.52,1.06,1,.008);uno(.875,.55,1.0,0);d.rectangle([P(-.1,.90),P(1.1,1.1)],fill=255);m=baja(i);b=gf(m,T*.010);bo=np.clip(m-gf(np.roll(m,int(.007*T),0),T*.003),0,1)*np.exp(-np.hypot(X-.5,Y-.3)/.30)
    A=mez(A,np.array([.012,.020,.034])*(1+.5*nube(X*60,Y*60,2,3))[...,None],m);A+=(bo*1.25)[...,None]*np.array([.75,.90,1.]);A+=(np.exp(-((Y-.905)/.003)**2)*np.exp(-((X-.5)/.35)**2)*.5*(Y>.9))[...,None]*np.array([1.,.6,.3])
    i,d=lienzo();d.line([P(.5,-.05),P(.5,.055)],fill=255,width=int(.005*T2));d.polygon([P(.478,.05),P(.522,.05),P(.585,.115),P(.415,.115)],fill=255);A=mez(A,np.array([.03,.02,.015]),baja(i));A+=(np.exp(-((X-.5)/.060)**4-((Y-.119)/.007)**2)*1.4)[...,None]*np.array([1.,.88,.6]);return grano(halo(A/(1+.15*A),.70,24,.7),.055)
def yg1(): # Sótano dos: la escalera que baja, y lo que se escapa por la puerta
    A=np.ones((T,T,3),'f4')*np.array([.030,.018,.060]);i,d=lienzo();T2=2*T;P=lambda a,b:(a*T2,b*T2);im=Image.new('RGB',(T2,T2),(8,5,16));e=ImageDraw.Draw(im);N=11;vx,vy=.56,.60
    for k in range(N):
        z0,z1=1.30*(.80**k),1.30*(.80**(k+1));y=lambda z:vy+.52*z-.10;w=lambda z:.52*z;l=(k/N)**1.7;y0,y1=y(z0),y(z1);ym=y1+(y0-y1)*.42
        c=lambda v,r:tuple(int(255*min(1,v*q)) for q in r);e.polygon([P(vx-w(z1),y1),P(vx+w(z1),y1),P(vx+w(z0),ym),P(vx-w(z0),ym)],fill=c(.10+.95*l,(1.,.10,.34)));e.polygon([P(vx-w(z0),ym),P(vx+w(z0),ym),P(vx+w(z0),y0),P(vx-w(z0),y0)],fill=c(.018+.10*l,(.5,.15,.9)))
    zf=1.30*.80**N;w=.52*zf;yb=vy+.52*zf-.10;e.rectangle([P(vx-w,yb-.235),P(vx+w,yb)],fill=(255,36,92))
    A=np.asarray(im.resize((T,T),Image.LANCZOS),'f4')/255;dr=np.hypot((X-vx)*1.2,Y-(yb-.11));pa=(Y<vy+.42*1.9*np.abs(X-vx)+.03)&(np.abs(X-vx)>w) ;lz=np.exp(-dr/.17)
    A+=(lz*.85*(1+.5*nube(X*4,Y*4,6,4)))[...,None]*np.array([1.,.09,.32])*(np.where((np.abs(X-vx)<w)&(Y<yb)&(Y>yb-.235),0,1))[...,None]*.55;la=ss(.0,.004,np.abs(X-vx)-(.52*np.clip((Y-vy+.10)/.52,zf,9)))*(Y>yb-.24);br=.10*(np.clip(1-np.abs(((Y*22-X*4*np.sign(X-vx))%1)-.5)*2,0,1)>.12);A+=(la*br*np.exp(-dr/.34))[...,None]*np.array([1.,.15,.5])*1.5
    for g in(-1,1):A+=(np.exp(-((X-vx-g*(.50*np.clip((Y-.10)/.52,0,9)))/.0035)**2)*(Y>.30)*np.exp(-dr/.40)*.9)[...,None]*np.array([.25,.55,1.])
    i,d=lienzo();d.ellipse([P(vx-.010,yb-.128),P(vx+.014,yb-.100)],fill=255);d.polygon([P(vx-.022,yb-.094),P(vx+.027,yb-.094),P(vx+.022,yb),P(vx-.018,yb)],fill=255);A=mez(A,np.array([.05,.0,.03]),baja(i));return grano(halo(A/(1+.12*A),.60,26,.9),.05)
def yt1(): # Patio interior: mirar hacia arriba desde el fondo
    cx,cy=.47,.40;x,y=X-cx,Y-cy;q=np.maximum(np.abs(x)*1.12,np.abs(y));ci=q<.155;A=np.ones((T,T,3),'f4');cl=nube(X*6,Y*6,9,6);sk=np.array([.84,.83,.74])*(.80+.45*cl)[...,None]
    la=np.where(np.abs(x)*1.12>np.abs(y),np.where(x>0,0,2),np.where(y>0,1,3));z=.155/np.maximum(q,1e-4);u=np.where(la%2==0,y/np.maximum(np.abs(x)*1.12,1e-4),x*1.12/np.maximum(np.abs(y),1e-4));p=1/z-1;lu=np.choose(la,[.62,.40,.50,.85])*np.exp(-p/1.9)
    W=np.array([.66,.60,.47])*(lu*(1+.35*nube(u*9+la*7,p*6,4,5)-.25*nube(u*40+la*3,p*1.4,7,3)))[...,None];f=(p*2.1)%1;n=np.floor(p*2.1);g=(u*2.3+.5)%1;col=np.floor(u*2.3+.5);ve=(np.abs(g-.5)<.17)*(np.abs(f-.5)<.27)*(p>.10)*(np.abs(u)<.94);al=((col*7+n*13+la*5)%9);en_=(al==2);V=np.where(en_[...,None],np.array([.98,.62,.20])*.95,np.array([.05,.065,.07])*1.1);mr=(np.abs(g-.5)<.20)*(np.abs(f-.5)<.31)*(p>.10)*(np.abs(u)<.94);W=mez(W,W*1.5+.01,mr.astype('f4'));W=mez(W,V,gf(ve.astype('f4'),.8));W*=(1-.35*ss(.06,.0,np.abs(f-.02)))[...,None];A=np.where(ci[...,None],sk,W);A*=(1-.6*np.exp(-(np.abs(q-.155)/.004)**2))[...,None]
    i,d=lienzo();T2=2*T;P=lambda a,b:(a*T2,b*T2);r=np.random.default_rng(6)
    for (x0,y0,x1,y1) in((.05,.30,.93,.16),(.16,.80,.90,.60),(-.02,.60,.80,.86)):
        d.line([P(x0,y0),P(x1,y1)],fill=150,width=3);t=.16
        while t<.86:
            a=r.uniform(.045,.085);h=r.uniform(.06,.12);X0,Y0=x0+(x1-x0)*t,y0+(y1-y0)*t;X1,Y1=x0+(x1-x0)*(t+a),y0+(y1-y0)*(t+a);o=r.uniform(-.012,.012)
            if r.random()<.72:d.polygon([P(X0,Y0),P(X1,Y1),P(X1+o,Y1+h),P((X0+X1)/2+o*1.4,(Y0+Y1)/2+h*.94),P(X0+o,Y0+h*1.02)],fill=int(r.uniform(190,255)))
            t+=a+r.uniform(.015,.06)
    m=baja(i);A=mez(A,np.array([.055,.05,.05])*(1+.6*nube(X*30,Y*30,3,3))[...,None],m);return grano(halo(A,.80,16,.5),.06)
def yi1(): # Turno de noche: fila de naves, tubos encendidos, nadie
    A=np.ones((T,T,3),'f4')*np.array([.012,.018,.016]);vx,vy=.40,.50;hu=nube(X*3,Y*3,15,6);r=np.hypot((X-vx)*.9,Y-vy);A+=(np.exp(-r/.34)*.85*(.45+.9*hu))[...,None]*np.array([.42,1.,.62]);im=Image.new('L',(2*T,2*T));e=ImageDraw.Draw(im);T2=2*T;P=lambda a,b:(a*T2,b*T2);i3=Image.new('L',(T2,T2));g=ImageDraw.Draw(i3)
    for k in range(13):
        z=1.9*(.74**k);z2=z*.86;a=1-.55*(k/13);off=(k==3)
        for s in(-1,1):
            xa,ya=vx+s*.34*z,vy-.40*z;xb,yb=vx+s*.34*z2,vy-.40*z2;h=.0100*z+.0012
            if not(off and s>0):e.polygon([P(xa,ya),P(xb,yb),P(xb+h*.8,yb+h*.5),P(xa+h*.9,ya+h*.9)],fill=int(255*a))
            xa,ya,xb,yb=vx+s*.34*z,vy+.36*z,vx+s*.34*z2,vy+.36*z2
            if not(off and s>0):g.polygon([P(xa-h*3,ya),P(xb-h*3,yb),P(xb+h*3,yb),P(xa+h*3,ya)],fill=int(150*a))
    tu=baja(im);re=gf1(gf(baja(i3),T*.004),T*.018,0);su=ss(vy+.02,vy+.08,Y);A+=(re*su*.55*(.55+.9*nube(X*26,Y*70,8,3)))[...,None]*np.array([.62,1.,.68]);A+=(tu*1.5)[...,None]*np.array([.86,1.,.84]);A+=(gf(tu,T*.030)*1.6)[...,None]*np.array([.45,1.,.55])
    i,d=lienzo()
    for s in(-1,1):
        for k in range(9):
            z=1.7*(.72**k);xa=vx+s*.60*z;w=.030*z;d.polygon([P(xa-w,vy-.62*z),P(xa+w,vy-.62*z),P(xa+w,vy+.37*z),P(xa-w,vy+.37*z)],fill=255)
    m=baja(i);A=mez(A,np.array([.018,.026,.022])*(.4+2.6*np.exp(-r/.22))[...,None],m*.92);A+=(ss(.5,.0,np.abs((X-vx)/np.maximum(Y-vy,1e-3))*9-4.2)*0)[...,None]
    i,d=lienzo();x0,y0=vx+.075,vy+.075;d.ellipse([P(x0-.0065,y0-.083),P(x0+.0065,y0-.067)],fill=255);d.polygon([P(x0-.014,y0-.064),P(x0+.014,y0-.064),P(x0+.010,y0),P(x0+.002,y0),P(x0,y0-.03),P(x0-.002,y0),P(x0-.010,y0)],fill=255);A=mez(A,np.array([.004,.01,.006]),baja(i));return grano(halo(A/(1+.2*A),.62,22,.9),.055)
# ---- los cuatro universos
def u_soul(): # el surco de un vinilo, de cerca, con polvo y la aguja puesta
    cx,cy=.18,1.02;x,y=X-cx,(Y-cy)*1.30;r=np.hypot(x,y);an=np.arctan2(y,x);g=np.sin(r*900+2.2*nube(r*40,an*3,3,3));pi=ss(.35,.65,nube(r*26,r*0+.3,8,2));lz=np.exp(-((an+.98)/.20)**2)*1.25+.42*np.exp(-((an+.33)/.13)**2)+.20*np.exp(-((an+1.62)/.10)**2)
    l=(.055+lz*(.42+.30*pi))*(.72+.28*g)*ss(1.13,1.06,r);A=tinta(np.clip(l,0,1.1)/1.1,[(0,'#070404'),(.20,'#2a100a'),(.45,'#8a3312'),(.70,'#e08a34'),(.90,'#ffd795'),(1,'#fff6df')]);A=mez(A,np.array([.19,.055,.03])*(.55+.9*np.exp(-np.hypot(X-.85,Y-.05)/.5))[...,None],ss(1.085,1.095,r))
    po=nube(X*210,Y*210,5,2);A+=(ss(.86,.93,po)*ss(1.1,1.0,r)*(.10+.8*lz))[...,None]*np.array([1.,.88,.7])
    i,d=lienzo(2);T2=2*T;P=lambda a,b:(a*T2,b*T2);d.line([P(1.04,-.06),P(.80,.215)],fill=255,width=int(.030*T2));br=baja(i);i,d=lienzo(2);d.polygon([P(.825,.155),P(.865,.19),P(.755,.335),P(.700,.305)],fill=255);ca=baja(i);so=gf(np.roll(np.roll(np.maximum(br,ca),int(.035*T),0),-int(.03*T),1),T*.012);A*=(1-.75*so)[...,None]
    A=mez(A,np.array([.62,.55,.47])*(.35+1.1*np.exp(-(((X*.74+Y*.67)-.925)/.006)**2))[...,None],br);A=mez(A,np.array([.055,.05,.055])*(1+5*np.exp(-(((X*.8-Y*.55)-.535)/.008)**2))[...,None],ca);return grano(halo(A/(1+.18*A),.72,18,.5),.05)
def u_groove(): # un altavoz grande, empujando
    cx,cy=.5,.40;x,y=X-cx,Y-cy;r=np.hypot(x,y);an=np.arctan2(y,x);R_=.40;lu=np.clip(.5+.5*np.cos(an+2.2),0,1);B0=np.array([.030,.022,.055]);A=np.ones((T,T,3),'f4')*B0*(1+.5*nube(X*90,Y*90,3,3))[...,None];A+=(np.exp(-np.hypot(X-.05,Y+.05)/.42)*.30)[...,None]*np.array([1.,.16,.42])+(np.exp(-np.hypot(X-1.05,Y-.85)/.5)*.22)[...,None]*np.array([.10,.55,1.])
    t=r/R_;co=ss(1.0,.99,t);aro=np.exp(-((t-.955)/.030)**2);su=np.exp(-((t-.84)/.055)**2);con=ss(.80,.77,t)*ss(.27,.30,t);dom=ss(.285,.275,t);on=np.sin(t*95);fi=nube(np.cos(an)*6*t+9,np.sin(an)*6*t+9,5,4)
    ro=np.array([1.,.13,.36]);az=np.array([.12,.52,1.]);l1=np.clip(np.cos(an+2.35),0,1)**1.5;l2=np.clip(np.cos(an-.75),0,1)**2.2
    C=(con*(.05+.14*t)*(1+.16*on)*(.7+.6*fi))[...,None]*(ro*(.25+1.9*np.clip(np.cos(an-.75),0,1)**1.4)[...,None]*1.5+az*(1.35*np.clip(np.cos(an+2.35),0,1)**1.6)[...,None]);C+=su[...,None]*(ro*(1.0*l1)[...,None]+az*(.62*l2)[...,None]+.02);C+=(aro*.8)[...,None]*(ro*l1[...,None]+az*l2[...,None]*.9+.05)
    dn=np.clip(1-(np.hypot(x+.045,y+.05)/.10)**2,0,1);C+=(dom*(.03+.0*t))[...,None]+dom[...,None]*(ro*(dn**2*1.35)[...,None]+az*(np.exp(-(np.hypot(x-.06,y-.065)/.045)**2)*.55)[...,None]);C+=(np.exp(-((t-.28)/.008)**2)*.25)[...,None]*(ro*l1[...,None]+az*l2[...,None]);A=mez(A,C,co)
    for k in range(8):
        a=k*math.pi/4+.39;q=np.hypot(x-math.cos(a)*R_*.958,y-math.sin(a)*R_*.958);A=mez(A,np.array([.02,.016,.03])+np.exp(-(np.hypot(x-math.cos(a)*R_*.958+.004,y-math.sin(a)*R_*.958+.004)/.004)**2)[...,None]*.6,ss(.0095,.0080,q))
    return grano(halo(A/(1+.22*A),.55,24,.7),.045)
def u_textures(): # cinta magnética suelta, sobre una mesa
    A=np.ones((T,T,3),'f4')*np.array([.72,.70,.62])*(.80+.26*nube(X*3,Y*3,4,5)+.10*nube(X*130,Y*130,8,2))[...,None]*(1.12-.55*np.hypot(X-.25,Y-.1))[...,None];r=np.random.default_rng(12);P=[]
    for k in range(7):
        t=np.linspace(0,1,1500);f=r.uniform(.7,2.1,4);h=r.uniform(0,6.28,4);a=r.uniform(.10,.30,4);P.append((.5+.62*(t-.5)*math.cos(k*.9)+a[0]*np.sin(6.28*f[0]*t+h[0])+.10*np.sin(6.28*3.1*t+h[1]),.40+.46*(t-.5)*math.sin(k*1.3)+a[2]*np.sin(6.28*f[2]*t+h[2])+.08*np.cos(6.28*2.7*t+h[3]),6.28*r.uniform(.8,1.9)*t+h[1]))
    for px,py,gi in P:
        from PIL import Image as I2,ImageDraw as D2
        nx,ny=-np.gradient(py),np.gradient(px);m=np.hypot(nx,ny)+1e-9;w=.0155*(.25+.75*np.abs(np.cos(gi)));ax,ay,bx,by=px+nx/m*w,py+ny/m*w,px-nx/m*w,py-ny/m*w;so,d=lienzo(1);im=I2.new('RGB',(T*2,T*2));e=D2.Draw(im);ms,f=lienzo(2);T2=2*T
        for j in range(len(px)-1):
            q=[(ax[j],ay[j]),(ax[j+1],ay[j+1]),(bx[j+1],by[j+1]),(bx[j],by[j])];c=np.cos(gi[j]);b=.10+.16*abs(c);z0=.42*max(0,math.sin(gi[j]*1.0+px[j]*5))**18;co=np.array([.50,.23,.11]) if c>0 else np.array([.16,.13,.14]);v=tuple(int(255*min(1,z)) for z in co*b*3.0+z0*np.array([1.,.93,.84]));e.polygon([(u*T2,z*T2) for u,z in q],fill=v,outline=v);f.polygon([(u*T2,z*T2) for u,z in q],fill=255,outline=255);d.polygon([((u+.012)*T,(z+.017)*T) for u,z in q],fill=255)
        A*=(1-.55*gf(np.asarray(so,'f4')/255,T*.007))[...,None];A=mez(A,np.asarray(im.resize((T,T),Image.LANCZOS),'f4')/255,baja(ms))
    A=A*np.array([1.02,.97,.86])*(.95+.1*nube(X*2,Y*2,31,3))[...,None];return grano(halo(A,.85,12,.25),.06)
def u_industrial(): # el ventilador de una nave, a contraluz, con humo
    cx,cy=.5,.37;x,y=X-cx,Y-cy;r=np.hypot(x,y);an=np.arctan2(y,x);R_=.335;hu=nube(X*3.2,Y*3.2,21,6);lz=np.exp(-(r/.30)**1.6)*1.5+.22;F=np.array([.95,1.0,.42])*(lz*(.50+.9*hu))[...,None]
    B=np.zeros((T,T),'f4')
    for k in range(5):
        a=k*2*math.pi/5+.35;d=((an-a-.9*(r/R_)**.8+math.pi)%(2*math.pi))-math.pi;B=np.maximum(B,ss(.43,.39,np.abs(d))*ss(.03,.05,r))
    A=mez(F,np.array([.018,.022,.018])*(1+.8*hu)[...,None]+np.array([.30,.33,.12])*(np.clip(np.sin(an*5-4.5*(r/R_)**.8+1.1),0,1)**7*.20*(r/R_))[...,None],B);A=mez(A,np.array([.02,.024,.02]),ss(.062,.058,r));A+=(np.exp(-((r-.060)/.004)**2)*.10)[...,None]*np.array([.9,1.,.4])
    re=np.zeros((T,T),'f4')
    for q in np.linspace(.12,.30,4):re=np.maximum(re,ss(.0042,.0026,np.abs(r-q)))
    re=np.maximum(re,ss(.006,.004,np.minimum(np.abs(x),np.abs(y)))*(r<R_));A=mez(A,np.array([.010,.012,.010]),re);mu=ss(R_*.995,R_*1.01,r);pl=.030*(.5+1.1*nube(X*7,Y*7,2,5))+.016*nube(X*150,Y*150,3,2);ju=np.minimum(np.abs((X+.0)%.25-.125),np.abs((Y+.13)%.25-.125));W=np.array([.85,1.,.72])*(pl*(1+1.8*np.exp(-((r-R_)/.055)**2))*(1-.6*ss(.004,.0015,np.abs(ju-.125))))[...,None];A=mez(A,W,mu);A=mez(A,np.array([.05,.06,.045])*(1+4.5*np.clip(np.cos(an-1.2),0,1)**8)[...,None],ss(.012,.009,np.abs(r-R_*1.05)))
    for k in range(12):
        a=k*math.pi/6+.26;q=np.hypot(x-math.cos(a)*R_*1.05,y-math.sin(a)*R_*1.05);A=mez(A,np.array([.11,.125,.09]),ss(.0068,.0052,q))
    b=ss(.0,1.,np.clip((Y-cy)/.7,0,1));ha=np.exp(-(np.abs(x)/(.10+.34*np.clip(Y-cy,0,1)))**2)*(Y>cy)*(.55+.7*hu)*np.exp(-np.clip(Y-cy,0,1)*2.2);A+=(ha*.20)[...,None]*np.array([.95,1.,.42]);return grano(halo(A/(1+.2*A),.62,26,.8),.055)
C3={k.strip('_'):globals()[k] for k in 'sn1 sn2 st1 sp1 sp2 sy1 sy2 sg1 sg2 sk1 sk2 ss1_ ss2_ su1 en1'.split()}

C3.update({'ys1':ys1,'yg1':yg1,'yt1':yt1,'yi1':yi1,'u-soul':u_soul,'u-groove':u_groove,'u-textures':u_textures,'u-industrial':u_industrial})
