// Ciudad: carga los datos reales, levanta edificios, suelo, mobiliario, cielo y colisiones.
const Z = {};
Z.azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
Z.ll = (lon, lat) => [(lon + 3.6875) * 111320 * Math.cos(40.476 * Math.PI / 180), -(lat - 40.476) * 111045];
Z.lim = (v, a, b) => v < a ? a : v > b ? b : v;
Z.mez = (a, b, t) => a + (b - a) * t;
Z.U = { noche: { value: 0 }, cielo: { value: new THREE.Color() } };

// ---------- texturas ----------
// Cada textura es una rejilla de 4x4 vanos; el canal alfa guarda donde hay cristal (para reflejos y luces).
Z.fachada = function (tipo, sem) {
  const N = 512, C = 128, r = Z.azar(sem);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c.getContext('2d', { willReadFrequently: true }); };
  const c = mk(), m = mk(); m.fillStyle = '#000'; m.fillRect(0, 0, N, N);
  const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const V = (x, y, w, h, col) => { R(col || `hsl(205,14%,${13 + r() * 9}%)`, x, y, w, h); m.fillStyle = '#fff'; m.fillRect(x, y, w, h); };
  const base = ['#e9d6cb', '#efe9dc', '#cfd0cc', '#e6e5df', '#c3c8ca', '#cfd8dc', '#c2cace', '#dcd6c8', '#fff', '#8d8a86'][tipo];
  R(base, 0, 0, N, N);
  if (tipo === 0) for (let y = 0; y < N; y += 5) for (let x = (y / 5 % 2) * 6; x < N; x += 12) R(`rgba(${r() < .5 ? '90,40,25' : '255,235,220'},${r() * .16})`, x, y, 11, 4);
  for (let k = 0; k < 900; k++) R(`rgba(${r() < .6 ? '0,0,0' : '255,255,255'},${r() * .05})`, r() * N, r() * N, 2 + r() * 18, 1 + r() * 3);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * C, y = j * C;
    if (tipo === 0 || tipo === 1) {
      const balcon = tipo === 1 ? j % 1 === 0 && i % 2 === 0 : i === 1 || i === 2, w = balcon ? 74 : 50, h = balcon ? 88 : 58, vx = x + (C - w) / 2, vy = y + 18;
      R('rgba(255,255,255,.55)', vx - 4, vy - 4, w + 8, h + 8); V(vx, vy, w, h); R('#d9d6cf', vx + w / 2 - 1.5, vy, 3, h);
      const p = r() * r() * h * 1.1; R(r() < .5 ? '#b9ad97' : '#d8d4ca', vx, vy, w, p); m.fillStyle = '#000'; m.fillRect(vx, vy, w, p); // persiana
      for (let q = 3; q < p; q += 4) R('rgba(0,0,0,.13)', vx, vy + q, w, 1);
      if (balcon) { R('rgba(0,0,0,.28)', vx - 14, y + 108, w + 28, 9); R(tipo ? '#c9c2b2' : '#b98d78', vx - 14, y + 82, w + 28, 26); for (let q = 0; q < w + 28; q += 5) R('rgba(30,30,30,.35)', vx - 14 + q, y + 82, 1.5, 26); }
      if (balcon && r() < .55) { const g = r() < .8 ? '#2f6b43' : '#b4662f'; c.fillStyle = g; c.beginPath(); c.moveTo(vx - 8, vy - 2); c.lineTo(vx + w + 8, vy - 2); c.lineTo(vx + w + 14, vy + 34); c.lineTo(vx - 14, vy + 34); c.fill(); m.fillStyle = '#000'; m.fillRect(vx - 14, vy - 2, w + 28, 36); R('rgba(0,0,0,.3)', vx - 14, vy + 34, w + 28, 5); } // toldo verde
      if (r() < .3) { R('#cfcfca', x + 8, y + 88, 24, 17); R('#777', x + 12, y + 91, 12, 11); }
    } else if (tipo === 2) { V(x, y + 26, C, 66); R('#7d8386', x, y + 26, 3, 66); R('#7d8386', x + 63, y + 26, 2, 66); R('rgba(0,0,0,.2)', x, y + 92, C, 4); if (r() < .4) { R('#c9c6bb', x + 5, y + 28, 56, 20 + r() * 30); } }
    else if (tipo === 3) { V(x + 12, y + 30, 48, 54); V(x + 68, y + 30, 48, 54); R('rgba(0,0,0,.12)', x, y + 118, C, 3); R('rgba(0,0,0,.08)', x, y, 2, C); if (r() < .5) R('#d6d3c8', x + 12, y + 30, 48, 14 + r() * 24); }
    else if (tipo === 4) { for (let q = 0; q < C; q += 8) R('rgba(0,0,0,.1)', x + q, y, 3, C); if (j === 1) V(x + 8, y + 30, 112, 34); }
    else if (tipo === 5 || tipo === 6) { for (let a = 0; a < 2; a++) { const l = tipo === 5 ? 50 + r() * 6 : 27 + r() * 5; V(x + a * 64 + 1, y + 4, 62, 100, `hsl(203,26%,${l}%)`); V(x + a * 64 + 1, y + 106, 62, 20, `hsl(203,20%,${l * .8}%)`); } }
    else if (tipo === 7) { if (i % 2) R('#8f8a7e', x + 34, y + 30, 60, 98); }
    else if (tipo === 8) for (let q = 0; q < C; q += 16) R(`rgba(${r() < .5 ? '90,60,0' : '255,250,200'},${.1 + r() * .22})`, x + q, y, 9, C);
    else if (tipo === 9) { // bajos comerciales
      R('#6d6a66', x, y, C, C); R(['#77706a', '#8b8278', '#5e6468', '#80746a'][(i + j) % 4], x, y, 10, C);
      const k = r();
      if (k < .5) { R(['#9a9c9a', '#7d8a86', '#a39a88', '#6f7780'][r() * 4 | 0], x + 12, y + 26, 112, 102); for (let q = 0; q < 102; q += 7) R('rgba(0,0,0,.2)', x + 12, y + 26 + q, 112, 2);
        if (r() < .42) { c.save(); c.translate(x + 20 + r() * 12, y + 92); c.rotate(r() * .3 - .15); c.font = `900 ${19 + r() * 8}px Impact,sans-serif`; c.lineWidth = 3; c.strokeStyle = '#15181a'; c.fillStyle = ['#d24b3e', '#4f9ec4', '#e0c24a', '#7fb35a', '#e8e4da'][r() * 5 | 0]; const t = ['HUID', 'VKS', 'RIP', 'MAD', '¿DIOS?', 'NO HAY', 'SOS'][r() * 7 | 0]; c.strokeText(t, 0, 0); c.fillText(t, 0, 0); c.restore(); } }
      else { V(x + 14, y + 30, 68, 84); V(x + 88, y + 30, 34, 98); R('#3b3f41', x + 82, y + 26, 6, 102); if (r() < .5) { R('#a5855a', x + 14, y + 50, 68, 12); R('#94754c', x + 14, y + 78, 68, 12); } }
      R('rgba(0,0,0,.35)', x, y + 20, C, 6); R('rgba(40,30,20,.25)', x, y + 118, C, 10);
    }
  }
  for (let k = 0; k < 26; k++) { const x = r() * N, h = 40 + r() * 160, y = r() * N; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(40,30,20,.22)'); g.addColorStop(1, 'rgba(40,30,20,0)'); c.fillStyle = g; c.fillRect(x, y, 4 + r() * 14, h); }
  const a = c.getImageData(0, 0, N, N).data, b = m.getImageData(0, 0, N, N).data, d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const s = (y * N + x) * 4, t = ((N - 1 - y) * N + x) * 4; d[t] = a[s]; d[t + 1] = a[s + 1]; d[t + 2] = a[s + 2]; d[t + 3] = b[s]; }
  const T = new THREE.DataTexture(d, N, N); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 8; T.colorSpace = THREE.SRGBColorSpace; T.needsUpdate = true;
  const M = new THREE.MeshLambertMaterial({ map: T, vertexColors: true, side: THREE.DoubleSide });
  const brillo = tipo === 5 || tipo === 6 ? 1 : .45, luz = tipo === 5 || tipo === 6 ? .985 : tipo === 3 ? .95 : .978;
  M.onBeforeCompile = s => {
    s.uniforms.uNoche = Z.U.noche; s.uniforms.uCielo = Z.U.cielo;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche;uniform vec3 uCielo;float azar2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}')
      .replace('#include <emissivemap_fragment>', `float cr=diffuseColor.a;vec2 cel=floor(vMapUv*4.)+floor(vColor.rg*61.);float az=azar2(cel*.173+.31);
      float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
      totalEmissiveRadiance+=uCielo*cr*(.16+.6*fr)*${brillo.toFixed(2)}*(.86+.14*az);
      totalEmissiveRadiance+=mix(vec3(1.,.62,.28),vec3(.75,.9,1.),step(.6,fract(az*77.)))*step(${luz},az)*cr*uNoche*.9;`);
  };
  M.customProgramCacheKey = () => 'f' + tipo;
  return M;
};
Z.lienzo = function (n, f, rep) {
  const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};

