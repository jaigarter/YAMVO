"""caras4.py : las portadas de siete.py. Otra vez, cada una dibujada de una manera."""
from caras3 import *
def poli(P,m=2):
    i,d=lienzo(m);[d.polygon([(x*T*m,y*T*m) for x,y in p],fill=255) for p in P];return baja(i)
def si1(): # Bajar andando: el hueco de la escalera, desde arriba
    A=np.zeros((T,T,3),'f4');x,y=X-.5,Y-.5;N=9;cx=cy=0.
    for k in range(N):
        s=.72*.74**k;a=.10*k;u=(x-.012*k)*math.cos(a)+(y-.016*k)*math.sin(a);v=-(x-.012*k)*math.sin(a)+(y-.016*k)*math.cos(a);d=redondo(u,v,s,s,s*.18);lz=.95*.72**k;an=np.arctan2(v,u);z=np.maximum(np.abs(u),np.abs(v));lado=(np.round(an/(math.pi/2))%4).astype(int);l=np.choose(lado,[1.,.62,.38,.78]).astype('f4')
        t=np.where(np.abs(u)>np.abs(v),v,u)/s*9+k*.5;f=t%1;es=.62+.38*ss(0,.9,f)-.45*ss(.10,.0,f);c=tinta(np.clip(lz*l*es,0,1),[(0,'#05080c'),(.22,'#123843'),(.5,'#2f7f7c'),(.78,'#e0b56a'),(1,'#fbe6b4')]);m=ss(.0014,-.0014,d);A=mez(A,c,m)
        ba=np.exp(-((d+.012*s)/(.0065*s+.0012))**2);A=mez(A,np.ones(3)*np.array([.10,.05,.035])*(1+1.5*lz*(lado==0))[...,None],np.clip(ba,0,1));A*=(1-.55*np.exp(-np.clip(-d-.02*s,0,9)/(.05*s))*m*(k>0)*.6)[...,None]
    r=np.hypot(x-.10,y-.13);A=A+np.array([1.,.72,.34])*(np.exp(-(r/.045)**2)*.9+np.exp(-(r/.16)**1.3)*.22)[...,None];return grano(halo(A,.8,16,.4),.03)
def si2(): # La del tercero: ropa tendida entre dos patios, al caer la tarde
    A=tinta(np.clip(Y*1.05+.05*nube(X*2,Y*5,3,4),0,1),[(0,'#20224f'),(.35,'#6a3a72'),(.62,'#d9665a'),(.85,'#f6b26a'),(1,'#fbdc9c')]);r=np.random.default_rng(8)
    for s,c in((-1,'#15122c'),(1,'#100d22')):
        m=ss(.0,.004,(X-.5)*s-(.375+.02*s));A=mez(A,np.ones(3)*hx(c)*(.85+.3*nube(X*40,Y*40,3,3))[...,None],m);w=np.zeros((T,T),'f4')
        for j in range(5):w=np.maximum(w,ss(.003,.0,redondo((X-.5)*s-.455-.0*s,Y-.13-.2*j,.030,.055,.003)))
        q=(np.floor((Y-.03)/.2)==(2 if s>0 else 9));A=mez(A,np.where(q[...,None],np.array([1.,.78,.38]),np.array([.10,.09,.17])),w)
    cols='#f4ead2 #c8402f #16203f #e9a23b #f4ead2 #3f7a78 #7a1f35'.split()
    for j,(y0,y1,fl,es) in enumerate(((.20,.27,.045,.8),(.47,.42,.06,1.15),(.72,.80,.05,1.45))):
        f=lambda x:y0+(y1-y0)*x+fl*(1-(2*x-1)**2);xs=np.linspace(0,1,80);L=poli([[(x,f(x)-.0011) for x in xs]+[(x,f(x)+.0011) for x in xs[::-1]]]);A=mez(A,np.ones((1,1,3))*hx('#0d0a18'),L);x=.16+.03*j
        while x<.82:
            w=(.055+.05*r.random())*es*.8;h=w*(1.15+.9*r.random());t=r.integers(0,3);a=.10*(r.random()-.5);B=f(x),f(x+w);c=hx(cols[r.integers(0,7)])
            if t==0:P=[(x,B[0]),(x+w,B[1]),(x+w+a*h*1.3,B[1]+h),(x+w*.5+a*h,B[1]+h*1.03),(x+a*h*.8,B[0]+h*.98)]
            elif t==1:P=[(x+w*.22,B[0]),(x+w*.78,B[1]),(x+w*1.18,B[1]+h*.30),(x+w*1.0,B[1]+h*.42),(x+w*.82,B[1]+h*.30),(x+w*.84+a*h,B[1]+h),(x+w*.18+a*h,B[0]+h),(x+w*.18,B[0]+h*.30),(x,B[0]+h*.42),(x-w*.18,B[0]+h*.30)]
            else:P=[(x+w*.15,B[0]),(x+w*.85,B[1]),(x+w*.92+a*h,B[1]+h*1.2),(x+w*.60+a*h,B[1]+h*1.2),(x+w*.5,B[1]+h*.35),(x+w*.40+a*h,B[0]+h*1.2),(x+w*.08+a*h,B[0]+h*1.2)]
            m=poli([P]);pl=.5+.5*np.sin((X-x)*260/es+7*nube(X*6,Y*3,j+5,3));luz=.42+.40*pl+.35*(Y-.3);A=mez(A,c[None,None]*luz[...,None]*np.array([1.05,.86,.84]),m);x+=w+.018+.06*r.random()
    return grano(halo(A,.85,14,.35),.032)
