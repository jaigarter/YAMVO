// Luz: cielo compartido, mapa de alturas de la ciudad, reflejos trazados por rayos, sombras lejanas y postproceso.
{ const V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4, RT = THREE.WebGLRenderTarget, HF = THREE.HalfFloatType;
  const nada = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, HF); nada.needsUpdate = true;
  const U = Object.assign(Z.U, { uAlto: { value: nada }, uSomb: { value: nada }, uSombL: { value: nada }, uCajaL: { value: new V4(-3600, -6000, 9740, 12780) }, uCaja: { value: new V4(-1200, -1200, 2400, 2700) }, uSol: { value: new V3(0, 1, 0) }, uSolC: { value: new THREE.Color() }, uCen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uNoche: Z.U.noche, uTiempo: { value: 0 }, uSierra: { value: nada }, uNubes: { value: nada }, uNube: { value: .3 }, uBruma: { value: 1 }, uRayo: { value: 0 }, uDentro: { value: 0 }, uAgua: { value: .3 }, uLluvia: { value: 0 }, uPV: { value: new THREE.Matrix4() } });
  Z.trazos = 44; // pasos del rayo reflejado; 0 = solo cielo
  Z.GLSL = `uniform sampler2D uAlto,uSomb,uSombL,uSierra,uNubes;uniform vec4 uCaja,uCajaL;uniform vec3 uSol,uSolC,uCen,uHor;uniform float uNoche,uTiempo,uAgua,uDentro,uNube,uBruma,uRayo,uLluvia;
  float hz(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float rz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}
  vec3 cieloBase(vec3 v){float y=max(v.y,0.),s=max(dot(v,uSol),0.);vec3 c=mix(uHor,uCen,pow(min(1.,y*1.55),.55));c+=uSolC*(pow(s,6.)*.10+pow(s,40.)*.16*(1.-y));return c;}
  vec3 cielo(vec3 v,float disco){float y=max(v.y,0.),s=max(dot(v,uSol),0.);vec3 c=cieloBase(v);float az=atan(v.x,-v.z);
    vec2 g=v.xz/(1.+y)*150.,e=floor(g);float es=hz(e+7.);c+=vec3(.8,.85,1.)*step(.985,es)*smoothstep(.32,.05,length(fract(g)-.5))*uNoche*uNoche*smoothstep(.08,.35,v.y)*(.35+.6*hz(e));
    c+=uSolC*disco*(pow(s,700.)*.9+smoothstep(.99985,.99993,s)*26.)*(1.-uNube*uNube);
    // nubes de una foto HDR, iluminadas por el sol de cada momento
    vec2 q=v.xz/(y+.12)*2.2+uTiempo*.004;float el=asin(clamp(v.y,0.,1.))*.63662,fi=rz(q)*.5+rz(q*2.3+4.)*.3+rz(q*5.1)*.2;vec2 t=textureLod(uNubes,vec2(az*.159155+uTiempo*.00012+(fi-.5)*.004,el+(fi-.5)*.006),0.).rg;t=pow(t,vec2(1.25));
    float nb=clamp(t.r*(.55+uNube*2.2)+(fi-.5)*.5*t.r*(1.-t.r)*2.,0.,1.);float gris=smoothstep(.45,1.,uNube+(fi-.5)*.25);
    vec3 som=mix(uHor*.6,uCen*.75,.4),cl=mix(som,uHor*1.02+uSolC*.17,smoothstep(.12,.75,t.g+(fi-.5)*.2));cl+=uSolC*pow(s,10.)*.35*(1.-nb*.55);
    vec3 pl=mix(uHor,uCen,.25)*(.5+.32*fi)*(1.-.35*uLluvia);c=mix(c,cl,nb*smoothstep(.0,.09,v.y));c=mix(c,pl,gris*.96);c+=vec3(.6,.7,1.)*uRayo*(.4+fi);
    // sierra: relieve real visto desde aqui
    float vy=v.y+max(0.,cameraPosition.y-20.)/42000.,u=(az*57.29578+150.)/240.;if(u>0.&&u<1.&&vy<.075){vec3 m=texture2D(uSierra,vec2(u,(max(vy,-.002)/1.35+.00349)/.05934)).rgb;float k=1.-smoothstep(.955,.99,m.r);if(k>.01){float d=(m.r*255.-1.)/240.*105.,h=735.+d*1000.*vy/1.35+d*d*.0671;vec3 N=vec3(m.g*2.-1.,0.,m.b*2.-1.);N.y=sqrt(max(.05,1.-dot(N.xz,N.xz)));float ru=rz(vec2(az*900.,vy*2400.))*.6+rz(vec2(az*2300.,vy*5200.))*.4;
      vec3 al=mix(vec3(.05,.058,.034),vec3(.17,.15,.115),smoothstep(1500.,1950.,h+ru*300.));al=mix(al,vec3(.82,.86,.92),smoothstep(1750.,2050.,h+(ru-.5)*420.+(N.y-.9)*900.));
      vec3 mo=al*(uSolC*max(dot(N,uSol),0.)*1.05*(1.-uNube*.8)+(uCen*.55+uHor*.5));mo=mix(cieloBase(vec3(v.x,.01,v.z)),mo,exp(-d*.0125*uBruma)*smoothstep(1.,.6,m.r));mo=mix(cieloBase(vec3(v.x,.015,v.z)),mo,smoothstep(-.003,.004,vy));c=mix(c,mo,k*(1.-gris*.55));}}
    return c;}
  vec2 aCaja(vec2 p){return (p-uCaja.xy)/uCaja.zw;}
  float solLejos(vec3 p,vec3 n){vec2 u=aCaja(p.xz+n.xz*3.4);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){u=(p.xz+n.xz*9.-uCajaL.xy)/uCajaL.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 1.;return smoothstep(-4.,-.5,p.y+n.y-textureLod(uSombL,u,0.).r);}float s=textureLod(uSomb,u,0.).r;return smoothstep(-1.5,-.15,p.y-s);}
  float cieloVisto(vec3 p,vec3 n){vec2 u=aCaja(p.xz+n.xz*2.);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return mix(.62,.95,smoothstep(0.,22.,p.y+n.y*3.));float o=0.;o+=clamp((textureLod(uAlto,u,3.).a-p.y)/16.,0.,1.)*.30;o+=clamp((textureLod(uAlto,u+n.xz*12./uCaja.zw,4.).a-p.y)/30.,0.,1.)*.26;o+=clamp((textureLod(uAlto,u,5.).a-p.y)/50.,0.,1.)*.2;return 1.-o;}
  vec3 niebla(vec3 c,vec3 p){vec3 w=p-cameraPosition;float d=length(w);w/=max(d,.001);float h=max(.0001,abs(p.y-cameraPosition.y)),y0=min(p.y,cameraPosition.y),den=.00026*uBruma*exp(-max(y0,0.)/260.)*(1.-exp(-h/260.))/(h/260.);float f=1.-exp(-d*den-pow(max(0.,d-(5200.+max(0.,cameraPosition.y-60.)*20.)/sqrt(uBruma))/(2100.+max(0.,cameraPosition.y-60.)*14.),2.));return mix(c,cieloBase(normalize(vec3(w.x,max(w.y,.015),w.z)))*(1.-.12*uNoche),f);}
  #ifndef PASOS
  #define PASOS 0
  #endif
  // Rayo reflejado: avanza sobre el mapa de alturas de la ciudad hasta chocar con un edificio, el suelo o salir al cielo.
  vec3 traza(vec3 o,vec3 d,float disco){
  #if PASOS>0
    float t=1.6+hz(gl_FragCoord.xy)*1.6,s=2.6,ta=0.;
    for(int i=0;i<PASOS;i++){vec3 p=o+d*t;if(p.y>256.)break;
      if(p.y<0.){float k=-o.y/d.y;vec3 g=o+d*k;float l=solLejos(vec3(g.x,.1,g.z),vec3(0.)),m=rz(g.xz*.21)*.5+rz(g.xz*.05)*.5;vec3 al=mix(vec3(.052,.052,.054),vec3(.17,.16,.145),smoothstep(.42,.6,m));vec3 c=al*(uSolC*uSol.y*l*1.1+(uHor+uCen)*.62*cieloVisto(vec3(g.x,.1,g.z),vec3(0.)));return niebla(c,g);}
      vec2 u=aCaja(p.xz);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;vec4 h=textureLod(uAlto,u,0.);
      if(p.y<h.a){float a=ta,b=t;for(int k=0;k<5;k++){float m=(a+b)*.5;vec3 q=o+d*m;if(q.y<textureLod(uAlto,aCaja(q.xz),0.).a)b=m;else a=m;}
        vec3 q=o+d*b;vec2 e=vec2(2.6)/uCaja.zw,uq=aCaja(q.xz);vec2 gr=vec2(textureLod(uAlto,uq+vec2(e.x,0.),0.).a-textureLod(uAlto,uq-vec2(e.x,0.),0.).a,textureLod(uAlto,uq+vec2(0.,e.y),0.).a-textureLod(uAlto,uq-vec2(0.,e.y),0.).a);
        vec2 nn=length(gr)>.5?-normalize(gr):-normalize(d.xz+1e-4);if(q.y>h.a-.8&&d.y<0.)nn*=.2;vec3 N=normalize(vec3(nn.x,.02,nn.y));float l=solLejos(q+N*1.5,N);
        float az=dot(q.xz,vec2(-nn.y,nn.x));vec2 cel=vec2(az,q.y)/3.2,ce=floor(cel),f=fract(cel);float torre=step(80.,h.a),ven=smoothstep(.18,.26,f.x)*smoothstep(.86,.78,f.x)*smoothstep(.2,.28,f.y)*smoothstep(.86,.78,f.y);ven=mix(ven,smoothstep(.02,.06,f.x)*smoothstep(.12,.2,f.y),torre);ven*=smoothstep(420.,120.,b);
        vec3 al=h.rgb;vec3 c=al*(uSolC*max(dot(N,uSol),0.)*l*.95+(uHor*.6+uCen*.5)*(.45+.55*clamp(q.y/40.,0.,1.)));
        vec3 r=reflect(d,N);c=mix(c,cieloBase(normalize(vec3(r.x,abs(r.y)+.04,r.z)))*mix(.22,.62,torre)+al*.03,ven*mix(.75,.85,torre));
        c+=vec3(1.,.62,.3)*step(.985,hz(ce+h.a))*ven*uNoche*.8;return niebla(c,q);}
      ta=t;t+=s;s*=1.062;}
  #endif
    return cielo(normalize(vec3(d.x,max(d.y,.004),d.z)),disco);}
  `;
  // Prepara un material estandar para usar la luz de la ciudad. op: vidrio, suelo, dentro, arma, viento
  const LFB = THREE.ShaderChunk.lights_fragment_begin.replace(/(getDirectionalLightInfo\(\s*directionalLight,[^;]*;)/, '$1\n directLight.color*=sLejos;');
  Z.viste = function (m, op = {}) {
    const fo = op.foto; if (fo) { op = { ...op, pars: fo.pars + (op.pars || ''), color: fo.color + (op.color || ''), rugoso: fo.rug + (op.rugoso || ''), k: op.k && op.k + '~' + fo.id }; }
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U, op.uniforms, fo?.un); m.userData.s = s;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPM;uniform float uTiempo,uLluvia;uniform mat4 uPV;' + (op.vPars || ''))
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (op.vNormal || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (op.vertice || ''))
        .replace('#include <project_vertex>', `#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvPM=(modelMatrix*q).xyz;}` + (op.arma ? 'gl_Position=uPV*mvPosition;gl_Position.z=gl_Position.w*(-1.+.03*(gl_Position.z/gl_Position.w+1.));' : ''));
      let f = s.fragmentShader.replace('#include <common>', '#include <common>\n#define PASOS ' + (op.vidrio || op.suelo || op.cristal ? Z.trazos : 0) + '\nvarying vec3 vPM;' + Z.GLSL + (op.pars || ''))
        .replace('#include <lights_fragment_begin>', `vec3 nM=inverseTransformDirection(normal,viewMatrix),nG=inverseTransformDirection(normalize(vNormal),viewMatrix);nG*=dot(nG,nM)<0.?-1.:1.;float sLejos=${op.dentro ? 'step(distance(vPM,cameraPosition),72.)' + (op.sol ? '*' + op.sol : '') : op.movil ? 'mix(solLejos(vPM,nG),1.,uDentro)' : 'solLejos(vPM,nG)'},oLejos=${op.dentro ? op.dentro.toFixed(2) : op.movil ? 'mix(cieloVisto(vPM,nM),.38,uDentro)' : 'cieloVisto(vPM,nM)'};\n` + LFB)
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{vec3 iD=reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse=mix(vec3(dot(iD,vec3(.3,.5,.2))),iD,.5)*2.2*oLejos;reflectedLight.indirectDiffuse+=diffuseColor.rgb*uSolC*vec3(1.,.93,.82)*max(uSol.y,0.)*(.2-.11*nM.y)*mix(1.,oLejos,.6)*(1.-uNube*.7);}reflectedLight.indirectSpecular*=oLejos;' + (op.dentro ? 'if(nM.y<-.5)reflectedLight.indirectDiffuse+=diffuseColor.rgb*(uHor+uCen)*.2;' : op.arma ? 'reflectedLight.indirectDiffuse*=1.45;reflectedLight.indirectSpecular*=1.3;' : '') + (op.luz || ''))
        .replace('#include <opaque_fragment>', (op.final || '') + '\n#include <opaque_fragment>')
        .replace('#include <fog_fragment>', op.dentro || op.arma ? '' : 'gl_FragColor.rgb=niebla(gl_FragColor.rgb,vPM);');
      if (op.color) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + op.color);
      if (op.rugoso) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + op.rugoso);
      if (fo) f = f.replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy*=normalScale;' + fo.norm) + (op.normal ? '\n' + op.normal : ''));
      else if (op.normal) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + op.normal);
      s.fragmentShader = f; };
    m.customProgramCacheKey = () => (op.k || JSON.stringify([op.dentro, op.arma, op.color, op.final])) + '|' + Z.trazos; m.fog = false; return m; };

  // ---------- pases a pantalla completa ----------
  const camO = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), escO = new THREE.Scene(), tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const lona = new THREE.Mesh(tri); lona.frustumCulled = false; escO.add(lona);
  const pase = (frag, un, def) => new THREE.ShaderMaterial({ uniforms: un, defines: def || {}, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + frag });
  const pinta = (R, m, rt) => { lona.material = m; R.setRenderTarget(rt); R.render(escO, camO); };
  const T = () => ({ value: null }), F = v => ({ value: v });

  // ---------- mapa de alturas y sombra larga del sol ----------
  let sA, sB, mS, solS = new V3(9, 9, 9);
  Z.horneaAlturas = function (R, geo) { const n = Math.min(Z.chico ? 1024 : 2048, R.capabilities.maxTextureSize), rt = new RT(n, n, { type: HF, format: THREE.RGBAFormat, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uCaja: U.uCaja }, vertexShader: 'attribute vec3 color;varying vec4 c;uniform vec4 uCaja;void main(){vec2 u=(position.xz-uCaja.xy)/uCaja.zw;c=vec4(color,position.y);gl_Position=vec4(u*2.-1.,1.-position.y/150.,1.);}', fragmentShader: 'varying vec4 c;void main(){gl_FragColor=c;}' })); m.frustumCulled = false; const e = new THREE.Scene(); e.add(m);
    R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(e, camO); R.setRenderTarget(null); geo.dispose(); U.uAlto.value = rt.texture;
    const o = { type: HF, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }; sA = new RT(1024, 1024, o); sB = new RT(1024, 1024, o);
    mS = pase('uniform sampler2D a;uniform vec3 p;uniform float ini;void main(){vec4 q=textureLod(a,v,0.);float s=ini>.5?q.a:q.r;vec2 u=v+p.xy;if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){vec4 w=textureLod(a,u,0.);s=max(s,(ini>.5?w.a:w.r)-p.z);}gl_FragColor=vec4(s,0.,0.,1.);}', { a: T(), p: F(new V3()), ini: F(1) }); };
  let lA, lB, lS; Z.horneaLejos = function (R, techos) { const o = { type: HF, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, w = Z.chico ? 512 : 1024; lS = new RT(w, w * 2, o); lA = new RT(w, w * 2, { ...o, depthBuffer: false }); lB = new RT(w, w * 2, { ...o, depthBuffer: false }); const e = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uCajaL: U.uCajaL }, vertexShader: 'varying float h;uniform vec4 uCajaL;void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;h=p.y;vec2 u=(p.xz-uCajaL.xy)/uCajaL.zw;gl_Position=vec4(u*2.-1.,1.-h/150.,1.);}', fragmentShader: 'varying float h;void main(){gl_FragColor=vec4(h,0.,0.,h);}' }); for (const t of techos) { const q = new THREE.Mesh(t.geometry, m); q.matrixAutoUpdate = false; q.matrix.copy(t.matrix); q.frustumCulled = false; e.add(q); } R.setRenderTarget(lS); R.setClearColor(0, 0); R.clear(); R.render(e, camO); R.setRenderTarget(null); R.setClearColor(0, 1); m.dispose(); solS.set(9, 9, 9); };
  Z.horneaSombra = function (R, dir, ya) { if (!sA || !ya && solS.distanceToSquared(dir) < 2e-5) return; solS.copy(dir); const h = Math.hypot(dir.x, dir.z) || 1, tan = Math.max(.02, dir.y / h), C = U.uCaja.value; let L = 2.5, src = U.uAlto.value; for (let k = 0; k < 9; k++) { mS.uniforms.a.value = src; mS.uniforms.ini.value = k ? 0 : 1; mS.uniforms.p.value.set(dir.x / h * L / C.z, dir.z / h * L / C.w, L * tan); const d = k % 2 ? sB : sA; pinta(R, mS, d); src = d.texture; L *= 2; } U.uSomb.value = src; if (lS) { const G = U.uCajaL.value; L = 8; src = lS.texture; for (let k = 0; k < 7; k++) { mS.uniforms.a.value = src; mS.uniforms.ini.value = k ? 0 : 1; mS.uniforms.p.value.set(dir.x / h * L / G.z, dir.z / h * L / G.w, L * tan); const d = k % 2 ? lB : lA; pinta(R, mS, d); src = d.texture; L *= 2; } U.uSombL.value = src; } R.setRenderTarget(null); };

  // ---------- entorno (luz del cielo) ----------
  let pm, envRT, horaEnv = -9; Z.entorno = function (R, escena, domo, h) { if (Math.abs(h - horaEnv) < .12 && envRT) return; horaEnv = h; pm ||= new THREE.PMREMGenerator(R); const e = new THREE.Scene(), p = domo.parent; const d = U.uTiempo.value; e.add(domo); domo.material.uniforms.uDisco.value = .02; const n = pm.fromScene(e, .02, .1, 100); domo.material.uniforms.uDisco.value = 1; p.add(domo); envRT?.dispose(); envRT = n; escena.environment = n.texture; };

  // ---------- postproceso ----------
  let rt, oA, oB, bl = [], ra, W = 0, H = 0, nivel = -1; const G = `float lin(float d){return cn*cf/(cf-d*(cf-cn));}`;
  const mAO = pase(`uniform sampler2D dp;uniform vec2 px;uniform vec4 pr;uniform float cn,cf;${G}
    float hz(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 P(vec2 u){float z=lin(texture2D(dp,u).r);return vec3((u*2.-1.)*pr.xy*z,-z);}
    void main(){float d0=texture2D(dp,v).r;if(d0>.999995||d0<.016){gl_FragColor=vec4(1.);return;}vec3 p=P(v),a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,e=p-P(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
      float r=min(1.15,-p.z*.16)+.12,R=r/(-p.z*pr.y)*.5,s=0.,g=hz(gl_FragCoord.xy)*6.2832;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,an=float(i)*2.39996+g;vec2 u=v+vec2(cos(an)*pr.y/pr.x,sin(an))*R*sqrt(f);vec3 q=P(u)-p;float l=length(q);s+=max(0.,dot(n,q)/max(l,.001)-.12)*smoothstep(r*2.,r*.4,l);}
      gl_FragColor=vec4(mix(clamp(1.-s/14.*2.1,0.,1.),1.,smoothstep(180.,420.,-p.z)),0.,0.,1.);}`, { dp: T(), px: F(new V2()), pr: F(new V4()), cn: F(.1), cf: F(4200) });
  const mBl = pase('uniform sampler2D a,dp;uniform vec2 px;uniform float cn,cf;' + G + 'void main(){float s=0.,w=0.,z=lin(texture2D(dp,v).r);for(int i=-2;i<3;i++)for(int j=-2;j<3;j++){vec2 u=v+vec2(i,j)*px;float q=lin(texture2D(dp,u).r),k=exp(-abs(q-z)/(z*.02+.03));s+=texture2D(a,u).r*k;w+=k;}gl_FragColor=vec4(s/w);}', { a: T(), dp: T(), px: F(new V2()), cn: F(.1), cf: F(4200) });
  const mBaja = pase('uniform sampler2D a;uniform vec2 px;uniform float ini;vec3 g(vec2 o){vec3 c=min(texture2D(a,v+o*px).rgb,vec3(30.));return ini>.5?c/(1.+max(c.r,max(c.g,c.b))*.12):c;}void main(){vec3 c=g(vec2(0.))*.125;c+=(g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))*.125;c+=(g(vec2(-2,0))+g(vec2(2,0))+g(vec2(0,-2))+g(vec2(0,2)))*.0625;c+=(g(vec2(-2,-2))+g(vec2(2,-2))+g(vec2(-2,2))+g(vec2(2,2)))*.03125;gl_FragColor=vec4(c,1.);}', { a: T(), px: F(new V2()), ini: F(1) });
  const mSube = pase('uniform sampler2D a;uniform vec2 px;void main(){vec3 c=texture2D(a,v).rgb*4.;for(int i=0;i<4;i++){float s=i<2?-1.:1.,t=i==0||i==2?-1.:1.;c+=texture2D(a,v+vec2(s,t)*px).rgb+2.*texture2D(a,v+(i<2?vec2(s*(i==0?1.:-1.),0.):vec2(0.,s*(i==2?1.:-1.)))*px).rgb;}gl_FragColor=vec4(c/16.,1.);}', { a: T(), px: F(new V2()) }); mSube.blending = THREE.AdditiveBlending; mSube.transparent = true;
  const mRay = pase('uniform sampler2D a,dp;uniform vec2 s;uniform float f;void main(){vec2 d=(s-v)/26.*.85;vec2 u=v+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);vec3 c=vec3(0.);float k=1.;for(int i=0;i<26;i++){if(texture2D(dp,u).r>.999999){vec2 q=(u-s)*vec2(1.6,1.);c+=min(texture2D(a,u).rgb,vec3(6.))*k*exp(-dot(q,q)*7.);}u+=d;k*=.955;}gl_FragColor=vec4(c/26.*f,1.);}', { a: T(), dp: T(), s: F(new V2()), f: F(0) });
  const mFin = pase(`uniform sampler2D a,ao,bl,ra;uniform float ex,t,k,dano,noche,mira;uniform vec2 px;
    vec3 aces(vec3 x){x*=.72;mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(B*x,0.,1.);}
    void main(){vec2 c=v-.5;float r=dot(c,c);vec3 col;col.g=texture2D(a,v).g;col.r=texture2D(a,v+c*r*.006).r;col.b=texture2D(a,v-c*r*.006).b;
      float o=texture2D(ao,v).r;col*=mix(1.,o,k);col=mix(col,texture2D(bl,v).rgb*.2,.13);col+=texture2D(ra,v).rgb;col*=ex;
      col=aces(col);float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,1.06-.12*noche);col=mix(col,col*vec3(1.05,1.,.92),smoothstep(.35,.9,l)*.5);col+=vec3(-.004,.002,.012)*(1.-l);col=mix(col,smoothstep(0.,1.,col),.1);
      col*=1.-r*(.62+mira*.5);col=mix(col,vec3(l*.55,l*.06,l*.04),dano*smoothstep(.06,.5,r));
      col=mix(col*12.92,1.055*pow(max(col,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,col));float g=fract(sin(dot(gl_FragCoord.xy+t*61.,vec2(12.9898,78.233)))*43758.5453);col+=(g-.5)*(.016+.03*noche*(1.-l));gl_FragColor=vec4(col,1.);}`, { a: T(), ao: T(), bl: T(), ra: T(), ex: F(1), t: F(0), k: F(1), dano: F(0), noche: Z.U.noche, mira: F(0), px: F(new V2()) });
  mFin.toneMapped = false;
  const libera = () => { rt?.depthTexture?.dispose(); for (const q of [rt, oA, oB, ra, ...bl]) q?.dispose(); rt = null; bl = []; };
  const arma = (w, h, n) => { libera(); W = w; H = h; nivel = n; const D = new THREE.DepthTexture(w, h, THREE.UnsignedInt248Type); D.format = THREE.DepthStencilFormat; rt = new RT(w, h, { type: HF, samples: n > 1 ? 4 : 2, depthTexture: D, stencilBuffer: true, depthBuffer: true }); const o = { type: HF, depthBuffer: false }, a = [w >> 1, h >> 1].map(v => Math.max(1, v)); oA = new RT(...a, o); oB = new RT(...a, o); ra = new RT(Math.max(1, w >> 2), Math.max(1, h >> 2), o); let [x, y] = a; for (let i = 0; i < 6 && Math.min(x, y) > 6; i++) { bl.push(new RT(x, y, o)); x >>= 1; y >>= 1; } };
  const sp = new V3(), tam = new V2();
  // nivel: 0 directo a pantalla, 1 medio, 2 alto
  Z.dibuja = function (R, E, cam, n, { ex = 1, dano = 0, mira = 0 } = {}) { R.getDrawingBufferSize(tam);
    if (!n) { R.setRenderTarget(null); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = ex * .82; R.clear(); R.render(E, cam); return; }
    R.toneMapping = THREE.NoToneMapping; if (!rt || W !== tam.x || H !== tam.y || nivel !== n) arma(tam.x, tam.y, n);
    R.setRenderTarget(rt); R.clear(); R.render(E, cam); Z.info = [R.info.render.calls, R.info.render.triangles]; const D = rt.depthTexture;
    if (n > 1) { const t = Math.tan(cam.fov * Math.PI / 360); let u = mAO.uniforms; u.dp.value = D; u.px.value.set(1 / oA.width, 1 / oA.height); u.pr.value.set(t * cam.aspect, t, 0, 0); u.cn.value = cam.near; u.cf.value = cam.far; pinta(R, mAO, oA); u = mBl.uniforms; u.a.value = oA.texture; u.dp.value = D; u.px.value.set(1 / oA.width, 1 / oA.height); u.cn.value = cam.near; u.cf.value = cam.far; pinta(R, mBl, oB); }
    let s = rt.texture, sw = W, sh = H; bl.forEach((b, i) => { const u = mBaja.uniforms; u.a.value = s; u.px.value.set(1 / sw, 1 / sh); u.ini.value = i ? 0 : 1; pinta(R, mBaja, b); s = b.texture; sw = b.width; sh = b.height; }); const ac = R.autoClear; R.autoClear = false; for (let i = bl.length - 1; i > 0; i--) { const u = mSube.uniforms; u.a.value = bl[i].texture; u.px.value.set(1 / bl[i].width, 1 / bl[i].height); pinta(R, mSube, bl[i - 1]); } R.autoClear = ac;
    sp.copy(U.uSol.value).multiplyScalar(1000).add(cam.position).project(cam); const del = sp.z < 1 && U.uSol.value.y > -.06, lj = Math.max(0, 1 - Math.max(0, Math.hypot(sp.x, sp.y) - 1) * 1.3); { const u = mRay.uniforms; u.a.value = rt.texture; u.dp.value = D; u.s.value.set(sp.x * .5 + .5, sp.y * .5 + .5); u.f.value = del ? .34 * lj : 0; if (del && lj > 0) pinta(R, mRay, ra); else { R.setRenderTarget(ra); R.setClearColor(0, 1); R.clear(); } }
    { const u = mFin.uniforms; u.a.value = rt.texture; u.ao.value = oB.texture; u.k.value = n > 1 ? Z.aoK ?? .9 : 0; u.bl.value = bl[0].texture; u.ra.value = ra.texture; u.ex.value = ex; u.t.value = performance.now() % 1000 / 1000; u.dano.value = dano; u.mira.value = mira; pinta(R, mFin, null); } }; }