// ---------- colisiones: rejilla espacial de 8 m y rejilla de paso de 2 m ----------
Z.col = { T: 8, seg: new Map(), cir: new Map() };
Z.clave = (i, j) => i * 4096 + j;
Z.mete = (m, k, v) => { const a = m.get(k); a ? a.push(v) : m.set(k, [v]); };
Z.muro = function (ax, az, bx, bz, y0, y1) {
  const s = [ax, az, bx, bz, y0, y1], T = Z.col.T, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)); let u = null;
  for (let k = 0; k <= n; k++) { const q = Z.clave(Math.floor((ax + (bx - ax) * k / n) / T) + 2048, Math.floor((az + (bz - az) * k / n) / T) + 2048); if (q !== u) { Z.mete(Z.col.seg, q, s); u = q; } }
};
Z.poste = (x, z, r, h = 3) => { const o = [x, z, r, h]; Z.mete(Z.col.cir, Z.clave(Math.floor(x / 8) + 2048, Math.floor(z / 8) + 2048), o); return o; };
Z.quitaPoste = o => { const a = Z.col.cir.get(Z.clave(Math.floor(o[0] / 8) + 2048, Math.floor(o[1] / 8) + 2048)); if (a) { const i = a.indexOf(o); if (i >= 0) a.splice(i, 1); } };
Z.choca = function (x, z, r, sinPostes) { // saca un circulo de los obstaculos
  let golpe = 0; const T = 8;
  for (let v = 0; v < 2; v++) {
    const i0 = Math.floor((x - r - 1.2) / T), i1 = Math.floor((x + r + 1.2) / T), j0 = Math.floor((z - r - 1.2) / T), j1 = Math.floor((z + r + 1.2) / T);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = Z.clave(i + 2048, j + 2048), S = Z.col.seg.get(k), P = !sinPostes && Z.col.cir.get(k);
      if (S) for (const s of S) {
        if (s[4] > 1.9) continue;
        const dx = s[2] - s[0], dz = s[3] - s[1], t = Z.lim(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), px = x - s[0] - dx * t, pz = z - s[1] - dz * t, d = Math.hypot(px, pz);
        if (d < r && d > 1e-5) { x += px / d * (r - d); z += pz / d * (r - d); golpe = 1; }
      }
      if (P) for (const p of P) { const px = x - p[0], pz = z - p[1], d = Math.hypot(px, pz), R = r + p[2]; if (d < R && d > 1e-5) { x += px / d * (R - d); z += pz / d * (R - d); golpe = 1; } }
    }
  }
  const L = Z.limites; if (x < L[0] + 2 || x > L[2] - 2 || z < L[1] + 2 || z > L[3] - 2) { x = Z.lim(x, L[0] + 2, L[2] - 2); z = Z.lim(z, L[1] + 2, L[3] - 2); golpe = 1; }
  return [x, z, golpe];
};
Z.rayo = function (ox, oy, oz, dx, dy, dz, max) { // distancia al primer muro o al suelo
  let mejor = max; if (dy < 0) mejor = Math.min(mejor, -oy / dy); const T = 8, vistos = new Set();
  for (let d = 0; d < mejor + 4; d += 3) for (const [a, b] of [[0, 0], [1.5, 0], [0, 1.5]]) {
    const k = Z.clave(Math.floor((ox + dx * d + a) / T) + 2048, Math.floor((oz + dz * d + b) / T) + 2048); if (vistos.has(k)) continue; vistos.add(k);
    const S = Z.col.seg.get(k); if (S) for (const s of S) {
      const ex = s[2] - s[0], ez = s[3] - s[1], q = dx * ez - dz * ex; if (Math.abs(q) < 1e-9) continue;
      const t = ((s[0] - ox) * ez - (s[1] - oz) * ex) / q, u = ((s[0] - ox) * dz - (s[1] - oz) * dx) / q;
      if (t > 0 && t < mejor && u >= 0 && u <= 1) { const y = oy + dy * t; if (y < s[5] && y >= s[4]) mejor = t; }
    }
  }
  return mejor;
};
// movimiento seguro: empuja fuera de los obstaculos y nunca deja atravesar un muro
Z.mueve = function (x, z, nx, nz, r) { const c = Z.choca(nx, nz, r), dx = c[0] - x, dz = c[1] - z, d = Math.hypot(dx, dz); if (d > 1e-4 && Z.rayo(x, 1, z, dx / d, 0, dz / d, d + .05) < d + .05) return [x, z, 1]; return c; };
Z.celda = (x, z) => { const g = Z.red, i = Math.floor((x - g.x0) / 2), j = Math.floor((z - g.z0) / 2); return i < 0 || j < 0 || i >= g.w || j >= g.h ? -1 : j * g.w + i; };
Z.centro = c => [Z.red.x0 + (c % Z.red.w) * 2 + 1, Z.red.z0 + Math.floor(c / Z.red.w) * 2 + 1];
Z.pisable = (x, z) => { const c = Z.celda(x, z); return c >= 0 && Z.red.ok[c] === 1; };
Z.cercaLibre = function (x, z, holgura = 0) { // celda alcanzable mas proxima
  for (let r = 0; r < 160; r += 1) for (let k = 0, n = Math.max(1, r * 6); k < n; k++) {
    const a = k / n * 6.2832, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (!Z.pisable(px, pz)) continue;
    let bien = true; for (let q = 0; q < 12 && bien && holgura; q++) for (const f of [.5, 1]) if (!Z.pisable(px + Math.cos(q * .5236) * holgura * f, pz + Math.sin(q * .5236) * holgura * f)) bien = false;
    if (bien) return [px, pz];
  }
  return [x, z];
};
Z.vista = function (ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 1.4); for (let k = 1; k < n; k++) { const c = Z.celda(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (c < 0 || Z.red.b[c]) return false; } return true; };

