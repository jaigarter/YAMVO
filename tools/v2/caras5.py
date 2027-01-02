"""caras5.py : las portadas del techno house y de la segunda tanda de discos. Cada una, otra escena y otra luz."""
from caras4 import *
def ct1(): # Faro apagado: niebla sobre el agua y una luz que gira sin que la vea nadie
    x=X-.5;ho=.66;A=tinta(np.clip(Y/ho,0,1),[(0,'#070d14'),(.45,'#12303a'),(.8,'#3f6f72'),(1,'#8fb0a6')])
    fx,fy=.64,.335;an=np.arctan2(Y-fy,X-fx);r=np.hypot(X-fx,Y-fy);ng=nube(X*3.2,Y*7,4,5)
    for g,w,f in((math.pi+.16,.105,.95),(.16,.105,.42)):q=np.abs((an-g+math.pi)%(2*math.pi)-math.pi);A+=np.array([1.,.86,.56])*(np.exp(-(q/w)**2)*np.exp(-r/.55)*f*(.55+.75*ng))[...,None]
    b=(.018+.016*(Y-.36)/.30);cu=ss(.0015,-.0015,np.abs(X-fx)-b)*(Y>.36)*(Y<.665);so=.16+.34*np.clip((X-fx)/b*-.5+.5,0,1);fr=(np.floor((Y-.36)/.052)%2);A=mez(A,np.where(fr[...,None]>0,np.array([.62,.60,.54]),np.array([.52,.13,.10]))*so[...,None],cu)
    A=mez(A,np.ones((1,1,3))*np.array([.03,.04,.05]),ss(.0012,-.0012,redondo(X-fx,Y-.357,.026,.0045,.002)));A=mez(A,np.ones((1,1,3))*np.array([1.,.93,.72]),ss(.0015,-.0015,redondo(X-fx,Y-fy,.0125,.018,.003)));A=mez(A,np.ones((1,1,3))*np.array([.05,.06,.07]),ss(.0012,-.0012,redondo(X-fx,Y-.308,.0165,.008,.007)));A+=np.array([1.,.85,.55])*(np.exp(-(r/.055)**1.5)*.9)[...,None]
    ro=.655-.030*np.exp(-((X-.66)/.10)**2)-.02*nube(X*18,Y*2,6,4)*np.exp(-((X-.66)/.16)**2);A=mez(A,np.ones((1,1,3))*np.array([.018,.028,.034]),ss(-.001,.0015,Y-ro-.022*np.clip(np.abs(X-.66)/.20,0,2)**3)*(Y<.674))
    ag=ss(ho+.012,ho+.016,Y);p=np.clip((Y-ho)/(1-ho),0.001,1);ol=nube(X*5/(.15+p),9/(.07+p),7,4);W=tinta(np.clip(ol*.95-.20+.25*(1-p),0,1),[(0,'#04090d'),(.5,'#0f2c34'),(1,'#6d9a97')]);W+=np.array([1.,.83,.52])*(np.exp(-((X-fx+.02*np.sin(p*40))/(.016+.10*p))**2)*(ol>.50)*.62*(1-.5*p))[...,None];A=mez(A,W,ag)
    for y0,h,o,s in((.60,.055,.55,11),(.70,.045,.50,12),(.52,.05,.30,13),(.83,.08,.28,14)):n=nube(X*2.2+s,Y*9,s,5);A=mez(A,np.ones((1,1,3))*np.array([.50,.64,.62])*(.75+.35*n)[...,None],np.exp(-((Y-y0-.03*(n-.5))/h)**2)*o*(.25+1.1*n))
    return grano(halo(np.clip(A,0,1.3),.8,18,.42),.034)
