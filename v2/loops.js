/* Los loops de la fábrica. Un loop no es un archivo: es una receta escrita en su nombre, y se fabrica en el momento a partir de la pista entera.
   lb.<canción>.<pista>.<compás>.<compases>.<orden>.<tono>.<velocidad con el tono>.<cinta>.<filtro>.<sala>
   orden: una letra por trozo (a = el primero); en mayúscula, al revés; _ = silencio. Vacío = como se tocó. */
window.Y = window.Y || {};
(() => {
'use strict';
const B = Y.banco, A = Y.audio, OB = Y.obra, N = Y.nucleo, SR = 44100, clamp = N.clamp, LB = (Y.lab = {}), AB = 'abcdefghijklmnopqrstuvwxyz', LETRA = 'cdefghijklmnopq';
const deC = (s) => { const o = {}; [...s].forEach((c, i) => { o[i] = c; }); return o; }; void deC;
LB.nuevo = (o, p, c, l, x) => Object.assign({ o, p, c, l, t: '', s: 0, v: 0, ci: 0, fi: 0, sa: 0 }, x);
LB.id = (r) => `lb.${r.o}.${r.p}.${r.c}.${r.l}.${r.t}.${r.s}.${r.v}.${r.ci}.${r.fi}.${r.sa}`;
LB.lee = (id) => { const q = id.split('.'); if (q.length !== 11 || !OB.es(q[1])) return null; const [, o, p, c, l, t, s, v, ci, fi, sa] = q; return { o, p, c: +c, l: +l, t, s: +s, v: +v, ci: +ci, fi: +fi, sa: +sa }; };
const crud = (r) => LB.id(LB.nuevo(r.o, r.p, r.c, r.l)); LB.igual = (r) => LB.id(r) === crud(r);
const parte = (o, c) => { let n = ''; for (const [a, m] of o.par) if (c >= a) n = m; return n; };
const CORTO = { d: 'batería', b: 'bajo', p: 'teclas', g: 'guitarra', o: 'melodía', v: 'voces', k: 'bombo', s: 'segunda voz', r: 'sala' }; LB.corto = (o, k) => (o.nc && o.nc[k]) || CORTO[k];
const es = new Map();
LB.es = (id) => { let x = es.get(id); if (x) return x; const r = LB.lee(id); if (!r) return null; const o = OB.es(r.o), f = B.es(`o.${r.o}.${r.p}`); if (!f) return null; const k = r.v ? Math.pow(2, r.s / 12) : 1, bpm = o.bpm * k, sm = ((r.s % 12) + 12) % 12, cr = o.cr[r.p], M = Y.montador.est(o.est); x = { id, n: `${o.n}: ${LB.corto(o, r.p)}${r.c ? ', compás ' + (r.c + 1) : ''}${LB.igual(r) ? '' : ' (tocado)'}`, r: OB.PISTA[r.p][1], bpm, b: r.l * 4, root: r.p === 'd' ? -1 : (o.key + sm) % 12, cr: cr && r.p !== 'd' ? cr.map((_, i) => cr[(i - sm + 12) % 12]).join('') : '', lu: f.lu, d: r.l * 240 / bpm, k: '', w: '', h: '', f: '', p: { id: 'lb', n: 'La Fábrica', g: M.n }, o: r.o }; es.set(id, x); return x; };
let todos = null; LB.lista = () => todos || (todos = OB.lista.flatMap((o) => o.loops.map((q) => LB.es(LB.id(LB.nuevo(o.id, q.p, q.c, q.l)))).filter(Boolean)));
LB.deCancion = (id) => LB.lista().filter((x) => x.o === id);

const nuevoBuf = (C, n) => Array.from({ length: C }, () => new Float32Array(n));
/** 1. El corte: los compases justos, y el final cosido con lo que sonaba antes del principio, para que al dar la vuelta no haga clic. */
LB.corte = async (r) => { const k = `l1:${r.o}.${r.p}.${r.c}.${r.l}`, h = B.mem.get(k); if (h) return h; const o = OB.es(r.o), b = await B.audio(`o.${r.o}.${r.p}`), ba = 240 / o.bpm * SR, a = Math.round(r.c * ba), n = Math.round(r.l * ba), X = Math.min(a, 660), F = 900, C = [...A.canales(b)], y = nuevoBuf(C.length, n); if (r.p === 'd' && o.en.k) { const g = Math.pow(10, ((o.mx.k || 0) - (o.mx.d || 0)) / 20), K = A.canales(await B.audio(`o.${r.o}.k`)); C.forEach((x, i) => { const q = K[i] || K[0], m = Math.min(a + n, x.length, q.length), z = C[i] = x.slice(); for (let j = a - X; j < m; j++) z[j] += q[j] * g; }); }   // la batería entera: el bombo va en su propia pista
  C.forEach((x, i) => { const z = y[i]; z.set(x.subarray(a, Math.min(a + n, x.length))); if (X > 60) for (let j = 0; j < X; j++) { const g = j / X, q = n - X + j; z[q] = z[q] * Math.cos(g * Math.PI / 2) + x[a - X + j] * Math.sin(g * Math.PI / 2); } else { for (let j = 0; j < F; j++) z[n - 1 - j] *= j / F; for (let j = 0; j < 130; j++) z[j] *= j / 130; } }); return B.mem.set(k, A.aBuf(y)); };
/** 2. Los cortes: el loop partido en trozos iguales, tocados en otro orden, como en una MPC. */
LB.trozos = (r) => r.t || AB.slice(0, r.l * (r.p === 'd' ? 4 : 2) > 16 ? 16 : r.l * (r.p === 'd' ? 4 : 2));
const ordena = (b, t) => { if (!t) return b; const C = A.canales(b), n = b.length, L = t.length, y = nuevoBuf(C.length, n); C.forEach((x, i) => { const z = y[i]; for (let s = 0; s < L; s++) { const ch = t[s]; if (ch === '_') continue; const rev = ch !== ch.toLowerCase(), q = AB.indexOf(ch.toLowerCase()), a = Math.round(s * n / L), e = Math.round((s + 1) * n / L), o = Math.round(q * n / L), len = e - a, sig = t[(s + 1) % L] === AB[q + 1] && !rev, ant = s > 0 && !rev && q > 0 && t[s - 1] === AB[q - 1], f1 = ant ? 0 : 130, f2 = sig ? 0 : 500; for (let j = 0; j < len; j++) { const w = (f1 && j < f1 ? j / f1 : 1) * (f2 && len - j < f2 ? (len - j) / f2 : 1); z[a + j] = (rev ? x[Math.min(n - 1, o + len - 1 - j)] : x[Math.min(n - 1, o + j)]) * w; } } }); return A.aBuf(y); };
/** 3. El tono: afinándolo sin tocar el tempo, o a la antigua, frenando el disco. */
const tono = async (b, r, o) => { if (!r.s) return b; const k = `l3t:${r.o}.${r.p}.${r.c}.${r.l}.${r.t}`; B.mem.set(k, b); const f = r.v ? Math.pow(2, r.s / 12) : 1; return A.tela({ bpm: o.bpm * f }, { src: k, k: 1, bpm: o.bpm, dur: b.duration, semi: r.v ? 0 : r.s, modo: r.v ? 'cinta' : '' }); };
const sala = (() => { let p = null; return () => (p = p || fetch('ir/cuarto.wav').then((q) => q.arrayBuffer()).then(B.decodifica)); })(), larga = (() => { let p = null; return () => (p = p || fetch('ir/capilla.wav').then((q) => q.arrayBuffer()).then(B.decodifica)); })();
/** 4. La cinta, el filtro y la sala. Se pasan dos vueltas y se guarda la segunda: así la cola de la sala también da la vuelta. */
const trata = async (b, r) => { if (!r.ci && !r.fi && !r.sa) return b; const n = b.length, c = new OfflineAudioContext(2, n * 2, SR), s = c.createBufferSource(), d = b.duration, F = (t, f, q) => { const x = c.createBiquadFilter(); x.type = t; x.frequency.value = f; x.Q.value = q || .6; return x; }; s.buffer = b; s.loop = true; let u = s; const cose = (x) => { u.connect(x); u = x; return x; };
  if (r.ci) { const z = r.ci / 9, w = c.createWaveShaper(), cu = new Float32Array(2049), g = 1 + z * 3.2; for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1; cu[i] = Math.tanh(x * g + .06 * z) - Math.tanh(.06 * z); } const m = Math.tanh(.4 * g) / .4; for (let i = 0; i < 2049; i++) cu[i] /= m; w.curve = cu; w.oversample = '4x'; cose(w); const dl = c.createDelay(.05); dl.delayTime.value = .008; for (const [hz, a] of [[.6, .0011], [6.3, .00006]]) { const o = c.createOscillator(), g2 = c.createGain(); o.frequency.value = Math.max(1, Math.round(hz * d)) / d; g2.gain.value = a * z; o.connect(g2); g2.connect(dl.delayTime); o.start(); } cose(dl); const lo = F('lowshelf', 110); lo.gain.value = 2.2 * z; cose(lo); cose(F('lowpass', 19000 * Math.pow(2, -1.35 * z), .5)); }
  if (r.fi < 0) { const f = 19000 * Math.pow(2, r.fi / 9 * 6.4); cose(F('lowpass', f, .7)); cose(F('lowpass', f, 1)); } else if (r.fi > 0) cose(F('highpass', 24 * Math.pow(2, r.fi / 9 * 5.6), .8));
  u.connect(c.destination); if (r.sa) { const q = r.sa / 9, cv = c.createConvolver(), g = c.createGain(), hp = F('highpass', 180); cv.buffer = await (q > .5 ? larga() : sala()); g.gain.value = q * q * 1.3 + .1 * q; u.connect(hp); hp.connect(cv); cv.connect(g); g.connect(c.destination); }
  s.start(); const y = await c.startRendering(); return A.aBuf([0, 1].map((i) => y.getChannelData(i).slice(n))); };
/** Lo mismo de fuerte que antes de tocarlo: si no, lo más alto siempre parece mejor. */
const iguala = (b, ref) => { const e = (q) => { let s = 0, n = 0; for (const x of A.canales(q)) for (let i = 0; i < x.length; i += 5) { s += x[i] * x[i]; n++; } return Math.sqrt(s / n) + 1e-7; }; let g = e(ref) / e(b), pk = 0; for (const x of A.canales(b)) for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > pk) pk = a; } g = Math.min(g, .98 / (pk + 1e-7), 4); if (Math.abs(g - 1) < .03) return b; return A.aBuf(A.canales(b).map((x) => x.map((v) => v * g))); };
/** Hasta qué paso se fabrica: 1 corte, 2 orden, 3 tono, 4 acabado. */
LB.hasta = async (r, paso) => { const q = Object.assign({}, r); if (paso < 2) q.t = ''; if (paso < 3) { q.s = 0; } if (paso < 4) { q.ci = q.fi = q.sa = 0; } const k = LB.id(q), h = B.mem.get(k); if (h) return h; const o = OB.es(r.o), c = await LB.corte(q); let b = ordena(c, q.t); b = await tono(b, q, o); b = await trata(b, q); if (!LB.igual(q)) b = iguala(b, c); return b === c ? c : B.mem.set(k, b); };
LB.audio = (id) => { const r = LB.lee(id); if (!r) throw new Error('Ese loop no está en la fábrica.'); return LB.hasta(r, 4); };

