"""caras6.py : las portadas del techno hecho desde abajo (suelo.py). Piedra, hormigón, hierro y plomo."""
from caras5 import *
U=np.ones((1,1,3),'f4')
def sl1(): # Basalto: columnas de piedra negra al borde del mar, de noche
    A=tinta(np.clip(Y/.7,0,1),[(0,'#04070b'),(.45,'#0d1d28'),(.8,'#274654'),(1,'#5d7f88')]);n=nube(X*3,Y*6,3,5);A+=np.array([.5,.68,.74])*(np.clip(n-.5,0,1)*.35*np.exp(-((Y-.42)/.2)**2))[...,None]
    r=np.random.default_rng(11)
    for f,(w,base,alto,luz,nie) in enumerate(((.034,.50,.16,.55,.72),(.052,.56,.22,.75,.42),(.080,.66,.30,1.,.14))):
        u=(X+.013*f*7)/w;i=np.floor(u).astype(int);v=u-i;m=i.max()+2;h=r.random(m)
        k=np.arange(m)*w;perfil=base-alto*(np.exp(-((k-(.28+.20*f))/.16)**2)*.95+.45*np.exp(-((k-(.86-.12*f))/.10)**2));tope=np.round((perfil+.085*(h-.5))/.018)*.018;ty=tope[i]
        cara=np.where(v<.27,.30,np.where(v<.74,.62,1.));gr=nube(X*90,Y*9,f+2,4);jun=.78+.22*ss(0,.05,np.abs(((Y-ty)/(.11+.05*h[i]))%1-.5)*2);c=np.array([.17,.235,.27])*(cara*luz*(.55+.75*gr)*jun)[...,None]
        # la tapa: un trozo de hexágono que coge la luz del cielo
        e=.22*w*np.minimum(1,np.minimum(v,1-v)/.25);tapa=ss(.001,-.001,np.abs(Y-ty)-e);c=mez(c,U*np.array([.42,.56,.60])*luz*(.6+.6*gr)[...,None],tapa);M=ss(-.001,.001,Y-ty+e);c*=(1-.72*ss(0,.34,Y-ty))[...,None];c=mez(c,U*np.array([.19,.33,.39]),nie*np.clip(.35+.65*ss(ty-.02,ty+.32,Y),0,1));A=mez(A,c,M)
    ag=ss(.80,.84,Y+.03*(nube(X*6,Y*3,8,4)-.5));p=np.clip((Y-.8)/.2,.001,1);o=nube(X*6/(.3+p),8/(.12+p),9,5);W=tinta(np.clip(o*1.2-.25,0,1),[(0,'#03070a'),(.6,'#0c222c'),(1,'#9cc0c4')]);A=mez(A,W,ag);esp=np.clip(nube(X*16,Y*22,5,5)-.44,0,1)*3.2*np.exp(-((Y-.82)/.03)**2);A+=np.array([.75,.9,.92])*esp[...,None]*.55
    return grano(halo(np.clip(A,0,1.3),.85,16,.3),.034)