def si3(): # Ceniza: el cenicero, desde arriba
    A=np.ones((T,T,3),'f4')*np.array([.30,.035,.045])*(.72+.5*nube(X*190,Y*12,4,3)*nube(X*12,Y*190,5,3)*2)[...,None]*(1.25-.95*np.hypot(X-.32,Y-.25))[...,None];cx,cy=.47,.54;x,y=X-cx,Y-cy;r=np.hypot(x,y);an=np.arctan2(y,x);A*=(1-.75*ss(.40,.24,np.hypot(x-.045,y-.06)))[...,None]
    cant=.5+.5*np.cos(an*24);ext=ss(.315+.006*cant,.311+.006*cant,r);ra=np.clip((r-.205)/.11,0,1);br=(.16+.62*np.clip(np.cos(an+2.3),0,1)**3+.26*cant*np.clip(np.cos(an+2.0),0,1)+.34*np.exp(-((ra-.5)/.10)**2)*np.clip(np.cos(an*3+1),0,1)**4+.20*np.clip(np.cos(an-.9),0,1)**6);V=tinta(np.clip(br,0,1),[(0,'#10090a'),(.3,'#4a2620'),(.6,'#b3886a'),(1,'#fff4de')]);A=mez(A,V,ext*.94)
    fo=ss(.208,.200,r);ce=nube(X*26,Y*26,7,5)*.6+nube(X*120,Y*120,8,3)*.4;A=mez(A,tinta(ce*np.clip(.9-(x+y)*1.2,.3,1.3),[(0,'#0d0a0a'),(.45,'#4b4543'),(.62,'#958d86'),(1,'#d9d2c8')]),fo);A*=(1-.55*np.exp(-np.clip(.204-r,0,1)/.020)*fo*(.5+.5*np.cos(an+.8+math.pi)))[...,None]
    def piti(px,py,g,l,n,encendido):
        nonlocal A
        u=(X-px)*math.cos(g)+(Y-py)*math.sin(g);v=-(X-px)*math.sin(g)+(Y-py)*math.cos(g);w=.0165;m=ss(w,w-.0015,np.abs(v))*ss(0,.002,u)*ss(l,l-.002,u);so=ss(w*2.1,0,np.abs(v-.016))*ss(-.01,.01,u)*ss(l+.02,l-.01,u);A*=(1-.5*so)[...,None];c=np.sqrt(np.clip(1-(v/w)**2,0,1));pa=np.where((u<l*.30)[...,None],np.array([.80,.47,.20])*(.9+.25*nube(u*200,v*200,n,2))[...,None],np.array([.93,.90,.84]));A=mez(A,pa*(.30+.75*c)[...,None],m)
        if encendido:q=ss(l-.028,l-.022,u)*m;A=mez(A,tinta(nube(X*150,Y*150,n,3)+.25*(u-l+.014)/.014,[(0,'#2b2624'),(.45,'#6d6560'),(.60,'#ff5a14'),(1,'#ffd27a')]),q)
        else:A=mez(A,np.ones((1,1,3))*np.array([.05,.04,.04]),ss(l-.012,l-.005,u)*m)
    piti(.50,.60,2.6,.15,3,0);piti(.43,.47,.55,.11,4,0);piti(.76,.36,2.47,.255,5,1)
    hx_,hy=.56,.515;t=np.clip((hy-Y)/.52,0,1);ce_=hx_+.055*np.sin(t*9+1.2)*t+.10*t*t;an_=.006+.10*t**1.4;hu=np.exp(-((X-ce_)/an_)**2)*(Y<hy)*(.25+.9*nube((X-ce_)/an_*1.3+4,Y*9,13,4)**2*2)*ss(0,.03,hy-Y)*(1-.75*t);A=A+np.array([.72,.74,.80])*(hu*.55)[...,None];return grano(halo(A,.8,10,.3),.034)