def ct2(): # Circunvalación: la autopista de noche, larga exposición, desde un puente
    vx,vy=.46,.40;A=tinta(np.clip(Y/.42,0,1),[(0,'#06050f'),(.6,'#1b1236'),(1,'#5b2448')]);A+=np.array([1.,.45,.22])*(np.exp(-np.abs(Y-vy)/.055)*.35)[...,None]
    r=np.random.default_rng(21);S=np.zeros((T,T),'f4');L=np.zeros((T,T),'f4');x=0.
    while x<1:w=.018+.05*r.random();h=.02+.10*r.random()**2;q=(X>=x)*(X<x+w)*(Y>vy-h);S=np.maximum(S,q);g=(r.random((60,40))>.72)[np.minimum(59,((Y-vy+h)*260).astype(int).clip(0)),np.minimum(39,((X-x)*300).astype(int).clip(0))]*q*(((Y*260)%1)>.45)*(((X*300)%1)>.35);L=np.maximum(L,g*(.3+.7*r.random()));x+=w
    S*=(Y<vy+.01);A=mez(A,np.ones((1,1,3))*np.array([.030,.018,.055]),S);A+=np.array([1.,.72,.40])*(L*.55*(Y<vy))[...,None]
    p=np.clip((Y-vy)/(1-vy),1e-4,1);u=(X-vx)/p;c=.16*(1-p)**2*.35;u=(X-vx-c*(p<1)*.6)/p;su=Y>vy;R=np.ones((T,T,3),'f4')*(.030+.045*nube(u*9,2.2/p,5,4)*p)[...,None]*np.array([.9,.85,1.3]);A=mez(A,R,su*1.)
    for k in range(-3,5):
        d=(u-k*.235-.0)*p;on=((1.5/p*2.2)%1>.45) if k not in(-3,0,4) else True;A+=np.array([.75,.70,.72])*(np.exp(-(d/(.0016+.0032*p))**2)*on*su*.35*p**.5)[...,None]
    for j in range(46):
        iz=j%2==0;k=r.integers(-3,0) if iz else r.integers(0,4);pos=k*.235+.1175+(-1 if r.random()<.5 else 1)*.060+r.normal(0,.008);a0=r.random()*.35;a1=.35+.75*r.random();d=(u-pos)*p;e=np.exp(-(d/(.0009+.0042*p))**2)*su*ss(a0,a0+.12,p)*ss(a1+.15,a1,p);co=np.array([1.,.10,.07]) if not iz else np.array([1.,.86,.62]);A+=co*(e*(.5+.7*r.random()))[...,None]+co*(np.exp(-(np.abs(d)/(.010+.022*p)))*su*ss(a0,a0+.12,p)*ss(a1+.15,a1,p)*.07)[...,None]
    for s,x0 in((-1,-.86),(1,1.06)):
        for z in(.035,.062,.11,.20,.37):
            bx=vx+x0*z*1.0+(.03 if s>0 else -.02);hh=.62*z;q=ss(.0012+.004*z,.0006+.002*z,np.abs(X-bx))*(Y>vy+z*.2-hh)*(Y<vy+z*1.0);A=mez(A,np.ones((1,1,3))*.03,q);lx,ly=bx-s*.11*z,vy+z*.2-hh;A=mez(A,np.ones((1,1,3))*.03,ss(.003*z+.0009,.0006,np.abs(Y-ly))*(np.minimum(bx,lx)<X)*(X<np.maximum(bx,lx)));rr=np.hypot(X-lx,Y-ly);A+=np.array([1.,.66,.28])*(np.exp(-(rr/(.010*z+.0022))**2)*1.5+np.exp(-rr/(.055*z+.006))*.45)[...,None]
    return grano(halo(np.clip(A,0,1.5),.72,16,.55),.032)
def ct4(): # Resaca: una sola ola de noche, con la luna detrás
    lx,ly=.34,.215;r=np.hypot(X-lx,Y-ly);A=tinta(np.clip(Y*1.35,0,1),[(0,'#05070f'),(.5,'#0d1c33'),(1,'#244a5e')]);A+=np.array([.75,.85,.90])*(np.exp(-r/.17)*.34)[...,None];mu=np.ones((T,T,3),'f4')*np.array([.97,.94,.84])*(.80+.34*nube(X*16,Y*16,8,4))[...,None];A=mez(A,mu,ss(.0855,.0835,r));n=nube(X*2.4,Y*10,3,5);A=mez(A,np.ones((1,1,3))*np.array([.06,.10,.16]),np.clip((n-.50)*3.2,0,.85)*ss(.50,.18,np.abs(Y-.25)))
    for k in range(13):
        t=k/12;y0=.46+.56*t**1.25;am=.010+.060*t;fr=5.5-3.2*t;f=y0-am*(np.abs(np.sin((X*fr+k*.37)*math.pi))**.75)-.014*t*nube(X*9,Y*0+k,k+20,3)
        d=Y-f;m=ss(0,.0016,d);br=.13+.50*np.exp(-d/(.012+.030*t))*(.45+.9*np.exp(-((X-lx)/(.13+.25*t))**2));te=nube(X*(26-14*t),Y*(90-50*t),k+40,4);C=tinta(np.clip(br*(.55+.9*te),0,1),[(0,'#03070d'),(.3,'#0c2c3b'),(.65,'#3c8290'),(1,'#e4f1e6')]);A=mez(A,C,m)
        es=np.exp(-((d-.0015)/(.0016+.0046*t))**2)*(.35+.9*te);A+=np.array([.88,.95,.94])*(es*(.20+.62*np.exp(-((X-lx)/(.20+.30*t))**2)))[...,None]
    return grano(halo(np.clip(A,0,1.3),.8,14,.40),.034)
