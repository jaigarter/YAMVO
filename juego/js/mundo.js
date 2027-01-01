// Ciudad: carga los datos reales, levanta edificios, suelo, mobiliario, cielo y colisiones.
const Z = {};
Z.azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
Z.ll = (lon, lat) => [(lon + 3.6875) * 111320 * Math.cos(40.476 * Math.PI / 180), -(lat - 40.476) * 111045];
Z.lim = (v, a, b) => v < a ? a : v > b ? b : v;
Z.mez = (a, b, t) => a + (b - a) * t;
Z.U = { noche: { value: 0 }, cielo: { value: new THREE.Color() } };

// ---------- texturas (ver texturas.js) ----------
Z.lienzo = function (n, f, rep) {
  const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};

// ---------- colisiones: rejilla espacial de 8 m y rejilla de paso de 2 m ----------
Z.col = { T: 8, seg: new Map(), cir: new Map() };
Z.clave = (i, j) => i * 4096 + j;
Z.mete = (m, k, v) => { const a = m.get(k); a ? a.push(v) : m.set(k, [v]); };
Z.muro = function (ax, az, bx, bz, y0, y1, vidrio) { // vidrio: frena el cuerpo pero no la bala
  const s = [ax, az, bx, bz, y0, y1, vidrio], T = Z.col.T, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)); let u = null;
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
        if (s[4] - Z.nivel > 1.9 || s[5] < Z.nivel + .25) continue;
        const dx = s[2] - s[0], dz = s[3] - s[1], t = Z.lim(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), px = x - s[0] - dx * t, pz = z - s[1] - dz * t, d = Math.hypot(px, pz);
        if (d < r && d > 1e-5) { x += px / d * (r - d); z += pz / d * (r - d); golpe = 1; }
      }
      if (P) for (const p of P) { const px = x - p[0], pz = z - p[1], d = Math.hypot(px, pz), R = r + p[2]; if (d < R && d > 1e-5) { x += px / d * (R - d); z += pz / d * (R - d); golpe = 1; } }
    }
  }
  if (Z.zona) return [x, z, golpe]; const L = Z.sitioDe(x); if (x < L[0] + 2 || x > L[2] - 2 || z < L[1] + 2 || z > L[3] - 2) { x = Z.lim(x, L[0] + 2, L[2] - 2); z = Z.lim(z, L[1] + 2, L[3] - 2); golpe = 1; }
  return [x, z, golpe];
};
Z.rayo = function (ox, oy, oz, dx, dy, dz, max, todo) { // distancia al primer muro, suelo o techo
  let mejor = max; if (dy < 0) mejor = Math.min(mejor, (Z.nivel - oy) / dy); else if (dy > 0 && Z.zona) mejor = Math.min(mejor, (Z.nivel + Z.zona.alto - oy) / dy); const T = 8, vistos = new Set();
  for (let d = 0; d < mejor + 4; d += 3) for (const [a, b] of [[0, 0], [1.5, 0], [0, 1.5]]) {
    const k = Z.clave(Math.floor((ox + dx * d + a) / T) + 2048, Math.floor((oz + dz * d + b) / T) + 2048); if (vistos.has(k)) continue; vistos.add(k);
    const S = Z.col.seg.get(k); if (S) for (const s of S) { if (s[6] && !todo) continue;
      const ex = s[2] - s[0], ez = s[3] - s[1], q = dx * ez - dz * ex; if (Math.abs(q) < 1e-9) continue;
      const t = ((s[0] - ox) * ez - (s[1] - oz) * ex) / q, u = ((s[0] - ox) * dz - (s[1] - oz) * dx) / q;
      const m = todo ? .04 / Math.hypot(ex, ez) : 0; if (t > 0 && t < mejor && u >= -m && u <= 1 + m) { const y = oy + dy * t; if (y < s[5] && y >= s[4]) mejor = t; }
    }
  }
  return mejor;
};
// movimiento seguro: empuja fuera de los obstaculos y nunca deja atravesar un muro
Z.mueve = function (x, z, nx, nz, r) { const c = Z.choca(nx, nz, r), dx = c[0] - x, dz = c[1] - z, d = Math.hypot(dx, dz); if (d > 1e-4 && Z.rayo(x, Z.nivel + 1, z, dx / d, 0, dz / d, d + .05, 1) < d + .05) return [x, z, 1]; return c; };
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
  geo() { const g = new THREE.BufferGeometry(), F = (n, v, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); F('position', this.p, 3); F('normal', this.n, 3); F('uv', this.u, 2); F('color', this.c, 3); g.computeBoundingSphere(); this.p = []; this.n = []; this.u = []; this.c = []; return g; } }
Z.Malla = Malla;
Z.colorea = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
Z.une = function (gs) { const m = new Malla(), o = {}; for (let g of gs) { if (g.index) g = g.toNonIndexed(); for (const [k, a] of [['p', 'position'], ['n', 'normal'], ['u', 'uv'], ['c', 'color']]) { const v = g.attributes[a].array; for (let i = 0; i < v.length; i++) m[k].push(v[i]); } } return m.geo(); };
Z.caja = (w, h, d, x, y, z, col, rx = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); return Z.colorea(g.translate(x, y, z), col); };
Z.cil = (a, b, h, x, y, z, col, eje, n = 10) => { const g = new THREE.CylinderGeometry(a, b, h, n); if (eje === 'x') g.rotateZ(Math.PI / 2); if (eje === 'z') g.rotateX(Math.PI / 2); return Z.colorea(g.translate(x, y, z), col); };

// ---------- mobiliario urbano sencillo (el resto, en modelos.js) ----------
Z.geoFuente = () => Z.une([Z.cil(.14, .18, 1, 0, .5, 0, '#4c5a52', 0, 8), Z.cil(.3, .3, .1, 0, .9, .15, '#4c5a52', 0, 8)]);
Z.geoBarrera = () => Z.une([Z.caja(6, .5, 1.3, 0, .25, 0, '#9b9890'), Z.caja(5.94, 3.4, .32, 0, 2.1, 0, '#aeaba2'), Z.cil(.05, .05, 6, 0, 4, 0, '#6c6f70', 'x', 4), Z.cil(.05, .05, 6, 0, 4.25, .1, '#6c6f70', 'x', 4)]);

