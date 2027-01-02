"""caras7.py : las portadas de «más de todo». Una rosa de péndulo en arena, una cancha desde arriba, una fachada con toldos y una lámpara a las tantas."""
from caras6 import *
def relieve(h,k,lx,ly,lz):
    """Luz rasante sobre una superficie h."""
    gy,gx=np.gradient(h*k*T);n=1/np.sqrt(1+gx*gx+gy*gy);return np.clip((-gx*lx-gy*ly+lz)*n,0,None)
def sl5(): # Péndulo: tres contra cuatro, dibujado en arena negra por la punta de una pesa
    i,d=lienzo(2);t=np.linspace(0,2*np.pi*24,52000);r=.415*np.exp(-t/330);a=t*3/4+.35;w=.055;px,py=.5+r*np.cos(t)*np.cos(w*t)-r*.34*np.sin(t)*np.sin(w*t),.5+r*np.cos(t)*np.sin(w*t)+r*.34*np.sin(t)*np.cos(w*t)
    d.line([(float(x*T*2),float(y*T*2)) for x,y in zip(px,py)],fill=255,width=11,joint='curve');L=baja(i);s=gf(L,2.2);b=gf(L,7)-gf(L,2.5)*.6;h=-.0042*s+.0026*np.clip(b,0,1)+.0022*nube(X*3,Y*3,4,4)+.0009*nube(X*150,Y*150,6,3)
    l=relieve(h,1.,-.80,-.42,.42);ca=np.exp(-(((X-.36)/.52)**2+((Y-.34)/.50)**2));A=np.array([.50,.46,.42])*(l*(.16+1.15*ca))[...,None]+np.array([.05,.07,.10])*(.5+.5*nube(X*90,Y*90,2,3))[...,None]*.5
    bx,by,R=px[-1]+.135,py[-1]-.155,.088;so=np.exp(-((((X-bx-.085)*.8+(Y-by-.10)*.6)/.085)**2+((-(X-bx-.085)*.6+(Y-by-.10)*.8)/.066)**2)**1.6);A*=(1-.86*so)[...,None]
    cab=ss(.0032,.0020,np.abs((X-bx)*.93+(Y-by)*.37))*(Y<by);A=mez(A,U*np.array([.55,.50,.42])*(.4+.6*ca)[...,None],cab*.95)
    x,y=(X-bx)/R,(Y-by)/R;q=np.hypot(x,y);z=np.sqrt(np.clip(1-q*q,0,1));D=np.clip(-.52*x-.50*y+.66*z,0,1);hz=np.clip(y*.9+.1*z,-1,1);C=np.array([.86,.60,.26])*(.05+.62*D**1.5+.28*ss(.05,.35,hz)*(1-ss(.5,.95,hz)))[...,None]+np.array([1.,.94,.80])*(np.clip(-.40*x-.40*y+.82*z,0,1)**46*1.1+.35*np.exp(-((y+.12+.25*x*x)/.05)**2)*(z>.2))[...,None];C*=(1-.6*ss(.8,1.,q))[...,None];A=mez(A,C,ss(1.006,.994,q))
    return grano(halo(np.clip(A,0,1.4),.85,14,.4),.034)