def ct5(): # Tendido eléctrico: torres y cables al anochecer, seis cables como seis cuerdas
    A=tinta(np.clip(Y/.80+.05*nube(X*2,Y*5,3,4),0,1),[(0,'#0c1230'),(.35,'#4a2a5e'),(.62,'#c9534d'),(.82,'#f3a04e'),(1,'#fbd78a')]);so=np.hypot(X-.70,Y-.70);A+=np.array([1.,.75,.38])*(np.exp(-so/.13)*.55)[...,None];A=mez(A,np.ones((1,1,3))*np.array([1.,.93,.74]),ss(.058,.0565,so))
    for y0,c,s,a in((.735,'#7c3550',4,.030),(.775,'#43213f',7,.040),(.835,'#170f20',11,.035)):f=y0-a*(nube(X*3.2,Y*0+s,s,4)-.5)*2;A=mez(A,np.ones((1,1,3))*hx(c),ss(0,.0015,Y-f))
    i,d=lienzo(3);M=T*3
    def torre(cx,by,h,g):
        P=lambda u,v:((cx+u*h)*M,(by-v*h)*M);l=lambda a,b,w=1.:d.line([P(*a),P(*b)],fill=255,width=max(2,int(g*w*M)))
        for s in(-1,1):l((s*.135,0),(s*.040,.60),1.4);l((s*.040,.60),(s*.012,1.0),1.3)
        for k in range(7):
            v0,v1=.60*k/7,.60*(k+1)/7;a0,a1=.135-.095*k/7,.135-.095*(k+1)/7;l((-a0,v0),(a1,v1),.7);l((a0,v0),(-a1,v1),.7);l((-a1,v1),(a1,v1),.7)
        for v,w in((.62,.20),(.755,.245),(.89,.17)):
            for s in(-1,1):l((s*.034,v+.045),(s*w,v),1.);l((s*.034,v-.005),(s*w,v),1.);l((s*w,v),(s*w,v-.035),1.)
        for k in range(4):v0,v1=.60+.1*k,.70+.1*k;a=.036-.007*k;l((-a,v0),(a,v1),.6);l((a,v0),(-a,v1),.6)
        return [(cx+s*w*h,by-(v-.035)*h) for v,w in((.62,.20),(.755,.245),(.89,.17)) for s in(-1,1)]
    t1=torre(.245,.985,.80,.0036);t2=torre(.630,.862,.335,.0021);t3=torre(.815,.818,.165,.0014);t4=torre(.915,.797,.088,.0010)
    def cable(a,b,co,g):
        L=[(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q+co*4*q*(1-q)) for q in np.linspace(0,1,50)];d.line([(x*M,y*M) for x,y in L],fill=235,width=max(2,int(g*M)))
    for k in range(6):cable((t1[k][0]-.62+.06*(k%2),t1[k][1]-.20),t1[k],.085,.0022);cable(t1[k],t2[k],.055,.0019);cable(t2[k],t3[k],.016,.0013);cable(t3[k],t4[k],.006,.0010);cable(t4[k],(1.02,t4[k][1]+.005),.004,.0008)
    m=baja(i);A=mez(A,np.ones((T,T,3),'f4')*(np.array([.045,.030,.065])+np.array([.5,.18,.06])*.5*np.exp(-so/.10)[...,None]),m)
    for px,py,e in((.47,.285,1.),(.505,.262,.8),(.54,.29,.9),(.445,.255,.7)):
        for s in(-1,1):dx=(X-px)*s;A=mez(A,np.ones((1,1,3))*.05,ss(.0016*e,.0006,np.abs(Y-py+.010*e*np.sin(np.clip(dx/(.016*e),0,1)*math.pi)-.004*e*np.clip(dx/(.016*e),0,1)))*(dx>=0)*(dx<.016*e))
    return grano(halo(np.clip(A,0,1.3),.85,14,.32),.032)