def sl2(): # Hormigón: un bloque visto desde la acera, y alguien despierto
    q=.62+.62*Y;x=(X-.5)/q+.5;y=-1.15/(Y+.30)+2.0;A=tinta(np.clip(Y/.5,0,1),[(0,'#0b1016'),(1,'#1d2a33')])
    nx,ny=6.,4.6;u=x*nx;v=y*ny;i=np.floor(u);j=np.floor(v);a=u-i;b=v-j;g=nube(X*70,Y*70,2,4);g2=nube(X*5,Y*13,7,5);chor=nube(x*60,y*2.,4,4)
    c=np.array([.47,.485,.47])*(.40+.30*g+.28*g2-.20*np.clip(chor-.45,0,1))[...,None];tab=.90+.10*ss(0,.06,np.abs((v*6)%1-.5)*2);c*=tab[...,None]
    dx,dy=.13,.16;den=(a>dx)*(a<1-dx)*(b>dy)*(b<1-dy);ia=(a-dx)/(1-2*dx);ib=(b-dy)/(1-2*dy);som=np.clip(ss(.02,-.02,ia-.34-.28*ib)+ss(.02,-.02,ib-.30),0,1);fondo=np.array([.30,.32,.32])*(1-.80*som)[...,None]*(.6+.6*g)[...,None]
    vent=(ia>.20)*(ia<.86)*(ib>.24)*(ib<.84);ref=nube(x*7,y*5,5,4);V=tinta(np.clip(ref*.9-.1,0,1),[(0,'#05080b'),(.7,'#101c24'),(1,'#4b626d')]);mar=(np.abs(ia-.53)<.018)|(np.abs(ib-.24)<.02)|(np.abs(ib-.84)<.02);V=np.where(mar[...,None],.025,V);fondo=np.where(vent[...,None],V,fondo);c=np.where(den[...,None],fondo,c);rep=np.exp(-((b-(1-dy))/.03)**2)*(b>1-dy)*(a>dx)*(a<1-dx);c+=(rep*.20)[...,None]
    L=(i==4)*(j==np.floor((-1.15/(.56+.30)+2.0)*ny));cor=np.clip((ia-.22)/.64,0,1);pl=.72+.28*np.sin(cor*52)**2;cal=np.array([1.,.66,.30])*(pl*(1.05-.5*np.abs(ib-.45)))[...,None];c=np.where((L*den*vent*~mar)[...,None]>0,cal,c);c+=np.array([1.,.58,.25])*(L*den*~vent*.28*(ib>.5))[...,None]
    c*=np.array([.80,.95,1.10])*(.30+.95*ss(1.05,-.05,X+.30*(1-Y)))[...,None]+np.array([.03,.04,.05]);A=c;ni=nube(X*2.4,Y*3.2,6,5);A=mez(A,U*np.array([.22,.29,.33]),np.clip(ss(.42,-.05,Y)*(.35+.9*ni),0,.92));return grano(halo(np.clip(A,0,1.3),.8,14,.5),.032)
def sl3(): # Turbina: las palas de frente, a punto de girar
    x,y=X-.5,Y-.5;r=np.hypot(x,y)+1e-6;t=np.arctan2(y,x);N=24;s=(t+1.15*(r/.5)**.85)*N/(2*np.pi);i=np.floor(s);v=s-i;R=.475;ce=.115
    luz=.5+.5*np.cos(t-2.35);luz2=.5+.5*np.cos(t+.55);lam=.10+.90*v**1.7;bri=np.exp(-((v-.93)/.035)**2);sur=.92+.08*np.sin(r*900);c=np.array([.34,.41,.46])*(lam*(.16+1.05*luz**2.2)*sur)[...,None]+np.array([.80,.93,1.])*(bri*(.12+.95*luz**3))[...,None]+np.array([.95,.20,.07])*((.10*lam+bri*.85)*luz2**5)[...,None]
    c*=(ss(.05,.24,r)*(.55+.45*ss(.48,.30,r)))[...,None];c*=(1-.75*np.exp(-(v/.10)**2))[...,None];A=U*np.array([.012,.016,.02])*np.ones((T,T,1));A=mez(A,c,ss(R+.001,R-.001,r))
    z=np.sqrt(np.clip(1-(r/ce)**2,0,1));nx,ny=x/ce,y/ce;d=np.clip(-.55*nx-.55*ny+.62*z,0,1);k=.10+.75*d**1.6+.9*np.clip(-.40*nx-.45*ny+.80*z,0,1)**38;esp=np.abs(((t+np.log(r+.004)*2.6)/(2*np.pi))%1-.5)<.055;C=np.array([.30,.35,.39])*k[...,None];C=np.where((esp*(r>.008)*(r<ce*.93))[...,None],np.array([.86,.88,.86])*(k*.9)[...,None],C);C+=np.array([.9,.2,.07])*(np.clip(.7*nx+.65*ny,0,1)**4*.55)[...,None];A=mez(A,C,ss(ce+.001,ce-.001,r))
    an=np.exp(-((r-R-.016)/.012)**2);A+=np.array([.42,.50,.55])*(an*(.10+.9*luz**3))[...,None]+np.array([.9,.2,.08])*(an*luz2**6*.5)[...,None];to=ss(.0035,.0015,np.hypot(((t/(2*np.pi)*48)%1-.5)*2*np.pi*(R+.034)/48,r-R-.034));A=mez(A,U*(.10+.55*luz**2)[...,None]*np.array([.8,.9,1.]),to)
    return grano(halo(np.clip(A,0,1.3),.82,12,.45),.03)
