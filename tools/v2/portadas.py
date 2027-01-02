"""portadas.py [ids…] : una portada por canción, dibujada con cálculo (ni fotos ni imágenes de nadie). Cada una con una técnica distinta:
   piedra y sombra por trazado de rayos, cristal acanalado, humo, serigrafía, cianotipia, larga exposición, tela, grabado…  Salida: v2/caras/{id}.webp"""
import sys,os,math,numpy as np
from numba import njit,prange
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as gf,map_coordinates as mc,gaussian_filter1d as gf1
R=os.path.abspath(os.path.dirname(__file__)+'/../..');SAL=R+'/v2/caras';os.makedirs(SAL,exist_ok=True);T=1280
Y,X=np.mgrid[0:T,0:T].astype('f4')/T
def hx(c):return np.array([int(c[i:i+2],16)/255 for i in(1,3,5)],'f4')
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mez(a,b,t):return a*(1-t[...,None])+b*t[...,None]
def tinta(v,cs):
    """Pasa un gris a una escala de colores: cs=[(valor,color)…]"""
    p=[c[0] for c in cs];q=np.array([hx(c[1]) for c in cs]);return np.stack([np.interp(v,p,q[:,i]) for i in range(3)],-1).astype('f4')
def grano(im,k=.03,s=.6,seed=3):
    g=gf(np.random.default_rng(seed).normal(0,1,(T,T)).astype('f4'),s);g/=g.std();l=im.mean(-1);return im+(g*k*(.35+1.3*np.sqrt(np.clip(l*(1-l),0,1))))[...,None]
def halo(im,u=.7,s=26,k=.6):
    b=np.maximum(im-u,0);return im+k*np.stack([gf(b[...,i],s)+.6*gf(b[...,i],s*3) for i in range(3)],-1)
def lienzo(m=2):i=Image.new('L',(T*m,T*m),0);return i,ImageDraw.Draw(i)
def baja(i):return np.asarray(i.resize((T,T),Image.LANCZOS),'f4')/255
@njit(cache=True)
def _h(i,j,s):n=(i*374761393+j*668265263+s*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return ((n^(n>>16))&0xffffff)/16777215.
@njit(cache=True)
def ru(x,y,s):
    i=math.floor(x);j=math.floor(y);u=x-i;v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);i=int(i);j=int(j)
    return (_h(i,j,s)*(1-u)+_h(i+1,j,s)*u)*(1-v)+(_h(i,j+1,s)*(1-u)+_h(i+1,j+1,s)*u)*v
@njit(cache=True)
def fb(x,y,s,o):
    a=.5;t=0.;n=0.
    for k in range(o):t+=a*ru(x,y,s+k);n+=a;a*=.5;x,y=1.62*x-1.18*y+3.1,1.18*x+1.62*y+7.7
    return t/n
@njit(parallel=True,cache=True)
def nube(x,y,s,o):
    r=np.empty(x.shape,np.float32)
    for i in prange(x.shape[0]):
        for j in range(x.shape[1]):r[i,j]=fb(x[i,j],y[i,j],s,o)
    return r
# ---------- trazado de rayos
@njit(cache=True)
def caja(x,y,z,a,b,c,r=0.):
    x=abs(x)-a+r;y=abs(y)-b+r;z=abs(z)-c+r;return math.sqrt(max(x,0)**2+max(y,0)**2+max(z,0)**2)+min(max(x,max(y,z)),0.)-r
@njit(cache=True)
def sm(a,b,k):h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25
@njit(cache=True)
def el(x,y,z,a,b,c):k=math.sqrt((x/a)**2+(y/b)**2+(z/c)**2);q=math.sqrt((x/a/a)**2+(y/b/b)**2+(z/c/c)**2);return k*(k-1)/max(q,1e-6)
@njit(cache=True)
def mapa(e,x,y,z):
    if e==0: # hormigón: una escalera en espiral de bloques
        d=y+1.2;ang=math.atan2(z,x);r=math.hypot(x,z);n=18
        for k in range(-9,10):
            a=k*2*math.pi/n+.1;q=(ang-a+math.pi)%(2*math.pi)-math.pi
            if abs(q)>1.15:continue
            c,s=math.cos(-a),math.sin(-a);u=x*c-z*s;v=x*s+z*c;d=min(d,caja(u-1.75,y-(k*.27+.25),v,1.25,.125,.36,.012),caja(u-3.05,y-(k*.27+.72),v,.07,.62,.5,.01))
        d=min(d,math.hypot(x,z)-.52);return min(d,caja(x+3.9,y-1,z+2.2,.5,6,2.2,.02),caja(x,y-1,z+4.4,7,7,.3))
    if e==1: # casquillos
        d=y
        for k in range(3):
            px,pz=((0.,0.),(-1.15,-.9),(1.5,-2.0))[k];u=x-px;v=z-pz;yy=y
            r=math.hypot(u,v);b=max(r-.36+.045*max(0.,min(1.,(yy-1.75)/.28)),abs(yy-1.05)-1.04);b=max(b,-(max(r-.285,1.0-yy)));b=min(b,max(r-.385,abs(yy-.06)-.06)-.004);b=max(b,-(max(abs(r-.40)-.055,abs(yy-.19)-.045)));d=min(d,b)
            if k==0:h=max(0.,yy-1.95);rr=.285*math.sqrt(max(0.,1-(h/1.05)**2))if h<1.05 else 0.;d=min(d,max(math.hypot(u,v)-rr,1.9-yy,yy-3.0)*.55)
        u=x+.75;v=z-1.35;c,s=math.cos(.5),math.sin(.5);a=u*c+v*s;b_=-u*s+v*c;r=math.hypot(y-.36,b_);b=max(r-.36,abs(a)-.95);b=max(b,-max(r-.285,-a-.6));d=min(d,min(b,max(r-.385,abs(a+.93)-.05)));return d
    if e==2: # pasillo visto por la mirilla
        d=min(y+1.1,1.35-y);d=min(d,1.15-abs(x));q=(z%2.4)-1.2;d=max(d,-caja(abs(x)-1.2,y+.15,q,.12,.95,.42));d=min(d,z+1.)if z<-.5 else d;d=min(d,13.-z)
        u=x-.10;v=z-1.75;f=sm(math.sqrt(u*u+((y-.50)*.84)**2+v*v)-.125,caja(u,y-.30,v,.05,.12,.05,.04),.07);f=sm(f,sm(caja(u,y+.12,v,.20,.30,.09,.09),caja(u,y+.62,v,.19,.42,.09,.05),.1),.09);f=sm(f,caja(abs(u)-.245-.04*max(0.,-y+.1),y+.16,v,.05,.34,.055,.05),.05);f=min(f,max(math.hypot(u,v)-.235,abs(y-.585)-.008),max(math.hypot(u,v)-.135,abs(y-.65)-.075));f=min(f,caja(abs(u)-.10,y+1.06,v+.05,.06,.05,.13,.03));return min(d,f*.8)
    if e==3: # cabeza
        c=el(x,y-.32,z+.08,.74,.86,.88);c=sm(c,el(x,y+.42,z-.16,.5,.62,.56),.36);c=sm(c,el(x,y+.86,z-.44,.2,.15,.2),.22);n=el(x,y+.10,z-.92,.105,.30,.15);n=sm(n,el(x,y+.26,z-.99,.15,.1,.13),.12);c=sm(c,n,.14);c=sm(c,el(x,y-.19,z-.68,.46,.09,.2),.16)
        ax=abs(x);c=-sm(-c,el(ax-.27,y-.0,z-.90,.17,.105,.16),.12);c=sm(c,el(ax-.27,y-.0,z-.64,.145,.11,.12),.03);c=sm(c,el(ax-.40,y+.24,z-.52,.17,.14,.16),.2);c=sm(c,el(x,y+.53,z-.78,.22,.052,.1),.06);c=sm(c,el(x,y+.61,z-.76,.18,.058,.1),.05);c=sm(c,el(ax-.76,y+.02,z+.02,.08,.22,.13),.05)
        c=sm(c,max(math.hypot(x,z+.22)-.42,y+.5),.22);return sm(c,el(x,y+2.35,z+.3,1.5,.75,.7),.3)
    if e==4: # tres lámparas
        d=y+1.5
        for k in range(3):
            px=(k-1)*1.7;py=(.35,.75,.05)[k];pz=(0.,-.7,.5)[k];r=math.hypot(x-px,z-pz);h=y-py;q=max(abs(r-(.52-.62*h))-.018,abs(h-.22)-.3)*.8;d=min(d,q,max(r-.012,-(h-.5)),math.sqrt((x-px)**2+(h-.05)**2+(z-pz)**2)-.13)
        return min(d,caja(x,y+1.0,z,3.1,.05,1.15,.03))
    return 1e3