def nc1(): # Cancha: la pista del barrio desde arriba, a última hora
    an=-.34;x=(X-.5)*math.cos(an)-(Y-.5)*math.sin(an);y=(X-.5)*math.sin(an)+(Y-.5)*math.cos(an);g=nube(X*120,Y*120,2,3);m=nube(X*4,Y*4,5,5);A=np.array([.30,.115,.085])*(.62+.40*g+.45*m)[...,None]
    zona=(np.abs(x)<.135)*(y<.10)*(y>-.46);A=mez(A,np.array([.075,.17,.185])*(.60+.45*g+.5*m)[...,None],zona*1.)
    r1=np.hypot(x,y-.10);r3=np.hypot(x,y+.385);l=lambda d,w=.0052:ss(w,w*.72,np.abs(d));li=np.maximum.reduce([l(np.abs(x)-.135)*(y<.10)*(y>-.46),l(y-.10)*(np.abs(x)<.14),l(r1-.135)*(y>.10),l(r1-.135)*(y<.10)*(np.sin(np.arctan2(y-.1,x)*14)>0),l(r3-.43)*(y>-.33),l(np.abs(x)-.43)*(y<-.33)*(y>-.46),l(y+.46),l(y-.50)])
    gas=np.clip(nube(X*60,Y*60,9,4)*1.5-.28,0,1)*np.clip(nube(X*7,Y*7,11,4)*1.9-.35,.15,1);A=mez(A,np.ones((1,1,3))*np.array([.82,.78,.70])*(.75+.35*g)[...,None],li*gas)
    gr=np.abs(nube(X*3.1,Y*3.1,13,5)-.5);A*=(1-.55*ss(.006,.001,gr))[...,None]
    sol=.30+.95*ss(.95,.25,X*.35+Y*.75+.10*nube(X*3,Y*3,3,3));val=(np.abs(((X*.8-Y*.6)*26)%1-.5)<.055)|(np.abs(((X*.8+Y*.35)*26)%1-.5)<.055);so=gf(val.astype('f4'),2.2)*ss(.55,.95,X*.35+Y*.75);A*=(sol*(1-.6*so))[...,None]*np.array([1.30,1.02,.78])
    # alguien tirando solo: la sombra larga y la pelota
    hx,hy=.645,.565
    def capsula(ax,ay,bx,by,w):
        dx,dy=bx-ax,by-ay;t=np.clip(((X-ax)*dx+(Y-ay)*dy)/(dx*dx+dy*dy),0,1);return np.hypot(X-ax-t*dx,Y-ay-t*dy)-w
    f=lambda u,v:(hx+u*.74+v*.67,hy+u*.67-v*.74);S_=np.minimum.reduce([capsula(*f(.0,-.012),*f(.13,-.009),.010),capsula(*f(.0,.014),*f(.13,.010),.010),capsula(*f(.12,0),*f(.225,0),.019),capsula(*f(.215,-.012),*f(.285,-.040),.0075),capsula(*f(.285,-.040),*f(.345,-.022),.0068),capsula(*f(.215,.014),*f(.290,.034),.0075),capsula(*f(.290,.034),*f(.348,.004),.0068),np.hypot(X-f(.268,0)[0],Y-f(.268,0)[1])-.019,np.hypot(X-f(.385,-.008)[0],Y-f(.385,-.008)[1])-.022]);A*=(1-.80*ss(.004,-.003,S_))[...,None]
    c=np.minimum(capsula(hx-.014,hy-.004,hx+.014,hy+.002,.016),np.hypot(X-hx,Y-hy)-.0165);A=mez(A,np.ones((1,1,3))*np.array([.90,.86,.76]),ss(.0012,-.0012,c));A=mez(A,np.ones((1,1,3))*np.array([.10,.065,.05]),ss(.0012,-.0012,np.hypot(X-hx+.002,Y-hy+.003)-.0115));bx,by=hx-.050,hy-.062;rb=np.hypot(X-bx,Y-by)/.0165;A=mez(A,np.array([.95,.40,.10])*(.45+.75*np.clip(1-np.hypot((X-bx)/.0165+.35,(Y-by)/.0165+.35)*.7,0,1))[...,None],ss(1.05,.95,rb))
    return grano(halo(np.clip(A,0,1.2),.8,12,.25),.04)
