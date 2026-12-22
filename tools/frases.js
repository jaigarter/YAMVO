#!/usr/bin/env node
/* Toca y graba las frases de bank/frases.js: familias de piano, bajo, cuerdas y melodía que comparten tono y acordes,
   más la cosecha de tools/cosecha.py. Uso: frases.js <carpeta vcsl> <carpeta sfzinstruments> <carpeta cosecha> [filtro] */
const fs = require('fs'), path = require('path'), { fork } = require('child_process'), T = require('./dsp90.js');
const { SR, eq, scale, peak, mix, tape, comp, sampler, wetp, trem, phaser, leslie, sat, read, onset, mp3, rng, at } = T, [, , VC, SF, HAR] = process.argv, OUT = path.join(__dirname, '../bank');
global.window = global; for (const f of ['../bank/index.js', '../bank/packs.js', '../js/data.js', '../js/producer.js']) require(f); const D = Y.data;

// ---------- Instrumentos: los del banco y, para los teclados, las grabaciones enteras con varias fuerzas ----------
const Q = {}, NT = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }, num = s => { const m = s.match(/^([A-G]#?)(-?\d)$/); return 12 * (+m[2] + 1) + NT[m[1]]; };
const files = (d, re, f) => { const by = {}; for (const x of fs.readdirSync(d)) { const m = x.match(re); if (m) { const [n, v] = f(m); (by[v] ||= []).push([n, d + '/' + x]); } } return by; };
const LAY = {
  steinway: () => files(VC + '/Chordophones/Zithers/Grand Piano, Steinway B/Sus', /_([A-G]#?\d)_vl(\d)_rr1\.wav$/, m => [num(m[1]), +m[2]]),
  knight: () => files(VC + '/Chordophones/Zithers/Upright Piano, Knight/Sustains', /_vl(\d)_rr1_([A-G]#?-?\d)\.wav$/, m => [num(m[2]), +m[1]]),
  rhodes: () => files(SF + '/jlearman.jrhodes3d/jRhodes3d-st', /^A_(\d+)__\S+_(\d)-ST/, m => [+m[1], +m[2]]),
};
function bank(id) { // zonas de un instrumento del banco
  if (Q[id]) return Q[id]; const r = Y.BANK.inst.find(x => x[0] === id), b = fs.readFileSync(`${OUT}/${id}.mp3`); if (!r) throw new Error('sin ' + id);
  return (Q[id] = { g: r[4].g || 1, z: r[5].map(([m, o, l]) => { const t = `/tmp/fr-${process.pid}-${id}.mp3`; fs.writeFileSync(t, b.subarray(o, o + l)); const s = onset(read(t), .02, 24); fs.unlinkSync(t); return [m, s]; }) });
}
function layered(id) { // capas de fuerza; cada nota se lee cuando hace falta
  if (Q['*' + id]) return Q['*' + id]; const by = LAY[id](), vs = Object.keys(by).map(Number).sort((a, b) => a - b); if (!vs.length) throw new Error('sin capas ' + id); const C = {};
  return (Q['*' + id] = { get(m, v) { const L = by[vs[Math.min(vs.length - 1, Math.max(0, Math.round((v - .25) / .75 * (vs.length - 1))))]], z = L.reduce((a, b) => (Math.abs(b[0] - m) < Math.abs(a[0] - m) ? b : a)); return [z[0], C[z[1]] ||= (() => { const s = onset(read(z[1]), .008, 30).map(c => c.slice(0, SR * 6)); let e = 0; const n = SR * .4 | 0; for (const c of s) for (let i = 0; i < n; i++) e += (c[i] || 0) ** 2; return scale(s, .14 / Math.sqrt(e / n / s.length + 1e-9)); })()]; } });
}
// Toca una lista de notas {s, l, m, v} en semicorcheas y devuelve cuatro compases exactos; la cola del final cae al principio
function perform(K, ev, inst, { rel = .12, roll = .006, late = 0, drift = 0 } = {}) {
  const N = K.N, big = N * 2, o = [new Float32Array(big), new Float32Array(big)], r = rng(K.seed * 31 + inst.length * 7 + ev.length), raw = inst[0] === '*', B = raw ? layered(inst.slice(1)) : bank(inst);
  const groups = {}; for (const e of ev) (groups[e.s] ||= []).push(e);
  for (const s in groups) {
    const G = groups[s].sort((a, b) => a.m - b.m), hum = (r() - .5) * .008 + late;
    G.forEach((e, j) => {
      const [zm, z] = raw ? B.get(e.m, e.v) : B.z.reduce((a, b) => (Math.abs(b[0] - e.m) < Math.abs(a[0] - e.m) ? b : a)), rt = 2 ** ((e.m - zm + (r() - .5) * drift) / 12);
      const st = e.s, t0 = Math.max(0, ((st + (st % 2 ? (K.sw - .5) * 2 : 0)) * K.sd + hum + j * roll * (.6 + r() * .8)) * SR | 0), dur = Math.max(.05, e.l * K.sd * (e.stac || .96)) * SR, R = (e.rel || rel) * SR, g = (raw ? 1 : B.g * .5) * e.v ** 1.35 * (.94 + r() * .12);
      for (let c = 0; c < 2; c++) { const x = z[c] || z[0]; for (let i = 0; i < dur + R * 5 && t0 + i < big; i++) { const p = i * rt; if (p >= x.length - 1) break; o[c][t0 + i] += at(x, p) * g * (i < dur ? 1 : Math.exp(-(i - dur) / R)); } }
    });
  }
  return o;
}
const wrap = (K, s) => s.map(c => { const o = c.slice(0, K.N); for (let i = K.N; i < c.length; i++) o[i % K.N] += c[i]; return o; });
// Los efectos con cola se pasan sobre dos vueltas y se guarda la segunda, para que el empalme no se note
const fx = (K, s, f) => { const n = K.N, d = wrap(K, s), two = d.map(c => { const o = new Float32Array(n * 2); o.set(c); o.set(c, n); return o; }); return f(two).map(c => { const y = c.slice(n, 2 * n), e = 700; for (let i = 0; i < e; i++) { const q = i / e * Math.PI / 2; y[n - e + i] = y[n - e + i] * Math.cos(q) + c[n - e + i] * Math.sin(q); } return y; }); }; // y el final se funde con lo que había antes del principio

// ---------- Escritura ----------
const VV = { X: 1, x: .8, o: .5 };
// 'X--x' → notas; si cae en las dos últimas semicorcheas del compás, ya toca el acorde que viene
const hits = p => { const out = []; [...p].forEach((c, i) => { if (VV[c]) out.push({ s: i, l: 1, v: VV[c] }); else if (c === '-' && out.length) out.at(-1).l++; }); return out; };
const four = (K, L) => { const a = K.pick(L), b = K.r() < .55 ? a : K.pick(L), A = a.length < 32 ? a + a : a, Bb = b.length < 32 ? b + b : b; return hits(A + (b === a ? A.slice(0, 24) + K.pick(L).padEnd(32, '.').slice(8, 16) : Bb)); };
const barOf = (s, push = 14) => ((s >> 4) + (s % 16 >= push ? 1 : 0)) % 4;
const PIANO = ['X--x--X---x--x--X--x--X---x-x-x-', 'x-x--x-X--x-x---x-x--x-X--X--x--', '..X-..X-x--X--x-..X-..X-x--X-x-x', 'X---..x-X--x--X-..x-X---x--x--X-', 'X-.X-.X-.X-.X-X-X-.X-.X-.X-.x-X-', '..x-..x-..x-..x-..x-..x-..x-x-x-', 'X--X---x--x-X---X--X---x--x-x-X-', 'X--x--x-X--x--x-X--x--x-X-x-x-x-', '..X---x-..X--x--..X---x-..X-x-x-'];
const IZQ = ['X-----x-X-----..', 'X--x--X-....X-x-', 'X-------x---x---', '................', 'X---X---X---X---', 'X-....x-..x-....'];
const DEEP = ['X---------..x-..X-----x-....x---', 'X-----------x-x-X---------x-....', '..X-------x-....X-------..x---x-', 'X--x--------....X--x----..x-x---', '....X-------x-......X-----x-..x-', 'X-------....x---..x-----X-------'];
const CORTO = ['X..x......x..x..', '..x..x....x.x...', 'X--.x.....X-....', '...x..x...x..x..', 'x.x...X-..x...x.', '....X-..x...X-..', 'X..X..X...X.X...', '..x...x.X-....x.'];
const ORG = ['X-.x-.X-..x-.x-.', '..x-..x-..x-..x-', 'X--.x--.x-..x---', 'x-.x-.x-x-.x-.x-', 'X-..X-..x-X-..x-', '..X-.x-...X-.xx-'];
const GTR = ['x.xox.xox.xxx.xo', '..xo..xo..xo.xxo', 'x..xo.x.x..xo.xx', 'xoxxoxxoxoxxoxxo', '....x.o.....xoxo'], LARGO = ['X---------------'.repeat(2), 'X---------------X---------x-----', 'X-------------x-X-----------x---'], STAB = ['X.....X.......X.....X...X.......', '....X-......X-......X-..X-X-....', 'X-..........X.X.X-..........X-..', '......X---......X.X.....X---....'];
const voice = (K, i) => D.voicings(K)[i], tones = (K, i) => D.tones(K, K.chords[i]);
function chordsOf(K, H, { oct = 0, thin = 0, top = 0, stac } = {}) { return H.flatMap(h => { const v = voice(K, barOf(h.s)), L = thin ? v.slice(-thin) : v; return [...L, ...(top ? [L.at(-1) - 12 + 24 * (top - 1)] : [])].map(m => ({ ...h, m: m + 12 * oct, v: h.v * (m === L.at(-1) ? 1 : .86), stac })); }); }
const left = K => { const p = K.pick(IZQ); return hits(p.repeat(4)).flatMap(h => { const m = 36 + (K.key + K.chords[barOf(h.s)]) % 12; return [{ ...h, m, v: h.v * .8 }, ...(h.v > .9 ? [{ ...h, m: m + 12, v: h.v * .55 }] : [])]; }); };
// Adornos: notas cortas del acorde o de la escala encima, donde el acorde respira
function licks(K, ev, dens = .5) {
  const busy = new Set(ev.map(e => e.s)), sc = D.PENTA.map(x => (K.key + x) % 12), up = Array.from({ length: 22 }, (_, i) => 70 + i).filter(m => sc.includes(m % 12)), out = []; let i = 3 + (K.r() * 3 | 0);
  for (const b of [1, 3]) if (K.r() < .5 + dens) { const st = b * 16 + K.pick([6, 8, 9, 10]), n = 3 + (K.r() * 3 | 0); for (let j = 0, s = st; j < n && s < b * 16 + 16; j++, s += K.pick([1, 1, 2, 2, 3])) { i = Math.max(0, Math.min(up.length - 1, i + K.pick([-2, -1, -1, 1, 1, 2]))); if (!busy.has(s)) out.push({ s, l: K.pick([1, 2, 3]), m: up[i], v: .5 + K.r() * .3 }); } }
  return out;
}
const bassline = (K, st) => { const L = D.SCENES[st].bass, two = i => D.parseNotes(L[i % L.length]), a = K.r() * L.length | 0, b = K.r() < .6 ? a : a + 1; return [...two(a), ...two(b).map(n => ({ ...n, s: n.s + 32 }))].map(n => ({ s: n.s, l: n.l, m: D.bassMidi(K, K.chords[(n.s >> 4) % 4], n.r), v: .8 + K.r() * .2 })); };
const tune = (K, o = {}) => { const a = Y.producer.hook(K, o), b = Y.producer.hook(K, { ...o, first: a }); return [...a, ...b.map(n => ({ ...n, s: n.s + 32 }))].map(n => ({ s: n.s, l: n.l, m: D.leadMidi(K, n.r), v: .75 + K.r() * .25 })); };
const arp = K => { const p = K.pick(['x.x.x.x.x.x.x.x.', 'x..x..x..x..x.x.', '..x.x.x...x.x.x.', 'x.xx.x.xx.x.xx.x', 'xxxxxxxxxxxxxxxx', 'x..x..x.x..x..x.']), how = K.pick([1, 3, 5, -1]); let n = 0; return hits(p.repeat(4)).map(h => { const v = voice(K, h.s >> 4), u = [...v, ...v.map(x => x + 12)]; return { ...h, m: u[(((n++ * how) % u.length) + u.length) % u.length], v: h.v * (h.s % 4 ? .75 : 1) }; }); };
const strings = K => { const L = hits(K.pick(LARGO) + K.pick(LARGO)), up = chordsOf(K, L, { oct: 0 }), t = L.map(h => ({ ...h, m: 72 + tones(K, barOf(h.s)).map(x => (x + 0) % 12).sort((a, b) => a - b)[K.r() * 3 | 0], v: h.v * .7 })); return [...up.map(e => ({ ...e, stac: 1 })), ...t]; };
const run = K => { const sc = D.DEG.filter(x => x !== 1).map(x => (K.key + x) % 12), up = Array.from({ length: 26 }, (_, i) => 60 + i).filter(m => sc.includes(m % 12)); return Array.from({ length: 6 }, (_, i) => ({ s: 58 + i, l: 1, m: up[i + 4], v: .5 + i * .07 })); };

// ---------- Cada parte: [papel, carpeta, nombre, descripción, función] ----------
const vin = (K, s, d = 1) => { const r = rng(K.seed + 5); s = tape(sampler(s, { rate: 29000, bits: 12, lp: 11000 }), { drive: 1.5, wow: .28 * d, lp: 9000 }); const p = peak(s); for (let k = 0; k < s[0].length / SR * 9 * d; k++) { const i = r() * (s[0].length - 60) | 0, a = r() ** 5 * .11 * p, n = 4 + r() * 20 | 0, c = r() * 2 | 0; for (let j = 0; j < n; j++) s[c][i + j] += (r() - .5) * a * (1 - j / n) * 2; } return s; };
const PF = {
  italo: s => { eq(s, 'hp', 85); eq(s, 'pk', 420, .8, -3); eq(s, 'pk', 2500, .7, 4.5); eq(s, 'hs', 6500, .7, 4); return wetp(sampler(sat(comp(s, { th: -20, ratio: 4, att: .003, rel: .16 }), 1.7), { rate: 32000, bits: 13, lp: 13500 }), .13, { secs: 1.5 }); },
  sala: s => { eq(s, 'hp', 50); eq(s, 'pk', 300, .8, -1.5); eq(s, 'hs', 5000, .7, 2); return wetp(comp(s, { th: -16, ratio: 2.5, att: .012 }), .12, { secs: 1.7 }); },
  casa: s => { eq(s, 'hp', 60); eq(s, 'pk', 1500, .8, 2); return wetp(tape(comp(s, { th: -16, ratio: 3 }), { drive: 1.5, wow: .4, lp: 8500 }), .1, { secs: 1 }); },
  humo: s => { eq(s, 'hp', 55); return wetp(trem(tape(comp(s, { th: -14, ratio: 2.5 }), { drive: 1.35, wow: .1 }), 4.6, .32), .13, { secs: 1.7 }); },
  fase: s => { eq(s, 'hp', 70); return wetp(phaser(comp(s, { th: -14, ratio: 3 })), .15, { secs: 1.8 }); },
  seco: s => { eq(s, 'hp', 60); return comp(tape(s, { drive: 1.6, wow: .08, lp: 12000 }), { th: -14, ratio: 3 }); },
};
const keys = (inst, n, d, f, wr, o) => ['acordes', /Rhodes|Wurli|Pianet|CP-80|Cristal/.test(n) ? 'Rhodes y Wurli' : 'Piano', n, d, K => fx(K, perform(K, wr(K), inst, o), f)];
const big = K => [...chordsOf(K, four(K, PIANO), { top: K.r() < .6 ? 1 : 2, stac: .9 }), ...left(K)], soft = K => { const e = chordsOf(K, four(K, DEEP)); return [...e, ...licks(K, e)]; }, chop = K => chordsOf(K, four(K, CORTO), { stac: .8 });
const church = K => { const e = chordsOf(K, four(K, DEEP), { top: 2 }); return [...e, ...left(K), ...licks(K, e, .9), ...hits('..............oo'.repeat(4)).map((h, i) => ({ ...h, m: voice(K, barOf(h.s, 13)).at(-1) - (i % 2 ? 0 : 2), v: .4 }))]; };
const PARTS = {
  pItalo: keys('*steinway', 'Piano', 'Steinway a dos manos, el de los clubes italianos', PF.italo, big), pSala: keys('*steinway', 'Piano', 'Steinway a dos manos, limpio y con sala', PF.sala, big), pGospel: keys('*steinway', 'Piano de iglesia', 'Steinway, acordes largos y adornos', PF.sala, church),
  pBar: keys('*knight', 'Piano del bar', 'vertical Knight, un poco cansado', PF.casa, big), pNoche: keys('*knight', 'Piano de madrugada', 'vertical, lento, con respuestas', PF.casa, soft), pCorte: keys('*steinway', 'Piano cortado', 'golpes cortos de Steinway, garage', PF.italo, chop), pVinilo: ['acordes', 'Piano', 'Piano de disco', 'Steinway sacado de un vinilo', K => vin(K, fx(K, perform(K, big(K), '*steinway'), PF.sala))],
  rHumo: keys('*rhodes', 'Rhodes', 'Mark I de 1977, acordes y adornos', PF.humo, soft), rFase: keys('*rhodes', 'Rhodes con fase', 'Mark I girando despacio', PF.fase, soft), rSeco: keys('*rhodes', 'Rhodes con mordisco', 'Mark I tocado fuerte y corto', PF.seco, chop), wurli: keys('wurli', 'Wurli', 'Wurlitzer EP200 áspero', s => comp(s, { th: -14, ratio: 3 }), K => (K.r() < .5 ? soft(K) : chop(K))), cp80: keys('cp80', 'CP-80', 'el piano de gira de los 80', s => comp(s, { th: -14, ratio: 3 }), big), pianet: keys('pianet', 'Pianet', 'Hohner con goma, funk seco', PF.seco, chop), cristal: keys('cristal', 'Cristal FM', 'eléctrico digital, balada en la pista', s => wetp(s, .14, { secs: 1.8 }), soft),
  oGarage: ['acordes', 'Órgano', 'Órgano de Jersey', 'percutido y corto', K => fx(K, perform(K, chordsOf(K, four(K, ORG), { stac: .75 }), 'jersey', { rel: .05, roll: .002 }), s => wetp(comp(s, { th: -14, ratio: 3 }), .08, { secs: .9 }))], oHammond: ['acordes', 'Órgano', 'Hammond de barrio', 'altavoz girando, con adornos', K => { const e = chordsOf(K, four(K, K.r() < .5 ? DEEP : ORG)); return fx(K, perform(K, [...e, ...licks(K, e)], 'barras', { rel: .06, roll: .003 }), s => wetp(s, .1, { secs: 1.4 })); }], oLargo: ['colchon', 'Órgano', 'Órgano a media luz', 'Hammond largo, giro lento', K => fx(K, perform(K, strings(K), 'barrasluz', { rel: .12 }), s => wetp(s, .14, { secs: 1.8 }))],
  cDetroit: ['colchon', 'Cuerdas', 'Cuerdas de Detroit', 'máquina de cuerdas, dos voces', K => fx(K, perform(K, strings(K), 'solina', { rel: .3 }), s => wetp(s, .16, { secs: 2.2 }))], cDisco: ['colchon', 'Cuerdas', 'Cuerdas de disco', 'golpes y una escalera al final', K => fx(K, perform(K, [...chordsOf(K, four(K, STAB), { oct: 1, thin: 3 }), ...run(K)], 'solina', { rel: .12 }), s => wetp(eq(s, 'pk', 2800, .7, 3), .16, { secs: 1.6 }))], cJuno: ['colchon', 'Cuerdas', 'Colchón de Juno', 'respira despacio', K => fx(K, perform(K, strings(K), 'juno', { rel: .4 }), s => wetp(s, .14, { secs: 2.2 }))], cAlba: ['colchon', 'Cuerdas', 'Alba', 'aire de sueño italiano', K => fx(K, perform(K, strings(K), 'alba', { rel: .5 }), s => wetp(s, .16, { secs: 2.4 }))], cCoro: ['colchon', 'Cuerdas', 'Coro de cinta', 'voces lejanas', K => fx(K, perform(K, strings(K), 'coro', { rel: .4 }), s => wetp(s, .16, { secs: 2.4 }))],
  gWah: ['acordes', 'Guitarra', 'Guitarra callada', 'wah cortita, semicorcheas', K => fx(K, perform(K, chordsOf(K, four(K, GTR), { thin: 2, stac: .7 }), 'muteada', { rel: .04, roll: .004 }), s => comp(phaser(s, .5, .5), { th: -14, ratio: 3 }))],
  bOrgano: ['bajo', 'Bajo', 'Bajo de órgano', 'percutido, Newark', K => fx(K, perform(K, bassline(K, 'jersey'), 'organo90', { rel: .035 }), s => comp(s, { th: -12, ratio: 3 }))], bFM: ['bajo', 'Bajo', 'Bajo FM', 'zapatilla de Nueva York', K => fx(K, perform(K, bassline(K, 'rimini'), 'zapatilla', { rel: .035 }), s => comp(s, { th: -12, ratio: 3 }))], bTraste: ['bajo', 'Bajo', 'Bajo sin trastes', 'canta y resbala', K => fx(K, perform(K, bassline(K, 'azotea'), 'traste', { rel: .07 }), s => comp(s, { th: -12, ratio: 3 }))], bWarp: ['bajo', 'Bajo', 'Bajo warp', 'speed garage, se dobla', K => fx(K, perform(K, bassline(K, 'domingo'), 'warp', { rel: .04 }), s => comp(s, { th: -12, ratio: 3 }))], bPirata: ['bajo', 'Bajo', 'Bajo pirata', '2-step de Londres', K => fx(K, perform(K, bassline(K, 'pirata'), 'pirata', { rel: .045 }), s => comp(s, { th: -12, ratio: 3 }))], bSE: ['bajo', 'Bajo', 'Bajo SE-1', 'analógico de verdad', K => fx(K, perform(K, bassline(K, K.pick(['detroit', 'filtro', 'chicago'])), K.pick(['se02', 'se10', 'se16']), { rel: .045 }), s => comp(s, { th: -12, ratio: 3 }))], bSub: ['bajo', 'Bajo', 'Bajo de dub', 'subgrave con cuerpo', K => fx(K, perform(K, bassline(K, 'niebla'), 'nueva', { rel: .06 }), s => comp(s, { th: -12, ratio: 3 }))], bAcido: ['bajo', 'Bajo', 'Bajo ácido', 'chilla poco a poco', K => fx(K, perform(K, bassline(K, 'chicago'), 'acido', { rel: .03 }), s => comp(s, { th: -12, ratio: 3 }))],
  mSaxo: ['melodia', 'Vientos', 'Saxo', 'saxello grabado, frase con respuesta', K => fx(K, perform(K, tune(K), 'saxolargo', { rel: .1, drift: .06 }), s => wetp(tape(s, { drive: 1.3, wow: .1 }), .2, { secs: 1.9 }))], mFlauta: ['melodia', 'Vientos', 'Flauta', 'madera y aire', K => fx(K, perform(K, tune(K), 'flauta', { rel: .09, drift: .05 }), s => wetp(s, .22, { secs: 2 }))], mVibra: ['melodia', 'Vientos', 'Vibráfono', 'mazas blandas, jazz tarde', K => fx(K, perform(K, tune(K), 'vibra', { rel: .4 }), s => wetp(trem(s, 5, .25), .18, { secs: 2 }))], mMarimba: ['arpegio', 'Arpegios', 'Marimba', 'madera húmeda que da vueltas', K => fx(K, perform(K, arp(K), 'marimba', { rel: .2 }), s => wetp(s, .16, { secs: 1.5 }))], mKalimba: ['arpegio', 'Arpegios', 'Kalimba', 'metal de Kenia', K => fx(K, perform(K, arp(K), 'kalimba', { rel: .25 }), s => wetp(s, .2, { secs: 1.8 }))], mArpa: ['arpegio', 'Arpegios', 'Arpa', 'cuerda pellizcada de verdad', K => fx(K, perform(K, arp(K), 'arpa', { rel: .35 }), s => wetp(s, .2, { secs: 2 }))], mPluck: ['arpegio', 'Arpegios', 'Secuencia', 'analógica, con chispa', K => fx(K, perform(K, arp(K), 'pluck', { rel: .06 }), s => wetp(s, .2, { secs: 1.8 }))], mCampana: ['melodia', 'Arpegios', 'Campanas', 'FM con cola fría', K => fx(K, perform(K, tune(K, { sparse: true }), 'campana', { rel: .3 }), s => wetp(s, .24, { secs: 2.4 }))],
};
// Un «disco» entero: varias partes juntas, prensadas, giradas y con polvo. Para filtrarlo y montar encima
const record = (n, d, L) => ['disco', 'Discos', n, d, K => { const g = { bajo: .8, acordes: .85, colchon: .5, arpegio: .45, melodia: .5 }, s = [new Float32Array(K.N), new Float32Array(K.N)]; for (const p of L) { const x = scale2(PARTS[p][4](K)); s.forEach((c, k) => mix(c, x[k], g[PARTS[p][0]])); } eq(s, 'hp', 45); return fx(K, s, x => vin(K, comp(x, { th: -14, ratio: 3, att: .02 }), 1.4)); }];
const scale2 = s => { let e = 0; for (const c of s) for (const v of c) e += v * v; return scale(s, .12 / Math.sqrt(e / s[0].length / 2 + 1e-9)); };
Object.assign(PARTS, { dSoul: record('Disco de soul', 'piano, cuerdas y bajo, prensado y con polvo', ['pSala', 'cDisco', 'bTraste']), dBar: record('Disco de bar', 'Rhodes, flauta y bajo, prensado y con polvo', ['rHumo', 'mFlauta', 'bTraste']), dFunk: record('Disco de funk', 'guitarra, Wurli y cuerdas, prensado y con polvo', ['gWah', 'wurli', 'cDisco', 'bSE']), dNoche: record('Disco de noche', 'vertical, vibráfono y cuerdas, prensado y con polvo', ['pNoche', 'mVibra', 'cDetroit']) });

// ---------- Familias: [id, nombre, tono, tempo, swing, acordes, partes] ----------
const FAM = [
  ['rimini', 'Rímini', 5, 122, .54, [8, 10, 0, 0], 'pItalo cAlba bFM mSaxo mArpa dSoul'], ['ancona', 'Ancona', 0, 123, .54, [0, 8, 3, 10], 'pItalo pVinilo cDisco bFM mVibra'], ['pescara', 'Pescara', 9, 121, .55, [5, 10, 3, 8], 'pSala cAlba bTraste mFlauta mArpa'], ['napoles', 'Nápoles', 7, 124, .54, [0, 3, 10, 5], 'pItalo cJuno bFM mSaxo mPluck'], ['bari', 'Bari', 2, 122, .55, [8, 7, 0, 0], 'pItalo oHammond bOrgano mCampana'],
  ['newark', 'Newark', 5, 124, .59, [0, 0, 5, 7], 'oGarage pCorte bOrgano mVibra cDetroit'], ['elizabeth', 'Elizabeth', 10, 123, .6, [0, 10, 8, 7], 'pGospel oHammond bOrgano mSaxo'], ['camden', 'Camden', 3, 122, .59, [5, 7, 0, 0], 'oGarage pBar bOrgano cDisco dSoul'], ['trenton', 'Trenton', 8, 125, .6, [0, 5, 8, 10], 'pGospel oGarage bFM mSaxo'], ['hoboken', 'Hoboken', 1, 122, .58, [8, 10, 5, 0], 'cp80 oHammond bOrgano mVibra'],
  ['bronx', 'El Bronx', 7, 122, .57, [0, 5, 0, 7], 'rHumo gWah bTraste mFlauta dBar'], ['harlem', 'Harlem', 0, 121, .58, [5, 10, 3, 8], 'rSeco pNoche bTraste mSaxo cDetroit'], ['queens', 'Queens', 9, 123, .57, [0, 8, 5, 7], 'wurli gWah bSE mVibra dFunk'], ['bushwick', 'Bushwick', 4, 122, .57, [0, 10, 5, 5], 'rFase oLargo bTraste mKalimba'], ['staten', 'Staten Island', 2, 124, .57, [3, 10, 0, 5], 'cristal cJuno bFM mFlauta'],
  ['wabash', 'Wabash', 0, 122, .54, [0, 0, 8, 10], 'pBar bAcido cCoro mPluck'], ['cicero', 'Cicero', 5, 124, .54, [0, 3, 0, 10], 'pianet bSE mCampana cDetroit'], ['halsted', 'Halsted', 9, 123, .55, [8, 8, 10, 0], 'pVinilo bSE oHammond dNoche'],
  ['belle', 'Belle Isle', 4, 126, .52, [0, 8, 3, 5], 'cDetroit mPluck bSE rFase mCampana'], ['gratiot', 'Gratiot', 6, 125, .52, [0, 10, 3, 5], 'cJuno mArpa bSE rHumo'], ['dequindre', 'Dequindre', 1, 126, .53, [5, 0, 8, 10], 'cDetroit mMarimba bSE cp80'],
  ['peckham', 'Peckham', 5, 131, .62, [0, 8, 10, 7], 'rSeco bPirata mPluck cJuno'], ['brixton', 'Brixton', 7, 132, .62, [5, 7, 8, 7], 'pCorte bPirata mVibra cCoro'], ['bow', 'Bow', 10, 131, .63, [0, 5, 3, 10], 'wurli bPirata mKalimba cJuno'], ['camber', 'Camberwell', 0, 130, .62, [8, 7, 5, 7], 'cristal bPirata mFlauta cAlba'], ['elephant', 'Elephant', 2, 132, .6, [0, 0, 10, 8], 'oGarage bWarp cDisco pCorte'], ['vauxhall', 'Vauxhall', 4, 132, .6, [0, 7, 8, 10], 'pBar bWarp oGarage mSaxo'],
  ['neukolln', 'Neukölln', 9, 120, .54, [0, 0, 5, 5], 'rFase bSub mMarimba cCoro'], ['wedding', 'Wedding', 3, 121, .54, [0, 8, 0, 10], 'pNoche bSub oLargo mVibra'],
  ['pigalle', 'Pigalle', 7, 124, .56, [0, 3, 5, 10], 'dFunk gWah bSE cDisco wurli'], ['belleville', 'Belleville', 5, 123, .56, [8, 10, 7, 0], 'dSoul pVinilo cDisco bTraste gWah'], ['menil', 'Ménilmontant', 11, 125, .57, [5, 8, 0, 10], 'dBar rHumo cDisco bSE'],
  ['lisboa', 'Lisboa', 2, 121, .58, [5, 5, 0, 0], 'rHumo mFlauta bTraste mMarimba'], ['cadiz', 'Cádiz', 4, 122, .58, [0, 10, 8, 7], 'pNoche mArpa bTraste mSaxo'], ['oporto', 'Oporto', 6, 122, .57, [3, 5, 0, 10], 'pSala rFase bFM mKalimba dNoche'],
];
// La cosecha ya viene cortada; aquí solo se le da sitio. La percusión lenta se trocea por semicorcheas y se recoloca a 124
const rex = (s, bpm) => { const A = 15 / bpm * SR, B = 15 / 124 * SR, N = Math.round(B * 32), e = Math.round(.004 * SR), fo = Math.round(.018 * SR), L = Math.round(B) + fo; return s.map(c => { const o = new Float32Array(N); for (let i = 0; i < 32; i++) for (let j = -e; j < L; j++) { const g = (j < 0 ? 1 + j / e : 1) * (j > L - fo * 2 ? (L - j) / (fo * 2) : 1), q = Math.round(i * A) + j, d = (Math.round(i * B) + j + N) % N; o[d] += (c[(q + c.length) % c.length] || 0) * g; } return o; }); };
const HF = {
  guitarra: s => { eq(s, 'hp', 95); eq(s, 'pk', 220, .8, -2); eq(s, 'hs', 4500, .7, 2.5); return wetp(chorusLite(comp(s, { th: -18, ratio: 3.5, att: .006 })), .12, { secs: 1.4 }); },
  wah: s => { eq(s, 'hp', 150); eq(s, 'hs', 4000, .7, 3); return wetp(phaser(comp(sat(s, 1.5), { th: -20, ratio: 4, att: .004 }), .45, .7), .08, { secs: 1 }); },
  golpe: s => comp(s, { th: -14, ratio: 3, att: .012 }),
};
const chorusLite = s => { const m = s[0]; return [0, 1].map(k => m.map((v, i) => v * .8 + .35 * at(m, i - (9 + 2.2 * Math.sin(T.TAU * .37 * i / SR + k * 2.4)) * SR / 1000))); };
function harvest(h) { let s = read(`${HAR}/${h.id}.wav`); const row = [...h.row]; if (h.fx === 'rex') { s = HF.golpe(rex(s, row[2])); row[2] = 124; } else if (h.fx) s = fx({ N: s[0].length }, s, HF[h.fx]); return { s, row }; }
// De lo que siempre se queda corto en un pack: órganos, vientos, campanas y discos
const MAS = 'oHammond dBar mFlauta mArpa|oGarage mSaxo mKalimba|dSoul oLargo mVibra|dNoche mMarimba oHammond|mCampana oGarage dFunk|mSaxo oLargo mArpa|oHammond mFlauta dSoul'.split('|');
const J = []; FAM.forEach(([id, n, key, bpm, sw, chords, base], f) => [base, ...MAS[f % MAS.length].split(' ').filter(p => !base.split(' ').includes(p))].join(' ').split(' ').forEach((p, i) => J.push([`${id}-${p}`, () => {
  const [role, cat, nm, d, fn] = PARTS[p], seed = f * 101 + i * 13 + 7, r = rng(seed), sd = 15 / bpm, K = { style: 'jersey', key, bpm, sw, sd, chords, rich: !/^(pItalo|pCorte|oGarage|cp80)$/.test(p) || f % 3 === 0, N: Math.round(64 * sd * SR), seed, r, pick: a => a[r() * a.length | 0] }, keep = Math.random; Math.random = r; let s; try { s = fn(K); } finally { Math.random = keep; }
  return { s, row: [`${nm}, ${n}`, d, bpm, cat, { key, ch: chords, r: role, f: id }] };
}])));
if (HAR && fs.existsSync(HAR + '/cosecha.json')) for (const h of JSON.parse(fs.readFileSync(HAR + '/cosecha.json'))) J.push([h.id, () => harvest(h)]);

const loud = s => { const x = s.map(c => c.slice()); eq(x, 'hp', 60); eq(x, 'hs', 1800, .7, 4); let e = 0; for (const c of x) for (const v of c) e += v * v; return Math.sqrt(e / x[0].length / x.length); };
const top = (s, g) => { const K = .6; for (const c of s) for (let i = 0; i < c.length; i++) { const v = c[i] * g, a = Math.abs(v); c[i] = a < K ? v : Math.sign(v) * (K + .32 * Math.tanh((a - K) / .32)); } };
const sync = s => s.map(c => { const n = c.length, a = Math.round(.08 * SR), o = new Float32Array(a + n + 6000); o[a >> 1] = .95; o.set(c, a); for (let i = 0; i < 6000; i++) o[a + n + i] = c[i % n]; return o; });
function work(n) { const [id, fn] = J[n], { s, row } = fn(), low = row[4]?.r === 'bajo'; top(s, Math.min(6, (low ? .2 : row[4] ? .12 : .13) / loud(s))); { let e = 0; for (const c of s) for (const v of c) e += v * v; e = Math.sqrt(e / s[0].length / s.length); if (e > .25) scale(s, .25 / e); } fs.writeFileSync(`${OUT}/x-${id}.mp3`, mp3(sync(s), row[4]?.r ? 160 : 192)); return { id, row: [id, ...row.slice(0, 4), s[0].length, ...(row[4] ? [row[4]] : [])], pk: peak(s), l: loud(s) }; }
if (process.send) process.on('message', n => { try { process.send({ n, ...work(n) }); } catch (e) { process.send({ n, err: e.stack }); } });
else {
  const f = process.argv[5], idx = OUT + '/frases.json', old = f && fs.existsSync(idx) ? JSON.parse(fs.readFileSync(idx)) : {}, todo = J.map((_, i) => i).filter(i => !f || new RegExp(f).test(J[i][0])); let left = todo.length; console.log(left, 'frases');
  const end = () => { const L = J.filter(x => old[x[0]]).map(x => old[x[0]]); fs.writeFileSync(idx, JSON.stringify(old)); fs.writeFileSync(OUT + '/frases.js', '/* Generado por tools/frases.js */\nY.BANK.loop.push(\n' + L.map(x => JSON.stringify(x)).join(',\n') + ');\n'); };
  for (let k = 0; k < 4; k++) { const c = fork(__filename, process.argv.slice(2, 5)), go = () => (todo.length ? c.send(todo.shift()) : c.disconnect()); c.on('message', r => { if (r.err) console.log('ERROR', J[r.n][0], r.err.split('\n').slice(0, 3).join(' ')); else old[r.id] = r.row; if (!--left) end(); go(); }); go(); }
}