def ct3(): # Dársena: dos grúas del puerto contra el amanecer
    A=tinta(np.clip(Y/.74+.06*nube(X*2,Y*7,5,4)-.03,0,1),[(0,'#101a2b'),(.4,'#2b4252'),(.72,'#8a7a6c'),(1,'#e9b57a')]);so=np.hypot(X-.30,Y-.70);A+=np.array([1.,.66,.34])*(np.exp(-so/.16)*.50)[...,None];A=mez(A,np.ones((1,1,3))*np.array([1.,.86,.62]),ss(.040,.0385,so)*(Y<.738))
    i,d=lienzo(3);M=T*3
    def grua(cx,by,h,s,g):
        P=lambda u,v:((cx+s*u*h)*M,(by-v*h)*M);l=lambda a,b,w=1.:d.line([P(*a),P(*b)],fill=255,width=max(2,int(g*w*M)))
        for u in(-.16,.16):l((u,0),(u*.86,.56),1.7)
        l((-.16,.20),(.16,.20),1.3);l((-.15,.36),(.15,.36),1.3);l((-.16,0),(.15,.20),.8);l((.16,0),(-.15,.20),.8);l((-.155,.20),(.145,.36),.8);l((-.30,.56),(.82,.56),2.0);l((-.30,.60),(.82,.60),1.2)
        for k in range(19):a=-.30+1.12*k/19;l((a,.56),(a+1.12/38,.60),.6);l((a+1.12/38,.60),(a+1.12/19,.56),.6)
        l((-.12,.60),(-.02,.98),1.6);l((.12,.60),(-.02,.98),1.6);l((-.02,.98),(.80,.60),.8);l((-.02,.98),(.42,.60),.8);l((-.02,.98),(-.29,.60),.8);d.rectangle([min(P(-.30,.56)[0],P(-.18,.66)[0]),P(0,.67)[1],max(P(-.30,.56)[0],P(-.18,.66)[0]),P(0,.56)[1]],fill=255)
        for u in(.50,.54):l((u,.56),(u,.30),.5)
        x0,x1=sorted((P(.43,0)[0],P(.61,0)[0]));d.rectangle([x0,P(0,.30)[1],x1,P(0,.235)[1]],fill=255)
    grua(.30,.758,.60,1,.0036);grua(.845,.752,.40,-1,.0026);d.rectangle([0,.742*M,M,.765*M],fill=255)
    r=np.random.default_rng(3);x=.47
    while x<1.0:
        for q in range(int(r.integers(1,4))):d.rectangle([x*M,(.742-.021*(q+1))*M,(x+.062)*M,(.742-.021*q-.0015)*M],fill=255)
        x+=.0645
    m=baja(i);ca=np.ones((T,T,3),'f4')*np.array([.035,.045,.06])+np.array([.45,.24,.10])*(np.exp(-so/.11)*.55)[...,None];A=mez(A,ca,m)
    p=np.clip((Y-.765)/.235,0,1);yy=np.clip(2*.765-Y,0,1);o=nube(X*6/(.2+p),8/(.06+p),9,4);R2=np.zeros_like(A)
    for c in range(3):R2[...,c]=gf(mc(A[...,c],[np.clip((yy-.05*(o-.5)*(.3+p))*T,0,T-1),np.clip((X+.030*(o-.5)*(.3+p))*T,0,T-1)],order=1),(5,1.5))
    A=mez(A,R2*(.62-.30*p)[...,None]*(.70+.6*o)[...,None],ss(.764,.766,Y));
    for y0,h,w,s in((.70,.030,.35,21),(.60,.05,.22,22),(.40,.07,.16,23)):n=nube(X*2.4+s,Y*10,s,5);A=mez(A,np.ones((1,1,3))*np.array([.66,.58,.52])*(.8+.3*n)[...,None],np.exp(-((Y-y0-.03*(n-.5))/h)**2)*w*(.2+1.2*n))
    return grano(halo(np.clip(A,0,1.3),.82,16,.36),.034)