// ---------- construccion ----------
Z.cargar = async function (avance) {
  const D = {}, nombres = ['mundo', 'edificios', 'vias', 'suelos', 'cosas', 'torres']; let n = 0;
  await Promise.all(nombres.map(async k => { const r = await fetch('datos/' + k + '.json'); if (!r.ok) throw Error('No se pudo leer datos/' + k + '.json'); D[k] = await r.json(); avance(++n / nombres.length * .5); }).concat(fetch('datos/barrio.json').then(r => r.ok ? r.json() : null).then(b => D.barrio = b).catch(() => {})));
  return D;
};
Z.construir = async function (escena, D, avance) {
  const pausa = f => { avance(f); return new Promise(r => setTimeout(r, 0)); };
  Z.lotes = []; const L = Z.limites = D.mundo[0].slice(1), LB = D.barrio?.limites, sitios = Z.sitios = LB ? [L, LB] : [L], r = Z.azar(28046), col = new THREE.Color();
  const red = Z.red = { x0: L[0], z0: L[1], w: Math.ceil((Math.max(...sitios.map(s => s[2])) - L[0]) / 2), h: Math.ceil((L[3] - L[1]) / 2) }; red.b = new Uint8Array(red.w * red.h); // otra zona jugable, lejos de la primera: comparte la rejilla y lo de en medio no se pisa
  if (LB) { for (const k of ['edificios', 'vias', 'suelos', 'cosas']) D[k] = D[k].concat(D.barrio[k]); { const c = D.barrio.casa; if (c) Z.solarCasa = [c.x - .3, c.z - 9.2, c.x + 15, c.z + .5]; } red.b.fill(1); for (const q of sitios) for (let j = Math.max(0, Math.floor((q[1] - red.z0) / 2)); j < Math.min(red.h, (q[3] - red.z0) / 2); j++) { const a = j * red.w; red.b.fill(0, a + Math.floor((q[0] - red.x0) / 2), a + Math.min(red.w, Math.ceil((q[2] - red.x0) / 2))); } }
  Z.vias = D.vias; Z.suelos = D.suelos; Z.edificios = D.edificios;

  // --- edificios ---
  const PAL = { 0: ['#a5715c', '#9a6350', '#b58a72', '#8f6350', '#c0a288', '#a98570', '#b39a80'], 1: ['#d9cdb4', '#cfc6b8', '#dcd3c6', '#c9b999', '#d5c4b0'], 2: ['#c4c8c8', '#b3b9bb', '#d0ccc2'], 3: ['#dedbd0', '#cfcfc8', '#d9d2c2'], 4: ['#b7bcbd', '#a9b0b4', '#c2bba9'], 5: ['#aabbc4'], 6: ['#59646c'], 7: ['#bdb5a3', '#a9a497'], 8: ['#d6a53a'] };
  const mats = []; for (let t = 0; t < 17; t++) { mats.push(Z.fachada(t, 100 + t)); if (t % 3 === 2) await pausa(.5 + t * .008); }
  const TX = Z.TS(), matTecho = Z.viste(new THREE.MeshStandardMaterial({ map: TX.asf[0], normalMap: TX.asf[1], vertexColors: true, roughness: .95, shadowSide: THREE.DoubleSide }), { k: 'techo', uniforms: Z.orto.un, pars: Z.orto.pars, foto: Z.conFoto('gravilla', 'vPM.xz+vPM.y*.7', { dos: 1, f: .8 }), color: Z.orto.techo(.57) + 'diffuseColor.rgb*=.7+.6*rz(vPM.xz*.13)*.6+.36*rz(vPM.xz*.6)*.6;{float tj=smoothstep(.07,.16,vColor.r-vColor.b)*(1.-smoothstep(40.,140.,distance(vPM,cameraPosition)));diffuseColor.rgb*=1.-tj*(.42*pow(abs(cos(vPM.x*13.)),3.)+.2*step(.86,fract(vPM.z*2.6)));}' }), matBorde = Z.viste(new THREE.MeshStandardMaterial({ map: Z.liso()[0], normalMap: Z.liso()[1], vertexColors: true, roughness: .9, side: THREE.DoubleSide }), { k: 'borde', foto: Z.conFoto('hormigon', 'vMapUv', { m: 1.6 }) }), alturas = new Malla();
  const TR = 330, trozos = new Map();
  const malla = (x, z, m) => { const k = Math.floor(x / TR) + ',' + Math.floor(z / TR) + ',' + m; let g = trozos.get(k); if (!g) trozos.set(k, g = new Malla()); return g; };
  const cristalT = new Malla(), alt = Z.altura = { x0: L[0], z0: L[1], w: red.w, h: red.h, a: new Float32Array(red.w * red.h) };
  const levanta = (e, solido, ie) => {
    const tor = ie == null ? null : Z.deTorre(ie); if (tor?.fuera) return; const [H, Mi, est0, colr, , anillos, techo, esp] = e, est = esp === 'kio' ? 16 : tor ? tor.est : est0 === 7 && H > 60 && !colr && !techo ? (ie % 3 ? 0 : 1) : est0, h = H / 10, y0 = Mi / 10, A = anillos.map(a => { const q = []; for (let i = 0; i < a.length; i += 2) q.push([a[i] / 10, a[i + 1] / 10]); return q; });
    if (solido && est < 5 && !techo && y0 < 1 && h > 7 && h < 62 && A.length === 1 && !esp) { Z.apuntaTejado(A[0], h + .02, est); }
    const [cx, cz] = A[0][0], gama = PAL[est]; col.set(est > 9 ? '#fff' : colr || gama[Math.floor(r() * gama.length)]); if (est < 5 || est === 7) col.multiplyScalar(.86 + r() * .22); const k = [col.r, col.g, col.b], du = Math.floor(r() * 4);
    const kio = esp === 'kio', sx = kio ? techo[0] / 10 : 0, sz = kio ? techo[1] / 10 : 0, tz = !kio && techo ? techo.map(v => v / 10) : null;
    const fila = Math.floor(r() * 4) / 4, M = malla(cx, cz, est), bajo = est < 3 && y0 < 1 && h > 6 && !tz && !(cx > 2800 && est < 2), B = bajo ? malla(cx, cz, 9) : null, plantas = Math.max(1, Math.round((h - y0) / 3.2)), alto = (h - y0) / plantas, tono = [.8 + r() * .2, .8 + r() * .2, .8 + r() * .2], pret = solido && est < 5 && !tz && !kio && !tor && h > 7 && y0 < 1 ? malla(cx, cz, 'p') : null, kp = k.map(v => Math.min(1, v * .9 + .1)), alP = .55 + r() * .5;
    A.forEach((q, ia) => { let area = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; area += a[0] * b[1] - b[0] * a[1]; } const s = (area > 0 ? 1 : -1) * (ia ? -1 : 1);
      for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .05) continue;
        const n = [(b[1] - a[1]) / l * s, 0, -(b[0] - a[0]) / l * s], vanos = l < 1.6 ? l / 3.2 : Math.max(1, Math.round(l / 3.2)), u0 = du / 4, u1 = u0 + vanos / 4, ha = tz ? tz[i] : h, hb = tz ? tz[(i + 1) % q.length] : h, v = y => (y - y0) / alto / 4;
        const yb = bajo ? y0 + alto : y0; if (pret && l > .4) { const e = .22, p = (q, o, y) => [q[0] - n[0] * o, y, q[1] - n[2] * o], H2 = h + alP; pret.cuad(p(a, -.03, h - .12), p(b, -.03, h - .12), p(b, -.03, H2), p(a, -.03, H2), n, [0, 0], [l, 0], [l, alP], [0, alP], kp); pret.cuad(p(a, -.03, H2), p(b, -.03, H2), p(b, e, H2), p(a, e, H2), [0, 1, 0], [0, 0], [l, 0], [l, e], [0, e], kp); pret.cuad(p(a, e, h), p(b, e, h), p(b, e, H2), p(a, e, H2), [-n[0], 0, -n[2]], [0, 0], [l, 0], [l, alP], [0, alP], kp); }
        if (solido && est < 2 && y0 < 1 && !tz && !tor && plantas > 2 && l > 4.4 && h < 70) Z.apuntaPared(a[0], a[1], b[0], b[1], n, l, vanos, du, plantas, alto, y0, est, k);
        if (bajo) B.cuad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yb, b[1]], [a[0], yb, a[1]], n, [u0, fila], [u1, fila], [u1, fila + .25], [u0, fila + .25], tono);
        if (tor?.bandas.length) for (const [lo, hi] of Z.libres(tor.bandas, y0, Math.max(ha, hb))) { const q5 = Z.recortaY([[a[0], yb, a[1], u0, v(yb)], [b[0], yb, b[1], u1, v(yb)], [b[0], hb, b[1], u1, v(hb)], [a[0], ha, a[1], u0, v(ha)]], lo, hi); for (let q = 1; q + 1 < q5.length; q++) { const [A5, B5, C5] = [q5[0], q5[q], q5[q + 1]]; M.tri(A5.slice(0, 3), B5.slice(0, 3), C5.slice(0, 3), n, A5.slice(3), B5.slice(3), C5.slice(3), k); } if (q5.length && lo < 60) Z.muro(a[0], a[1], b[0], b[1], lo, Math.min(hi, Math.max(ha, hb))); }
        else { M.cuad([a[0], yb, a[1]], [b[0], yb, b[1]], [b[0] + sx, hb, b[1] + sz], [a[0] + sx, ha, a[1] + sz], n, [u0, v(yb)], [u1, v(yb)], [u1, v(hb)], [u0, v(ha)], k); if (solido) Z.muro(a[0], a[1], b[0], b[1], y0, Math.max(ha, hb)); } } });
    const v2 = A.map(q => q.map(p => new THREE.Vector2(p[0], p[1]))), todos = A.flat(); let T = malla(cx, cz, 't'); let ktR = null; if (est < 5 || est === 7) { let sx = 0, sz = 0; for (const p of A[0]) { sx += p[0] / A[0].length; sz += p[1] / A[0].length; } ktR = Z.colorReal(sx, sz, 1.15); } const kt = ktR || est === 0 ? [.42, .27, .2] : est === 8 ? k : est === 10 ? [.58, .62, .7] : est > 4 && est < 7 || est > 9 ? [.4, .42, .43] : [.36, .35, .33]; if (tor?.faldon) T = cristalT; const kf = col.set(Z.COLF[est]).toArray().map((v, i) => v * k[i] * (est > 9 || est === 5 || est === 6 ? .38 : .62));
    for (const t of THREE.ShapeUtils.triangulateShape(v2[0], v2.slice(1))) { const p = t.map(i => [todos[i][0] + sx, tz ? tz[i] : h, todos[i][1] + sz]), u = p.map(q => [q[0] / 9, q[2] / 9]); { let nt = [0, 1, 0]; if (tz) { const a = p[0], b = p[1], c = p[2]; const X = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), Y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), Q = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), l = Math.hypot(X, Y, Q) * Math.sign(Y || 1) || 1; nt = [X / l, Y / l, Q / l]; } if (tor && est === 10 && tz && !tor.faldon) { const U5 = p.map(q => { const lh = Math.hypot(nt[0], nt[2]) || 1; return [(q[0] * -nt[2] + q[2] * nt[0]) / lh / 12.8, q[1] / 12.8]; }); for (const [lo, hi] of Z.libres(tor.bandas, y0, 260)) { const q5 = Z.recortaY(p.map((q, i) => [...q, ...U5[i]]), lo, hi); for (let q = 1; q + 1 < q5.length; q++) M.tri(q5[0].slice(0, 3), q5[q].slice(0, 3), q5[q + 1].slice(0, 3), nt, q5[0].slice(3), q5[q].slice(3), q5[q + 1].slice(3), k); } } else T.tri(p[0], p[1], p[2], nt, u[0], u[1], u[2], kt); alturas.tri(p[0], p[1], p[2], [0, 1, 0], [0, 0], [0, 0], [0, 0], kf); }
      if (y0 > 2 && !tor?.v) { const p2 = t.map(i => [todos[i][0], y0, todos[i][1]]); T.tri(p2[0], p2[1], p2[2], [0, -1, 0], u[0], u[1], u[2], kt); } }
    let ax = 0, az = 0; for (const p of A[0]) { ax += p[0] / A[0].length; az += p[1] / A[0].length; }
    if (h > 9 && !tz && !kio && est < 4 && A.length === 1 && dentro(A[0], ax, az)) for (let q = 0; q < 1 + r() * 3; q++) { const w = 1.5 + r() * 2.5, d = 1.5 + r() * 2, hh = 1 + r() * 2.2, x = ax + (r() - .5) * 7, z = az + (r() - .5) * 7; if (!dentro(A[0], x, z)) continue; const g = new THREE.BoxGeometry(w, hh, d).toNonIndexed().translate(x, h + hh / 2, z); for (let i = 0; i < g.attributes.position.array.length; i++) { T.p.push(g.attributes.position.array[i]); T.n.push(g.attributes.normal.array[i]); T.c.push(.62); } for (const u of g.attributes.uv.array) T.u.push(u); }
    if (solido) rellena(A, y0 < 2.5 && !tor?.v, h);
  };
  const dentro = Z.dentroDe;
  const rellena = (A, pisa, H) => { let a = 1e9, b = -1e9; for (const p of A[0]) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
    for (let j = Math.max(0, Math.floor((a - red.z0) / 2)); j <= Math.min(red.h - 1, Math.floor((b - red.z0) / 2)); j++) { const z = red.z0 + j * 2 + 1, xs = []; for (const q of A) for (let i = 0, k = q.length - 1; i < q.length; k = i++) if (q[i][1] > z !== q[k][1] > z) xs.push((q[k][0] - q[i][0]) * (z - q[i][1]) / (q[k][1] - q[i][1]) + q[i][0]); xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let c = Math.max(0, Math.floor((xs[i] - red.x0 - .6) / 2)); c <= Math.min(red.w - 1, Math.floor((xs[i + 1] - red.x0 + .6) / 2)); c++) { const q = j * red.w + c; if (pisa) red.b[q] = 1; if (H > alt.a[q]) alt.a[q] = H; } } };
  Z.preparaTorres(D.torres, D.edificios); let cuenta = 0; for (const e of D.edificios) { levanta(e, true, cuenta); if (++cuenta % 700 === 0) await pausa(.58 + cuenta / D.edificios.length * .17); }
  for (const [k, m] of trozos) { const t = k.split(',')[2], o = new THREE.Mesh(m.geo(), t === 't' ? matTecho : t === 'p' ? matBorde : mats[+t]); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; escena.add(o); }
  trozos.clear(); Z.materialesTorre(); await Z.cargaMuebles(); { const m = new THREE.Mesh(cristalT.geo(), Z.matCristal); m.renderOrder = 4; escena.add(m); } Z.interiores(escena, D.edificios); await Z.hazCasa(escena, D); Z.horneaAlturas(Z.R, alturas.geo()); await pausa(.8);

  // --- suelo: se pinta por capas de arriba abajo, todas a la misma altura ---
  // cada pixel lo pinta solo la capa mas alta: el estarcido evita repetir calculo
  let orden = 1; const capa = (g, mat) => { const m = new THREE.Mesh(g, mat); m.renderOrder = orden++; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; escena.add(m); return m; };
  const arriba = [0, 1, 0], P = (x, z) => [x, 0, z], W = (x, z, e) => [x / e, z / e];
  const plano = new Malla(); for (const q of sitios) { const [x0, z0, x1, z1] = [q[0] - 25, q[1] - 25, q[2] + 25, q[3] + 25]; const n = 16; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = Z.mez(x0, x1, i / n), b = Z.mez(x0, x1, (i + 1) / n), c = Z.mez(z0, z1, j / n), d = Z.mez(z0, z1, (j + 1) / n); plano.cuad(P(a, c), P(b, c), P(b, d), P(a, d), arriba, W(a, c, 6), W(b, c, 6), W(b, d, 6), W(a, d, 6), [.42, .4, .37]); } }
  const llena = (A, v) => { let a = 1e9, b = -1e9; for (const p of A[0]) { a = Math.min(a, p.y); b = Math.max(b, p.y); } for (let j = Math.max(0, Math.floor((a - red.z0) / 2)); j <= Math.min(red.h - 1, Math.floor((b - red.z0) / 2)); j++) { const z = red.z0 + j * 2 + 1, xs = []; for (const q of A) for (let i = 0, k = q.length - 1; i < q.length; k = i++) if (q[i].y > z !== q[k].y > z) xs.push((q[k].x - q[i].x) * (z - q[i].y) / (q[k].y - q[i].y) + q[i].x); xs.sort((p, q) => p - q); for (let i = 0; i + 1 < xs.length; i += 2) for (let c = Math.max(0, Math.ceil((xs[i] - red.x0 - 1) / 2)); c <= Math.min(red.w - 1, Math.floor((xs[i + 1] - red.x0 - 1) / 2)); c++) verde[j * red.w + c] = v; } };
  const KS = ['#6f7a3f', '#77793f', '#4d7a5a', '#c2a878', '#3f6472', '#5d8d96', '#8f7c5f', '#a39b8e', '#7d766c'].map(h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }), gS = new Malla(), gD = new Malla(), gT = new Malla(), gW = new Malla(), verde = new Uint8Array(red.b.length), tapados = [];
  for (const [k, an] of D.suelos) { const A = an.map(a => { const q = []; for (let i = 0; i < a.length; i += 2) q.push(new THREE.Vector2(a[i] / 10, a[i + 1] / 10)); return q; }), t = A.flat(), g = k === 7 ? gD : k === 4 || k === 5 ? gW : k === 3 || k === 6 || k === 8 ? gT : gS; if (g === gS) llena(A, 1); else tapados.push(A); for (const f of THREE.ShapeUtils.triangulateShape(A[0], A.slice(1))) { const q = f.map(i => t[i]); g.tri(...q.map(p => P(p.x, p.y)), arriba, ...q.map(p => W(p.x, p.y, 5)), KS[k]); } }
  
  const cinta = (g, pts, w, k, e, largo) => { const n = pts.length; let ant = null, s = 0; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; let f = 1; if (i && i < n - 1) { const c = pts[i], l2 = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, co = ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / l2; f = Math.min(1.6, 1 / Math.max(.4, co)); } if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const x = pts[i][0], z = pts[i][1], p = P(x - dz * w * f, z + dx * w * f), q = P(x + dz * w * f, z - dx * w * f), up = largo ? [0, s / largo] : W(p[0], p[2], e), uq = largo ? [1, s / largo] : W(q[0], q[2], e); if (ant) g.cuad(ant[0], ant[1], q, p, arriba, ant[2], ant[3], uq, up, k); ant = [p, q, up, uq]; } };
  const disco = (g, x, z, w, k, e) => { for (let i = 0; i < 10; i++) { const a = i * .6283, b = a + .6283, p = P(x, z), q = P(x + Math.cos(a) * w, z + Math.sin(a) * w), s = P(x + Math.cos(b) * w, z + Math.sin(b) * w); g.tri(p, q, s, arriba, W(x, z, e), W(q[0], q[2], e), W(s[0], s[2], e), k); } };
  const gA = new Malla(), gF = new Malla(), gC = new Malla(), gM = new Malla(), gR = new Malla(), gB = new Malla(), kB = [.4, .385, .36], kA = [.46, .445, .415], kF = [.45, .425, .385], blanco = [.78, .78, .74];
  const V = D.vias.map(v => { const q = []; for (let i = 0; i < v[3].length; i += 2) q.push([v[3][i] / 10, v[3][i + 1] / 10]); return [v[0], v[1] / 10, v[2], q]; }); Z.ejes = V;
  Z.nombres = new Map();
  for (const [t, w, n, q] of V) { const h = w / 2;
    if (t === 7) { cinta(gR, q, 1.7, [1, 1, 1], 1, 2.4); continue; }
    if (t >= 5) { cinta(gF, q, h, t === 6 ? [.5, .3, .26] : kF, 4); continue; }
    if (t > 0 && t < 4) { cinta(gA, q, h + 3, kA, 4); disco(gA, ...q[0], h + 3, kA, 4); disco(gA, ...q[q.length - 1], h + 3, kA, 4); cinta(gB, q, h + .2, kB, 1.2); disco(gB, ...q[0], h + .2, kB, 1.2); disco(gB, ...q[q.length - 1], h + .2, kB, 1.2); }
    const kc = t === 4 ? [.36, .35, .34] : [.25, .25, .26]; cinta(gC, q, h, kc, 7); disco(gC, ...q[0], h, kc, 7); disco(gC, ...q[q.length - 1], h, kc, 7);
    let s = 0; const total = q.reduce((a, p, i) => i ? a + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0, 0);
    for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
      if (n) for (let k = 0; k <= l; k += 12) Z.mete(Z.nombres, Z.clave(Math.floor((a[0] + dx * k) / 25) + 2048, Math.floor((a[1] + dz * k) / 25) + 2048), [a[0] + dx * k, a[1] + dz * k, n]);
      if (!Z.orto && t < 3) for (let k = (8 - s % 8) % 8; k < l; k += 8) if (s + k > 7 && s + k < total - 9) for (const o of w > 11.9 ? [-w / 4, 0, w / 4] : w > 9 ? [-w / 6, w / 6] : [0]) { const x = a[0] + dx * k - dz * o, z = a[1] + dz * k + dx * o, e = Math.min(3, l - k), y = .07; gM.cuad(P(x - dz * y, z + dx * y), P(x + dz * y, z - dx * y), P(x + dx * e + dz * y, z + dz * e - dx * y), P(x + dx * e - dz * y, z + dz * e + dx * y), arriba, [0, 0], [0, 0], [0, 0], [0, 0], blanco); }
      s += l; } }
  const C = D.cosas.map(c => [c[0], c[1] / 10, c[2] / 10, c[3] / 100, c[4], c[5]]); Z.aparcaMas(V, C);
  for (const [t, x, z, a, e] of C) if (t === 7) { const w = e / 10, dx = Math.sin(a), dz = Math.cos(a); for (let o = -w / 2 + .4; o < w / 2 - .3; o += 1) { const px = x - dz * o, pz = z + dx * o, y = .26, l = 1.9; gM.cuad(P(px - dx * l - dz * y, pz - dz * l + dx * y), P(px - dx * l + dz * y, pz - dz * l - dx * y), P(px + dx * l + dz * y, pz + dz * l - dx * y), P(px + dx * l - dz * y, pz + dz * l + dx * y), arriba, [0, 0], [0, 0], [0, 0], [0, 0], blanco); } }
  for (const A of tapados) llena(A, 0);
  const { HOJAS, TAPAS } = Z.extraSuelo, li = Z.liso(), F = (n, o) => Z.conFoto(n, 'vPM.xz', { dos: 1, ...o }), RA = [.57], RL = [.78], mB = Z.matSuelo(li, .75, {}, Z.conFoto('losa', 'vPM.xz'), HOJAS, '', RL), mL = Z.matSuelo(li, .75, {}, F('hormigon', { f: .55 }), Z.LOSETA + HOJAS, Z.LOSETAN, RL), mA = Z.matSuelo(TX.asf, 1, {}, F('asfalto'), Z.ASFALTO + HOJAS + TAPAS, '', RA), mH = Z.matSuelo(li, 0, {}, F('cesped'), HOJAS, '', [.78, .85]), mT = Z.matSuelo(li, .3, {}, F('tierra'), HOJAS, '', [.78, .9]);
  Z.pintaVia(V, C, capa, (x, z, m) => Z.enCalzada(V, x, z, m), li);
  capa(gM.geo(), Z.matSuelo(TX.asf, 1, {}, F('asfalto', { f: .5 }), 'diffuseColor.rgb*=.55+.6*smoothstep(.25,.6,rz(vPM.xz*2.3)*.6+rz(vPM.xz*9.)*.4);')); capa(gC.geo(), mA); capa(gB.geo(), mB); capa(gR.geo(), Z.matSuelo(TX.via, 0, {}, null, '', '', [.3, .6, 0])); capa(gF.geo(), mB); capa(gA.geo(), mL); if (gD.p.length) capa(gD.geo(), mB); if (gW.p.length) capa(gW.geo(), Z.matSuelo(li, 1, {}, null, 'chG=1.;huG=1.;diffuseColor.rgb*=.35;')); if (gT.p.length) capa(gT.geo(), mT); capa(gS.geo(), mH); capa(plano.geo(), mB); for (const q of Z.sueloLejos()) capa(...q).receiveShadow = false;
  Z.matV = Z.viste(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), { k: 'mob' });
  const enVia = Z.enVia = Z.hazBordillos(escena, V, C, matBorde); Z.hazBalcones(escena); Z.hazAzoteas(escena); await pausa(.85); await Z.hazLejos(escena, mats, pausa); Z.hazHierba(escena, enVia, verde);
  Z.capaManchas = 12; await pausa(.94);

  // --- mobiliario repetido, por zonas ---
  const matV = Z.matV, mc = Z.mCoche = Z.matCoche(), geos = {}, arboles = []; for (const [k, f] of [['farola', Z.geoFarola], ['marq', Z.geoMarquesina], ['sema', Z.geoSemaforo], ['banco', Z.geoBanco], ['fuente', Z.geoFuente], ['cont', Z.geoContenedor], ['barrera', Z.geoBarrera], ['paso', Z.geoPaso], ['bolardo', Z.geoBolardo], ['papel', Z.geoPapelera]]) geos[k] = [[f(), matV]]; { const ms = Z.matSema(); geos.sema = [[Z.geoSemaforo(), ms]]; geos.semaI = [[Z.geoSemaforo(1), ms]]; geos.semaD = [[Z.geoSemaforo(-1), ms]]; } for (const [k, f, l] of [['berlina', 'berlina'], ['compacto', 'compacto'], ['todo', 'todo'], ['furgon', 'furgon'], ['taxi', 'berlina', 'taxi'], ['poli', 'berlina', 'poli'], ['mili', 'todo', 'mili']]) { geos[k] = [[Z.geoCoche(f, l), mc]]; geos[k].lejos = Z.geoCoche(f, l, true); }
  Z.geos = geos; const lotes = new Map(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), M4 = new THREE.Matrix4(), vp = new THREE.Vector3(), vs = new THREE.Vector3();
  const pon = (tipo, x, z, a, s = 1, c = 0, vuelco = 0) => { const g = geos[tipo].lejos ? 120 : 260, k = tipo + ',' + Math.floor(x / g) + ',' + Math.floor(z / g); Z.mete(lotes, k, ultP = [x, z, a, s, c, vuelco]); tipoP = tipo; }; let ultP, tipoP; Z.aparcados = []; Z.quitaAparcado = ap => { M4.makeScale(0, 0, 0).setPosition(ap.x, -50, ap.z); for (const o of ap.I) { o.setMatrixAt(ap.i, M4); o.instanceMatrix.needsUpdate = true; } ap.ob.forEach(Z.quitaPoste); ap.ido = true; }; Z.poneAparcado = ap => { q4.setFromEuler(e3.set(0, ap.a, 0)); M4.compose(vp.set(ap.x, 0, ap.z), q4, vs.setScalar(1)); for (const o of ap.I) { o.setMatrixAt(ap.i, M4); o.instanceMatrix.needsUpdate = true; } ap.ob = ap.ob.map(o => Z.poste(...o)); ap.ido = false; };
  const PC = ['#e8e8e6', '#c9ccd0', '#8a8f96', '#2c3036', '#3f4a5c', '#7c2822', '#e8e8e6', '#5b6069', '#a3a7ab', '#1f3a5f']; Z.farolas = []; const rots = [];
  for (const [t, x, z, a, e, nom] of C) {
    if (t === 0) { const tp = e < 38 ? 'pino' : e % 5 < 2 ? 'encina' : 'platano'; arboles.push([tp, x, z, a, nom ? Math.min(1.5, Math.max(tp === 'pino' ? .7 : .48, nom / 10 / (tp === 'pino' ? 2.3 : 3.5))) : (.8 + (e % 30) / 45) * (e < 38 ? 1.05 : e % 5 < 2 ? .72 : .95), e]); Z.poste(x, z, .28, 4); }
    else if (t === 1) { pon('farola', x, z, a); Z.poste(x, z, .12, 7); Z.farolas.push([x + Math.sin(a) * 1.4, z + Math.cos(a) * 1.4]); }
    else if (t === 2) { pon('marq', x, z, a + Math.PI); const c = Math.cos(a), s = Math.sin(a); for (const o of [-1.5, 0, 1.5]) Z.poste(x + c * o, z - s * o, .7, 2.5); }
    else if (t === 3) { const cx = Math.cos(a), sz = -Math.sin(a), lado = d => Z.enCalzada(V, x + cx * d * 4.8, z + sz * d * 4.8, -.5) > 0, ancha = C.some(q => q[0] === 7 && q[4] > 90 && Math.hypot(q[1] - x, q[2] - z) < 16); pon(ancha && lado(1) ? 'semaI' : ancha && lado(-1) ? 'semaD' : 'sema', x, z, a); Z.poste(x, z, .12, 3); }
    else if (t === 7) { const w = e / 10, dx = Math.sin(a), dz = Math.cos(a), sem = C.some(q => q[0] === 3 && Math.hypot(q[1] - x, q[2] - z) < 14); // orillas del paso: senal vertical, bolardos y papelera
      for (const s of [1, -1]) { const o = w / 2 + .75, P = (l, d) => [x - dz * s * (o + d) + dx * l, z + dx * s * (o + d) + dz * l]; if (Z.enCalzada(V, ...P(0, 0), -.2)) continue; if (!sem) { const p = P(s * 2.6, -.2), q = Math.atan2(dx * s, dz * s); pon('paso', ...p, q); Z.poste(...p, .06, 2.8); } for (const l of [-3.4, 3.4, -4.9, 4.9]) { const p = P(l, -.25); if (!Z.enCalzada(V, ...p, .05)) { pon('bolardo', ...p, 0); Z.poste(...p, .08, .85); } } if ((x * 3 + z | 0) % 3 === 0) { const p = P(-s * 4.2, 1.3); if (!Z.enCalzada(V, ...p, .1) && Z.celda(...p) >= 0 && !red.b[Z.celda(...p)]) { pon('papel', ...p, a + (s > 0 ? Math.PI / 2 : -Math.PI / 2)); Z.poste(...p, .24, 1.05); } } } }
    else if (t === 5) { const v = e % 97 === 5 ? 1 : 0; pon(e % 100 < 9 ? 'taxi' : e % 100 < 12 ? 'poli' : ['compacto', 'berlina', 'todo', 'compacto', 'furgon', 'berlina', 'todo'][e % 7], x, z, a + (e % 11 === 3 ? .12 : 0), 1, e % 100 < 12 ? '#fff' : PC[e % 10], v); { const p = ultP, ap = { tipo: tipoP, x, z, a: p[2], col: p[4], ob: [-1.35, 0, 1.35].map(o => Z.poste(x + Math.sin(a) * o, z + Math.cos(a) * o, .85, 1.4)) }; p.ap = ap; Z.aparcados.push(ap); } const c = Z.celda(x, z); for (const o of [-1.5, 0, 1.5]) { const k = Z.celda(x + Math.sin(a) * o, z + Math.cos(a) * o); if (k >= 0 && !red.b[k]) red.b[k] = 2; } }
    else if (t === 6) { pon('banco', x, z, a); Z.poste(x, z, .5, .6); } else if (t === 9) { pon('fuente', x, z, a); Z.poste(x, z, .2, 1); } else if (t === 10) { pon('cont', x, z, a); Z.poste(x, z, .8, 1.5); }
    else if (t === 8) rots.push([x, z, a, e, nom]);
  }
  for (const L of sitios) { for (let x = L[0] + 3; x < L[2]; x += 6) { pon('barrera', x, L[1], 0); pon('barrera', x, L[3], 0); } for (let z = L[1] + 3; z < L[3]; z += 6) { pon('barrera', L[0], z, Math.PI / 2); pon('barrera', L[2], z, Math.PI / 2); } }
  for (const [k, v] of lotes) { const id = k.split(',')[0], G = geos[id], L = []; for (const [geo, mat] of [...G, ...(G.lejos ? [[G.lejos, mc]] : [])]) { const o = new THREE.InstancedMesh(geo, mat, v.length); v.forEach((p, i) => { q4.setFromEuler(e3.set(0, p[2], p[5] ? Math.PI : 0)); M4.compose(vp.set(p[0], p[5] ? 1.45 : 0, p[1]), q4, vs.setScalar(p[3])); o.setMatrixAt(i, M4); if (p[4]) o.setColorAt(i, col.set(p[4])); }); o.castShadow = geo !== G.lejos; o.receiveShadow = true; o.computeBoundingSphere(); escena.add(o); L.push(o); } v.forEach((p, i) => { if (p.ap) { p.ap.I = L; p.ap.i = i; } }); Z.lotes.push([L, id === 'barrera' ? 2 : G.lejos ? 1.5 : 1, !!G.lejos]); }
  Z.siembra(escena, arboles);
  // rotulos: un solo atlas
  Z.rotulos = rots; Z.hazRotulos(escena, rots); Z.hazPlacas(escena, D.edificios); Z.hazKio(escena, D.edificios);
  // balizas rojas en lo alto de las torres
  const bal = [], cima = {}; for (const e of D.edificios) if (e[4]) cima[e[4]] = Math.max(cima[e[4]] || 0, e[0]); for (const e of D.edificios) if (e[0] > 1100 && e[0] > (cima[e[4]] || 0) - 60) { const a = e[5][0], k = e[7] === 'kio' ? e[6] : [0, 0]; bal.push((a[0] + k[0]) / 10, e[0] / 10 + 1.5, (a[1] + k[1]) / 10); }
  const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.Float32BufferAttribute(bal, 3)); Z.balizas = new THREE.Points(gb, new THREE.PointsMaterial({ color: '#ff3a24', size: 3, sizeAttenuation: false, transparent: true, fog: false })); escena.add(Z.balizas);

  // --- que zonas se alcanzan a pie desde las torres ---
  red.ok = new Uint8Array(red.b.length); const cola = new Int32Array(red.b.length); let ini = 0, fin = 0; const [sx, sz] = Z.ll(-3.68745, 40.47735); let c0 = Z.celda(sx, sz); for (let k = 0; red.b[c0] && k < 400; k++) c0++; cola[fin++] = c0; red.ok[c0] = 1; if (LB) { let c = Z.celda(D.barrio.casa.calleX, D.barrio.casa.z - 6); for (let k = 0; red.b[c] && k < 6; k++) c--; cola[fin++] = c; red.ok[c] = 1; }
  while (ini < fin) { const c = cola[ini++], i = c % red.w; for (const d of [i > 0 ? -1 : 0, i < red.w - 1 ? 1 : 0, -red.w, red.w]) { const n = c + d; if (d && n >= 0 && n < red.b.length && !red.b[n] && !red.ok[n]) { red.ok[n] = 1; cola[fin++] = n; } } }
  Z.alcanzable = fin / red.b.length; Z.cielo(escena); await pausa(1);
};
Z.recorta = (p, lejos) => { Z.sigueBosque(p, lejos); for (const [m, x, z, r] of Z.lejanos) m.visible = Math.hypot(x - p.x, z - p.z) - r < Z.verLejos;
  for (const [L, f, dos] of Z.lotes) {  const c = L[0].boundingSphere, d = Math.hypot(c.center.x - p.x, c.center.z - p.z, Math.max(0, p.y - c.center.y) * .7) - c.radius, v = d < lejos * f; if (dos) { const n = d < 24 && p.y < 90; L[0].visible = v && n; L[1].visible = v && !n; } else for (const o of L) o.visible = v; } };