// ---------- acumulador de geometria ----------
class Malla { constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  tri(a, b, c, n, ua, ub, uc, k) { // orienta la cara segun su normal
    const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], u = c[0] - a[0], v = c[1] - a[1], w = c[2] - a[2]; if ((y * w - z * v) * n[0] + (z * u - x * w) * n[1] + (x * v - y * u) * n[2] < 0) { let t = b; b = c; c = t; t = ub; ub = uc; uc = t; }
    this.p.push(...a, ...b, ...c); this.n.push(...n, ...n, ...n); this.u.push(...ua, ...ub, ...uc); this.c.push(...k, ...k, ...k); }
  cuad(a, b, c, d, n, ua, ub, uc, ud, k) { this.tri(a, b, c, n, ua, ub, uc, k); this.tri(a, c, d, n, ua, uc, ud, k); }
  geo() { const g = new THREE.BufferGeometry(), F = (n, v, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); F('position', this.p, 3); F('normal', this.n, 3); F('uv', this.u, 2); F('color', this.c, 3); g.computeBoundingSphere(); return g; } }
Z.Malla = Malla;
Z.colorea = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
Z.une = function (gs) { const m = new Malla(), o = {}; for (let g of gs) { if (g.index) g = g.toNonIndexed(); for (const [k, a] of [['p', 'position'], ['n', 'normal'], ['u', 'uv'], ['c', 'color']]) { const v = g.attributes[a].array; for (let i = 0; i < v.length; i++) m[k].push(v[i]); } } return m.geo(); };
Z.caja = (w, h, d, x, y, z, col, rx = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); return Z.colorea(g.translate(x, y, z), col); };
Z.cil = (a, b, h, x, y, z, col, eje, n = 10) => { const g = new THREE.CylinderGeometry(a, b, h, n); if (eje === 'x') g.rotateZ(Math.PI / 2); if (eje === 'z') g.rotateX(Math.PI / 2); return Z.colorea(g.translate(x, y, z), col); };

// ---------- modelos ----------
Z.geoCoche = function (tipo) { // 0 turismo, 1 taxi, 2 furgon militar, 3 policia
  const m = new Malla(), B = tipo === 1 ? '#fdfdfb' : tipo === 2 ? '#5a6147' : '#ffffff', a = tipo === 2 ? .35 : 0;
  const perfil = [[-2.15, .38], [-2.2, .82], [-1.75, .98 + a], [-1.15, 1.42 + a * 1.6], [.35, 1.46 + a * 1.6], [1.05, .98 + a], [2.0, .82 + a], [2.18, .6], [2.15, .36]], w = .88;
  const k = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, cB = k(B), cV = k('#11161a'), cL = k('#8a1f1a'), cF = k('#e9e4cf');
  const pts = perfil.map(p => new THREE.Vector2(p[0], p[1])), uv = [0, 0], ins = y => y > 1.1 + a ? .15 : 0;
  for (const t of THREE.ShapeUtils.triangulateShape(pts, [])) for (const s of [1, -1]) { const q = t.map(i => [s * (w - ins(perfil[i][1])), perfil[i][1], perfil[i][0]]); m.tri(q[0], q[1], q[2], [s, 0, 0], uv, uv, uv, cB); }
  for (let i = 0; i < perfil.length; i++) { const p = perfil[i], q = perfil[(i + 1) % perfil.length], dz = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dz, dy), n = [0, dz / l, -dy / l], vid = i === 2 || i === 4, wp = w - ins(p[1]), wq = w - ins(q[1]); m.cuad([-wp, p[1], p[0]], [wp, p[1], p[0]], [wq, q[1], q[0]], [-wq, q[1], q[0]], n, uv, uv, uv, uv, vid ? cV : cB); }
  for (const s of [1, -1]) for (const [z0, z1] of [[-1.2, -.3], [-.2, .72]]) { const y0 = 1.0 + a, y1 = 1.36 + a * 1.6; m.cuad([s * .885, y0, z0 - .15 * (z0 < -1)], [s * .885, y0, z1], [s * .755, y1, z1 - .28 * (z1 > .5)], [s * .755, y1, z0 + .2 * (z0 < -1)], [s, .3, 0], uv, uv, uv, uv, cV); }
  const g = [m.geo()];
  for (const s of [1, -1]) { for (const z of [-1.35, 1.32]) { g.push(Z.cil(.33 + a * .25, .33 + a * .25, .22, s * .8, .33 + a * .2, z, '#16171a', 'x', 12), Z.cil(.17, .17, .24, s * .81, .33 + a * .2, z, '#8c9094', 'x', 8)); } g.push(Z.caja(.34, .13, .05, s * .62, .72 + a * .6, 2.12, '#f1ecd8'), Z.caja(.3, .13, .05, s * .66, .78, -2.18, '#8f1c17')); }
  if (tipo === 1) { for (const s of [1, -1]) g.push(Z.caja(.02, .5, .3, s * .89, .68, .25, '#c5281c', .5)); g.push(Z.caja(.42, .14, .2, 0, 1.53, -.4, '#9fd36a')); }
  if (tipo === 3) { for (const s of [1, -1]) g.push(Z.caja(.02, .22, 3.6, s * .89, .72, 0, '#1b3f8f')); g.push(Z.caja(1.1, .13, .26, 0, 1.53, -.4, '#2b62d9')); }
  return Z.une(g);
};
Z.geoArbol = function (pino) {
  const g = [Z.cil(.1, .2, pino ? 5.4 : 3.4, 0, pino ? 2.7 : 1.7, 0, '#4d4035', 0, 6)], r = Z.azar(pino ? 5 : 9);
  const bola = (x, y, z, s, sy, c) => { const b = new THREE.IcosahedronGeometry(s, 1), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const h = Math.sin(p.getX(i) * 7 + p.getY(i) * 5 + p.getZ(i) * 9) * .13 + 1; p.setXYZ(i, p.getX(i) * h, p.getY(i) * h * sy, p.getZ(i) * h); } b.computeVertexNormals(); b.translate(x, y, z); return Z.colorea(b, c); };
  if (pino) for (let k = 0; k < 4; k++) g.push(bola(Math.cos(k * 1.7) * 1.1, 5.7 + r() * .9, Math.sin(k * 1.7) * 1.1, 1.6, .55, ['#3d5230', '#48603a', '#36492b', '#516640'][k]));
  else for (let k = 0; k < 5; k++) g.push(bola(Math.cos(k * 1.3) * .95, 3.9 + r() * 1.9, Math.sin(k * 1.3) * .95, 1.35, .95, ['#8a6a33', '#7a6b39', '#9a7434', '#6d6a3c', '#a07d3e'][k]));
  return Z.une(g);
};
Z.geoFarola = () => Z.une([Z.cil(.06, .1, 7.4, 0, 3.7, 0, '#4a5054', 0, 6), Z.caja(.08, .08, 1.5, 0, 7.4, .7, '#4a5054'), Z.caja(.24, .1, .55, 0, 7.36, 1.4, '#c8c6b8')]);
Z.geoMarquesina = () => Z.une([Z.caja(4, .1, 1.5, 0, 2.5, 0, '#30363a'), Z.caja(3.9, 2, .05, 0, 1.4, .68, '#5d7885'), Z.caja(.08, 2.5, .08, -1.9, 1.25, .6, '#30363a'), Z.caja(.08, 2.5, .08, 1.9, 1.25, .6, '#30363a'), Z.caja(.1, 2.2, 1.2, 1.9, 1.3, 0, '#24507f'), Z.caja(2.4, .08, .4, -.3, .5, .4, '#8a8f92')]);
Z.geoSemaforo = () => Z.une([Z.cil(.06, .07, 3.4, 0, 1.7, 0, '#d9a11c', 0, 6), Z.caja(.3, .9, .26, 0, 3.1, .1, '#1b1d1f'), Z.cil(.09, .09, .04, 0, 3.4, .24, '#57201a', 'z'), Z.cil(.09, .09, .04, 0, 3.1, .24, '#5a4514', 'z'), Z.cil(.09, .09, .04, 0, 2.8, .24, '#1c4a2c', 'z')]);
Z.geoBanco = () => Z.une([Z.caja(1.7, .07, .45, 0, .46, 0, '#7b5a3b'), Z.caja(1.7, .4, .06, 0, .75, -.22, '#7b5a3b'), Z.caja(.08, .46, .4, -.7, .23, 0, '#333'), Z.caja(.08, .46, .4, .7, .23, 0, '#333')]);
Z.geoFuente = () => Z.une([Z.cil(.14, .18, 1, 0, .5, 0, '#4c5a52', 0, 8), Z.cil(.3, .3, .1, 0, .9, .15, '#4c5a52', 0, 8)]);
Z.geoContenedor = () => Z.une([Z.caja(1.8, 1.4, 1.2, 0, .75, 0, '#c8a51f'), Z.caja(1.85, .12, 1.25, 0, 1.5, 0, '#6b6b66')]);
Z.geoBarrera = () => Z.une([Z.caja(6, .5, 1.3, 0, .25, 0, '#9b9890'), Z.caja(5.94, 3.4, .32, 0, 2.1, 0, '#aeaba2'), Z.cil(.05, .05, 6, 0, 4, 0, '#6c6f70', 'x', 4), Z.cil(.05, .05, 6, 0, 4.25, .1, '#6c6f70', 'x', 4)]);