@njit(cache=True)
def norma(e,x,y,z):
    h=.0012;a=mapa(e,x+h,y-h,z-h);b=mapa(e,x-h,y-h,z+h);c=mapa(e,x-h,y+h,z-h);d=mapa(e,x+h,y+h,z+h);u=a-b-c+d;v=-a-b+c+d;w=-a+b-c+d;n=math.sqrt(u*u+v*v+w*w)+1e-9;return u/n,v/n,w/n
@njit(cache=True)
def marcha(e,ox,oy,oz,dx,dy,dz,m,p=.9):
    t=.01
    for _ in range(320):
        d=mapa(e,ox+dx*t,oy+dy*t,oz+dz*t)
        if d<.0006*(1+t):return t
        t+=d*p
        if t>m:break
    return -1.
@njit(cache=True)
def sombra(e,x,y,z,a,b,c,m,k):
    r=1.;t=.02
    for _ in range(110):
        h=mapa(e,x+a*t,y+b*t,z+c*t);r=min(r,k*h/t)
        if r<.002:return 0.
        t+=max(.012,min(h*.8,.3))
        if t>m:break
    return r*r*(3-2*r)
@njit(parallel=True,cache=True)
def rayos(e,ro,ta,fov,ojo,L,suave,N):
    """Devuelve por píxel: distancia, normal (3), luz con sombra, oclusión, punto (3), dirección (3)."""
    S=np.zeros((N,N,12),np.float32);ox,oy,oz=ro[0],ro[1],ro[2];fx,fy,fz=ta[0]-ox,ta[1]-oy,ta[2]-oz;m0=math.sqrt(fx*fx+fy*fy+fz*fz);fx/=m0;fy/=m0;fz/=m0;m1=math.hypot(fx,fz);rx,rz=-fz/m1,fx/m1;ux,uy,uz=-rz*fy,rz*fx-rx*fz,rx*fy
    for i in prange(N):
        for j in range(N):
            px=(j+.5)/N*2-1;py=1-(i+.5)/N*2
            if ojo:
                q=math.hypot(px,py);a=q*fov;k=math.sin(a)/max(q,1e-6);c=math.cos(a)
            else:k=fov;c=1.
            dx=fx*c+rx*px*k+ux*py*k;dy=fy*c+uy*py*k;dz=fz*c+rz*px*k+uz*py*k;m2=math.sqrt(dx*dx+dy*dy+dz*dz);dx/=m2;dy/=m2;dz/=m2;t=marcha(e,ox,oy,oz,dx,dy,dz,40.);S[i,j,0]=t;S[i,j,9]=dx;S[i,j,10]=dy;S[i,j,11]=dz
            if t<0:continue
            x=ox+dx*t;y=oy+dy*t;z=oz+dz*t;na,nb,nc=norma(e,x,y,z);S[i,j,1]=na;S[i,j,2]=nb;S[i,j,3]=nc;S[i,j,6]=x;S[i,j,7]=y;S[i,j,8]=z
            if suave<0:lx,ly,lz=L[0]-x,L[1]-y,L[2]-z
            else:lx,ly,lz=L[0],L[1],L[2]
            m=math.sqrt(lx*lx+ly*ly+lz*lz);lx/=m;ly/=m;lz/=m;dif=max(0.,na*lx+nb*ly+nc*lz)
            if dif>0:S[i,j,4]=dif*sombra(e,x+na*.004,y+nb*.004,z+nc*.004,lx,ly,lz,m if suave<0 else 20.,abs(suave))
            o=0.;w=1.
            for h_ in range(1,7):
                h=.07*h_*h_*.6+.02;o+=(h-mapa(e,x+na*h,y+nb*h,z+nc*h))*w;w*=.62
            S[i,j,5]=min(1.,max(0.,1-.95*o))
    return S
