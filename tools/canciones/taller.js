/* El taller: lo justo para escribir una canción a mano, compás a compás, y que quede como un proyecto normal de Yamvo.
   Un patrón de golpes son 16 letras por compás: X fuerte, x normal, o suave, , fantasma. Una canción es una lista de partes, y en cada parte
   se dice qué frase toca cada pista: 'aaab' = tres veces la a y luego la b; '-' = se calla. */
(() => {
'use strict';
const N = Y.nucleo, B = Y.banco, A = Y.audio, FZ = { X: .98, x: .86, o: .66, '-': .5, ',': .32 };
Y.taller = {};
class Obra {
  constructor(o) { this.P = N.nuevo({ name: o.name, bpm: o.bpm, key: o.key, men: o.men === undefined ? 1 : o.men, tec: o.tec || 'club' }); this.sw = o.swing || .5; this.lufs = o.lufs || -10; this.T = {}; this.F = {}; this.az = 7; }
  rnd() { this.az = (this.az * 16807) % 2147483647; return this.az / 2147483647; }
  /** Posición en negras de una semicorchea, con el swing de la canción. */
  s(i) { const e = Math.floor(i), f = i - e; return Math.floor(e / 2) * .5 + (e % 2 ? this.sw * .5 : 0) + f * .25; }
  pista(id, n, snd, c, nivel, o = {}) { const k = !snd ? 'audio' : snd.t === 'k' || snd.t === 'cor' ? 'drum' : 'inst'; this.T[id] = N.metePista(this.P, Object.assign({ n, k, c, vol: -8 }, snd ? { snd } : {}, o)); this.T[id].nivel = nivel; this.F[id] = {}; return this; }
  pad(id, n) { const K = B.elKit(this.T[id].snd.id), i = K.p.findIndex((p) => p.n === n); if (i < 0) throw new Error(`${K.id} no tiene ${n}`); return 36 + i; }
  /** Batería: { 'Caja 1': 'patrón' | ['patrón', milésimas] } */
  gol(id, v, G) { let len = 4; const L = []; for (const [n, p0] of Object.entries(G)) { const [p, ms] = [].concat(p0), q = p.replace(/[\s|]/g, ''), d = (ms || 0) / 1000 * this.P.bpm / 60; len = Math.max(len, q.length / 4); [...q].forEach((c, i) => { if (FZ[c]) L.push({ p: this.pad(id, n), s: Math.max(0, this.s(i) + d + (this.rnd() - .5) * .008), l: .25, v: N.clamp(FZ[c] + (this.rnd() - .5) * .05, .05, 1) }); }); } this.F[id][v] = { len, notes: L }; return this; }
  /** Notas: [semicorchea, nota o notas, cuánto dura en semicorcheas, fuerza]. c = compases */
  not(id, v, c, L) { this.F[id][v] = { len: c * 4, notes: L.flatMap(([i, p, l, f = .8]) => [].concat(p).map((q, j) => ({ p: q, s: this.s(i) + (j ? j * .006 : 0), l: l * .25 * .96, v: N.clamp(f - j * .02 + (this.rnd() - .5) * .03, .05, 1) }))) }; return this; }
  /** Trozos: [semicorchea, trozo, dura, fuerza] en una pista de cortes. */
  cor(id, v, c, L) { return this.not(id, v, c, L.map(([i, t, l, f = .9]) => [i, 36 + t, l / .96, f])); }
  /** Un bucle de audio del banco. */
  buc(id, v, src, c, o = {}) { const x = B.es(src); if (!x) throw new Error('no está ' + src); this.F[id][v] = { len: c * 4, src: x, o }; return this; }
  /** Sonidos sueltos: [semicorchea, sonido, { g, semi, len, off, fi, fo }] */
  sue(id, v, c, L) { this.F[id][v] = { len: c * 4, L: L.map(([i, src, o]) => { const x = B.es(src); if (!x) throw new Error('no está ' + src); return [this.s(i) + ((o && o.d) || 0), x, o || {}]; }) }; return this; }
  monta(S) {
    const P = this.P; let at = 0; for (const [n, c, que] of S) { P.mk.push({ at, n }); const fin = at + c * 4;
      for (const [id, sec] of Object.entries(que)) { const t = this.T[id], F = this.F[id]; if (!t) throw new Error('pista ' + id); let x = at, i = 0; const L = String(sec).split('*')[0].split(''); while (x < fin - 1e-6) { const v = L[i++ % L.length], f = F[v]; if (v === '-') { x += 4; continue; } if (v === '/') { x += 8; continue; } if (!f) throw new Error(`${id} no tiene la frase ${v}`); const len = Math.min(f.len, fin - x);
        if (f.L) { for (const [s, z, o] of f.L) if (s < len) { const du = z.bpm ? z.d * z.bpm / 60 * Math.pow(2, Math.round(Math.log2(P.bpm / z.bpm))) : z.d * P.bpm / 60, l = Math.min(o.len || 99, du - (o.off || 0) * P.bpm / 60); t.cl.push(N.region({ n: z.n, src: z.id, dur: z.d, bpm: z.bpm || (o.v ? P.bpm * o.v : 0), k: z.bpm ? Math.pow(2, Math.round(Math.log2(P.bpm / z.bpm))) : 1, at: x + s, len: l, off: o.off || 0, g: o.g || 0, semi: o.semi || 0, rev: o.rev || 0, fi: o.fi || 0, fo: o.fo === undefined ? Math.min(.08, l / 3) : o.fo, modo: o.modo || '' })); } }
        else { const u = t.cl[t.cl.length - 1]; if (u && u._v === v && Math.abs(u.at + u.len - x) < 1e-6 && u._ent) { u.len += len; u.loop = 1; } else t.cl.push(f.src ? N.region(Object.assign({ n: f.src.n, src: f.src.id, dur: f.src.d, bpm: f.src.bpm || 0, k: f.src.bpm ? Math.pow(2, Math.round(Math.log2(P.bpm / f.src.bpm))) : 1, at: x, len, loop: 1, _v: v, _ent: len === f.len }, f.o)) : N.region({ n: t.n + ' ' + v, at: x, len, dur: f.len, notes: f.notes.map((q) => Object.assign({ id: N.uid('n') }, q)).sort((a, b) => a.s - b.s), loop: 0, _v: v, _ent: len === f.len })); }
        x += len; } }
      at = fin; }
    for (const t of P.tr) for (const c of t.cl) { delete c._v; delete c._ent; } P.tr = P.tr.filter((t) => t.cl.length); this.fin = at; return this;
  }
  /** Dibuja automatización: [[compás, valor], …] */
  au(id, k, L) { this.T[id].au[k] = L.map(([c, v]) => [c * 4, v]); return this; }
  /** Pone cada pista a la sonoridad que le toca, midiéndola sola, y luego el conjunto. */
  async mezcla(di) {
    const P = this.P; for (const t of P.tr) { if (t.nivel === undefined) continue; const c0 = t.cl.reduce((m, c) => c.len > m.len ? c : m, t.cl[0]), a = Math.floor(c0.at / 4) * 4, b = Math.min(this.fin, a + 8); { const au = t.au; t.au = {}; const s = P.tr.map((x) => x.s); P.tr.forEach((x) => { x.s = x === t ? 1 : 0; }); const y = await A.render(P, { a, b, seco: 1, cola: 0 }), m = A.mide(y); P.tr.forEach((x, i) => { x.s = s[i]; }); t.au = au; if (!(m.lufs > -70)) throw new Error('muda: ' + t.n); t.vol = Math.round(N.clamp(t.vol + t.nivel - m.lufs, -48, 12) * 10) / 10; } }
    this.niv = P.tr.map((t) => [t.n, t.vol, t.nivel]); for (const t of P.tr) delete t.nivel; const S = P.mk.map((m, i) => [m.at, (P.mk[i + 1] || { at: this.fin }).at]).map(([a, b]) => [P.tr.filter((t) => t.cl.some((c) => c.at < b && c.at + c.len > a)).length, a, b]).sort((x, y) => y[0] - x[0])[0], a = S[1], b = Math.min(S[2], a + 32); this.lleno = [a, b];
    for (let k = 0; k < 3; k++) { const d = this.lufs + .4 - A.mide(await A.render(P, { a, b, cola: 0 })).lufs; if (Math.abs(d) < .3) break; P.out = Math.round(N.clamp((P.out || 0) + d * (k ? 1.4 : 1), -18, 18) * 10) / 10; } // la parte más llena manda
    this.y = await A.render(P, di ? { a, b, cola: 0 } : { cola: 2, estricto: 1 }); this.m = A.mide(this.y); return this;
  }
}
Y.taller.Obra = Obra; Y.taller.LISTA = {};
})();