def ca1(): # Persiana: la luz de la calle entra a rayas en una pared, con la sombra de una planta
    b=nube(X*70,Y*70,3,4);A=np.ones((T,T,3),'f4')*np.array([.155,.060,.135])*(.75+.35*b)[...,None];u=X*math.cos(.20)+Y*math.sin(.20);v=-X*math.sin(.20)+Y*math.cos(.20);q=(v-.02)/.052;f=q%1;n=np.floor(q);ra=ss(.20,.27,f)*ss(.80,.72,f);ve=ss(.20,.215,u)*ss(1.02,1.0,u)*(n>=0)*(n<13)*(1-.9*ss(.006,.002,np.abs(u-.62)))*(1-.8*ss(.0022,.001,np.abs(u-.37)))*(1-.8*ss(.0022,.001,np.abs(u-.87)))
    ho=np.zeros((T,T),'f4');r=np.random.default_rng(5);px,py=.78,1.03
    for k in range(9):
        a=-math.pi/2+(-1.05+2.1*k/8)+r.normal(0,.05);L=.60+.30*r.random();cu=(-.9+1.8*k/8)*.55;P1=[];P2=[]
        for j in range(40):
            z=j/39;an=a+cu*z*z*1.3;x=px+math.cos(a+cu*z*.6)*L*z;y=py+math.sin(a+cu*z*.6)*L*z+.07*z**3;w=.040*math.sin(math.pi*min(1,z*1.02)**.72)*(1-z*.25);P1.append((x-math.sin(an)*w,y+math.cos(an)*w));P2.append((x+math.sin(an)*w,y-math.cos(an)*w))
        ho=np.maximum(ho,poli([P1+P2[::-1]]))
    lz=gf((ra*ve*(1-.93*ho)).astype('f4'),3.2);ca=tinta(np.clip(X*.7+Y*.5,0,1),[(0,'#ffcf86'),(.5,'#ff8d4f'),(1,'#f0466a')]);A=A+ca*(lz*(.78+.30*b)*1.0)[...,None]+np.array([.32,.10,.16])*(gf((ra*ve).astype('f4'),40)*.30)[...,None];return grano(halo(np.clip(A,0,1.3),.8,18,.40),.032)
def ca2(): # Patio de luces: mirando hacia arriba, ropa tendida y un cuadrado de cielo
    x,y=X-.47,Y-.45;k=np.maximum(np.abs(x),np.abs(y)*1.06);z=.105/np.maximum(k,1e-4);cielo=k<.108;la=np.where(np.abs(x)>np.abs(y)*1.06,np.where(x>0,0,2),np.where(y>0,1,3));u=np.where((la==0)|(la==2),y*1.06,x)/np.maximum(k,1e-4);p=np.clip(z,0,1);pl=1/np.maximum(k,.05);piso=(pl-1.9)*1.02;fv=piso%1;nv=np.floor(piso);fu=(u*2.5+.5)%1;nu=np.floor(u*2.5+.5)
    lu=np.choose(la,[.95,.48,.60,.74]).astype('f4')*(.16+.84*p**1.15);te=.86+.25*nube(u*9+la*5,piso*7,4,4);A=np.array([.90,.66,.44])*(lu*te)[...,None]*np.choose(la[...,None],[np.array([1.,.96,.88]),np.array([.80,.86,1.1]),np.array([.90,.90,1.02]),np.array([1.,.94,.92])])
    w=redondo(fu-.5,fv-.5,.20,.27,.01);ma=ss(.050,.040,w);A=mez(A,np.array([.93,.89,.80])*lu[...,None]*.95,ma*.85);en=((np.sin(nu*12.9+nv*78.2+la*37.7)*43758.5)%1);on=en>.66;vi=ss(.006,-.006,w);A=mez(A,np.where(on[...,None],np.array([1.,.74,.34])*(.75+.35*fv)[...,None],np.array([.06,.10,.15])*(1+1.4*(fu*.6+fv*.5<.45))[...,None]),vi);A*=(1-.75*vi*ss(.012,.006,np.abs(fu-.5)))[...,None];A*=(1-.35*ss(.06,.0,np.minimum(fv,1-fv)))[...,None]
    ce=tinta(np.clip(.5+(y-x)*3.0+.25*(nube(X*8,Y*8,6,5)-.5),0,1),[(0,'#2c6f9e'),(.55,'#79b8cf'),(1,'#fbe3b8')]);A=mez(A,ce,ss(.1085,.1075,k));A*=(1-.55*np.exp(-np.abs(k-.1085)/.0035)*(k>.108))[...,None]
    i,d=lienzo(3);M=T*3;P=lambda a,h:((.47+a[0]*h)*M,(.45+a[1]*h)*M);r=np.random.default_rng(12);cols='#f4ead2 #c8402f #1d3557 #e9a23b #f4ead2 #2f7d6d #8d2747'.split()
    for (xa,ya),(xb,yb),es in(((-.215,-.07),(.215,-.02),1.),((-.30,.13),(.30,.17),1.45),((-.16,.045),(.16,.035),.72)):
        j,d=lienzo(3);d.line([P((xa,ya),1),P((xb,yb),1)],fill=255,width=int(.0018*es*M));A=mez(A,np.ones((1,1,3))*.05,baja(j));q=.10
        while q<.86:
            w_=.052*es/(xb-xa)*.62*(.8+.6*r.random());x0,y0=xa+(xb-xa)*q,ya+(yb-ya)*q;x1,y1=xa+(xb-xa)*(q+w_),ya+(yb-ya)*(q+w_);h=.060*es*(.8+.7*r.random());t_=r.integers(0,2);B=[(x0,y0),(x1,y1),(x1+.004,y1+h),(x0-.003,y0+h*.97)] if t_ else [(x0,y0),(x1,y1),(x1+.014*es,y1+.016*es),(x1+.004*es,y1+.024*es),(x1,y1+h),(x0,y0+h),(x0-.004*es,y0+.024*es),(x0-.014*es,y0+.016*es)]
            m=poli([[(.47+a,.45+b_) for a,b_ in B]]);c=hx(cols[r.integers(0,7)]);A=mez(A,c[None,None]*(.55+.5*(.5+.5*np.sin((X-x0)*330/es+5*nube(X*7,Y*3,4,3))))[...,None],m);q+=w_+.05+.10*r.random()
    return grano(halo(np.clip(A,0,1.3),.85,12,.30),.03)
