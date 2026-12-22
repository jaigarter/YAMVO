/* Conocimiento musical: estilos, patrones y armonía.
   Ritmo:  X fuerte · x normal · o suave · . silencio  (16 pasos = 1 compás; se repite hasta 32)
   Notas:  dígito = fila · '-' alarga la nota · '.' silencio
     Bajo:    0 raíz · 1 tercera · 2 quinta · 3 séptima · 4 octava (siempre sobre el acorde que suena)
     Melodía: 0–9 pentatónica menor de la tonalidad (no hay notas malas)
     Voz:     0–6 igual */
window.Y = window.Y || {};
(() => {
  const FOUR = 'X...X...X...X...';
  const STYLES = {
    deep: {
      n: 'Deep House', d: 'Cálido y envolvente', bpm: 122, sw: 0.55, rich: true, kit: 'calido',
      snd: { bass: 'redondo', chords: 'stab', lead: 'campana', vox: 'oh' }, mac: { space: 0.6, punch: 0.45 },
      kick: [FOUR, FOUR, 'X...X...X...X..o', 'X...X...X...X...X...X...X..oX...'],
      grooves: [
        { c: '....x.......x...', o: '..x...x...x...x.', h: 'o..oo..oo..oo..o', k: 'o.xoo.xoo.xoo.xo' },
        { c: '....x.......x...', o: '..x...x...x...x.', k: 'x.oox.oox.oox.oo', r: '...x..x....x....', q: '......o......o..' },
        { c: '....x.......x..o', h: 'x.x.x.x.x.x.x.xo', o: '..........x.....', p: '...o..x....o..x.', q: '.......x.......x' },
        { s: '............x...', c: '....x.......x...', o: '..x...x...x...x.', h: 'o.ooo.ooo.ooo.oo', r: '.......x..x.....' },
      ],
      bass: ['0--...0-..3-4-..0--...0-..3-2-..', '..0-..0-..0-..3-..0-..0-..4-3-2-', '0-....0..0....3-0-....0..2-.3-4.', '0---..4...3-..2-0---..4.....2-3-'],
      chords: ['x-....x-..x-....x-....x-........', '...x-.....x-.......x-.....x-..x-', 'x--...x--.......x--...x--...x-..', '..x-....x-....x-..x-....x-......'],
      lead: ['....5-..4-..2---....5-..7-..4---', '..2.4.5...4.2.....2.4.7...5.4...', '0-..2...4---....5-..4...2---....', '......7-5-..4-........4-2-..0---'],
      vox: ['..........3-..2-............0---', '....4---........2-..3---........', '......2.3...............2.0-....', '3---....2---............0-2-....'],
      prog: [[0, 0, 5, 5], [0, 8, 5, 7], [0, 5, 0, 10], [8, 10, 0, 0], [5, 7, 0, 0]],
    },
    tech: {
      n: 'Tech House', d: 'Seco, bailón, directo', bpm: 127, sw: 0.54, rich: true, kit: 'club',
      snd: { bass: 'seco', chords: 'stab', lead: 'pluck', vox: 'eh' }, mac: { space: 0.3, punch: 0.7 },
      kick: [FOUR, FOUR, FOUR, 'X...X...X...X...X...X...X...X.o.'],
      grooves: [
        { c: '....x.......x...', o: '..x...x...x...x.', k: 'x.oxx.oxx.oxx.ox', p: '...x..x....x..x.', q: '..........x.....' },
        { c: '....x.......x...', h: 'xoxoxoxoxoxoxoxo', o: '..x...x...x...x.', r: '...x..x..x....x.' },
        { c: '....x..o....x...', o: '..x...x...x...x.', h: 'o.o.o.o.o.o.o.oo', p: '.x.o..x..x.o..x.', q: '...x.......x..x.' },
        { c: '....x.......x...', s: '............o..o', o: '..x...x...x...x.', k: 'ooxoooxoooxoooxo', r: '......x....x....', q: '..x....x..x....x' },
      ],
      bass: ['..0.0..0..0.3.0...0.0..0..4.3.2.', '0..0..0.0..3..4.0..0..0.0..3.2..', '..00..0...00..3...00..0...4.3.0.', '...0..0-...0..3-...0..0-..4.3.2-'],
      chords: ['......x.........................', '...x......x........x......x..x..', '..............x-..............x-', 'x..x............x..x......x.....'],
      lead: ['..5...5...4.....................', '0..0..2.........0..0..4...2.....', '.......7..7.............7..5....', '....4.4...2.........4.4...5.....'],
      vox: ['..............2.............3.2.', '......2..2............2..2..0...', '....3.......3.......3...3.3.2...', '2...............2.......4.......'],
      prog: [[0, 0, 0, 0], [0, 0, 0, 10], [0, 0, 3, 0], [0, 0, 5, 3]],
    },
    clasico: {
      n: 'House clásico', d: 'Piano, órgano y manos arriba', bpm: 125, sw: 0.55, rich: false, kit: 'clasico',
      snd: { bass: 'organo', chords: 'piano', lead: 'cuerda', vox: 'ah' }, mac: { space: 0.45, punch: 0.55 },
      kick: [FOUR, FOUR, FOUR, 'X...X...X...X...X...X...X...X..x'],
      grooves: [
        { c: '....X.......X...', o: '..x...x...x...x.', h: 'x.ooo.oxx.ooo.ox', k: 'o.x.o.x.o.x.o.x.' },
        { c: '....X.......X...', s: '.......o.o......', o: '..x...x...x...x.', h: 'oxo.oxo.oxo.oxo.' },
        { c: '....X.......X..o', o: '..x...x...x...x.', h: 'xxoxxxoxxxoxxxox', r: '...x..x...x.....' },
        { c: '....X.......X...', s: '....x.......x.oo', o: '..x...x...x...x.', k: 'xoxoxoxoxoxoxoxo', p: '..o..x..o..x..o.' },
      ],
      bass: ['0..0..4.0..0..3.0..0..4.0..3.2..', '..0-..0-..0-..4-..0-..0-..3-..2-', '0-.0-.0-..4.3.2.0-.0-.0-..2.3.4.', '0..4..0..0..4.3.0..4..0..0..2.3.'],
      chords: ['x..x..x...x..x..x..x..x...x..x-.', 'x-.x-.x-....x-..x-.x-.x-....x-x-', 'x--x--x-..x-.x-.x--x--x-..x-.x-.', '..x-..x-..x..x-...x-..x-..x..x-.'],
      lead: ['5-------4-------2-------4---5---', '7---5---4-------5---4---2-------', '..5.5.7...5.4.....5.5.7...9.7...', '0---2---4---5---7-------5-------'],
      vox: ['4-----3-2-......4-----3-0-......', '0-2-3---....3-2-0-2-4---........', '....4-4-3-..............2-3-2-..', '4---............3---....2-0-....'],
      prog: [[0, 8, 3, 10], [0, 10, 8, 10], [0, 3, 10, 5], [8, 10, 0, 0], [5, 8, 10, 0]],
    },
    afro: {
      n: 'Afro House', d: 'Percusión orgánica, hipnótico', bpm: 121, sw: 0.53, rich: true, kit: 'calido',
      snd: { bass: 'redondo', chords: 'colchon', lead: 'kalimba', vox: 'oh' }, mac: { space: 0.6, punch: 0.4 },
      kick: [FOUR, FOUR, 'X...X...X...X...X...X...X..xX...'],
      grooves: [
        { k: 'x.oxx.oxx.oxx.ox', p: 'x..x..x...x.x...', q: '..x..x..x..x..xx', r: '......x.......x.', c: '............o...' },
        { k: 'ooxoooxoooxoooxo', p: '..x..xx...x..xx.', q: 'x......xx......x', r: 'x..x..x...x.x...' },
        { k: 'x.xox.xox.xox.xo', o: '..o...o...o...o.', p: '...xx..x...xx.x.', q: '.x....x..x....x.', c: '....o.......o...' },
        { k: 'xoxxxoxxxoxxxoxx', p: 'x.xx..x.x.xx..x.', q: '.....x.....x...x', r: '...x..x....x..x.' },
      ],
      bass: ['0--..0--..0-..3-0--..0--..4-..2-', '0-----3-..0-....0-----4-..3-2-..', '..0..0..0--...3-..0..0..0--...4-', '0---------2-3---0---------4-3-2-'],
      chords: ['x---------------x---------------', 'x-----x-------..x-----x-------..', 'x--x--x---......x--x--x---......', '........x-------........x-------'],
      lead: ['5..4..2..4..5...7..5..4..2..4...', '..0.2..4..2.0.....0.2..5..4.2...', '4.4..5.4..2.....4.4..5.7..5.....', '7..5..7..9..7..5..4..5..4..2....'],
      vox: ['0-----2---......3-----2---......', '........3---2-..........0-------', '2--2--3---......2--2--0---......', '....4-------............3---2---'],
      prog: [[0, 0, 8, 10], [0, 0, 5, 5], [0, 10, 8, 10], [0, 7, 8, 5]],
    },
    ukg: {
      n: 'UK Garage', d: '2-step con swing de Londres', bpm: 132, sw: 0.6, rich: true, kit: 'garage',
      snd: { bass: 'redondo', chords: 'organo', lead: 'pluck', vox: 'ah' }, mac: { space: 0.4, punch: 0.5 },
      kick: ['X.........x.....', 'X.........x.....X......x..x.....', 'X.....o...x.....X.........x..o..', 'X..x......x.....X.........x.....'],
      grooves: [
        { s: '....X.......X...', h: 'x.xoo.xox.xoo.xo', r: '.......x..x....x', o: '..............x.' },
        { s: '....X.......X..o....X..o....X...', c: '....x.......x...', h: 'xox.xoxoxox.xoxo', r: '...x.....x.....x', k: '..x...x...x...x.' },
        { s: '....X..o.o..X...', h: '..xo..xo..xo..xo', o: '..x.......x.....', r: '......x........x', p: '.........x.x....' },
        { c: '....X.......X...', s: '.......o.....o.o', h: 'x.xxo.xxx.xxo.xx', k: 'o.x.o.x.o.x.o.x.', r: '...x......x..x..' },
      ],
      bass: ['0--...0-..3-..4.0-....0-..2-3-..', '0-..0-....4-..3-..0-..0---..2-3-', '..0---..3-..4-....0---..2-..0-3-', '0---....0-3-....0---....4-3-2-..'],
      chords: ['..x-...x..x-......x-...x..x-..x.', 'x-.x-.....x-....x-.x-.....x-..x-', '...x..x-.....x.....x..x-..x..x..', '..x...x...x..x-...x...x...x..x-.'],
      lead: ['....5.7...5.4.......5.7...9.7...', '..4..5....2..0....4..5....7..5..', '7-..5-..4-......7-..5-..2-......', '......4.5.4.2.........4.5.7.5...'],
      vox: ['..3.3-..2-....0...3.3-..4-......', '4-..3.2.....2.3.4-..3.2.....0...', '......3-.3..2-........4-.4..3-..', '0.0.3---....2.3.0.0.4---........'],
      prog: [[0, 8, 5, 7], [0, 5, 8, 7], [8, 7, 0, 0], [0, 0, 8, 10], [5, 7, 0, 3]],
    },
    speed: {
      n: 'Speed Garage', d: 'Bombo a negras y bajo que se dobla', bpm: 134, sw: 0.58, rich: false, kit: 'club',
      snd: { bass: 'warp', chords: 'organo', lead: 'pluck', vox: 'ah' }, mac: { space: 0.35, punch: 0.65 },
      kick: [FOUR, FOUR, 'X...X...X...X..oX...X...X..xX...'],
      grooves: [
        { c: '....X.......X...', s: '.......o.o.....o', o: '..x...x...x...x.', h: 'x.oxx.oxx.oxx.ox', r: '...x..x...x..x..' },
        { s: '....X.......X...', c: '....x.......x...', o: '..x...x...x...x.', h: 'xoxoxoxoxoxoxoxo', p: '.......x..x....x' },
        { c: '....X.......X..o', o: '..x...x...x...x.', k: 'xoxxxoxxxoxxxoxx', r: '......x..x.....x' },
      ],
      bass: ['0---..0-0---3-4-0---..0-4---3-2-', '..0---0-..3---2-..0---0-..4---3-', '0-0-..4---..3-..0-0-..2---..3-..', '0-----3-4-....0-0-----4-3-....2-'],
      chords: ['x..x..x.........x..x..x.....x.x.', '..x...x...x...x...x...x...x..x..', '......x..x............x..x..x...'],
      lead: ['0..0..2..2..4...0..0..5..4..2...', '7.7...5.....7...7.7...4.........', '....4.....5.4.......4.....7.5...'],
      vox: ['3.3.3-....2-....3.3.4-....2-....', '....4---..4.3.......4---..2.0...', '0.0.0.2-........0.0.0.3-........'],
      prog: [[0, 0, 0, 0], [0, 0, 8, 10], [0, 0, 5, 3], [0, 10, 8, 10]],
    },
    bassline: {
      n: 'Bassline', d: 'El bajo manda. Energía de Sheffield', bpm: 138, sw: 0.56, rich: false, kit: 'club',
      snd: { bass: 'donk', chords: 'cuerdas', lead: 'cuerda', vox: 'eh' }, mac: { space: 0.3, punch: 0.75 },
      kick: [FOUR, FOUR, 'X...X...X...X...X...X...X..xX..x'],
      grooves: [
        { s: '....X.......X...', c: '....x.......x...', o: '..x...x...x...x.', h: 'x.xxx.xxx.xxx.xx' },
        { c: '....X.......X...', s: '....x.......x.oo', o: '..x...x...x...x.', k: 'xoxoxoxoxoxoxoxo', r: '...x..x....x..x.' },
        { c: '....X..o....X...', o: '..x...x...x...x.', h: 'oxoxoxoxoxoxoxox', p: '......x..x....x.' },
      ],
      bass: ['0-0.4-.0..3-0.4.0-0.4-.0..3-2-3.', '0..0..4-..0.3-4.0..0..4-..3.2-0.', '0-.4..0-.4..0.3.0-.4..0-.3..2.3.', '..0.0-4...0.0-3...0.0-4...3.2-3.'],
      chords: ['x---------------x---------------', 'x..x..x...x.....x..x..x...x..x..', 'x-----x-----x---x-----x-----x---'],
      lead: ['0.4.5.4.0.4.7.5.0.4.5.4.2.4.2.0.', '5..5..7..5..4...5..5..9..7..5...', '....7-..5-..4-......7-..9-..7-..'],
      vox: ['4.4...4...3.....4.4...4...2.3...', '3---4---........3---2---........', '..2.3.4...........2.3.0.........'],
      prog: [[0, 0, 8, 10], [0, 0, 0, 0], [0, 8, 3, 10], [0, 0, 5, 8]],
    },
    lofi: {
      n: 'Lo-fi House', d: 'Polvo, cinta y melancolía', bpm: 119, sw: 0.57, rich: true, kit: 'cinta',
      snd: { bass: 'redondo', chords: 'rhodes', lead: 'campana', vox: 'oh' }, mac: { space: 0.55, punch: 0.6 },
      kick: [FOUR, 'X...X...X...X.o.', 'X...X...X...X...X...X..oX...X...'],
      grooves: [
        { c: '....x.......x...', o: '..x...x...x...x.', h: 'xoxoxoxoxoxoxoxo', s: '..............o.' },
        { s: '....x.......x...', h: 'x.xox.xox.xox.xo', o: '..x.......x.....', r: '...x..x.........' },
        { c: '....x.......x..o', o: '..x...x...x...x.', k: 'x.oxx.oxx.oxx.ox', p: '.......o..o.....' },
      ],
      bass: ['0---..0-....3-2-0---..0-....4---', '0-----0-..2-3---0-----0-..4-3-2-', '..0-0-....3-4-....0-0-....2-0---'],
      chords: ['x-------..x-----x-------..x---x-', 'x--x--......x---x--x--......x---', '..x---..x-....x-..x---..x-......'],
      lead: ['7-5-4---....2-4-7-5-4---....5---', '..5-..4-2-........5-..7-4-......', '4---5---7---5---4---2---0-------'],
      vox: ['........3-----2-........0-------', '2---3---........2---0---........', '....4-....3-........2-....0-....'],
      prog: [[8, 7, 0, 0], [0, 5, 8, 7], [5, 7, 0, 8], [0, 3, 8, 10]],
    },
  };

  const NOTES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const FLATS = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  // Acordes que siempre encajan en la tonalidad menor: [grado, versión rica, versión sencilla]
  const RICH = { 0: ['m9', [0, 3, 7, 10, 14]], 3: ['maj9', [0, 4, 7, 11, 14]], 5: ['m9', [0, 3, 7, 10, 14]], 7: ['m7', [0, 3, 7, 10]], 8: ['maj7', [0, 4, 7, 11]], 10: ['9sus', [0, 5, 7, 10, 14]] };
  const PLAIN = { 0: ['m', [0, 3, 7]], 3: ['', [0, 4, 7]], 5: ['m', [0, 3, 7]], 7: ['m', [0, 3, 7]], 8: ['', [0, 4, 7]], 10: ['', [0, 4, 7]] };
  const DEG = [0, 3, 5, 7, 8, 10], PENTA = [0, 3, 5, 7, 10];
  const table = P => (P.rich ? RICH : PLAIN);
  const noteName = (P, n) => ([1, 4, 6, 9, 11].includes(P.key) ? NOTES : FLATS)[n % 12];
  const chordName = (P, d) => noteName(P, P.key + d) + table(P)[d][0];

  // Reparte las notas del acorde para que cambie lo mínimo de uno a otro
  let vKey = '', vVal;
  function voicings(P) {
    const k = P.key + '|' + P.rich + '|' + P.chords;
    if (k === vKey) return vVal;
    let prev = null;
    vVal = P.chords.map(d => {
      const pcs = [...new Set(table(P)[d][1].map(i => (P.key + d + i) % 12))].sort((a, b) => a - b);
      let best = null, bc = 1e9;
      for (let start = 53; start < 66; start++) {
        if (!pcs.includes(start % 12)) continue;
        const close = [];
        for (let m = start; close.length < pcs.length; m++) if (pcs.includes(m % 12)) close.push(m);
        for (const drop of [0, 1, 2]) {                                  // cerrada y abiertas
        const v = close.map((n, i) => (drop && i === drop ? n + 12 : n)).sort((a, b) => a - b);
        const mean = v.reduce((a, b) => a + b, 0) / v.length;
        let cost = Math.abs(mean - 64) * (prev ? 0.35 : 1);
        if (prev) cost += v.reduce((s, n) => s + Math.min(...prev.map(p => Math.abs(p - n))), 0);
        if (v[1] - v[0] < 3) cost += 3;                                  // graves apretados = barro
        if (v[v.length - 1] - v[v.length - 2] === 1) cost += 4;          // semitono arriba = tenso
        for (let i = 2; i < v.length; i++) if (v[i] - v[i - 2] < 5) cost += 4; // tres notas pegadas
        if (cost < bc) { bc = cost; best = v; }
        }
      }
      return (prev = best);
    });
    if (P.chords.length === 4 && !P.rich) vVal = vVal.map(v => [...v, v[0] + 12]);
    vKey = k;
    return vVal;
  }

  const bassMidi = (P, deg, row) => {
    const third = [0, 7, 5].includes(deg) ? 3 : 4, sev = table(P)[deg][1].includes(11) ? 11 : 10;
    return 28 + ((P.key + deg - 28) % 12 + 12) % 12 + [0, third, 7, sev, 12][row];
  };
  const leadMidi = (P, row) => 57 + (P.key + 3) % 12 + PENTA[row % 5] + 12 * Math.floor(row / 5);

  const VEL = { X: 1, x: 0.8, o: 0.42 };
  const full = s => (s.length < 32 ? s + s : s);
  const parseHits = s => [...full(s)].map(c => VEL[c] || 0);
  function parseNotes(s) {
    const out = []; let cur = null;
    [...full(s)].forEach((c, i) => {
      if (c === '-') { if (cur) cur.l++; }
      else if (c === '.') cur = null;
      else out.push(cur = { s: i, l: 1, r: c === 'x' ? 0 : +c });
    });
    return out;
  }

  const TR = ['kick', 'rhythm', 'bass', 'chords', 'lead', 'vox'];
  const INFO = {
    kick: { n: 'Bombo', rows: [['K', 'Bombo']] },
    rhythm: { n: 'Ritmo', rows: [['o', 'Hat abierto'], ['h', 'Hat cerrado'], ['k', 'Shaker'], ['r', 'Aro'], ['p', 'Conga aguda'], ['q', 'Conga grave'], ['s', 'Caja'], ['c', 'Palmas']] },
    bass: { n: 'Bajo', rows: ['Raíz', 'Tercera', 'Quinta', 'Séptima', 'Octava'] },
    chords: { n: 'Acordes', rows: ['Acorde'] },
    lead: { n: 'Melodía', rows: 10 },
    vox: { n: 'Voz', rows: 7 },
  };

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const other = (a, cur) => { const i = Math.floor(Math.random() * a.length); return i === cur ? (i + 1) % a.length : i; };

  // Una idea nueva para una pista, siempre dentro del estilo
  function idea(P, t) {
    const S = STYLES[P.style], T = P.tr[t];
    if (t === 'kick') { T.i = other(S.kick, T.i); T.pat = { K: parseHits(S.kick[T.i]) }; }
    else if (t === 'rhythm') {
      T.i = other(S.grooves, T.i);
      const g = { ...S.grooves[T.i] };
      if (Math.random() < 0.45) { const g2 = pick(S.grooves), k = pick(['r', 'p', 'q', 'k', 'h']); if (g2[k]) g[k] = g2[k]; }
      T.pat = {}; for (const k in g) T.pat[k] = parseHits(g[k]);
    } else {
      T.i = other(S[t], T.i);
      let n = parseNotes(S[t][T.i]);
      if ((t === 'lead' || t === 'vox') && Math.random() < 0.4) { // misma frase, otra respuesta
        const d = pick([-1, 1, 2]), top = INFO[t].rows - 1;
        n = n.map(x => (x.s >= 16 ? { ...x, r: Math.max(0, Math.min(top, x.r + d)) } : x));
      }
      T.notes = n;
      if (t === 'chords') P.chords = [...S.prog[P.pi = other(S.prog, P.pi)]];
    }
  }

  const VOL = { kick: 0.8, rhythm: 0.8, bass: 0.8, chords: 0.8, lead: 0.8, vox: 0.8 };
  const SPACE = { kick: 0, rhythm: 0.12, bass: 0, chords: 0.45, lead: 0.55, vox: 0.55 };
  function create(style, keep) {
    const S = STYLES[style];
    const P = {
      v: 1, id: keep?.id || Math.random().toString(36).slice(2, 10), name: keep?.name || 'Tema sin título',
      style, bpm: S.bpm, key: keep?.key ?? pick([5, 7, 9, 0, 2, 4]), swing: S.sw, rich: S.rich, chords: [0, 0, 0, 0],
      mac: { filter: 0, space: S.mac.space, punch: S.mac.punch }, tr: {},
    };
    for (const t of TR) {
      P.tr[t] = { on: t !== 'vox', vol: VOL[t], tone: t === 'rhythm' ? 1 : 0.75, space: SPACE[t], snd: S.snd[t] || S.kit };
      idea(P, t);
    }
    if (style === 'ukg') P.tr.bass.vol = 0.92; // bombo más escaso: el bajo sostiene el grave
    P.song = song('corta');
    return P;
  }

  const SEC = { intro: 'Intro', groove: 'Groove', break: 'Break', subida: 'Subida', drop: 'Drop', outro: 'Outro' };
  const ON = {
    intro: 'kick rhythm', groove: 'kick rhythm bass', break: 'chords vox lead', subida: 'rhythm chords vox',
    drop: 'kick rhythm bass chords lead vox', outro: 'kick rhythm bass',
  };
  const section = (t, bars, on = ON[t]) => ({ t, bars, on: Object.fromEntries(TR.map(k => [k, on.split(' ').includes(k)])) });
  function song(kind) {
    return kind === 'club' ? [
      section('intro', 16), section('groove', 16), section('groove', 16, 'kick rhythm bass chords'), section('break', 16), section('subida', 8),
      section('drop', 32), section('break', 16, 'chords vox'), section('subida', 8), section('drop', 32), section('outro', 16),
    ] : [
      section('intro', 8), section('groove', 8), section('break', 8), section('subida', 8), section('drop', 16),
      section('break', 8, 'chords vox'), section('subida', 8), section('drop', 16), section('outro', 8),
    ];
  }

  Y.data = { STYLES, NOTES, noteName, DEG, TR, INFO, SEC, chordName, voicings, bassMidi, leadMidi, idea, create, song, section };
})();