// ================= las maneras: lo que hacen los que viven de esto, escrito como reglas
const az = Math.random, uno = (L) => L[Math.floor(az() * L.length)], mezcla = (t, f) => { const L = [...t]; return f(L, L.length).join(''); };
/** Cambiar el orden con sentido: el uno se queda en el uno, cada mitad del compás conserva su sitio y al final hay un remate. */
LB.gira = (r) => { const base = AB.slice(0, LB.trozos(Object.assign({}, r, { t: '' })).length), n = base.length, h = n >> 1; return mezcla(base, (L) => { const o = L.slice(); if (r.p === 'd') { const p = uno([[n - 1, n - 2], [n - 2, h - 2], [n - 1, h + 1], [h - 1, n - 3]]); [o[p[0]], o[p[1]]] = [L[p[1]], L[p[0]]]; if (az() < .5) o[n - 2] = o[n - 1]; return o; } const m = uno(['espejo', 'repite', 'salta', 'llama']); if (m === 'espejo') for (let i = 0; i < h; i++) o[h + i] = i < h / 2 ? L[i] : L[h + i]; if (m === 'repite') for (let i = 0; i < n; i += 4) { o[i + 1] = L[i]; if (az() < .5) o[i + 3] = L[i + 2]; } if (m === 'salta') for (let i = 1; i < n - 1; i += 2) o[i] = L[(i + 2) % n]; if (m === 'llama') { o[h - 1] = L[n - 1]; o[n - 1] = L[h - 1]; o[n - 2] = L[0]; } if (az() < .3) o[n - 1] = o[n - 1].toUpperCase(); o[0] = L[0]; return o; }); };
LB.MANERAS = [
  { id: 'lim', n: 'Tal cual', d: 'Los compases buenos, sin tocar nada.', f: () => ({ t: '', s: 0, v: 0, ci: 0, fi: 0, sa: 0 }) },
  { id: 'mpc', n: 'Troceado', d: 'Se parte en trozos y se tocan en otro orden. El primero no se mueve: sin él te pierdes.', f: (r) => ({ t: LB.gira(r), s: 0, v: 0, ci: 3, fi: 0, sa: 0 }) },
  { id: 'cin', n: 'Frenado', d: 'El disco va más lento y baja de tono a la vez. Todo pesa más.', f: () => ({ t: '', s: -uno([2, 3, 4]), v: 1, ci: 5, fi: 0, sa: 0 }) },
  { id: 'fil', n: 'Tapado', d: 'Se le quitan los agudos para que haga de cama, y deja sitio a lo que vaya encima.', f: () => ({ t: '', s: 0, v: 0, ci: 4, fi: -uno([4, 5]), sa: 2 }) },
  { id: 'nie', n: 'Con niebla', d: 'Trozos al revés, sala grande y sin brillo. Suena lejos.', f: (r) => ({ t: mezcla(AB.slice(0, LB.trozos(Object.assign({}, r, { t: '' })).length), (L, n) => L.map((c, i) => (i % 4 === 3 || i === n - 2 ? c.toUpperCase() : c))), s: 0, v: 0, ci: 4, fi: -3, sa: 8 }) },
  { id: 'aire', n: 'Sin graves', d: 'Fuera lo de abajo: el bajo y el bombo mandan ahí. Así no se pelean.', f: () => ({ t: '', s: 0, v: 0, ci: 1, fi: 4, sa: 3 }) },
];
void LETRA; void clamp;
})();
