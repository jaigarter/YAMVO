/* El oído (v35). «A veces hay sonidos desafinados que cortan todo el rollo»: medido, eran capas de detrás (chelos, colchón, flauta, el otro músico) puestas
   en el tono de la canción sin mirar qué acorde sonaba en ese momento, y se pisaban a un semitono hasta en un 29 % del tiempo.
   Aquí se sabe qué notas suenan de verdad en cada media negra, también las de las grabaciones (js/notas.js), y se usa para tres cosas:
   elegir notas que casen, quitar o mover las que choquen y revisar cualquier canción del editor. */
window.Y = window.Y || {};
(() => {
'use strict';
const N = Y.nucleo, B = Y.banco, F = (Y.afina = {}), mod = (x) => ((x % 12) + 12) % 12, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', I64 = Object.fromEntries([...A64].map((c, i) => [c, i])), MEM = {};
/** Las notas de una grabación: { t, d } en negras suyas y p = altura. */
F.notas = (id) => MEM[id] || (MEM[id] = (() => { const s = (Y.NOTAS || {})[id]; if (!s) return null; const L = []; for (let i = 0; i < s.length; i += 4) L.push({ t: (I64[s[i]] * 64 + I64[s[i + 1]]) / 8, d: I64[s[i + 2]] / 4, p: I64[s[i + 3]] + 24 }); return L; })());
/** Cuántos semitonos se mueve un trozo al sonar en la canción. */
F.sube = (P, c) => (c.semi || 0) + (c.modo === 'cinta' ? 12 * Math.log2(N.vel(P, c)) : 0);
/** Todo lo que tiene altura en un trozo: [empieza, acaba, altura, fuerza] en negras de la canción. */
F.trozo = (P, c) => {
  if (c.notes) { const L = []; const rep = c.loop && c.dur > 0 ? Math.ceil(c.len / c.dur) : 1; for (let k = 0; k < rep; k++) for (const n of c.notes) { const a = n.s + k * c.dur; if (a < c.len) L.push([c.at + a, c.at + Math.min(a + n.l, c.len), n.p, n.v]); } return L; }
  const x = B.es(c.src), T = x && x.bpm && !c.rev && F.notas(c.src); if (!T) return []; const s = F.sube(P, c), off = c.off * x.bpm / 60, dur = x.b || c.dur * x.bpm / 60, L = [], k = c.k || 1;
  for (let v = 0; v * dur * k < c.len + off * k; v++) { for (const n of T) { const a = (n.t + v * dur - off) * k, b = a + n.d * k, i = Math.max(0, a), f = Math.min(c.len, b); if (f - i > .1) L.push([c.at + i, c.at + f, n.p + s, .8]); } if (!c.loop && v) break; } return L;
};
/** La cama: qué notas suenan en cada media negra. ids = las pistas que mandan. w = una Obra o { P, T }. */
F.cama = (P, T, fin) => { const n = Math.ceil(fin * 2) + 4, C = Array.from({ length: n }, () => ({ c: new Float32Array(12), g: 999, n: 0 })); for (const t of T) if (t) for (const r of t.cl) for (const [a, b, p, v] of F.trozo(P, r)) { const q = mod(Math.round(p)); for (let i = Math.max(0, Math.floor(a * 2 + .3)), z = Math.min(n, Math.max(i + 1, Math.ceil(b * 2 - .3))); i < z; i++) { const k = C[i], u = v * (p < 52 ? 1.25 : p > 76 ? .7 : 1); k.c[q] += u; k.n += u; if (p < k.g) k.g = p; } } return C; };
/** Lo mal que cae la clase de nota q sobre la cama entre a y b: menos de cero, es del acorde; por encima de .25, se oye el choque. grave = la que suena es un bajo. */
F.choca = (C, q, a, b, grave) => { let s = 0, n = 0; for (let i = Math.max(0, Math.floor(a * 2 + .2)), z = Math.max(i + 1, Math.ceil(b * 2 - .2)); i < z && i < C.length; i++) { const k = C[i]; if (!k.n) continue; const c = k.c, t = k.n; s += (c[mod(q + 1)] * (grave ? 1.5 : 1.15) + c[mod(q - 1)] * (grave ? .8 : 1.15) + c[mod(q + 6)] * (grave ? .45 : .2) - 1.5 * c[q] - (grave ? .35 : .2) * c[mod(q + 7)] - (grave ? .12 : 0) * (c[mod(q + 3)] + c[mod(q + 4)])) / t; n++; } return n ? s / n : 0; };
/** La fundamental que mejor explica lo que suena entre a y b. */
F.raiz = (C, a, b, key, esc) => { let m = [-9, key]; const T = new Float32Array(12); let g = 999, n = 0; for (let i = Math.max(0, Math.round(a * 2)), z = Math.max(i + 1, Math.round(b * 2)); i < z && i < C.length; i++) { const k = C[i]; for (let q = 0; q < 12; q++) T[q] += k.c[q]; n += k.n; if (k.g < g) g = k.g; } if (!n) return key; const G = g < 57 ? mod(Math.round(g)) : -1; for (let r = 0; r < 12; r++) { const v = (T[r] * 1.1 + T[mod(r + 7)] * .8 + Math.max(T[mod(r + 3)], T[mod(r + 4)]) * .8 + T[mod(r + 10)] * .25 - T[mod(r + 1)] * 1.2 - T[mod(r + 11)] * .3 - T[mod(r + 6)] * .4) / n + (r === G ? .3 : 0) + (r === key ? .08 : 0) + (esc.includes(mod(r - key)) ? .1 : -.22); if (v > m[0]) m = [v, r]; } return m[1]; };
/** La nota más cercana a p que casa con lo que suena entre a y b, o null si ninguna. */
F.casa = (C, p, a, b, { grave = 0, tope = .16, radio = 4, esc, key = 0 } = {}) => { let m = null; for (const d of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5]) { if (Math.abs(d) > radio) break; const q = mod(p + d), k = F.choca(C, q, a, b, grave); if (k > tope) continue; const v = k + Math.abs(d) * .07 + (esc && !esc.includes(mod(q - key)) ? .15 : 0) - (d ? 0 : .12); if (!m || v < m[0]) m = [v, p + d]; } return m && m[1]; };
/** Recoloca las notas escritas de una pista sobre la cama. Devuelve [movidas, quitadas]. */
F.pista = (C, t, o = {}) => { let mu = 0, qu = 0; for (const r of t.cl) if (r.notes) { r.notes = r.notes.filter((n) => { const a = r.at + n.s, b = a + Math.max(.4, Math.min(n.l, 8)), k = F.choca(C, mod(n.p), a, b, o.grave); if (k <= (o.tope || .16)) return true; const p = F.casa(C, n.p, a, b, o); if (p === null) { qu++; return false; } n.p = p; mu++; return true; }); } t.cl = t.cl.filter((r) => !r.notes || r.notes.length); return [mu, qu]; };
/** Cuánto choca un trozo grabado con la cama: la parte del tiempo que se pisa. */
F.roce = (C, P, c, grave) => { let s = 0, T = 0; for (const [a, b, p] of F.trozo(P, c)) { const l = b - a, k = F.choca(C, mod(Math.round(p)), a, b, grave || p < 47); T += l; if (k > .2) s += l; } return T ? s / T : 0; };
/** Quita los trozos grabados que se pisan con lo que manda. */
F.fuera = (C, P, t, tope = .16) => { const n = t.cl.length; t.cl = t.cl.filter((c) => c.notes || F.roce(C, P, c) <= tope); return n - t.cl.length; };

/** Los bombos y los timbales también tienen nota (js/tonos.js): se acercan a la fundamental o la quinta, lo justo para que no peleen con el bajo. solo = clases de nota permitidas. */
F.golpes = (P, T = P.tr, solo) => { let n = 0; for (const t of T) { const s = t.snd, M = s && s.t === 'k' && (Y.TONOS || {})[s.id]; if (!M || t.m) continue; const U = new Set(); for (const c of t.cl) for (const q of c.notes || []) U.add(q.p - 36); for (const i of U) { const a = M[i]; if (a === undefined || (s.pd && s.pd[i] && s.pd[i][1])) continue; const cerca = (L) => { let m = null; for (const d of L) { const z = mod(P.key + d - a + 6) - 6; if (m === null || Math.abs(z) < Math.abs(m)) m = z; } return m; }, bom = t.gr === 'bom'; let z = cerca(solo || (bom ? [0, 7] : P.men ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9])); if (!solo && bom && Math.abs(z) > 2.2) z = cerca(P.men ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]); if (solo && a + z < 28) z += 12; if (Math.abs(z) < .08) continue; const pd = Object.assign({}, s.pd); pd[i] = [(pd[i] && pd[i][0]) || 0, Math.round(z * 100) / 100]; s.pd = pd; n++; } } return n; };