def v3(*a):return np.array(a,float)
def cam(e,ro,ta,fov,L,suave=14,ojo=False,N=T):return rayos(e,v3(*ro),v3(*ta),fov,ojo,v3(*L),float(suave),N)
# ---------- las escenas
def tp1(): # La tercera planta: una fachada a oscuras y una sola planta encendida
    m=2;w=T*m;im=Image.new('RGB',(w,w),(15,17,20));d=ImageDraw.Draw(im);r=np.random.default_rng(5);lu=Image.new('RGB',(w,w));dl=ImageDraw.Draw(lu);nx,ny=7,6;bw=w/nx;bh=w/ny
    for j in range(ny):
        for i in range(nx):
            x,y=i*bw,j*bh;d.rectangle([x,y+bh*.76,x+bw,y+bh],fill=(44,47,50));d.rectangle([x,y+bh*.755,x+bw,y+bh*.785],fill=(66,69,71));d.rectangle([x,y,x+bw*.13,y+bh],fill=(35,38,41));d.rectangle([x+bw*.13,y,x+bw*.15,y+bh],fill=(8,9,11))
            a,b,c,e=x+bw*.19,y+bh*.1,x+bw*.95,y+bh*.755;on=j==3;enc=on and i!=4
            if enc:
                for k in range(60):
                    q=k/59;v=(1-abs(q-.32)*.9)*(.75+.25*r.random()*0+.12*((i*37)%5)/5);col=tuple(int(255*z*v) for z in(1.,.66,.27));yy=b+(e-b)*q;d.rectangle([a,yy,c,yy+(e-b)/59+1],fill=col);dl.rectangle([a,yy,c,yy+(e-b)/59+1],fill=col)
                co=.34 if i%3 else .16
                for k in range(9):xx=a+(c-a)*co*k/9;d.rectangle([xx,b,xx+(c-a)*co/18,e],fill=(150-6*k,84-4*k,30))
            else:
                for k in range(40):q=k/39;v=16+10*q+(7 if (i+j)%4==0 else 0);d.rectangle([a,b+(e-b)*q,c,b+(e-b)*q+(e-b)/39+1],fill=(int(v*.8),int(v),int(v*1.2)))
            if i==2 and on: # alguien, de pie, mirando
                cx=(a+c)/2+bw*.1;hh=e-b;k=hh*.105;s=(13,8,5);d.ellipse([cx-k*.82,b+hh*.24-k,cx+k*.82,b+hh*.24+k*1.05],fill=s);d.rounded_rectangle([cx-k*.36,b+hh*.3,cx+k*.36,b+hh*.44],8,fill=s);d.polygon([(cx-k*.4,b+hh*.38),(cx-k*2.1,b+hh*.47),(cx-k*2.35,e),(cx+k*2.35,e),(cx+k*2.1,b+hh*.47),(cx+k*.4,b+hh*.38)],fill=s)
            d.rectangle([(a+c)/2-w*.0016,b,(a+c)/2+w*.0016,e],fill=(9,10,12));d.rectangle([a,b,c,b+w*.003],fill=(8,8,9))
    A=np.asarray(im.resize((T,T),Image.LANCZOS),'f4')/255;L=np.asarray(lu.resize((T,T),Image.LANCZOS),'f4')/255
    n=nube(X*9,Y*9,3,6);ch=nube(X*70,Y*2.2,8,4);muro=(A.max(-1)<.3)&(A.max(-1)>.12);A*=np.where(muro,.55+.55*n+.35*ch,1)[...,None]
    G=np.stack([gf(L[...,i],30)*.55+gf(L[...,i],110)*.8 for i in range(3)],-1);A=A+G*(.25+.75*np.where(muro,1,.2))[...,None]
    s=.13;k=1/(1+s*(1-Y));A=np.stack([mc(A[...,i],[Y*T*.96+T*.02,((X-.5)*(1-s*(1-Y))+.5)*(T-1)],order=1,mode='nearest') for i in range(3)],-1) # visto desde la calle
    return grano(halo(A*(.62+.5*ss(1.1,.2,np.hypot(X-.42,Y-.6)))[...,None],.8,14,.5),.035)
def tp2(): # Más cerca: alguien detrás de un cristal acanalado
    d=lambda x,y,a,b,cx,cy:np.sqrt(((x-cx)/a)**2+((y-cy)/b)**2)
    def fig(x,y):
        h=ss(1.08,.92,d(x,y,.128,.172,.53,.33));p=ss(1.1,.9,d(x,y,.17,.2,.535,.285))*ss(.52,.38,y);c=ss(.075,.055,abs(x-.53)-.0)*ss(.4,.45,y)*ss(.7,.6,y);yy=.555+.42*np.clip(abs(x-.53)-.05,0,1)**1.35+.02;o=ss(-.012,.02,y-yy);m=ss(1.1,.86,d(x,y,.055,.1,.27,.56))*.0
        luz=np.clip(.62+2.3*(x-.5)*-1,0,1.25);return h,np.maximum(p*(1-h*.55),0),np.maximum(c,o),luz
    n=30;u=X*n;i=np.floor(u);f=u-i-.5;x=(i+.5)/n+f/n*2.5+.010*np.sin(i*1.7);y=Y
    fondo=tinta(np.clip(.16+.62*np.exp(-((x-.18)**2*7+(y-.3)**2*4))+.2*np.exp(-((x-.95)**2*9+(y-.75)**2*5)),0,1),[(0,'#0a0205'),(.3,'#4a0710'),(.6,'#c4151b'),(1,'#ff6a3a')])
    h,p,c,l=fig(x,y);A=fondo;A=mez(A,np.stack([.17*l,.02*l,.03*l],-1)+.01,c);A=mez(A,np.stack([.05+.02*l,.006*l,.012*l],-1),p);A=mez(A,np.stack([.95*l**1.4,.27*l**1.8,.17*l**2],-1)*.8+.03,h*(1-.86*ss(.02,-.05,(x-.53)*-.75+(y-.27)*-.55))) 
    A=np.stack([gf(A[...,i],[9,1.0]) for i in range(3)],-1)
    e=np.abs(f)*2;A=A*(1-.42*ss(.72,1,e))[...,None]+(.10*np.exp(-((f+.27)/.045)**2)+.22*np.exp(-((f+.40)/.02)**2)*(.35+A[...,0]))[...,None]*hx('#ffd9c4');return grano(A,.03)
