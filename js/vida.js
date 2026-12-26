/* La vida (v30). El sonido de js/noche.js gustó; lo que faltaba era que pasaran cosas. Medido contra discos de verdad, de una vuelta de dos
   compases a la siguiente ellos cambian entre un 20 y un 60 %, y lo de aquí entre un 6 y un 16 %.
   Es una segunda pasada con su propia suerte (vid.*): la canción de debajo es la misma. Las recetas con gen.noche = 1 no pasan por aquí.
   1. Se piensa en frases de ocho compases: se dice, se contesta, se repite y se remata. Nunca dos remates seguidos iguales.
   2. Entran otros músicos de la misma sesión, los que comparten notas con el que manda.
   3. El bajo camina hacia el acorde que viene, siempre por la escala.
   4. La batería respira: un bombo de más, uno de menos, el charles que se abre, el redoble. */
window.Y = window.Y || {};
(() => {
'use strict';
const N = Y.nucleo, B = Y.banco, U = Y.oficio.util, V = (Y.vida = {}), { K, mod } = U;
/** Quién tocó con quién, medido: misma sesión, mismo tempo y más de la mitad de las notas en común; sin los que brillan de más. */
const SOCIOS = V.SOCIOS = {'hh.rhod3':['hh.guit4'],'lu.rhod8':['lu.rhod17','lu.rhod15','lu.rhod16','lu.rhod19','lu.rhod7'],'jc.orga1':['jc.rhod1','jc.pian1'],'lu.orga3':['lu.guit11'],'lu.rhod7':['lu.rhod9','lu.rhod17','lu.rhod15','lu.rhod8'],'lg.sint9':['lg.rhod1'],'lu.orga1':['lu.rhod11','lu.rhod13','lu.rhod10','lu.rhod5','lu.rhod14','lu.rhod6'],'lu.rhod9':['lu.rhod15','lu.rhod7'],'lu.rhod18':['lu.rhod16'],'hh.rhod1':['hh.acor2'],'jc.orga3':['jc.pian3','jc.rhod3'],'jc.rhod3':['jc.orga3','jc.pian3'],'lu.rhod13':['lu.rhod5','lu.orga1','lu.rhod6','lu.rhod14','lu.rhod10','lu.orga2'],'lu.rhod17':['lu.rhod8','lu.rhod7','lu.rhod15','lu.rhod16'],'ho.rhod3':['ho.rhod1','ho.rhod4','ho.pad7','ho.rhod2','ho.rhod5'],'ho.rhod1':['ho.rhod4','ho.rhod3','ho.pad7','ho.rhod5','ho.rhod2'],'ho.rhod2':['ho.rhod4','ho.rhod3','ho.pad7','ho.rhod1','ho.rhod5']};
V.socios = (id) => (SOCIOS[id] || []).map(B.es).filter(Boolean);
V.NOM = { rhodes: 'Rhodes', piano: 'Piano', organo: 'Órgano', guitarra: 'Guitarra', sinte: 'Sinte', cuerdas: 'Cuerdas', acorde: 'Acordes', pad: 'Colchón' };

/** Pone y quita golpes sueltos en una pista ya escrita, sin tocar sus regiones. u = compás, i = semicorchea. */
const manos = (w) => {
  const cl = (id, t) => w.T[id] && w.T[id].cl.find((c) => c.notes && c.at <= t + 1e-6 && t < c.at + c.len - .02);
  return {
    pon(id, u, L) { for (const [i, pad, v] of L) { const t = u * 4 + w.s(i), c = cl(id, t); if (!c) continue; const p = w.pad(id, pad); if (!c.notes.some((n) => n.p === p && Math.abs(c.at + n.s - t) < .12)) { c.notes.push({ id: N.uid('n'), p, s: Math.round((t - c.at) * 1e4) / 1e4, l: .25, v }); c.notes.sort((a, b) => a.s - b.s); } } },
    quita(id, u, a, b) { const t = w.T[id]; if (t) for (const c of t.cl) if (c.notes) c.notes = c.notes.filter((n) => { const x = (c.at + n.s + .06 - u * 4) * 4; return x < a || x >= b; }); },
    fuerza(id, f) { const t = w.T[id]; if (t) for (const c of t.cl) if (c.notes) for (const n of c.notes) n.v = N.clamp(Math.round(n.v * f(Math.floor((c.at + n.s + .06) / 4)) * 100) / 100, .05, 1); },
    tiene: (id, pad) => w.T[id] && w.T[id].snd && B.elKit(w.T[id].snd.id).p.some((p) => p.n === pad),
  };
};
/** La nota de la escala justo por debajo (o por encima) de una fundamental: por ahí se llega a ella sin que nada suene raro. */
const E1 = N.ESC[1], paso = V.paso = (r, key, d) => { for (let i = 1; i < 4; i++) if (E1.includes(mod(r + d * i - key))) return d * i; return d * 2; };
/** Un compás de bajo dicho de otra manera. L = [semicorchea, nota, duración, fuerza]; sg = la fundamental a la que se va. */
V.bajo = (L, como, r, sg, key, sube) => {
  const cabe = (p) => { while (p > 47) p -= 12; while (p < 28) p += 12; return p; }, g = cabe(r), h = cabe(sg), corta = (t) => L.filter((q) => q[0] < t).map((q) => [q[0], q[1], Math.min(q[2], t - q[0]), q[3]]);
  if (como === 'fantasma') return L.concat(L.some((q) => Math.abs(q[0] - 7) < 1.2) ? [] : [[7.1, cabe(g + 12), .8, .46]]).sort((a, b) => a[0] - b[0]);
  if (como === 'llega') return corta(13).concat([[13.1, cabe(h + paso(sg, key, sube ? 1 : -1)), 2.4, .68]]);
  if (como === 'camina') return corta(8).concat([[8.1, g, 1.7, .84], [10.1, cabe(g + (E1.includes(mod(r + 7 - key)) ? 7 : 0)), 1.7, .7], [12.1, cabe(h + paso(sg, key, sube ? -1 : 1)), 1.8, .76], [14.1, cabe(h + paso(sg, key, sube ? 1 : -1)), 1.6, .72]]);
  if (como === 'calla') return corta(11);
  return L;
};

/** Otra percusión de mano, que se turna con la que haya: cuatro compases sí y cuatro no. */
const turno = (c, sec, tol, niv) => { const { w, G, E, bpm } = c, ya = w.T.per && w.T.per.cl[0] && w.T.per.cl[0].src, L = B.lista.filter((x) => x.r === 'perc' && ['af', 'cd', 'pl', 'hp', 'mh', 'wp', 'ss'].includes(x.p.id) && /shak|tamb|cong|bong|conga|cabasa/i.test(x.n) && !/bell/i.test(x.n) && x.lu > -34 && x.b >= 4 && x.id !== ya && Math.abs(Math.log2(bpm / x.bpm)) < tol); if (!L.length) return; const p = E('vid.per', L, { f: (x) => x.id });
  w.pista('pe2', 'Percusión, la otra mano', null, 3, niv, { gr: 'pla', fx: { hp: 180, sp: .35, hi: -4, rv: .1, rt: 'cuarto', es: .4 }, pan: -.28 });
  for (const z of sec) for (let a = z.a + 4; a < z.b; a += 8) for (let t = a * 4, b = Math.min(z.b, a + 4) * 4; t < b - .1; t += p.b) G.aud('pe2', p.id, t, Math.min(p.b, b - t)); };

/** El músico invitado. manda = compases en los que toca él y se calla el otro; si no, contesta en los huecos. */
const invitado = (c, sec, fx, niv) => { const { w, G, E, x } = c, L = V.socios(x.id); if (!L.length) return null; const s = E('vid.socio', L, { f: (q) => q.id, peso: (q) => q.r === x.r ? 1 : 1.8 }); w.pista('soc', (V.NOM[s.r] || 'Teclas') + ', otro músico', null, 6, niv, { gr: 'mus', fx: { ...fx, hp: Math.max(fx.hp, 170), hi: -3, es: .4 }, pan: -.24 }); const g = N.clamp(x.lu - s.lu, -4, 4); return { s, toca: (t, l, off) => G.aud('soc', s.id, t, l, off % s.b, { modo: 'cinta', fi: .005, fo: .03, g }) }; };

V.hiphop = (c) => {
  const { w, G, S, E, raiz, key, RP, x, br, golpes, brk, tocado, fx } = c, m = manos(w), R = RP('vid'), cuerpo = S.filter((z) => z.bat && z.bat !== 'medio' && z.bat !== 'suave');
  // ---- la batería
  if (golpes) {
    const EX = E('vid.bom', [[[7, .74], [15, .5]], [[10, .8], [13, .56]], [[3, .62], [11, .72]], [[6, .7], [14, .66]]], { f: (z, i) => i }), abre = ['Medio abierto', 'Abierto'].find((p) => m.tiene('hat', p)), RM = [[[12, .62], [14, .5], [15, .74]], [[11, .42], [12, .8], [13, .4], [15, .62]], [[10, .5], [12, .84], [15, .5]], [[13, .5], [14, .66], [15, .8]]], r0 = Math.floor(R() * 4); let k = r0;
    for (const z of cuerpo) for (let u = z.a; u < z.b; u++) { const i = (u - z.a) % 8;
      if (i === 1 || i === 6) for (const id of ['bom', 'bo2']) m.pon(id, u, EX.slice(((u - z.a) >> 3) % 2, i === 1 ? 2 : 1 + ((u - z.a) >> 3) % 2).map(([s, v]) => [s, 'Bombo 1', v]));
      if (i === 3) { if (abre) { m.quita('hat', u, 13, 16); m.pon('hat', u, [[14, abre, .5]]); } m.quita('fan', u, 0, 16); }
      if (i === 5) { m.quita('bom', u, 5, 12); m.quita('bo2', u, 5, 12); m.pon('fan', u, [[3, 'Caja floja', .5], [6, 'Caja floja', .34], [9, 'Caja floja', .46]]); }
      if (i === 7) { const q = RM[k++ % 4]; m.quita('caj', u, 10, 16); m.pon('caj', u, q.map(([s, v]) => [s, 'Caja 1', v])); m.quita('hat', u, k % 2 ? 12 : 8, 16); if (k % 3 === 0) { m.quita('bom', u, 8, 16); m.quita('bo2', u, 8, 16); } } }
    m.fuerza('hat', (u) => [1, .9, 1.04, .94][u % 4]);
  } else {
    // un batería de verdad: su otra toma en las partes pares, trozos recolocados y remates distintos; la caja siempre en su sitio
    const L = br.filter((z) => z.id !== brk.id && z.p.id === brk.p.id && Math.abs(z.bpm - brk.bpm) < .5), b2 = L.length ? E('vid.brk', L, { f: (z) => z.id }) : brk, g = N.clamp(brk.lu - b2.lu, -5, 5), t = w.T.caj, pasa = (b, t0, F) => { for (const [d, s, l] of F) G.aud('caj', b.id, t0 + d, l, s, { modo: 'cinta', g: b === b2 ? g : 0, fi: d ? .004 : 0, fo: .01 }); };
    const SI = [[[0, 0, 8]], [[0, 0, 4], [4, 4, 2], [6, 2, 2]], [[0, 4, 2], [2, 2, 6]], [[0, 0, 2], [2, 6, 2], [4, 4, 4]]], RM = [[[0, 0, 6], [6, 6, 1], [7, 3, .5], [7.5, 3, .5]], [[0, 0, 5], [5, 5, .5], [5.5, 5, .5], [6, 2, 2]], [[0, 0, 7]], [[0, 0, 4], [4, 0, 1.5], [5.5, 1.5, .5], [6, 6, 2]], [[0, 0, 6], [6, 2, 1], [7, 3, .75], [7.75, 3, .25]]]; let k = Math.floor(R() * 5), v = 1 + Math.floor(R() * 3), n = 0;
    t.cl = []; for (const z of S) if (z.bat) { if (z.bat === 'suave') { for (let a = z.a; a < z.b; a += 2) pasa(brk, a * 4, SI[0]); continue; } if (z.bat === 'medio') { for (let a = z.a; a < z.b; a += 2) pasa(brk, a * 4, a % 4 ? [[0, 0, 4], [4, 4, 4]] : [[0, 0, 8]]); continue; } const A = n % 2 ? b2 : brk, O = n % 2 ? brk : b2; n++; for (let a = z.a, j = 0; a < z.b; a += 2, j++) { const ult = a + 2 >= z.b || j % 4 === 3; pasa(j % 4 === 2 ? O : A, a * 4, ult ? RM[k++ % 5] : j % 4 === 1 ? SI[1 + (v + (j >> 2)) % 3] : SI[0]); } }
    const EX = E('vid.bom', [[[7, .5]], [[14, .52]], [[11, .5]]], { f: (z, i) => i }); for (const z of cuerpo) for (let u = z.a; u < z.b; u++) { const i = (u - z.a) % 8; if (i % 4 === 1) m.pon('bom', u, EX.map(([s, q]) => [s, 'Bombo 1', q])); if (i % 4 === 3) { m.quita('bom', u, 6, 16); } }
  }
  // ---- el bajo tocado: dice, contesta, repite y camina hacia lo que viene
  if (tocado) { const sube = E('vid.sube', [0, 1]), OT = E('vid.baj', c.BAJOH.filter((q) => q !== c.BF && q.length > 1), { f: (z) => c.BAJOH.indexOf(z) }); for (const id of ['baj', 'sub']) w.T[id].cl = w.T[id].cl.filter((r) => { const z = G.esc(r.at / 4); return z.baj !== 'fig'; });
    for (const z of S) if (z.baj === 'fig') for (let u = z.a; u < z.b; u++) { const i = (u - z.a) % 8, F = z.gr === 'otra' || (z.c >= 16 && u >= z.a + 8 && i < 4) ? OT : c.BF, L = c.compas(F, u), r = raiz(u * 4 + .05), sg = raiz(Math.min(u + 1, G.fin - .1) * 4 + .05), Q = V.bajo(L, u === z.b - 1 && z.fin ? 'calla' : ['', 'fantasma', '', 'llega', '', 'llega', 'fantasma', 'camina'][i], r, sg, key, (u >> 2) % 2 === sube); Q.forEach((q, j) => { if (Q[j + 1]) q[2] = Math.min(q[2], Q[j + 1][0] - q[0]); }); G.not('baj', u, 1, Q); G.not('sub', u, 1, Q.filter((q) => q[2] > 2)); } }
  // ---- otro músico de la sesión: en «la otra cara» se turnan, en las vueltas contesta
  const inv = invitado(c, S, fx, -23); if (inv) for (const z of S) { if (c.HI && !z.inv) continue; if (z.gr === 'otra' && !tocado) for (let a = z.a + 4; a < z.b; a += 8) { const b = Math.min(a + 4, z.b); G.calla((id) => id === 'aco', a * 4, b * 4); for (let t = a; t < b; t += 2) inv.toca(t * 4, 8, 0); } else if ((z.gr === 'corta' || z.gr === 'entera' || z.gr === 'otra') && z.bat) for (let a = z.a + 2; a < z.b; a += 4) inv.toca(a * 4 + 4, (a - z.a) % 8 === 6 ? 4 : 3.5, 4); else if (z.gr === 'lejos' && z.c >= 12) for (let a = z.a + 6; a < z.b; a += 8) inv.toca(a * 4, 8, 0); }
  turno(c, cuerpo.filter((z, i) => i && z.c >= 8), .2, -32);
  // ---- el filtro se mueve despacio, como una mano en el botón
  { const L = [[0, .5]]; for (const z of S) if (z.gr && z.gr !== 'lejos' && z.c >= 8) for (let a = z.a; a < z.b; a += 8) { const b = Math.min(a + 8, z.b); L.push([a + .01, .45], [a + (b - a) * .6, .52], [b, .5]); } w.au('aco', 'cut', L); }
  // ---- cada ocho compases pasa algo, y nunca lo mismo dos veces seguidas
  const Q = [(b) => G.calla((id) => id === 'bom' || id === 'bo2' || id === 'sub' || id === 'baj', b - 1, b), (b) => G.calla((id, t) => t.gr === 'mus', b - 2, b), (b) => G.calla((id, t) => t.gr !== 'mus', b - .5, b), (b) => G.calla((id, t) => t.gr === 'mus' || t.gr === 'bajo', b - 1, b)]; let k = Math.floor(R() * 4); for (const z of cuerpo) for (let u = z.a + 8; u < z.b; u += 8) Q[k++ % 4](u * 4);
};

V.house = (c) => {
  const { w, G, S, E, RP, gb, qt, top, fx, x } = c, m = manos(w), R = RP('vid'), cuerpo = S.filter((z) => z.bat && z.bat !== 'brisa'), todo = S.filter((z) => z.bat === 'todo');
  // ---- el bombo y las palmas: uno de más, uno de menos y un remate corto
  const EX = E('vid.bom', [[[14, .62]], [[7, .5]], [[10, .6]], [[15, .55], [11, .4]]], { f: (z, i) => i }), pal = c.pal; let k = Math.floor(R() * 3);
  for (const z of cuerpo) for (let u = z.a; u < z.b; u++) { const i = (u - z.a) % 8; if (i === 3) m.pon('bom', u, ((u - z.a) >> 3) % 2 ? [[EX[0][0] === 7 ? 10 : 7, 'Bombo 1', .5]] : EX.map(([s, v]) => [s, 'Bombo 1', v])); if (i === 5 && ((u - z.a) >> 3) % 2) m.pon('bom', u, [[14, 'Bombo 1', .5]]); if (i === 7 && u < z.b - 1) { if (k++ % 3 === 0) { m.quita('bom', u, 11, 16); m.quita('bo2', u, 11, 16); } else if (k % 3 === 1) m.pon('bom', u, [[10, 'Bombo 1', .6], [15, 'Bombo 1', .5]]); else { m.quita('bom', u, 7, 12); m.quita('bo2', u, 7, 12); } }
    if (z.bat === 'todo') { if (i === 3) m.pon('caj', u, [[15, pal, .34]]); if (i === 7) m.pon('caj', u, k % 2 ? [[7, pal, .36], [14, pal, .46], [15, pal, .3]] : [[9, pal, .34], [15, pal, .42]]); } }
  // ---- los platos cambian de mano entre partes, y se callan un momento al final de cada frase
  const L2 = top.filter((z) => z.id !== qt), q2 = L2.length ? E('vid.tops', L2, { f: (z) => z.id, peso: (z) => qt !== 'nada' && B.es(qt).p.id === z.p.id ? 2 : 1 }) : null;
  if (q2) { const g = qt !== 'nada' ? N.clamp(B.es(qt).lu - q2.lu, -5, 5) : 0; w.pista('to2', 'Platos, la otra toma', null, 2, qt === 'nada' ? -27 : -24, { gr: 'pla', fx: { hp: 260, mi: 1, hi: -2.5, sp: .3, es: .4, pu: .15 }, pan: .06 }); todo.forEach((z, n) => { for (let a = z.a; a < z.b; a += 4) { const j = (a - z.a) / 4, b = Math.min(a + 4, z.b), si = qt === 'nada' ? n || j % 2 : j % 4 === 3 || (n % 2 && j % 4 !== 1); if (!si) continue; if (qt !== 'nada') G.calla((id) => id === 'top', a * 4, b * 4); for (let t = a * 4; t < b * 4 - .1; t += q2.b) G.aud('to2', q2.id, t, Math.min(q2.b, b * 4 - t), 0, { modo: 'cinta', g }); } }); }
  for (const z of cuerpo) for (let u = z.a; u < z.b; u++) { const i = (u - z.a) % 8; if (i === 3) { m.quita('abi', u, 9, 12); if (w.T.abi) m.pon('abi', u, [[15, 'Abierto', .5]]); } if (i === 5) m.quita('hat', u, 0, 4); if (i === 7) { G.calla((id) => ['top', 'to2', 'hat', 'abi'].includes(id), u * 4 + (k++ % 2 ? 2 : 3), u * 4 + 4); } } m.fuerza('hat', (u) => [1, .88, 1.06, .94][u % 4]);
  // ---- unos timbales graves que hablan con el bajo, y otra percusión que se turna
  const TM = E('vid.tom', [['......1.....2...', '......1...2..2..'], ['...1......2.....', '...1......2..1.2'], ['..........1..2..', '..1.......1..2.2']], { f: (z, i) => i }); w.pista('tim', 'Timbales graves', K('909'), 4, -27.5, { gr: 'pla', fx: { hp: 70, hi: -5, sp: .2, rv: .14, rt: 'cuarto', es: .3 }, pan: .18 }); todo.forEach((z, n) => { if (z.c < 12 && !n) return; for (let a = z.a + (n ? 0 : 8); a < z.b; a += 4) { const p = (q) => { const t = TM[0] + TM[0] + TM[0] + TM[1]; return [...t].map((h) => h === q ? (q === '1' ? 'o' : 'x') : '.').join(''); }; if (((a - z.a) / 4) % 4 !== 2) G.gol('tim', a, Math.min(4, z.b - a), { 'Tom 1': p('1'), 'Tom 2': p('2') }); } });
  turno(c, todo.filter((z) => z.c >= 16), .16, -31);
  // ---- otro músico de la misma sesión, si lo hay
  if (gb) { const inv = invitado(c, S, fx, -24); if (inv) for (const z of S) if (z.ac === 'todo') for (let a = z.a + 4; a < z.b; a += 8) for (let t = a * 4, b = Math.min(a + 4, z.b) * 4; t < b - .1; t += inv.s.b) inv.toca(t, Math.min(inv.s.b, b - t), 0); }
  // ---- el filtro sube y baja con las frases
  { const L = [[0, .5]]; let n = 0; for (const z of S) if (z.ac === 'todo') for (let a = z.a; a < z.b; a += 8) { const b = Math.min(a + 8, z.b), F = [[.44, .52], [.5, .43], [.42, .5], [.52, .46]][n++ % 4]; L.push([a + .01, F[0]], [b, F[1]]); } w.au('aco', 'cut', L); if (w.T.ac2) w.au('ac2', 'cut', L); }
};
})();