// ---------- construccion ----------
Z.cargar = async function (avance) {
  const D = {}, nombres = ['mundo', 'edificios', 'vias', 'suelos', 'cosas']; let n = 0;
  await Promise.all(nombres.map(async k => { const r = await fetch('datos/' + k + '.json'); if (!r.ok) throw Error('No se pudo leer datos/' + k + '.json'); D[k] = await r.json(); avance(++n / nombres.length * .5); }));
  return D;
};
Z.construir = async function (escena, D, avance) {
  const pausa = f => { avance(f); return new Promise(r => setTimeout(r, 0)); };
  const L = Z.limites = D.mundo[0].slice(1), r = Z.azar(28046), col = new THREE.Color();
  const red = Z.red = { x0: L[0], z0: L[1], w: Math.ceil((L[2] - L[0]) / 2), h: Math.ceil((L[3] - L[1]) / 2) }; red.b = new Uint8Array(red.w * red.h);
  Z.vias = D.vias; Z.suelos = D.suelos; Z.edificios = D.edificios;

  // --- edificios ---
  const PAL = { 0: ['#b0725a', '#a8644c', '#bd8468', '#9c5c47', '#c49a7c', '#ad7c62'], 1: ['#d9cdb4', '#cfc6b8', '#dcd3c6', '#c9b999', '#d5c4b0'], 2: ['#c4c8c8', '#b3b9bb', '#d0ccc2'], 3: ['#dedbd0', '#cfcfc8', '#d9d2c2'], 4: ['#b7bcbd', '#a9b0b4', '#c2bba9'], 5: ['#aabbc4'], 6: ['#59646c'], 7: ['#bdb5a3', '#a9a497'], 8: ['#d6a53a'] };
  const mats = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => Z.fachada(t, 100 + t)); await pausa(.58);
  const techoTex = Z.lienzo(256, (c, n) => { c.fillStyle = '#cfcac2'; c.fillRect(0, 0, n, n); const q = Z.azar(3); for (let k = 0; k < 2600; k++) { c.fillStyle = `rgba(${q() < .5 ? '30,28,26' : '255,255,250'},${q() * .14})`; c.fillRect(q() * n, q() * n, q() * 9, q() * 9); } }, true);
  const matTecho = new THREE.MeshLambertMaterial({ map: techoTex, vertexColors: true, side: THREE.DoubleSide });
  const TR = 330, trozos = new Map();
  const malla = (x, z, m) => { const k = Math.floor(x / TR) + ',' + Math.floor(z / TR) + ',' + m; let g = trozos.get(k); if (!g) trozos.set(k, g = new Malla()); return g; };
  const levanta = (e, solido) => {
    const [H, Mi, est, colr, , anillos, techo, esp] = e, h = H / 10, y0 = Mi / 10, A = anillos.map(a => { const q = []; for (let i = 0; i < a.length; i += 2) q.push([a[i] / 10, a[i + 1] / 10]); return q; });
    const [cx, cz] = A[0][0], gama = PAL[est]; col.set(colr || gama[Math.floor(r() * gama.length)]); if (est < 5 || est === 7) col.multiplyScalar(.86 + r() * .22); const k = [col.r, col.g, col.b], du = Math.floor(r() * 4);
    const kio = esp === 'kio', sx = kio ? techo[0] / 10 : 0, sz = kio ? techo[1] / 10 : 0, tz = !kio && techo ? techo.map(v => v / 10) : null;
    const fila = Math.floor(r() * 4) / 4, M = malla(cx, cz, est), bajo = est < 3 && y0 < 1 && h > 6 && !tz, B = bajo ? malla(cx, cz, 9) : null, plantas = Math.max(1, Math.round((h - y0) / 3.2)), alto = (h - y0) / plantas, tono = [.8 + r() * .2, .8 + r() * .2, .8 + r() * .2];
    A.forEach((q, ia) => { let area = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; area += a[0] * b[1] - b[0] * a[1]; } const s = (area > 0 ? 1 : -1) * (ia ? -1 : 1);
      for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .05) continue;
        const n = [(b[1] - a[1]) / l * s, 0, -(b[0] - a[0]) / l * s], vanos = l < 1.6 ? l / 3.2 : Math.max(1, Math.round(l / 3.2)), u0 = du / 4, u1 = u0 + vanos / 4, ha = tz ? tz[i] : h, hb = tz ? tz[(i + 1) % q.length] : h, v = y => (y - y0) / alto / 4;
        const yb = bajo ? y0 + alto : y0;
        if (bajo) B.cuad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yb, b[1]], [a[0], yb, a[1]], n, [u0, fila], [u1, fila], [u1, fila + .25], [u0, fila + .25], tono);
        M.cuad([a[0], yb, a[1]], [b[0], yb, b[1]], [b[0] + sx, hb, b[1] + sz], [a[0] + sx, ha, a[1] + sz], n, [u0, v(yb)], [u1, v(yb)], [u1, v(hb)], [u0, v(ha)], k);
        if (solido) Z.muro(a[0], a[1], b[0], b[1], y0, Math.max(ha, hb)); } });
    const v2 = A.map(q => q.map(p => new THREE.Vector2(p[0], p[1]))), todos = A.flat(); let T = malla(cx, cz, 't'); const kt = est === 0 ? [.56, .4, .32] : est === 8 ? k : est > 4 && est < 7 ? k : [.52, .51, .49];
    for (const t of THREE.ShapeUtils.triangulateShape(v2[0], v2.slice(1))) { const p = t.map(i => [todos[i][0] + sx, tz ? tz[i] : h, todos[i][1] + sz]), u = p.map(q => [q[0] / 9, q[2] / 9]); T.tri(p[0], p[1], p[2], [0, 1, 0], u[0], u[1], u[2], kt);
      if (y0 > 2) { const p2 = t.map(i => [todos[i][0], y0, todos[i][1]]); T.tri(p2[0], p2[1], p2[2], [0, -1, 0], u[0], u[1], u[2], kt); } }
    let ax = 0, az = 0; for (const p of A[0]) { ax += p[0] / A[0].length; az += p[1] / A[0].length; }
    if (h > 9 && !tz && !kio && est < 4 && A.length === 1 && dentro(A[0], ax, az)) for (let q = 0; q < 1 + r() * 3; q++) { const w = 1.5 + r() * 2.5, d = 1.5 + r() * 2, hh = 1 + r() * 2.2, x = ax + (r() - .5) * 7, z = az + (r() - .5) * 7; if (!dentro(A[0], x, z)) continue; const g = new THREE.BoxGeometry(w, hh, d).toNonIndexed().translate(x, h + hh / 2, z); for (let i = 0; i < g.attributes.position.array.length; i++) { T.p.push(g.attributes.position.array[i]); T.n.push(g.attributes.normal.array[i]); T.c.push(.62); } for (const u of g.attributes.uv.array) T.u.push(u); }
    if (solido && y0 < 2.5) rellena(A);
  };
  const dentro = (q, x, z) => { let d = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > z !== q[j][1] > z && x < (q[j][0] - q[i][0]) * (z - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) d = !d; return d; };
  const rellena = A => { let a = 1e9, b = -1e9; for (const p of A[0]) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
    for (let j = Math.max(0, Math.floor((a - red.z0) / 2)); j <= Math.min(red.h - 1, Math.floor((b - red.z0) / 2)); j++) { const z = red.z0 + j * 2 + 1, xs = []; for (const q of A) for (let i = 0, k = q.length - 1; i < q.length; k = i++) if (q[i][1] > z !== q[k][1] > z) xs.push((q[k][0] - q[i][0]) * (z - q[i][1]) / (q[k][1] - q[i][1]) + q[i][0]); xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let c = Math.max(0, Math.floor((xs[i] - red.x0 - .6) / 2)); c <= Math.min(red.w - 1, Math.floor((xs[i + 1] - red.x0 + .6) / 2)); c++) red.b[j * red.w + c] = 1; } };
  let cuenta = 0; for (const e of D.edificios) { levanta(e, true); if (++cuenta % 700 === 0) await pausa(.58 + cuenta / D.edificios.length * .17); }
  // ciudad de fondo (inventada) mas alla del muro, para que el horizonte no quede vacio
  for (let x = L[0] - 900; x < L[2] + 900; x += 78) for (let z = L[1] - 700; z < L[3] + 900; z += 78) { if (x > L[0] - 45 && x < L[2] + 45 && z > L[1] - 45 && z < L[3] + 45 || r() < .3) continue; const w = 7 + r() * 5, d = 16 + r() * 16, g = r() < .5, a = g ? w : d, b = g ? d : w, X = x + r() * 25, Q = z + r() * 25; levanta([(10 + r() * r() * 38) * 10, 0, r() < .7 ? 0 : 1, 0, 0, [[X - a, Q - b, X + a, Q - b, X + a, Q + b, X - a, Q + b].map(v => v * 10)], 0], false); }
  for (const [k, m] of trozos) { const t = k.split(',')[2], o = new THREE.Mesh(m.geo(), t === 't' ? matTecho : mats[+t]); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; escena.add(o); }
  trozos.clear(); await pausa(.8);

  // --- suelo: se pinta por capas de abajo arriba, sin profundidad (nada queda debajo del suelo) ---
  let orden = -40; const capa = (g, op) => { const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ depthTest: false, depthWrite: false, vertexColors: true, side: THREE.DoubleSide, ...op })); m.renderOrder = orden++; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; escena.add(m); return m; };
  const ruido = (base, f) => Z.lienzo(256, (c, n) => { c.fillStyle = base; c.fillRect(0, 0, n, n); const q = Z.azar(base.length * 77 + base.charCodeAt(2)); for (let k = 0; k < 4200; k++) { c.fillStyle = `rgba(${q() < .55 ? '0,0,0' : '255,255,255'},${q() * .1})`; const s = 1 + q() * 4; c.fillRect(q() * n, q() * n, s, s); } if (f) f(c, n, q); }, true);
  const tBal = ruido('#e8e4da', (c, n) => { c.strokeStyle = 'rgba(0,0,0,.17)'; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, n); c.moveTo(0, i * 32); c.lineTo(n, i * 32); c.stroke(); } });
  const tAsf = ruido('#dedede', (c, n, q) => { c.strokeStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < 7; k++) { let x = q() * n, y = q() * n; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < 9; i++) c.lineTo(x += q() * 30 - 15, y += q() * 30 - 15); c.stroke(); } for (let k = 0; k < 5; k++) { c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(q() * n, q() * n, 20 + q() * 50, 16 + q() * 40); } });
  const tHie = ruido('#e2e2d6', (c, n, q) => { for (let k = 0; k < 2600; k++) { c.fillStyle = `rgba(${q() < .5 ? '20,30,0' : '255,240,160'},${q() * .22})`; c.fillRect(q() * n, q() * n, 1, 3 + q() * 6); } });
  const tVia = Z.lienzo(128, (c, n) => { c.fillStyle = '#8d857a'; c.fillRect(0, 0, n, n); const q = Z.azar(8); for (let k = 0; k < 1500; k++) { c.fillStyle = `rgba(${q() < .5 ? '0,0,0' : '255,255,255'},${q() * .2})`; c.fillRect(q() * n, q() * n, 3, 3); } c.fillStyle = '#b9b3a6'; for (let i = 0; i < 4; i++) c.fillRect(14, i * 32 + 8, n - 28, 12); c.fillStyle = '#6a4a36'; c.fillRect(34, 0, 5, n); c.fillRect(n - 39, 0, 5, n); }, true);
  const arriba = [0, 1, 0], P = (x, z) => [x, 0, z], W = (x, z, e) => [x / e, z / e];
  const plano = new Malla(), G = 3200; plano.cuad(P(-G, -G), P(G, -G), P(G, G), P(-G, G), arriba, W(-G, -G, 6), W(G, -G, 6), W(G, G, 6), W(-G, G, 6), [.5, .48, .45]); capa(plano.geo(), { map: tBal });
  const KS = ['#6f7a3f', '#77793f', '#4d7a5a', '#c2a878', '#3f6472', '#5d8d96', '#8f7c5f', '#a39b8e', '#7d766c'].map(h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }), gS = new Malla(), gD = new Malla();
  for (const [k, an] of D.suelos) { const A = an.map(a => { const q = []; for (let i = 0; i < a.length; i += 2) q.push(new THREE.Vector2(a[i] / 10, a[i + 1] / 10)); return q; }), t = A.flat(), g = k === 7 ? gD : gS; for (const f of THREE.ShapeUtils.triangulateShape(A[0], A.slice(1))) { const q = f.map(i => t[i]); g.tri(...q.map(p => P(p.x, p.y)), arriba, ...q.map(p => W(p.x, p.y, 5)), KS[k]); } }
  capa(gS.geo(), { map: tHie }); if (gD.p.length) capa(gD.geo(), { map: tBal });
  const cinta = (g, pts, w, k, e, largo) => { const n = pts.length; let ant = null, s = 0; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; let f = 1; if (i && i < n - 1) { const c = pts[i], l2 = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, co = ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / l2; f = Math.min(1.6, 1 / Math.max(.4, co)); } if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const x = pts[i][0], z = pts[i][1], p = P(x - dz * w * f, z + dx * w * f), q = P(x + dz * w * f, z - dx * w * f), up = largo ? [0, s / largo] : W(p[0], p[2], e), uq = largo ? [1, s / largo] : W(q[0], q[2], e); if (ant) g.cuad(ant[0], ant[1], q, p, arriba, ant[2], ant[3], uq, up, k); ant = [p, q, up, uq]; } };
  const disco = (g, x, z, w, k, e) => { for (let i = 0; i < 10; i++) { const a = i * .6283, b = a + .6283, p = P(x, z), q = P(x + Math.cos(a) * w, z + Math.sin(a) * w), s = P(x + Math.cos(b) * w, z + Math.sin(b) * w); g.tri(p, q, s, arriba, W(x, z, e), W(q[0], q[2], e), W(s[0], s[2], e), k); } };
  const gA = new Malla(), gF = new Malla(), gC = new Malla(), gM = new Malla(), gR = new Malla(), kA = [.66, .64, .6], kF = [.6, .57, .52], blanco = [.78, .78, .74];
  const V = D.vias.map(v => { const q = []; for (let i = 0; i < v[3].length; i += 2) q.push([v[3][i] / 10, v[3][i + 1] / 10]); return [v[0], v[1] / 10, v[2], q]; }); Z.ejes = V;
  Z.nombres = new Map();
  for (const [t, w, n, q] of V) { const h = w / 2;
    if (t === 7) { cinta(gR, q, 1.7, [1, 1, 1], 1, 2.4); continue; }
    if (t >= 5) { cinta(gF, q, h, t === 6 ? [.5, .3, .26] : kF, 4); continue; }
    if (t > 0 && t < 4) { cinta(gA, q, h + 3, kA, 4); disco(gA, ...q[0], h + 3, kA, 4); disco(gA, ...q[q.length - 1], h + 3, kA, 4); }
    const kc = t === 4 ? [.36, .35, .34] : [.25, .25, .26]; cinta(gC, q, h, kc, 7); disco(gC, ...q[0], h, kc, 7); disco(gC, ...q[q.length - 1], h, kc, 7);
    let s = 0; const total = q.reduce((a, p, i) => i ? a + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0, 0);
    for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
      if (n) for (let k = 0; k <= l; k += 12) Z.mete(Z.nombres, Z.clave(Math.floor((a[0] + dx * k) / 25) + 2048, Math.floor((a[1] + dz * k) / 25) + 2048), [a[0] + dx * k, a[1] + dz * k, n]);
      if (t < 3) for (let k = (8 - s % 8) % 8; k < l; k += 8) if (s + k > 7 && s + k < total - 9) for (const o of w > 11.9 ? [-w / 4, 0, w / 4] : w > 9 ? [-w / 6, w / 6] : [0]) { const x = a[0] + dx * k - dz * o, z = a[1] + dz * k + dx * o, e = Math.min(3, l - k), y = .07; gM.cuad(P(x - dz * y, z + dx * y), P(x + dz * y, z - dx * y), P(x + dx * e + dz * y, z + dz * e - dx * y), P(x + dx * e - dz * y, z + dz * e + dx * y), arriba, [0, 0], [0, 0], [0, 0], [0, 0], blanco); }
      s += l; } }
  const C = D.cosas.map(c => [c[0], c[1] / 10, c[2] / 10, c[3] / 100, c[4]]);
  for (const [t, x, z, a, e] of C) if (t === 7) { const w = e / 10, dx = Math.sin(a), dz = Math.cos(a); for (let o = -w / 2 + .4; o < w / 2 - .3; o += 1) { const px = x - dz * o, pz = z + dx * o, y = .26, l = 1.9; gM.cuad(P(px - dx * l - dz * y, pz - dz * l + dx * y), P(px - dx * l + dz * y, pz - dz * l - dx * y), P(px + dx * l + dz * y, pz + dz * l - dx * y), P(px + dx * l - dz * y, pz + dz * l + dx * y), arriba, [0, 0], [0, 0], [0, 0], [0, 0], blanco); } }
  capa(gA.geo(), { map: tBal }); capa(gF.geo(), { map: tBal }); capa(gR.geo(), { map: tVia }); capa(gC.geo(), { map: tAsf }); capa(gM.geo(), {});
  Z.capaManchas = orden; await pausa(.9);

  // --- mobiliario repetido, por zonas ---
  const matV = Z.matV = new THREE.MeshLambertMaterial({ vertexColors: true }), geos = { pino: Z.geoArbol(true), platano: Z.geoArbol(false), farola: Z.geoFarola(), marq: Z.geoMarquesina(), sema: Z.geoSemaforo(), banco: Z.geoBanco(), fuente: Z.geoFuente(), cont: Z.geoContenedor(), coche: Z.geoCoche(0), taxi: Z.geoCoche(1), poli: Z.geoCoche(3), mili: Z.geoCoche(2), barrera: Z.geoBarrera() };
  Z.geos = geos; const lotes = new Map(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), M4 = new THREE.Matrix4(), vp = new THREE.Vector3(), vs = new THREE.Vector3();
  const pon = (tipo, x, z, a, s = 1, c = 0, vuelco = 0) => { const k = tipo + ',' + Math.floor(x / 420) + ',' + Math.floor(z / 420); Z.mete(lotes, k, [x, z, a, s, c, vuelco]); };
  const PC = ['#e8e8e6', '#c9ccd0', '#8a8f96', '#2c3036', '#3f4a5c', '#7c2822', '#e8e8e6', '#5b6069', '#a3a7ab', '#1f3a5f']; Z.farolas = []; Z.lotes = []; const rots = [];
  for (const [t, x, z, a, e] of C) {
    if (t === 0) { pon(e < 38 ? 'pino' : 'platano', x, z, a, .8 + (e % 30) / 45); Z.poste(x, z, .28, 4); }
    else if (t === 1) { pon('farola', x, z, a); Z.poste(x, z, .12, 7); Z.farolas.push([x + Math.sin(a) * 1.4, z + Math.cos(a) * 1.4]); }
    else if (t === 2) { pon('marq', x, z, a + Math.PI); const c = Math.cos(a), s = Math.sin(a); for (const o of [-1.5, 0, 1.5]) Z.poste(x + c * o, z - s * o, .7, 2.5); }
    else if (t === 3) { pon('sema', x, z, a); Z.poste(x, z, .12, 3); }
    else if (t === 5) { const v = e % 97 === 5 ? 1 : 0; pon(e % 100 < 9 ? 'taxi' : e % 100 < 12 ? 'poli' : 'coche', x, z, a, 1, e % 100 < 12 ? '#fff' : PC[e % 10], v); for (const o of [-1.35, 0, 1.35]) Z.poste(x + Math.sin(a) * o, z + Math.cos(a) * o, .85, 1.4); const c = Z.celda(x, z); for (const o of [-1.5, 0, 1.5]) { const k = Z.celda(x + Math.sin(a) * o, z + Math.cos(a) * o); if (k >= 0 && !red.b[k]) red.b[k] = 2; } }
    else if (t === 6) { pon('banco', x, z, a); Z.poste(x, z, .5, .6); } else if (t === 9) { pon('fuente', x, z, a); Z.poste(x, z, .2, 1); } else if (t === 10) { pon('cont', x, z, a); Z.poste(x, z, .8, 1.5); }
    else if (t === 8) rots.push([x, z, a, e]);
  }
  for (let x = L[0] + 3; x < L[2]; x += 6) { pon('barrera', x, L[1], 0); pon('barrera', x, L[3], 0); } for (let z = L[1] + 3; z < L[3]; z += 6) { pon('barrera', L[0], z, Math.PI / 2); pon('barrera', L[2], z, Math.PI / 2); }
  for (const [k, v] of lotes) { const o = new THREE.InstancedMesh(geos[k.split(',')[0]], matV, v.length); v.forEach((p, i) => { q4.setFromEuler(e3.set(0, p[2], p[5] ? Math.PI : 0)); M4.compose(vp.set(p[0], p[5] ? 1.45 : 0, p[1]), q4, vs.setScalar(p[3])); o.setMatrixAt(i, M4); if (p[4]) o.setColorAt(i, col.set(p[4])); }); o.castShadow = true; o.receiveShadow = true; o.computeBoundingSphere(); escena.add(o); Z.lotes.push([o, k.startsWith('pino') || k.startsWith('platano') ? 1.7 : k.startsWith('barrera') ? 2 : 1]); }
  // rotulos: un solo atlas
  const textos = [...new Set(rots.map(q => q[3]))], KR = { FARMACIA: '#1f8a4c', BAR: '#a3231d', RESTAURANTE: '#7c2d1b', BANCO: '#1d3e73', HOTEL: '#2b2f38', 'ALIMENTACIÓN': '#c25a14' };
  const atlas = Z.lienzo(1024, c => { textos.forEach((t, i) => { c.fillStyle = KR[t] || ['#39434a', '#5a4632', '#2f5a63', '#6a2f4a'][i % 4]; c.fillRect(0, i * 64, 1024, 64); c.fillStyle = '#f4efe2'; c.font = '700 46px "Barlow Condensed",Arial Narrow,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 512, i * 64 + 34); c.fillStyle = 'rgba(30,20,10,.18)'; for (let q = 0; q < 40; q++) c.fillRect(r() * 1024, i * 64 + r() * 60, r() * 60, 3); }); });
  const gT = new Malla(); for (const [x, z, a, t] of rots) { const i = textos.indexOf(t), dx = Math.cos(a), dz = -Math.sin(a), nx = Math.sin(a), nz = Math.cos(a), h = 1.9, y = 2.75, v0 = 1 - (i + 1) / 16, v1 = 1 - i / 16, p = (s, yy, f) => [x + dx * s * h + nx * f, yy, z + dz * s * h + nz * f]; gT.cuad(p(-1, y, .1), p(1, y, .1), p(1, y + .62, .16), p(-1, y + .62, .16), [nx, 0, nz], [.2, v0], [.8, v0], [.8, v1], [.2, v1], [1, 1, 1]); }
  Z.rotulos = rots; escena.add(new THREE.Mesh(gT.geo(), new THREE.MeshLambertMaterial({ map: atlas, vertexColors: true, side: THREE.DoubleSide })));
  // balizas rojas en lo alto de las torres
  const bal = []; for (const e of D.edificios) if (e[0] > 1100 && !(e[1] > 2000 && e[0] < 2300)) { const a = e[5][0], k = e[7] === 'kio' ? e[6] : [0, 0]; bal.push((a[0] + k[0]) / 10, e[0] / 10 + 1.5, (a[1] + k[1]) / 10); }
  const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.Float32BufferAttribute(bal, 3)); Z.balizas = new THREE.Points(gb, new THREE.PointsMaterial({ color: '#ff3a24', size: 5, sizeAttenuation: false, transparent: true, fog: false })); escena.add(Z.balizas);

  // --- que zonas se alcanzan a pie desde las torres ---
  red.ok = new Uint8Array(red.b.length); const cola = new Int32Array(red.b.length); let ini = 0, fin = 0; const [sx, sz] = Z.ll(-3.68745, 40.47735); let c0 = Z.celda(sx, sz); for (let k = 0; red.b[c0] && k < 400; k++) c0++; cola[fin++] = c0; red.ok[c0] = 1;
  while (ini < fin) { const c = cola[ini++], i = c % red.w; for (const d of [i > 0 ? -1 : 0, i < red.w - 1 ? 1 : 0, -red.w, red.w]) { const n = c + d; if (d && n >= 0 && n < red.b.length && !red.b[n] && !red.ok[n]) { red.ok[n] = 1; cola[fin++] = n; } } }
  Z.alcanzable = fin / red.b.length; Z.cielo(escena, D.mundo.slice(1)); await pausa(1);
};
Z.recorta = (p, lejos) => { for (const [o, f] of Z.lotes) { const c = o.boundingSphere; o.visible = Math.hypot(c.center.x - p.x, c.center.z - p.z) - c.radius < lejos * f; } };
Z.calle = function (x, z) { let m = 1e9, n = ''; const i = Math.floor(x / 25) + 2048, j = Math.floor(z / 25) + 2048; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of Z.nombres.get(Z.clave(i + a, j + b)) || []) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < m) { m = d; n = p[2]; } } return n; };