def nc2(): # Toldos: una fachada entera a las cuatro de la tarde
    A=np.array([.80,.70,.55])*(.82+.16*nube(X*80,Y*80,2,3)+.14*nube(X*2,Y*9,4,4))[...,None];nx,ny=5.,6.4;u=X*nx+.5;v=Y*ny+.22;i=np.floor(u).astype(int);j=np.floor(v).astype(int);a=u-i;b=v-j;r=np.random.default_rng(8);K=r.random((12,12));E=r.random((12,12));k=K[j%12,i%12];e=E[j%12,i%12]
    A*=(1-.16*ss(.985,1.,b)-.10*ss(.03,0,b))[...,None];hu=(a>.17)*(a<.83)*(b>.22)*(b<.90);V=np.array([.055,.075,.085])*(.6+.9*nube(X*9+k[...]*3,Y*5,6,3))[...,None];per=(a-.17)/.66>.06+.80*e;V=np.where((per*(np.abs(((a*58)%1)-.5)<.42))[...,None],np.array([.60,.56,.47])*(.50+.35*np.sin(a*190)**2)[...,None],V);V*=(.35+.65*ss(.22,.62,b))[...,None];A=np.where(hu[...,None],V,A);ba=(np.abs(((a*17)%1)-.5)<.10)*(b>.66)*(b<.90)*(a>.12)*(a<.88)|((np.abs(b-.665)<.009)+(np.abs(b-.895)<.009))*(a>.12)*(a<.88);A=mez(A,np.ones((1,1,3))*np.array([.055,.11,.10]),ba*1.)
    la=.20+.44*np.clip(k*1.5-.1,.0,1.);ab=(k>.13);P=[('#1f6b4f','#e9dfc4'),('#b6422a','#eee3c9'),('#1f6b4f','#2a7d5d'),('#d48a1f','#f0e6cc'),('#23527c','#e6e2d3')];q=(np.floor(e*50)%5).astype(int);c1=np.array([hx(p[0]) for p in P])[q];c2=np.array([hx(p[1]) for p in P])[q];vu=.055;t=np.clip((b-.13)/la,0,1);abre=.020*t;den=ab*(a>.11-abre)*(a<.89+abre)*(b>.13)*(b<.13+la);fl=.022*np.abs(np.sin((a-.11)/.78*math.pi*9));fa=ab*(a>.11-.02)*(a<.89+.02)*(b>=.13+la)*(b<.13+la+.050+fl-.022)
    so=ab*(a>.17)*(a<1.02)*(b>.13+la)*(b<.13+la+.42);so2=ss(0,.05,a-.17)*ss(1.02,.93,a)*ss(.42,.22,b-.13-la)*so;A*=(1-.58*so2)[...,None]
    ra=(np.floor((a-.5)/(1+.05*t)*13.01+40)%2)[...,None];C=np.where(ra>0,c1,c2);C=C*(1.06-.20*t-.10*np.abs(np.sin(t*9+k*6))*.5)[...,None]*(.90+.16*nube(X*60,Y*60,7,3))[...,None];A=np.where(den[...,None],C,A);A=np.where(fa[...,None],C*.72,A);A*=(1-.45*(ab*np.exp(-((b-.122)/.010)**2)*(a>.10)*(a<.90)))[...,None]
    li=ss(.0,.035,(X*.62+Y*.78)-1.02+.0*X);A=A*(1-.62*li)[...,None]*mez(np.ones((T,T,3),'f4'),np.ones((1,1,3))*np.array([.72,.86,1.18]),li);A*=np.array([1.08,1.0,.90]);return grano(np.clip(A,0,1.1),.036)