/** La nota media de una canción entera: qué parte del tiempo hay dos pistas pisándose a un semitono, y quiénes son. */
F.juzga = (P) => {
  const T = P.tr.filter((t) => t.gr !== 'bom' && t.gr !== 'pla' && t.k !== 'drum' && !t.m), fin = N.fin(P), n = Math.ceil(fin * 2) + 2, G = Array.from({ length: n }, () => []), por = {}; T.forEach((t, k) => { for (const c of t.cl) for (const [a, b, p, v] of F.trozo(P, c)) for (let i = Math.floor(a * 2 + .3), z = Math.min(n, Math.max(i + 1, Math.ceil(b * 2 - .3))); i < z; i++) if (i >= 0) G[i].push([k, Math.round(p), v]); });
  let mal = 0, tot = 0; for (const g of G) { if (!g.length) continue; tot++; let m = 0; for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const a = g[i], b = g[j]; if (a[0] === b[0]) continue; const lo = a[1] < b[1] ? a : b, hi = lo === a ? b : a, d = mod(hi[1] - lo[1]); let w = d === 1 ? 1 : d === 11 ? lo[1] < 47 ? .35 : .5 : d === 6 && lo[1] < 47 ? .3 : 0; if (!w) continue; if (g.some((x) => x[0] === lo[0] && mod(x[1]) === mod(hi[1])) || g.some((x) => x[0] === hi[0] && mod(x[1]) === mod(lo[1]))) w *= .3; w *= Math.min(1, a[2]) * Math.min(1, b[2]); if (w > .15) { const k = [a[0], b[0]].sort((x, y) => x - y).join(); por[k] = (por[k] || 0) + w; } m = Math.max(m, w); } if (m > .3) mal++; }
  return { mal: tot ? mal / tot : 0, por: Object.entries(por).sort((a, b) => b[1] - a[1]).map(([k, v]) => [...k.split(',').map((i) => T[+i]), v]) };
};
/** Arregla una canción cualquiera: manda la pista que más notas pone (o la voz con notas), y las demás se acercan a ella. No toca lo que ya casa. */
F.arregla = (P) => {
  const antes = F.juzga(P).mal, T = P.tr.filter((t) => t.gr !== 'bom' && t.gr !== 'pla' && t.gr !== 'voz' && t.k !== 'drum' && !t.m && t.cl.length), fin = N.fin(P), esc = N.ESC[P.men ? 1 : 0], mide = (t) => t.cl.reduce((s, c) => s + F.trozo(P, c).reduce((a, [x, y]) => a + y - x, 0), 0) * Math.pow(10, (t.vol || 0) / 40) * (t.cl.some((c) => c.src) ? 1.6 : 1) * (t.gr === 'bajo' ? .2 : 1); if (T.length < 2) return { antes, ahora: antes, mu: F.golpes(P), qu: 0 };
  const O = T.map((t) => [mide(t), t]).sort((a, b) => b[0] - a[0]).map((q) => q[1]), man = [O[0]]; let mu = 0, qu = 0; for (const t of O.slice(1)) { const C = F.cama(P, man, fin), g = t.gr === 'bajo'; const [a, b] = F.pista(C, t, { grave: g, key: P.key, esc, tope: .2 }); mu += a; qu += b; if (!g || !t.cl.some((c) => c.src)) qu += F.fuera(C, P, t, .22); man.push(t); }
  mu += F.golpes(P); return { antes, ahora: F.juzga(P).mal, mu, qu };
};
})();