Z.verLejos = 9000;
Z.sitioDe = x => Z.sitios[1] && x > 2800 ? Z.sitios[1] : Z.sitios[0];
Z.calle = function (x, z) { let m = 1e9, n = ''; const i = Math.floor(x / 25) + 2048, j = Math.floor(z / 25) + 2048; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of Z.nombres.get(Z.clave(i + a, j + b)) || []) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < m) { m = d; n = p[2]; } } return n; };

// ---------- cielo, sol real de Madrid y silueta de la sierra ----------
Z.cielo = function (escena) {
  const U = Z.uCielo = { ...Z.U, uDisco: { value: 1 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: true, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: 'varying vec3 d;uniform float uDisco;' + Z.GLSL + 'void main(){gl_FragColor=vec4(cielo(normalize(d),uDisco),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.renderOrder = 10; m.frustumCulled = false; escena.add(m); Z.domo = m;
  Z.sol = new THREE.DirectionalLight('#fff', 3); Z.sol.castShadow = true; const s = Z.sol.shadow; s.mapSize.set(Z.chico ? 1024 : 4096, Z.chico ? 1024 : 4096); Object.assign(s.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 1, far: 900 }); s.bias = -.0004; s.normalBias = .05; escena.add(Z.sol, Z.sol.target);
  Z.ambiente = new THREE.HemisphereLight('#fff', '#665', 1); escena.add(Z.ambiente); 
};
{ const K = h => new THREE.Color(h), E = [ // altura del sol, cenit, horizonte, color sol, fuerza sol, noche
    [-13, K('#0a1428'), K('#1a2436'), K('#8fa9cf'), .5, 1], [-6, K('#1b2b50'), K('#5a4a5c'), K('#a99ac0'), .4, .8], [-1, K('#31486f'), K('#d9835a'), K('#ff7a38'), 1.4, .3], [4, K('#3d6796'), K('#e0ab7c'), K('#ffa35c'), 6.5, .03], [14, K('#3f77b0'), K('#b9cad6'), K('#ffe2bd'), 9, 0], [27, K('#3a76b8'), K('#b4cbdc'), K('#fff1dc'), 10, 0]], A = K('#000'), B = K('#000'), CL = K('#fff'), CG = K('#000');
  Z.hora = function (h, foco, alto = 0) { // posicion del sol el 31 de diciembre en Madrid
    const f = 40.476 * Math.PI / 180, de = -23.1 * Math.PI / 180, H = (h - 13.29) * 15 * Math.PI / 180, sa = Math.sin(f) * Math.sin(de) + Math.cos(f) * Math.cos(de) * Math.cos(H), al = Math.asin(sa), az = Math.atan2(-Math.cos(de) * Math.sin(H), Math.sin(de) * Math.cos(f) - Math.cos(de) * Math.sin(f) * Math.cos(H)), g = al * 57.2958;
    let i = 0; while (i < E.length - 2 && g > E[i + 1][0]) i++; const a = E[i], b = E[i + 1], t = Z.lim((g - a[0]) / (b[0] - a[0]), 0, 1), U = Z.U;
    U.uCen.value.copy(A.copy(a[1]).lerp(b[1], t)); U.uHor.value.copy(B.copy(a[2]).lerp(b[2], t)); U.cielo.value.copy(B).lerp(A, .35); const no = Z.mez(a[5], b[5], t), luna = g < -4; let fz = Z.mez(a[4], b[4], t) * (luna ? .55 : Z.lim((g + 2) / 3, .06, 1)); U.noche.value = no; U.uSol.value.set(Math.sin(az) * Math.cos(al), sa, -Math.cos(az) * Math.cos(al)); Z.sol.color.copy(a[3]).lerp(b[3], t); U.uSolC.value.copy(Z.sol.color).multiplyScalar(luna ? .02 : fz * .36);
    Z.sol.intensity = fz; const d = luna ? [.45, .8, .35] : [U.uSol.value.x, Math.max(.05, U.uSol.value.y), U.uSol.value.z]; Z.dirSol ||= new THREE.Vector3(); Z.dirSol.set(...d).normalize(); Z.sol.target.position.set(foco.x, alto, foco.z); Z.sol.position.set(foco.x + Z.dirSol.x * 420, alto + Z.dirSol.y * 420, foco.z + Z.dirSol.z * 420);
    { const nu = U.uNube.value, g = Z.lim((nu - .35) / .65, 0, 1); fz *= 1 - .96 * g; U.uSolC.value.multiplyScalar(1 - .95 * g); CG.copy(U.uHor.value).lerp(U.uCen.value, .3); const l = CG.r * .3 + CG.g * .5 + CG.b * .2; CG.setRGB(l * .82, l * .86, l * .93); U.uHor.value.lerp(CG, g * .92); U.uCen.value.lerp(CG, g * .85); Z.sol.intensity = fz; } Z.ambiente.intensity = .25 + .3 * no; Z.ambiente.color.copy(A).lerp(B, .5).lerp(CL, .15); Z.ambiente.groundColor.copy(B).multiplyScalar(.45); return no; }; }