def tp3(): # Hormigón
    q=cam(0,(5.0,4.4,6.6),(-.35,.35,0),.36,(.62,.7,.18),30);n=nube(q[...,6]*2.2+q[...,8]*1.3,q[...,7]*2.6,4,6);p=nube(q[...,6]*26+q[...,8]*31,q[...,7]*28,9,3);enc=(np.abs((q[...,7]*2.0)%1-.5)>.488)&(np.abs(q[...,2])<.4)
    v=(q[...,4]*1.0+.17*q[...,5]*(.6+.4*q[...,2]))*(.72+.42*n)*(1-.38*ss(.70,.8,p));v=np.where(enc,v*.72,v);v=np.where(q[...,0]<0,.02,v);return grano(tinta(np.clip(v*1.12,0,1),[(0,'#0b0c0d'),(.16,'#2e3032'),(.5,'#8d8a83'),(.8,'#d3cdc0'),(1,'#f6f0e2')]),.05,.7)
def tp4(): # Humo de máquina
    x,y=X*2.1,Y*2.1;a=nube(x+3,y,1,6);b=nube(x+9,y+4,2,6);c=nube(x+3.4*a+1,y+3.1*b,3,6);d=nube(x+3.6*c+2,y+3.6*a+5,4,7);v=np.clip((d-.32)*2.3,0,1)**1.25
    lx,ly=.77,-.08;dx,dy=X-lx,Y-ly;an=np.arctan2(dx,dy);ha=np.exp(-((an+.42)/.20)**2)*.95+np.exp(-((an-.10)/.055)**2)*.4;di=np.hypot(dx,dy);l=ha*np.exp(-di*1.15)*1.9+.05*np.exp(-di*2)
    z=v*(l+.07)+l*.10*(1-v);A=tinta(np.clip(z,0,1),[(0,'#020506'),(.12,'#082226'),(.35,'#14595a'),(.62,'#58b3a1'),(.85,'#d2efd0'),(1,'#fffdf0')]);return grano(halo(A,.8,30,.35),.035)
def tp5(): # Corriente: torre eléctrica en dos tintas, a contrapicado
    im,d=lienzo(3);w=T*3;P=lambda x,y,z:(w*(.50+(x*.92+z*.33)*1.0/(1+y*.62)),w*(1.10-1.22*(1-1/(1+y*.62))*1.42-z*.03/(1+y*.6)));l=lambda a,b,g:d.line([P(*a),P(*b)],fill=255,width=max(2,int(g*w/(1+a[1]*.34))))
    an=lambda y:.62*(1-y/5.2)**1.5+.075 if y<4 else .115;ys=[0,.62,1.18,1.7,2.18,2.62,3.0,3.34,3.66,3.96,4.3,4.65,5.0,5.35,5.7,6.05,6.4];g=.0074
    for a,b in zip(ys[:-1],ys[1:]):
        p,q=an(a),an(b);E=[(p,-p),(p,p),(-p,p),(-p,-p)];F=[(q,-q),(q,q),(-q,q),(-q,-q)]
        for k in range(4):
            x0,z0=E[k];x1,z1=F[k];x2,z2=E[(k+1)%4];x3,z3=F[(k+1)%4];l((x0,a,z0),(x1,b,z1),g*1.5);l((x0,a,z0),(x3,b,z3),g*.6);l((x2,a,z2),(x1,b,z1),g*.6);l((x1,b,z1),(x3,b,z3),g*.6)
    for y,lon in((4.0,1.55),(4.9,1.95),(5.8,1.35)):
        for s in(-1,1):
            for z in(-.1,.1):
                l((s*.1,y,z),(s*lon,y+.12,0),g);l((s*.1,y+.38,z),(s*lon,y+.12,0),g*.9)
                for k in range(6):u=k/6;l((s*(.1+u*(lon-.1)),y+.12*u,z*(1-u)),(s*(.1+(u+.09)*(lon-.1)),y+.38-(.26)*(u+.09),z*(1-u)),g*.5)
            x0,y0=P(s*lon,y+.12,0);d.line([(x0,y0),(x0,y0+w*.034)],fill=255,width=int(w*.006))
            for k in range(4):d.ellipse([x0-w*.0085,y0+w*(.008+.007*k),x0+w*.0085,y0+w*(.0125+.007*k)],fill=255)
            for c in range(2):
                pts=[(x0+s*0+(xx:=t)*w*(.95 if s>0 else -.95)*(1 if c else .0) if c else x0-s*t*w*.0+(t*w*(1.0 if s<0 else -1.0))*.0+s*t*w*.8,y0+w*.036+w*(.55*(t*t)*(.35 if c else 1.)-(.30 if c else .05)*t+ .0)) for t in np.linspace(0,1,40)];d.line(pts,fill=255,width=int(w*.0022))
    t=baja(im);n=nube(X*3,Y*3,2,5);pa=nube(X*180,Y*180,6,2);tr=ss(.52,.6,pa+.0*t+.36);t2=np.clip(t*(.86+.3*tr),0,1);sol=ss(.305,.300,np.hypot(X-.5,Y-.40));t0=np.roll(sol,(5,-7),(0,1))
    a=1.05;c,s=math.cos(a),math.sin(a);per=.0105;U=(X*c+Y*s)/per;V=(-X*s+Y*c)/per;tono=np.clip(.10+.62*Y,0,1);pt=ss(.06,-.06,np.hypot(U-np.round(U),V-np.round(V))-.60*np.sqrt(tono))
    A=np.ones((T,T,3),'f4')*hx('#e8ff2a');A=mez(A,A*hx('#b9d400')*.95,pt*.55);A=mez(A,np.ones(3,'f4')*hx('#ff3d1f'),t0*(.93+.07*n));A=mez(A,np.ones(3,'f4')*hx('#121208'),t2);return grano(A,.028)