def si4(): # Doble seis: fichas de dominó en el tapete
    A=np.ones((T,T,3),'f4')*np.array([.035,.20,.135])*(.70+.55*nube(X*220,Y*220,4,3))[...,None]*(1.35-1.1*np.hypot(X-.40,Y-.30))[...,None];PT={0:[],1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(1,1),(-1,1),(1,-1),(-1,0),(1,0)]}
    for px,py,g,e,a,b in((.86,.17,.55,.82,3,1),(.10,.24,-.35,.82,5,4),(.17,.86,1.18,.82,2,0),(.90,.80,-.9,.82,1,4),(.50,.52,-.24,1.5,6,6)):
        u=((X-px)*math.cos(g)+(Y-py)*math.sin(g))/e;v=(-(X-px)*math.sin(g)+(Y-py)*math.cos(g))/e;d=redondo(u,v,.108,.216,.020);so=redondo(u-.010*math.cos(g)-.016*math.sin(g),v+.010*math.sin(g)-.018*math.cos(g),.108,.216,.022);A*=(1-.80*ss(.030,-.016,so))[...,None];m=ss(.0016,-.0016,d);bo=np.clip(-d/.016,0,1);gx,gy=-np.gradient(gf(np.sqrt(bo*(2-bo)).astype('f4'),1.6))[1]*T,-np.gradient(gf(np.sqrt(bo*(2-bo)).astype('f4'),1.6))[0]*T;lz=np.clip(.86-.010*(gx*.6+gy*.8)*-1,0,1.25)
        C=np.array([.95,.895,.76])*(lz*(.93+.10*nube(u*14+3,v*50,6,4)))[...,None];C*=(1-.62*np.exp(-(v/.0026)**2)*(np.abs(u)<.086))[...,None]
        for s,n in((-1,a),(1,b)):
            for i,j in PT[n]:
                dx,dy=u-i*.056,v-s*.108-j*.056;r=np.hypot(dx,dy);C=mez(C,np.array([.045,.04,.045])*(1+5*np.clip((dx*.6+dy*.8)/.017,0,1)**2*(r<.0165))[...,None],ss(.0172,.0155,r));C+=(np.exp(-((r-.0172)/.0016)**2)*np.clip((dx+dy)/.024,0,1)*.20)[...,None]
        r=np.hypot(u,v);C=mez(C,np.array([.80,.58,.24])*(.55+.9*np.clip(-(u+v)/.012,0,1))[...,None],ss(.0085,.007,r));A=mez(A,C,m)
    A*=(1.12-.55*ss(.35,.95,np.hypot(X-.45,Y-.42)))[...,None]*np.array([1.06,1.,.88]);return grano(halo(A,.88,12,.25),.028)
