/* Productor: monta canciones de muchas capas alrededor de lo que haya, escribe cada parte
   escuchando a las demás, mide la mezcla y dice qué le falta a la canción. */
window.Y = window.Y || {};
(() => {
  const D = Y.data, pick = D.pick, rnd = Math.random, ROLES = Object.keys(D.ROLE).filter(r => r !== 'original'), KIND = { original: 'loop', bombo: 'kick', bateria: 'rhythm', break: 'loop', percu: 'loop', textura: 'loop', bajo: 'bass', sub: 'bass', acordes: 'chords', colchon: 'chords', arpegio: 'chords', melodia: 'lead', contra: 'lead', voz: 'vox', coros: 'vox' };
  /* El cajón de cada sitio: de aquí salen los sonidos, uno distinto cada vez. Todo escuchado y medido; lo que sonaba mal ya no está en el banco */
  const CAJON = {
    jersey: 'bombo k:z22 k:z01 k:z04 k:jersey|bateria k:z22 k:z04 k:z02 k:jersey k:z23|bajo b:organo90 b:oo03 b:ob14 b:se02 b:ob18|acordes b:garaje-m9 b:oo01 b:pn01 b:pn44 b:pn15 b:el01 b:larry-m9|colchon b:barrasluz b:an-juno b:cu06 b:op19 b:os02|arpegio b:oc03 b:pn12 b:gt02 b:oc07 b:el13|melodia b:vi02 b:saxo b:vibra b:vi09 b:oo06 b:pn47|contra b:trompatap b:vi07 b:gt02 b:ok11|voz S:fs S:ab S:f S:ck3 S:ck7 S:e|coros S:grito S:ad3 S:ad7 S:moda S:boca|break l:hq-1 l:t9-3 l:hs-2|percu l:pandereta l:bongos l:pm-3',
    azotea: 'bombo k:z29 k:z04 k:azotea k:z50|bateria k:azotea k:z50 k:z04 k:z49 k:z23|bajo b:zapatilla b:ba01 b:ba06 b:ba18 b:ob06|acordes b:rhodesfase b:el02 b:el07 b:el23 b:gt05 b:pn08|colchon b:an-juno b:op18 b:cu05 b:coro b:op25|arpegio b:gt08 b:kalimba b:marimba b:cu07 b:el13|melodia b:vi09 b:flauta b:vi03 b:alto b:gt05|contra b:vi08 b:gt02 b:vibra b:vi11|voz S:ab S:es S:ck5 S:latina S:ck2|coros S:latina S:ad5 S:boca S:ad2|break l:br-trapecio l:rok-3|percu l:pm-3 l:bongos l:pm-1',
    chicago: 'bombo k:z06 k:z02 k:z05 k:z26|bateria k:z06 k:z05 k:z26 k:z02 k:z20|bajo b:acido b:ob07 b:ob16 b:se32 b:ob22|acordes b:jack-m7 b:jack-m9 b:pn54 b:om07 b:an-jbr|colchon b:coro b:an-jpad b:op09 b:ov03|arpegio b:oc05 b:oc07 b:ok12 b:pluck|melodia b:pitido8 b:ol01 b:ol15 b:ok07|contra b:staccato b:ol09 b:om05|voz S:rebelde S:grito S:moda S:maquina S:grito2|coros S:grito S:boca S:cine|break l:t9-3 l:t9-1|percu l:latas l:pm-4',
    detroit: 'bombo k:z24 k:lluvia k:z01 k:z26|bateria k:z24 k:lluvia k:z26 k:z01|bajo b:nueva b:ob09 b:ob20 b:ob02 b:se16|acordes b:motor-m9 b:motor-m11 b:el26 b:op15 b:an-jxstr b:ok04|colchon b:solina b:os05 b:an-jxstr b:op22 b:op12|arpegio b:oc05 b:oc01 b:ok19 b:ok07|melodia b:ok04 b:ol02 b:silbido b:ol09 b:ok05|contra b:oc02 b:vi09 b:ol04|voz S:ea S:ck5 S:ck6 S:maquina S:eg|coros S:ad5 S:ad6 S:susurro S:maquina|break l:t9-5 l:te-1|percu l:pm-4 l:hq-2',
    rimini: 'bombo k:z04 k:z22 k:z27 k:z34|bateria k:z27 k:z04 k:z78 k:azotea|bajo b:traste b:ob18 b:ob16 b:ba17 b:se02|acordes b:pn02 b:pn17 b:pn50 b:pn18 b:pn16 b:pn13 b:pn47|colchon b:alba b:op13 b:op20 b:cu05 b:op14|arpegio b:arpa b:cu07 b:oc03 b:ok17 b:gt08|melodia b:saxolargo b:vi01 b:vi09 b:gt08 b:ok18|contra b:cu03 b:cu04 b:gt02 b:vibra|voz S:es S:ck2 S:em S:ck8 S:ck4 S:f|coros S:latina S:ad2 S:ad8 S:ad4|break l:hq-3 l:hs-3|percu l:shaker l:tumbao',
    pirata: 'bombo k:z30 k:z31 k:z32 k:pirata|bateria k:z30 k:z32 k:z31 k:pirata k:z15|bajo b:pirata b:ob04 b:ob03 b:organo90 b:ob05|acordes b:vinilo-m9 b:pn10 b:pn21 b:el17 b:el27 b:pn58|colchon b:juno b:op23 b:op09 b:an-dpad|arpegio b:oc03 b:gt02 b:ok02 b:clavi|melodia b:pluck b:ok02 b:oc01 b:vibra b:ol04|contra b:pizzicato b:cu04 b:gt09 b:oc02|voz S:f S:fs S:ab S:ck7 S:ck1 S:eb|coros S:grito2 S:ad7 S:ad1 S:boca|break l:br-azulejo l:br-escalera|percu l:dosporcuatro l:hq-1',
    sheffield: 'bombo k:z28 k:z25 k:lluvia|bateria k:z28 k:z20 k:z25 k:chicago|bajo b:subsuelo b:ob04 b:ob06 b:ob03|acordes b:fm-m11 b:el26 b:ok16 b:metal-m9|colchon b:coro b:op16 b:op26 b:op07|arpegio b:oc08 b:ok14 b:pluck|melodia b:pitido8 b:ok12 b:oc06 b:ok09|contra b:oc02 b:staccato b:ok03|voz S:maquina S:discurso S:calma S:ck6|coros S:boca S:maquina S:grito|break l:t9-4 l:te-3|percu l:madera l:pm-4',
    niebla: 'bombo k:z31 k:z29 k:selva|bateria k:z29 k:cinta k:z31 k:z77|bajo b:subsuelo b:ob04 b:ob05 b:ob23|acordes b:niebla-m7 b:el06 b:pn05 b:el16 b:op27 b:pn46|colchon b:tubos b:op26 b:op16 b:ov01 b:op18|arpegio b:oc08 b:ok14 b:gt20 b:kalimba|melodia b:sordina b:vi08 b:vi05 b:gt04 b:ok03|contra b:vi09 b:cu02 b:oc02|voz S:eg S:ck6 S:ck1 S:ed S:susurro S:ck4|coros S:ad6 S:ad1 S:ad4 S:susurro|break l:br-trapecio l:br-marea|percu l:pm-13 l:bongos',
    domingo: 'bombo k:z33 k:z02 k:almacen k:z31|bateria k:z33 k:almacen k:z02 k:z15|bajo b:warp b:ob25 b:ob07 b:ob05 b:ob12|acordes b:garaje-m7 b:oo04 b:pn21 b:pn57 b:el17|colchon b:solina b:op23 b:an-juno|arpegio b:oc04 b:pluck b:pn23|melodia b:saxo b:vi02 b:ol06 b:pn47|contra b:gt02 b:vi07 b:trompatap|voz S:e S:fs S:f S:ck3 S:ck7|coros S:grito2 S:ad3 S:moda S:boca|break l:br-patio l:br-bronca|percu l:bongos l:pandereta',
    filtro: 'bombo k:z27 k:z80 k:cinta|bateria k:z27 k:z80 k:cinta k:z40|bajo b:se02 b:ba06 b:ba17 b:ba08 b:ob16|acordes b:metal-m9 b:pn35 b:el22 b:gt02 b:el01 b:cu05|colchon b:solina b:cu05 b:cu06 b:op15|arpegio b:arpa b:gt09 b:gt10 b:oc03|melodia b:muteada b:gt14 b:gt10 b:vi02 b:ol06|contra b:vi13 b:vi07 b:cu04 b:saxo|voz S:ab S:f S:es S:ck3 S:moda|coros S:grito S:ad3 S:cine S:ad2|break l:hq-5 l:rok-6|percu l:pandereta l:tumbao',
    escalera: 'bombo k:z65 k:callejon k:z60 k:z58|bateria k:z65 k:callejon k:z60 k:z66 k:z58|bajo b:filtrado b:ba02 b:ba03 b:ba10 b:ob03|acordes b:pn28 b:pn48 b:pn27 b:vertical b:pn32 b:gt06|colchon b:chelos b:cu02 b:os07 b:op09|arpegio b:pizzicato b:cu04 b:gt10 b:gt17|melodia b:pn56 b:vi06 b:cu02 b:vertical b:vi08|contra b:sordina b:vi10 b:cu04|voz S:rebelde S:grito2 S:discurso S:cine|coros S:grito S:boca|break l:rtro-3 l:bbap-3|percu l:rtro-4 l:lofi-3',
    tienda: 'bombo k:mpc k:z57 k:z66 k:z69|bateria k:z57 k:mpc k:z66 k:z69 k:z68|bajo b:contrabajo b:ba02 b:ba05 b:ba01 b:ba10|acordes b:rhodes b:el03 b:el04 b:el18 b:gt06 b:pn55|colchon b:orquesta b:op17 b:cu06 b:os02|arpegio b:cuarto b:gt08 b:el13 b:vibra|melodia b:sordina b:vi03 b:vi06 b:vi09 b:vibra|contra b:trompeta b:vi10 b:vi11 b:alto|voz S:grito S:discurso S:calma S:grito2 S:cine|coros S:grito2 S:boca S:ad5|break l:rtro-1 l:lofi-5|percu l:bongos l:lofi-7',
    mascara: 'bombo k:z67 k:z68 k:mpc|bateria k:z67 k:z68 k:callejon k:z69|bajo b:filtrado b:ba03 b:ba11 b:ba02|acordes b:vinilo-m9 b:pn56 b:pn33 b:gt06 b:el25 b:pn60|colchon b:orquesta b:cu02 b:ok08 b:op05|arpegio b:arpa b:gt18 b:oc08 b:cu04|melodia b:travesera b:vi10 b:ok08 b:vi11 b:gt17|contra b:clarinete b:vi08 b:oo09|voz S:discurso S:cine S:maquina S:calma|coros S:grito2 S:boca S:cine|break l:rtro-2 l:lofi-2|percu l:pandereta l:lofi-4',
    parque: 'bombo k:ochenta k:z07 k:z10 k:z21|bateria k:ochenta k:z07 k:z10 k:z21 k:z36|bajo b:goma b:ob16 b:ob14 b:ba08 b:ob25|acordes b:seccion-m9 b:om06 b:an-jbr b:el29 b:an-jxbr|colchon b:juno b:os05 b:an-jpad|arpegio b:pluck b:oc05 b:oc04|melodia b:trompeta b:om05 b:ol07 b:ol06 b:vi07|contra b:trombon b:vi13 b:om01|voz S:grito2 S:grito S:maquina S:moda|coros S:grito S:maquina S:boca|break l:rtro-6 l:tr8-3|percu l:latas l:tr8-2',
    bloque: 'bombo k:z73 k:bloque k:z71 k:z72|bateria k:z73 k:bloque k:z71 k:z72|bajo b:ocho b:ochogordo|acordes b:grancola b:pn39 b:pn38 b:pn27 b:pn45 b:pn46|colchon b:coroah b:ov03 b:op06 b:ov01 b:cu01|arpegio b:pizzicato b:oc08 b:cu04 b:ok16|melodia b:violin b:cu03 b:pn39 b:gt20 b:ok09 b:vi08|contra b:staccato b:cu01 b:oc02 b:oboe|voz S:eg S:ed S:ck4 S:ck6 S:rebelde|coros S:ad4 S:ad6 S:rebelde|break l:tr8-6 l:tr8-4|percu l:madera l:tr8-5',
    buhardilla: 'bombo k:jazzclub k:z57 k:z69 k:z44|bateria k:jazzclub k:z44 k:z57 k:z69 k:z45|bajo b:contrabajo b:ba01 b:ba18 b:ba05|acordes b:grancola b:pn55 b:el01 b:pn24 b:pn09 b:gt05 b:el14|colchon b:violas b:cu06 b:os02 b:op25|arpegio b:cuarto b:gt08 b:vibra b:gt03|melodia b:alto b:vi03 b:vi04 b:vi06 b:vi09 b:gt05|contra b:fliscorno b:vi08 b:vi11 b:vibra|voz S:discurso S:calma S:ea S:cine|coros S:ea S:ad5 S:ad6|break l:rtro-5 l:lofi-9|percu l:madrugada l:rtro-1',
    carta: 'bombo k:carta k:z77 k:z69|bateria k:carta k:z77 k:z46 k:z69|bajo b:traste b:ba05 b:ba11 b:ob24 b:ba14|acordes b:pn04 b:pn31 b:pn61 b:pn30 b:cuarto b:pn39 b:gt07 b:gt19 b:pn40|colchon b:corouh b:op03 b:op04 b:cu02 b:ov02 b:op06|arpegio b:arpa b:gt08 b:cu07 b:oc02 b:gt12|melodia b:fieltro b:cu08 b:cu01 b:cu03 b:gt20 b:ok02|contra b:violin b:cu01 b:vi11 b:gt04|voz S:eb S:ck1 S:ec S:ed S:ck8 S:ck4|coros S:ad1 S:ad8 S:ad4 S:calma|percu l:shaker l:lofi-9',
    fundicion: 'bombo k:fundicion k:z05 k:z35 k:z34|bateria k:z26 k:fundicion k:z05 k:z35|bajo b:retumbo b:ob21 b:ob08|acordes b:rave-m7 b:rave-m9 b:pn36 b:pn13 b:an-jbr|colchon b:solina b:ov03 b:op21 b:op07|arpegio b:oc05 b:oc07 b:ok07|melodia b:hoover b:ol16 b:ol11 b:ol17 b:ol13|contra b:ol09 b:silbido b:om05|voz S:e S:f S:rebelde S:ck7 S:moda S:ck3|coros S:grito S:boca S:ad7 S:ad3|break l:te-5 l:te-7|percu l:latas l:te-4',
    baile: 'bombo k:morro k:z31 k:z74|bateria k:morro k:z74 k:z51 k:z52|bajo b:roto b:ob21 b:ochosucio|acordes b:rave-m7 b:an-jxbr b:pn36 b:gt09|arpegio b:muteada b:gt18 b:ok18|melodia b:silbido b:vi10 b:ol04 b:gt16 b:vi09|contra b:travesera b:gt18 b:om05|voz S:latina S:grito2 S:c S:moda|coros S:grito2 S:boca S:latina|break l:smb-1 l:smb-4|percu l:tumbao l:smb-2',
  };
  const PAL = {}; // PAL.sitio.papel da uno de los suyos; con gusto apuntado, tira hacia lo que te gusta
  for (const k in CAJON) { const o = (PAL[k] = {}), C = Object.fromEntries(CAJON[k].split('|').map(x => { const [r, ...L] = x.split(' '); return [r, L.map(id => Y.lib.real(id))]; })); C.sub = ['b:subsuelo']; for (const r in C) Object.defineProperty(o, r, { enumerable: true, get: () => Y.gusto?.any() ? Y.gusto.choose(C[r].map(x => [x]))[0] : pick(C[r]) }); }
  const LOW = /subsuelo|pitido$|se35|filtrado|ocho|retumbo|roto|ob0[34569]|ob23/; // bajos que ya son casi todo grave: la segunda capa va por arriba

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
    const T = P.tr[id], r = D.roleOf(P, id), k = T.k, voz = r === 'voz' ? [] : partOf(P, 'voz'), kick = P.order.map(t => P.tr[t]).find(x => x.k === 'kick')?.pat?.K || []; delete T.like; delete T.b; delete T.c; delete T.d; if (/^S:~/.test(T.snd)) return D.sing(P, T); if (/^v:/.test(T.snd)) { T.let ||= P.letra || Y.canto.reserva(P); return Y.canto.melody(P, T); }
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
    if (r === 'voz') { D.sing(P, T); if (T.d) return; const a = T.notes; D.sing(P, T); T.b = { notes: T.notes }; T.notes = a; return; }
    if (/^S:ck/.test(T.snd)) T.smp = mezcla(T.snd); chops(P, T, occ(voz)); const a = T.notes; chops(P, T, occ(partOf(P, 'voz', 1))); T.b = { notes: T.notes }; T.notes = a;
  }
  // Coros: gritos cortos y cortados que caen justo donde la voz respira
  function chops(P, T, o) {
    const R = Object.keys(T.smp || {}).map(r => [+r, Y.lib.steps(T.smp[r], P)]).sort((a, b) => a[1] - b[1]).slice(0, 4); if (!R.length) return; const [A, B] = [pick(R), pick(R)];
    const F = ['........x...........x...x.......', '......x.......x.......x.....x...', '............x.x.............x.x.', '..x..x............x..x..........', 'x...............x.......x.x.x...', '..............x...............x.', '....x.......x.......x.......x...'];
    const n = best(14, () => [...pick(F)].flatMap((c, s) => (c === 'x' ? [s] : [])).map((s, i, L) => { const [r, w] = i % 3 === 2 ? B : A; return { s, r, l: Math.max(1, Math.min(w, (L[i + 1] ?? 32) - s, 6)) }; }), N => -2.5 * over(N, o) + N.length * 0.05); T.notes = n;
  }

  const mezcla = (id, not = []) => { const L = D.shuf(Y.lib.more(id, not)).slice(0, 7); return Object.fromEntries(L.map((x, r) => [r, `s:${id.slice(2)}:${x[0]}`])); };
  /* Desarrollar: la estrofa no toca lo mismo que el estribillo, ni el último estribillo lo mismo que el primero.
     v y v2 estrofas, p el parón, f el final. Lo que has escrito tú no se toca */
  function develop(P, ids) {
    const sung = P.order.filter(t => /^S:[^~]/.test(P.tr[t].snd) && P.tr[t].y && !P.tr[t].lock), not = sung.flatMap(t => Object.values(P.tr[t].smp || {})), has = k => P.song.some(s => s.t === k);
    for (const t of ids || P.order) {
      const T = P.tr[t], r = D.roleOf(P, t); if ((!T.y && !ids) || T.lock || T.like || T.k === 'loop' || /^[iptuv]:|^S:(~|mix)/.test(T.snd)) continue; const A = Object.fromEntries(Object.entries(T.alt || {}).filter(([k]) => k[0] === 'u')), cp = x => JSON.parse(JSON.stringify(x));
      if (r === 'voz') { for (const k of ['v', 'p', 'f', 'v2']) { const x = (k !== 'p' || has('break')) && D.nuevas(P, T, k, not); if (x) A[k] = x; } if (A.f && !Y.lib.partes(T.snd)) A.f.b = { notes: cp(T.notes) }, A.f.b.notes.forEach(n => { const id = T.smp[n.r]; let q = Object.keys(A.f.smp).find(x => A.f.smp[x] === id); if (q == null) { q = 6; A.f.smp[6] = id; } n.r = +q; }); }
      else if (r === 'coros') { for (const k of ['v', 'f']) { const smp = mezcla(T.snd, not); if (Object.keys(smp).length < 3) continue; not.push(...Object.values(smp)); const X = { ...cp(T), smp }; chops(P, X, occ(partOf(P, 'voz'))); const a = X.notes; chops(P, X, occ(partOf(P, 'voz', 1))); A[k] = { smp, notes: a, b: { notes: X.notes } }; } }
      else if (r === 'melodia' || r === 'contra') { const low = L => L.filter((n, i) => i % 2 === 0 || n.l > 2).map(n => ({ ...n, l: Math.min(8, n.l + 1) })), slow = hook(P, { sparse: true, first: T.notes }); A.p = { notes: low(T.notes), b: { notes: low(slow) } }; const n2 = hook(P, { avoid: occ(partOf(P, 'voz')), sparse: true }); A.v = { notes: n2, b: { notes: hook(P, { first: n2, sparse: true }) } }; A.f = { notes: cp(T.notes), b: cp(T.b || { notes: T.notes }), c: { notes: cp(T.notes) }, d: { notes: hook(P, { first: T.notes }) } }; }
      else if (r === 'bajo') { const few = L => L.filter(n => n.s % 16 < 10 || n.r !== 0).filter((n, i) => i % 3 !== 2); A.v = { notes: few(cp(T.notes)), b: cp(T.b || { notes: T.notes }) }; if (!A.v.notes.length) delete A.v; const X = { ...cp(P) }; write(X, t); A.f = { notes: cp(T.notes), b: X.tr[t].b || { notes: X.tr[t].notes }, c: { notes: cp(T.notes) }, d: { notes: tail(T.notes, X.tr[t].notes) } }; }
      else if (r === 'acordes' && !/-(m9|m7|m11|maj7|sus)$/.test(T.snd)) { const largo = D.parseNotes('x---------------x---------------'); A.p = { notes: largo, b: { notes: D.parseNotes('x-----------x---x---------x---x-') } }; const X = cp(P); write(X, t); A.v = { notes: X.tr[t].notes, b: X.tr[t].b }; }
      else if (r === 'bateria' && T.pat) { const calm = p => { const o = cp(p); for (const k of ['R', 'o', 'p']) delete o[k]; return o; }, more = p => { const o = cp(p); if (!P.hop) o.R ||= Array.from({ length: 32 }, (_, i) => (i % 4 === 2 ? 0.55 : 0)); return o; }; if (['R', 'o', 'p'].some(k => T.pat[k])) A.v = { pat: calm(T.pat), b: { pat: calm(T.b?.pat || T.pat) } }; A.f = { pat: more(T.pat), b: { pat: more(T.b?.pat || T.pat) } }; }
      if (Object.keys(A).length) T.alt = A; else delete T.alt; 
    }
    assign(P);
  }
  // Qué variante toca cada pista en cada sección
  function assign(P) {
    const last = P.song.findLastIndex(s => s.t === 'drop'); let g = 0; P.song.forEach((s, i) => { const mine = Object.fromEntries(Object.entries(s.pt || {}).filter(([t, k]) => k[0] === 'u' && P.tr[t]?.alt?.[k])); delete s.pt; const k = s.t === 'groove' || s.t === 'intro' || s.t === 'outro' ? (s.t === 'groove' && g++ % 2 ? 'v2' : 'v') : s.t === 'break' ? 'p' : s.t === 'drop' && i === last ? 'f' : null; const pt = {}; if (k) for (const t of P.order) { const A = P.tr[t].alt; if (!A || !P.tr[t].y) continue; if (s.t === 'intro' && /voz|melodia/.test(D.roleOf(P, t))) continue; if (A[k]) pt[t] = k; else if (k === 'v2' && A.v) pt[t] = 'v'; } Object.assign(pt, mine); if (Object.keys(pt).length) s.pt = pt; });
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
  const BELL = /^b:(balafon|marimba|mbira|kalimba|oc0[1-8])$/; // de lata si nadie las pide
  const OLD = /^S:(fisk|norfolk|south|dinw)/, fam = (id, k) => Y.lib.catalog(k).find(g => g.items.some(x => x[0] === id))?.items;
  function vari(P, r, snd) {
    const k = KIND[r]; if (r === 'break' || r === 'percu') {
      const re = r === 'percu' ? (P.hop ? /^(Percusión del mundo|Samba|Scratch)/ : /^(Percusión del mundo|Samba|Bucles de 808|House, sin)/) : P.style === 'buhardilla' ? /^(Jazz|Baterías de vinilo)/ : P.hop === 1 ? /^(Hip hop|Baterías de vinilo|Jazz)/ : P.hop ? /^(Hip hop|Bucles de 808|Batería de banda)/ : P.style === 'fundicion' || (/chicago|detroit|sheffield/.test(P.style) && rnd() < 0.5) ? /^Techno/ : P.style === 'baile' ? /^(Samba|Bucles de 808)/ : /^(House|Bucles de 909|Breaks|Batería de banda)/;
      const L = Y.BANK.loop.filter(x => !x[6] && re.test(x[4]) && Math.abs(Math.log2(x[3] / P.bpm)) < 0.2 && (r === 'break' || !/grave/.test(x[2]))); return L.length ? 'l:' + pick(L)[0] : snd;
    }
    if (/colchon|arpegio|melodia|contra/.test(r) && rnd() < 0.4) { const id = sample(P, r); if (id) return id; }
    if (/^[vt]:/.test(snd)) return snd; if (snd.startsWith('S:')) { const g = Y.lib.catalog('vox').find(g => g.items.some(x => x[0] === snd)); return Y.gusto.choose((OLD.test(snd) ? Y.lib.catalog('vox').find(x => x.n === 'Cantantes') : g).items.filter(x => !OLD.test(x[0])))[0]; }
    if (!snd.startsWith('b:')) return snd; const L = (fam(snd, k) || []).filter(x => x[0] !== snd && !BELL.test(x[0])); if (r === 'acordes' && /-(m9|m7|m11|maj7|sus)$/.test(snd)) return pick(L.filter(x => x[0].endsWith(snd.match(/-\w+$/)[0])).concat([[snd]]))[0]; return L.length ? Y.gusto.choose(/^(bass|chords|lead)$/.test(k) ? L.slice(0, Math.ceil(L.length * 0.5)) : L)[0] : snd; // de la mitad buena
  }
  // '?Piano' = «el que mejor vaya de esa carpeta»
  const CAT = ['Piano', 'Rhodes', 'Órgano', 'Guitarra', 'Discos'], find = (P, r, snd, free) => (snd?.[0] === '?' ? sample(P, r, { free, cat: new RegExp('^' + snd.slice(1)) }) || PAL[sceneOf(P.style)][r] : snd);
  const drop = (P, t) => { P.order.splice(P.order.indexOf(t), 1); delete P.tr[t]; for (const s of P.song) { delete s.on[t]; delete s.pt?.[t]; } };
  const RID = { jersey: /^(Órgano|Piano)/, azotea: /^(Rhodes|Guitarra)/, chicago: /^Piano/, detroit: /^Rhodes/, rimini: /^Piano/, pirata: /^Rhodes/, sheffield: /^Rhodes/, niebla: /^(Rhodes|Órgano)/, domingo: /^(Órgano|Piano)/, filtro: /^(Guitarra|Discos)/, escalera: /^(Piano|Discos)/, tienda: /^(Rhodes|Discos)/, mascara: /^(Discos|Rhodes|Guitarra)/, parque: /^(Guitarra|Piano)/, bloque: /^Piano/, buhardilla: /^(Piano|Rhodes)/, carta: /^(Guitarra|Piano)/, fundicion: /^(Rave|Piano)/, baile: /^Baile/ };

  // Añade todas las capas que falten alrededor de lo que ya hay. o: {a, b} sitios que se cruzan, {snd} sonidos por papel, {sin} papeles que no
  function build(P, o = {}) {
    const a = sceneOf(o.a || P.style), b = o.b ? sceneOf(o.b) : a, A = D.SCENES[a], B = D.SCENES[b], empty = !P.order.length, had = P.order.filter(t => !P.tr[t].y).length;
    if (empty && !o.viejo) return oficio(P, o, a, b); // lo normal: una canción escrita con oficio (js/oficio.js)
    if (o.letra) { if (o.snd) sung(P, o); else P.letra = o.letra; } if (empty && o.gusto) { const g = Y.gusto.lean(a); o = { ...o, bpm: o.bpm || g.bpm, chords: o.chords || g.chords }; }
    if (empty) { P.style = a; P.hop = A.hop; P.rich = !B.plain; P.bpm = o.bpm || Math.round(b === a ? A.bpm : A.hop || B.hop ? A.bpm : A.bpm * 0.7 + B.bpm * 0.3); P.swing = A.sw; P.mac = { filter: 0, space: (A.mac.space + B.mac.space) / 2, punch: A.mac.punch }; if (o.key != null) P.key = o.key; if (o.chords) P.chords = [...o.chords]; else D.chords(P, B); }
    if (o.snd) { const snd = {}; for (const r in o.snd) snd[r] = find(P, r, o.snd[r], !o.chords && (empty || o.auto)); o = { ...o, snd }; }
    // El tono lo pone quien canta: así su voz suena como se grabó, sin estirarla
    if (empty && o.key == null && !o.sin?.includes('voz')) { const v = o.snd?.voz || PAL[b].voz, q = v && Y.lib.singsIn(v); if (v) o = { ...o, snd: { ...o.snd, voz: v } }; if (q != null) P.key = (q + pick([0, 0, 0, 1, 11])) % 12; }
    // Casi la mitad de las canciones nacen de un sample: primero se elige la grabación y todo lo demás sigue sus acordes
    const base = Object.values(o.snd || {}).find(x => Y.lib.tune(x)); if (base && !P.order.some(t => Y.lib.tune(P.tr[t].snd))) P.chords = [...Y.lib.tune(base).ch];
    else if (!o.chords && !o.snd?.acordes && !o.sin?.includes('acordes') && (empty || o.fresh) && rnd() < (P.hop === 1 ? 0.75 : 0.45)) { const id = sample(P, 'acordes', { free: true, cat: RID[b] }); if (id) { for (const t of P.order.filter(t => D.roleOf(P, t) === 'acordes' && P.tr[t].y)) drop(P, t); o = { ...o, snd: { ...o.snd, acordes: id } }; P.chords = [...Y.lib.tune(id).ch]; for (const t of P.order) if (P.tr[t].k === 'lead' && P.tr[t].y && !P.tr[t].lock) P.tr[t].notes = []; } }
    if (P.order.length < 4 || o.auto) P.auto = true;
    for (const t of P.order) { const T = P.tr[t]; T.role = D.roleOf(P, t); }
    const rhythm = /bombo|bateria|break|percu|bajo|sub/, have = new Set(P.order.map(t => P.tr[t].role)), made = [];
    for (const r of ['bombo', 'bateria', 'bajo', 'sub', 'voz', 'melodia', 'acordes', 'colchon', 'arpegio', 'contra', 'coros', 'break', 'percu', 'textura']) {
      if (have.has(r) || (r === 'textura' && !o.snd?.textura) /* el ruido de vinilo, solo si se pide */ || o.sin?.includes(r) || (A.sin?.includes(r) && !o.snd?.[r]) || P.order.length >= D.MAX || (r === 'sub' && P.order.some(t => P.tr[t].k === 'loop' && P.tr[t].role === 'bajo'))) continue; const from = rhythm.test(r) ? a : b; let snd = o.snd?.[r] || PAL[from][r]; if (!o.snd?.[r] && r !== 'textura' && r !== 'sub' && rnd() < (o.vary ? (/bombo|bateria/.test(r) ? 0.3 : 0.7) : empty && /break|percu|arpegio|contra|coros/.test(r) ? 0.4 : 0)) snd = vari(P, r, snd); if (o.vary && OLD.test(snd)) snd = vari(P, r, snd); made.push(addRole(P, r, snd, D.SCENES[from]));
    }
    for (const t of P.order) { const T = P.tr[t]; if (!made.includes(t)) { place(P, t, !!T.y); if (T.like) continue; if (T.pat ? !Object.keys(T.pat).length : !T.notes.length) write(P, t, A); else if (!T.lock && !T.b && T.k !== 'loop') { const keep = JSON.stringify(T.notes || T.pat), T2 = JSON.parse(JSON.stringify(P)); write(T2, t, A); if (T.k === 'lead') T.b = { notes: hook(P, { first: T.notes, avoid: occ(partOf(P, 'voz')) }) }; else if (T.k === 'bass') T.b = { notes: tail(JSON.parse(keep), T2.tr[t].b.notes) }; else if (/^S:/.test(T.snd) || T.k === 'rhythm') T.b = T2.tr[t].b; } } }
    sort(P); const firm = P.order.some(t => Y.lib.tune(P.tr[t].snd)); if (o.forma) P.forma = o.forma; else if (!P.forma || empty || !D.formas(P).includes(P.forma) || (firm && /dosmundos|cambio/.test(P.forma))) do P.forma = D.forma(P); while (firm && /dosmundos|cambio/.test(P.forma));
    P.song = D.song(P, o.form || 'corta'); if (o.mom) { let i = 0; for (const s of P.song) if (s.m) s.m = o.mom[i++ % o.mom.length]; }
    const F = empty && A.hop !== 1 && ((o.gusto && Y.gusto.feel(a)) || (rnd() < 0.6 && Y.gusto.fab(a))); if (F) Y.pieza.beat(P, A, F, F);
    P.nivel ??= true; turns(P); develop(P); if (/^Mi tema/.test(P.name) || o.name) P.name = o.name || pick(NAMES); return { made: made.length, had };
  }
  // De lo que se pide a lo que entiende el oficio: qué sonido va en qué pista, qué sobra y, solo si se pide, una voz
  const DE = { bajo: 'B', sub: 'B2', acordes: 'A', colchon: 'G', arpegio: 'T', melodia: 'M', contra: 'N' };
  function oficio(P, o, a, b) {
    if (o.letra) { if (o.snd) sung(P, o); else P.letra = o.letra; } const g = o.gusto && Y.gusto.any() ? Y.gusto.lean(a) : {}, snd = { ...o.snd }, usa = {}; for (const r in snd) if (DE[r] && /^b:/.test(snd[r])) usa[DE[r]] = snd[r];
    let chords = o.chords || g.chords, key = o.key; const loop = Object.entries(snd).filter(([r, s]) => /^(l:|\?)/.test(s || '')).map(([r, s]) => [r, find(P, r, s, true)]).find(([, s]) => Y.lib.tune(s)); if (loop) chords = Y.lib.tune(loop[1]).ch; const v = snd.voz && find(P, 'voz', snd.voz, true), q = v && Y.lib.singsIn(v); if (key == null && q != null) key = q;
    const oido = o.oido || (o.gusto && Y.gusto.feel(a)) || (rnd() < 0.5 && Y.gusto.fab(a)) || null;
    Y.oficio.make(P, a, { b, usa, bpm: o.bpm || g.bpm, chords, key, forma: o.forma, form: o.form, sin: o.sin, oido: oido?.B ? oido : null });
    if (loop) { const [r, id] = loop, k = DE[r] || 'A', t = Y.oficio.idOf(P, k); if (t) { const T = P.tr[t]; Object.assign(T, { k: 'loop', snd: id, notes: [{ s: 0, l: 32, r: 0 }] }); for (const x of ['b', 'c', 'd', 'alt', 'arp', 'oct']) delete T[x]; const dob = P.order.find(x => P.tr[x].like === t); if (dob) drop(P, dob); for (const s of P.song) delete s.pt?.[t]; } }
    if (v) canta(P, v); if (snd.break || snd.percu) for (const [r, k] of [['break', 'Y'], ['percu', 'Z']]) if (/^l:/.test(snd[r] || '')) Y.oficio.at(P, k).snd = snd[r];
    if (o.mom) { let i = 0; for (const s of P.song) if (s.m) s.m = o.mom[i++ % o.mom.length]; } if (/^Mi tema/.test(P.name) || o.name) P.name = o.name || pick(NAMES); return { made: P.order.length, had: 0 };
  }
  // Una voz solo si la pides: entra en los estribillos y en el parón, y el riff le deja sitio
  function canta(P, snd) { const id = addRole(P, 'voz', snd, D.SCENES[P.style]), M = ['M', 'M2', 'N', 'E'].map(k => Y.oficio.idOf(P, k)); P.song.forEach(s => { const on = /drop|break|subida/.test(s.t); s.on[id] = on; if (on) for (const t of M) if (t) s.on[t] = false; }); if (P.of) Y.oficio.distintas(P); if (!P.tr[id].notes?.length) write(P, id, D.SCENES[P.style]); if (!P.tr[id].d) develop(P, [id]); return id; }
  // Cambiar la forma sin tocar los sonidos
  function shape(P, kind = 'corta') { if (P.of) return Y.oficio.arregla(P, kind); P.song = D.song(P, kind); turns(P); assign(P); }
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
    if (P.of && Y.oficio.FAM[P.style]) return Y.oficio.otra(P);
    const free = P.order.filter(t => P.tr[t].y && !P.tr[t].lock), S = D.SCENES[sceneOf(P.style)], alt = PAL[pick(Object.keys(PAL))];
    if (!P.order.some(t => P.tr[t].lock && ['bass', 'chords', 'lead'].includes(P.tr[t].k))) { const L = P.order.find(t => Y.lib.tune(P.tr[t].snd) && D.roleOf(P, t) === 'acordes'), id = L && free.includes(L) && sample(P, 'acordes', { free: true }); if (id) { P.tr[L].snd = id; P.chords = [...Y.lib.tune(id).ch]; } else if (!L) D.chords(P, S); }
    for (const t of free) { const T = P.tr[t], r = T.role; if (/arpegio|contra|coros|percu|break|colchon/.test(r) && !Y.lib.tune(T.snd) && alt[r] && rnd() < 0.5) { T.snd = alt[r]; if (/^S:/.test(T.snd)) T.smp = Y.lib.setRows(T.snd); } }
    P.forma = D.forma(P); const at = ['bombo', 'bateria', 'bajo', 'sub', 'voz', 'melodia']; for (const t of [...free].sort((x, y) => (at.indexOf(P.tr[x].role) + 20) % 20 - (at.indexOf(P.tr[y].role) + 20) % 20)) write(P, t, S);
    P.song = D.song(P, o.form || (P.song.reduce((s, x) => s + x.bars, 0) > 130 ? 'club' : 'corta')); turns(P); develop(P); return free.length;
  }

  // Cruce: el ritmo se queda; armonía, melodía y voces pasan a sonar a otro sitio
  function cross(P, b) {
    if (P.of && !P.order.some(t => P.tr[t].lock || !P.tr[t].y)) { const key = P.key, bpm = P.bpm, was = {}, voz = P.order.some(t => D.roleOf(P, t) === 'voz'), falta = P.order.map(t => P.tr[t].of); for (const t of P.order) if (/^(kick|rhythm)$/.test(P.tr[t].k)) was[P.tr[t].of] = P.tr[t];
      Y.oficio.make(P, Y.oficio.FAM[P.style] ? P.style : b, { b, key, bpm, sin: 'K c s c2 h h2 o R k r p q p2 Z Y F X'.split(' ').filter(k => !falta.includes(k)) }); for (const t of P.order) { const W = was[P.tr[t].of]; if (W) P.tr[t] = W; } if (voz) canta(P, vari(P, 'voz', PAL[b].voz)); return; } // la batería se queda; lo demás viene de allí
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
  const NEED = [['bombo', 'No hay bombo', 'Sin él no se sabe dónde pisar.'], ['bateria', 'Faltan palmas y charles', 'Son lo que empuja entre bombo y bombo.'], ['bajo', 'No hay bajo', 'Es la mitad de una canción de house.'], ['acordes', 'Faltan acordes', 'Dan la emoción: sin ellos es solo ritmo.'], ['percu', 'El ritmo va muy solo', 'Una percusión tocada a mano lo hace humano.'], ['melodia', 'No hay una melodía que se quede', 'Algo que puedas silbar mañana.'], ['colchon', 'Hay hueco detrás', 'Un colchón suave llena la sala sin que se note.'], ['sub', 'Al bajo le falta cuerpo', 'Una segunda capa que lo sigue nota a nota.'], ['arpegio', 'Falta algo que brille arriba', 'Un arpegio que sigue tus acordes él solo.'], ['break', 'La batería suena a máquina', 'Un break de verdad por debajo le da vida.'], ['contra', 'La melodía habla sola', 'Otra que le conteste en los huecos.']];
  function advice(P) {
    const A = [], R = roles(P), no = new Set(P.no || []), say = (id, t, w, go, b) => no.has(id) || A.push({ id, t, w, go, b }); if (!P.order.length) return A;
    const S = P.song, len = S.reduce((s, x) => s + x.bars, 0), T = top(P), n = layers(P, T).length;
    for (const [r, t, w] of NEED.slice(0, 4)) if (!R.has(r)) say(r, t, w, P => { put(P, r); return D.ROLE[r]; });
    const dust = P.order.find(t => P.tr[t].on && P.tr[t].snd === 'l:polvo' && !P.tr[t].lock); if (dust) say('ruido', 'Hay ruido de vinilo de fondo', 'Va por debajo de toda la canción. Sin él se oye más limpia.', P => { P.tr[dust].on = false; return 'Sin ruido de fondo'; }, 'Quítalo');
    const mute = P.order.find(t => P.tr[t].on && !P.tr[t].like && (P.tr[t].pat ? !Object.values(P.tr[t].pat).some(x => x.some(Boolean)) : ![P.tr[t], P.tr[t].b, P.tr[t].c, P.tr[t].d].some(x => x?.notes?.length))); if (mute) say('muda' + mute, `${name(P, mute)} está vacía`, 'La pista existe, pero no toca nada.', P => { write(P, mute); return 'Escrita'; });
    if (S.length < 4) say('forma', 'Todavía es un bucle', 'Con entrada, parón y subida ya cuenta algo.', P => { for (const t of P.order) P.tr[t].role = D.roleOf(P, t); P.auto = true; shape(P); return 'Canción montada'; });
    else {
      const same = S.findIndex((s, i) => i && S[i - 1].t !== 'intro' && layers(P, s).join() === layers(P, S[i - 1]).join() && s.bars + S[i - 1].bars >= 16); if (same > 0) say('igual', `En ${mmss(sec(P, same))} no pasa nada nuevo`, 'Dos secciones seguidas con las mismas capas: el oído se va.', P => { const L = layers(P, P.song[same]).filter(t => !/bombo|bajo|sub/.test(D.roleOf(P, t))), off = P.order.filter(t => !P.song[same].on[t]); if (off.length) P.song[same].on[pick(off)] = true; else for (const t of L.slice(-2)) P.song[same - 1].on[t] = false; return 'Ahora cambia'; });
      const v = S.findIndex(s => layers(P, s).some(t => /voz|melodia/.test(D.roleOf(P, t)))); if (v > 0 && sec(P, v) > (P.of ? 75 : 20)) say('pronto', `El gancho tarda ${Math.round(sec(P, v))} segundos`, 'Quien la oye en el móvil decide antes. Asómalo al principio.', P => { const id = P.order.find(t => D.roleOf(P, t) === 'voz') || P.order.find(t => D.roleOf(P, t) === 'melodia'); P.song[0].on[id] = true; return 'El gancho abre la canción'; });
      if (!S.some(s => !layers(P, s).some(t => P.tr[t].k === 'kick') && s.t !== 'intro')) say('respiro', 'El bombo no descansa nunca', 'Quítalo un rato y, cuando vuelva, pegará el doble.', P => { const i = P.song.findIndex(s => s.t === 'drop'), at = i > 0 ? i : P.song.length >> 1; P.song.splice(at, 0, D.section(P, 'break', 8), D.section(P, 'subida', 8)); return 'Hay parón y subida'; });
      if (!S.some(s => s.m)) say('momento', 'No hay ningún momento', 'Un frenazo o un silencio antes del drop: lo que hace levantar la mano.', P => { let i = 0; P.song.forEach((s, k) => { const nx = P.song[k + 1]; if (nx?.t === 'drop' && s.t !== 'drop') s.m = ['corte', 'falso', 'tarta'][i++ % 3]; else if (nx?.t === 'break') s.m = pick(['cinta', 'eco', 'agua']); }); return 'Momentos puestos'; });
    }
    for (const [r, t, w] of NEED.slice(4)) if (!R.has(r) && P.order.length < D.MAX) say(r, t, w, P => { put(P, r); return D.ROLE[r]; });
    if (n > 15 && !P.of) say('mucho', `En el drop suenan ${n} cosas a la vez`, 'Si todo habla, no se oye a nadie.', P => { const s = top(P), L = layers(P, s).filter(t => /textura|contra|break|colchon/.test(D.roleOf(P, t))).slice(0, n - 13); for (const t of L) s.on[t] = false; return 'Más claro'; });
    const loop = P.order.filter(t => P.tr[t].on && !P.tr[t].of && !P.tr[t].b && /bajo|melodia|voz|bateria/.test(D.roleOf(P, t)) && !(P.tr[t].snd[0] === 'u')); if (loop.length) say('vuelta', `${name(P, loop[0])} repite siempre lo mismo`, 'Dale una vuelta B: contesta cada pocos compases.', P => { for (const t of loop) vary(P, t); return 'Vueltas nuevas'; });
    if (P.order.length > 4 && !P.order.some(t => P.tr[t].pan)) say('ancho', 'Está todo en el centro', 'Reparte las capas a los lados y se oye cada una.', P => { for (const t of P.order) { P.tr[t].pan = undefined; place(P, t, false); } return 'Abierto a los lados'; });
    if (P.order.length > 5 && P.oido !== sig(P)) say('oido', '¿La escucho y ajusto la mezcla?', 'Oigo cada pista por separado, la mido y pongo cada una en su sitio.', null, 'Escúchala');
    return A;
  }
  const name = (P, t) => P.tr[t].n || D.ROLE[D.roleOf(P, t)];
  const sig = P => P.order.map(t => { const T = P.tr[t]; return t + T.snd + T.on; }).join() + P.bpm;
  function vary(P, t) { const T = P.tr[t], Q = JSON.parse(JSON.stringify(P)); write(Q, t); const N = Q.tr[t]; if (T.pat) T.b = { pat: { ...JSON.parse(JSON.stringify(T.pat)), ...(N.b?.pat?.s && T.k === 'rhythm' ? { s: N.b.pat.s } : {}) } }; else if (T.k === 'lead') T.b = { notes: hook(P, { first: T.notes, avoid: occ(partOf(P, 'voz')) }) }; else T.b = { notes: tail(T.notes, (N.b?.notes || N.notes).filter(n => n.s >= 16)) }; }

  // Lo que debería pesar cada capa, respecto al bombo (dB, medido con la misma vara que usan las plataformas)
  const heavy = P => (/fundicion|baile/.test(P.style) ? 2.2 : 0); // aquí manda el bombo
  const WANT = { bombo: 0, bateria: -2, break: -9.5, percu: -10.5, textura: -20, bajo: -1.5, sub: -6, acordes: -7.5, colchon: -12, arpegio: -13, melodia: -7.5, contra: -12.5, voz: -3.5, coros: -10.5, original: -9.5 };
  // En las canciones de oficio cada golpe va en su pista, y lo que pesa cada uno está medido en discos de verdad, separados pieza a pieza: el bombo manda mucho más de lo que parece
  const PESO = { K: 9, c: -10, s: -12, c2: -17, h: -12.5, h2: -20, o: -11.5, R: -17.5, k: -17.5, r: -18.5, p: -16.5, q: -18, p2: -21, Z: -20, Y: -19, F: -14, X: -15, B: -5.5, B2: -16.5, A: -10, A2: -18, S: -18, G: -17.5, L: -19.5, T: -20.5, M: -11.5, M2: -20.5, N: -18, E: -20 };
  const CAJA = { pasos: { s: -8.5, c: -13 }, boom: { s: -7, c: -15, h: -13.5, B: -4.5, A: -10.5, M: -12.5 }, electro: { s: -9 }, drill: { s: -7, c: -13, h: -13, B: -1, A: -11.5 }, intimo: { K: 0.5, s: -9, A: -3, M: -5.5, G: -11, L: -13 }, disco: { s: -11, A: -9 } };
  const quiere = (P, t, mates) => { const T = P.tr[t], r = D.roleOf(P, t); if (P.of && PESO[T.of] != null) return (CAJA[Y.oficio.FAM[P.style]?.[0]]?.[T.of] ?? PESO[T.of]) + (r === 'bajo' ? lean(P, r) * 0.5 : 0); return WANT[r] + lean(P, r) - 10 * Math.log10(mates[r].length) - (P.of ? 3 : 0); };
  const oidas = new Map();
  const golpe = (P, t) => P.of && /^(kick|rhythm)$/.test(P.tr[t].k); // un golpe por pista: con dos compases basta para medirlo
  async function listen(P, onp, only) { // graba cada pista a solas en el momento más lleno y la mide
    const s = top(P), L = (only || layers(P, s)).filter(t => P.tr[t].snd[0] !== 'u' || Y.lib.buffer(P.tr[t].snd)), out = {}, home = t => (s.on[t] ? s : P.song.find(x => x.on[t]) || s); let i = 0, sr;
    const one = async t => {
      const hk = huella(P, t), v0 = 40 * Math.log10(Math.max(0.03, P.tr[t].vol)), r = await Y.engine.render({ ...P, solo: null }, { from: [{ t: 'loop', bars: golpe(P, t) ? 2 : 4, on: { ...home(t).on, [t]: true }, at: s.at, ch: s.ch, pt: home(t).pt, rg: undefined }], solo: t, master: false, tail: 0.05 }); sr = r.sr;
      const l = Y.dsp.lufs(r.chs, r.sr), m = r.chs[0].map((v, i) => (v + r.chs[1][i]) / 2), rms = x => { let e = 0; for (const v of x) e += v * v; return 10 * Math.log10(e / x.length + 1e-12); }, B = (x, t, f) => Y.dsp.biquad(Y.dsp.biquad(x.slice(), r.sr, t, f), r.sr, t, f);
      out[t] = { l, lm: rms(B(B(m, 'hp', 200), 'lp', 800)), low: rms(B(m, 'lp', 120)), mid: rms(B(B(m, 'hp', 1000), 'lp', 4000)), air: rms(B(m, 'hp', 6500)) }; oidas.set(hk, Object.fromEntries(Object.entries(out[t]).map(([k, x]) => [k, x - v0]))); if (oidas.size > 400) oidas.delete(oidas.keys().next().value); if (only) return; onp?.(++i / L.length);
    };
    const q = [...L]; await Promise.all([0, 1, 2].map(async () => { while (q.length) await one(q.shift()); })); return { out, L, sr };
  }
  // Oído de fondo: solo vuelve a medir lo que ha cambiado, y pone cada pista en su sitio sin que nadie se lo pida
  const huella = (P, t) => { const T = P.tr[t], W = P.tr[T.like] || T; return JSON.stringify([T.k, T.snd, T.smp, W.notes, W.pat, W.b, T.hp, T.tone, T.space, T.oct, T.arp, T.pan, P.bpm, ...(golpe(P, t) ? [2] : [P.key, P.chords]), P.mac]); };
  async function auto(P, ids, alive = () => true) {
    const L = P.order.filter(t => P.tr[t].on && P.tr[t].snd[0] !== 'p' && !P.tr[t].trozos), key = Object.fromEntries(L.map(t => [t, huella(P, t)])), todo = L.filter(t => !oidas.has(key[t])); if (L.length < 2 || !await Y.lib.ensure(P)) return false;
    if (todo.length) await listen(P, null, todo); if (!alive()) return false; const ok = L.filter(t => P.tr[t] && oidas.has(key[t])), mine = ok.filter(t => (!ids || ids.includes(t)) && !P.tr[t].mano && !P.tr[t].lock), was = mine.map(t => P.tr[t].vol); if (!mine.length) return false;
    for (let n = 0; n < 5; n++) { const v1 = mine.map(t => P.tr[t].vol); mix(P, { L: ok, out: Object.fromEntries(ok.map(t => { const v = 40 * Math.log10(Math.max(0.03, P.tr[t].vol)); return [t, Object.fromEntries(Object.entries(oidas.get(key[t])).map(([k, x]) => [k, x + v]))]; })) }, mine); if (mine.every((t, i) => Math.abs(P.tr[t].vol - v1[i]) < 0.012)) break; } // unas vueltas, hasta que nadie se mueve
    return mine.some((t, i) => Math.abs(P.tr[t].vol - was[i]) > 0.01);
  }
  const TURNO = ['voz', 'melodia', 'original', 'acordes', 'coros', 'contra', 'arpegio', 'colchon', 'break', 'percu']; // quien va antes no se deja tapar
  function mix(P, M, only) { // convierte lo medido en ajustes, y los cuenta en cristiano
    const said = [], heard = M.L.filter(t => M.out[t].l > -60 && (!P.tr[t].lock || P.tr[t].snd[0] === 'p')); if (heard.length < 2) return said;
    const mates = {}; for (const t of heard) (mates[D.roleOf(P, t)] ||= []).push(t); // si dos hacen lo mismo, se reparten el sitio
    const off = t => M.out[t].l - (quiere(P, t, mates) + (P.tr[t].trozos ? 4 : 0) - (/bombo|bajo/.test(D.roleOf(P, t)) ? 0 : heavy(P))), L = heard.map(off).sort((a, b) => a - b), ref = L[L.length >> 1], tot = p => 10 * Math.log10(p.reduce((s, x) => s + 10 ** (x / 10), 0) + 1e-12), db = x => Math.abs(x).toFixed(1).replace('.', ',') + ' dB';
    const gain = {}; for (const t of heard) { let d = Math.max(-9, Math.min(9, ref - off(t))); gain[t] = d; }
    const vox = heard.find(t => D.roleOf(P, t) === 'voz'); if (vox) { const rest = heard.filter(t => /acordes|arpegio|melodia|colchon|coros|break/.test(D.roleOf(P, t))), g = M.out[vox].mid + gain[vox] - tot(rest.map(t => M.out[t].mid + gain[t])); if (rest.length && g < -3) { const d = Math.min(3, (-3 - g) / 2); gain[vox] += d * 0.8; for (const t of rest) gain[t] -= d * 0.8; said.push('La voz estaba tapada. Le he abierto sitio entre los acordes y la melodía.'); } }
    // Si dos cosas viven en la misma zona, la que manda menos baja: así se oye cada una
    const rank = t => TURNO.indexOf(D.roleOf(P, t)), S2 = heard.filter(t => rank(t) >= 0).sort((a, b) => rank(a) - rank(b)), cut = {}; for (let i = 1; i < S2.length; i++) for (let j = 0; j < i; j++) { const lo = S2[i], hi = S2[j]; if (rank(lo) === rank(hi)) continue; for (const b of ['lm', 'mid']) { const h = M.out[hi][b] + gain[hi]; if (M.out[hi][b] < M.out[hi].l - 9) continue; const x = M.out[lo][b] + gain[lo] - (h - 5); if (x > 0) cut[lo] = Math.max(cut[lo] || 0, Math.min(3.5, x * 0.6)); } } for (const t in cut) gain[t] -= cut[t];
    const tap = Object.keys(cut).filter(t => cut[t] > 1.5); if (tap.length) said.push(`${list(tap.map(t => name(P, t)))}: se pisaba con lo que lleva la canción. Ahora va por detrás.`);
    const mud = heard.filter(t => (!only || only.includes(t)) && !/bombo|bajo|sub/.test(D.roleOf(P, t)) && M.out[t].low + gain[t] > M.out[t].l - 9 && M.out[t].low > -48 && (P.tr[t].hp || 0) < 200); for (const t of mud) P.tr[t].hp = D.roleOf(P, t) === 'bateria' ? 110 : 220; if (mud.length) said.push(`${list(mud.map(t => name(P, t)))}: tenían grave que se peleaba con el bajo. Se lo he quitado.`);
    const lows = heard.filter(t => P.tr[t].k === 'bass'), K = heard.find(t => P.tr[t].k === 'kick'); if (K && lows.length) { const b = tot(lows.map(t => M.out[t].low + gain[t])), k = M.out[K].low + gain[K]; const lim = 1.5 + 2 * Math.max(0, lean(P, 'bajo')); if (b > k + lim) { const d = Math.min(4, b - k - lim); for (const t of lows) gain[t] -= d; said.push('El bajo se comía al bombo. Ahora se turnan.'); } }
    const up = [], down = []; for (const t of heard) { if (only && !only.includes(t)) continue; const v = P.tr[t].vol, n = Math.max(0.05, Math.min(1.35, v * 10 ** (gain[t] / 40))), real = 40 * Math.log10(n / v); P.tr[t].vol = n; if (real > 1.5) up.push([t, real]); if (real < -1.5) down.push([t, real]); } // el mando va al cuadrado
    const li = L => list(L.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4).map(([t, d]) => `${name(P, t).toLowerCase()} (${db(d)})`)); if (up.length) said.push('Más alto: ' + li(up) + '.'); if (down.length) said.push('Más bajo: ' + li(down) + '.');
    const flat = !only && P.order.length > 4 && !P.order.some(t => P.tr[t].pan); if (flat) { for (const t of P.order) { P.tr[t].pan = undefined; place(P, t, false); } said.push('Estaba todo en el centro. He repartido las capas a los lados.'); }
    if (!only) for (const t of heard) delete P.tr[t].mano; P.oido = sig(P); return said;
  }
  const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]);

  // ---------- Entender lo que se pide (sin conexión; con Claude, lo hace él) ----------
  const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const WORDS = { chicago: 'acid|sotano|crudo|chicago|sucio|rave|almacen|techno', niebla: 'oscur|dub|humo|niebla|hipnot|profund|lento|flot', rimini: 'playa|verano|sol|mar|feliz|italo|rimini|alegre|piano|euforic|amanecer', jersey: 'gospel|iglesia|organo|jersey|clasic|90|noventa|soul|diva', azotea: 'conga|latin|afro|jazz|azotea|bronx|flauta|deep|tribal|calid', pirata: '2-step|2step|dos pasos|garage|ukg|londres|pirata|uk ', domingo: 'speed|bassline|domingo|warp|gamberr|bajo gordo|pogo', detroit: 'detroit|melanc|lluvia|maquina|futur|espaci', sheffield: 'bleep|sheffield|minimal|vaci|subgrave|frio', filtro: 'disco|paris|frances|filtr|funk|daft|guitarr', escalera: 'hip hop|hiphop|hip-hop|rap|boom bap|boombap|queens|nueva york|callej|94|rima', tienda: 'jazz rap|jazzy|contrabajo|trompeta|sordina|tienda|rhodes y vientos|hip hop con jazz|jazz', mascara: 'mascara|villano|comic|troceado|soul troce|loop raro|lofi|lo-fi|dibujos', bloque: 'drill|808|bloque|resbala|trap', buhardilla: 'loyle|jazz rap ingles|uk jazz|jazz uk|jazz de londres|buhardilla|uk rap|rap ingles|lewisham', carta: 'triste|hope ?core|llor|despedida|nudo|sad|emocion|nostalgi|corazon roto|fieltro|carta|edit triste|indie', fundicion: 'hard|techno duro|duro|rave dura|fundicion|hardgroove|schranz|bounce', baile: 'brasil|baile|favela|phonk|montagem|funk carioca|funk brasil|mandela|cencerro|morro|automotivo', parque: 'old school|oldschool|80s|ochent|86|scratch|electro|breakdance|parque|metales' };
  const SND = [['que cante un tio', 'voz', 'v:dani'], ['que cante', 'voz', 'v:lola'], ['con letra', 'voz', 'v:lola'], ['piano de cola', 'acordes', 'b:grancola'], ['gran cola', 'acordes', 'b:grancola'], ['clavi', 'acordes', 'b:clavi'], ['piano fm', 'acordes', 'b:tx'], ['mbira', 'arpegio', 'b:mbira'], ['balafon', 'arpegio', 'b:balafon'], ['xilofono', 'melodia', 'b:marimba'], ['carrillon', 'arpegio', 'b:oc02'], ['oboe', 'melodia', 'b:oboe'], ['fagot', 'melodia', 'b:fagot'], ['trompa ', 'melodia', 'b:trompa'], ['copas', 'colchon', 'b:copas'], ['violas', 'colchon', 'b:violas'], ['piano de fieltro', 'acordes', 'b:pn04'], ['piano roto', 'acordes', 'b:pn34'], ['piano triste', 'acordes', 'b:pn61'], ['piano de house', 'acordes', 'b:pn01'], ['piano', 'acordes', 'b:pn02'], ['rhodes', 'acordes', 'b:el01'], ['wurli', 'acordes', 'b:wurli'], ['organo', 'acordes', 'b:jersey'], ['stab', 'acordes', 'b:jack-m9'], ['cuerdas', 'colchon', 'b:solina'], ['saxo', 'melodia', 'b:saxo'], ['flauta', 'melodia', 'b:flauta'], ['guitarra', 'acordes', '?Guitarra'], ['disco viejo', 'acordes', '?Discos'], ['vinilo', 'acordes', '?Discos'], ['vibrafono', 'melodia', 'b:vibra'], ['campana', 'melodia', 'b:oc08'], ['marimba', 'melodia', 'b:marimba'], ['kalimba', 'melodia', 'b:kalimba'], ['arpa', 'arpegio', 'b:arpa'], ['acid', 'bajo', 'b:acido'], ['bajo sucio', 'bajo', 'b:se32'], ['bajo gordo', 'bajo', 'b:se02'], ['gospel', 'voz', 'S:ab'], ['iglesia', 'voz', 'S:fs'], ['espanol', 'voz', 'S:latina'], ['susurr', 'voz', 'S:susurro'], ['discurso', 'voz', 'S:discurso'], ['eterea', 'voz', 'S:eg'], ['contrabajo', 'bajo', 'b:ba01'], ['ordenador', 'voz', 'S:maquina'], ['robot', 'voz', 'S:maquina'], ['moda', 'voz', 'S:moda'], ['pasarela', 'voz', 'S:moda'], ['medita', 'voz', 'S:calma'], ['estribillo cantado', 'voz', 'S:ck3'], ['guitarra espanola', 'melodia', 'b:gt16'], ['banjo', 'melodia', 'b:gt21'], ['armonica', 'melodia', 'b:cu08'], ['chelo', 'melodia', 'b:cu01'], ['escobillas', 'bateria', 'k:z44'], ['amapiano', 'bateria', 'k:z51'], ['cajon', 'bateria', 'k:z47'], ['trompeta', 'melodia', 'b:trompeta'], ['sordina', 'melodia', 'b:sordina'], ['trombon', 'melodia', 'b:trombon'], ['clarinete', 'melodia', 'b:clarinete'], ['violines', 'colchon', 'b:orquesta'], ['violin', 'melodia', 'b:violin'], ['metales', 'acordes', 'b:seccion-m9'], ['conga', 'percu', 'l:tumbao'], ['bongo', 'percu', 'l:bongos'], ['909', 'bateria', 'k:z01'], ['808', 'bajo', 'b:ocho'], ['grave roto', 'bajo', 'b:roto'], ['hoover', 'melodia', 'b:hoover'], ['aspiradora', 'melodia', 'b:hoover'], ['cencerro', 'melodia', 'b:oc03'], ['fieltro', 'melodia', 'b:fieltro'], ['guitarra triste', 'acordes', 'b:cuarto']];
  const OUT = [['voz|voces|cantar', ['voz', 'coros']], ['bateria', ['bateria', 'break']], ['bombo', ['bombo']], ['bajo', ['bajo', 'sub']], ['melodia', ['melodia', 'contra']], ['percusion', ['percu']], ['piano|acordes', ['acordes']], ['ruido|vinilo', ['textura']], ['arpegio', ['arpegio']], ['coros', ['coros']]];
  function understand(text) {
    const s = ' ' + flat(text) + ' ', sin = [], snd = {}; let r = s; for (const [w, L] of OUT) { const m = new RegExp(`(sin|quita|fuera|nada de)( la| el| los| las)? (${w})`); if (m.test(r)) { sin.push(...L); r = r.replace(m, ' '); } }
    const P = Object.entries(WORDS).map(([k, w]) => [k, w.split('|').filter(x => r.includes(x)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || rnd() - 0.5); for (const [w, role, id] of SND) if (r.includes(w)) snd[role] ||= id;
    const n = s.match(/(\d{2,3}) ?bpm/) || s.match(/\ba (1[0-4]\d|[7-9]\d)\b/); let bpm = n ? Math.max(70, Math.min(150, +n[1])) : null; const key = D.NOTES.findIndex(x => new RegExp(`\\ben ${flat(x)} menor\\b`).test(s)), a = P[0]?.[0], b = P[1]?.[0]; if (!bpm && a && /rapid|corre|cana/.test(s)) bpm = D.SCENES[a].bpm + 5; if (!bpm && a && /lent|despacio|tranqui/.test(s)) bpm = D.SCENES[a].bpm - 5;
    const m = (re, v) => (re.test(s) ? v : null), bright = m(/mas (oscur|apag|calid)/, -0.7) ?? m(/mas (brill|claro|luminos|abiert)/, 0.7), space = m(/mas (eco|espacio|reverb|grande)/, 0.8) ?? m(/mas seco|menos eco/, 0.2);
    const forma = Object.entries({ engano: /falso final|se acaba y vuelve/, dosmundos: /dos canciones|cambio de acordes/, cambio: /cambio de ritmo|dos ritmos/, cancion: /estribillo|estrofa|tipo cancion|puente/, directa: /directa|sin intro|al grano/, capas: /capa a capa|hipnotic|poco a poco/, alreves: /del reves|empieza solo|a solas/, pregunta: /pregunta y respuesta|llamada/, recarga: /rebobin|rewind|reload/, medio: /medio tiempo|a medias|half ?time/, crece: /crece|crescendo/, desnuda: /desnud|casi a solas/ }).find(([, re]) => re.test(s))?.[0] || null;
    return { forma, bright, space, a, b, snd, sin, bpm, key: key < 0 ? null : key, form: /club|pinchar|larga/.test(s) ? 'club' : 'corta' };
  }
  // Lo que se le cuenta a Claude, y cómo se comprueba lo que contesta
  const some = L => { const seen = {}; return (L.length > 16 ? [0.1, 0.5, 0.85].map(q => L[L.length * q | 0]) : L.slice(0, 4)).map(x => { const w = x[2].split(', ')[0], y = seen[w] ? x[2].split(', ').slice(1).join(', ') : x[2]; seen[w] = 1; return [x[0], x[1], y]; }); }; // de cada carpeta, uno vacío, uno medio y uno lleno
  const buenos = r => new Set(Object.values(CAJON).flatMap(x => x.split('|').find(y => y.startsWith(r + ' '))?.split(' ').slice(1) || []).map(Y.lib.real)); // lo mejor de cada sitio: con eso le sobra
  const menu = r => { const B = r === 'melodia' ? new Set([...buenos('melodia'), ...buenos('contra'), ...buenos('arpegio')]) : r === 'voz' ? new Set([...buenos('voz'), ...buenos('coros')]) : buenos(r), said = new Set(); return (KIND[r] === 'loop' ? Y.lib.loops().map(g => ({ ...g, items: some(g.items) })) : Y.lib.catalog(KIND[r])).flatMap(g => g.items.filter(x => !said.has(x[0]) && said.add(x[0]) && (KIND[r] === 'loop' || B.has(x[0]))).map(x => `${x[0]} ${x[1]}${x[2] && /acordes|voz/.test(r) ? ', ' + brief(x[2]) : ''}`)).join('; '); }, brief = s => { return s.split(', ')[0].slice(0, 22); };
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
 "sonidos": {papel: id}, "quitar": [papeles], "momentos": de 1 a 5 de [${Object.keys(D.MOM)}], "forma": cómo se cuenta la canción, la que más sentido tenga y no siempre la clásica, una de [${Object.entries(D.FORMAS).map(([k, f]) => `${k}: ${f[1]}`).join('; ')}], "brillo": -1 a 1, "espacio": 0 a 1, "letra": solo si pide que cante o que tenga letra: seis versos cortos (cinco a ocho sílabas) en español, originales, separados por \\n, con una línea en blanco entre los dos primeros, que son el estribillo, y el resto, "nombre": título corto en español con personalidad, "digo": una frase en español, cercana, que explica qué has hecho}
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
    return { edit: j?.modo === 'cambia', a: D.SCENES[j?.ritmo] ? j.ritmo : undefined, b: D.SCENES[j?.armonia] ? j.armonia : undefined, bpm: Math.round(num(j?.bpm, 70, 150) || 0) || null, key: n == null ? null : Math.round(n), chords: c, snd, sin: (Array.isArray(j?.quitar) ? j.quitar : []).filter(r => KIND[r]), forma: D.FORMAS[j?.forma] ? j.forma : null, mom: (Array.isArray(j?.momentos) ? j.momentos : []).filter(m => D.MOM[m]), bright: num(j?.brillo, -1, 1), space: num(j?.espacio, 0, 1), name: str(j?.nombre, 40), say: str(j?.digo, 220), letra: str(j?.letra, 600) };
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

  Y.producer = { shape, canta, auto, develop, assign, turns, vari, NAMES, OLD, sample, build, again, cross, write, vary, hook, advice, listen, mix, understand, prompt, check, change, put, place, PAL, MIX, WANT, ROLES, KIND, top, layers };
})();
