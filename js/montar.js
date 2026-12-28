/* Montar: hacer la canción tú, capa a capa. Aquí está lo que no se ve: de dónde salen las opciones de cada paso, cómo se colocan en las partes,
   qué se aprende en cada una y qué consejos da el profe. La pantalla está en js/profe.js.
   Las opciones no son sonidos sueltos: cada una la escribe el compositor del estilo para los mismos acordes, y de su canción se coge solo esa capa.
   Una canción a medio montar (E) guarda sus capas ya escritas, así que siempre suena igual que cuando la dejaste. */
window.Y = window.Y || {};
(() => {
'use strict';
const N = Y.nucleo, B = Y.banco, M = Y.montador, T = (Y.montar = {}), clamp = N.clamp, r3 = (x) => Math.round(x * 1000) / 1000;

T.ESTILOS = [['house', 'House', 'Bombo recto, acordes que se mueven y un bajo que baila'], ['hiphop', 'Hip hop', 'Una música que da vueltas, caja seca y bajo gordo'], ['niebla', 'Techno con niebla', 'Bombo duro delante y una melodía nublada detrás'], ['duro', 'Techno duro', 'Un tema corto y serio, y el suelo temblando'], ['deep', 'Deep house', 'Más hondo y más despacio, para última hora'], ['garage', 'UK garage', 'La batería tropieza y el bajo contesta']];
/** Cada capa: nombre, color, qué papeles del compositor lleva, si va afinada y qué se le cambia al compositor para sacar otra. */
const C = T.CAPAS = {
  bom: { n: 'Bombo', c: '#ff7a59', de: ['bom', 'bo2'] },
  rum: { n: 'Retumbe', c: '#c9a27a', de: ['rum'], to: 1, re: ['bat'] },
  bat: { n: 'Palmas y platos', c: '#ffd84d', de: ['caj', 'ca2', 'cla', 'abi', 'hat', 'fan', 'rid', 'top', 'aro', 'brk'] },
  per: { n: 'Percusión', c: '#9be15d', de: ['con', 'sak', 'man', 'tom'] },
  baj: { n: 'Bajo', c: '#4db5ff', de: ['baj', 'sub', 'ba2'], to: 1, re: ['baj'] },
  aco: { n: 'Acordes', c: '#ffb03a', de: ['aco', 'ac2', 'nie', 'her'], to: 1 },
  fon: { n: 'Fondo', c: '#7c8cff', de: ['pad', 'cue', 'hum', 'tem', 'te2'], to: 1, re: ['fon', 'tem'] },
  res: { n: 'Respuesta', c: '#ff6b8b', de: ['res', 'gol', 'fla'], to: 1, re: ['sol'] },
  voz: { n: 'Voz', c: '#f06bd2', de: ['voz', 'co1', 'co2'], to: 1, re: ['voz'] }
};
const DE = {}; for (const k in C) for (const x of C[k].de) DE[x] = k; const POR = { bom: 'bom', pla: 'per', bajo: 'baj', mus: 'fon', voz: 'voz' }, DET = new Set(['sop', 'imp', 'pla', 'col', 'red', 'reb', 'fil', 'gir', 'nil']);
const RIT = new Set(['bom', 'bat', 'per']), SUELO = new Set(['bom', 'rum', 'bat', 'per', 'baj']);
T.ORDEN = { hiphop: ['aco', 'bom', 'bat', 'baj', 'fon', 'per', 'res', 'voz'], house: ['bom', 'aco', 'baj', 'bat', 'per', 'fon', 'res', 'voz'], niebla: ['bom', 'aco', 'rum', 'baj', 'bat', 'fon', 'per', 'res'], duro: ['bom', 'aco', 'rum', 'baj', 'bat', 'fon', 'res', 'per'] }; T.ORDEN.deep = T.ORDEN.garage = T.ORDEN.house;
T.nombre = (E, k) => k === 'aco' ? { hiphop: 'La música', niebla: 'La niebla', duro: 'El tema' }[E.est] || 'Acordes' : k === 'bat' && E.est === 'hiphop' ? 'Caja y platos' : C[k].n;

// ================= lo que se aprende
/** Una lección por paso: qué hace, por qué, y en qué fijarse al escuchar. [título, por qué, prueba] */
const LEC = T.LEC = {
  bom: ['El bombo manda', 'Todo lo demás se coloca a su alrededor. Elige uno con cuerpo que se entienda también en el móvil.', 'Fíjate en la cola: si es larga, luego el bajo tendrá menos sitio.'],
  bomh: ['El bombo camina', 'En el hip hop el bombo no va recto: cae un poco tarde y deja huecos. Ahí está el balanceo.', 'Mueve la cabeza. Si te sale solo, es ese.'],
  aco: ['Los acordes dan el sitio', 'Son los que dicen si la canción es triste, seria o cálida. Desde aquí todo lo que te ofrezca irá en su tono.', 'Quédate con la que pondrías en bucle diez minutos.'],
  acoh: ['Primero, la música', 'Tribe, Pete Rock o Dilla empezaban por el disco: encontraban dos compases que se podían oír sin parar y luego montaban la batería encima.', 'Si a la cuarta vuelta no cansa, vale.'],
  acon: ['La niebla', 'Es una grabación de verdad puesta a media velocidad, con el brillo quitado y mucha sala. No tiene que entenderse: tiene que envolver.', 'Busca la que te dé una sensación, no una melodía.'],
  acod: ['Un tema corto y serio', 'En el techno duro el tema son pocas notas que se repiten hasta que se te meten dentro.', 'Si puedes tararearla y no te da risa, es buena.'],
  rum: ['El retumbe', 'Es la cola del bombo convertida en suelo: se manda a una sala, se le quita lo agudo y se agacha cada vez que pega el bombo.', 'Ponte cascos: se nota más en el pecho que en el oído.'],
  baj: ['El bajo se agacha', 'Bombo y bajo viven en el mismo sitio. Por eso el bajo baja un instante cada vez que pega el bombo, y ese vaivén es lo que hace bailar.', 'La que menos toca suele pegar más fuerte.'],
  bat: ['Las palmas y los platos', 'Las palmas marcan el dos y el cuatro. Los platos van entre bombo y bombo y son los que empujan.', 'Quítala un momento y verás cómo se frena.'],
  bath: ['La caja', 'Cae en el dos y el cuatro y es la firma de cada productor. Los platos, con columpio, no a máquina.', 'Escucha solo la caja: tiene que sonar seca y con madera.'],
  per: ['La percusión rellena', 'Congas, maracas, timbales. Van bajitas y a los lados, y hacen que el bucle no parezca un bucle.', 'Si la notas mucho, está demasiado alta.'],
  fon: ['El fondo pega las piezas', 'Un colchón largo y suave detrás de todo. Casi no se oye, pero si lo quitas la canción se queda en los huesos.', 'Usa «Sin ella» y «Con ella».'],
  res: ['Alguien contesta', 'Una frase corta en los huecos de los acordes. Pregunta y respuesta: así se hace sin letra lo que hace un cantante.', 'Tiene que callarse más de lo que toca.'],
  voz: ['La voz, solo si pega', 'Una voz lo llena todo. Muchas canciones buenas no llevan.', 'Si dudas, no la pongas.'],
  forma: ['La historia', 'Una canción no enseña todo en el segundo tres. Va soltando cosas, se vacía y vuelve más grande.', 'Mira el mapa: cada columna es una parte y cada fila una capa.'],
  tra: ['Que se note la caída', 'Lo que hace grande a un golpe es lo que pasa justo antes. A veces basta con callarse un momento.', 'Escucha el cambio de parte, no la parte.'],
  asoma: ['Asomarse', 'Una capa no tiene por qué entrar de golpe: puede entrar bajita y tapada, y abrirse poco a poco.', ''],
  aire: ['Quitar también es componer', 'Si algo suena siempre, el oído deja de oírlo. Cuando vuelve después de callarse, parece nuevo.', ''],
  otros: ['Otros acordes', 'La segunda vez, los mismos sonidos con otros acordes. Suena a que la canción ha ido a algún sitio.', ''],
  mezcla: ['Cada cosa en su sitio', 'Los volúmenes los pongo yo al meter cada capa: el bombo delante, la música detrás. Si quieres más de algo, prueba antes a bajar lo demás.', '']
};
T.leccion = (E, k) => { const x = { bom: E.est === 'hiphop' ? 'bomh' : 'bom', bat: E.est === 'hiphop' ? 'bath' : 'bat', aco: { hiphop: 'acoh', niebla: 'acon', duro: 'acod' }[E.est] || 'aco' }[k] || k; return LEC[x] ? { id: x, t: LEC[x][0], p: LEC[x][1], o: LEC[x][2] } : null; };

// ================= sacar una capa de una canción escrita
/** Lo que toca una pista entre a y a+len, contado desde a. Las notas repetidas salen ya una a una. */
const trozo = T.trozo = (Q, t, a, len) => {
  const o = [], L = []; for (const c of t.cl) {
    const e = c.at + c.len; if (e <= a + 1e-6 || c.at >= a + len - 1e-6 || c.m) continue;
    if (c.notes) { const per = c.loop && c.dur ? c.dur : Infinity, g = Math.pow(10, (c.g || 0) / 20); for (let k = 0; k * (per === Infinity ? 1e9 : per) < c.len + (c.off || 0); k++) { for (const n of c.notes) { const s = c.at - (c.off || 0) + (k ? k * per : 0) + n.s; if (s < Math.max(a, c.at) - .06 || s >= Math.min(a + len, e) - .02) continue; const z = Math.max(0, r3(s - a)); L.push([n.p + (c.semi || 0), z, r3(Math.min(n.l, Math.max(.05, e - s))), r3(clamp(n.v * g, .02, 1))]); } if (per === Infinity) break; } }
    else { const u = N.u(Q, c), s = Math.max(a, c.at), f = Math.min(a + len, e); if (f - s < .04) continue; let off = (c.off || 0) + (s - c.at) / u; if (c.loop && c.dur) off %= c.dur; const q = Object.assign({}, c, { at: r3(s - a), len: r3(f - s), off, fi: s > c.at + 1e-6 ? .01 : c.fi, fo: f < e - 1e-6 ? .02 : Math.min(c.fo || 0, (f - s) / 2) }); delete q.id; o.push(q); }
  }
  if (L.length) o.push({ notas: L.sort((x, y) => x[1] - y[1]) }); return o;
};
const lleno = (x) => x.reduce((n, c) => n + (c.notas ? c.notas.length : c.len), 0), igual = (x) => JSON.stringify(x);
/** Las ventanas de una canción: trozos de ocho compases (o cuatro) alineados con sus partes. La primera es donde está todo. */
const ventanas = (Q) => { const fin = Math.ceil(N.fin(Q) / 4 - .01) * 4, S = Q.mk.map((m, i) => [m.at, (Q.mk[i + 1] || { at: fin }).at]), p = (Q.pleno || Q.gan || [0, 16]), s = S.find(([a, b]) => p[0] >= a - .01 && p[0] < b) || [p[0], p[1]], de = (a, b, x) => { const n = b - a >= 32 ? 32 : b - a >= 16 ? 16 : Math.max(4, Math.floor((b - a) / 4) * 4), i = Math.min(Math.floor((x - a) / n), Math.floor((b - a) / n) - 1); return [a + Math.max(0, i) * n, n]; }; const w = de(s[0], s[1], p[0] + .01), o = [w]; for (const [a, b] of S) for (let x = a; x + w[1] <= b + .01; x += w[1]) if (Math.abs(x - w[0]) > .1) o.push([x, w[1]]); return o; };
const plantilla = (Q, t, x) => { const f = Object.assign({}, t.fx), f0 = Object.assign({}, t.fx), cu = t.au && t.au.cut && N.valor(t.au.cut, x); if (cu !== null && cu !== undefined && t.au.cut.length) { const v = clamp(cu * 2 - 1, -1, 1); if (Math.abs(v) < .05) delete f.fil; else f.fil = r3(v); } return { n: t.n, k: t.k, snd: t.snd, vol: -8, pan: t.pan || 0, fx: f, fx0: igual(f) === igual(f0) ? null : f0, gr: t.gr, cp: t.cp, nivel: t.nivel === undefined ? -20 : t.nivel }; };
/** De una canción entera del compositor (crudo: 2), sus capas: { capa: { tr: [plantilla], A: [[clips]], B } } y los detalles de la caída. */
T.saca = (Q) => {
  const V = ventanas(Q), [a, len] = V[0], cap = {}, W = V.map(([x]) => x), pi = {}, firmaA = (x) => igual(Q.tr.filter((t) => (DE[t.cp] || '') === 'aco').map((t) => [t.cp, trozo(Q, t, x, len)])), f0 = firmaA(a), mismas = W.filter((x) => firmaA(x) === f0);
  const otra = W.map((x) => [x, firmaA(x), Q.tr.filter((t) => C[DE[t.cp]] && C[DE[t.cp]].to && trozo(Q, t, x, len).length).length]).filter(([x, f, n]) => f !== f0 && n > 2 && Q.tr.some((t) => DE[t.cp] === 'aco' && lleno(trozo(Q, t, x, len)) > 1) && Q.tr.some((t) => DE[t.cp] === 'baj' && trozo(Q, t, x, len).length)).sort((x, y) => y[2] - x[2])[0];
  for (const t of Q.tr) {
    if (DET.has(t.cp) || t.m) continue; const k = DE[t.cp] || POR[t.gr] || 'fon', mel = C[k].to; let A = [], Bz = null, x0 = a;
    if (mel) { const L = mismas.map((x) => [x, trozo(Q, t, x, len)]).sort((p, q) => lleno(q[1]) - lleno(p[1]) || (q[0] === a) - (p[0] === a)); let z = L[0] && L[0][1].length ? L[0] : null; /* la vuelta más completa: las del final de cada parte suelen traer un hueco */ if (!z && k === 'voz') { const v = W.map((x) => [x, trozo(Q, t, x, len)]).sort((p, q) => lleno(q[1]) - lleno(p[1]))[0]; if (v && v[1].length) z = v; } if (z) { x0 = z[0]; A = z[1]; } if (otra) Bz = trozo(Q, t, otra[0], len); }
    else { const L = W.map((x) => [x, trozo(Q, t, x, len)]).filter((q) => q[1].length), en = L.sort((p, q) => lleno(q[1]) - lleno(p[1]))[0]; if (en) { x0 = en[0]; A = en[1]; const o = L.filter((q) => igual(q[1]) !== igual(A) && lleno(q[1]) >= .6 * lleno(A)).sort((p, q) => lleno(q[1]) - lleno(p[1]))[0]; Bz = o ? o[1] : A; } }
    if (k === 'rum' && A.length && A[0].notas) { const h = len / 2, L = A[0].notas, a1 = L.filter((n) => n[1] < h - .05), a2 = L.filter((n) => n[1] >= h - .05); /* si en media vuelta calla, que siga como en la otra media */ if (a2.length < a1.length * .4) A = [{ notas: a1.concat(a1.map((n) => [n[0], r3(n[1] + h), n[2], n[3]])) }]; else if (a1.length < a2.length * .4) A = [{ notas: a2.map((n) => [n[0], r3(Math.max(0, n[1] - h)), n[2], n[3]]).concat(a2) }]; }
    if (!A.length && !(Bz && Bz.length)) continue; const q = cap[k] = cap[k] || { tr: [], A: [], B: [] }; q.tr.push(plantilla(Q, t, A.length ? x0 + len / 2 : otra ? otra[0] : x0)); q.A.push(A); q.B.push(Bz || []); q.hay = q.hay || A.length > 0;
  }
  for (const k in cap) if (!cap[k].hay) delete cap[k]; else { delete cap[k].hay; if (C[k].to && !otra) delete cap[k].B; }
  const g = (Q.mk.map((m) => m.at).filter((x) => x >= 16 && Q.tr.some((t) => t.cp === 'imp' && t.cl.some((c) => Math.abs(c.at - x) < 1.1)))[0]) || (Q.gan ? Q.gan[0] : 0), det = {}; for (const t of Q.tr) if (DET.has(t.cp) && !['fil', 'gir', 'nil'].includes(t.cp) && g >= 8) { const z = ['imp', 'pla', 'col'].includes(t.cp) ? trozo(Q, t, g - .5, 12) : trozo(Q, t, g - 16, 16); if (z.length) det[t.cp] = { tr: plantilla(Q, t, g), z, d: ['imp', 'pla', 'col'].includes(t.cp) ? -.5 : -16 }; }
  return { cap, det, len, bpm: Q.bpm, key: Q.key, men: Q.men, ras: Q.ras, tec: Q.tec, lufs: Q.lufs || -9, mus: Q.mus || null };
};

// ================= la canción a medias
T.nueva = (est, o = {}) => ({ v: 1, id: N.uid('p'), n: o.n || M.nombre(est), est, bpm: 0, key: 9, men: 1, tec: 'club', art: (M.ESTILOS.find((e) => e.id === est) || {}).art, ras: null, len: 32, cap: {}, det: {}, vol: {}, mudo: {}, partes: null, tra: '', gm: 0, out: -3, salta: {}, no: {}, sabe: [] });
T.puestas = (E) => T.ORDEN[E.est].filter((k) => E.cap[k]);
T.falta = (E) => T.ORDEN[E.est].find((k) => !E.cap[k] && !E.salta[k]);
const idT = (E, k, i) => `t${E.id.slice(1, 7)}${k}${i}`, idC = (a) => { let h = 5381; for (const c of a) h = (h * 33 + c.charCodeAt(0)) >>> 0; return 'c' + h.toString(36); };
/** Las partes por defecto mientras se construye: un bucle con todo. */
const bucle = (E) => [{ t: 'bucle', n: 'El bucle', c: E.len / 4, on: Object.fromEntries(Object.keys(E.cap).map((k) => [k, 1])) }];
const golpe = (p) => p.on.bom === 1, carga = (p) => Object.values(p.on).reduce((a, v) => a + (v === 1 ? 1 : v ? .4 : 0), 0);
/** ¿Aquí cae? El bombo entra entero y antes no estaba, o de repente hay bastante más. */
T.cae = (L, i) => i > 0 && golpe(L[i]) && (!golpe(L[i - 1]) || carga(L[i]) - carga(L[i - 1]) >= 2);
/** De la canción a medias al proyecto que suena y que abre el editor. solo = nada más que el bucle. */
T.arma = (E, o = {}) => {
  const L = !E.partes || o.solo ? bucle(E) : E.partes, P = N.nuevo({ id: E.id, name: E.n, bpm: E.bpm || 120, key: E.key, men: E.men, tec: E.tec, out: r3(E.out), art: E.art, est: E.est }), I = []; let at = 0; for (const p of L) { P.mk.push({ at, n: p.n }); I.push([at, at + p.c * 4]); at += p.c * 4; }
  const orden = ['bom', 'rum', 'baj', 'bat', 'per', 'aco', 'res', 'fon', 'voz'].filter((k) => E.cap[k]), conB = orden.filter((k) => C[k].to).every((k) => !E.cap[k] || !['aco', 'baj'].includes(k) || E.cap[k].B), corta = E.tra === 'hueco' ? 1 : E.tra === 'redoble' ? 4 : 0;
  orden.forEach((k) => { const q = E.cap[k]; q.tr.forEach((tp, i) => {
    const t = N.pista({ id: idT(E, k, i), n: tp.n, k: tp.k, snd: tp.snd, pan: tp.pan, fx: Object.assign({}, tp.fx), gr: tp.gr, vol: r3(clamp(tp.vol + (tp.gr === 'mus' ? E.gm : 0) + (E.vol[k] || 0), -48, 12)), m: E.mudo[k] ? 1 : 0, c: N.COL.indexOf(C[k].c) < 0 ? 0 : N.COL.indexOf(C[k].c) }), base = clamp(((tp.fx.fil || 0) + 1) / 2, 0, 1), cut = [], vol = []; let mueve = false;
    L.forEach((p, j) => { const v = p.on[k] || 0, [a, b0] = I[j], cae = T.cae(L, j + 1 < L.length ? j + 1 : 0) && j + 1 < L.length; let b = b0; if (cae && corta && SUELO.has(k)) b = b0 - corta; const c0 = v === 2 ? Math.max(.04, base - .22) : base, c1 = v === 2 ? Math.max(.06, base - .07) : base, cierra = cae && E.tra === 'filtro' && !RIT.has(k); cut.push([a + (j ? .04 : 0), c0], ...(cierra ? [[b0 - 8, c0 + (c1 - c0) * .5], [b0, Math.max(.05, c1 - .24)]] : [[b0, c1]])); vol.push([a + (j ? .04 : 0), v === 2 ? .7 : 1], [b0, v === 2 ? .88 : 1]); if (v === 2 || cierra) mueve = true; if (!v) return;
      const len = E.len; for (let x = a, r = 0; x < b - .01; x += len, r++) { const Bz = q.B, mt = C[k].to ? (p.b && conB && Bz ? Bz[i] : q.A[i]) : (r % 2 && Bz && Bz[i] && Bz[i].length ? Bz[i] : q.A[i]); for (const z of mt || []) { const s = x + (z.at || 0), f = z.notas ? Math.min(b, x + len) : Math.min(b, s + z.len); if (f - s < .04) continue; const R = z.notas ? N.region({ n: tp.n, at: x, len: r3(Math.min(len, b - x)), dur: len, notes: z.notas.filter((n) => x + n[1] < b - .02).map((n, h) => ({ id: 'n' + h + (E.id || '') + j + r, p: n[0], s: n[1], l: Math.min(n[2], Math.max(.05, b - x - n[1])), v: n[3] })) }) : N.region(Object.assign({}, z, { at: r3(s), len: r3(f - s), fo: f < s + z.len - .01 ? .02 : z.fo })); if (z.notas && !R.notes.length) continue; R.id = idC(`${t.id}|${R.at}|${R.len}|${z.notas ? R.notes.length + ':' + R.notes[0].p + ':' + R.notes[0].s : z.src + z.off}`); t.cl.push(R); } } });
    if (mueve && L.length > 1) { t.au.cut = cut; t.au.vol = vol; } t.cl.sort((x, y) => x.at - y.at); t.cl = t.cl.filter((c, j) => !j || c.id !== t.cl[j - 1].id); if (t.cl.length) P.tr.push(t); }); });
  if (L.length > 1 && (E.tra === 'soplido' || E.tra === 'redoble')) { const usa = E.tra === 'soplido' ? ['sop', 'imp', 'pla'] : ['red', 'reb', 'imp', 'pla']; for (const u of usa) { const d = E.det[u]; if (!d) continue; const t = N.pista({ id: idT(E, 'det', u), n: d.tr.n, k: d.tr.k, snd: d.tr.snd, pan: d.tr.pan, fx: Object.assign({}, d.tr.fx), gr: d.tr.gr, vol: r3(d.tr.vol), c: 11 }); L.forEach((p, j) => { if (!T.cae(L, j)) return; const g = I[j][0]; for (const z of d.z) { const s = g + d.d + (z.at || 0); if (s < 0) continue; const nt = z.notas && z.notas.filter((n) => u !== 'red' && u !== 'reb' || n[1] >= 12); if (nt && !nt.length) continue; t.cl.push(z.notas ? N.region({ n: d.tr.n, at: Math.max(0, g + d.d), len: 16, dur: 16, notes: nt.map((n, h) => ({ id: 'n' + h + j, p: n[0], s: n[1], l: n[2], v: n[3] })) }) : N.region(Object.assign({}, z, { at: r3(s) }))); } }); t.cl.sort((x, y) => x.at - y.at); t.cl.forEach((c, i) => { c.id = idC(t.id + i + c.at); const h = t.cl[i + 1]; if (h && c.at + c.len > h.at) c.len = Math.max(.1, h.at - c.at); }); if (t.cl.length) P.tr.push(t); } }
  P.cyc = { on: L.length === 1 ? 1 : 0, a: 0, b: at }; P.gan = [0, Math.min(32, at)]; return P;
};
/** Los otros acordes, solo si las capas de esta canción también se llevan bien ahí. */
T.otros = (E) => { if (!['aco', 'baj'].every((k) => !E.cap[k] || E.cap[k].B) || !E.cap.aco) return false; const F = Object.assign({}, E, { partes: [{ t: 'b', n: 'b', c: E.len / 4, b: 1, on: Object.fromEntries(Object.keys(E.cap).map((k) => [k, 1])) }] }); return !Y.afina || Y.afina.juzga(T.arma(F)).mal < Math.max(.012, T.choca(E) + .006); };
/** Cuando alguna afinada cambia de canción de origen, se mira que no choquen entre sí. */
T.choca = (E) => Y.afina ? Y.afina.juzga(T.arma(E, { solo: 1 })).mal : 0;

// ================= las opciones de cada paso
const copia = (x) => JSON.parse(JSON.stringify(x));
/** La canción con esa opción puesta. */
T.pon = (E, op) => { const F = copia(E); F.cap[op.k] = copia(op.cap); delete F.salta[op.k]; delete F.mudo[op.k]; if (op.todo) { const m = op.todo; Object.assign(F, { bpm: m.bpm, key: m.key, men: m.men, ras: m.ras, tec: m.tec, len: m.len, det: copia(m.det), lufs: m.lufs, mus: m.mus }); for (const k in F.cap) if (k !== op.k && C[k].to) { if (m.cap[k]) F.cap[k] = copia(m.cap[k]); else delete F.cap[k]; } } if (F.partes && !E.cap[op.k]) T.reparte(F, op.k); return F; };
const huella = (q) => igual(q.tr.map((t, i) => [t.snd, (q.A[i] || []).map((z) => z.notas ? z.notas.map((n) => [n[0], Math.round(n[1] * 4)]) : [z.src, z.semi, Math.round(z.at * 4)])]));
/** Con qué suena: al principio se buscan sonidos distintos; otra toma de lo mismo, solo si no hay más. */
const sones = (q) => [...new Set(q.tr.map((t, i) => t.snd ? t.snd.id : (q.A[i].find((z) => z.src) || {}).src))].slice(0, 2).join();
/** Va sacando opciones distintas para una capa y las entrega según salen. Devuelve cuántas. */
T.opciones = async (E, k, { n = 4, vistas = new Set(), sal = () => {}, vivo = () => true, sem } = {}) => {
  const raiz = !E.ras || k === 'aco', R = sem ? M.semilla(sem) : Math.random, L = [], base = Object.keys(E.cap).length ? T.choca(E) : 0;
  for (let i = 0; i < 40 && L.length < n && vivo(); i++) {
    const o = { estilo: E.est, crudo: 2, semilla: Math.floor(R() * 1e9), gusto: Y.criba && Y.criba.gusto ? Y.criba.gusto() : undefined, voz: k === 'voz' }; if (E.bpm && !(k === 'aco' && E.est === 'hiphop' && !Object.keys(E.cap).length)) o.bpm = E.bpm;
    if (!raiz) { const re = C[k].re || ['bat']; o.fija = {}; for (const [q, v] of Object.entries(E.ras)) if (!re.some((p) => q.replace(/\..*/, '').startsWith(p))) o.fija[q] = v; }
    let Q; try { Q = await M.haz(o); } catch { continue; } const m = T.saca(Q), q = m.cap[k]; if (!q) continue; if (!raiz && C[k].to && (m.len !== E.len || m.key !== E.key)) continue;
    const h = huella(q), sd = sones(q); if (vistas.has(h) || (i < 22 && L.some((x) => sones(x.cap) === sd))) continue; const op = { k, h, cap: q, todo: raiz && (k === 'aco' || !E.ras) ? m : null }; if (C[k].to && !raiz && T.choca(T.pon(E, op)) > Math.max(.012, base + .006)) continue; vistas.add(h); L.push(op); op.txt = T.dice(E, op); await sal(op, L.length); await new Promise((r) => setTimeout(r)); } return L.length;
};
/** Con qué está hecha, dicho en corto. */
const limpio = (n) => /^loop\s*\d/i.test(n) ? 'Una grabación' : n.replace(/,.*$/, '').replace(/ (detrás|grabad).*$/, '');
T.dice = (E, op) => { const q = op.cap, t0 = q.tr[0], n = [...new Set(q.tr.map((t) => t.k === 'drum' ? (B.elKit(t.snd.id) || {}).n || limpio(t.n) : limpio(t.n)))].filter((x, i, L) => !i || !/^(El s|S)uelo|misma sesión/.test(x)), src = q.A.flat().find((z) => z.src), x = src && B.es(src.src); return { n: op.k === 'bom' || op.k === 'bat' ? n[0] : n.slice(0, 2).join(' y '), d: x && x.p && x.p.g === 'Artistas' && C[op.k].to ? `Grabado por ${x.p.n}` : '', g: t0.gr }; };
/** Lo que opina el oído de los sonidos que lleva (0 a 9). */
T.oido = (op) => { const L = op.cap.A.flat().filter((z) => z.src).map((z) => { const [m, h] = B.oido(z.src); return m + (op.todo && op.k === 'aco' ? h * .3 : 0); }); return L.length ? L.reduce((a, b) => a + b, 0) / L.length : 5; };
/** Compara las opciones entre ellas y le pone a cada una lo que más la distingue. m = { gr, br, n }: cuánto grave, cuánto brillo y cuántas notas. */
T.compara = (L) => { const K = [['gr', 'La más grave', 'La más ligera'], ['br', 'La más clara', 'La más oscura'], ['n', 'La que más se mueve', 'La que más aire deja']], us = new Set(), Z = []; for (const [k, si, no] of K) { const v = L.map((o) => o.m[k]), me = v.reduce((a, b) => a + b, 0) / v.length, sd = Math.sqrt(v.reduce((a, b) => a + (b - me) ** 2, 0) / v.length) || 1e9, mx = v.indexOf(Math.max(...v)), mn = v.indexOf(Math.min(...v)); if (sd > Math.abs(me) * .06) Z.push([(v[mx] - me) / sd, mx, si], [(me - v[mn]) / sd, mn, no]); } for (const o of L) o.eti = ''; for (const [, i, t] of Z.sort((a, b) => b[0] - a[0])) if (!L[i].eti && !us.has(t)) { L[i].eti = t; us.add(t); } return L; };
/** La que elegiría el profe: la más limpia al oído y, en empate, la que deja más aire. */
T.elige = (L) => { let m = null; for (const o of L) { const v = T.oido(o) - (o.m ? Math.abs((o.m.n || 0) - L.reduce((a, x) => a + (x.m ? x.m.n : 0), 0) / L.length * .85) / (1 + Math.max(...L.map((x) => x.m ? x.m.n : 0))) : 0); if (!m || v > m[0]) m = [v, o]; } return m && m[1]; };

// ================= la historia: formas, transiciones y mapa
const pa = (n, c, si, aso = '', x) => Object.assign({ n, c, si, aso }, x);
T.FORMAS = [
  { id: 'cocina', n: 'Se cocina despacio', d: 'Entra una cosa cada vez y el golpe se hace esperar', p: [pa('Se oye de lejos', 8, 'fon', 'aco'), pa('Llega el ritmo', 8, 'bom per', 'aco fon'), pa('Coge cuerpo', 8, 'bom rum baj per', 'aco bat fon'), pa('El golpe', 16, 'bom rum baj bat per aco fon'), pa('Respira', 8, 'aco fon', 'voz'), pa('El golpe grande', 16, '*'), pa('Se va', 8, 'bom per', 'aco fon')] },
  { id: 'directa', n: 'Directa, para un vídeo', d: 'El gancho al principio y la caída a los pocos segundos', p: [pa('El gancho', 4, 'aco', 'fon'), pa('Cae', 16, 'bom rum baj bat per aco fon'), pa('Se corta', 4, 'aco voz', 'fon'), pa('Vuelve más grande', 16, '*'), pa('Fuera', 4, 'aco fon')] },
  { id: 'viaje', n: 'Un viaje', d: 'La segunda mitad va por otros acordes', p: [pa('La puerta', 8, 'aco', 'fon per'), pa('Se pone en marcha', 8, 'bom baj per aco', 'bat'), pa('El golpe', 16, 'bom rum baj bat per aco fon'), pa('Otro sitio', 8, 'aco fon voz', '', { b: 1 }), pa('El otro golpe', 16, '*', '', { b: 1 }), pa('A casa', 8, 'bom rum baj bat per aco res'), pa('La última luz', 4, 'fon', 'aco')] },
  { id: 'falso', n: 'Con falso final', d: 'Parece que se acaba y vuelve', p: [pa('Arranca', 8, 'bom per', 'aco'), pa('Sube', 8, 'bom rum baj per aco', 'bat fon'), pa('El golpe', 16, 'bom rum baj bat per aco fon'), pa('Se apaga', 8, 'fon', 'aco'), pa('Casi nada', 4, 'aco'), pa('Vuelve', 16, '*'), pa('Ahora sí', 4, 'aco fon')] }
];
/** Una forma llevada a las capas que hay. En el hip hop las partes son más cortas, que el compás dura más. */
T.historia = (E, f) => { const F = T.FORMAS.find((x) => x.id === f), hay = Object.keys(E.cap), ob = F.p.some((p) => p.b) && T.otros(E), L = F.p.map((p) => ({ n: p.n, c: E.est === 'hiphop' ? ({ 16: 12, 8: 4 })[p.c] || p.c : p.c, b: ob && p.b ? 1 : 0, on: Object.fromEntries(hay.map((k) => [k, p.si === '*' || p.si.split(' ').includes(k) ? 1 : p.aso.split(' ').includes(k) ? 2 : 0])) })); return arregla(E, L); };
/** Nada de partes mudas: si faltan las capas que esa parte pedía, entra lo que haya. */
const arregla = (E, L) => { const pri = ['aco', 'fon', 'res', 'voz', 'per', 'bat', 'bom', 'baj']; for (const p of L) if (!Object.values(p.on).some((v) => v)) { const k = pri.find((q) => E.cap[q]); if (k) p.on[k] = 1; } return L; };
/** Una capa que llega cuando la historia ya está: se coloca donde suele ir. */
T.reparte = (E, k) => { const L = E.partes, mx = Math.max(...L.map(carga)); L.forEach((p, i) => { const g = golpe(p), lleno = carga(p) >= mx - .5; p.on[k] = k === 'aco' || k === 'fon' ? 1 : k === 'res' || k === 'voz' ? (lleno && L.findIndex((q) => carga(q) >= mx - .5) !== i ? 1 : lleno && L.filter((q) => carga(q) >= mx - .5).length < 2 ? 1 : 0) : g ? 1 : 0; }); };
T.TRAS = [['hueco', 'Un hueco', 'Un tiempo de silencio en el ritmo, y cae'], ['filtro', 'Se cierra y se abre', 'La música se va tapando y vuelve entera'], ['soplido', 'Un soplido y un golpe', 'Aire que sube y un golpe grave al caer'], ['redoble', 'Un redoble', 'El ritmo se junta y se para antes de caer'], ['nada', 'Sin adornos', 'Entra y ya está']];
T.tras = (E) => T.TRAS.filter(([k]) => k === 'soplido' ? E.det.sop || E.det.imp : k === 'redoble' ? E.det.red || E.det.reb : true);
T.dura = (E) => (E.partes || bucle(E)).reduce((a, p) => a + p.c * 4, 0) * 60 / (E.bpm || 120);

// ================= los consejos: uno cada vez, y con el arreglo hecho
const PV = { aco: 'los acordes', baj: 'el bajo', bom: 'el bombo', bat: 'las palmas y los platos', per: 'la percusión', fon: 'el fondo', res: 'la respuesta', voz: 'la voz', rum: 'el retumbe' }; T.PV = PV;
T.consejos = (E) => {
  const L = E.partes, hay = Object.keys(E.cap), o = [], S = T.dura(E), di = (id, lec, t, por, bot, haz) => { if (!E.no[id]) o.push({ id, lec, t, por, bot, haz }); }; if (!L) return o; const cg = L.map(carga), G = L.map((p, i) => i).filter((i) => golpe(L[i]) && cg[i] >= Math.max(...cg) - 1.5), cp = (F) => F.partes;
  if (hay.length >= 4 && cg[0] >= hay.length * .6) di('intro', 'forma', 'Empieza con casi todo puesto', 'Si lo enseñas todo al principio, el golpe no sorprende a nadie. Deja solo lo de detrás y que lo demás vaya llegando.', 'Vaciar el principio', (F) => { for (const k of hay) cp(F)[0].on[k] = k === 'fon' ? 1 : k === 'aco' ? 2 : k === 'per' && !E.cap.fon ? 1 : 0; });
  const aire = L.findIndex((p, i) => i > 0 && i < L.length - 1 && !golpe(p) && p.on.bat !== 1); if (L.length > 2 && aire < 0) di('aire', 'aire', 'No respira en ningún momento', 'El bombo no descansa. Unos compases sin él hacen que la vuelta parezca el doble de fuerte.', 'Añadir un respiro', (F) => { const i = Math.max(1, G[G.length - 1] || L.length - 1); cp(F).splice(i, 0, { n: 'Respira', c: E.est === 'hiphop' ? 4 : 8, b: 0, on: Object.fromEntries(hay.map((k) => [k, k === 'aco' || k === 'fon' ? 1 : 0])) }); arregla(F, cp(F)); });
  if (G.length > 1) { const a = L[G[0]], z = L[G[G.length - 1]], ig = hay.every((k) => (a.on[k] || 0) === (z.on[k] || 0)) && !!a.b === !!z.b; if (ig) { const sobra = ['res', 'voz', 'per', 'fon'].find((k) => a.on[k] === 1), b = T.otros(E); if (b) di('otros', 'otros', 'Los dos golpes son el mismo', 'La segunda vez tiene que pasar algo nuevo. Tienes otros acordes escritos: que la segunda vaya por ahí.', 'Cambiar los acordes', (F) => { cp(F)[G[G.length - 1]].b = 1; }); else if (sobra) di('guarda', 'aire', 'Los dos golpes son el mismo', `Guárdate ${PV[sobra]} para el segundo: así la canción crece.`, `Quitar ${PV[sobra]} del primero`, (F) => { cp(F)[G[0]].on[sobra] = 0; }); } }
  if (E.cap.baj && L.length > 2 && L.every((p) => p.on.baj)) di('bajo', 'aire', 'El bajo no para nunca', 'Si lo quitas en la parte más tranquila, cuando vuelva lo vas a notar en el estómago.', 'Callarlo en el respiro', (F) => { cp(F)[aire > 0 ? aire : 0].on.baj = 0; });
  const larga = L.findIndex((p, i) => p.c >= 16 && golpe(p) && hay.length > 4 && !p.medio); if (larga >= 0) { const p = L[larga], k = ['per', 'fon', 'res', 'bat'].find((q) => p.on[q] === 1); if (k) di('mitad' + larga, 'forma', `«${p.n}» son ${p.c} compases iguales`, `Pártela en dos y que ${PV[k]} ${k === 'bat' ? 'entren' : 'entre'} en la segunda mitad. Así siempre está pasando algo.`, 'Partirla en dos', (F) => { const q = cp(F)[larga], u = Object.assign({}, copia(q), { n: 'Con ' + PV[k].replace(/^(el|la|los|las) /, ''), c: q.c - 8, medio: 1 }); q.c = 8; q.on[k] = 0; q.medio = 1; cp(F).splice(larga + 1, 0, u); }); }
  if (L.length > 1 && !E.tra) di('tra', 'tra', 'La caída llega sin avisar', 'Un gesto justo antes hace que el golpe parezca más grande.', 'Dejar un hueco antes', (F) => { F.tra = 'hueco'; });
  if (L.length > 2 && !L.some((p) => Object.values(p.on).includes(2))) di('asoma', 'asoma', 'Todo entra de golpe', 'Que los acordes se asomen tapados antes de abrirse del todo.', 'Asomar los acordes', (F) => { const i = cp(F).findIndex((p) => p.on.aco); if (i >= 0) cp(F)[i].on.aco = 2; });
  const u = L[L.length - 1]; if (L.length > 2 && cg[L.length - 1] >= Math.max(...cg) - .5) di('final', 'forma', 'Se acaba en seco', 'Unos compases más vacíos al final dejan salir a la gente, y al que pincha le dan sitio para mezclar.', 'Añadir un final', (F) => { cp(F).push({ n: 'Se va', c: E.est === 'hiphop' ? 4 : 8, b: u.b || 0, on: Object.fromEntries(hay.map((k) => [k, k === 'bom' || k === 'per' ? 1 : k === 'aco' || k === 'fon' ? 2 : 0])) }); arregla(F, cp(F)); });
  if (S > 285) di('larga', 'forma', `Dura ${Math.round(S / 60 * 10) / 10} minutos`, 'Para la primera escucha se hace larga. Quitar unos compases del golpe más largo la aprieta.', 'Acortarla', (F) => { const p = cp(F).reduce((a, b) => b.c > a.c ? b : a); p.c = Math.max(4, p.c - 8); });
  const f = T.falta(E); if (f && hay.length < 6) o.push({ id: 'capa' + f, lec: null, t: `Le cabe otra capa: ${PV[f]}`, por: LEC[(T.leccion(E, f) || {}).id][1], bot: 'Buscarla juntos', capa: f }); return o;
};

// ================= pedírselo con palabras
const plano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), PAL = [['rum', /retumb|rumble/], ['bom', /bombo|kick/], ['baj', /\bbajo|bass|\bgrave/], ['bat', /palma|plato|caja|charles|hat|bateria/], ['per', /percus|conga|maraca|timbal|bongo/], ['fon', /fondo|colchon|ambiente|\bpad/], ['res', /respuesta|contesta/], ['voz', /\bvoz|\bvoces|cantant/], ['aco', /acorde|musica|melodia|niebla|piano|\btema\b|sample|rhodes/]];
/** Sin conexión con nadie: entiende lo corriente. Devuelve una lista de encargos: { op, capa, v }. */
T.entiende = (E, txt) => { const s = plano(txt), ks = PAL.filter(([, r]) => r.test(s)).map(([k]) => k), O = [], cs = ks.length ? ks : []; const b = /(\d{2,3})\s*(bpm)?/.exec(s); if (b && +b[1] >= 60 && +b[1] <= 180) O.push({ op: 'tempo', v: +b[1] }); else if (/rapid|acelera/.test(s)) O.push({ op: 'tempo', v: Math.round(E.bpm * 1.04) }); else if (/lent|despacio|frena/.test(s)) O.push({ op: 'tempo', v: Math.round(E.bpm * .96) });
  for (const k of cs) { if (!E.cap[k]) { if (!/quita|sin |fuera/.test(s)) O.push({ op: 'otra', capa: k }); } else if (/quita|\bsin\b|fuera|elimina|borra/.test(s)) O.push({ op: 'quita', capa: k }); else if (/\bmas\b(?!.*(oscur|clar))|sube|alto|fuerte|presencia/.test(s) && !/baja/.test(s)) O.push({ op: 'vol', capa: k, v: 2 }); else if (/menos|\bbaja\b|bajalo|bajala|flojo|bajito/.test(s)) O.push({ op: 'vol', capa: k, v: -2.5 }); else if (/oscur|tapad|nubl/.test(s)) O.push({ op: 'tono', capa: k, v: -.18 }); else if (/clar|brill|abiert/.test(s)) O.push({ op: 'tono', capa: k, v: .14 }); else O.push({ op: 'otra', capa: k }); }
  if (!cs.length && !O.length) { if (/oscur|tapad|nubl|serio/.test(s)) for (const k of ['aco', 'fon', 'res']) { if (E.cap[k]) O.push({ op: 'tono', capa: k, v: -.16 }); } else if (/larg/.test(s) && E.partes) O.push({ op: 'larga', v: 1 }); else if (/cort/.test(s) && E.partes) O.push({ op: 'larga', v: -1 }); else if (/vacia|aire|respira|limpi/.test(s)) O.push({ op: 'aire' }); } return O; };
/** Hace los encargos. Devuelve lo que ha hecho, en cristiano; { otra: capa } si hay que ir a elegir. */
T.haz = (E, O) => { const di = []; let otra = null; for (const x of (O || []).slice(0, 6)) { const k = x.capa, v = +x.v; if (k && !C[k]) continue; if (x.op === 'tempo' && v >= 60 && v <= 180) { E.bpm = v; di.push(`La he puesto a ${v}`); } else if (x.op === 'quita' && E.cap[k]) { T.quita(E, k); di.push(`Fuera ${PV[k]}`); } else if (x.op === 'vol' && E.cap[k] && v) { E.vol[k] = clamp((E.vol[k] || 0) + clamp(v, -6, 6), -14, 8); di.push(`${v > 0 ? 'Subo' : 'Bajo'} ${PV[k]}`); } else if (x.op === 'tono' && E.cap[k] && v) { for (const t of E.cap[k].tr) t.fx.fil = r3(clamp((t.fx.fil || 0) + clamp(v, -.4, .4), -.85, 0)) || undefined; di.push(`${v < 0 ? 'Oscurezco' : 'Abro'} ${PV[k]}`); } else if (x.op === 'larga' && E.partes) { const p = E.partes.reduce((a, b) => b.c > a.c ? b : a); p.c = clamp(p.c + (v < 0 ? -8 : 8), 4, 32); di.push(v < 0 ? 'La he acortado' : 'La he alargado'); } else if (x.op === 'aire') { const q = ['per', 'res', 'fon'].find((z) => E.cap[z] && !E.mudo[z]); if (q) { E.vol[q] = (E.vol[q] || 0) - 4; di.push(`Bajo ${PV[q]} para que respire`); } } else if (x.op === 'otra' && k && T.ORDEN[E.est].includes(k)) otra = k; } return { di, otra }; };
T.quita = (E, k) => { delete E.cap[k]; E.salta[k] = 1; if (E.partes) { for (const p of E.partes) delete p.on[k]; arregla(E, E.partes); } };
/** Lo que se le cuenta a Claude cuando la página puede preguntarle. */
T.encargo = (E, txt) => `Eres el profesor de música de una app para montar canciones por capas. La persona sabe poco y quiere aprender. Habla en español de España, cercano y sin tecnicismos, en una o dos frases cortas.\nCanción: ${E.est}, ${Math.round(E.bpm)} BPM. Capas puestas: ${Object.keys(E.cap).join(', ') || 'ninguna'} (bom bombo, rum retumbe, bat palmas y platos, per percusión, baj bajo, aco acordes o melodía, fon fondo, res respuesta, voz voz).${E.partes ? ` Partes: ${E.partes.map((p) => `${p.n} (${p.c}): ${Object.keys(p.on).filter((k) => p.on[k]).join(' ')}`).join('; ')}.` : ''}\nLa persona dice: "${txt.replace(/"/g, "'").slice(0, 300)}"\nResponde SOLO con JSON: {"di": "lo que le contestas: qué haces y por qué, o la explicación si solo pregunta", "haz": [encargos, como mucho cuatro, o vacío si solo pregunta]}. Encargos posibles: {"op":"vol","capa":"bom","v":2} en decibelios de -6 a 6; {"op":"tono","capa":"aco","v":-0.2} más oscuro (negativo) o más claro; {"op":"quita","capa":"per"}; {"op":"otra","capa":"baj"} para que elija otra; {"op":"tempo","v":126}; {"op":"larga","v":1} o -1; {"op":"aire"}.`;
})();