def tp6(): # Última bala: latón a oscuras
    ro=(1.9,2.1,5.6);q=cam(1,ro,(.05,1.18,-.1),.40,(-3.5,5.0,2.2),-26);n=q[...,1:4];d=q[...,9:12];r=d-2*(d*n).sum(-1,keepdims=True)*n;su=q[...,7]<.004
    def amb(r):
        a=np.arctan2(r[...,0],r[...,2]);y=r[...,1];t=ss(.055,.0,abs(((a+1.15+math.pi)%(2*math.pi))-math.pi)-.17)*ss(-.25,.1,y);k=ss(.05,.0,abs(((a-1.75+math.pi)%(2*math.pi))-math.pi)-.07)*ss(-.3,.0,y);g=.10*np.exp(-((((a+1.15+math.pi)%(2*math.pi))-math.pi)/.75)**2)+.05*np.exp(-((((a-1.75+math.pi)%(2*math.pi))-math.pi)/.8)**2);return np.stack([2.6*t+1.9*k+2.6*g+.03,2.4*t+.16*k+2.2*g+.026,2.05*t+.10*k+1.9*g+.024],-1)
    lat=np.array([1.,.70,.33]);fr=(1-np.clip(-(d*n).sum(-1),0,1))**4;me=amb(r)*(lat+(1-lat)*fr[...,None])*(.35+.65*q[...,5])[...,None]+lat*(.10*q[...,4])[...,None];ray=1+.10*(nube(q[...,7]*160,np.arctan2(q[...,6],q[...,8])*.6,3,2)-.5);me*=ray[...,None];me=np.where(((q[...,7]>1.96)&(np.hypot(q[...,6],q[...,8])<.40))[...,None],me*np.array([1.05,.72,.62]),me)
    luz=np.exp(-((q[...,6]+.2)**2+(q[...,8]-.2)**2)*.16);an=nube(q[...,6]*3.5,q[...,8]*3.5,5,6);sue=(np.array([.62,.075,.055])*(q[...,4]*1.15+.05)[...,None]*luz[...,None]*(q[...,5]**1.4)[...,None])*(.72+.5*an)[...,None]
    A=np.where(su[...,None],sue,me);A=np.where(q[...,:1]<0,np.array([.03,.005,.006]),A);A=mez(A,np.array([.045,.006,.008]),ss(7,17,q[...,0]));A=A/(1+.32*A);return grano(halo(np.clip(A,0,2)**.92,.75,16,.45),.03)
def hn1(): # Perfil bajo: larga exposición, a ras de asfalto
    A=np.zeros((T,T,3),'f4');h=.40;cie=tinta(np.clip(Y/h,0,1),[(0,'#06070f'),(.6,'#141433'),(.92,'#4a2b56'),(1,'#a4506a')]);A[:]=cie;r=np.random.default_rng(8);im=Image.new('L',(T,T),0);d=ImageDraw.Draw(im);v=Image.new('L',(T,T),0);dv=ImageDraw.Draw(v);x=0
    while x<T:
        w=int(r.integers(26,96));al=int(T*(.035+.15*r.random()**2*(1+1.4*math.exp(-((x/T-.62)/.16)**2))));d.rectangle([x,T*h-al,x+w,T*h],fill=255)
        for a in range(x+5,x+w-5,9):
            for b in range(int(T*h-al)+7,int(T*h)-4,11):
                if r.random()<.22:dv.rectangle([a,b,a+3,b+4],fill=int(90+165*r.random()))
        x+=w+int(r.integers(0,8))
    e=np.asarray(im,'f4')/255;A=mez(A,np.array([.022,.02,.045]),e);A+=(np.asarray(v,'f4')/255)[...,None]*np.array([1,.72,.4])*.8
    yy=np.clip(Y-h,1e-4,1);A=np.where((Y>h)[...,None],np.array([.02,.02,.034])*(1+.7*(nube((X-.62)/yy*.7+9,.25/yy*7,4,5)))[...,None],A);cur=.10*np.exp(-yy*7);xs=(X-.62+cur-.10)/yy
    def raya(c,w,col,al,k,seed):
        z=np.clip(yy-al,1e-4,1);u=(X-.62+cur-.10)/yy;g=np.exp(-((u-c)/(w*(1+.25*np.sin(seed*3+yy*5))))**2)+.22*np.exp(-np.abs(u-c)/(w*4));t=(.65+.35*nube(yy*9+seed,X*0+seed,seed,3))*ss(.0,.016,Y-h)*ss(.0,1.,.35+yy*1.6);return (g*t*k)[...,None]*hx(col)
    for i in range(15):A+=raya(-3.1+r.random()*2.35,.008+.026*r.random(),['#ff2a1c','#ff3f22','#ff1530','#ff7a2a'][i%4],0,.95+.6*r.random(),i+1)
    for i in range(13):A+=raya(.55+r.random()*2.9,.008+.028*r.random(),['#fff0cf','#ffe2a8','#dfeaff','#fff7e6'][i%4],0,.75+.55*r.random(),i+31)
    for c in(-.14,.02):A+=(np.exp(-((xs-c)/.012)**2)*ss(0,.02,Y-h)*(.5+.5*ss(-.1,.1,np.sin(18/yy**.8)))*.35)[...,None]*hx('#d7d2c4')
    A+=(np.exp(-((Y-h)/.012)**2)*np.exp(-((X-.6)/.32)**2))[...,None]*hx('#ff9a6b')*.75;A=A/(1+.38*A)*1.12;return grano(halo(A,.72,15,.55),.03)
def hn2(): # Cúbreme: tela
    x,y=X,Y;a=nube(x*1.6+2,y*1.6,1,3);b=nube(x*1.3+7,y*1.3+3,2,3);s=(x*.74+y*.95)*1.0+.62*(a-.5)+.0;t=(x*.95-y*.74)+.5*(b-.5);h=0
    for f,am,p,k in((3.1,.090,0.,1.),(5.3,.050,1.7,.8),(8.7,.022,4.1,1.6),(14.,.007,2.2,2.4)):
        g=np.sin((s*f+k*.55*np.sin(t*2.1+p)+.35*b*k)*2*math.pi+p);h=h+am*(1-np.abs(g))**1.0*(.45+.9*nube(t*2.4+p,s*1.2,int(p*3)+4,3))
    h=gf(h,5)*1.25+.05*a;gy,gx=np.gradient(h*T);n=np.stack([-gx,-gy,np.ones_like(h)],-1)/2.;n/=np.linalg.norm(n,axis=-1,keepdims=True);l=v3(-.55,-.62,.56);l/=np.linalg.norm(l);df=np.clip((n*l).sum(-1),0,1);hv=l+v3(0,0,1);hv/=np.linalg.norm(hv);sp=np.clip((n*hv).sum(-1),0,1);l2=v3(.8,.35,.4);l2/=np.linalg.norm(l2);rb=np.clip((n*l2).sum(-1),0,1)
    oc=np.clip(1+ (h-gf(h,34))*16,.12,1.35);hilo=1+.05*np.sin((X*.7+Y*.71)*T*1.15);v=(df*.62*oc+sp**18*.42+sp**70*.22)*hilo;A=tinta(np.clip(v,0,1),[(0,'#030a1c'),(.22,'#0a2356'),(.5,'#1f57b8'),(.75,'#7eb1ee'),(1,'#f0f6ff')]);A+=(rb**3*.34*oc)[...,None]*hx('#e0567a');return grano(A,.026)