def si5(): # Onda media: el dial encendido
    F=FT+'BigShoulders-Bold.ttf';G=FT+'InstrumentSans-Regular.ttf';G=G if os.path.exists(G) else F;ve=nube(X*3,Y*70,3,5);A=np.array([.17,.075,.035])*(.45+1.1*ve)[...,None]*(1.1-.5*Y)[...,None];d=redondo(X-.5,Y-.44,.415,.215,.045);A*=(1-.6*ss(.05,0,d))[...,None];m=ss(.0016,-.0016,d)
    an=np.hypot(X-.5,(Y-.95)*1.0);lz=.20+1.0*np.exp(-((X-.36)/.34)**2-((Y-.40)/.24)**2);V=np.array([1.,.60,.20])*(lz*(.9+.12*nube(X*2,Y*2,4,3)))[...,None];i,dr=lienzo(2);M=T*2
    from PIL import ImageFont
    for r0,n,ls,f,tam in((.66,55,('540','600','700','800','1000','1200','1600'),F,.036),(.555,45,('49','41','31','25','19'),F,.030)):
        a0,a1=-math.pi/2-.50,-math.pi/2+.50
        for k in range(n+1):
            a=a0+(a1-a0)*k/n;L=.030 if k%5==0 else .015;dr.line([((.5+math.cos(a)*r0)*M,(.95+math.sin(a)*r0)*M),((.5+math.cos(a)*(r0-L))*M,(.95+math.sin(a)*(r0-L))*M)],fill=255,width=5 if k%5==0 else 3)
        for k,s in enumerate(ls):a=a0+(a1-a0)*(k+.5)/len(ls);dr.text(((.5+math.cos(a)*(r0+.030))*M,(.95+math.sin(a)*(r0+.030))*M),s,fill=255,font=ImageFont.truetype(f,int(tam*M)),anchor='mm')
    V=mez(V,np.ones((1,1,3))*np.array([.13,.035,.01]),baja(i));ag=-math.pi/2-.16;u=(X-.5)*math.cos(ag)+(Y-.95)*math.sin(ag);v=-(X-.5)*math.sin(ag)+(Y-.95)*math.cos(ag);V*=(1-.5*ss(.007,.0,np.abs(v-.006))*(u>.36)*(u<.74))[...,None];V=mez(V,np.ones((1,1,3))*np.array([.80,.04,.03]),ss(.0032,.0018,np.abs(v))*(u>.36)*(u<.74));V*=(1-.55*np.exp(np.clip(d,-1,0)/.022))[...,None];V+=(ss(.0,.35,(X+Y*.55)-.62)*ss(.50,.15,(X+Y*.55)-.62)*.06)[...,None];A=mez(A,V,m);A+=(np.exp(-((d-.008)/.005)**2)*(.25+.6*np.clip(.6-Y,0,1)))[...,None]*np.array([.9,.66,.36])
    for cx in(.215,.785):
        x,y=X-cx,Y-.835;r=np.hypot(x,y);a=np.arctan2(y,x);A*=(1-.7*ss(.125,.07,np.hypot(x-.012,y-.022)))[...,None];k=ss(.0935,.092,r+.0016*np.cos(a*60));b=.10+.55*np.clip(np.cos(a+2.0),0,1)**4+.18*np.clip(np.cos(a-1.0),0,1)**5;b=np.where(r<.066,.16+.5*np.clip(np.cos(2*(a+.7)),0,1)**7+.06*np.sin(r*1500),b*(.7+.3*np.cos(a*60)));A=mez(A,np.array([.94,.74,.48])*b[...,None],k);A=mez(A,np.ones((1,1,3))*np.array([1.,.82,.5])*.9,ss(.0035,.002,np.hypot(x-.045*math.cos(-2.2 if cx<.5 else -.7),y-.045*math.sin(-2.2 if cx<.5 else -.7))))
    A+=(np.exp(-np.clip(d,0,1)/.055)*(d>0)*.10*np.clip(1.2-np.abs(X-.4)*1.6,0,1))[...,None]*np.array([1.,.5,.15]);return grano(halo(A,.86,20,.35),.034)