def nc3(): # Las tantas: un flexo, una libreta y la ciudad detrás del cristal
    me=.735;A=np.ones((T,T,3),'f4')*np.array([.030,.034,.050]);ven=(X>.10)*(X<.90)*(Y>.07)*(Y<.64);C=tinta(np.clip((Y-.07)/.57,0,1),[(0,'#070b18'),(.6,'#111c33'),(1,'#2c3350')]);r=np.random.default_rng(31);x=.0
    while x<1:w=.035+.07*r.random();h=.07+.24*r.random();q=(X>=x)*(X<x+w)*(Y>.64-h);C=np.where(q[...,None],np.array([.020,.026,.045])*(1+.8*r.random()),C);fx,fy=np.floor((X-x)/.011).astype(int).clip(0,20),np.floor((Y-.64+h)/.017).astype(int).clip(0,40);z=(r.random((42,22))>.86)[fy,fx]*q*((((X-x)/.011)%1)>.35)*((((Y-.64+h)/.017)%1)>.40);C+=np.array([1.,.70,.36])*(z*.50)[...,None];x+=w
    for _ in range(34):bx,by,R=r.random(),.40+.24*r.random(),.006+.016*r.random();C+=np.array([[1.,.62,.28],[1.,.30,.22],[.55,.75,1.]])[r.integers(0,3)]*(ss(R,R*.86,np.hypot(X-bx,Y-by))*.16*r.random())[...,None]
    ll=np.clip(nube(X*46,Y*7,21,4)*2.6-1.55,0,1);C=C*(1-.25*ll)[...,None]+np.array([.45,.52,.62])*(ll*.16)[...,None];A=np.where(ven[...,None],C,A);mar=((np.abs(X-.5)<.008)|(np.abs(X-.10)<.011)|(np.abs(X-.90)<.011))*(Y>.06)*(Y<.65)|((np.abs(Y-.07)<.011)|(np.abs(Y-.64)<.013))*(X>.09)*(X<.91);A=mez(A,np.ones((1,1,3))*np.array([.060,.052,.052]),mar*1.)
    lx,ly=.355,.385;p=np.clip((Y-me)/(1-me),.001,1);ma=nube(X*3/(.6+p),Y*70,8,5);M=np.array([.34,.17,.085])*(.45+.75*ma)[...,None];lu=np.exp(-(((X-lx-.05)/.34)**2+((Y-.865)/.115)**2)**1.15);M*=(.07+1.55*lu)[...,None];A=mez(A,M,ss(me-.001,me+.001,Y))
    co=(X-lx)*.96+(Y-ly)*.10;ho=Y-ly;co2=np.exp(-np.abs(co/(.062+.50*np.clip(ho,0,1)))**4)*ss(0,.02,ho)*(Y<.90);A+=np.array([1.,.70,.34])*(co2*.15*(1-.4*np.clip(ho/.5,0,1))*(.75+.4*nube(X*5,Y*5,3,4)))[...,None]
    def cap(ax,ay,bx,by,w):
        dx,dy=bx-ax,by-ay;t=np.clip(((X-ax)*dx+(Y-ay)*dy)/(dx*dx+dy*dy),0,1);return np.hypot(X-ax-t*dx,Y-ay-t*dy)-w
    # la libreta abierta y la taza
    for s in(-1,1):
        u=(X-.47)/.20+(Y-.86)*.55;q=(s*u>0.012)*(s*u<1.)*(Y>.800+.012*np.abs(u))*(Y<.905+.012*np.abs(u));pa=np.array([.95,.86,.68])*((.10+1.05*lu)*(1-.35*np.exp(-np.abs(u)/.10)))[...,None];re=(np.abs((((Y-.80-.012*np.abs(u))*75)%1)-.5)<.09)*(np.abs(u)>.12)*(np.abs(u)<.9)*(nube(X*50,np.floor((Y-.80-.012*np.abs(u))*75)*7.3,4,2)>.40)*(s<0);pa=np.where(re[...,None],pa*.35,pa);A=np.where(q[...,None],pa,A)
    tx,ty=.745,.800;cu=(np.abs(X-tx)<.052-.10*np.clip(Y-ty,0,1))*(Y>ty-.045)*(Y<ty+.062+.012*np.sqrt(np.clip(1-((X-tx)/.05)**2,0,1)));luz=np.clip(-(X-tx)/.052*.5+.5,0,1);A=mez(A,np.array([.30,.42,.46])*(.06+1.05*luz**2.2)[...,None],cu*1.);el=((X-tx)/.052)**2+((Y-ty+.045)/.013)**2;A=mez(A,np.array([.42,.55,.58])*(.10+.9*luz)[...,None],ss(1.04,.98,el));A=mez(A,np.ones((1,1,3))*np.array([.055,.028,.016]),ss(.84,.78,el));asa=np.abs(np.hypot((X-tx-.056)/.024,(Y-ty+.002)/.030)-1);A=mez(A,np.ones((1,1,3))*np.array([.045,.06,.065]),ss(.20,.14,asa)*(X>tx+.046))
    hu=np.exp(-((X-tx-.018*np.sin((ty-Y)*26)*(ty-Y)*6)/(.008+.10*np.clip(ty-.05-Y,0,1)))**2)*ss(0,.03,ty-.05-Y)*ss(.24,.02,ty-.05-Y);A+=np.array([.9,.85,.8])*(hu*.10)[...,None]
    # el flexo
    n=np.ones((1,1,3));bz=np.minimum.reduce([cap(.165,.775,.150,.50,.0055),cap(.150,.50,lx-.030,.315,.0055)]);A=mez(A,n*np.array([.14,.045,.035]),ss(.001,-.001,bz));A+=np.array([1.,.5,.3])*(np.exp(-((bz+.003)/.0012)**2)*.10)[...,None];A=mez(A,n*np.array([.17,.05,.04]),ss(.001,-.001,np.hypot(X-.150,Y-.50)-.0125));ba_=((X-.165)/.068)**2+((Y-.785)/.016)**2;A=mez(A,np.array([.30,.075,.055])*(.25+1.2*ss(.10,.24,X))[...,None],ss(1.02,.98,ba_))
    g=Y-.300;w=.022+.050*np.clip(g/.085,0,1)**.62;den=(g>0)*(g<.085);lc=np.clip(.5-(X-lx)/w*.5,0,1);A=mez(A,np.array([.62,.13,.085])*(.10+.75*np.exp(-((lc-.68)/.20)**2)+.10*lc)[...,None],den*ss(.0015,-.0015,np.abs(X-lx)-w));A=mez(A,n*np.array([.30,.07,.05]),ss(.001,-.001,redondo(X-lx,Y-.294,.017,.010,.005)));bo=((X-lx)/.072)**2+((Y-.386)/.0125)**2;A=mez(A,n*np.array([1.25,1.02,.70]),ss(1.04,.97,bo));A+=np.array([1.,.72,.36])*(np.exp(-np.hypot((X-lx)*.8,(Y-.392))/.050)*.42)[...,None]
    return grano(halo(np.clip(A,0,1.5),.78,18,.42),.034)
C7=dict(sl5=sl5,nc1=nc1,nc2=nc2,nc3=nc3)