def oc1(): # Semisótano: una ventana a ras de acera, de noche, con las piernas de alguien que pasa y el flexo encendido dentro
    b=nube(X*30,Y*30,3,4);A=np.ones((T,T,3),'f4')*np.array([.085,.075,.095])*(.7+.5*b)[...,None];x0,x1,y0,y1=.10,.90,.20,.56;V=(X>x0)&(X<x1)&(Y>y0)&(Y<y1)
    u,v=(X-x0)/(x1-x0),(Y-y0)/(y1-y0);ca=tinta(np.clip(v,0,1),[(0,'#16263f'),(.6,'#35577a'),(.82,'#6f7d86'),(1,'#a58a63')]);fa=np.hypot((X-.70)*1.,(Y-.24)*1.4);ca=ca+np.array([1.,.66,.28])*(np.exp(-fa/.11)*1.1+np.exp(-fa/.30)*.35)[...,None]
    pi=lambda cx,g,e:[[(cx-.030*e,y0-.01),(cx+.030*e,y0-.01),(cx+.022*e+g,y0+.17*e),(cx+.020*e+g*1.6,y1-.045),(cx-.014*e+g*1.6,y1-.045),(cx-.020*e+g,y0+.17*e)],[(cx-.018*e+g*1.6,y1-.055),(cx+.022*e+g*1.6,y1-.055),(cx+.066*e+g*1.6,y1-.020),(cx+.064*e+g*1.6,y1-.008),(cx-.020*e+g*1.6,y1-.008)]]
    so=poli(pi(.365,-.045,1.)+pi(.395,.050,1.)+[[(.315,y0-.01),(.445,y0-.01),(.460,y0+.085),(.305,y0+.085)]]);ca=mez(ca,np.ones((1,1,3))*np.array([.022,.026,.040]),so);su=ss(.952,.958,v);ca=mez(ca,np.array([.36,.30,.24])*(.5+.6*nube(X*40,Y*80,5,3))[...,None],su)
    lu=nube(X*240,Y*12,9,2);ca=ca+np.array([.5,.6,.75])*(ss(.80,.93,lu)*.10*(v<.95))[...,None];A=np.where(V[...,None],ca,A)
    ba=np.zeros((T,T),'f4')
    for q in np.linspace(x0,x1,10):ba=np.maximum(ba,ss(.0042,.0030,np.abs(X-q))*((Y>y0)&(Y<y1)))
    for q in(.30,.475):ba=np.maximum(ba,ss(.0034,.0024,np.abs(Y-q))*V)
    A=mez(A,np.ones((1,1,3))*.018,ba);ma=redondo(X-.5,Y-.38,.400,.180,.004);A=mez(A,np.array([.16,.13,.12])*(.7+.5*b)[...,None],ss(.018,.016,ma)*ss(-.001,.001,ma))
    d=Y-.56;ca2=np.clip((d-.02)/.42,0,1);co=ss(.44,.40,np.abs(X-.5-(X-.5)*0)/(1+ca2*.25))*np.exp(-ca2*2.1)*(d>.03);A=A+np.array([.20,.26,.34])*(co*.55*(.7+.5*b))[...,None]
    me=Y>.845;ve=nube(X*3,Y*60,7,5);A=np.where(me[...,None],np.array([.20,.105,.055])*(.5+.7*ve)[...,None],A)
    i,dd=lienzo(3);M=T*3;L=lambda P,w:dd.line([(a*M,c*M) for a,c in P],fill=255,width=int(w*M),joint='curve');L([(.205,.845),(.165,.715),(.300,.640)],.0085);dd.polygon([(a*M,c*M) for a,c in((.283,.622),(.325,.650),(.352,.712),(.262,.690))],fill=255);dd.rectangle([.160*M,.838*M,.250*M,.850*M],fill=255);dd.ellipse([.155*M,.705*M,.175*M,.725*M],fill=255)
    dd.rounded_rectangle([.44*M,.770*M,.80*M,.848*M],.008*M,fill=255);A=mez(A,np.ones((1,1,3))*np.array([.05,.045,.05]),baja(i));px,py=.307,.690;dx,dy=X-px,Y-py;an=np.abs(np.arctan2(dx-.30*dy,np.maximum(dy,1e-3)));r=np.hypot(dx,dy);ha=ss(.85,.30,an)*np.exp(-r/.17)*(dy>0);A=A+np.array([1.,.72,.34])*(ha*(.34+.95*me*(.4+.8*ve)))[...,None]
    for k in range(4):
        for j in range(4):q=redondo(X-.480-.030*j,Y-.786-.0165*k,.011,.0058,.002);A=mez(A,np.array([[[.86,.62,.34]]])*(1. if (j*3+k*5)%7 in(0,3) else .26),ss(.0015,0,q))
    A=mez(A,np.array([[[.30,.72,.70]]])*.8,ss(.0015,0,redondo(X-.690,Y-.795,.075,.012,.002)))
    return grano(halo(np.clip(A,0,1.3),.80,14,.42),.036)