def si6(): # Taxi libre: la luz verde, con el cristal lleno de lluvia
    r=np.random.default_rng(5);B=np.array([.010,.018,.035])*(1+1.2*Y)[...,None]*np.ones((T,T,1),'f4')
    for _ in range(46):
        x,y=r.random(),.30+.42*r.random()**1.2;R_=.018+.045*r.random();c=np.array([[1.,.50,.14],[1.,.16,.10],[1.,.86,.62],[.20,.45,1.]][r.integers(0,4)]);d=np.hypot(X-x,Y-y);B+=(ss(R_,R_*.9,d)*(.10+.16*r.random())*(1+.7*np.exp(-((d-R_*.93)/.003)**2)))[...,None]*c
    y=.43;ca=ss(.004,-.004,redondo(X-.52,Y-y,.215,.073,.022));tx=texto('LIBRE',FT+'BigShoulders-Bold.ttf',.125,.52,y);B=mez(B,np.array([.01,.07,.04])+0*B,ca);B+=(gf(tx,2)*1.5)[...,None]*np.array([.20,1.,.48])+(gf(tx,22)*1.5+gf(tx,90)*1.3)[...,None]*np.array([.05,.85,.38]);re=gf(np.roll(tx,int(.33*T),0)*nube(X*6,Y*60,4,4),(46,9));B+=(re*2.)[...,None]*np.array([.06,.9,.42])*(Y>.6)[...,None]
    D=np.stack([gf(B[...,i],3.2) for i in range(3)],-1);H=np.zeros((T,T),'f4')
    def gota(x,y,a,b):
        x0,x1,y0,y1=[int(np.clip(v*T,0,T)) for v in(x-a*1.2,x+a*1.2,y-b*1.2,y+b*1.2)]
        if x1>x0 and y1>y0:d=((X[y0:y1,x0:x1]-x)/a)**2+((Y[y0:y1,x0:x1]-y)/b)**2;H[y0:y1,x0:x1]=np.maximum(H[y0:y1,x0:x1],np.sqrt(np.clip(1-d,0,1))*a)
    for _ in range(2600):a=.0016+.0085*r.random()**5;gota(r.random(),r.random(),a,a*(1+.25*r.random()))
    for _ in range(15):
        x,y=r.random(),r.random()*.8;l=.10+.3*r.random();n=34
        for k in range(n):gota(x+.006*math.sin(k*.5+x*30),y-l*k/n,.0030*(1-.6*k/n)+.0006*r.random(),.0060)
        gota(x,y,.0095,.0135)
    H=gf(H,.9);gy,gx=np.gradient(H*T);m=ss(.0004,.0016,H);A=np.stack([mc(D[...,i],[np.clip(Y*T-gy*95,0,T-1),np.clip(X*T-gx*95,0,T-1)],order=1) for i in range(3)],-1);A=A*(1-.35*np.clip(np.hypot(gx,gy)*.55,0,1)*m)[...,None]+(np.clip(-(gx+gy)*.9-.55,0,1)*m*.55)[...,None];A=A*1.25;return grano(halo(A,.7,18,.45),.032)
def si7(): # Última estación: el túnel, con el tren que ya se ha ido
    cx,cy=.58,.47;x,y=X-cx,Y-cy;r=np.maximum(np.hypot(x*.92,y),1e-3);an=np.arctan2(y,x*.92);z=.34/r;suelo=y>.0;ys=np.maximum(y,1e-3);zs=.20/ys;S_=suelo&(y/r>.52);b=np.floor(z*2.6);f=(z*2.6)%1;q=(an*18/math.pi+.5*(np.floor(z*13)%2))%1;g=(z*13)%1;ju=np.minimum(np.minimum(q,1-q)*1.0,np.minimum(g,1-g)*1.0);te=.80+.20*((np.sin(np.floor(z*13)*12.9+np.floor(an*18/math.pi)*78.2)*43758.5)%1);P=te*ss(.02,.10,ju);ri=ss(.10,.06,np.abs(f-.5));lz=np.exp(-z*.16)*(.25+.95*ri+.28*np.cos((f-.5)*math.pi)**2);bd=np.abs(an+math.pi*.055)<.13
    A=np.array([.93,.90,.80])*(P*lz)[...,None];A=np.where((((an>-.34)&(an<-.06))|((an<-math.pi+.34)&(an>-math.pi+.06)))[...,None],np.array([.80,.10,.06])*(P*lz*1.05)[...,None],A);xs=x*zs;via=np.array([.050,.050,.060])*(.6+.9*nube(xs*9,zs*9,3,4))[...,None]*np.exp(-zs*.10)[...,None];tr=ss(.34,.28,np.abs((zs*3.2)%1-.5));via=mez(via,via*.0+np.array([.11,.085,.065])*np.exp(-zs*.12)[...,None],tr*(np.abs(xs)<.19))
    for s in(-.13,.13):via=mez(via,np.array([.95,.90,.80])*(np.exp(-zs*.08)*(.45+.55*np.exp(-((((zs*2.6)%1)-.5)/.2)**2)))[...,None],ss(.0125,.007,np.abs(xs-s)))
    A=np.where(S_[...,None],via,A);an_=np.abs(xs)>.27;A=np.where((S_&an_)[...,None],np.array([.30,.30,.30])*(np.exp(-zs*.14)*(.45+.75*np.exp(-((((zs*2.6)%1)-.5)/.22)**2)))[...,None],A);A=np.where((S_&(np.abs(np.abs(xs)-.292)<.016))[...,None],np.array([.98,.76,.10])*(np.exp(-zs*.10)*.9)[...,None],A)
    A*=ss(.006,.045,r)[...,None]
    for s in(-.008,.008):q=np.hypot(x-s,y-.006);A+=(np.exp(-(q/.0032)**2)*1.5+np.exp(-(q/.022)**1.5)*.35)[...,None]*np.array([1.,.10,.06])
    A=A*np.array([1.02,.98,.90])*1.12;return grano(halo(A/(1+.18*A),.72,16,.45),.034)
