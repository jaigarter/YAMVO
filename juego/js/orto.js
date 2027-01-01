// Foto aerea real de Madrid (PNOA, Instituto Geografico Nacional, CC BY 4.0 scne.es) como color del suelo y de las azoteas.
// Una textura de toda la zona a 50 cm por punto y otra de 512 m alrededor del jugador a 25 cm, que se va rellenando a trozos sin parar el juego.
{ const OX = -1024, OZ = -1040, L = 512, B = 128, chico = matchMedia('(pointer:coarse)').matches, N = chico ? 1024 : 2048, PB = N / 4, W = new THREE.Vector4(1, 1, 0, 0), un = { uOrA: { value: null }, uOrC: { value: null }, uOrV: { value: W } };
  const pars = `uniform sampler2D uOrA,uOrC;uniform vec4 uOrV;
  vec4 orto(vec2 p,float ses,out float mk){vec2 u=(p-vec2(${OX}.,${OZ}.));vec2 a=u/vec2(2048.,2560.);vec2 m=min(a,1.-a);float ka=smoothstep(0.,.006,min(m.x,m.y));
    vec3 A=texture2D(uOrA,a,ses).rgb;vec2 w=min(p-uOrV.xy,uOrV.zw-p);float kc=smoothstep(2.,36.,min(w.x,w.y));u/=${L}.;vec3 C=texture2D(uOrC,u,ses).rgb;float al=texture2D(uOrC,u,-.6).a;mk=smoothstep(.28,.62,(1.-al)/.784)*kc;return vec4(mix(A,C,kc),max(ka,kc));}`;
  const LU = 'vec3(.3,.55,.15)';
  // de cerca manda el grano de los materiales; de lejos, la foto entera
  Z.orto = { un, pars,
    suelo: (k, peso = 1, marcas = 1) => `{float mk,dO=distance(vPM,cameraPosition),ce=1.-smoothstep(9.,48.,dO);vec4 o=orto(vPM.xz,ce*4.2,mk);vec3 pr=diffuseColor.rgb;float de=clamp(dot(pr,${LU})/max(.01,dot(vColor,${LU})*${k.toFixed(2)}),.4,1.8);vec3 re=o.rgb*.8*mix(1.,de,.25+.75*ce);re=mix(re,pr*mix(1.,clamp(dot(o.rgb,${LU})*.8/max(.02,dot(pr,${LU})),.5,1.7),.7),ce*.5);diffuseColor.rgb=mix(pr,re,o.a*${peso.toFixed(2)});${marcas ? `float us=.35+.65*smoothstep(.2,.55,rz(vPM.xz*2.3)*.5+rz(vPM.xz*11.)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.59,.55)*mix(1.,de,.5),mk*mix(1.,us,ce));` : ''}}`,
    techo: k => `{float mk,dO=distance(vPM,cameraPosition),ce=1.-smoothstep(6.,40.,dO);vec4 o=orto(vPM.xz,ce*1.2,mk);vec3 pr=diffuseColor.rgb;float de=clamp(dot(pr,${LU})/max(.01,dot(vColor,${LU})*${k.toFixed(2)}),.45,1.7);diffuseColor.rgb=mix(pr,o.rgb*.85*mix(1.,de,.3+.6*ce),o.a*(1.-smoothstep(48.,62.,vPM.y)));}` };
  const lee = async (u, op) => { const r = await fetch(u); if (!r.ok) throw Error(u); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...op }); };
  const ZONAS = [[0, 0, 4, 5, 'z']], tesela = (i, j) => { for (const [a, b, c, d, p] of ZONAS) if (i >= a && j >= b && i < c && j < d) return `datos/orto/${p}${i - a}_${j - b}.webp`; return null; };
  const srgb = (T, an) => { T.colorSpace = THREE.SRGBColorSpace; T.flipY = false; T.premultiplyAlpha = false; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; T.magFilter = THREE.LinearFilter; T.anisotropy = an; T.needsUpdate = true; return T; };
  Z.cargaOrto = async barrio => { if (barrio?.orto) ZONAS.push([...barrio.orto, 'b']); const tope = Math.min(5120, Z.R.capabilities.maxTextureSize), op = tope < 5120 ? { resizeHeight: tope, resizeWidth: tope * .8 | 0, resizeQuality: 'high' } : {};
    un.uOrA.value = srgb(new THREE.Texture(await lee(chico ? 'movil/zancho.webp' : 'datos/orto/zancho.webp', chico ? {} : op)), chico ? 4 : 8); const C = srgb(new THREE.DataTexture(new Uint8Array(N * N * 4), N, N), chico ? 4 : 8); C.wrapS = C.wrapT = THREE.RepeatWrapping; un.uOrC.value = C; Z.R.initTexture(C); Z.R.initTexture(un.uOrA.value); };
  const sitio = new Array(16).fill(''), cache = new Map(), P = new THREE.Vector2(), pz = new THREE.Texture(); let V = null, quiero = null, ocupado = false, falla = 0;
  const pone = v => { V = v; if (v) W.set(OX + v[0] * B, OZ + v[1] * B, OX + v[2] * B, OZ + v[3] * B); else W.set(1, 1, 0, 0); };
  const traza = n => { let c = cache.get(n); if (c) { cache.delete(n); cache.set(n, c); return c; } c = { b: null }; cache.set(n, c); lee(n, chico ? { resizeWidth: N, resizeHeight: N, resizeQuality: 'high' } : {}).then(b => { c.b = b; }, () => { falla++; c.mal = true; }); while (cache.size > (chico ? 4 : 6)) { const [k, v] = cache.entries().next().value; v.b?.close(); cache.delete(k); } return c; };
  // se llama en cada fotograma: como mucho sube un trozo de 128 m
  Z.sigueOrto = (x, z) => { if (!un.uOrC.value) return; const i = Math.round((x - OX) / B), j = Math.round((z - OZ) / B); let r = null; for (const [a, b, c, d] of ZONAS) { const q = [Math.max(i - 2, a * 4), Math.max(j - 2, b * 4), Math.min(i + 2, c * 4), Math.min(j + 2, d * 4)]; if (q[2] > q[0] && q[3] > q[1]) r = q; }
    if (!r) { quiero = null; if (V) pone(null); return; }
    if (!quiero || r.some((v, k) => v !== quiero[k])) { quiero = r; if (V) { const q = [Math.max(V[0], r[0]), Math.max(V[1], r[1]), Math.min(V[2], r[2]), Math.min(V[3], r[3])]; pone(q[2] > q[0] && q[3] > q[1] ? q : null); } }
    if (ocupado || V === quiero) return; let falta = 0;
    for (let b = r[1]; b < r[3]; b++) for (let a = r[0]; a < r[2]; a++) { const s = (b & 3) * 4 + (a & 3), k = a + ',' + b; if (sitio[s] === k) continue; falta++; const n = tesela(a >> 2, b >> 2), c = traza(n); if (c.mal) { sitio[s] = k; continue; } if (!c.b || ocupado) continue;
      ocupado = true; const meta = quiero, e = c.b.width / 4; createImageBitmap(c.b, (a & 3) * e, (b & 3) * e, e, e, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(e !== PB && { resizeWidth: PB, resizeHeight: PB, resizeQuality: 'high' }) }).then(m => { if (quiero === meta) { pz.image = m; pz.flipY = false; pz.colorSpace = THREE.SRGBColorSpace; Z.R.copyTextureToTexture(P.set((a & 3) * PB, (b & 3) * PB), pz, un.uOrC.value); sitio[s] = k; } m.close(); ocupado = false; }, () => { ocupado = false; }); }
    if (!falta) pone(quiero); };
  Z.ortoListo = () => !!V && V === quiero; Z.ortoFallos = () => falla;
}