def hn3(): # Doble llave: cianotipia
    def llave(d,cx,cy,k,g,f,dn):
        c,s=math.cos(g),math.sin(g);q=lambda x,y:(T*3*(cx+(x*c-y*s)*k),T*3*(cy+(x*s+y*c)*k));z=lambda P,v:d.polygon([q(*p) for p in P],fill=v);ci=lambda x,y,r,v,n=90:z([(x+r*math.cos(i*2*math.pi/n),y+r*math.sin(i*2*math.pi/n)) for i in range(n)],v)
        if f:
            ci(0,0,.21,255);ci(0,0,.13,0);[ci(.20*math.cos(i*2.0944+math.pi),.20*math.sin(i*2.0944+math.pi),.095,255) for i in range(3)];[ci(.20*math.cos(i*2.0944+math.pi),.20*math.sin(i*2.0944+math.pi),.048,0) for i in range(3)];z([(.18,-.034),(1.18,-.034),(1.21,0),(1.18,.034),(.18,.034)],255);[z([(x,-.056),(x+.035,-.056),(x+.035,.056),(x,.056)],255) for x in(.24,.30,1.12)]
        else:
            ci(0,0,.235,255,8);ci(-.10,0,.055,0);z([(.18,-.07),(1.16,-.07),(1.24,-.01),(1.24,.03),(.18,.03)],255);z([(.3,-.022),(1.18,-.022),(1.18,-.008),(.3,-.008)],120)
        x=.98 if f else .34
        for i,h in enumerate(dn):
            if f:z([(x+i*.062,.03),(x+i*.062+.058,.03),(x+i*.062+.058,h),(x+i*.062,h)],255)
            else:z([(x+i*.095-.05,.025),(x+i*.095-.012,h),(x+i*.095+.022,h),(x+i*.095+.055,.025)],255)
    i1,d1=lienzo(3);llave(d1,.24,.29,.56,.62,1,(.25,.17,.25));i2,d2=lienzo(3);llave(d2,.74,.23,.56,2.28,0,(.10,.065,.12,.08,.115,.06,.095,.075));a,b=baja(i1),baja(i2)
    L=np.clip(1-(1-.92*a)*(1-.92*b),0,1);som=np.maximum(gf(a,9)*.42,gf(b,20)*.40);pa=nube(X*5,Y*5,2,6);fi=nube(X*220,Y*30,7,2);ex=np.clip(1-np.maximum(L*.97,som*(1-L)*.95),0,1)
    bo=ss(.045,.06,np.minimum(np.minimum(X,1-X),np.minimum(Y,1-Y))+.026*(nube(X*14,Y*14,5,4)-.5)+.012*(nube(X*90,Y*3,6,2)-.5));w=ex*bo*(.80+.34*pa)*(.95+.1*fi);A=tinta(np.clip(w,0,1),[(0,'#f3efdf'),(.2,'#b9cfdc'),(.5,'#3f7fb0'),(.8,'#0d4684'),(1,'#062a5c')]);return grano(A,.02,.9)
def hn4(): # Suela de goma: la huella, estampada
    im,d=lienzo(3);w=T*3;q=lambda x,y:(w*(.5+x),w*(.5+y));t=np.linspace(0,2*math.pi,900);yy=-.43*np.cos(t);an=np.where(np.sin(t)>0,1,-1);from scipy.interpolate import PchipInterpolator as PI;f=PI([-.43,-.33,-.2,-.05,.1,.2,.32,.43],[.156,.155,.156,.129,.0965,.0955,.112,.118])(yy)*np.sqrt(np.clip(1-np.clip((abs(yy)-np.where(yy<0,.25,.32))/np.where(yy<0,.18,.11),0,1)**2,0,1));co=.028*np.sin((yy+.1)*4.2);d.polygon([q(co[i]+an[i]*f[i],yy[i]) for i in range(900)],fill=255);sue=im.copy()
    c=np.asarray(sue.resize((T,T),Image.LANCZOS),'f4')/255;x,y=X-.5-.028*np.sin((Y-.5+.1)*4.2),Y-.5;bor=gf(c,1.2);dn=np.minimum(1,gf(c,.8));from scipy.ndimage import distance_transform_edt as edt
    e=edt(c>.5)/T;r1=np.hypot(x+.0,y+.205);r2=np.hypot(x,y-.30);on=lambda v,p,k:ss(-.12,.12,np.cos(v/p*2*math.pi)-k)
    a=on(r1,.026,-.15)*(r1<.118);b=on(r2,.021,-.1)*(r2<.072);z=np.abs(((x/.036)%1)-.5)*.036;cz=on(y+z*1.0,.024,-.05)*((r1>.126)&(r2>.080));dib=np.maximum(np.maximum(a,b),cz)*ss(.011,.0135,e);ce=(r1<.018)|(r2<.013);dib=np.maximum(dib*(~((r1<.028)|(r2<.021))),ce);v=np.maximum(dib,ss(.0,.0012,e)*ss(.0085,.0065,e))
    rot=lambda M,g,dx,dy:np.clip(mc(M,[((Y-.5-dy)*math.cos(g)-(X-.5-dx)*math.sin(g)+.5)*T,((X-.5-dx)*math.cos(g)+(Y-.5-dy)*math.sin(g)+.5)*T],order=1,cval=0),0,1)
    ga=nube(X*150,Y*150,3,3);me=nube(X*4,Y*4,8,4);u=lambda M,k:M*ss(.30,.42,ga+.24*me+k);p1=u(rot(v,.20,-.205,.03),.10);p2=u(rot(v[:,::-1],-.10,.215,-.06),.02);p3=u(rot(v,.20,.60,.60),-.0)
    A=np.ones((T,T,3),'f4')*hx('#efe6d2')*(.965+.06*nube(X*60,Y*60,4,3))[...,None];ba=ss(.0,.003,.5+.0-np.abs(X-.5))*0;A=mez(A,A*hx('#ff6a1f'),p1);A=mez(A,A*hx('#1d6b57'),p2);return grano(A,.02)
