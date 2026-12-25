/* El músico: qué toca el pianista por debajo y qué melodía va por encima. Aquí solo hay notas, sin sonido.
   Una rueda Z son acordes seguidos: [{ s, l, r, t }], dónde empieza y cuánto dura (en semicorcheas), la fundamental y el tipo.
   Todo devuelve notas [semicorchea, nota, cuánto dura, fuerza]. R es la suerte: con la misma sale siempre lo mismo. */
window.Y = window.Y || {};
(() => {
'use strict';
const N = Y.nucleo, Q = (Y.musico = {}), cl = N.clamp, mod = (a) => ((a % 12) + 12) % 12, de = (R, L) => L[Math.floor(R() * L.length)], en = (pc, lo) => lo + mod(pc - lo);
/** Los acordes con todas sus notas, contando desde la fundamental: menor, mayor, dominante, alterado, suspendido y, si no se sabe, solo quinta. */
const AC = Q.AC = { m: [0, 3, 7, 10, 14], M: [0, 4, 7, 11, 14], d: [0, 4, 7, 10, 14], a: [0, 4, 8, 10, 15], s: [0, 5, 7, 10, 14], q: [0, 7] };
const pcs = (z) => AC[z.t].map((d) => mod(z.r + d)), largo = Q.largo = (Z) => Z.reduce((a, z) => Math.max(a, z.s + z.l), 0), toca = (Z, s) => { const T = largo(Z), x = ((s % T) + T) % T; return Z.find((z) => x >= z.s && x < z.s + z.l) || Z[0]; };
/** Las notas de un acorde de abajo arriba dentro de un margen: la escalera por la que suben los arpegios. */
const escalera = (z, lo, hi) => { const P = pcs(z), L = []; for (let p = lo; p <= hi; p++) if (P.includes(mod(p))) L.push(p); return L; };
/** Tres o cuatro notas cerca del acorde de antes, sin la fundamental si hay de sobra. */
const mano = (z, c, an, n = 3) => { const D = AC[z.t], T = z.t === 'q' ? [0, 7, 12] : n > 3 ? D.slice(1) : [D[1], D[2], D[3]]; let m = null; for (let lo = c - 9; lo <= c; lo++) { const v = T.map((d) => en(z.r + d, lo)).sort((a, b) => a - b).filter((p, i, L) => !i || p > L[i - 1]), k = v.reduce((a, p) => a + p, 0) / v.length, e = Math.abs(k - (an === null ? c : an)) + Math.abs(k - c) * .3 + (v[1] - v[0] < 2 ? 2 : 0); if (!m || e < m.e) m = { e, v, k }; } return m; };
const manos = (Z, c, n) => { let an = null; return Z.map((z) => { const m = mano(z, c, an, n); an = m.k; return m.v; }); };
/** Un ritmo nuevo de un compás: dónde caen n golpes. Los contratiempos pesan más que los tiempos, y nunca tres seguidos. */
const PESO = [1, .12, .4, .8, .45, .12, .95, .25, .55, .18, .7, .75, .35, .3, .8, .2];
const golpes = Q.golpes = (R, n, sin0) => { const W = PESO.slice(), o = new Set(); if (sin0) W[0] = 0; else if (R() < .6) o.add(0); for (let g = 0; o.size < n && g < 60; g++) { const L = W.map((w, i) => o.has(i) || (o.has(i - 1) && o.has(i - 2)) || (o.has(i + 1) && o.has(i + 2)) || (o.has(i - 1) && o.has(i + 1)) ? 0 : w * (o.has(i - 1) || o.has(i + 1) ? .4 : 1)), T = L.reduce((a, w) => a + w, 0); if (!T) break; let t = R() * T, i = 0; while (i < 15 && (t -= L[i]) > 0) i++; if (L[i]) o.add(i); } return [...o].sort((a, b) => a - b); };
/** Los golpes de acorde del house, inventados: dos compases, el segundo contesta al primero. */
Q.stabs = (R) => { const n = de(R, [2, 3, 3, 4, 4, 5]), sec = R() < .55, a = golpes(R, n), b0 = a.slice(), i = Math.floor(R() * b0.length), b = R() < .3 ? golpes(R, Math.max(2, n - 1)) : [...new Set(b0.map((s, j) => j === i ? cl(s + de(R, [-2, -1, 1, 2]), 0, 15) : s).concat(R() < .4 ? [14] : []))].sort((x, y) => x - y), pon = (L) => L.map((s, k) => { const h = (L[k + 1] === undefined ? 16 : L[k + 1]) - s, f = k === 0 || h > 3; return [s, sec ? Math.min(h, f ? 1.6 : 1) : Math.min(h * .92, 6), f ? .82 + R() * .06 : .6 + R() * .1]; }); return [pon(a), pon(b)]; };

// ================= el pianista: maneras de acompañar
const P5 = (key, men) => (men ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]).map((d) => mod(key + d)), ESC = (key, men) => N.ESC[men ? 1 : 0].map((d) => mod(key + d));
/** Baja o sube a la nota más cercana de una lista. */
const cerca = (p, W, lo, hi, dir = 1) => { for (let d = 0; d < 8; d++) for (const s of [dir, -dir]) { const q = p + d * s; if (W.includes(mod(q)) && q >= lo && q <= hi) return q; } return cl(p, lo, hi); };
/** El grado de la escala que está n pasos más arriba (o más abajo). */
const paso = (p, n, E) => { const s = Math.sign(n); let q = p; for (let i = 0; i < Math.abs(n); i++) { do q += s; while (!E.includes(mod(q))); } return q; };
const F = {
  // acordes partidos que ruedan, con el pedal pisado: cada vuelta sube por un sitio distinto
  arpegio(R, Z, k) { const S = de(R, [[0, 1, 2, 3, 2, 1], [0, 2, 1, 3], [0, 1, 2, 3, 4, 3, 2, 1], [0, 3, 1, 4, 2, 3], [0, 2, 4, 1, 3, 5], [4, 2, 1, 0, 1, 2]]), u = de(R, [2, 2, 1.5, 1]), ac = de(R, [3, 4, 4]), hueco = u === 1 ? .3 : .1, L = []; let j = 0; for (const z of Z) { const E = escalera(z, k.lo, k.hi); j = 0; for (let s = 0; s < z.l - .01; s += u, j++) { if (j && R() < hueco) continue; const p = E[Math.min(E.length - 1, S[j % S.length] + (j % (S.length * 2) >= S.length ? 1 : 0))]; L.push([z.s + s, p, Math.min(8, z.l - s), (j % ac ? .5 : .68) + R() * .08]); } } return L; },
  // piano de salsa: la mano derecha en octavas a contratiempo y el acorde rellenando los huecos
  montuno(R, Z, k) { const A = de(R, [[0, 3, 6, 8, 11, 14], [0, 2, 5, 8, 10, 13], [2, 3, 6, 9, 11, 14], [0, 3, 6, 9, 12, 14], [1, 3, 6, 8, 11, 13]]), B = de(R, [[2, 5, 8, 11, 14], [0, 3, 6, 10, 13], [2, 4, 7, 10, 12, 15], [0, 2, 5, 8, 11, 14]]), O = de(R, [[2, 1, 2, 0], [0, 1, 2, 1], [2, 2, 1, 0], [1, 2, 0, 2]]), H = manos(Z, k.c, 3), L = []; for (let b = 0, T = largo(Z); b * 16 < T; b++) (b % 2 ? B : A).forEach((s, i) => { const z = toca(Z, b * 16 + s), v = H[Z.indexOf(z)], p = v[O[i % 4] % v.length]; if (i % 2 === 0) { L.push([b * 16 + s, p, 1.5, .74 + R() * .1], [b * 16 + s, p + 12, 1.5, .8 + R() * .1]); } else for (const q of v) if (q !== p) L.push([b * 16 + s, q, 1.2, .56 + R() * .08]); }); return L; },
  // de iglesia: tríadas que van y vuelven al acorde de al lado y suben de puntillas al siguiente
  gospel(R, Z, k) { const H = manos(Z, k.c + 2, 3), g = [golpes(R, 4), golpes(R, 5)], v0 = Math.floor(R() * 3), L = []; for (let b = 0, T = largo(Z); b * 16 < T; b++) { const G = g[b % 2]; G.forEach((s, i) => { const z = toca(Z, b * 16 + s), a = H[Z.indexOf(z)], sig = toca(Z, b * 16 + s + 2), l = Math.min((G[i + 1] === undefined ? 16 : G[i + 1]) - s, 4) * .9; let v = a; if (sig !== z && s >= 13) v = H[Z.indexOf(sig)].map((p) => p - 1); else if (i % 3 === v0 && i) v = a.map((p) => paso(p, 1, k.E)); for (const p of v) L.push([b * 16 + s, p, l, (i ? .6 : .74) + R() * .1]); }); if (b % 4 === 3) { const v = H[Z.indexOf(toca(Z, b * 16 + 8))]; [10, 11, 12, 13].forEach((s, i) => L.push([b * 16 + s, cerca(v[2] + 5 + i * 2, k.P, k.lo, k.hi + 5), 1, .5 + i * .07])); } } return L; },
  // cuatro gotas arriba del todo, siempre en el mismo sitio pero con otra nota
  gotas(R, Z, k) { const g = [golpes(R, de(R, [2, 3]), 1), golpes(R, de(R, [1, 2, 3]), 1)], c = [0, 1, 2, 3].map(() => de(R, [-2, -1, 1, 2, 3])), L = []; let p = k.c + 17; for (let b = 0, T = largo(Z); b * 16 < T; b++) g[b % 2].forEach((s, i) => { const z = toca(Z, b * 16 + s); p = cerca(cl(p + c[(b + i) % 4] * 2, k.c + 11, k.c + 26), pcs(z), k.c + 10, k.c + 28); L.push([b * 16 + s, p, 7, .42 + R() * .16]); if (R() < .22) L.push([b * 16 + s + 1, cerca(p + 4, pcs(z), k.c + 10, k.c + 31), 6, .34]); }); return L; },
  // el acorde abierto de abajo arriba, a dos manos, y la derecha contesta con tres notas
  rodado(R, Z, k) { const L = [], q = golpes(R, 3, 1).map((s) => Math.max(6, s)), qs = [...new Set(q)], sube = R() < .5 ? 1 : -1; Z.forEach((z, i) => { const v = [en(z.r, k.lo - 5), en(z.r + 7, k.lo + 2), ...mano(z, k.c + 1, null, 4).v].sort((a, b) => a - b).filter((p, j, T) => !j || p > T[j - 1]); v.forEach((p, j) => L.push([z.s + j * .28, p, z.l - .4, .5 + j * .035 + R() * .04])); if (z.l >= 8 && i % 2 === (Z.length > 2 ? 1 : 0) | R() < .4) { let p = v[v.length - 1] + 5; for (const s of qs) if (s < z.l - 1) { p = cerca(p + sube * de(R, [2, 3, 4]), k.P, k.c + 4, k.hi + 7); L.push([z.s + s, p, 4, .52 + R() * .1]); } } }); return L; },
  // bajo y acorde, como un pianista solo en un bar: izquierda, derecha, izquierda, derecha
  paseo(R, Z, k) { const H = manos(Z, k.c + 1, 3), sinc = R() < .6, L = []; for (let b = 0, T = largo(Z); b * 16 < T; b++) for (const [s, izq] of [[0, 1], [4, 0], [8, 1], [12, 0]]) { const z = toca(Z, b * 16 + s), v = H[Z.indexOf(z)]; if (izq) L.push([b * 16 + s, en(z.r + (s && z.s !== b * 16 + s ? 7 : 0), k.lo - 7), 3.4, .56 + R() * .06]); else { const x = b * 16 + s + (sinc && (b + s / 4) % 3 === 0 ? 2 : 0); for (const p of v) L.push([x, p, s === 12 && R() < .4 ? 1 : 2.6, .6 + R() * .08]); if (R() < .3) for (const p of v) L.push([x + 3, p, .9, .42]); } } return L; },
  // el piano de los noventa: el acorde fuerte y una frase corta en octavas
  octavas(R, Z, k) { const g = [golpes(R, 3), golpes(R, 4)], H = manos(Z, k.c, 3), M = [0, 1, 2, 3, 4].map(() => de(R, [-2, -1, 0, 1, 1, 2])), L = []; let p = k.c + 9; for (let b = 0, T = largo(Z); b * 16 < T; b++) g[b % 2].forEach((s, i, G) => { const z = toca(Z, b * 16 + s), l = Math.min(3, (G[i + 1] === undefined ? 16 : G[i + 1]) - s) * .9; p = cerca(i ? paso(p, M[(i + b % 2) % 5] || 1, k.E) : p, i % 2 ? k.E : pcs(z), k.c + 4, k.c + 15); L.push([b * 16 + s, p, l, .84], [b * 16 + s, p + 12, l, .78]); if (!i || s % 4 === 3) for (const q of H[Z.indexOf(z)]) L.push([b * 16 + s, q, l, .62 + R() * .06]); }); return L; },
  // solo de piano: la izquierda marca el acorde y la derecha se va por la escala
  solo(R, Z, k) { const L = [], H = manos(Z, k.c - 3, 3), c = golpes(R, 2); for (let b = 0, T = largo(Z); b * 16 < T; b++) c.forEach((s, i) => { for (const p of H[Z.indexOf(toca(Z, b * 16 + s))]) L.push([b * 16 + s, p, i ? 2 : 4, .5 + R() * .06]); }); return L.concat(Q.melodia(R, Z, k.key, k.men, [k.c + 3, k.c + 24], 'solo')); },
  // siempre a contratiempo, cortito
  contra(R, Z, k) { const H = manos(Z, k.c + 3, 3), x = de(R, [[2, 6, 10, 14], [2, 6, 10, 13], [3, 6, 11, 14], [2, 5, 10, 14]]), L = []; for (let b = 0, T = largo(Z); b * 16 < T; b++) x.forEach((s, i) => { if (b % 4 === 3 && i === 3) return; for (const p of H[Z.indexOf(toca(Z, b * 16 + s))]) L.push([b * 16 + s, p + (b % 2 && i > 1 ? 0 : 0), 1.1, .6 + (i % 2) * .1 + R() * .06]); }); return L; },
  // una mano pregunta en grave y la otra contesta en agudo
  pregunta(R, Z, k) { const H = manos(Z, k.c - 4, 4), a = golpes(R, 2).map((s) => s >> 1), n = de(R, [3, 4, 4, 5]), g = [0, 1, 2, 3, 4].map(() => de(R, [-1, -1, 1, 1, 2, -2])), t = de(R, [[8, 10, 11, 14, 15], [7, 8, 10, 13, 14], [8, 9.5, 11, 12, 14], [9, 10, 12, 14, 15]]), L = []; for (let b = 0, T = largo(Z); b * 16 < T; b++) { const v = H[Z.indexOf(toca(Z, b * 16))]; for (const s of new Set(a)) for (const p of v) L.push([b * 16 + s, p, 5, .6 + R() * .06]); if (b % 4 === 3) continue; let p = k.c + 12 + (b % 2) * 3; for (let i = 0; i < n; i++) { const s = b * 16 + t[i]; p = cerca(paso(p, g[i], k.P), i === n - 1 ? pcs(toca(Z, s)) : k.P, k.c + 6, k.c + 24); L.push([s, p, i === n - 1 ? 3 : 1.4, .56 + R() * .12]); } } return L; },
};
Q.FONDO = F;
/** Lo que toca el pianista: manera, suerte, rueda, tono y alrededor de qué nota. */
Q.fondo = (R, como, Z, key, men, c = 62) => { const T = largo(Z); return F[como](R, Z, { c, lo: c - 12, hi: c + 14, key, men, E: ESC(key, men), P: P5(key, men) }).filter((q) => q[0] < T - .2 && q[1] > 20 && q[1] < 108).map(([s, p, l, v]) => [s, p, Math.min(l, T - s), cl(v, .15, .97)]).sort((a, b) => a[0] - b[0]); };

// ================= melodías
/** Un motivo: dónde caen las notas y cuántos escalones sube o baja cada una. */
const motivo = (R, tipo) => {
  const X = { canto: [[4, 5, 6, 7], 32, .75], riff: [[5, 6, 7, 8], 16, .3], larga: [[2, 3, 3, 4], 32, .95], solo: [[7, 9, 11, 12], 32, .5], pregunta: [[4, 5, 6], 16, .6] }[tipo], n = de(R, X[0]), L = X[1], S = new Set();
  if (tipo === 'solo') { let s = de(R, [0, 2, 3, 6]); while (s < L - 4) { const u = de(R, [1, 2, 2, 2, 1.333]), m = de(R, [3, 4, 5, 6]); for (let i = 0; i < m && s < L - 3; i++, s += u) S.add(Math.round(s * 1000) / 1000); s = Math.ceil(s) + de(R, [2, 3, 5, 7]); } }
  else if (L === 16) for (const s of golpes(R, n)) S.add(s); else { const a = Math.max(1, Math.round(n * .6)); for (const s of golpes(R, a, R() < .4)) S.add(s); for (const s of golpes(R, n - a, R() < .3)) S.add(16 + s); if (tipo === 'larga') for (const s of [...S]) if (S.has(s - 1) || S.has(s - 2)) S.delete(s); }
  const T = [...S].sort((a, b) => a - b), forma = de(R, ['arco', 'arco', 'baja', 'sube', 'onda', 'valle']), h = (x) => ({ arco: Math.sin(Math.PI * x), baja: 1 - x, sube: x, onda: .5 + .5 * Math.sin(2 * Math.PI * x), valle: 1 - Math.sin(Math.PI * x) }[forma]), alto = de(R, tipo === 'riff' ? [2, 3, 4] : [4, 5, 6, 7]);
  return { L, n: T.map((s, i) => { const sig = T[i + 1] === undefined ? L : T[i + 1], l = Math.min((sig - s) * (X[2] < .5 ? .8 : .96), tipo === 'larga' ? 14 : tipo === 'canto' ? 8 : tipo === 'solo' ? 4 : 3); return { s, l: T[i + 1] === undefined ? Math.min(Math.max(l, 2), 6) : l, d: Math.round(h(T.length > 1 ? i / (T.length - 1) : 0) * alto + (R() - .5) * 1.6) }; }) };
};
/** Pone un motivo en su sitio: en los tiempos fuertes y en las notas largas manda el acorde; lo demás anda por la escala. */
const pon = (m, at, base, Z, k, cierra) => { let an = null; return m.n.map((q, i) => { const s = at + q.s, z = toca(Z, s), f = q.l >= 3 || q.s % 4 === 0 || i === m.n.length - 1, W = f ? pcs(z).filter((x) => k.E.includes(x)) : k.sol; let p = cerca(paso(base, q.d, k.E), W.length ? W : k.E, k.lo, k.hi, q.d >= 0 ? 1 : -1); if (!f && mod(p - z.r) === mod(AC[z.t][1] + 1) && q.l > 1.5) p = cerca(p - 1, W, k.lo, k.hi, -1); if (an !== null && Math.abs(p - an) > 9) p += p > an ? -12 : 12; p = p < k.lo ? p + 12 : p > k.hi ? p - 12 : p; if (cierra && i === m.n.length - 1) p = cerca(p, [k.key, mod(k.key + 7), mod(k.key + (k.men ? 3 : 4))].filter((x) => pcs(z).includes(x) || z.t === 'q').concat(mod(z.r)), k.lo, k.hi); an = p; return [s, p, cierra && i === m.n.length - 1 ? Math.max(q.l, 5) : q.l, cl(.56 + (q.s % 4 === 0 ? .06 : 0) + q.d * .018, .4, .82)]; }); };
const nota = (L, tipo) => { // cuánto se deja cantar: se mueve por pasos, tiene un punto más alto y no machaca siempre la misma nota
  if (L.length < 3) return -9; const I = L.slice(1).map((q, i) => Math.abs(q[1] - L[i][1])), n = I.length, rep = I.filter((x) => !x).length / n, sal = I.reduce((a, x) => a + (x > 9 ? 3 : x > 7 ? 1 : 0), 0) / n, pas = I.filter((x) => x && x < 5).length / n, P = L.map((q) => q[1]), am = Math.max(...P) - Math.min(...P), mx = P.filter((p) => p === Math.max(...P)).length / P.length;
  return pas * 2 - rep * (tipo === 'riff' ? 1.2 : 2.6) - sal * 2.5 - Math.abs(am - (tipo === 'solo' ? 16 : 11)) * .09 - mx * 1.4 - (new Set(P).size < 4 && tipo !== 'larga' ? 1.2 : 0);
};
/** Ocho compases de melodía. Primero se dice algo, se repite cambiado, se contesta y se cierra. De catorce intentos, el que mejor se canta. */
Q.TIPOS = ['canto', 'riff', 'larga', 'solo', 'pregunta'];
Q.melodia = (R, Z, key, men, [lo, hi], tipo) => {
  const k = { key, men, lo, hi, E: ESC(key, men), sol: tipo === 'solo' ? ESC(key, men) : P5(key, men) }, T = 128; let mejor = null;
  for (let g = 0; g < 14; g++) {
    const A = motivo(R, tipo), B = motivo(R, tipo === 'riff' ? 'pregunta' : tipo), c = lo + (hi - lo) * (.22 + R() * .28), base = (s, d = 0) => cerca(Math.round(c + d), pcs(toca(Z, s)), lo, hi), L = [];
    // la vuelta: el mismo motivo con el final cambiado
    const vuelta = (m) => ({ L: m.L, n: m.n.map((q, i) => i >= m.n.length - 2 ? { ...q, d: q.d + de(R, [-2, -1, 1, 2]) } : q) }), corta = (m) => ({ L: m.L, n: m.n.slice(0, Math.max(2, Math.ceil(m.n.length * .6))) }), A2 = vuelta(A);
    const plan = A.L === 32 ? de(R, [[[A, 0], [A2, 0], [B, 3], [A, 0, 1]], [[A, 0], [B, 2], [A2, 0], [B, 0, 1]], [[A, 0], [A, 2], [corta(A), 4], [B, 0, 1]]]) : tipo === 'pregunta' ? de(R, [[[A, 0], null, [A2, 0], [B, 2], [A, 0], null, [B, 3], [A2, 0, 1]], [[A, 0], [corta(B), 4], [A2, 0], null, [A, 0], [corta(B), 2], [A2, 0], [B, 0, 1]]]) : de(R, [[[A, 0], [A, 0], [A, 0], [A2, 0], [A, 0], [A, 0], [B, 2], [A2, 0, 1]], [[A, 0], [A2, 0], [A, 0], [B, 0], [A, 2], [A2, 2], [A, 0], [B, 0, 1]]]);
    plan.forEach((q, i) => { if (!q) return; const at = i * A.L; L.push(...pon(q[0], at, base(at, q[1]), Z, k, q[2])); });
    L.sort((a, b) => a[0] - b[0]); const M = L.filter((q, i) => { const n = L[i + 1]; if (n) { if (n[0] - q[0] < .4) return false; q[2] = Math.min(q[2], n[0] - q[0]); } return q[0] < T - 1; }), v = nota(M, tipo) + R() * .3; if (!mejor || v > mejor.v) mejor = { v, M };
  }
  return mejor.M;
};
/** Mordentes: de vez en cuando se llega a una nota larga resbalando desde la de al lado. */
Q.adorna = (R, L, key, men, cuanto = .25) => { const E = ESC(key, men); return L.flatMap((q, i) => q[2] >= 2.5 && R() < cuanto && (!i || L[i - 1][0] + L[i - 1][2] < q[0] - .4 || R() < .3) && q[0] > .5 ? [[q[0] - .4, R() < .6 ? q[1] - 1 : paso(q[1], 1, E), .38, q[3] * .62], q] : [q]); };
/** La misma melodía a una tercera o a una sexta por debajo, dentro de la escala. */
Q.segunda = (L, key, men, n = -2) => { const E = ESC(key, men); return L.map(([s, p, l, v]) => [s, E.includes(mod(p)) ? paso(p, n, E) : p - 3, l, v * .85]); };
/** La rueda vista como la armonía medida de un disco (una columna cada media vuelta de compás), para buscar qué loops casan. */
Q.arm = (Z) => { const o = []; for (let s = 0, T = largo(Z); s < T; s += 8) { const z = toca(Z, s), c = Array(12).fill(0); AC[z.t].forEach((d, i) => { c[mod(z.r + d)] = [1, .8, .75, .55, .35][i]; }); o.push({ c, b: z.r }); } return o; };
Q.toca = toca; Q.pcs = pcs;
})();