def sl4(): # Plomo: una bola colgada en una nave vacía, y un rayo de luz con polvo
    fu=.70;A=tinta(np.clip(Y/fu,0,1),[(0,'#07080a'),(.7,'#15181b'),(1,'#23272a')]);g=nube(X*40,Y*40,3,5);m=nube(X*3,Y*5,6,5);A*=(.65+.35*g+.35*m)[...,None]
    for k in range(-3,4):px=.5+k*.17*(1+.0*Y);A=mez(A,U*np.array([.035,.038,.042])*(.7+.6*g)[...,None],ss(.021,.019,np.abs(X-px))*(Y<fu)*.9);A+=(np.exp(-((X-px+.019)/.0022)**2)*(Y<fu)*.07)[...,None]*np.array([.9,.95,1.])
    p=np.clip((Y-fu)/(1-fu),.001,1);su=nube((X-.5)*4/(.12+p),6/(.12+p),8,5);F=np.array([.105,.11,.115])*(.45+.9*su)[...,None];cx,cy,R=.5,.52,.175
    ra=(X-(.5+.43*(Y-.52)*-1))/(.10+.16*Y);sh=np.exp(-np.abs(ra)**3.2)*(.16+.55*Y);po=nube(X*6-Y*3,Y*6,4,5);ch=np.exp(-(((X-.38)/.24)**2+((Y-.865)/.052)**2)**1.4);F+=np.array([.95,.93,.85])*(ch*(.30+.75*su))[...,None];som=np.exp(-(((X-.60)/.20)**2+((Y-.865)/.035)**2)**1.2);F*=(1-.86*som)[...,None];A=mez(A,F,ss(fu-.001,fu+.003,Y));A+=np.array([.95,.92,.83])*(sh*(Y<.90)*(.08+.34*po)*np.clip(1.15-.5*Y,0,1))[...,None]
    cab=ss(.0042,.0028,np.abs(X-cx))*(Y<cy-R+.004);tr=.35+.65*(np.sin((Y*1.0+X*2)*520)*.5+.5);A=mez(A,U*np.array([.34,.35,.35])*tr[...,None],cab);A=mez(A,U*np.array([.10,.105,.11])*(1+1.8*np.exp(-((X-cx+.012)/.006)**2))[...,None],ss(.001,-.001,redondo(X-cx,Y-(cy-R-.006),.024,.016,.005)))
    x,y=(X-cx)/R,(Y-cy)/R;r=np.hypot(x,y);z=np.sqrt(np.clip(1-r*r,0,1));b=nube(x*3+z,y*3,7,5)-.5;b2=nube(x*16+z*3,y*16,9,4)-.5;nx,ny=x+.28*b+.10*b2,y+.28*b-.10*b2;d=np.clip(.42*nx-.72*ny+.52*z,0,1);C=np.array([.50,.53,.56])*(.045+.62*d**1.35*(.75+.5*(b2+.5)))[...,None]+np.array([1.,.98,.92])*(np.clip(.30*nx-.52*ny+.80*z,0,1)**22*.55)[...,None]+np.array([.55,.58,.60])*(np.clip(ny*.9-.05,0,1)**3*.18*(r<1))[...,None];C*=(1-.5*ss(.86,1.,r))[...,None];A=mez(A,C,ss(1.004,.996,r))
    q=np.random.default_rng(5);P=np.zeros((T,T),'f4')
    for _ in range(170):
        yy=q.random()*.86;xx=.5-.43*(yy-.52)+(q.random()-.5)*.24*(.5+yy);a,o=int(yy*T),int(np.clip(xx,0.01,.98)*T);w=q.integers(1,3);P[a:a+w,o:o+w]=q.random()
    A+=np.array([1.,.96,.86])*(P*.55)[...,None];return grano(halo(np.clip(A,0,1.3),.8,16,.45),.034)
C6=dict(sl1=sl1,sl2=sl2,sl3=sl3,sl4=sl4)
