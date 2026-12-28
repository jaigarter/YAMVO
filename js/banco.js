/* El banco: qué sonidos hay y cómo se cargan. Cada archivo lleva varios sonidos y un clic delante que marca la muestra exacta.
   Un sonido es 'cd.bajo3' (del banco) o 'u:abc' (audio tuyo, guardado en este dispositivo). */
window.Y = window.Y || {};
(() => {
'use strict';
const B = Y.BANCO, SR = 44100, M = new Map(), byId = {}, B0 = Y.banco = { V: B.V || {}, ROL: { bateria: 'Baterías', tops: 'Sin bombo', bombo: 'Bombos', caja: 'Cajas y palmas', perc: 'Percusión', relleno: 'Rellenos', bajo: 'Bajos', piano: 'Pianos', rhodes: 'Rhodes', organo: 'Órganos', guitarra: 'Guitarras', cuerdas: 'Cuerdas', metal: 'Vientos', arpa: 'Arpas', pad: 'Colchones', sinte: 'Sintes', acorde: 'Acordes', voz: 'Voces', beatbox: 'Beatbox', textura: 'Texturas', efecto: 'Efectos' }, RITMO: new Set(['bateria', 'tops', 'bombo', 'caja', 'perc', 'relleno', 'beatbox']) };
B0.packs = B.packs.map(([id, n, g]) => ({ id, n, g })); const PK = Object.fromEntries(B0.packs.map((p) => [p.id, p]));
B0.lista = B.L.map(([id, n, r, bpm, b, root, cr, lu, f, at, d0, k, w, h], _, L, d = b ? Math.round(b * 60 / bpm * SR) / SR : d0) => (byId[id] = { id, n: /[A-Za-z]{3}/.test(n) ? n : PK[id.split('.')[0]].n + ' ' + n, r, bpm, b, root, cr, lu, f, at, d, k, w, h, p: PK[id.split('.')[0]] }));
/** Lo que el oído ha apartado (js/criterio.js): sigue sonando en las canciones que lo tenían, pero ni se ofrece ni se usa en las nuevas. */
const FEOS = new Set((Y.FEOS || '').split(' ')), FEOS_I = new Set((Y.FEOS_I || '').split(' ')); B0.lista = B0.lista.filter((x) => !FEOS.has(x.id));
/** La nota del oído: [cuánto se salva de sonar feo, cuánto suena a niebla], de 0 a 9. */
B0.oido = (id) => (Y.OIDO || {})[id] || [5, 3];
B0.inst = B.I.map(([id, n, g, lu, z]) => ({ id, n, g, lu, z })); B0.kits = B.D.map(([id, n, p]) => ({ id, n, p: p.map(([n, t, f, at, d]) => ({ n, t, f, at, d })) }));
// El primer bombo de cada kit es el que más pega: fundamental entre 48 y 70 Hz y cuerpo suficiente. Medido uno a uno.
const PEGA = { 909: 1, tr8: 2, jmx: 1, jak: 2, rho: 1, nga: 2, dha: 2, dhb: 2, main: 1, tec: 1, wha: 2, h90: 2, ess: 2, odx: 2, dmx: 2, dus: 2, bit: 2, ver: 2, box: 2, moo: 1, rav: 2, dnb: 2, jaz: 1, cha: 2 }; for (const k of B0.kits) { const i = PEGA[k.id]; if (i) { const a = k.p[0], b = k.p[i]; k.p[0] = b; k.p[i] = a; [a.n, b.n] = [b.n, a.n]; } }
const IN = Object.fromEntries(B0.inst.map((x) => [x.id, x])), KI = Object.fromEntries(B0.kits.map((x) => [x.id, x])); B0.elInst = (id) => IN[id]; B0.inst = B0.inst.filter((x) => !FEOS_I.has(x.id)); B0.instFeo = (id) => FEOS_I.has(id); for (const [id, L] of Object.entries({ s09: { 4: 1.36, 5: 1.38, 6: 1.2, 7: 1.18 }, cb2: { 17: -.5, 18: -2.2 }, fla: { 0: -.16 } })) if (IN[id]) { for (const [i, d] of Object.entries(L)) if (IN[id].z[i]) IN[id].z[i][0] += d; const G = Y.IGUAL && Y.IGUAL[id]; if (G && G.a) for (const i in L) G.a[i] = 0; } /* medido parcial a parcial: estas grabaciones suenan a otra nota de la que decían */ for (const id of ['ba2', 'gu2', 'mon']) if (IN[id]) IN[id].roto = 1; /* el pack de origen los trae cortados a 0,2 s: ya no se ofrecen, pero suenan en las canciones que los tenían */ B0.elKit = (id) => KI[id];

// ---- audio tuyo (y el que nace aquí: grabaciones, pistas separadas, uniones)
const idb = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open('yamvo', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onerror = no; r.onsuccess = () => { const t = r.result.transaction('a', mode), q = fn(t.objectStore('a')); t.oncomplete = () => ok(q.result); t.onerror = no; t.onabort = no; }; });
let mio = {}; try { mio = JSON.parse(localStorage.getItem('yamvo:mio') || '{}'); } catch { /* sin permiso */ } const apunta = () => { try { localStorage.setItem('yamvo:mio', JSON.stringify(mio)); } catch { /* lleno */ } };
B0.mios = () => Object.values(mio).sort((a, b) => b.ts - a.ts); B0.es = (id) => byId[id] || mio[id] || (Y.lab && typeof id === 'string' && id.startsWith('lb.') ? Y.lab.es(id) : null);
B0.nombra = (id, o) => { Object.assign(mio[id], o); apunta(); }; B0.olvida = (id) => { delete mio[id]; apunta(); M.delete(id); return idb('readwrite', (s) => s.delete(id.slice(2))).catch(() => {}); };
/** Guarda audio nuevo. chs = canales a 44,1 kHz; o = { n, r, bpm, b, root }. */
B0.guarda = async (chs, o) => {
  const id = 'u:' + Math.random().toString(36).slice(2, 10), n = chs[0].length, C = chs.length, u = new Int16Array(n * C + 4); let pk = 1e-6; for (const c of chs) for (let i = 0; i < n; i++) { const a = Math.abs(c[i]); if (a > pk) pk = a; } const g = pk > 1 ? 1 / pk : 1; u[0] = C; for (let c = 0; c < C; c++) for (let i = 0; i < n; i++) u[4 + c * n + i] = Math.round(chs[c][i] * g * 32767);
  const buf = new AudioBuffer({ numberOfChannels: C, length: n, sampleRate: SR }); chs.forEach((c, k) => { const y = g === 1 ? c : c.map((v) => v * g); buf.copyToChannel(y, k); }); mete(id, buf);
  let e = 0, k = 0; for (let i = 0; i < n; i += 7) { const v = chs[0][i] * g; if (Math.abs(v) > .01) { e += v * v; k++; } }
  mio[id] = Object.assign({ id, n: 'Audio', r: 'voz', bpm: 0, b: 0, root: -1, cr: '', d: n / SR, lu: Math.round(10 * Math.log10(e / (k || 1) + 1e-9)), ts: Date.now() }, o, { d: n / SR }); try { await idb('readwrite', (s) => s.put(u.buffer, id.slice(2))); mio[id].ok = 1; } catch { mio[id].ok = 0; } apunta(); return id;
};

// ---- carga: los archivos se abren una vez y de cada uno se saca solo lo que hace falta
const F = new Map(); let dec = null, bytes = 0; const MAX = (/iP(hone|ad)|Android/.test(navigator.userAgent) ? 220 : 900) * 1048576;
const mete = (k, b) => { M.delete(k); M.set(k, b); bytes += b.length * b.numberOfChannels * 4; if (bytes > MAX) for (const [q, v] of M) { if (bytes < MAX * .75) break; if (q === k) continue; M.delete(q); bytes -= v.length * v.numberOfChannels * 4; } return b; };
B0.mem = { get: (k) => { const b = M.get(k); if (b) { M.delete(k); M.set(k, b); } return b; }, set: mete, has: (k) => M.has(k), get bytes() { return bytes; } };
B0.decodifica = (ab) => { dec = dec || new OfflineAudioContext(2, 1, SR); return dec.decodeAudioData(ab); };
const pide = async (f, n = 0) => { try { const r = await fetch('bank/' + f); if (!r.ok) throw new Error(r.status); return await r.arrayBuffer(); } catch (x) { if (n > 2) throw new Error('No llega el sonido. Mira tu conexión.'); await new Promise((r) => setTimeout(r, 400 * (n + 1))); return pide(f, n + 1); } };
let cola = Promise.resolve(), vivos = 0; const espera = []; const turno = async (f) => { if (vivos >= 4) await new Promise((r) => espera.push(r)); vivos++; try { return await f(); } finally { vivos--; espera.shift()?.(); } };
const archivo = (f) => { let p = F.get(f); if (p) { F.delete(f); F.set(f, p); return p; } p = turno(async () => { const b = await B0.decodifica(await pide(f)), x = b.getChannelData(0); let i0 = 0, m = 0; for (let i = 0; i < SR * .2; i++) { const a = Math.abs(x[i]); if (a > m) { m = a; i0 = i; } } return { b, i0 }; }); p.catch(() => F.delete(f)); F.set(f, p); if (F.size > 5) F.delete(F.keys().next().value); return p; };
const corta = async (key, f, at, d) => { const h = B0.mem.get(key); if (h) return h; const { b, i0 } = await archivo(f), a = i0 + Math.round(at * SR), n = Math.round(d * SR), o = new AudioBuffer({ numberOfChannels: b.numberOfChannels, length: n, sampleRate: SR }); for (let c = 0; c < b.numberOfChannels; c++) o.copyToChannel(b.getChannelData(c).subarray(a, a + n), c); if (d > 60) F.delete(f); /* una pista entera no se queda dos veces en memoria */ return mete(key, o); };
const enc = new Map(), una = (k, f) => { if (enc.has(k)) return enc.get(k); const p = f().finally(() => enc.delete(k)); enc.set(k, p); return p; };
/** El audio de un sonido, ya listo para sonar. */
B0.audio = (id) => { const h = B0.mem.get(id); if (h) return Promise.resolve(h); return una(id, async () => { const x = byId[id]; if (x) return corta(id, x.f, x.at, x.d); if (id.startsWith('lb.')) return mete(id, await Y.lab.audio(id)); const ab = await idb('readonly', (s) => s.get(id.slice(2))); if (!ab) throw new Error('Ese audio no está en este dispositivo.'); const u = new Int16Array(ab), C = u[0], n = (u.length - 4) / C, o = new AudioBuffer({ numberOfChannels: C, length: n, sampleRate: SR }); for (let c = 0; c < C; c++) { const y = o.getChannelData(c), z = 4 + c * n; for (let i = 0; i < n; i++) y[i] = u[z + i] / 32767; } return mete(id, o); }); };
B0.zona = (i, k) => { const z = IN[i].z[k]; return una('i:' + i + k, () => corta('i:' + i + k, z[1], z[2], z[3])); };
B0.pad = (i, k) => { const p = KI[i].p[k]; return una('k:' + i + k, () => corta('k:' + i + k, p.f, p.at, p.d)); };

// ---- buscar y elegir
const plano = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
B0.NOTA = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
// bucles que se grabaron juntos: se miran como uno solo, para que nunca se muevan cada uno a un tono
const FAM = {}; for (const f of Y.FAMILIAS || []) { const T = f.split(' ').filter((id) => byId[id]), to = T.filter((id) => byId[id].cr && !B0.RITMO.has(byId[id].r)), c = Array(12).fill(0); for (const id of to) [...byId[id].cr].forEach((v, i) => { c[i] += +v / to.length; }); for (const id of T) (FAM[id] = FAM[id] || []).push({ T, to, c }); }
/** Con qué se grabó este sonido: los demás bucles de su kit. */
B0.familia = (id) => /^lb\.[a-z]\d+$/.test(id) && Y.lab ? [id + '-b'] : FAM[id] ? [...new Set(FAM[id].flatMap((f) => f.T))].filter((x) => x !== id) : [];
B0.familias = () => (Y.FAMILIAS || []).map((f) => f.split(' ').map((id) => byId[id]).filter(Boolean)).filter((f) => f.length > 1);
/** Cuánto casa un sonido con la tonalidad, de 0 a 1, y con cuántos semitonos. Mide las notas que suenan de verdad. */
B0.casa = (x, key, men, max = 3) => {
  if (!x.cr) return { s: 0, v: .5 }; const E = Y.nucleo.ESC[men ? 1 : 0], c = FAM[x.id] && FAM[x.id][0].to.length > 1 && !B0.RITMO.has(x.r) ? FAM[x.id][0].c : [...x.cr].map(Number), tot = c.reduce((a, v) => a + v * v, 0) || 1; let best = null;
  for (let s = -max; s <= max; s++) { let ins = 0; for (let i = 0; i < 12; i++) if (E.includes((((i + s - key) % 12) + 12) % 12)) ins += c[i] * c[i]; const tri = [0, men ? 3 : 4, 7].reduce((a, q) => a + c[(((key + q - s) % 12) + 12) % 12] ** 2, 0); const v = ins / tot * .75 + tri / tot * .25 - Math.abs(s) * .035; if (!best || v > best.v) best = { s, v }; } return best;
};
/** Voces que se van del tono, medidas una a una: ya no se ofrecen, pero siguen sonando en las canciones que las tenían. */
const NO = new Set((Y.DESAFINAN || '').split(' '));
B0.busca = ({ q = '', r = null, g = null, pack = null, bpm = 0, key = null, men = 0, mio: soloMio = false, lab = false } = {}) => {
  const W = plano(q).split(/\s+/).filter(Boolean); let L = soloMio ? B0.mios() : B0.lista.filter((x) => !NO.has(x.id)).concat(lab && Y.lab ? Y.lab.lista() : []); if (r) { const R = new Set([].concat(r)); L = L.filter((x) => R.has(x.r)); } if (g) L = L.filter((x) => x.p && x.p.g === g); if (pack) L = L.filter((x) => x.p && x.p.id === pack);
  if (W.length) L = L.filter((x) => { const t = plano(`${x.n} ${B0.ROL[x.r] || ''} ${x.r} ${x.p ? x.p.n + ' ' + x.p.g : 'mio'} ${x.bpm || ''}`); return W.every((w) => t.includes(w)); });
  if (bpm) { const d = (x) => x.bpm ? Math.min(...[1, 2, .5].map((m) => Math.abs(Math.log2(x.bpm * m / bpm)))) : .12; L = L.filter((x) => d(x) < .13); }
  if (key !== null) L = L.filter((x) => !x.cr || B0.casa(x, key, men).v > .72); return L;
};
})();