def oc2(): # Dos platos: un disco negro y otro rojo, vistos desde arriba, y la sombra del brazo cruzando
    b=nube(X*5,Y*90,3,5);A=np.array([.30,.185,.105])*(.62+.6*b)[...,None];lu=np.clip(1.25-np.hypot(X-.25,Y-.10)*.95,0,1.2);r_=np.random.default_rng(2)
    def disco(A,cx,cy,R,c,e1,e2,an,an0):
        x,y=X-cx,Y-cy;r=np.hypot(x,y);t=np.arctan2(y,x);so=gf(ss(R+.004,R-.004,np.hypot(x-.022,y-.028)).astype('f4'),14);A=A*(1-.72*so)[...,None]
        su=.5+.5*np.sin(r*1500)+.35*nube(np.round(r*420)*1.7,0*r,5,3);br=np.abs(np.cos(t-an))**26+.55*np.abs(np.cos(t-an-.35))**60;pi=np.zeros_like(r)
        for q in (.47,.58,.70,.83,.94):pi=np.maximum(pi,ss(.0032,.0012,np.abs(r-R*q)))
        v=c[None,None]*(.55+.35*su*(1-pi))[...,None]+np.array([1.,.95,.86])*(br*(.16+.20*su)*(1-.5*pi))[...,None];et=ss(R*.345,R*.335,r);ec=e1[None,None]*(1-ss(.0,.004,(y*math.cos(an0)+x*math.sin(an0))))[...,None]+e2[None,None]*ss(.0,.004,(y*math.cos(an0)+x*math.sin(an0)))[...,None]
        ec=ec*(.86+.2*nube(X*50,Y*50,8,3))[...,None];ec=ec*(1-.5*ss(.0022,.0012,np.abs(r-R*.30)))[...,None];v=mez(v,ec,et);v=mez(v,np.ones((1,1,3))*.72,ss(.0105,.0090,r));v=mez(v,np.ones((1,1,3))*.12,ss(.0062,.0050,r));return mez(A,v,ss(R,R-.0022,r))
    A=disco(A,.335,.365,.300,np.array([.030,.030,.036]),hx('#e3b04b'),hx('#1f4e5f'),.75,.5);A=disco(A,.690,.700,.272,np.array([.40,.035,.045]),hx('#efe3c8'),hx('#16202c'),.62,-.7);A=A*lu[...,None]*np.array([1.15,1.,.86])
    i,d=lienzo(3);M=T*3
    def brazo(o):
        L=lambda P,w:d.line([((a+o)*M,(c+o*1.3)*M) for a,c in P],fill=255,width=int(w*M),joint='curve');L([(.915,.085),(.872,.300),(.800,.440)],.0125);L([(.812,.418),(.776,.486)],.026);d.ellipse([(.875+o)*M,(.045+o*1.3)*M,(.955+o)*M,(.125+o*1.3)*M],fill=255)
    brazo(.022);s1=gf(baja(i),7);A=A*(1-.62*s1)[...,None];i,d=lienzo(3);brazo(0);m=baja(i);A=mez(A,np.array([.78,.77,.74])*(.55+.55*np.clip(1-np.abs(gf(m,3)-.75)*2.2,0,1))[...,None]*np.clip(lu+.25,0,1.1)[...,None],m);o=np.hypot(X-.915,Y-.085);A=mez(A,np.ones((1,1,3))*np.array([.16,.16,.17]),ss(.026,.024,o))
    return grano(halo(np.clip(A,0,1.3),.86,12,.28),.032)