def hp1(): # El alquiler: quién llama, por la mirilla
    q=cam(2,(0,.12,-.55),(.0,.05,2.0),1.30,(0,1.1,3.4),-7,True);x,y,z=q[...,6],q[...,7],q[...,8];d=q[...,0];lz=0
    for k in(1.0,5.2,9.4):lz=lz+np.exp(-((z-k)**2*.55+x**2*.35))*(.45+.3*(y+1.1))
    fi=(np.abs(x-.10)<.45)&(y<.8)&(np.abs(z-1.75)<.3)&(y>-1.09)&(d<4);te=(q[...,2]<-.7)&(y>1.2);fl=te&(np.abs(x)<.34)&(np.abs((z+1.0)%4.2-2.0)<.55);mu=np.abs(q[...,1])>.6;su=q[...,2]>.7;az=((np.floor(x*3.2)+np.floor(z*3.2))%2);zoc=mu&(y<-.15)
    A=np.ones((T,T,3),'f4')*np.array([.74,.72,.50]);A=np.where(zoc[...,None],np.array([.13,.34,.27]),A);A=np.where((mu&(np.abs(x)>1.2))[...,None],np.array([.34,.13,.075]),A);A=np.where(su[...,None],np.where((az>0)[...,None],np.array([.64,.60,.47]),np.array([.12,.12,.12])),A);man=nube(z*2.2,y*2.2+x,3,5);A=A*(.7+.5*man)[...,None]
    li=(.16+1.05*lz+.55*q[...,4])*q[...,5]**1.2;A=A*li[...,None]*np.array([1.02,1.0,.78]);A=np.where(fi[...,None],np.array([.020,.024,.026])+.10*np.clip(-q[...,3:4],0,1)*np.array([.6,.6,.45])+.45*np.clip(q[...,2:3]-.2,0,1)*np.array([.5,.5,.36]),A);A=np.where(fl[...,None],np.array([1.7,1.75,1.35]),A);A=mez(A,np.array([.02,.03,.02]),ss(4,17,d))
    r=np.hypot(X-.5,Y-.5);k=ss(.455,.435,r)*(.25+.75*ss(.47,.2,r));A=np.stack([mc(A[...,i],[((Y-.5)*s+.5)*T,((X-.5)*s+.5)*T],order=1,mode='nearest') for i,s in enumerate((1.008,1.,.992))],-1);A=halo(A*1.25,.85,12,.4)*k[...,None]
    n=nube(X*3,Y*60,5,4);ma=np.array([.115,.052,.032])*(.45+.8*n)[...,None]*(.5+.5*ss(1.05,.3,np.hypot(X-.3,Y-.25)))[...,None];an=np.arctan2(Y-.5,X-.5);ar=np.clip(.40+.55*np.cos(an+2.2)+.25*np.cos(3*an+.6),.06,1.);A=np.where((r>.452)[...,None],np.where((r<.487)[...,None],np.array([.80,.58,.28])*(ar*(.6+.4*ss(.452,.47,r)*ss(.487,.474,r)))[...,None]*1.1,ma*(.35+.65*ss(.487,.52,r))[...,None]),A);return grano(A,.03)
def hp2(): # Dos caras: grabado, partido por la mitad
    def g(l,giro,y):c,s=math.cos(giro),math.sin(giro);return cam(3,(5.2*s,.12+y,5.2*c),(0,-.10+y,0),.285,l,9)
    def rayas(q,per,ang,k):
        v=np.where(q[...,0]<0,0,np.clip(q[...,4]*.95+.12*q[...,5]+.05,0,1));v=gf(v,1.5);bul=q[...,8]*.9+q[...,7]*.35;u=(Y*math.cos(ang)+X*math.sin(ang))/per+np.where(q[...,0]<0,0,bul)*k;f=np.abs(u-np.floor(u)-.5)*2;return v,ss(-.10,.10,(1-f)-(1-np.sqrt(v))),q[...,0]>0
    qa=g((-.75,.55,.45),.42,-.10);qb=g((.8,.35,.35),-.62,.12);va,la,ma=rayas(qa,.0092,.10,2.2);vb,lb,mb=rayas(qb,.0092,-.10,2.2);co=X+.0*Y;cor=.5
    neg=np.array([.055,.05,.07]);cr=hx('#f1e4c8');ro=hx('#e2341d');A=np.zeros((T,T,3),'f4');iz=X<cor
    sh=0;la2,ma2=np.roll(la,-sh,0),np.roll(ma,-sh,0);lb2,mb2=np.roll(lb,sh,0),np.roll(mb,sh,0);A=np.where(iz[...,None],np.where(ma2[...,None],mez(np.ones((T,T,3),'f4')*neg,cr,la2),neg),np.where(mb2[...,None],mez(np.ones((T,T,3),'f4')*neg,ro,lb2),ro));A=mez(A,cr*1.0,ss(.0024,.0014,np.abs(X-cor))*.0);p=nube(X*170,Y*170,3,2);A=A*(.93+.14*p)[...,None];return grano(A,.02)
