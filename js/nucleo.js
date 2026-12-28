/* Yamvo · el proyecto y todo lo que se le puede hacer. Aquí no hay sonido ni pantalla: solo cuentas.
   Tiempo en negras (4 = un compás). Una región empieza donde quieras y dura lo que quieras.
   Proyecto { v, id, name, ts, bpm, key, men, tr:[pista], mk:[{at,n}], cyc:{on,a,b}, tec, out }
   Pista    { id, n, k:'audio'|'inst'|'drum', c, vol, pan, m, s, snd, fx, au, cl:[región] }
   Región   { id, n, at, len, off, k, loop, g, fi, fo, m, c, src, dur, bpm, semi, rev | notes, dur }
   En audio, off y dur van en segundos del original; en MIDI, en negras. */
(function (root) {
'use strict';
const Y = root.Y = root.Y || {}, N = Y.nucleo = {}, EPS = 1e-6;
const uid = (p) => (p || '') + Math.random().toString(36).slice(2, 9), cp = (o) => JSON.parse(JSON.stringify(o)), clamp = (v, a, b) => v < a ? a : v > b ? b : v, r6 = (v) => Math.round(v * 1e6) / 1e6;
Object.assign(N, { uid, cp, clamp });
N.COL = ['#ff7a59', '#ffb03a', '#ffd84d', '#9be15d', '#3ddc97', '#38d6d0', '#4db5ff', '#7c8cff', '#b27bff', '#f06bd2', '#ff6b8b', '#c9a27a'];
N.nuevo = (o) => Object.assign({ v: 18, id: uid('p'), name: 'Sin título', ts: Date.now(), bpm: 124, key: 9, men: 1, tr: [], mk: [], cyc: { on: 0, a: 0, b: 16 }, tec: 'club', out: 0 }, o);
N.pista = (o) => Object.assign({ id: uid('t'), n: 'Pista', k: 'audio', c: 0, vol: 0, pan: 0, m: 0, s: 0, snd: null, fx: {}, au: {}, cl: [] }, o);
N.region = (o) => Object.assign({ id: uid('c'), n: '', at: 0, len: 4, off: 0, k: 1, loop: 0, g: 0, fi: 0, fo: 0, m: 0 }, o);

// ---- medidas
/** Cuántas negras de la canción ocupa una unidad del original (un segundo de audio o una negra de MIDI). */
const u = N.u = (P, c) => c.notes ? c.k : (c.bpm ? c.bpm / 60 : P.bpm / 60) * c.k;
/** Lo que dura una vuelta, en negras. */
const vuelta = N.vuelta = (P, c) => Math.max(EPS, c.dur * u(P, c));
/** Lo máximo que puede durar sin repetirse. */
N.tope = (P, c) => c.loop ? Infinity : (c.dur - c.off) * u(P, c);
/** Velocidad a la que suena el audio respecto a su original (1 = intacto). */
N.vel = (P, c) => c.notes ? 1 : P.bpm / 60 / u(P, c);
N.fin = (P) => { let e = 0; for (const t of P.tr) for (const c of t.cl) e = Math.max(e, c.at + c.len); return e; };
N.tr = (P, id) => P.tr.find((t) => t.id === id) || null;
N.busca = (P, id) => { for (const t of P.tr) { const c = t.cl.find((x) => x.id === id); if (c) return { t, c }; } return null; };
N.todas = (P, f) => { const o = []; P.tr.forEach((t, i) => t.cl.forEach((c) => { if (!f || f(c, t, i)) o.push({ t, c, i }); })); return o; };
const orden = (t) => t.cl.sort((a, b) => a.at - b.at);

// ---- rejilla
N.GRID = [['auto', 'Automático'], [4, 'Compás'], [2, 'Media'], [1, 'Tiempo'], [.5, '1/8'], [1 / 3, '1/8 tresillo'], [.25, '1/16'], [1 / 6, '1/16 tresillo'], [.125, '1/32'], [0, 'Libre']];
/** ppb = píxeles por negra: con más zoom, rejilla más fina. */
N.paso = (g, ppb) => g !== 'auto' ? g : ppb < 5 ? 16 : ppb < 14 ? 4 : ppb < 34 ? 1 : ppb < 90 ? .5 : ppb < 220 ? .25 : .125;
N.iman = (x, paso) => paso > 0 ? Math.round(x / paso) * paso : x;
N.imanAbajo = (x, paso) => paso > 0 ? Math.floor(x / paso + EPS) * paso : x;

// ---- notas que suenan de una región MIDI, ya en negras de la canción
N.pulsa = (q, c) => clamp(q.v * Math.pow(10, (c.g || 0) / 40), .02, 1);
N.suenan = (P, c, a, b) => {
  const o = []; if (!c.notes || c.m) return o; const k = c.k, V = vuelta(P, c), end = c.at + c.len; a = a === undefined ? c.at : a; b = b === undefined ? end : b;
  for (let n = c.loop ? Math.max(0, Math.floor((a - c.at + c.off * k) / V) - 1) : 0, max = c.loop ? 1e5 : 1; n < max; n++) {
    const base = c.at - c.off * k + n * V; if (base >= Math.min(b, end) - EPS) break;
    for (const q of c.notes) {
      if (q.s >= c.dur - EPS || q.m) continue; const at = base + q.s * k; if (at < c.at - EPS || at >= end - EPS || at < a - EPS || at >= b - EPS) continue;
      o.push({ p: q.p + (c.semi || 0), at, l: Math.min(q.l * k, end - at), v: N.pulsa(q, c), q });
    }
  }
  return o.sort((a, b) => a.at - b.at);
};
/** Los trozos de audio de una región: cuándo empieza cada uno, por qué segundo del original y cuánto dura. */
N.trozos = (P, c) => {
  const o = [], f = u(P, c), V = vuelta(P, c); let at = c.at, off = c.off, left = c.len, n = 0;
  if (!c.loop) return [{ at, off, len: Math.min(left, (c.dur - off) * f) }];
  off = ((off % c.dur) + c.dur) % c.dur;
  while (left > EPS && n++ < 4000) { const l = Math.min(left, (c.dur - off) * f); if (l > EPS) o.push({ at, off, len: l }); at += l; left -= l; off = 0; if (V <= EPS) break; }
  return o;
};

// ---- cortar y mover bordes
const mueveIni = (P, c, d) => { const f = u(P, c); c.at = r6(c.at + d); c.len = r6(c.len - d); c.off += d / f; if (c.loop) c.off = ((c.off % c.dur) + c.dur) % c.dur; else c.off = Math.max(0, c.off); c.off = r6(c.off); };
/** Borde izquierdo a la posición x. Lo que suena no se mueve de su sitio. */
N.recIzq = (P, c, x, min) => { const m = min || .03; let d = clamp(x, 0, c.at + c.len - m) - c.at; if (!c.loop) d = Math.max(d, -c.off * u(P, c)); d = Math.max(d, -c.at); mueveIni(P, c, d); c.fi = Math.min(c.fi, c.len); return c; };
/** Borde derecho a la posición x: si está en bucle, repite; si no, para donde acaba el sonido. MIDI: crece con silencio. */
N.recDer = (P, c, x, min) => { let l = Math.max(min || .03, x - c.at); if (!c.loop) { if (c.notes) { if (l > N.tope(P, c)) c.dur = r6(c.off + l / u(P, c)); } else l = Math.min(l, N.tope(P, c)); } c.len = r6(l); c.fo = Math.min(c.fo, c.len); return c; };
/** Estirar: el borde va a x y lo de dentro se comprime o se alarga (el tono no cambia). */
N.estira = (P, c, x, lado) => {
  const e = c.at + c.len, l = lado === 'izq' ? e - x : x - c.at; let r = Math.max(.03, l) / c.len; const v = N.vel(P, c); if (!c.notes) r = clamp(r, v / 4, v / .25); else r = clamp(r, .02 / c.k, 64 / c.k);
  c.k *= r; c.len = r6(c.len * r); c.fi = r6(c.fi * r); c.fo = r6(c.fo * r); if (lado === 'izq') c.at = r6(e - c.len); return c;
};
/** Parte una región en x. Devuelve la mitad nueva (la de la derecha) o null. */
N.parte = (P, t, c, x) => {
  if (x <= c.at + 1e-3 || x >= c.at + c.len - 1e-3) return null; const d = cp(c); d.id = uid('c'); mueveIni(P, d, x - c.at); d.fi = 0; c.len = r6(x - c.at); c.fo = 0; c.fi = Math.min(c.fi, c.len); d.fo = Math.min(d.fo, d.len);
  if (c.notes) { d.notes = cp(c.notes); } t.cl.push(d); orden(t); return d;
};
/** Deja libre un tramo de la pista: lo que pise se recorta o se parte. Lo de `menos` no se toca. */
N.limpia = (P, t, a, b, menos) => {
  for (const c of t.cl.slice()) {
    if (menos && menos.has(c.id)) continue; const e = c.at + c.len; if (e <= a + 1e-4 || c.at >= b - 1e-4) continue;
    if (c.at >= a - 1e-4 && e <= b + 1e-4) t.cl.splice(t.cl.indexOf(c), 1);
    else if (c.at < a && e > b) { const d = cp(c); d.id = uid('c'); mueveIni(P, d, b - c.at); d.fi = 0; c.len = r6(a - c.at); c.fo = 0; t.cl.push(d); }
    else if (c.at < a) { c.len = r6(a - c.at); c.fo = Math.min(c.fo, c.len); } else { mueveIni(P, c, b - c.at); c.fi = Math.min(c.fi, c.len); }
  }
  orden(t);
};
N.pon = (P, t, c, encima) => { c.at = r6(Math.max(0, c.at)); if (!encima) N.limpia(P, t, c.at, c.at + c.len, new Set([c.id])); if (!t.cl.includes(c)) t.cl.push(c); orden(t); return c; };
/** ¿Puede esta región vivir en esa pista? El audio con el audio, las notas con los instrumentos. */
N.cabe = (t, c) => c.notes ? t.k !== 'audio' : t.k === 'audio';
/** Mueve un grupo: d negras y dt pistas. Con copia, los originales se quedan. Devuelve los ids que quedan elegidos. */
N.mueve = (P, ids, d, dt, copia) => {
  const L = N.todas(P, (c) => ids.has(c.id)); if (!L.length) return ids; d = Math.max(d, -Math.min(...L.map((x) => x.c.at)));
  if (dt) { const lo = Math.min(...L.map((x) => x.i)), hi = Math.max(...L.map((x) => x.i)); dt = clamp(dt, -lo, P.tr.length - 1 - hi); if (L.some((x) => !N.cabe(P.tr[x.i + dt], x.c))) dt = 0; }
  const out = new Set(), put = [];
  for (const x of L) { let c = x.c; if (copia) { c = cp(c); c.id = uid('c'); } else x.t.cl.splice(x.t.cl.indexOf(c), 1); c.at = r6(c.at + d); put.push([P.tr[x.i + dt], c]); out.add(c.id); }
  for (const [t, c] of put) N.limpia(P, t, c.at, c.at + c.len, out); for (const [t, c] of put) { t.cl.push(c); orden(t); } return out;
};
N.borra = (P, ids) => { for (const t of P.tr) t.cl = t.cl.filter((c) => !ids.has(c.id)); };

// ---- portapapeles
N.copia = (P, ids) => { const L = N.todas(P, (c) => ids.has(c.id)); if (!L.length) return null; const a = Math.min(...L.map((x) => x.c.at)), i = Math.min(...L.map((x) => x.i)); return { fin: Math.max(...L.map((x) => x.c.at + x.c.len)) - a, L: L.map((x) => ({ di: x.i - i, t: x.t.id, at: x.c.at - a, c: cp(x.c), pista: cp(Object.assign({}, x.t, { cl: [] })) })) }; };
/** Pega en x. Si hay pista elegida y el grupo cabe, empieza en ella; si no, cada cosa en su pista de origen. */
N.pega = (P, clip, x, tid) => {
  const out = new Set(); if (!clip) return out; const i0 = P.tr.findIndex((t) => t.id === tid), put = [], ok = i0 >= 0 && clip.L.every((q) => P.tr[i0 + q.di] && N.cabe(P.tr[i0 + q.di], q.c));
  for (const q of clip.L) { let t = ok ? P.tr[i0 + q.di] : N.tr(P, q.t); if (!t || !N.cabe(t, q.c)) { t = P.tr.find((k) => N.cabe(k, q.c) && k.n === q.pista.n); if (!t) { t = Object.assign(cp(q.pista), { id: uid('t'), cl: [] }); P.tr.push(t); } } const c = cp(q.c); c.id = uid('c'); c.at = r6(x + q.at); put.push([t, c]); out.add(c.id); }
  for (const [t, c] of put) N.limpia(P, t, c.at, c.at + c.len, out); for (const [t, c] of put) { t.cl.push(c); orden(t); } return out;
};
/** Repite el grupo n veces, pegado detrás. El salto se redondea al compás si el grupo casi lo llena. */
N.repite = (P, ids, n) => {
  const clip = N.copia(P, ids); if (!clip) return ids; const L = N.todas(P, (c) => ids.has(c.id)), a = Math.min(...L.map((x) => x.c.at)); let paso = clip.fin; for (const g of [4, 1, .25]) { const q = Math.ceil(paso / g - 1e-3) * g; if (q - paso < g * .3) { paso = q; break; } }
  let last = ids; for (let i = 1; i <= n; i++) { const out = new Set(), put = []; for (const x of L) { const c = cp(x.c); c.id = uid('c'); c.at = r6(x.c.at + i * paso); put.push([x.t, c]); out.add(c.id); } for (const [t, c] of put) N.limpia(P, t, c.at, c.at + c.len, out); for (const [t, c] of put) { t.cl.push(c); orden(t); } last = out; } return last;
};
/** Une. MIDI: una sola región con todas las notas. Audio: si son trozos seguidos del mismo sonido, vuelven a ser uno. Devuelve id o null si hace falta fundirlos en un audio nuevo. */
N.une = (P, ids) => {
  const L = N.todas(P, (c) => ids.has(c.id)); if (L.length < 2 || L.some((x) => x.t !== L[0].t)) return null; const t = L[0].t, C = L.map((x) => x.c).sort((a, b) => a.at - b.at), a = C[0], e = Math.max(...C.map((c) => c.at + c.len));
  if (a.notes) { const n = []; for (const c of C) for (const q of N.suenan(P, c)) n.push({ p: q.p, s: r6(q.at - a.at), l: r6(q.l), v: q.v }); const c = N.region({ n: a.n, at: a.at, len: e - a.at, dur: e - a.at, notes: n, c: a.c }); t.cl = t.cl.filter((x) => !ids.has(x.id)); N.limpia(P, t, c.at, c.at + c.len); t.cl.push(c); orden(t); return c.id; }
  for (let i = 1; i < C.length; i++) { const p = C[i - 1], c = C[i]; if (c.src !== a.src || Math.abs(c.k - a.k) > 1e-6 || c.semi !== a.semi || c.rev !== a.rev || Math.abs(p.at + p.len - c.at) > 1e-3) return null; let w = p.off + p.len / u(P, p); if (p.loop) w %= p.dur; if (Math.abs(((c.off - w) % c.dur)) > 2e-3 && Math.abs(Math.abs(c.off - w) - c.dur) > 2e-3) return null; }
  a.len = r6(e - a.at); a.fo = C[C.length - 1].fo; if (a.len > (a.dur - a.off) * u(P, a) + 1e-3) a.loop = 1; const del = new Set(C.slice(1).map((c) => c.id)); t.cl = t.cl.filter((c) => !del.has(c.id)); return a.id;
};
/** Las repeticiones de un bucle pasan a ser regiones sueltas. */
N.suelta = (P, t, c) => { if (!c.loop || c.len <= vuelta(P, c) + 1e-3) return new Set([c.id]); const out = new Set(), V = vuelta(P, c); let x = c.at + V - c.off * u(P, c), k = c; out.add(k.id); while (k && x < c.at + 1e5) { const d = N.parte(P, t, k, x); if (!d) break; out.add(d.id); k = d; x += V; } return out; };

// ---- notas
const cada = (c, sel, f) => { for (const q of c.notes) if (!sel || !sel.size || sel.has(q)) f(q); };
N.cuantiza = (c, g, sel, fuerza, swing) => cada(c, sel, (q) => { let x = Math.round(q.s / g) * g; if (swing && Math.round(q.s / g) % 2) x += g * swing * .66; q.s = r6(Math.max(0, q.s + (x - q.s) * (fuerza === undefined ? 1 : fuerza))); });
N.transpone = (c, d, sel) => cada(c, sel, (q) => { q.p = clamp(q.p + d, 0, 127); });
N.humaniza = (c, sel, rnd) => { const R = rnd || Math.random; cada(c, sel, (q) => { q.s = r6(Math.max(0, q.s + (R() - .5) * .036)); q.v = clamp(q.v + (R() - .5) * .16, .08, 1); }); };
N.legato = (c, sel) => { const S = [...new Set(c.notes.filter((q) => !sel || !sel.size || sel.has(q)).map((q) => r6(q.s)))].sort((a, b) => a - b); cada(c, sel, (q) => { const n = S.find((s) => s > q.s + 1e-3); q.l = r6(Math.max(.05, (n === undefined ? c.dur : n) - q.s)); }); };
N.alreves = (c) => { for (const q of c.notes) q.s = r6(Math.max(0, c.dur - q.s - q.l)); };
N.fuerza = (c, d, sel) => cada(c, sel, (q) => { q.v = clamp(q.v + d, .05, 1); });
/** Mete en la escala lo que esté fuera. */
N.ESC = { 0: [0, 2, 4, 5, 7, 9, 11], 1: [0, 2, 3, 5, 7, 8, 10] };
N.enEscala = (P, p) => N.ESC[P.men ? 1 : 0].includes((((p - P.key) % 12) + 12) % 12);
N.ajustaEscala = (P, c, sel) => cada(c, sel, (q) => { if (!N.enEscala(P, q.p)) q.p += N.enEscala(P, q.p - 1) ? -1 : 1; });

// ---- la canción entera: hueco, quitar, partes
const corta = (P, x) => { for (const t of P.tr) for (const c of t.cl.slice()) if (c.at < x - 1e-3 && c.at + c.len > x + 1e-3) N.parte(P, t, c, x); };
N.corta = corta;
const auto = (P, f) => { for (const t of P.tr) for (const k in t.au) t.au[k] = f(t.au[k]); };
N.meteHueco = (P, x, n) => { corta(P, x); for (const t of P.tr) for (const c of t.cl) if (c.at >= x - 1e-3) c.at = r6(c.at + n); for (const m of P.mk) if (m.at >= x - 1e-3 && m.at > 0) m.at = r6(m.at + n); auto(P, (L) => L.map((q) => q[0] >= x - 1e-3 ? [r6(q[0] + n), q[1]] : q)); };
N.quitaTramo = (P, a, b) => { corta(P, a); corta(P, b); const n = b - a; for (const t of P.tr) { t.cl = t.cl.filter((c) => !(c.at >= a - 1e-3 && c.at + c.len <= b + 1e-3)); for (const c of t.cl) if (c.at >= b - 1e-3) c.at = r6(c.at - n); } P.mk = P.mk.filter((m) => m.at < a - 1e-3 || m.at >= b - 1e-3); for (const m of P.mk) if (m.at >= b - 1e-3) m.at = r6(m.at - n); auto(P, (L) => L.filter((q) => q[0] < a || q[0] >= b).map((q) => q[0] >= b ? [r6(q[0] - n), q[1]] : q)); };
N.copiaTramo = (P, a, b, x) => { const Q = []; corta(P, a); corta(P, b); P.tr.forEach((t, i) => t.cl.forEach((c) => { if (c.at >= a - 1e-3 && c.at + c.len <= b + 1e-3) Q.push([i, cp(c), c.at - a]); })); const M = P.mk.filter((m) => m.at >= a - 1e-3 && m.at < b - 1e-3).map((m) => [m.n, m.at - a]), A = P.tr.map((t) => { const o = {}; for (const k in t.au) o[k] = t.au[k].filter((q) => q[0] >= a && q[0] < b).map((q) => [q[0] - a, q[1]]); return o; }); N.meteHueco(P, x, b - a); for (const [i, c, d] of Q) { c.id = uid('c'); c.at = r6(x + d); P.tr[i].cl.push(c); orden(P.tr[i]); } for (const [n, d] of M) P.mk.push({ at: r6(x + d), n }); P.tr.forEach((t, i) => { for (const k in A[i]) if (A[i][k].length) t.au[k] = (t.au[k] || []).concat(A[i][k].map((q) => [r6(q[0] + x), q[1]])).sort((p, q) => p[0] - q[0]); }); P.mk.sort((p, q) => p.at - q.at); };
/** La parte de la canción donde cae x: de su marcador al siguiente. */
N.parteEn = (P, x) => { const M = P.mk.slice().sort((a, b) => a.at - b.at); let i = -1; for (let k = 0; k < M.length; k++) if (M[k].at <= x + 1e-3) i = k; if (i < 0) return null; return { m: M[i], a: M[i].at, b: M[i + 1] ? M[i + 1].at : Math.max(M[i].at + 4, Math.ceil(N.fin(P) / 4) * 4) }; };
N.mueveParte = (P, a, b, x) => { if (x >= a && x <= b) return; N.copiaTramo(P, a, b, x); if (x <= a) N.quitaTramo(P, a + (b - a), b + (b - a)); else N.quitaTramo(P, a, b); };

// ---- pistas
N.metePista = (P, o, tras) => { const t = N.pista(o); if (o && o.snd && o.snd.t === 'i' && o.snd.ig === undefined && !(o.cl && o.cl.length)) t.snd = Object.assign({ ig: 1 }, o.snd); /* pista nueva: notas igualadas (js/igual.js). Las que ya traen música se quedan como estaban */ if (o && o.c === undefined || !o) t.c = P.tr.length % N.COL.length; const i = P.tr.findIndex((x) => x.id === tras); P.tr.splice(i < 0 ? P.tr.length : i + 1, 0, t); return t; };
N.duplicaPista = (P, id, conRegiones) => { const t = N.tr(P, id), d = cp(t); d.id = uid('t'); d.n = t.n + ' 2'; d.cl = conRegiones === false ? [] : d.cl.map((c) => Object.assign(c, { id: uid('c') })); P.tr.splice(P.tr.indexOf(t) + 1, 0, d); return d; };
N.quitaPista = (P, ids) => { P.tr = P.tr.filter((t) => !ids.has(t.id)); };
/** Reordena: las pistas elegidas quedan juntas antes de la posición i. */
N.ordena = (P, ids, i) => { const S = P.tr.filter((t) => ids.has(t.id)), antes = P.tr.slice(0, i).filter((t) => !ids.has(t.id)), tras = P.tr.slice(i).filter((t) => !ids.has(t.id)); P.tr = antes.concat(S, tras); };

// ---- automatización: puntos [negra, valor 0..1]
N.valor = (L, x) => { if (!L || !L.length) return null; if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x < L[i][0]) { const a = L[i - 1], b = L[i], w = b[0] - a[0]; return w < 1e-6 ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / w; } return L[L.length - 1][1]; };
N.ponPunto = (L, x, v) => { const i = L.findIndex((q) => Math.abs(q[0] - x) < 1e-3); if (i >= 0) L[i][1] = v; else { L.push([r6(x), v]); L.sort((a, b) => a[0] - b[0]); } return L; };

// ---- cambios que afectan a todo
/** Cambia el tempo. Lo que va a tempo se adapta solo; el audio suelto conserva su velocidad y su longitud en segundos. */
N.tempo = (P, bpm) => { const r = bpm / P.bpm; P.bpm = bpm; for (const t of P.tr) for (const c of t.cl) if (!c.notes && !c.bpm) { c.len = r6(c.len * r); c.fi = r6(c.fi * r); c.fo = r6(c.fo * r); } };
N.tono = (P, d) => { P.key = (((P.key + d) % 12) + 12) % 12; for (const t of P.tr) if (t.k !== 'drum' && !t.sintono) for (const c of t.cl) c.semi = (c.semi || 0) + d; for (const t of P.tr) for (const c of t.cl) if (c.semi > 8) c.semi -= 12; else if (c.semi < -8) c.semi += 12; };

// ---- deshacer
N.historia = (max) => { let A = [], i = -1; return { guarda(P) { const s = JSON.stringify(P); if (A[i] === s) return false; A = A.slice(0, i + 1); A.push(s); if (A.length > (max || 200)) A.shift(); i = A.length - 1; return true; }, atras() { return i > 0 ? JSON.parse(A[--i]) : null; }, delante() { return i < A.length - 1 ? JSON.parse(A[++i]) : null; }, puede() { return [i > 0, i < A.length - 1]; }, limpia() { A = []; i = -1; } }; };
if (typeof module !== 'undefined') module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);
