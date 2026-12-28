/* Quién canta y dónde (v35). Voces de personas: ninguna inventada por un modelo.
   Habladas: Donnie Ozone (CC BY), grabadas a tempo. Una voz hablada no desafina, y es lo que lleva el hard techno.
   Cantadas: solo las tomas que clavan la nota, medidas una a una (tools/vocales.py). Se corrigen sus centésimas y se prueban por toda la canción:
   una frase entra solo donde todas sus notas casan con el acorde que suena en ese momento. Si no hay sitio, no hay voz. */
window.Y = window.Y || {};
(() => {
'use strict';
const N = Y.nucleo, B = Y.banco, F = Y.afina, CA = (Y.canta = {}), mod = (x) => ((x % 12) + 12) % 12, X = Y.noche.X, D = (i) => 'dz.voz' + i;
/** [toma, corrección en semitonos, sus notas [segundo, dura, altura], segunda voz, su corrección, sus notas] */
const Q = CA.Q = [["fv.voz13",-0.06,[[0.32,0.64,67],[1.06,0.27,67],[1.37,0.2,65]],"fv.voz14",-0.04,[[0.24,0.09,66],[0.33,0.63,67],[1.05,0.25,67],[1.33,0.23,65],[1.56,0.15,65]]],["fv.voz203",0.06,[[0.14,0.09,65],[0.26,0.17,67],[0.43,0.11,66],[0.55,0.27,63],[0.87,0.12,63],[0.99,0.29,65],[1.32,2.17,70]],"fv.voz204",-0.07,[[0.16,0.21,70],[0.37,0.13,68],[0.5,0.26,67],[0.82,0.12,68],[0.97,0.23,70],[1.27,2.16,74]]],["fv.voz201",-0.15,[[0.03,0.24,67],[0.27,0.12,69],[0.51,0.24,72],[0.94,0.19,67],[1.13,1.1,69]],"fv.voz202",-0.07,[[0.03,0.23,71],[0.26,0.14,72],[0.49,0.2,76],[0.96,0.15,71],[1.11,0.93,72]]],["fv.voz51",0.14,[[0.05,0.24,66],[0.32,0.18,69],[0.5,0.46,71],[0.99,0.16,70],[1.15,7.86,71]],"fv.voz52",0.22,[[0.06,0.25,54],[0.36,0.14,58],[0.5,0.49,59],[1.02,0.18,58],[1.2,7.42,59],[8.69,0.14,59],[8.83,0.1,59],[8.93,0.08,59]]],["fv.voz119",-0.07,[[0.18,0.2,70],[0.42,0.16,70],[0.71,0.38,70],[1.09,0.34,72]],"",0,[]],["fv.voz191",0.02,[[0.09,0.37,68],[0.5,0.18,71],[0.68,2.52,72],[3.25,0.08,71]],"",0,[]],["ct.voz35",-0.09,[[0.1,0.17,72],[0.29,0.71,69]],"",0,[]],["fv.voz73",0.0,[[0.1,0.13,70],[0.23,0.09,71],[0.32,0.2,72],[0.55,0.28,76],[0.99,0.19,71],[1.18,1.37,72]],"",0,[]],["fv.voz216",0.03,[[0.05,0.51,68],[0.59,0.55,65],[1.22,1.89,60],[3.11,0.19,61],[3.3,2.56,63]],"",0,[]]];

// ================= habladas
/** Los versos de «Powerful»: [frase, segundos que se adelanta para que la palabra fuerte caiga en el uno]. */
const PODER = { corta: [[1, 0]], media: [[2, .47], [4, .47], [5, .47], [7, .75]], larga: [[3, 0], [6, 0]] };
/** La historia de la casa: cuatro estrofas; cada frase con su sitio en negras. */
const CASA = [[[8, 1.16], [9, 7.23], [10, 11.12]], [[11, 1.46], [12, 7.73]], [[13, .32], [14, 3.98], [15, 10.51], [16, 16.01]], [[17, .68], [18, 4.67]]];
const pistaH = (c, id, n, niv, fx) => c.w.pista(id, n, null, 8, niv, { gr: 'voz', fx: { hp: 110, co: .5, mi: 1.5, hi: 0, dr: .08, rv: .12, rt: 'cuarto', de: .12, ...fx } });
const di = (c, id, i, at, o = {}) => { const x = B.es(D(i)); if (!x || at < 0 || (malo(x.id) && !c.con)) return 0; const v = o.v || 1, l = x.d / v * c.bpm / 60, m = Math.min(l, c.G.fin * 4 - at, o.max || 99); if (m < .5) return 0; c.G.aud(id, x.id, at, m, 0, { fo: m < l ? .05 : .02, g: o.g || 0 }); const r = c.w.T[id].cl[c.w.T[id].cl.length - 1]; if (v !== 1) { r.k = 1 / v; r.modo = 'cinta'; } return m; };
const hay = (i) => !!B.es(D(i)), malo = (id) => Y.voces ? Y.voces.gusto(id) < 0 : false, bueno = (id) => Y.voces ? Y.voces.gusto(id) > 0 : false;

/** Hard techno: una voz grave que dice poco. En los cortes, la frase larga; en la máquina, una palabra cada ocho compases. */
CA.duro = (c, E, C0, S) => {
  if (c.con) { // la frase que se ha pedido: abre cada parte, y en las llenas vuelve cada ocho compases
    const i = +/\d+$/.exec(c.con)[0]; pistaH(c, 'voz', 'Donnie Ozone', -17.5, { rv: .24, rt: 'capilla', de: .24 }); X.detalle(S, 'voz', (a, b, z) => { for (let u = a + (z.bat ? 2 : 0); u < b - 1; u += 8) di(c, 'voz', i, u * 4, { max: (b - u) * 4 - 1 }); }); if (!c.w.T.voz.cl.length) delete c.w.T.voz; else c.w.P.canta = 'Donnie Ozone'; return; }
  const que = E('voz.que', hay(1) ? ['poder', 'moda', 'nada'] : ['nada'], { peso: (x) => ({ poder: 1.5, moda: .5, nada: c.quiere ? 0 : 1 })[x] }); if (que === 'nada') return;
  const v = E('voz.grave', [1, .94, .89], { peso: (x) => x === .94 ? 1.5 : 1 }), f = c.bpm / 60, ya = new Set(); pistaH(c, 'voz', 'Donnie Ozone', -18.5, { dr: .22, sp: .12, de: .2 }); let kl = 0, km = 0;
  X.detalle(S, 'voz', (a, b, z) => {
    if (que === 'moda') { for (let u = a + 3, j = 0; u < b; u += z.bat ? 8 : 4, j++) di(c, 'voz', 19, u * 4 - .8 * f, { v }); return; }
    if (!z.bat && b - a >= 7) { const [i, pre] = PODER.larga[kl++ % 2]; ya.add(i); di(c, 'voz', i, a * 4 - pre * f, { v, max: (b - a) * 4 - 1.5 }); return; }
    if (!z.bat) { const [i, pre] = PODER.media[km++ % 4]; di(c, 'voz', i, Math.max(0, (a + 1) * 4 - pre * f), { v, max: (b - a) * 4 - 5 }); return; }
    for (let u = a, j = 0; u + 3 < b; u += 8, j++) { if (j % 2) { const [i, pre] = PODER.media[km++ % 4]; di(c, 'voz', i, (u + 4) * 4 - pre * f, { v }); } else di(c, 'voz', 1, u * 4, { v }); }
  });
  if (!c.w.T.voz.cl.length) delete c.w.T.voz; else c.w.P.canta = 'Donnie Ozone';
};

// ================= cantadas
/** Dónde y a qué altura casa una frase: prueba tres semitonos arriba y abajo y varios sitios del compás. Devuelve { s, at, m } o null. s = semitonos justos. */
CA.encaja = (C0, T, cor, bpm, a, b, fijo) => {
  const f = bpm / 60; let mj = null; for (const s of fijo === undefined ? [0, -1, 1, -2, 2, -3, 3] : [fijo]) for (const d of [0, 1, 2, -1, .5, 1.5]) { const at = a * 4 + d; if (at < 0) continue; let peor = -9, sum = 0, W = 0, ok = true; for (const [t, l, p] of T) { const x = at + t * f, y = x + l * f; if (y > b * 4 + .5) { ok = false; break; } if (l * f < .3) continue; const k = F.choca(C0, mod(p + s), x, y, 0), h = Math.min(4, l * f); if (k > .1 && l * f > .45) { ok = false; break; } peor = Math.max(peor, k); sum += k * h; W += h; } if (!ok || !W) continue; const m = sum / W + Math.abs(s) * .05 + Math.abs(d) * .03; if (m < .02 && (!mj || m < mj.m)) mj = { s, at, m, cor }; } return mj;
};
/** House: o la historia de la casa, contada en cuatro ratos, o una frase cantada que casa con los acordes, con su segunda voz si también casa. Las más de las veces, nada. */
CA.casa = (c, E, C0, S) => {
  const que = E('voz.que', ['nada', 'canta'].concat(hay(8) && c.bpm > 121 ? ['cuento'] : []), { peso: (x) => ({ nada: c.quiere ? 0 : 5, canta: 2, cuento: .8 })[x] }); if (que === 'nada') return; const f = c.bpm / 60, w = c.w;
  if (que === 'cuento') { // cada estrofa abre una parte, siempre por orden; el remate se repite al final
    const L = S.filter((z) => z.c >= 8 && z.a >= 4), g = Math.max(0, S.indexOf(S.find((z) => z.g))), n = L.length; if (n < 4) return; pistaH(c, 'voz', 'Donnie Ozone', -19.5); const el = [0, 1, 2, 3].map((i) => L[Math.round(i * (n - 1) / 3.6)]); el.forEach((z, i) => { for (const [k, d] of CASA[i]) di(c, 'voz', k, z.a * 4 + d); }); const u = S.slice(g).filter((z) => !el.includes(z) && z.c >= 4).pop(); if (u) di(c, 'voz', 18, u.a * 4 + .67); w.P.canta = 'Donnie Ozone'; return; }
  const SI = S.filter((z) => z.ac && z.a > 0 && z.c >= 4), L = Q.filter((q) => B.es(q[0]) && !malo(q[0])).map((q) => { const R = {}; for (const z of SI) for (let a = z.a; a + 4 <= z.b; a += 4) for (const s of [0, -1, 1, -2, 2, -3, 3]) { const e = CA.encaja(C0, q[2], q[1], c.bpm, a, a + 4, s); if (e) (R[s] = R[s] || []).push([a, z, e]); } const m = Object.entries(R).sort((x, y) => y[1].length - x[1].length - (Math.abs(y[0]) - Math.abs(x[0])) * .5)[0]; return m && { q, s: +m[0], L: m[1] }; }).filter((x) => x && x.L.length >= 5); if (!L.length) return;
  const h = E('voz.frase', L, { f: (x) => x.q[0], peso: (x) => Math.min(3, x.L.length / 6) * (bueno(x.q[0]) ? 4 : 1) }); w.pista('voz', 'La cantante', null, 8, -20, { gr: 'voz', fx: { hp: 170, co: .5, hi: 1, rv: .22, rt: 'capilla', de: .16 } }); w.pista('co1', 'La cantante, segunda voz', null, 8, -26, { gr: 'voz', fx: { hp: 240, co: .4, rv: .3, rt: 'capilla', de: .1, es: .6 }, pan: -.3 });
  const x = B.es(h.q[0]), y = h.q[3] && B.es(h.q[3]), mitad = S[S.length >> 1].a, pri = h.L.find(([a, z]) => a - z.a >= 4 && z.bat), rato = {}, LL = h.L.filter(([a, z]) => { const j = (a - z.a) / 4, n = (rato[z.a] = rato[z.a] || 0); const si = z.g ? j % 2 === 0 && n < 3 : !z.bat ? !n : pri && a === pri[0] ? true : z.a >= mitad && S.indexOf(z) % 2 && j % 2 === 1 && n < 2; if (si) rato[z.a]++; return si; }); if (LL.length < 2) { delete w.T.voz; delete w.T.co1; return; } let fin = -9;
  for (const [a, z, e] of LL) { if (e.at < fin) continue; const l = Math.min(x.d * f, z.b * 4 + 2 - e.at); c.G.aud('voz', x.id, e.at, l, 0, { semi: h.s + h.q[1], fo: .08 }); fin = e.at + l; if (y && (z.g || !z.bat)) { const e2 = CA.encaja(C0, h.q[5], h.q[4], c.bpm, a, a + 4, h.s); if (e2) c.G.aud('co1', y.id, e.at, Math.min(y.d * f, l), 0, { semi: h.s + h.q[4], fo: .08 }); } }
  if (!w.T.co1.cl.length) delete w.T.co1; w.P.canta = 'la cantante';
};
})();