def lf5(): # Última ronda: los cercos del vaso en el mantel de papel
    A=np.ones((T,T,3),'f4')*hx('#ede3cd');fi=nube(X*240,Y*60,3,3);pl=nube(X*3,Y*3,9,5);A*=(.93+.07*fi+.05*pl)[...,None]
    for x0 in np.arange(.0,1.01,.0625):A*=(1-.030*np.exp(-(((X-x0)%1)/.0011)**2))[...,None];A*=(1-.030*np.exp(-(((Y-x0)%1)/.0011)**2))[...,None]
    r=np.random.default_rng(12);w1=nube(X*7,Y*7,21,5)
    for cx,cy,ra,k,c,s in((.36,.38,.225,.95,'#7a1420',1),(.63,.56,.225,.62,'#8c1a22',2),(.43,.77,.225,.36,'#9b2a2a',3),(.86,.17,.145,.55,'#a8641c',4),(.10,.93,.145,.30,'#b4762c',5)):
        dx,dy=X-cx,Y-cy;an=np.arctan2(dy,dx);d=np.hypot(dx,dy)+.0075*(nube(np.cos(an)*1.6+s*5,np.sin(an)*1.6,s,4)-.5)*2;g=.0055+.009*nube(np.cos(an)*1.3+s*9,np.sin(an)*1.3,s+20,3);co=ss(.24,.60,nube(np.cos(an)*1.1+s*3,np.sin(an)*1.1+2,s+40,4))
        an_=ss(g*1.15,g*.8,np.abs(d-ra));filo=np.exp(-((d-ra-g)/.0014)**2)+.7*np.exp(-((d-ra+g)/.0016)**2);v=(an_*(.52+.40*w1)+filo*.75)*(.22+.90*co)*min(1,k*1.25)+.16*k*ss(ra,ra-.012,d)*(.3+w1)*.55;A*=1-np.clip(v,0,1)[...,None]*(1-hx(c))
    for _ in range(26):
        a=r.random()*6.28;m=.10+.42*r.random()**1.6;x0,y0=.36+math.cos(a)*m*1.2,.38+math.sin(a)*m*1.2;ra=.0018+.0085*r.random()**3;d=np.hypot((X-x0)*(1+.12*r.random()),Y-y0);v=(ss(ra*1.1,ra*.92,d)*.36+np.exp(-((d-ra)/.0010)**2)*.5)*(.5+.5*r.random());A*=1-np.clip(v,0,1)[...,None]*(1-hx('#7a1420'))
    A*=(1-.34*ss(.35,1.15,np.hypot(X-.25,Y-.2)))[...,None]*np.array([1.03,.985,.90]);so=ss(.0,.5,(X*.8+Y*.6)-.95);A*=(1-.55*so)[...,None];return grano(A,.02)
def tg(): # Trío de guardia: tres lámparas sobre la mesa
    q=cam(4,(0,.55,6.6),(0,-.12,0),.40,(0,4,2),10);x,y,z=q[...,6],q[...,7],q[...,8];P=[(-1.7,.35,0.),(0.,.75,-.7),(1.7,.05,.5)];n=q[...,1:4];l=0
    for a,b,c in P:v=np.stack([a-x,b+.05-y,c-z],-1);m=np.linalg.norm(v,axis=-1);co=np.clip((v[...,1]/m-.52)*3.2,0,1);l=l+co*np.clip((v*n).sum(-1)/m,0,1)/(1+.55*m*m)*2.3
    hi=q[...,0]>0;bo=0*X;pa=0*X
    for a,b,c in P:d=np.sqrt((x-a)**2+(y-b-.05)**2+(z-c)**2);bo=np.maximum(bo,(d<.145)&hi);r=np.hypot(x-a,z-c);pa=np.maximum(pa,hi&(r<.75)&(y>b-.1)&(y<b+.54)&(d>.145))
    ve=nube(x*1.2,z*14,3,5);A=np.where(((y>-1.2)&(y<-.94))[...,None],np.array([.62,.34,.17])*(.55+.7*ve)[...,None],np.array([.10,.14,.13]))*l[...,None]*np.array([1.,.83,.55]);es=np.clip(.5-.5*(x*0+n[...,2])*-1,0,1);A=np.where((pa>0)[...,None],np.array([.035,.13,.115])*(.35+1.1*np.clip(n[...,2],0,1)**2+2.2*np.clip(n[...,2]*.7+n[...,0]*.7,0,1)**30)[...,None],A);A=np.where((bo>0)[...,None],np.array([2.2,1.75,1.05]),A)
    k=.40;H=0*X
    for a,b,c in P: # el haz, en pantalla
        e=(6.6-c)*k;sx=.5+(a/e)/2;sy=.5-((b-.08-.55*(1-e/k/6.6)+.12*(1-0*e))/e)/2+.012;dy=(Y-sy);an=np.abs(X-sx)/np.clip(dy*.95+.105,1e-3,9);H+=ss(1.12,.35,an)*np.exp(-np.clip(dy,0,9)*3.0)*ss(-.002,.006,dy)*.34*(Y<.612)
    A=np.where(hi[...,None],A,0)+np.array([.010,.020,.022])*(1.4-Y)[...,None];A+=H[...,None]*np.array([1.,.76,.42]);A=A/(1+.3*A);return grano(halo(A,.72,20,.6),.034)
E={'lf3-1':tg,'tp5':tp5}
if __name__=='__main__':
    from caras3 import C3;from caras4 import C4;from caras5 import C5;from caras6 import C6;from caras7 import C7;E.update(C7);E.update(C6);E.update(C3);E.update(C4);E.update(C5)
    for i in [] if sys.argv[1:]==['colores'] else sys.argv[1:] or E:
        try:A=np.clip(E[i](),0,1)
        except Exception as x:
            import traceback;print(i,'FALLO',traceback.format_exc()[-500:],flush=True);continue
        Image.fromarray((A*255+.5).astype('u1')).resize((800,800),Image.LANCZOS).save(f'{SAL}/{i}.webp',quality=76,method=6);print(i,os.path.getsize(f'{SAL}/{i}.webp')//1024,'KB',flush=True)
    import json,colorsys
    C={}   # el color de cada cuadro: el más vivo de los que ocupan sitio, para teñir la barra y la tarjeta
    for i in [q for q in E if os.path.exists(f"{SAL}/{q}.webp")]:
        a=np.asarray(Image.open(f'{SAL}/{i}.webp').convert('RGB').resize((64,64)),'f4').reshape(-1,3)/255;hs=np.array([colorsys.rgb_to_hsv(*p) for p in a]);w=hs[:,1]*hs[:,2]+.004;b=(hs[:,0]*18).astype(int)%18;k=np.bincount(b,w,18).argmax();h=np.average(hs[b==k,0],weights=w[b==k]);s=min(.72,np.average(hs[b==k,1],weights=w[b==k]));C[i]='#%02x%02x%02x'%tuple(int(255*v) for v in colorsys.hsv_to_rgb(h,s,.42))
    open(R+'/v2/caras.js','w').write('/* Generado con tools/v2/portadas.py */\nwindow.Y = window.Y || {}; Y.CARAS = '+json.dumps(C)+';\n')