// ---------- cielo, sol real de Madrid y silueta de la sierra ----------
Z.cielo = function (escena, cumbres) {
  const N = 2048, alt = new Uint16Array(N), r = Z.azar(77), H = cumbres.map(c => [c[2], c[3] * 3]); // altura exagerada x3 para que se lea en pantalla
  for (let i = 0; i < N; i++) { const a = (i / N - .5) * 6.2832; let h = 0; for (const [az, e] of H) { let d = Math.abs(a - az); d = Math.min(d, 6.2832 - d); h = Math.max(h, e * Math.exp(-((d / .13) ** 1.35))); } const f = a > -1.35 && a < .55 ? 1 : 0; h += f * .02 * Math.max(0, 1 - Math.abs(a + .4) / .95); h += h * (.13 * Math.sin(a * 61) + .09 * Math.sin(a * 143 + 1) + .06 * Math.sin(a * 311 + 2)); alt[i] = THREE.DataUtils.toHalfFloat(Math.max(.004 + .003 * Math.sin(a * 9), h)); }
  const t = new THREE.DataTexture(alt, N, 1, THREE.RedFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true;
  const U = Z.uCielo = { alto: { value: new THREE.Color() }, bajo: { value: new THREE.Color() }, solC: { value: new THREE.Color() }, sol: { value: new THREE.Vector3(0, 1, 0) }, noche: Z.U.noche, sierra: { value: t }, tiempo: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p;}',
    fragmentShader: `varying vec3 d;uniform vec3 alto,bajo,solC,sol;uniform float noche,tiempo;uniform sampler2D sierra;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float nubes(vec2 p){return n(p)*.5+n(p*2.1+3.)*.25+n(p*4.3+7.)*.13+n(p*8.7)*.07;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(bajo,alto,pow(min(1.,y*1.55),.55));
    float s=max(dot(v,sol),0.);c+=solC*(pow(s,9.)*.42+pow(s,900.)*3.);
    vec2 q=v.xz/(y+.16);float nb=smoothstep(.46,.78,nubes(q*1.3+tiempo*.006));vec3 cn=mix(bajo*.75+solC*.35*pow(s,3.),alto*.6,.35);c=mix(c,cn,nb*.7*smoothstep(.02,.16,v.y));
    vec2 g=v.xz/(1.+v.y)*150.,e=floor(g);float es=h(e+7.);c+=vec3(.8,.85,1.)*step(.985,es)*smoothstep(.32,.05,length(fract(g)-.5))*noche*noche*(1.-nb)*smoothstep(.08,.35,v.y)*(.35+.6*h(e));
    float a=atan(v.x,-v.z);float hs=texture2D(sierra,vec2(a/6.28318+.5,.5)).r;float el=v.y;
    if(el<hs){float nieve=smoothstep(.095,.15,el+n(vec2(a*90.,el*260.))*.03)*smoothstep(.02,.05,hs);vec3 mo=mix(bajo*.36+alto*.3,bajo*.8+vec3(.16)*(1.-noche*.85),nieve*.75);c=mix(mo,bajo,smoothstep(.045,-.005,el)*.6);}
    gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` }));
  m.renderOrder = -100; m.frustumCulled = false; escena.add(m); Z.domo = m;
  Z.sol = new THREE.DirectionalLight('#fff', 3); Z.sol.castShadow = true; const s = Z.sol.shadow; s.mapSize.set(2048, 2048); Object.assign(s.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 1, far: 900 }); s.bias = -.0006; s.normalBias = .12; escena.add(Z.sol, Z.sol.target);
  Z.ambiente = new THREE.HemisphereLight('#fff', '#665', 1); escena.add(Z.ambiente); escena.fog = new THREE.FogExp2('#ccc', .00085);
};
{ const K = h => new THREE.Color(h), E = [ // altura del sol, cenit, horizonte, color sol, fuerza sol, ambiente, noche
    [-13, K('#0b1322'), K('#1d2735'), K('#8fa9cf'), .55, .95, 1], [-6, K('#1c2947'), K('#6a4c55'), K('#a99ac0'), .45, 1.35, .8], [-1, K('#36476e'), K('#d8794f'), K('#ff8a4a'), 1, 2.1, .35], [4, K('#5b7a9e'), K('#ecb27c'), K('#ffb97c'), 3.2, 2.3, .05], [14, K('#5d8ab4'), K('#cfd3cd'), K('#fff0d8'), 3.8, 2.3, 0]], A = K('#000'), B = K('#000'), CL = K('#fff');
  Z.hora = function (h, foco) { // posicion del sol el 31 de diciembre en Madrid
    const f = 40.476 * Math.PI / 180, de = -23.1 * Math.PI / 180, H = (h - 13.29) * 15 * Math.PI / 180, sa = Math.sin(f) * Math.sin(de) + Math.cos(f) * Math.cos(de) * Math.cos(H), al = Math.asin(sa), az = Math.atan2(-Math.cos(de) * Math.sin(H), Math.sin(de) * Math.cos(f) - Math.cos(de) * Math.sin(f) * Math.cos(H)), g = al * 57.2958;
    let i = 0; while (i < E.length - 2 && g > E[i + 1][0]) i++; const a = E[i], b = E[i + 1], t = Z.lim((g - a[0]) / (b[0] - a[0]), 0, 1), U = Z.uCielo;
    U.alto.value.copy(A.copy(a[1]).lerp(b[1], t)); U.bajo.value.copy(B.copy(a[2]).lerp(b[2], t)); Z.sol.color.copy(a[3]).lerp(b[3], t); U.solC.value.copy(Z.sol.color).multiplyScalar(Z.lim((g + 7) / 8, 0, 1)); const no = Z.mez(a[6], b[6], t); Z.U.noche.value = no; U.sol.value.set(Math.sin(az) * Math.cos(al), sa, -Math.cos(az) * Math.cos(al));
    const luna = g < -4; Z.sol.intensity = Z.mez(a[4], b[4], t) * (luna ? 1 : Z.lim((g + 2) / 3, .25, 1)); const d = luna ? [.45, .8, .35] : [U.sol.value.x, Math.max(.13, U.sol.value.y), U.sol.value.z]; Z.sol.target.position.set(foco.x, 0, foco.z); Z.sol.position.set(foco.x + d[0] * 420, d[1] * 420, foco.z + d[2] * 420);
    Z.ambiente.intensity = Z.mez(a[5], b[5], t); Z.ambiente.color.copy(A).lerp(B, .5).lerp(CL, .62 * (1 - no) + .15); Z.ambiente.groundColor.copy(B).lerp(CL, .45).multiplyScalar(.6); Z.escena.fog.color.copy(B); Z.U.cielo.value.copy(B).lerp(A, .35); return no; }; }