def si8(): # Farmacia de guardia: la cruz verde, a las cuatro
    A=np.array([.012,.016,.024])*(.6+1.3*nube(X*5,Y*5,3,6))[...,None];la=ss(.0025,.0008,np.minimum((Y/.035)%1,1-(Y/.035)%1)*.035)*.5;A*=(1-la)[...,None];cx,cy=.5,.40;x,y=np.abs(X-cx),np.abs(Y-cy);d=lambda R_,g:np.minimum(np.maximum(x-R_,y-g),np.maximum(x-g,y-R_));A*=(1-.7*ss(.03,-.01,d(.285,.105)))[...,None];A=mez(A,np.ones((1,1,3))*np.array([.012,.03,.024]),ss(.002,-.002,d(.275,.095)));N=np.zeros((T,T),'f4')
    for k,(R_,g) in enumerate(((.258,.080),(.214,.058),(.170,.036))):q=np.abs(d(R_,g));on=(1.,.62,.30)[k];tu=np.exp(-(q/.0042)**2);N+=on*tu;A+=(np.exp(-(q/.0021)**2)*on)[...,None]*np.array([.75,1.,.85])
    A+=(N*.9)[...,None]*np.array([.03,1.,.42])+(gf(N,10)*1.7+gf(N,45)*1.9+gf(N,130)*1.6)[...,None]*np.array([.02,.75,.32])
    s=Y>.765;o=nube(X*9,Y*60,7,5);R2=np.zeros_like(A);yy=np.clip((2*.765-Y)+.0,0,1);dx=(o-.5)*.05*(Y-.765)*6
    for i in range(3):R2[...,i]=gf(mc(A[...,i],[np.clip((yy-.03*(o-.5))*T,0,T-1),np.clip((X+dx)*T,0,T-1)],order=1),(7,2))
    A=np.where(s[...,None],R2*(.75-.5*(Y-.765)/.235)[...,None]*(.55+.8*o)[...,None]+.004,A);A*=(1-.7*np.exp(-np.abs(Y-.765)/.004))[...,None];return grano(halo(A,.7,22,.4),.042)
def si9(): # Hielo picado: el vaso, de cerca
    r=np.random.default_rng(21);P=r.random((46,2))*1.2-.1;H=r.normal(0,1,(46,2));d1=np.full((T,T),9.,'f4');d2=d1.copy();I_=np.zeros((T,T),int);wx,wy=X+.03*(nube(X*3,Y*3,4,3)-.5),Y+.03*(nube(X*3,Y*3,9,3)-.5)
    for i,(a,b) in enumerate(P):q=np.hypot(wx-a,wy-b).astype('f4');n=q<d1;d2=np.where(n,d1,np.minimum(d2,q));I_=np.where(n,i,I_);d1=np.where(n,q,d1)
    e=d2-d1;nx,ny=H[I_,0],H[I_,1];lx,ly=wx-P[I_,0],wy-P[I_,1];g=.5+.16*nx+.13*ny+2.4*(nx*lx+ny*ly);gr=nube(X*18+nx*5,Y*18+ny*5,6,5);bu=nube(X*70+nx,Y*70,8,3);v=np.clip(g*.72+.26*gr-.10+.9*ss(.030,.0,e)*(.3+.5*np.sign(nx)),0,1)
    A=tinta(v,[(0,'#050a1e'),(.25,'#16245c'),(.48,'#7d2b58'),(.66,'#f0702e'),(.84,'#ffc98a'),(1,'#fffaf0')]);A+=(np.exp(-(e/.0032)**2)*.55*np.clip(.5+nx,0,1))[...,None];A*=(1-.5*np.exp(-((e-.011)/.006)**2))[...,None]
    for _ in range(95):
        a,b,R_=r.random(),r.random(),.0016+.007*r.random()**3;q=np.hypot(X-a,Y-b);A+=(np.exp(-((q-R_)/.0011)**2)*.35*np.clip(.5-(X-a+Y-b)/R_*.5,0,1.4))[...,None]
    A+=(ss(.74,.80,gr)*.28*(bu>.45))[...,None];A*=(1.1-.55*ss(.35,.9,np.hypot(X-.45,Y-.42)))[...,None];return grano(halo(A,.86,12,.35),.03)
C4={k:globals()[k] for k in 'si1 si3 si4 si5 si6 si7 si8'.split()}