def oc3(): # Tercera mayor: la escalera de caracol desde arriba, con una luz encendida cada tercio de vuelta
    cx,cy=.53,.49;x,y=X-cx,Y-cy;r=np.hypot(x,y)+1e-5;t=np.arctan2(y,x);k=.40;u=np.log(r/.034)/k;vu=u-t/(2*math.pi)*1.0   # espiral logarítmica: cada vuelta hacia dentro está un piso más abajo
    ph=(t/(2*math.pi)+u*.0)%1;n=24;es=(t/(2*math.pi)*n-u*2.1)%1;w=vu%1;pi=np.floor(vu);fo=np.exp(-np.clip(5.2-u,0,9)*.42)
    b=nube(X*60,Y*60,4,3);L=0*X
    for q in range(3):
        a=q*2*math.pi/3+.35;da=np.abs((t-a+math.pi)%(2*math.pi)-math.pi);L=L+np.exp(-(da/.42)**2)
    hu=ss(.0,.02,w)*ss(.66,.64,w);c=np.array([.27,.20,.165])*(.72+.5*es)[...,None]*(1-.75*ss(.07,.0,es))[...,None];c=c*(.85+.3*b)[...,None]
    pa=np.array([.060,.085,.098])*(.8+.4*b)[...,None];A=mez(pa,c,hu);A=A*(.20+1.0*fo)[...,None];A=A*np.array([.72,.90,1.12])+A*np.array([3.3,1.95,.80])*(L*fo*.78)[...,None]
    ba=ss(.050,.036,np.abs(w-.70));A=mez(A,np.array([.52,.27,.12])*(.14+.45*fo+1.1*L*fo)[...,None],ba);so=ss(.16,.0,np.clip(w-.745,0,1))*(w>.745);A*=(1-.78*so)[...,None]
    bq=ss(.10,.05,np.abs(((t/(2*math.pi)*n*3-u*6.3)%1)-.5))*ss(.735,.75,w)*ss(.93,.90,w);A=mez(A,np.ones((1,1,3))*.018,bq*.9)
    g=ss(.060,.020,r);A=mez(A,np.ones((1,1,3))*np.array([.95,.62,.30])*.55,g*.55)
    for q in range(3):
        a=q*2*math.pi/3+.35
        for m,R in enumerate((.455,.245,.132)):
            lx,ly=cx+math.cos(a)*R,cy+math.sin(a)*R;d=np.hypot(X-lx,Y-ly);s_=R/.455;A=A+np.array([1.,.74,.40])*(np.exp(-d/(.045*s_))*.85*(.35+.65*s_))[...,None];A=mez(A,np.ones((1,1,3))*np.array([1.,.93,.76]),ss(.0165*s_,.0140*s_,d))
    return grano(halo(np.clip(A,0,1.3),.80,16,.42),.032)
C5={k:v for k,v in list(globals().items()) if k[:2] in('ct','ca','oc') and k[2:].isdigit()}
if __name__=='__main__':
    import sys
    for i in sys.argv[2:]:guarda(globals()[i](),f'{sys.argv[1]}/{i}.webp') if 'guarda' in globals() else print('sin guarda')
