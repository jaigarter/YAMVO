/* Productor: monta canciones de muchas capas alrededor de lo que haya, escribe cada parte
   escuchando a las demás, mide la mezcla y dice qué le falta a la canción. */
window.Y = window.Y || {};
(() => {
  const D = Y.data, pick = D.pick, rnd = Math.random, ROLES = Object.keys(D.ROLE).filter(r => r !== 'original'), KIND = { original: 'loop', bombo: 'kick', bateria: 'rhythm', break: 'loop', percu: 'loop', textura: 'loop', bajo: 'bass', sub: 'bass', acordes: 'chords', colchon: 'chords', arpegio: 'chords', melodia: 'lead', contra: 'lead', voz: 'vox', coros: 'vox' };
  // Con qué viste cada sitio las capas que su escena no trae
  const PAL = {
    jersey: 'break l:hq-1 percu l:pandereta colchon b:barrasluz arpegio b:muteada contra b:trompatap coros S:grito voz S:fs melodia b:saxo',
    azotea: 'break l:br-trapecio percu l:pm-3 colchon b:coro arpegio b:muteada contra b:alto voz S:ab coros S:latina melodia b:flauta',
    chicago: 'break l:t9-3 percu l:latas colchon b:coro melodia b:pitido8 arpegio b:pluck contra b:staccato voz S:rebelde coros S:grito',
    detroit: 'break l:t9-5 percu l:pm-4 colchon b:solina arpegio b:pluck contra b:flauta voz S:ea coros S:susurro melodia b:silbido',
    rimini: 'break l:hq-3 percu l:shaker colchon b:alba arpegio b:arpa contra b:violin voz S:es coros S:latina melodia b:saxolargo',
    pirata: 'break l:br-azulejo percu l:dosporcuatro colchon b:juno arpegio b:clavi contra b:pizzicato voz S:f coros S:grito2 melodia b:pluck',
    sheffield: 'break l:t9-4 percu l:madera colchon b:coro voz S:discurso coros S:grito contra b:staccato arpegio b:pluck melodia b:pitido8',
    niebla: 'break l:br-trapecio percu l:pm-13 colchon b:tubos contra b:flauta arpegio b:pluck voz S:norfolk coros S:susurro melodia b:sordina',
    domingo: 'break l:br-patio percu l:bongos colchon b:solina arpegio b:pluck contra b:flauta voz S:e coros S:grito2 melodia b:saxo',
    filtro: 'break l:hq-5 percu l:pandereta colchon b:solina arpegio b:arpa contra b:saxo voz S:ab coros S:grito melodia b:muteada',
    escalera: 'break l:jaz-3 percu l:rtro-4 colchon b:chelos arpegio b:pizzicato contra b:sordina voz S:rebelde coros S:grito melodia b:vertical',
    tienda: 'break l:jaz-1 percu l:bongos colchon b:orquesta arpegio b:cuarto contra b:trompeta voz S:grito coros S:grito2 melodia b:sordina',
    mascara: 'break l:rtro-2 percu l:pandereta colchon b:orquesta arpegio b:arpa contra b:clarinete voz S:discurso coros S:grito2 melodia b:travesera',
    parque: 'break l:rtro-7 percu l:latas colchon b:juno arpegio b:pluck contra b:trombon voz S:grito2 coros S:grito melodia b:trompeta',
    bloque: 'break l:tr8-7 percu l:madera colchon b:coroah arpegio b:pizzicato contra b:staccato voz S:eg coros S:rebelde melodia b:violin',
    buhardilla: 'break l:jaz-5 percu l:madrugada colchon b:violas arpegio b:cuarto contra b:fliscorno voz S:discurso coros S:ea melodia b:alto',
    carta: 'percu l:shaker colchon b:corouh arpegio b:arpa contra b:violin voz S:eb coros S:ec melodia b:fieltro',
    fundicion: 'break l:te-5 percu l:latas colchon b:solina arpegio b:pluck contra b:silbido voz S:e coros S:grito melodia b:hoover',
    baile: 'break l:smb-3 percu l:tumbao arpegio b:muteada contra b:travesera voz S:latina coros S:grito2 melodia b:silbido',
  };
  for (const k in PAL) { const a = PAL[k].split(' '), o = {}; for (let i = 0; i < a.length; i += 2) o[a[i]] = a[i + 1]; for (const [kind, snd, src] of D.SCENES[k].tracks) { const r = { kick: 'bombo', rhythm: 'bateria', bass: 'bajo', chords: src === 'pad' ? 'colchon' : 'acordes', lead: 'melodia', vox: 'voz' }[kind]; if (r && !(r === 'acordes' && o.acordes)) o[r] = snd; } o.acordes ||= 'b:steinway'; o.textura = 'l:polvo'; PAL[k] = o; }
  const LOW = /subsuelo|pitido$|se35|filtrado|ocho|retumbo|roto/; // bajos que ya son casi todo grave: la segunda capa va por arriba

  // Sitio de cada capa en la mezcla: volumen, panorama, por dónde se corta y cuánto eco lleva
  const MIX = {
    bombo: { vol: 0.8, pan: 0 }, bateria: { vol: 0.76, pan: 0 }, break: { vol: 0.52, pan: 0.1, hp: 240 }, percu: { vol: 0.46, pan: -0.3, hp: 260 }, textura: { vol: 0.42, pan: 0.2, hp: 420 },
    bajo: { vol: 1, pan: 0 }, sub: { vol: 0.8, pan: 0, tone: 0.2 }, acordes: { vol: 0.7, pan: 0.12, hp: 190, space: 0.22 }, colchon: { vol: 0.42, pan: -0.08, hp: 280, space: 0.38, tone: 0.72 }, arpegio: { vol: 0.55, pan: 0.42, hp: 340, space: 0.32, tone: 0.75 },
    melodia: { vol: 0.64, pan: -0.14, space: 0.32 }, contra: { vol: 0.46, pan: -0.42, hp: 300, space: 0.4 }, original: { vol: 0.6, pan: 0, hp: 160, space: 0.12 }, voz: { vol: 0.86, pan: 0, space: 0.3 }, coros: { vol: 0.66, pan: 0.36, hp: 320, space: 0.42 },
  };

  // Quién manda en cada sitio, en dB sobre lo normal. En el drill la canción es el 808; en el techno y el baile, el bombo y lo que le cuelga
  const LEAN = { bloque: { bajo: 2.5, bateria: 0.5, acordes: -0.5, colchon: -1.5, arpegio: -1 }, baile: { bajo: 2.5, colchon: -2 }, fundicion: { bajo: 1.5 }, escalera: { bajo: 1 }, mascara: { bajo: 1 } }, lean = (P, r) => LEAN[P.style]?.[r] || 0;

  // ---------- Escribir ----------
  const occ = (...L) => { const o = new Float32Array(32); for (const n of L.flat()) for (let i = n.s; i < Math.min(32, n.s + n.l); i++) o[i] = 1; return o; };
  const over = (N, o) => { let a = 0, b = 0; for (const n of N) for (let i = n.s; i < Math.min(32, n.s + n.l); i++) { a += o[i]; b++; } return b ? a / b : 0; };
  const best = (n, make, score) => { let B, s = -1e9; for (let i = 0; i < n; i++) { const x = make(i); if (!x) continue; const v = score(x) + rnd() * 0.35; if (v > s) { s = v; B = x; } } return B; };
  const partOf = (P, r, side) => P.order.filter(t => D.roleOf(P, t) === r && P.tr[t].notes).flatMap(t => (side && P.tr[t].b?.notes) || P.tr[t].notes);
  const CELL = ['x--.x--.x-..x---', 'x-..x-..x---....', '..x-..x-x---....', 'x..x..x-..x-....', 'x--x--x---......', '..x.x-..x---x-..', 'x---..x-x-..x-..', 'x-x-x---..x-x---', '....x-x-x---....', 'x-----x-----x---', 'x.x.x---x.x.x---', '...x--x--x--....', 'x-------x-x-x---', '......x-x-x-x---', 'x--x--x--x--x-x-', '..x---x---..x---'];
  const rhythmOf = s => D.parseNotes(s + '................').filter(n => n.s < 16);

  // Una frase que se pega: motivo de un compás, se repite, y al final contesta. Se escriben muchas y gana la mejor
  function hook(P, { avoid, first, sparse, S } = {}) {
    const N = D.PENTA.length, ch = [0, 1, 2, 3].map(i => D.tones(P, P.chords[i])), pc = r => D.PENTA[r % N];
    const one = i => {
      if (S?.lead && !first && i < S.lead.length) return D.parseNotes(S.lead[i]);
      const A = first ? first.filter(n => n.s < 16) : rhythmOf(pick(CELL)), B = rnd() < 0.45 ? A : [...A.filter(n => n.s < 8), ...rhythmOf(pick(CELL)).filter(n => n.s >= 8)].map(n => ({ ...n, l: Math.min(n.l, 16 - n.s) }));
      const walk = (n, r) => { const out = []; for (let i = 0; i < n; i++) { out.push(r); const x = rnd(); r += (x < 0.18 ? 0 : x < 0.68 ? 1 : x < 0.9 ? 2 : 3) * (rnd() < (r > 5 ? 0.32 : 0.6) ? 1 : -1); r = Math.max(0, Math.min(9, r)); } return out; };
      const pa = first ? A.map(n => n.r) : walk(A.length, 2 + Math.floor(rnd() * 5)), up = first ? pick([0, 1, 2]) : 0, pb = B.map((n, j) => (A[j] && A[j].s === n.s && rnd() < 0.8 ? Math.min(9, pa[j] + up) : null)), w = walk(B.length, pb.find(x => x != null) ?? 4);
      const out = [...A.map((n, j) => ({ ...n, r: pa[j] })), ...B.map((n, j) => ({ ...n, s: n.s + 16, r: pb[j] ?? w[j] }))]; if (out.length) out[out.length - 1].r = pick(first ? [5, 0] : [3, 5, 2, 0]); return out;
    };
    return best(110, one, L => {
      if (L.length < 2) return -9; let s = 0, prev = null; const lo = Math.min(...L.map(n => n.r)), hi = Math.max(...L.map(n => n.r));
      for (const n of L) {
        const b = n.s >> 4, strong = n.s % 4 === 0 || n.l >= 3; for (const c of [ch[b], ch[b + 2]]) { const k = pc(n.r); if (c.includes(k)) s += strong ? 0.5 : 0.15; else if (c.some(x => [1, 11].includes((x - k + 12) % 12))) s -= strong ? 0.8 : 0.2; }
        if (prev != null) { const j = Math.abs(n.r - prev); if (j > 3) s -= 0.5 * (j - 3); } prev = n.r;
      }
      s /= Math.sqrt(L.length); const span = hi - lo, want = sparse ? 5 : 9; s -= Math.abs(L.length - want) * 0.16; s -= span < 2 ? 1 : span > 6 ? (span - 6) * 0.5 : 0; if (hi > 8) s -= 0.4;
      const a = L.filter(n => n.s < 16), b = L.filter(n => n.s >= 16); s += 1.1 * a.filter(x => b.some(y => y.s === x.s + 16 && y.r === x.r)).length / Math.max(a.length, b.length, 1); // lo que se repite se recuerda
      if (avoid) s -= 2.4 * over(L, avoid); return s;
    });
  }
  const tail = (a, b) => [...a.filter(n => n.s < 16).map(n => ({ ...n, l: Math.min(n.l, 16 - n.s) })), ...b.filter(n => n.s >= 16)];

  // Escribe la parte de una pista sabiendo qué hacen las otras
  function write(P, id, S = D.scene(P)) {
    const T = P.tr[id], r = D.roleOf(P, id), k = T.k, voz = r === 'voz' ? [] : partOf(P, 'voz'), kick = P.order.map(t => P.tr[t]).find(x => x.k === 'kick')?.pat?.K || []; delete T.like; delete T.b; if (/^S:~/.test(T.snd)) return D.sing(P, T); if (/^v:/.test(T.snd)) { T.let ||= P.letra || Y.canto.reserva(P); return Y.canto.melody(P, T); }
    if (k === 'kick') { D.idea(P, id, S); const K = [...(T.pat.K || [])]; if (K[24]) { K[28] = 0; K[30] = pick([0, 0.8]); K[31] = 0; T.b = { pat: { K } }; } return; }
    if (k === 'rhythm') {
      D.idea(P, id, S); const b = JSON.parse(JSON.stringify(T.pat)), s = b.s ||= Array(32).fill(0); for (const [i, v] of pick([[[22, 0.4], [27, 0.55], [30, 0.7]], [[23, 0.4], [26, 0.5], [29, 0.6], [31, 0.8]], [[19, 0.35], [27, 0.6], [30, 0.5]]])) s[i] ||= v;
      if (rnd() < 0.5) (b.p ||= Array(32).fill(0))[pick([25, 27, 29])] = 0.7; T.b = { pat: b }; return;
    }
    if (k === 'loop') { T.notes = [{ s: 0, l: 32, r: 0 }]; if (r === 'break') T.b = { notes: D.parseNotes(pick(['x---------------x-------x-x-xxxx', 'x---------------x-----x-----....', 'x-----------------------x---x-x-'])) }; return; }
    if (r === 'bajo') {
      const L = [...(S.bass || []), ...pick(Object.values(D.SCENES)).bass], make = () => { const n = D.parseNotes(pick(L)); return rnd() < 0.35 ? n.map(x => (x.s % 16 > 11 && rnd() < 0.5 ? { ...x, r: pick([0, 2, 3, 4]) } : x)) : n; };
      T.notes = best(30, make, n => { let s = 0; for (const x of n) s += (kick[x.s] ? -0.5 : x.s % 4 === 2 ? 0.35 : 0.12) + (x.r === 0 ? 0.12 : 0); return s / Math.sqrt(n.length) - Math.abs(n.length - 11) * 0.06 + (S.bass?.some(z => D.parseNotes(z)[1]?.s === n[1]?.s) ? 0.3 : 0); });
      T.b = { notes: tail(T.notes, make()) }; if (S.slide) { D.slides(T.notes); D.slides(T.b.notes); } return;
    }
    if (r === 'sub') { const B = P.order.find(t => D.roleOf(P, t) === 'bajo' && t !== id); if (B) { T.like = B; T.notes = []; } else D.idea(P, id, S); return; }
    if (r === 'acordes') {
      const o = occ(voz, partOf(P, 'melodia')), b = partOf(P, 'bajo'), L = (T.src && S[T.src]) || [...S.chords || [], ...pick(Object.values(D.SCENES)).chords || []];
      T.notes = best(16, () => D.parseNotes(pick(L)), n => -1.1 * over(n, o) - 0.7 * n.filter(x => b.some(y => y.s === x.s)).length / n.length + (S.chords?.some(z => JSON.stringify(D.parseNotes(z)) === JSON.stringify(n)) ? 0.35 : 0)); T.b = { notes: tail(T.notes, D.parseNotes(pick(L))) }; return;
    }
    if (r === 'colchon') { T.notes = D.parseNotes(pick(D.PAD)); return; }
    if (r === 'arpegio') { T.arp = pick(['sube', 'salta', 'baja']); T.notes = D.parseNotes(pick(['x.x.x.x.x.x.x.x.', 'x..x..x..x..x.x.', '..x.x.x...x.x.x.', 'x.xx.x.xx.x.xx.x', '..xx..xx..xx..xx', 'x..x..x.x..x..x.'])); T.b = { notes: D.parseNotes(pick(['x.x.x.x.x.x.x.x.x.x.x.x.xxxxxxxx', 'x..x..x..x..x.x.xxx.xxx.xxx.xxx.'])) }; return; }
    if (r === 'melodia') { const avoid = voz.length ? occ(voz) : null; T.notes = hook(P, { avoid, S }); T.b = { notes: hook(P, { avoid, first: T.notes }) }; return; }
    if (r === 'contra') { const avoid = occ(partOf(P, 'melodia'), voz); T.notes = hook(P, { avoid, sparse: true }); T.b = { notes: hook(P, { avoid: occ(partOf(P, 'melodia', 1), partOf(P, 'voz', 1)), sparse: true, first: T.notes }) }; return; }
    if (!/^S:/.test(T.snd)) { D.idea(P, id, S); return; }
    if (r === 'voz') { D.sing(P, T); const a = T.notes; D.sing(P, T); T.b = { notes: T.notes }; T.notes = a; return; }
    chops(P, T, occ(voz)); const a = T.notes; chops(P, T, occ(partOf(P, 'voz', 1))); T.b = { notes: T.notes }; T.notes = a;
  }
  // Coros: gritos cortos y cortados que caen justo donde la voz respira
  function chops(P, T, o) {
    const R = Object.keys(T.smp || {}).map(r => [+r, Y.lib.steps(T.smp[r], P)]).sort((a, b) => a[1] - b[1]).slice(0, 4); if (!R.length) return; const [A, B] = [pick(R), pick(R)];
    const F = ['........x...........x...x.......', '......x.......x.......x.....x...', '............x.x.............x.x.', '..x..x............x..x..........', 'x...............x.......x.x.x...', '..............x...............x.', '....x.......x.......x.......x...'];
    const n = best(14, () => [...pick(F)].flatMap((c, s) => (c === 'x' ? [s] : [])).map((s, i, L) => { const [r, w] = i % 3 === 2 ? B : A; return { s, r, l: Math.max(1, Math.min(w, (L[i + 1] ?? 32) - s, 6)) }; }), N => -2.5 * over(N, o) + N.length * 0.05); T.notes = n;
  }

  // ---------- Montar ----------
  const sceneOf = k => (D.SCENES[k] ? k : Y.gusto.any() ? Y.gusto.style() : pick(Object.keys(D.SCENES)));
  function addRole(P, r, snd, S) {
    const bajo = P.tr[P.order.find(t => D.roleOf(P, t) === 'bajo')]; if (r === 'sub') snd = LOW.test(bajo?.snd || '') ? 'b:se10' : 'b:subsuelo';
    const id = D.add(P, snd.startsWith('l:') ? 'loop' : KIND[r], snd, r === 'colchon' ? 'pad' : undefined), T = P.tr[id]; T.role = r; T.y = 1; place(P, id, true); if (r === 'sub' && snd === 'b:se10') Object.assign(T, { hp: 200, tone: 0.7, vol: 0.62, oct: 1 }); write(P, id, S); return id;
  }
  function place(P, id, all) { const T = P.tr[id], M = MIX[D.roleOf(P, id)], sub = P.order.some(t => D.roleOf(P, t) === 'sub'); for (const k of ['vol', 'tone', 'space']) if (all && M[k] != null) T[k] = M[k] * (k === 'vol' ? 10 ** (lean(P, D.roleOf(P, id)) / 40) * (/^k:(chicago|cinta)$/.test(T.snd) ? 0.74 : 1) : 1); T.vol = Math.min(1.2, T.vol); // esas dos cajas vienen muy apretadas
    T.pan ??= M.pan; T.hp ??= M.hp; if (D.roleOf(P, id) === 'bajo' && sub && !LOW.test(T.snd)) T.hp = 85; }
  const sort = P => { const at = t => (P.tr[t].snd[0] === 'p' ? -1 : ROLES.indexOf(D.roleOf(P, t))); P.order = [...P.order].sort((a, b) => at(a) - at(b)); };
  const NAMES = ['Kiosco de guardia', 'Última ronda', 'Llaves en el buzón', 'Sudor en la pared', 'Taxi a las siete', 'La vecina de abajo', 'Humo azul', 'Portal 14', 'Se nos hace de día', 'Hielo picado', 'Baja al sótano', 'Tu chaqueta en mi silla', 'Persiana a medias', 'Agosto cerrado', 'La última y nos vamos', 'Neón de farmacia', 'Dos trenes', 'Nadie llama al timbre', 'Pisos vacíos', 'Suelo pegajoso', 'Ropa de ayer', 'Mañana te llamo', 'Doble fondo', 'Cinta sin nombre'];

  // Un sample tocado de verdad que haga ese papel; si la canción ya tiene acordes, uno que los respete
  const REAL = { acordes: /^(Piano|Rhodes|Órgano|Guitarra|Discos)/, colchon: /^Cuerdas/, arpegio: /^Arpegios/, melodia: /^(Vientos|Guitarra)/, contra: /^(Vientos|Guitarra)/, bajo: /^Bajo/ };
  function sample(P, r, { free, cat, bpm = P.bpm } = {}) {
    const L = Y.BANK.loop.filter(x => x[6] && (cat || REAL[r]).test(x[4]) && (x[6].r === (r === 'contra' ? 'melodia' : r) || (r === 'acordes' && x[6].r === 'disco'))); if (!L.length) return null;
    const S = L.map(x => { const id = 'l:' + x[0]; return [(free ? Math.min(1, new Set(x[6].ch).size / 3) : 3 * Y.lib.suits(id, P)) - Math.abs(Math.log2(x[3] / bpm)) * 2.5 + rnd() * 0.7, id]; }).sort((a, b) => b[0] - a[0]);
    return !free && Y.lib.suits(S[0][1], P) < 0.7 ? null : S[0][1];
  }
  // Otro sonido que haga lo mismo: de la misma familia, y si es un bucle, de un tempo parecido. Solo grabaciones que se puedan publicar
  const BELL = /^b:(campana|glock|cristal|tubulares|chimes|cencerro|xilofono|balafon|marimba|mbira|kalimba)$/; // de lata si nadie las pide
  const OLD = /^S:(fisk|norfolk|south|dinw)/, fam = (id, k) => Y.lib.catalog(k).find(g => g.items.some(x => x[0] === id))?.items;
  function vari(P, r, snd) {
    const k = KIND[r]; if (r === 'break' || r === 'percu') {
      const re = r === 'percu' ? (P.hop ? /^(Percusión del mundo|Samba|Scratch)/ : /^(Percusión del mundo|Samba|Bucles de 808|House, sin)/) : P.style === 'buhardilla' ? /^(Jazz|Baterías de vinilo)/ : P.hop === 1 ? /^(Hip hop|Baterías de vinilo|Jazz)/ : P.hop ? /^(Hip hop|Bucles de 808|Batería de banda)/ : P.style === 'fundicion' || (/chicago|detroit|sheffield/.test(P.style) && rnd() < 0.5) ? /^Techno/ : P.style === 'baile' ? /^(Samba|Bucles de 808)/ : /^(House|Bucles de 909|Breaks|Batería de banda)/;
      const L = Y.BANK.loop.filter(x => !x[6] && re.test(x[4]) && Math.abs(Math.log2(x[3] / P.bpm)) < 0.2 && (r === 'break' || !/grave/.test(x[2]))); return L.length ? 'l:' + pick(L)[0] : snd;
    }
    if (/colchon|arpegio|melodia|contra/.test(r) && rnd() < 0.4) { const id = sample(P, r); if (id) return id; }
    if (/^[vt]:/.test(snd)) return snd; if (snd.startsWith('S:')) { const g = Y.lib.catalog('vox').find(g => g.items.some(x => x[0] === snd)); return Y.gusto.choose((OLD.test(snd) ? Y.lib.catalog('vox').find(x => x.n === 'Cantantes') : g).items.filter(x => !OLD.test(x[0])))[0]; }
    if (!snd.startsWith('b:')) return snd; const L = (fam(snd, k) || []).filter(x => x[0] !== snd && !BELL.test(x[0])); if (r === 'acordes' && /-(m9|m7|m11|maj7|sus)$/.test(snd)) return pick(L.filter(x => x[0].endsWith(snd.match(/-\w+$/)[0])).concat([[snd]]))[0]; return L.length ? Y.gusto.choose(L)[0] : snd;
  }
  // '?Piano' = «el que mejor vaya de esa carpeta»
  const CAT = ['Piano', 'Rhodes', 'Órgano', 'Guitarra', 'Discos'], find = (P, r, snd, free) => (snd?.[0] === '?' ? sample(P, r, { free, cat: new RegExp('^' + snd.slice(1)) }) || PAL[sceneOf(P.style)][r] : snd);
  const drop = (P, t) => { P.order.splice(P.order.indexOf(t), 1); delete P.tr[t]; for (const s of P.song) delete s.on[t]; };
  const RID = { jersey: /^(Órgano|Piano)/, azotea: /^(Rhodes|Guitarra)/, chicago: /^Piano/, detroit: /^Rhodes/, rimini: /^Piano/, pirata: /^Rhodes/, sheffield: /^Rhodes/, niebla: /^(Rhodes|Órgano)/, domingo: /^(Órgano|Piano)/, filtro: /^(Guitarra|Discos)/, escalera: /^(Piano|Discos)/, tienda: /^(Rhodes|Discos)/, mascara: /^(Discos|Rhodes|Guitarra)/, parque: /^(Guitarra|Piano)/, bloque: /^Piano/, buhardilla: /^(Piano|Rhodes)/, carta: /^(Guitarra|Piano)/, fundicion: /^(Rave|Piano)/, baile: /^Baile/ };

  // Añade todas las capas que falten alrededor de lo que ya hay. o: {a, b} sitios que se cruzan, {snd} sonidos por papel, {sin} papeles que no
  function build(P, o = {}) {
    const a = sceneOf(o.a || P.style), b = o.b ? sceneOf(o.b) : a, A = D.SCENES[a], B = D.SCENES[b], empty = !P.order.length, had = P.order.filter(t => !P.tr[t].y).length;
    if (o.letra) { if (o.snd) sung(P, o); else P.letra = o.letra; } if (empty && o.gusto) { const g = Y.gusto.lean(a); o = { ...o, bpm: o.bpm || g.bpm, chords: o.chords || g.chords }; }
    if (empty) { P.style = a; P.hop = A.hop; P.rich = !B.plain; P.bpm = o.bpm || Math.round(b === a ? A.bpm : A.hop || B.hop ? A.bpm : A.bpm * 0.7 + B.bpm * 0.3); P.swing = A.sw; P.mac = { filter: 0, space: (A.mac.space + B.mac.space) / 2, punch: A.mac.punch }; if (o.key != null) P.key = o.key; if (o.chords) P.chords = [...o.chords]; else D.chords(P, B); }
    if (o.snd) { const snd = {}; for (const r in o.snd) snd[r] = find(P, r, o.snd[r], !o.chords && (empty || o.auto)); o = { ...o, snd }; }
    // Casi la mitad de las canciones nacen de un sample: primero se elige la grabación y todo lo demás sigue sus acordes
    const base = Object.values(o.snd || {}).find(x => Y.lib.tune(x)); if (base && !P.order.some(t => Y.lib.tune(P.tr[t].snd))) P.chords = [...Y.lib.tune(base).ch];
    else if (!o.chords && !o.snd?.acordes && !o.sin?.includes('acordes') && (empty || o.fresh) && rnd() < (P.hop === 1 ? 0.75 : 0.45)) { const id = sample(P, 'acordes', { free: true, cat: RID[b] }); if (id) { for (const t of P.order.filter(t => D.roleOf(P, t) === 'acordes' && P.tr[t].y)) drop(P, t); o = { ...o, snd: { ...o.snd, acordes: id } }; P.chords = [...Y.lib.tune(id).ch]; for (const t of P.order) if (P.tr[t].k === 'lead' && P.tr[t].y && !P.tr[t].lock) P.tr[t].notes = []; } }
    if (P.order.length < 4 || o.auto) P.auto = true;
    for (const t of P.order) { const T = P.tr[t]; T.role = D.roleOf(P, t); }
    const rhythm = /bombo|bateria|break|percu|bajo|sub/, have = new Set(P.order.map(t => P.tr[t].role)), made = [];
    for (const r of ['bombo', 'bateria', 'bajo', 'sub', 'voz', 'melodia', 'acordes', 'colchon', 'arpegio', 'contra', 'coros', 'break', 'percu', 'textura']) {
      if (have.has(r) || (r === 'textura' && !o.snd?.textura) /* el ruido de vinilo, solo si se pide */ || o.sin?.includes(r) || (A.sin?.includes(r) && !o.snd?.[r]) || P.order.length >= 24 || (r === 'sub' && P.order.some(t => P.tr[t].k === 'loop' && P.tr[t].role === 'bajo'))) continue; const from = rhythm.test(r) ? a : b; let snd = o.snd?.[r] || PAL[from][r]; if (!o.snd?.[r] && r !== 'textura' && r !== 'sub' && rnd() < (o.vary ? (/bombo|bateria/.test(r) ? 0.3 : 0.7) : empty && /break|percu|arpegio|contra|coros/.test(r) ? 0.4 : 0)) snd = vari(P, r, snd); if (o.vary && OLD.test(snd)) snd = vari(P, r, snd); made.push(addRole(P, r, snd, D.SCENES[from]));
    }
    for (const t of P.order) { const T = P.tr[t]; if (!made.includes(t)) { place(P, t, !!T.y); if (T.like) continue; if (T.pat ? !Object.keys(T.pat).length : !T.notes.length) write(P, t, A); else if (!T.lock && !T.b && T.k !== 'loop') { const keep = JSON.stringify(T.notes || T.pat), T2 = JSON.parse(JSON.stringify(P)); write(T2, t, A); if (T.k === 'lead') T.b = { notes: hook(P, { first: T.notes, avoid: occ(partOf(P, 'voz')) }) }; else if (T.k === 'bass') T.b = { notes: tail(JSON.parse(keep), T2.tr[t].b.notes) }; else if (/^S:/.test(T.snd) || T.k === 'rhythm') T.b = T2.tr[t].b; } } }
    sort(P); P.song = D.song(P, o.form || 'corta'); if (o.mom) { let i = 0; for (const s of P.song) if (s.m) s.m = o.mom[i++ % o.mom.length]; }
    const F = empty && A.hop !== 1 && ((o.gusto && Y.gusto.feel(a)) || (rnd() < 0.6 && Y.gusto.fab(a))); if (F) Y.pieza.beat(P, A, F, F);
    turns(P); if (/^Mi tema/.test(P.name) || o.name) P.name = o.name || pick(NAMES); return { made: made.length, had };
  }
  /* Que no hablen todos a la vez: en cada sección canta uno y contesta otro, la armonía la llevan dos como mucho y al ritmo le acompaña uno.
     Las capas siguen ahí, pero se turnan. Lo tuyo y lo fijado no se toca */
  function turns(P) {
    let n = 0; const seen = {}; P.song.forEach((s, i) => {
      const at = r => P.order.filter(t => s.on[t] && P.tr[t].on && D.roleOf(P, t) === r), off = (...R) => { for (const r of R) for (const t of at(r)) if (P.tr[t].y && !P.tr[t].lock) { s.on[t] = false; n++; } }, has = r => at(r).length > 0;
      const k = (seen[s.t] = (seen[s.t] || 0) + 1), last = s.t === 'drop' && !P.song.slice(i + 1).some(x => x.t === 'drop');
      if (has('voz')) { if (has('melodia') && !last) off('melodia'); if (last && has('melodia')) off('contra', 'coros'); else off(k % 2 && has('coros') ? 'contra' : has('contra') ? 'coros' : 'contra'); } else if (has('melodia')) off(has('contra') ? 'coros' : 'contra');
      if (has('original') && has('acordes')) off('colchon', 'arpegio'); else if (has('acordes') || has('original')) off(!has('arpegio') || (has('colchon') && (s.t === 'break' || k % 2 === 0)) ? 'arpegio' : 'colchon');
      if (has('break') && has('percu') && !last) off(k % 2 ? 'percu' : 'break');
    }); return n;
  }
  // Otra versión: reescribe lo que puso el productor. Lo tuyo y lo fijado no se toca
  function again(P, o = {}) {
    const free = P.order.filter(t => P.tr[t].y && !P.tr[t].lock), S = D.SCENES[sceneOf(P.style)], alt = PAL[pick(Object.keys(PAL))];
    if (!P.order.some(t => P.tr[t].lock && ['bass', 'chords', 'lead'].includes(P.tr[t].k))) { const L = P.order.find(t => Y.lib.tune(P.tr[t].snd) && D.roleOf(P, t) === 'acordes'), id = L && free.includes(L) && sample(P, 'acordes', { free: true }); if (id) { P.tr[L].snd = id; P.chords = [...Y.lib.tune(id).ch]; } else if (!L) D.chords(P, S); }
    for (const t of free) { const T = P.tr[t], r = T.role; if (/arpegio|contra|coros|percu|break|colchon/.test(r) && !Y.lib.tune(T.snd) && alt[r] && rnd() < 0.5) { T.snd = alt[r]; if (/^S:/.test(T.snd)) T.smp = Y.lib.setRows(T.snd); } }
    const at = ['bombo', 'bateria', 'bajo', 'sub', 'voz', 'melodia']; for (const t of [...free].sort((x, y) => (at.indexOf(P.tr[x].role) + 20) % 20 - (at.indexOf(P.tr[y].role) + 20) % 20)) write(P, t, S);
    P.song = D.song(P, o.form || (P.song.reduce((s, x) => s + x.bars, 0) > 130 ? 'club' : 'corta')); turns(P); return free.length;
  }

  // Cruce: el ritmo se queda; armonía, melodía y voces pasan a sonar a otro sitio
  function cross(P, b) {
    const S = D.SCENES[b], pal = PAL[b]; for (const t of P.order) P.tr[t].role = D.roleOf(P, t); const go = P.order.filter(t => /acordes|colchon|arpegio|melodia|contra|voz|coros/.test(P.tr[t].role) && !P.tr[t].lock && P.tr[t].snd[0] !== 'u');
    if (!P.order.some(t => P.tr[t].lock && ['bass', 'chords', 'lead'].includes(P.tr[t].k))) D.chords(P, S); P.mac.space = (P.mac.space + S.mac.space) / 2;
    for (const t of go) { const T = P.tr[t]; if (T.k === 'loop') { T.k = KIND[T.role]; T.notes = []; delete T.b; } T.snd = pal[T.role] || pick(Object.values(PAL).map(x => x[T.role]).filter(Boolean)); /* no todos los sitios tienen todos los papeles */ T.smp = /^S:/.test(T.snd) ? Y.lib.setRows(T.snd) : {}; delete T.arp; delete T.src; if (T.role === 'colchon') T.src = 'pad'; }
    for (const r of ['voz', 'melodia', 'acordes', 'colchon', 'arpegio', 'contra', 'coros']) for (const t of go) if (P.tr[t].role === r) write(P, t, S); build(P);
  }

  // ---------- Oído ----------
  const layers = (P, s) => P.order.filter(t => s.on[t] && P.tr[t].on), sec = (P, i) => P.song.slice(0, i).reduce((s, x) => s + x.bars, 0) * 240 / P.bpm, mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const top = P => P.song.reduce((b, s) => (layers(P, s).length > layers(P, b).length ? s : b), P.song[0]);
  const roles = P => new Set(P.order.filter(t => P.tr[t].on).map(t => D.roleOf(P, t)));
  const put = (P, r) => { const id = addRole(P, r, PAL[sceneOf(P.style)][r]), L = D.song(P, 'corta'); for (const t of P.order) if (!P.tr[t].role) P.tr[t].role = D.roleOf(P, t); P.song.forEach(s => { s.on[id] = L.some(x => x.t === s.t && x.on[id]) && !(s.t === 'intro' && r !== 'voz' && r !== 'percu' && r !== 'textura'); }); sort(P); return id; };
  // Cada consejo: qué pasa, por qué importa, cómo se arregla. El primero de la lista es lo siguiente que hay que hacer
  const NEED = [['bombo', 'No hay bombo', 'Sin él no se sabe dónde pisar.'], ['bateria', 'Faltan palmas y charles', 'Son lo que empuja entre bombo y bombo.'], ['bajo', 'No hay bajo', 'Es la mitad de una canción de house.'], ['acordes', 'Faltan acordes', 'Dan la emoción: sin ellos es solo ritmo.'], ['voz', 'No hay ninguna voz', 'Lo que la gente canta al salir suele ser una voz.'], ['percu', 'El ritmo va muy solo', 'Una percusión tocada a mano lo hace humano.'], ['melodia', 'No hay una melodía que se quede', 'Algo que puedas silbar mañana.'], ['colchon', 'Hay hueco detrás', 'Un colchón suave llena la sala sin que se note.'], ['coros', 'La voz no tiene quien le conteste', 'Pregunta y respuesta: el truco más viejo del garage.'], ['sub', 'Al bajo le falta cuerpo', 'Una segunda capa que lo sigue nota a nota.'], ['arpegio', 'Falta algo que brille arriba', 'Un arpegio que sigue tus acordes él solo.'], ['break', 'La batería suena a máquina', 'Un break de verdad por debajo le da vida.'], ['contra', 'La melodía habla sola', 'Otra que le conteste en los huecos.']];
  function advice(P) {
    const A = [], R = roles(P), no = new Set(P.no || []), say = (id, t, w, go, b) => no.has(id) || A.push({ id, t, w, go, b }); if (!P.order.length) return A;
    const S = P.song, len = S.reduce((s, x) => s + x.bars, 0), T = top(P), n = layers(P, T).length;
    for (const [r, t, w] of NEED.slice(0, 5)) if (!R.has(r)) say(r, t, w, P => { put(P, r); return D.ROLE[r]; });
    const dust = P.order.find(t => P.tr[t].on && P.tr[t].snd === 'l:polvo' && !P.tr[t].lock); if (dust) say('ruido', 'Hay ruido de vinilo de fondo', 'Va por debajo de toda la canción. Sin él se oye más limpia.', P => { P.tr[dust].on = false; return 'Sin ruido de fondo'; }, 'Quítalo');
    const mute = P.order.find(t => P.tr[t].on && !P.tr[t].like && (P.tr[t].pat ? !Object.values(P.tr[t].pat).some(x => x.some(Boolean)) : !P.tr[t].notes.length)); if (mute) say('muda' + mute, `${name(P, mute)} está vacía`, 'La pista existe, pero no toca nada.', P => { write(P, mute); return 'Escrita'; });
    if (S.length < 4) say('forma', 'Todavía es un bucle', 'Con entrada, parón y subida ya cuenta algo.', P => { for (const t of P.order) P.tr[t].role = D.roleOf(P, t); P.auto = true; P.song = D.song(P, 'corta'); return 'Canción montada'; });
    else {
      const same = S.findIndex((s, i) => i && S[i - 1].t !== 'intro' && layers(P, s).join() === layers(P, S[i - 1]).join() && s.bars + S[i - 1].bars >= 16); if (same > 0) say('igual', `En ${mmss(sec(P, same))} no pasa nada nuevo`, 'Dos secciones seguidas con las mismas capas: el oído se va.', P => { const L = layers(P, P.song[same]).filter(t => !/bombo|bajo|sub/.test(D.roleOf(P, t))), off = P.order.filter(t => !P.song[same].on[t]); if (off.length) P.song[same].on[pick(off)] = true; else for (const t of L.slice(-2)) P.song[same - 1].on[t] = false; return 'Ahora cambia'; });
      const v = S.findIndex(s => layers(P, s).some(t => /voz|melodia/.test(D.roleOf(P, t)))); if (v > 0 && sec(P, v) > 20) say('pronto', `El gancho tarda ${Math.round(sec(P, v))} segundos`, 'Quien la oye en el móvil decide antes. Asómalo al principio.', P => { const id = P.order.find(t => D.roleOf(P, t) === 'voz') || P.order.find(t => D.roleOf(P, t) === 'melodia'); P.song[0].on[id] = true; return 'El gancho abre la canción'; });
      if (!S.some(s => !layers(P, s).some(t => P.tr[t].k === 'kick') && s.t !== 'intro')) say('respiro', 'El bombo no descansa nunca', 'Quítalo un rato y, cuando vuelva, pegará el doble.', P => { const i = P.song.findIndex(s => s.t === 'drop'), at = i > 0 ? i : P.song.length >> 1; P.song.splice(at, 0, D.section(P, 'break', 8), D.section(P, 'subida', 8)); return 'Hay parón y subida'; });
      if (!S.some(s => s.m)) say('momento', 'No hay ningún momento', 'Un frenazo o un silencio antes del drop: lo que hace levantar la mano.', P => { let i = 0; P.song.forEach((s, k) => { const nx = P.song[k + 1]; if (nx?.t === 'drop' && s.t !== 'drop') s.m = ['corte', 'falso', 'tarta'][i++ % 3]; else if (nx?.t === 'break') s.m = pick(['cinta', 'eco', 'agua']); }); return 'Momentos puestos'; });
    }
    for (const [r, t, w] of NEED.slice(5)) if (!R.has(r) && P.order.length < 24) say(r, t, w, P => { put(P, r); return D.ROLE[r]; });
    if (n > 15) say('mucho', `En el drop suenan ${n} cosas a la vez`, 'Si todo habla, no se oye a nadie.', P => { const s = top(P), L = layers(P, s).filter(t => /textura|contra|break|colchon/.test(D.roleOf(P, t))).slice(0, n - 13); for (const t of L) s.on[t] = false; return 'Más claro'; });
    const loop = P.order.filter(t => P.tr[t].on && !P.tr[t].b && /bajo|melodia|voz|bateria/.test(D.roleOf(P, t)) && !(P.tr[t].snd[0] === 'u')); if (loop.length) say('vuelta', `${name(P, loop[0])} repite siempre lo mismo`, 'Dale una vuelta B: contesta cada pocos compases.', P => { for (const t of loop) vary(P, t); return 'Vueltas nuevas'; });
    if (P.order.length > 4 && !P.order.some(t => P.tr[t].pan)) say('ancho', 'Está todo en el centro', 'Reparte las capas a los lados y se oye cada una.', P => { for (const t of P.order) { P.tr[t].pan = undefined; place(P, t, false); } return 'Abierto a los lados'; });
    if (P.order.length > 5 && P.oido !== sig(P)) say('oido', '¿La escucho y ajusto la mezcla?', 'Oigo cada pista por separado, la mido y pongo cada una en su sitio.', null, 'Escúchala');
    return A;
  }
  const name = (P, t) => D.ROLE[D.roleOf(P, t)];
  const sig = P => P.order.map(t => { const T = P.tr[t]; return t + T.snd + T.on; }).join() + P.bpm;
  function vary(P, t) { const T = P.tr[t], Q = JSON.parse(JSON.stringify(P)); write(Q, t); const N = Q.tr[t]; if (T.pat) T.b = { pat: { ...JSON.parse(JSON.stringify(T.pat)), ...(N.b?.pat?.s && T.k === 'rhythm' ? { s: N.b.pat.s } : {}) } }; else if (T.k === 'lead') T.b = { notes: hook(P, { first: T.notes, avoid: occ(partOf(P, 'voz')) }) }; else T.b = { notes: tail(T.notes, (N.b?.notes || N.notes).filter(n => n.s >= 16)) }; }

  // Lo que debería pesar cada capa, respecto al bombo (dB, medido con la misma vara que usan las plataformas)
  const heavy = P => (/fundicion|baile/.test(P.style) ? 2.2 : 0); // aquí manda el bombo
  const WANT = { bombo: 0, bateria: -2, break: -9.5, percu: -10.5, textura: -20, bajo: -1.5, sub: -6, acordes: -7.5, colchon: -12, arpegio: -13, melodia: -7.5, contra: -12.5, voz: -3.5, coros: -10.5, original: -9.5 };
  async function listen(P, onp) { // graba cada pista a solas en el momento más lleno y la mide
    const s = top(P), L = layers(P, s).filter(t => P.tr[t].snd[0] !== 'u' || Y.lib.buffer(P.tr[t].snd)), out = {}; let i = 0, sum = null, sr;
    const one = async t => {
      const r = await Y.engine.render({ ...P, solo: null }, { from: [{ t: 'loop', bars: 4, on: { ...s.on }, at: s.at, ch: s.ch }], solo: t, master: false, tail: 0.05 }); sr = r.sr;
      const l = Y.dsp.lufs(r.chs, r.sr), m = r.chs[0].map((v, i) => (v + r.chs[1][i]) / 2), rms = x => { let e = 0; for (const v of x) e += v * v; return 10 * Math.log10(e / x.length + 1e-12); }, B = (x, t, f) => Y.dsp.biquad(Y.dsp.biquad(x.slice(), r.sr, t, f), r.sr, t, f);
      out[t] = { l, low: rms(B(m, 'lp', 120)), mid: rms(B(B(m, 'hp', 1000), 'lp', 4000)), air: rms(B(m, 'hp', 6500)) }; if (!sum) sum = r.chs.map(c => c.slice()); else r.chs.forEach((c, k) => { for (let j = 0; j < c.length; j++) sum[k][j] += c[j]; }); onp?.(++i / L.length);
    };
    const q = [...L]; await Promise.all([0, 1, 2].map(async () => { while (q.length) await one(q.shift()); })); return { out, L, sum, sr };
  }
  function mix(P, M) { // convierte lo medido en ajustes, y los cuenta en cristiano
    const said = [], heard = M.L.filter(t => M.out[t].l > -60 && (!P.tr[t].lock || P.tr[t].snd[0] === 'p')); if (heard.length < 2) return said;
    const mates = {}; for (const t of heard) (mates[D.roleOf(P, t)] ||= []).push(t); // si dos hacen lo mismo, se reparten el sitio
    const off = t => M.out[t].l - (WANT[D.roleOf(P, t)] + (P.tr[t].trozos ? 4 : 0) + lean(P, D.roleOf(P, t)) - (/bombo|bajo/.test(D.roleOf(P, t)) ? 0 : heavy(P)) - 10 * Math.log10(mates[D.roleOf(P, t)].length)), L = heard.map(off).sort((a, b) => a - b), ref = L[L.length >> 1], tot = p => 10 * Math.log10(p.reduce((s, x) => s + 10 ** (x / 10), 0) + 1e-12), db = x => Math.abs(x).toFixed(1).replace('.', ',') + ' dB';
    const gain = {}; for (const t of heard) { let d = Math.max(-9, Math.min(9, ref - off(t))); gain[t] = d; }
    const vox = heard.find(t => D.roleOf(P, t) === 'voz'); if (vox) { const rest = heard.filter(t => /acordes|arpegio|melodia|colchon|coros|break/.test(D.roleOf(P, t))), g = M.out[vox].mid + gain[vox] - tot(rest.map(t => M.out[t].mid + gain[t])); if (rest.length && g < -3) { const d = Math.min(3, (-3 - g) / 2); gain[vox] += d * 0.8; for (const t of rest) gain[t] -= d * 0.8; said.push('La voz estaba tapada. Le he abierto sitio entre los acordes y la melodía.'); } }
    const mud = heard.filter(t => !/bombo|bajo|sub/.test(D.roleOf(P, t)) && M.out[t].low + gain[t] > M.out[t].l - 9 && M.out[t].low > -48 && (P.tr[t].hp || 0) < 200); for (const t of mud) P.tr[t].hp = D.roleOf(P, t) === 'bateria' ? 110 : 220; if (mud.length) said.push(`${list(mud.map(t => name(P, t)))}: tenían grave que se peleaba con el bajo. Se lo he quitado.`);
    const lows = heard.filter(t => P.tr[t].k === 'bass'), K = heard.find(t => P.tr[t].k === 'kick'); if (K && lows.length) { const b = tot(lows.map(t => M.out[t].low + gain[t])), k = M.out[K].low + gain[K]; const lim = 1.5 + 2 * Math.max(0, lean(P, 'bajo')); if (b > k + lim) { const d = Math.min(4, b - k - lim); for (const t of lows) gain[t] -= d; said.push('El bajo se comía al bombo. Ahora se turnan.'); } }
    const up = [], down = []; for (const t of heard) { const v = P.tr[t].vol, n = Math.max(0.05, Math.min(1.2, v * 10 ** (gain[t] / 40))), real = 40 * Math.log10(n / v); P.tr[t].vol = n; if (real > 1.5) up.push([t, real]); if (real < -1.5) down.push([t, real]); } // el mando va al cuadrado
    const li = L => list(L.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4).map(([t, d]) => `${name(P, t).toLowerCase()} (${db(d)})`)); if (up.length) said.push('Más alto: ' + li(up) + '.'); if (down.length) said.push('Más bajo: ' + li(down) + '.');
    const flat = P.order.length > 4 && !P.order.some(t => P.tr[t].pan); if (flat) { for (const t of P.order) { P.tr[t].pan = undefined; place(P, t, false); } said.push('Estaba todo en el centro. He repartido las capas a los lados.'); }
    P.oido = sig(P); return said;
  }
  const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]);

  // ---------- Entender lo que se pide (sin conexión; con Claude, lo hace él) ----------
  const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const WORDS = { chicago: 'acid|sotano|crudo|chicago|sucio|rave|almacen|techno', niebla: 'oscur|dub|humo|niebla|hipnot|profund|lento|flot', rimini: 'playa|verano|sol|mar|feliz|italo|rimini|alegre|piano|euforic|amanecer', jersey: 'gospel|iglesia|organo|jersey|clasic|90|noventa|soul|diva', azotea: 'conga|latin|afro|jazz|azotea|bronx|flauta|deep|tribal|calid', pirata: '2-step|2step|dos pasos|garage|ukg|londres|pirata|uk ', domingo: 'speed|bassline|domingo|warp|gamberr|bajo gordo|pogo', detroit: 'detroit|melanc|lluvia|maquina|futur|espaci', sheffield: 'bleep|sheffield|minimal|vaci|subgrave|frio', filtro: 'disco|paris|frances|filtr|funk|daft|guitarr', escalera: 'hip hop|hiphop|hip-hop|rap|boom bap|boombap|queens|nueva york|callej|94|rima', tienda: 'jazz rap|jazzy|contrabajo|trompeta|sordina|tienda|rhodes y vientos|hip hop con jazz|jazz', mascara: 'mascara|villano|comic|troceado|soul troce|loop raro|lofi|lo-fi|dibujos', bloque: 'drill|808|bloque|resbala|trap', buhardilla: 'loyle|jazz rap ingles|uk jazz|jazz uk|jazz de londres|buhardilla|uk rap|rap ingles|lewisham', carta: 'triste|hope ?core|llor|despedida|nudo|sad|emocion|nostalgi|corazon roto|fieltro|carta|edit triste|indie', fundicion: 'hard|techno duro|duro|rave dura|fundicion|hardgroove|schranz|bounce', baile: 'brasil|baile|favela|phonk|montagem|funk carioca|funk brasil|mandela|cencerro|morro|automotivo', parque: 'old school|oldschool|80s|ochent|86|scratch|electro|breakdance|parque|metales' };
  const SND = [['que cante un tio', 'voz', 'v:dani'], ['que cante', 'voz', 'v:lola'], ['con letra', 'voz', 'v:lola'], ['piano de cola', 'acordes', 'b:grancola'], ['gran cola', 'acordes', 'b:grancola'], ['clavi', 'acordes', 'b:clavi'], ['piano fm', 'acordes', 'b:tx'], ['mbira', 'arpegio', 'b:mbira'], ['balafon', 'arpegio', 'b:balafon'], ['xilofono', 'melodia', 'b:xilofono'], ['carrillon', 'arpegio', 'b:glock'], ['oboe', 'melodia', 'b:oboe'], ['fagot', 'melodia', 'b:fagot'], ['trompa ', 'melodia', 'b:trompa'], ['copas', 'colchon', 'b:copas'], ['violas', 'colchon', 'b:violas'], ['piano', 'acordes', 'b:steinway'], ['rhodes', 'acordes', 'b:rhodes'], ['wurli', 'acordes', 'b:wurli'], ['organo', 'acordes', 'b:jersey'], ['stab', 'acordes', 'b:jack-m9'], ['cuerdas', 'colchon', 'b:solina'], ['saxo', 'melodia', 'b:saxo'], ['flauta', 'melodia', 'b:flauta'], ['guitarra', 'acordes', '?Guitarra'], ['disco viejo', 'acordes', '?Discos'], ['vinilo', 'acordes', '?Discos'], ['vibrafono', 'melodia', 'b:vibra'], ['campana', 'melodia', 'b:campana'], ['marimba', 'melodia', 'b:marimba'], ['kalimba', 'melodia', 'b:kalimba'], ['arpa', 'arpegio', 'b:arpa'], ['acid', 'bajo', 'b:acido'], ['bajo sucio', 'bajo', 'b:se32'], ['bajo gordo', 'bajo', 'b:se02'], ['gospel', 'voz', 'S:norfolk'], ['iglesia', 'voz', 'S:fisk1909'], ['espanol', 'voz', 'S:latina'], ['susurr', 'voz', 'S:susurro'], ['discurso', 'voz', 'S:discurso'], ['eterea', 'voz', 'S:eg'], ['contrabajo', 'bajo', 'b:contrabajo'], ['trompeta', 'melodia', 'b:trompeta'], ['sordina', 'melodia', 'b:sordina'], ['trombon', 'melodia', 'b:trombon'], ['clarinete', 'melodia', 'b:clarinete'], ['violines', 'colchon', 'b:orquesta'], ['violin', 'melodia', 'b:violin'], ['metales', 'acordes', 'b:seccion-m9'], ['conga', 'percu', 'l:tumbao'], ['bongo', 'percu', 'l:bongos'], ['909', 'break', 'l:t9-4'], ['808', 'bajo', 'b:ocho'], ['grave roto', 'bajo', 'b:roto'], ['hoover', 'melodia', 'b:hoover'], ['aspiradora', 'melodia', 'b:hoover'], ['cencerro', 'melodia', 'b:cencerro'], ['fieltro', 'melodia', 'b:fieltro'], ['guitarra triste', 'acordes', 'b:cuarto']];
  const OUT = [['voz|voces|cantar', ['voz', 'coros']], ['bateria', ['bateria', 'break']], ['bombo', ['bombo']], ['bajo', ['bajo', 'sub']], ['melodia', ['melodia', 'contra']], ['percusion', ['percu']], ['piano|acordes', ['acordes']], ['ruido|vinilo', ['textura']], ['arpegio', ['arpegio']], ['coros', ['coros']]];
  function understand(text) {
    const s = ' ' + flat(text) + ' ', sin = [], snd = {}; let r = s; for (const [w, L] of OUT) { const m = new RegExp(`(sin|quita|fuera|nada de)( la| el| los| las)? (${w})`); if (m.test(r)) { sin.push(...L); r = r.replace(m, ' '); } }
    const P = Object.entries(WORDS).map(([k, w]) => [k, w.split('|').filter(x => r.includes(x)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || rnd() - 0.5); for (const [w, role, id] of SND) if (r.includes(w)) snd[role] ||= id;
    const n = s.match(/(\d{2,3}) ?bpm/) || s.match(/\ba (1[0-4]\d|[7-9]\d)\b/); let bpm = n ? Math.max(70, Math.min(150, +n[1])) : null; const key = D.NOTES.findIndex(x => new RegExp(`\\ben ${flat(x)} menor\\b`).test(s)), a = P[0]?.[0], b = P[1]?.[0]; if (!bpm && a && /rapid|corre|cana/.test(s)) bpm = D.SCENES[a].bpm + 5; if (!bpm && a && /lent|despacio|tranqui/.test(s)) bpm = D.SCENES[a].bpm - 5;
    const m = (re, v) => (re.test(s) ? v : null), bright = m(/mas (oscur|apag|calid)/, -0.7) ?? m(/mas (brill|claro|luminos|abiert)/, 0.7), space = m(/mas (eco|espacio|reverb|grande)/, 0.8) ?? m(/mas seco|menos eco/, 0.2);
    return { bright, space, a, b, snd, sin, bpm, key: key < 0 ? null : key, form: /club|pinchar|larga/.test(s) ? 'club' : 'corta' };
  }
  // Lo que se le cuenta a Claude, y cómo se comprueba lo que contesta
  const some = L => { const seen = {}; return (L.length > 16 ? [0.1, 0.5, 0.85].map(q => L[L.length * q | 0]) : L.slice(0, 4)).map(x => { const w = x[2].split(', ')[0], y = seen[w] ? x[2].split(', ').slice(1).join(', ') : x[2]; seen[w] = 1; return [x[0], x[1], y]; }); }; // de cada carpeta, uno vacío, uno medio y uno lleno
  const menu = r => (KIND[r] === 'loop' ? Y.lib.loops().map(g => ({ ...g, items: some(g.items) })) : Y.lib.catalog(KIND[r])).flatMap(g => g.items.filter(x => (KIND[r] !== 'chords' || (g.n === 'Cuerdas y pads') === (r === 'colchon')) && (r === 'arpegio' ? g.n === 'Melodías' : KIND[r] !== 'chords' || g.n !== 'Melodías') && (KIND[r] !== 'lead' || g.n === 'Melodías')).map(x => `${x[0]} (${x[1]}${x[2] ? ': ' + brief(x[2]) : ''})`)).join('; '), brief = s => { const L = s.split(', '); let o = L[0]; for (const x of L.slice(1)) if (o.length + x.length < 26) o += ', ' + x; return o; };
  function prompt(P, text) {
    const now = P.order.length ? `La canción ahora: ${P.bpm} BPM, ${D.NOTES[P.key]} menor, acordes [${P.chords}], capas: ${P.order.map(t => `${D.roleOf(P, t)}=${P.tr[t].snd}`).join(', ')}.` : 'La canción está vacía.';
    const like = Y.gusto?.any() ? `\nLo que le suele gustar: ${[Y.gusto.sum(), Y.gusto.G.fuera?.frase].filter(Boolean).join(' ')} Tíralo hacia ahí si la petición no dice otra cosa.` : '';
    return `Eres el productor de un estudio de house, garage, deep, acid, Detroit, 2-step, hip hop de los 80 y los 90, jazz rap británico, drill, techno duro, funk brasileño y canciones tristes de piano. Alguien te pide algo y tú eliges los sonidos. Tienes gusto: nada de lo obvio, pero que funcione en la pista.
${now}
Petición: ${JSON.stringify(text.slice(0, 600))}${like}

Contesta solo con un objeto JSON:
{"modo":"nueva" si pide una canción o está vacía, "cambia" si pide retocar la que hay,
 "ritmo": sitio del que salen batería y bajo, "armonia": sitio del que salen acordes y melodía,
 "bpm": 70 a 150 (hip hop, de 80 a 104), "tono": 0 a 11 (0 = Do menor), "acordes": cuatro grados en semitonos de [0,1,3,5,7,8,10],
 "sonidos": {papel: id}, "quitar": [papeles], "momentos": de 1 a 5 de [${Object.keys(D.MOM)}], "brillo": -1 a 1, "espacio": 0 a 1, "letra": solo si pide que cante o que tenga letra: seis versos cortos (cinco a ocho sílabas) en español, originales, separados por \\n, con una línea en blanco entre los dos primeros, que son el estribillo, y el resto, "nombre": título corto en español con personalidad, "digo": una frase en español, cercana, que explica qué has hecho}
En "cambia" pon solo lo que haya que cambiar y "digo".
Sitios: ${Object.entries(D.SCENES).map(([k, s]) => `${k} (${s.n}: ${s.d}, ${s.bpm} BPM)`).join('; ')}.
Papeles: ${ROLES.join(', ')}.
En "acordes" también vale un sample grabado, y es lo que más carácter da: ${CAT.map(x => '"?' + x + '"').join(', ')}. La canción se adapta a sus acordes, así que entonces no pongas "acordes" en grados.
Sonidos por papel (usa los id tal cual):
${[['bombo'], ['bateria'], ['break', 'percu', 'textura'], ['bajo'], ['acordes'], ['colchon'], ['melodia', 'contra', 'arpegio'], ['voz', 'coros']].map(L => `${L.join(', ')}: ${menu(L[0])}`).join('\n')}`;
  }
  function check(j) {
    const num = (v, a, b) => (Number.isFinite(+v) && v !== null && v !== '' ? Math.max(a, Math.min(b, +v)) : null), snd = {}, str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
    for (const r in j?.sonidos || {}) if (r === 'acordes' && CAT.includes(String(j.sonidos[r]).slice(1)) && j.sonidos[r][0] === '?') snd[r] = j.sonidos[r]; else if (KIND[r] && !Y.lib.tune(j.sonidos[r]) && Y.lib.catalog(KIND[r]).some(g => g.items.some(x => x[0] === j.sonidos[r]))) snd[r] = j.sonidos[r];
    const c = Array.isArray(j?.acordes) && j.acordes.length === 4 && j.acordes.every(x => D.DEG.includes(x)) ? j.acordes : null, n = num(j?.tono, 0, 11);
    return { edit: j?.modo === 'cambia', a: D.SCENES[j?.ritmo] ? j.ritmo : undefined, b: D.SCENES[j?.armonia] ? j.armonia : undefined, bpm: Math.round(num(j?.bpm, 70, 150) || 0) || null, key: n == null ? null : Math.round(n), chords: c, snd, sin: (Array.isArray(j?.quitar) ? j.quitar : []).filter(r => KIND[r]), mom: (Array.isArray(j?.momentos) ? j.momentos : []).filter(m => D.MOM[m]), bright: num(j?.brillo, -1, 1), space: num(j?.espacio, 0, 1), name: str(j?.nombre, 40), say: str(j?.digo, 220), letra: str(j?.letra, 600) };
  }
  function sung(P, o) { P.letra = o.letra; (o.snd ||= {}).voz = /^v:/.test(o.snd.voz || '') ? o.snd.voz : 'v:lola'; for (const t of P.order) if (/^v:/.test(P.tr[t].snd)) P.tr[t].let = o.letra; } // si hay letra, alguien tiene que cantarla
  function change(P, o) { // retoca lo que hay
    if (o.bpm) P.bpm = o.bpm; if (o.key != null) P.key = o.key; if (o.chords) P.chords = [...o.chords]; if (o.space != null) P.mac.space = o.space;
    if (o.letra) sung(P, o); for (const r of o.sin || []) for (const t of [...P.order]) if (D.roleOf(P, t) === r && !P.tr[t].lock) { P.order.splice(P.order.indexOf(t), 1); delete P.tr[t]; for (const s of P.song) delete s.on[t]; }
    for (const r in o.snd || {}) { const t = P.order.find(t => D.roleOf(P, t) === r); if (!t) { const id = put(P, r); setSnd(P, id, o.snd[r]); } else if (!P.tr[t].lock) setSnd(P, t, o.snd[r]); }
    if (o.bright != null && o.bright !== 0) for (const t of P.order) if (/chords|lead|bass|rhythm/.test(P.tr[t].k)) P.tr[t].tone = Math.max(0.2, Math.min(1, P.tr[t].tone + o.bright * 0.25)); if (o.mom?.length) { let i = 0; P.song.forEach((s, k) => { const n = P.song[k + 1]?.t; if (s.m || (n && n !== s.t && /drop|break/.test(n))) s.m = o.mom[i++ % o.mom.length]; }); }
    for (const t of P.order) if (P.tr[t].like && !P.tr[P.tr[t].like]) delete P.tr[t].like;
  }
  function setSnd(P, t, snd) {
    const T = P.tr[t], was = /^S:/.test(T.snd), r = D.roleOf(P, t); snd = find(P, r, snd, !P.order.some(x => x !== t && Y.lib.tune(P.tr[x].snd))); const k = snd.startsWith('l:') ? 'loop' : KIND[r];
    if (k !== T.k) { T.role = r; T.k = k; delete T.b; delete T.arp; delete T.like; delete T.src; T.notes = k === 'loop' ? [{ s: 0, l: 32, r: 0 }] : []; T.snd = snd; if (k !== 'loop') write(P, t); } T.snd = snd; if (k === 'loop' && D.follow(P, t)) for (const x of P.order) if (P.tr[x].k === 'lead' && P.tr[x].y && !P.tr[x].lock) write(P, x);
    T.smp = /^S:/.test(snd) ? Y.lib.setRows(snd) : {}; if (T.k === 'vox') write(P, t); return was; }

  Y.producer = { turns, vari, NAMES, OLD, sample, build, again, cross, write, vary, hook, advice, listen, mix, understand, prompt, check, change, put, place, PAL, MIX, WANT, ROLES, KIND, top, layers };
})();
