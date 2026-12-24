/* Oficio: canciones de veinte a treinta pistas que salen de una sola idea.
   Antes cada pista elegía su sonido, su ritmo y su melodía por su cuenta. Aquí no: los acordes, el bajo y el ritmo de cada vuelta se escribieron juntos,
   cada golpe de la batería va en su pista y todo lo demás dobla, contesta o sostiene esa idea. Se crece por capas y por filtros, no por sustos.
   Lo aprendido (reparto de golpes, retrasos, niveles, qué entra y qué se va) sale de desmontar canciones de verdad; las notas son de aquí.
   Ritmos y acordes: 1–9 fuerza · '-' alarga · '.' silencio · '|' compás.   Bajo: 0 raíz 1 tercera 2 quinta 3 séptima 4 octava, 's' la séptima de abajo · 'k' la cuarta de abajo · '^' medio tono por debajo de lo que viene
   Riffs: a raíz · b tercera · c quinta · d séptima · e novena del acorde que suene, siempre por el camino más corto */
window.Y = window.Y || {};
(() => {
  const D = Y.data, pick = D.pick, rnd = Math.random, cp = x => JSON.parse(JSON.stringify(x));
  const clean = s => { s = s.replace(/[| ]/g, ''); while (s.length < 32) s += s; return s.slice(0, 32); };
  const hits = s => [...clean(s)].map(c => (c === '.' ? 0 : +c / 9)), some = L => (Array.isArray(L) ? pick(L) : L);

  // ---------- Los ritmos: cada fila deja sitio a las demás ----------
  // fila: [nombre, golpe, energía a partir de la que entra, vueltas posibles…]. Dos compases; tras «/» lo que cambia cada cuatro
  const F4 = '9...9...9...9...|9...9...9...9...';
  const RITMO = {
    casa: {
      K: ['Bombo', 'K', 0.1, F4 + '/' + '9...9...9...9...|9...9...9...9..4', F4 + '/' + '9...9...9...9...|9...9...9..69...'],
      c: ['Palmas', 'c', 0.3, '....9.......9...', '....9.......9...|....9.......9..3'],
      s: ['Caja fantasma', 's', 0.55, '.......2..3....2|.......2..3..3.2', '..2....3.2.....3|..2....3.2..4..3', '...2..3....2....|...2..3....2..34'],
      h: ['Charles', 'h', 0.2, '63.463.463.463.4', '5.264.265.264.26|5.264.265.264.33', '64.364.364.364.3|64.364.364.364.5'],
      o: ['Charles abierto', 'o', 0.35, '..8...8...8...8.', '..8...8...8...8.|..8...8...8..58.'],
      k: ['Shaker', 'k', 0.5, '4274427442744274', '3264325432643265', '5274427452744276'],
      r: ['Aro', 'r', 0.45, '...6..5...6..5..|...6..5...6.5..4', '......5..6......|......5..6...5..', '6..5..5...5.6...|6..5..5...5.6.4.'],
      p: ['Conga grave', 'p', 0.4, '......6...5.....|......6...5..5..', '.......6......6.|.......6...5..6.', '...5......6.....|...5......6..6.4'],
      q: ['Conga aguda', 'q', 0.6, '..5..4......5..4|..5..4......5.45', '.4..5....4..5...|.4..5....4..5.5.', '5...4..5....4..5|5...4..5..4.4..6'],
      R: ['Ride', 'R', 0.85, '..7...7...7...7.', '6.7.5.7.6.7.5.7.'],
      F: ['Redoble', 'pq', 0.3, '................|..........6.5.7.', '................|........5..6..77', '................|............6.67'], X: ['Plato', 'C', 0.2, '7'],
    },
    disco: { base: 'casa',
      h: ['Charles', 'h', 0.2, '7.5.7.5.7.5.7.5.', '7354735473547354', '73.373.373.373.3'], o: ['Charles abierto', 'o', 0.35, '..9...9...9...9.'],
      s: ['Caja', 's', 0.4, '....7.......7...|....7.......7..4', '....7..2.2..7...|....7..2.2..7.45'], k: ['Shaker', 'k', 0.5, '6354635463546354'],
      q: ['Bongó agudo', 'q', 0.6, '5.545.545.545.54', '..5.45....5.45..|..5.45....5.4565'], p: ['Bongó grave', 'p', 0.5, '......6.......6.|......6.....6.6.'],
    },
    jack: { base: 'casa',
      h: ['Charles', 'h', 0.2, '7376737673767376', '7.647.647.647.64'], o: ['Charles abierto', 'o', 0.35, '..8...8...8...8.', '..............8.'],
      s: ['Caja', 's', 0.55, '...........4..4.|..4........4..46', '......4....4....|......4....4.4.5'], r: ['Aro', 'r', 0.45, '6..6..6..6..6.6.', '...6..6....6..6.'],
      p: ['Tom grave', 'p', 0.45, '..........6..6..|..........6..6.6', '.......5........|.......5....6.6.'], q: ['Tom agudo', 'q', 0.6, '.....5..........|.....5.......5..', '......5.......5.'],
    },
    grave: { base: 'casa', // Detroit y lo de después: pocas cosas y profundas
      c: ['Palmas', 'c', 0.35, '....8.......8...'], h: ['Charles', 'h', 0.25, '..5...5...5...5.|..5...5...5..35.', '.3.5.3.5.3.5.3.5', '2.4.2.4.2.4.2.4.'], o: ['Charles abierto', 'o', 0.5, '..7...7...7...7.'],
      s: ['Caja', 's', 0.65, '.............3..|.......3.....3..'], r: ['Aro', 'r', 0.4, '...6......6.....|...6......6..5..', '......6.....6...|......6.....6..4'],
      p: ['Percusión grave', 'p', 0.45, '.......5........|.......5......5.', '..........6.....|..5.......6.....'], q: ['Percusión aguda', 'q', 0.6, '.....4.......4..|.....4....4..4..', '...4.....4.....4'],
    },
    pasos: { // dos pasos: el bombo no pisa donde lo esperas
      K: ['Bombo', 'K', 0.1, '9.........8.....|9.........8.....' + '/' + '9.........8.....|9..7......8.....', '9.........8.....|9......6..8.....' + '/' + '9.........8.....|9......6..8..6..', '9.....7...8.....|9.........8...5.'],
      c: ['Palmas', 'c', 0.45, '....8.......8...'], s: ['Caja', 's', 0.25, '....9.......9...|....9.......9..4', '....9..3....9...|....9..3.2..9...', '....9.......9..3|....9..3....9.43'],
      h: ['Charles', 'h', 0.2, '6.4365.46.4365.4', '64.56.4.64.56.45', '5.63.56.5.63.564'], o: ['Charles abierto', 'o', 0.4, '..7.......7.....|..7.......7...7.', '......7.......7.|......7.......75', '..............7.'],
      k: ['Shaker', 'k', 0.55, '3254325432543254', '4.5.4.5.4.5.4.55'], r: ['Aro', 'r', 0.4, '...6..5....6..5.|...6..5....6.5..', '.......6.6.....5|.......6.6...6..', '..6..6...6....6.'],
      p: ['Madera grave', 'p', 0.5, '......5........5|......5....5....', '.5.......5......|.5.......5....6.'], q: ['Madera aguda', 'q', 0.65, '.....4.....4....|.....4.....4..45', '...5.......5....|...5.......5.5..'],
      R: ['Ride', 'R', 0.88, '6..6..6.6..6..6.'], F: ['Redoble', 's', 0.3, '................|...........4.567', '................|.........4..6.75'], X: ['Plato', 'C', 0.2, '7'],
    },
    boom: { // caja y bombo de disco viejo, un pelo por detrás
      K: ['Bombo', 'K', 0.1, '9......68.......|9......68......6', '9......7.8.....6|7.....6.8..7....', '9.....7.8.....6.|9.....7.8.....6.' + '/' + '9.....7.8.....6.|9.....7.8..5..6.', '9......67.7.....|9......6..8.....' + '/' + '9......67.7.....|9.6....6..8...5.', '9..6....7.6.....|9..6......87....' + '/' + '9..6....7.6.....|9..6...6..87..6.', '9.5.....8..7....|9.5....6..8.....', '9.......6.8.....|9....7....8.....'],
      s: ['Caja', 's', 0.2, '....9.......9...', '....9..2.2..9...|....9..2.2..9..3', '....9....2..9..2|....9..2.2..9...'], c: ['Palmas', 'c', 0.7, '....6.......6...'],
      h: ['Charles', 'h', 0.25, '7.6.7.6.7.6.7.6.', '7.5.7.5.7.5.7.5.|7.5.7.5.7.537.5.', '6.4.6.436.4.6.4.|6.4.6.436.4.6.44', '7354735473547354', '8.5.6.5.8.5.6.54'], o: ['Charles abierto', 'o', 0.45, '..............6.|................', '......6.........|..............6.', '..........6.....|..............6.'],
      k: ['Shaker', 'k', 0.6, '4.5.4.5.4.5.4.5.', '2435243524352435'], r: ['Aro', 'r', 0.65, '..........4....4|.......4........', '...4.......4....'], p: ['Conga', 'p', 0.6, '......5.5.......|......5.5....5..', '..........5..5..'], q: ['Bongó', 'q', 0.75, '..4..4.....4....|..4..4.....4.4..', '.....4..4.....4.'],
      R: ['Ride', 'R', 0.8, '7.4.7.447.4.7.44', '6...5.4.6...5.4.'], F: ['Redoble', 's', 0.35, '................|..........3.4.67', '................|.............566', '................|........5..5..6.'], X: ['Plato', 'C', 0.3, '6'],
    },
    electro: { base: 'boom', K: ['Bombo', 'K', 0.1, '9..9..9...9.....|9..9..9...9..7..', '9..8......8..8..|9..8......8.....', '9.9....8..9.....|9.9....8..9...7.', '9.....9...9.....|9.....9.9..9....'], h: ['Charles', 'h', 0.2, '7373737373737373', '6.6.6.6.6.6.6.66'], c: ['Palmas', 'c', 0.35, '....9.......9...|....9.......9.6.'], r: ['Cencerro', 'r', 0.55, '6..6..6.6..6.6..', '..6..6....6..6..'], p: ['Tom', 'p', 0.5, '..........6.6...|........6.5.6.4.'], q: ['Tom agudo', 'q', 0.6, '......6.........|......6.......6.'] },
    drill: {
      K: ['Bombo', 'K', 0.1, '9.....7...8.....|9..7......8...6.', '9......7..8.....|9..8....7.......', '9..7......8.....|9.....8......7..'], s: ['Caja', 's', 0.2, '......9.......9.|......9.......9.' + '/' + '......9.......9.|......9.....6.9.', '......9.........|......9.......9.'], c: ['Palmas', 'c', 0.6, '......7.......7.'],
      h: ['Charles', 'h', 0.25, '7..7..7.7..7..7.|7..7..7.7..7.557', '7..6..7..6..7.6.|7..6..7..6..7555', '7.57.57.7.57.57.'], o: ['Charles abierto', 'o', 0.5, '..........6.....|................', '................|..6.............'], r: ['Aro', 'r', 0.55, '...5........5...|...5......5.....', '..5......5......'], k: ['Shaker', 'k', 0.65, '4.3.4.3.4.3.4.3.'],
      p: ['Tambor', 'p', 0.6, '............5..5|................', '.........5......|............5.5.'], q: ['Golpe metálico', 'q', 0.7, '....4...........|....4......4....', '................|.......5........'], F: ['Redoble', 's', 0.4, '................|............5.67', '................|...........5.676'], X: ['Plato', 'C', 0.3, '6'],
    },
    intimo: { K: ['Bombo', 'K', 0.35, '8.........6.....|8......5..6.....', '8.......6.......', '8.....5...7.....'], s: ['Caja', 's', 0.45, '....7.......7...', '........8.......'], h: ['Charles', 'h', 0.5, '5.3.5.3.5.3.5.3.', '4.3.5.334.3.5.3.'], r: ['Aro', 'r', 0.4, '....5.......5...', '........5.......|........5.....3.'], k: ['Shaker', 'k', 0.55, '3243324332433243', '3.4.3.4.3.4.3.4.'], p: ['Tambor hondo', 'p', 0.65, '6.........4.....', '6..4..4...4.....'], R: ['Ride', 'R', 0.85, '5.3.4.3.5.3.4.3.'], F: ['Redoble', 'p', 0.6, '................|........4.4.5.56'], X: ['Plato', 'C', 0.6, '5'] },
    duro: { base: 'casa', K: ['Bombo', 'K', 0.1, F4], c: ['Palmas', 'c', 0.3, '....9.......9...', '....8.......8..5'], h: ['Charles', 'h', 0.25, '.4.4.4.4.4.4.4.4', '5454545454545454'], o: ['Charles abierto', 'o', 0.2, '..9...9...9...9.'], R: ['Ride', 'R', 0.7, '7.7.7.7.7.7.7.7.', '..8...8...8...8.'],
      s: ['Caja', 's', 0.5, '...6..6...6..6..', '..........5..5..|..5.......5..5.5'], r: ['Aro', 'r', 0.5, '6..6..6..6..6..6|.6..6..6..6..66.'], p: ['Tom grave', 'p', 0.45, '..6..6..6..6..6.', '...7......7.....|...7......7..7..'], q: ['Tom agudo', 'q', 0.6, '.5..5..5..5..5..', '......6......6..'], k: ['Shaker', 'k', 0.45, '6263626362636263'] },
    baile: { K: ['Bombo', 'K', 0.1, '9.......8...7.8.|9.............8.', '9.......8...7.8.|9.......8...7...', '9..8..8...8.8...|9..8..8...8.8.8.', '9.....8...8.....|9..8......8.8...'], s: ['Caja', 's', 0.25, '...7..7...5.9...|...7..7...5.9..4', '...8..8....8....|...8..8....8..5.', '....8..8....8.8.'], c: ['Palmas', 'c', 0.3, '...9..9....9.9..', '............9...'], h: ['Charles', 'h', 0.35, '6.6.6.6.6.6.6.6.', '7376737673767376'], o: ['Charles abierto', 'o', 0.6, '..7...7...7...7.'], r: ['Aro', 'r', 0.45, '6..6..6...6.6...', '...6..6.....6..6'],
      p: ['Tambor', 'p', 0.35, '7..6..7...6.6...|7..6..7...6.6.66', '......7..7..7...'], q: ['Tamborim', 'q', 0.5, '5.55.5.55.5.55.5', '..6.6..6.6..6.6.'], k: ['Ganzá', 'k', 0.55, '6356635663566356'], F: ['Redoble', 'pq', 0.4, '................|........6.6.6666'], X: ['Plato', 'C', 0.3, '6'] },
  };
  for (const k in RITMO) if (RITMO[k].base) RITMO[k] = { ...RITMO[RITMO[k].base], ...RITMO[k] };

  /* ---------- Vueltas: acordes, cómo se tocan y el bajo que va con ellos ----------
     ch cuatro compases · a / b los acordes (b contesta) · B / Bb el bajo · con @ se cambia de acorde a mitad: «@paso:grado» */
  const VUELTA = {
    casa: [
      { ch: [0, 5, 0, 7], a: '8..7..7...7..6..|8..7..7...7..6..', b: '8..7..7...7..6..|8..7..7..7.7.8-.', B: '..0-..0-..0-..3-|..0-..0-..4-3-..', Bb: '..0-..0-..0-..3-|..0-..0-3-2-0-^.' },
      { ch: [0, 0, 8, 10], a: '..8...7..8....7.|..8...7..8......', b: '..8...7..8....7.|..8...7..8..7-7-', B: '0--.0-....0-3-4-|0--.0-....4-3-2-', Bb: '0--.0-....0-3-4-|0--.0-..4-..3-^-' },
      { ch: [8, 10, 0, 0], a: '8---..7-..8-..7-|8---..7-..7-....', b: '8---..7-..8-..7-|8---..7-.7-7-8--', B: '0-..0..0..4-..3-|0-..0..0..4-..2-', Bb: '0-..0..0..4-..3-|0-..0..0-2-3-4-.' },
      { ch: [5, 7, 0, 3], a: '8..8..8..8..8.7.|8..8..8..8.8..7.', B: '0--0..0-..0-..4-|0--0..0-..0-4-3-', Bb: '0--0..0-..0-..4-|0--0..0-3-..0-^-', plain: 1 },
      { ch: [0, 3, 8, 7], a: '8-.8-.8-..8-..7-|8-.8-.8-..8-7-7-', B: '0-....0-0-....4-|0-....0-0-..3-2-', Bb: '0-....0-0-....4-|0-..4-..3-..2-^-', plain: 1 },
      // el bajo es la canción: un motivo de un compás, clavado, y solo la última nota contesta
      { ch: [0, 0, 0, 0], a: '................|......7..7......', b: '................|......7..7..7---', B: '0..s0..0.s0..2--|0..s0..0.s0..3--', Bb: '0..s0..0.s0..2--|0..s0..0.s0.4-3-', solo: 1 },
      { ch: [0, 0, 0, 10], a: '..8-----........|..8-----....7...', B: '0.0..s0.0...3-2-|0.0..s0.0...s-0-', Bb: '0.0..s0.0...3-2-|0.0..s0.0.2-3-4-', solo: 1 },
      { ch: [0, 0, 8, 8], a: '....7..7........|....7..7..7.....', B: '0-0..0-0..s-0...|0-0..0-0..2-3...', Bb: '0-0..0-0..s-0...|0-0..0-0..4-3-2-', solo: 1 },
      { ch: [0, 10, 8, 10], a: '...8..7....8..7.|...8..7....8....', b: '...8..7....8..7.|...8..7...8.7.8-', B: '0-.....00-..4-3-|0-.....00-..2-3-', Bb: '0-.....00-..4-3-|0-..0-..4-3-2-^-' },
    ],
    grave: [
      { ch: [0, 0, 0, 0], a: '......8.........|......7..7......', B: '0..0..s.0..0....|0..0..s.0.2.3...', Bb: '0..0..s.0..0....|0..0..2.3.2.s...', solo: 1 },
      { ch: [0, 0, 0, 10], a: '..8---....7-....|................', b: '..8---....7-....|......7---......', B: '0-....0-....3-0-|0-....0-..2-....', Bb: '0-....0-....3-0-|0-....0-..4-3-..' },
      { ch: [0, 0, 5, 5], a: '...8......7.....|...8......7..6..', B: '0.....0.0.....3.|0.....0.0...4.3.', Bb: '0.....0.0.....3.|0..0....2...3.4.' },
      { ch: [0, 8, 0, 7], a: '8-----7---......|8-----7---..6-..', B: '..0-..0...0-..0.|..0-..0...0-..3.', Bb: '..0-..0...0-..0.|..0-..0...4-3-2-' },
      { ch: [0, 1, 0, 1], a: '......8..7......|......8..7...6..', B: '0--..0....0-.0..|0--..0....0-....', Bb: '0--..0....0-.0..|0--..0....4-..^.' },
      { ch: [0, 0, 0, 0], a: '..........8..7..|................', b: '..........8..7..|......7...7-....', B: '0-....0-.0......|0-....0-.0..4-..', Bb: '0-....0-.0......|0-....3-.2..s-0-', solo: 1 },
      { ch: [0, 0, 10, 10], a: '8--..7--......7-|8--..7--........', B: '..0..0....0..0..|..0..0....0..3..', Bb: '..0..0....0..0..|..0..0....4-3-2-' },
      { ch: [0, 5, 0, 10], a: '....8-....7-....|....8-....7..7..', B: '0-.0....0-.0....|0-.0....3-.2....', Bb: '0-.0....0-.0....|0-.0..4-3-.2..^.', plain: 1 },
      { ch: [8, 8, 0, 0], a: '......8-----....|......8-----..7-', B: '0---......0-0---|0---......0-3---', Bb: '0---......0-0---|0---..4-..3-2---' },
    ],
    garaje: [
      { ch: [0, 0, 0, 0], a: '..8...8...8.....|..8...8...8..7..', B: '0-.s0-....3-2-..|0-.s0-..s-0-....', Bb: '0-.s0-....3-2-..|0-.s0-..4-3-2-s-', solo: 1 },
      { ch: [0, 5, 8, 7], a: '..8..7....8....7|..8..7......8...', b: '..8..7....8....7|..8..7....8..8..', B: '0---....0-..4-3-|0---......3-2-..', Bb: '0---....0-..4-3-|0-..0-3---..2-^-' },
      { ch: [0, 0, 5, 7], a: '8.....7...7..7..|8.....7.....7...', B: '0--...4-..0-..3-|0--...4-..3---..', Bb: '0--...4-..0-..3-|0--.3--.2--.^---' },
      { ch: [8, 7, 0, 0], a: '...8...7..8.....|...8...7..8...7.', B: '0-----..4-..0---|0-----..2-..3---', Bb: '0-----..4-..0---|0-..0-..4-3-2-0-' },
      { ch: [0, 10, 8, 7], a: '8--..8--..8---..|8--..8--..8-..7-', B: '0-....0-..0-3---|0-....0-..4---..', Bb: '0-....0-..0-3---|0-..3-..2-..^---' },
    ],
    speed: [
      { ch: [0, 0, 5, 7], a: '..8...8...8...8.|..8...8...8..88.', B: '0-..0-3-..4-3-0-|0-..0-3-..2-3-4-', Bb: '0-..0-3-..4-3-0-|0-0-4-..3-2-0-^-', plain: 1 },
      { ch: [0, 0, 8, 10], a: '8..8..8...8..8..|8..8..8...8.....', B: '0---..4-0-..3---|0---..4-3-..2---', Bb: '0---..4-0-..3---|0-3-4-3-0-3-2-^-' },
      { ch: [0, 10, 5, 7], a: '..8..8....8..8..|..8..8....8...7.', B: '0--0..4--.0-3-2-|0--0..4--.0-....', Bb: '0--0..4--.0-3-2-|0--0..3--.2-0-^-' },
      { ch: [8, 7, 0, 0], a: '8---..8---..7---|8---..8---......', B: '0-0-..0-4-..0-3-|0-0-..0-4-3-2---', Bb: '0-0-..0-4-..0-3-|0-0-..4-3-2-0-^-', plain: 1 },
    ],
    boom: [
      { ch: [0, 5, 0, 7], a: '7-----5---------|7-----5---......', B: '0--2-3-4---2--3-|0-3-2.3.2--..0k-', Bb: '0--2-3-4---2--3-|0-3-4.3.2-3-^---' },
      { ch: [5, 0, 8, 7], a: '..6---..5-......|..6---..5-..5---', B: '0-..2-3-4--.3-2-|0-..0-k-0--.....', Bb: '0-..2-3-4--.3-2-|0-..2-3-2--.^---' },
      { ch: [0, 5, 0, 5], a: '8-----..7-----..|7---..7---......', B: '0---...00-..3-..|0---...0..2-3-..', Bb: '0---...00-..3-..|0-..3-..2-..0-^-' },
      { ch: [0, 0, 8, 7], a: '8--7------..7---|7--7------......', B: '0-.0....4-3-..0-|0-.0....2-..3-..', Bb: '0-.0....4-3-..0-|0-..0-3---2-0-..' },
      { ch: [8, 7, 5, 0], a: '7-------7---..6-|7-------7---....', B: '0------00-..2-..|0------0..3-2-..', Bb: '0------00-..2-..|0-..4---3-..2-^-' },
      { ch: [0, 10, 8, 10], a: '..8---7-..7-----|..8---7-........', B: '0-....0-..0-..2-|0-....0-3-..4-..', Bb: '0-....0-..0-..2-|0-..0-..3-2-0-..' },
      { ch: [5, 0, 5, 0], a: '7---7--7---..7--|7---7--7--......', B: '0-..0-....3-4-..|0-..0-....2-3-..', Bb: '0-..0-....3-4-..|0-2-3-..4-..^---' },
    ],
    drill: [
      { ch: [0, 0, 8, 7], a: '8-----------....|7-----------....', B: '0-----0---....3-|0--0------..4---', Bb: '0-----0---....3-|0--0----2---^---', plain: 1 },
      { ch: [0, 8, 5, 7], a: '7-----7-----7---|7-----7-----7---', B: '0------0--0-----|0--4------3-----', Bb: '0------0--0-----|0-----2-----^---', plain: 1 },
      { ch: [0, 1, 0, 8], a: '8-------8-------|8-------8---7---', B: '0--0------0-----|0-----4---0-----', Bb: '0--0------0-----|0-----3-2-0-----', plain: 1 },
      { ch: [0, 0, 5, 8], a: '7---------------|7---------6-----', B: '0-----0-0-------|0-----4---3-----', Bb: '0-----0-0-------|0--2--3-----^---', plain: 1 },
      { ch: [8, 7, 0, 0], a: '7-------7-------|7-------6---5---', B: '0-------0--0----|0--0----4-------', Bb: '0-------0--0----|0-----3---2-^---', plain: 1 },
      { ch: [0, 7, 8, 5], a: '8-----6-----6---|8-----6---------', B: '0--4------0-----|0--0------2-----', Bb: '0--4------0-----|0-----2---3-^---' },
      { ch: [0, 10, 8, 7], a: '6-----------6---|6-----------....', B: '0-----0------0--|0-----0---4-----', Bb: '0-----0------0--|0--3--2-----^---', plain: 1 },
    ],
    carta: [
      { ch: [8, 10, 0, 0], a: '7---5---6---5---|7---5---6---5---', B: '0---------------|0-----------4---', plain: 1 },
      { ch: [0, 8, 3, 10], a: '7--5--6---5---5-|7--5--6---5---5-', B: '0---------0-----|0-------0---2---', plain: 1 },
      { ch: [5, 8, 0, 10], a: '7-----5---6-----|7-----5---6-5---', B: '0-------0-------|0-------0---4---', plain: 1 },
      { ch: [8, 3, 10, 0], a: '6---6---6---6---|6---6---6---6---', B: '0---------------|0---------2-----', plain: 1 },
      { ch: [8, 7, 0, 10], a: '7---6---5---6---|7---6---5-------', B: '0-------0---2---|0-----------3---' },
      { ch: [0, 10, 8, 8], a: '7-6---5-7-6---5-|7-6---5-7-------', B: '0---------0-----|0---------3-2---', plain: 1 },
      { ch: [0, 5, 8, 10], a: '7-----6-----5---|7-----6-----....', B: '0-----0---------|0-----0---2-4---' },
      { ch: [3, 10, 0, 8], a: '6-5-6---5-6---5-|6-5-6---5-------', B: '0-------0-------|0-------2-------', plain: 1 },
    ],
    duro: [
      { ch: [0, 0, 0, 0], a: '.7.6..8..7.8..6.|.7.6..8..7.8....', b: '.7.6..8..7.8..6.|.7.6..8..7.8.88.', B: '..0...0...0...0.|..0...0...0..00.', plain: 1 }, // el riff cruza el cuatro por cuatro y el grave lo pone el bombo
      { ch: [0, 0, 0, 0], a: '...8..8...8..8..|...8..8...8.8...', B: '..0...0...0...0.|..0...0...0..00.', plain: 1 }, { ch: [0, 0, 1, 1], a: '8..8..8..8..8.8.', B: '.000.000.000.000', plain: 1 }, { ch: [0, 0, 8, 10], a: '..8..8..8..8..8.', B: '..0...0...0...0.|..0...0...4...3.', plain: 1 },
      { ch: [0, 0, 0, 10], a: '...8...8...8....|...8...8.....8..', B: '..00..00..00..00|..00..00..00..3.', plain: 1 }, { ch: [0, 8, 5, 7], a: '..8...8...8...8.|..8...8...8..88.', B: '.00..00..00..00.|.00..00..00.4.3.', plain: 1 }, { ch: [0, 1, 0, 10], a: '......8.........|......8...8.....', B: '..0..0..0..0..0.|..0..0..0..0..s.', plain: 1 },
      { ch: [0, 0, 5, 5], a: '8.....8.....8...|8.....8.........', B: '.0.0.0.0.0.0.0.0|.0.0.0.0.0.0.4.3', plain: 1 },
    ],
    baile: [{ ch: [0, 0, 0, 7], a: '8..8..8.........|................', B: '0..0..0...0.0...|0..0..0...4.3...', plain: 1 }, { ch: [0, 8, 0, 7], a: '...8..8....8....|...8..8.........', B: '0.....0...0.....|0..0......0.3...', plain: 1 },
      { ch: [0, 0, 8, 10], a: '8...8..8........|8...8..8..8.....', B: '0...0..0....0...|0...0..0....2...', plain: 1 }, { ch: [0, 5, 0, 7], a: '..8..8....8..8..|..8..8..........', B: '0..0....0..0....|0..0....0.3.4...', plain: 1 }, { ch: [0, 1, 0, 1], a: '........8..8....|........8..8..8.', B: '0..0..0.........|0..0..0...0.s...', plain: 1 }, { ch: [0, 0, 0, 0], a: '....8.....8.....|....8.....8..8..', B: '0.....0.s.0.....|0.....0.s.0..2..', plain: 1 }],
  };
  const RIFF = {
    casa: ['e-d-c---....c-d-|e---....d-c-....', '..c-..d-..e---..|..d-..c-..b---..', 'c--c--d-..c-b---|................', '....e.d.c.d.....|....e.d.c.b.....', 'c.c...d.c...b...|c.c...d.e---....', 'e---------d---c-|d---------......'],
    grave: ['c-----------d---|e---------------', '..c...d.........|..c...e...d.....', 'e-..c-..........|e-..c-..d-......', 'a..c..e..c..a...|a..c..d..c..a...', 'a.aa..a.aa..a...|a.aa..a.aa..b...'],
    garaje: ['c.c..d..c...b.a.|c.c..d..e.......', '..e..d.c....c..d|..e..d.c........', 'e--d--c-....c---|d--c--b-........', '....c.c.d..c....|....c.c.b..a....'],
    boom: ['c---d-e-....d-c-|b-----..........', '....e-d-c--b----|....c-b-a-------', 'e-------d---c---|........b-c-....', '..c-b-c---......|..c-b-a---......', 'c--d--e---......|e--d--c---......'],
    drill: ['a---c---b---....|a---d---c-------', 'c-----b-----a---|c-----d-----c---', 'e---d---c-------|d---c---a-------'],
    carta: ['c---d---e-------|d---c---b-------', 'e-------d-c-----|c-------b-------', '....c---d-e-----|....d---c-b-----', 'c-----b-c-------|e-----d-c-------'],
    duro: ['a.aa.a.aa.a.aa.b|a.aa.a.aa.a.ab.a', 'aa.a.aa.a.aa.a..|aa.a.aa.a.ac.a..', 'a.a.a.b.a.a.c.b.|a.a.a.b.a.a.d.c.', '..a...a...a..a..|..a...a...c..b..', 'a..a..c..a..b.a.'], baile: ['a..c..a...d.c...|a..c..a.........', 'c.c.a...c.c.b...|c.c.a...a.......'],
  };
  const CONTESTA = ['............e-d-|................', '................|........c-d-e---', '..........c.d...|................', '................|....e---d---....', '......c.....b...|................'];
  const PUNTEO = ['..5..4..5..4..5.', '.5..4..5..4..5..|.5..4..5..4..545', '5..4..5..4..5.4.', '..5.4.5...5.4.5.', '...5..5....5..5.'], GOLPE = ['..............8.|................', '......8.........|................', '................|..........8.....', '...8............|................'];

  const ESCONDIDA = ['..c-----....e---|b-------....a---', 'c-------..d---..|..e-----c-------', '......e---c-----|......d---b-----', '..a---c-..e-----|......c-b-------', 'e-----------d---|c-----------b---'];

  // ---------- Las bandas: sonidos que se llevan bien. Nada de vientos solos ni silbidos: tocados por una máquina dan risa ----------
  // bajo · capa del bajo · teclas · capa · golpe · colchón · línea de cuerdas · punteo · riff · capa del riff · respuesta
  const BANDA = {
    jersey: 'B se07 subsuelo organo90 se10 ob24|B2 se10 oo03|A barras barrasluz pn60 pn27 pn30 el31 oo05 y:organogar|A2 os01 cu06 oo06|S fm-m9 niebla-m11 fm-m11|G ol15 os01 cu06 ol11|L cu01 cu05 os02|T oc05 gt08 cu07 w02|M barras el12 ol15 oc05 w02|M2 oc01 cu02|N el13 oc07 gt18',
    azotea: 'B se07 subsuelo se32 ob16 se04|B2 se10 ob16|A tecla90 el05 el12 el25 el02 pn32 gt08 y:epcalido|A2 ok14 cu06|S niebla-m11 fm-m9|G ol11 oo08 coro os01|L cu05 cu02 os02|T gt08 marimba gt18 w13|M rhodes el10 el25 flauta|M2 ok04 cu01|N el13 marimba gt17 w06',
    chicago: 'B se32 subsuelo se04 ob07 acido y:chicagojack|B2 se10 ob16|A pn60 pn27 om03 om02 ok05|A2 oo07 ol07|S fm-m9 niebla-m11|G ol15 ol03 oc07|L ol11 os01|T oc05 oc07 y:secuencia|M ol11 ok05 oc05 pn32 y:organogar|M2 oc05 ok17|N ok04 el08',
    detroit: 'B se36 ob03 ob25 se10 y:techgroove|B2 se10 ob16|A tecla90 motor-m11 op15 el22 el07 oc05 pn37 y:stabdetroit|A2 os02 cu06 an-jxstr|S motor-m9 fm-m9 metal-m9|G ol11 ol03 ol15 os02|L cu06 cu02 ol17|T zumbido oc05 oc01 y:secuencia|M ok04 ol15 oc01 ol11 el11|M2 oc05 cu06|N oc07 oc01',
    rimini: 'B se13 subsuelo organo90 zapatilla se10|B2 se10 ob16|A pn30 pn39 pn18 pn31 pn05 pn04 pianet|A2 os01 cu06 coro|S fm-m9 larry-maj7|G cu06 coro ol15 os01|L cu05 cu02 cu01|T gt08 cu07 pizzicato w16|M pn39 pn31 pn02 clarinete w25|M2 oc01 cu02|N el05 pianet',
    pirata: 'B ob05 se04 warp organo90 y:warpgordo y:reese|B2 se10 oo03|A tecla90 el05 rhodes el22 el16 cp80 pn42 pn40 clavi|A2 gt18 oc07 cu06|S motor-m9 niebla-m11|G op19 coro ol03 op10|L cu05 cu02 os02|T marimba ok14 gt18 w05|M el08 el11 ol15 pn38 w07|M2 oc05 vibra|N el13 marimba oc07',
    sheffield: 'B subsuelo ob03 se13 pitido y:techgroove|B2 se10 pitido|A ok12 oc05 ol15 op15 el13|A2 oc01 ol07|S fm-m9 motor-m11|G ol11 ol15 ol03 ol17|L cu06 os01|T oc05 pitido8 y:bleep|M zumbido ol15 ok04 pitido8 ol11 y:bleep|M2 oc05 oc01|N oc07 oc01',
    niebla: 'B subsuelo ob24 se04 ob05|B2 se10 ob10|A tecla12 el16 el22 cp80 oo08 rhodes|A2 op17 an-jxstr coro|S niebla-m11 motor-m11|G op10 op19 orquesta ol15 y:submarino|L cu06 cu02|T gt08 marimba w15|M el06 trompa ol15 w11|M2 op10 vibra|N el13 gt17',
    domingo: 'B warp subsuelo ob25 ob05 se10 y:warpgordo y:organoclub|B2 se10 ob16|A tecla90 oo05 barras oo07 pn60 pn27 pn32|A2 os01 oo06|S fm-m9 niebla-m7|G ol15 coro os01 ol03|L cu06 cu05|T oc05 marimba w05|M barras ol15 el05 w03|M2 oc01 cu06|N el13 oc07',
    filtro: 'B resbala se07 subsuelo se36 ba03 ob11|B2 se02 se10|A gt08 gt16 gt17 gt07 pn35 pianet el12 y:filtrofrances|A2 cu05 cu06|S fm-m9 fm-m11|G cu05 os01 ol11|L cu06 cu02 cu01|T gt18 oc07 w03|M gt17 pn35 ol03 cu02|M2 cu06 oc01|N el10 gt08',
    escalera: 'B resbala ba03 subsuelo filtrado se04|B2 se02|A tecla12 pn38 pn19 pn42 pn39 el13 el25|A2 op09 coro|S jack-m9 niebla-m11|G op09 op10 op05|L lejos cu02 cu06 os02|T gt20 marimba w10|M pn60 pn33 flauta el02 trompa w08 w22|M2 op09 os02|N el16 gt17',
    tienda: 'B resbala filtrado subsuelo ba03 ob16 se04|B2 se02|A tecla90 tecla12 el05 el08 rhodesfase el01 el04 oo05|A2 gt18 gt09 pn38|S niebla-m7 niebla-m11|G op09 ol15 op20|L lejos cu06 os02|T gt20 el13 w14|M el03 flauta el16 pn18 vibra w08 w20|M2 op10 el25|N el11 gt21',
    mascara: 'B resbala ba03 subsuelo filtrado ob24 se04|B2 se02|A tecla12 el25 el13 pn37 pn42 gt17 gt09|A2 ok02 op10|S jack-m7 niebla-m11|G op05 op22 op09|L cu02 os08|T gt17 el13 w12|M clarinete el06 pn34 flauta w10 w19|M2 el25 os08|N marimba gt21',
    parque: 'B se04 ob24 se35 ob05 y:electro|B2 se10 ob16|A ol15 ok02 ol10 oc05 el13|A2 ol06 ok18|S jack-sus motor-sus|G ol15 ol10 ok18|L ol02 os02|T oc05 oc01 y:puacristal|M ol10 ol15 ok05 ok02 y:gfunk|M2 oc05 ol02|N oc01 tubos',
    bloque: 'B ochogordo ocho|B2 ochosucio|A pn42 pn34 pn59 pn33 pn12 el13|A2 coro os07 op23 chelos|S motor-m9 niebla-m7 jack-m7|G op23 coro os07 op14|L os04 os02 cu02|T pizzicato oc05 w07|M flauta gt20 pn33 w07 w21 w19|M2 os08 op14|N fliscorno pn45 w23',
    buhardilla: 'B resbala ba03 filtrado subsuelo|B2 se02|A tecla90 tecla12 el13 el01 el05 el07 pn38 pn37 oo07|A2 op18 pn39 gt18|S niebla-m7 niebla-m11|G op10 op09 op20|L lejos cu06 os02|T gt20 el13 w13|M flauta saxo trompa el07 vibra w22 w08|M2 el02 os02|N el11 gt21',
    carta: 'B se04 subsuelo ob07 ob08 ob05|B2 se02|A pn59 pn42 pn57 pn23 pn40 gt09 gt18|A2 coro os02 alba op14|S pn12 el22|G os02 op10 op20 os08 y:esperanza|L cu01 cu06 chelos|T gt20 gt21 marimba w16|M pn60 gt20 pn33 w01 w06|M2 os08 op10|N pn18 el06 w17',
    fundicion: 'B retumbo ob08 ob21 y:hardbajo|B2 zumbidob ob09|A om02 ol07 ok05 ok18 fm-m9 y:hardgolpe|A2 ol11 rave-sus|S fm-m11 niebla-m11|G ol11 ol15 ol03|L cu06 ol17|T oc05 oc07 y:secuencia|M zumbido ol11 hoover ol03 ol15 y:hooversolo|M2 oc05 ok17|N ok04 oc01',
    baile: 'B roto ob21 ochosucio|B2 se10 ob16|A gt09 clavi gt10 oo08|A2 muteada gt15|S jack-m7 motor-m9|G ol15 ol06|L cu02 cu05|T muteada pizzicato|M hoover ol11 gt09 flauta y:funkbr w19|M2 oc01 ol03|N gt09 oc01',
  };
  const FAM = { jersey: ['casa', 'casa', 'casa'], azotea: ['casa', 'casa', 'casa'], chicago: ['jack', 'casa', 'casa'], detroit: ['grave', 'grave', 'grave'], rimini: ['casa', 'casa', 'casa'], pirata: ['pasos', 'garaje', 'garaje'], sheffield: ['grave', 'grave', 'grave'], niebla: ['pasos', 'garaje', 'grave'], domingo: ['casa', 'speed', 'garaje'], filtro: ['disco', 'casa', 'casa'],
    escalera: ['boom', 'boom', 'boom'], tienda: ['boom', 'boom', 'boom'], mascara: ['boom', 'boom', 'boom'], parque: ['electro', 'boom', 'boom'], bloque: ['drill', 'drill', 'drill'], buhardilla: ['boom', 'boom', 'boom'], carta: ['intimo', 'carta', 'carta'], fundicion: ['duro', 'duro', 'duro'], baile: ['baile', 'baile', 'baile'] };
  // Cajas de cada sitio: la principal, y de dónde sale la percusión de mano
  const CAJAS = { jersey: ['titanio z22 z04 z02 jersey', 'z04 azotea z78'], azotea: ['titanio z04 azotea z23 z50', 'azotea z50 z49 selva'], chicago: ['titanio cine z06 z05 z26 z03', 'z06 z20 z24'], detroit: ['titanio cine z24 lluvia z01 z26', 'z24 z25 z20'], rimini: ['titanio z27 z04 z01 z23', 'z78 z04 azotea'], pirata: ['pasos2000 z30 z32 pirata z31', 'z32 z47 z50'], sheffield: ['titanio cine z28 z25 z24', 'z20 z28 z77'], niebla: ['pasos2000 z31 z29 z77', 'z77 z47 selva'], domingo: ['pasos2000 z33 almacen z02', 'z04 z33 z50'], filtro: ['z27 z80 z79 cinta', 'z78 z04 z79'],
    escalera: ['carton z65 callejon z58 z60', 'z57 z41 azotea'], tienda: ['carton z66 z57 mpc z69', 'z41 azotea z57'], mascara: ['carton z67 z68 z69 mpc', 'z57 z41'], parque: ['ochentera z10 z07 z21 ochenta', 'z10 z07 z20'], bloque: ['z73 bloque z72 z71', 'z49 z73 z52'], buhardilla: ['carton z45 z44 jazzclub z57', 'z41 azotea z45'], carta: ['carta z46 z69', 'z64 selva carta'], fundicion: ['trueno cine z26 z34 z05 fundicion', 'z26 z35 z05'], baile: ['morro z74 z51', 'morro z52 z49'] };
  // Bucles tocados por alguien de verdad, muy por detrás: es lo que quita la sensación de máquina
  const BUCLE = { casa: 'pm-1 pm-3 bongos shaker pandereta', grave: 'pm-4 madera shaker', pasos: 'pm-13 bongos madera shaker', boom: 'lofi-7 lofi-4 rtro-4 lofi-3 pandereta', drill: 'madera tr8-5', intimo: 'shaker lofi-9', duro: 'latas te-4', baile: 'smb-2 tumbao' };
  const BREAK = { casa: 'hq-1 hq-3 hs-3 hq-5 br-patio', grave: 'te-1 te-3 t9-5', pasos: 'br-azulejo br-escalera br-trapecio', boom: 'rtro-1 rtro-2 bbap-3 lofi-5 lofi-2', drill: 'tr8-6 tr8-4', intimo: 'lofi-9', duro: 'te-5 te-7', baile: 'smb-1 smb-4' };

  // ---------- De la letra a las notas ----------
  const chordsOf = s => { s = clean(s); const out = []; let cur = null; [...s].forEach((c, i) => { if (c === '-') { if (cur) cur.l++; } else if (c === '.') cur = null; else out.push(cur = { s: i, l: 1, r: 0, v: +(0.42 + 0.06 * +c).toFixed(2) }); }); return out; };
  function bassOf(P, s, bars) { // bars: los grados de los dos compases que siguen a cada nota, para saber hacia dónde va
    s = clean(s); const out = []; let cur = null; [...s].forEach((c, i) => { if (c === '-') { if (cur) cur.l++; } else if (c === '.') cur = null; else out.push(cur = { s: i, l: 1, r: '^sk'.includes(c) ? 0 : +c, ...(c === 's' ? { x: -2 } : c === 'k' ? { x: -5 } : {}), v: i % 16 === 0 ? 0.95 : i % 4 === 0 ? 0.9 : c === '4' || c === 's' ? 0.78 : 0.84, ...(c === '^' ? { ap: 1 } : {}) }); });
    for (const n of out) if (n.ap) { delete n.ap; const a = bars[n.s >> 4], b = bars[(n.s >> 4) + 1]; let d = ((b - a) % 12 + 12) % 12 - 1; if (d > 7) d -= 12; n.x = d; } return out;
  }
  const midiRow = (P, m) => { const b = 57 + (P.key + 3) % 12; let best = null; for (let r = 0; r < 10; r++) { const x = m - (b + D.PENTA[r % 5] + 12 * Math.floor(r / 5)); if (!best || Math.abs(x) < Math.abs(best[1])) best = [r, x]; } return best; };
  function riffOf(P, s, degs, from = null, mid = 69) { // cada letra es una nota del acorde que suena; se elige la octava más cercana a la anterior
    s = clean(s); const out = []; let cur = null, prev = from; [...s].forEach((c, i) => {
      if (c === '-') { if (cur) cur.l++; return; } if (c === '.') { cur = null; return; }
      const d = degs[i >> 4], T = D.tones(P, d), k = 'abcde'.indexOf(c), pc = (P.key + T[Math.min(k, T.length - 1)]) % 12; let m = null; for (let x = 58; x <= 80; x++) if (x % 12 === pc && (m == null || Math.abs(x - (prev ?? mid)) + Math.abs(x - mid) * 0.35 < Math.abs(m - (prev ?? mid)) + Math.abs(m - mid) * 0.35)) m = x;
      const [r, x] = midiRow(P, m); out.push(cur = { s: i, l: 1, r, ...(x ? { x } : {}), v: i % 4 === 0 ? 0.9 : 0.78 }); prev = m;
    }); return out;
  }
  // Una línea quieta por encima: la nota que comparten los acordes, y solo se mueve si no hay más remedio
  function lineaOf(P, degs, from = 74) { let m = from; return degs.map((d, i) => { const pcs = D.tones(P, d).map(t => (P.key + t) % 12), L = []; for (let x = 67; x <= 81; x++) if (pcs.includes(x % 12)) L.push(x); m = L.sort((a, b) => Math.abs(a - m) - Math.abs(b - m) || b - a)[0]; const [r, x] = midiRow(P, m); return { s: i * 16, l: 16, r, ...(x ? { x } : {}), v: 0.8, m }; }); }
  const PAL = {}; for (const k in BANDA) PAL[k] = Object.fromEntries(BANDA[k].split('|').map(x => { const [r, ...L] = x.split(' '); return [r, L]; }));

  // Dónde vive cada pista en la mezcla. nivel: lo que debería pesar frente al bombo, en dB (medido en discos de verdad)
  const SITIO = {
    K: { role: 'bombo', vol: 0.82, pan: 0 }, c: { role: 'bateria', vol: 0.7, pan: 0, space: 0.1, lag: 0.03 }, s: { role: 'bateria', vol: 0.62, pan: 0, space: 0.12 }, c2: { role: 'bateria', vol: 0.5, pan: 0.18, hp: 500, space: 0.2, lag: 0.09 },
    h: { role: 'bateria', vol: 0.58, pan: 0.12, hp: 420 }, h2: { role: 'bateria', vol: 0.42, pan: -0.42, hp: 2500 }, o: { role: 'bateria', vol: 0.56, pan: -0.08, hp: 420 }, k: { role: 'percu', vol: 0.44, pan: -0.32, hp: 900, lag: 0.04 }, R: { role: 'bateria', vol: 0.4, pan: 0.26, hp: 700 },
    r: { role: 'percu', vol: 0.46, pan: 0.34, space: 0.16, hp: 200 }, p: { role: 'percu', vol: 0.5, pan: -0.3, space: 0.12, hp: 130 }, q: { role: 'percu', vol: 0.46, pan: 0.4, space: 0.14, hp: 200 }, p2: { role: 'percu', vol: 0.4, pan: 0.5, space: 0.2, hp: 250 }, F: { role: 'bateria', vol: 0.52, pan: 0.05, space: 0.2, hp: 130 }, X: { role: 'bateria', vol: 0.5, pan: 0, space: 0.25, hp: 500 },
    Z: { role: 'percu', vol: 0.36, pan: -0.15, hp: 380, tone: 0.8 }, Y: { role: 'break', vol: 0.36, pan: 0.1, hp: 320, tone: 0.75 },
    B: { role: 'bajo', vol: 0.95, pan: 0 }, B2: { role: 'sub', vol: 0.55, pan: 0, hp: 220, tone: 0.62, oct: 1 }, A: { role: 'acordes', vol: 0.68, pan: -0.08, hp: 170, space: 0.22 }, A2: { role: 'acordes', vol: 0.42, pan: 0.3, hp: 320, space: 0.3, oct: 1, lag: 0.02 }, S: { role: 'acordes', vol: 0.44, pan: -0.36, hp: 260, space: 0.7 },
    G: { role: 'colchon', vol: 0.42, pan: 0, hp: 260, space: 0.42, tone: 0.66, ancho: 0.7 }, L: { role: 'colchon', vol: 0.36, pan: 0.16, hp: 420, space: 0.45, tone: 0.72 }, T: { role: 'arpegio', vol: 0.42, pan: 0.44, hp: 420, space: 0.4, tone: 0.72 },
    M: { role: 'melodia', vol: 0.6, pan: 0.05, hp: 240, space: 0.32 }, M2: { role: 'contra', vol: 0.38, pan: -0.3, hp: 500, space: 0.45, oct: 1 }, N: { role: 'contra', vol: 0.42, pan: -0.45, hp: 320, space: 0.5 },
    E: { role: 'contra', vol: 0.34, pan: 0.22, hp: 600, space: 0.55, oct: 1, tone: 0.85 }, // la escondida: no se oye, se echa de menos
  };
  const NOMBRE = { c2: 'Palmas anchas', h2: 'Charles fino', p2: 'Percusión suelta', Z: 'Percusión tocada', Y: 'Break por debajo', B: 'Bajo', B2: 'Bajo, los medios', A: 'Acordes', A2: 'Acordes arriba', S: 'Golpe con eco', G: 'Colchón', L: 'Línea de cuerdas', T: 'Punteo', M: 'Riff', M2: 'Riff doblado', N: 'Respuesta', E: 'Melodía escondida' };
  const EN = { c2: 0.8, h2: 0.65, p2: 0.7, Z: 0.6, Y: 0.7, B: 0.25, B2: 0.75, A: 0.3, A2: 0.72, S: 0.5, G: 0.45, L: 0.7, T: 0.62, M: 0.55, M2: 0.9, N: 0.78, E: 0.84 };
  const ORDEN = ['K', 'c', 'c2', 's', 'h', 'h2', 'o', 'R', 'k', 'r', 'p', 'q', 'p2', 'Z', 'Y', 'F', 'X', 'B', 'B2', 'A', 'A2', 'S', 'G', 'L', 'T', 'M', 'M2', 'N', 'E'];

  // Los retrasos: nadie toca clavado, y siempre se retrasa igual. Medido golpe a golpe en discos (milésimas de semicorchea)
  const MANO = { casa: { s: 0.02, h: [0, 6, 1, 8], k: [2, 9, -3, 11], p: [4, 8, 2, 10], q: [3, 9, 5, 7], r: 0.03 }, pasos: { s: 0.02, h: [0, 5, 2, 9], k: [3, 8, 0, 10], r: 0.05, p: 0.05, q: 0.04 }, boom: { K: [0, 7, 3, 9], s: 0.11, h: [2, 8, 4, 10], o: 0.06, r: 0.08, p: 0.09, q: 0.07, k: [4, 10, 5, 12] }, drill: { h: [0, 3, 0, 4] }, intimo: { s: 0.14, r: 0.1, h: [3, 9, 5, 11], k: [4, 10, 6, 12] } };
  const mtOf = (f, d) => { const m = (MANO[f] || (f === 'electro' ? {} : MANO.casa))[d]; if (m == null) return null; return Array.from({ length: 32 }, (_, i) => +((Array.isArray(m) ? m[i % 4] / 100 : m) + (((i * 7919 + d.charCodeAt(0) * 31) % 11) - 5) * 0.004).toFixed(3)); };

  // ---------- Montar las pistas ----------
  function fila(P, key, k, snd, o = {}) { const S = SITIO[key], id = D.add(P, k, snd), T = P.tr[id]; Object.assign(T, { on: true, vol: S.vol, pan: S.pan, space: S.space || 0, tone: S.tone ?? 1, role: S.role, of: key, n: o.n || NOMBRE[key], y: 1 }); for (const x of ['hp', 'lag', 'oct', 'ancho']) if (S[x] != null) T[x] = S[x]; else delete T[x]; delete T.notes; delete T.pat; Object.assign(T, o); return T; }
  function make(P, style, o = {}) {
    const S = D.SCENES[style], to = PAL[o.b] ? o.b : style, fr = FAM[style][0], [, fv, fm] = FAM[to], R = RITMO[fr], pal = { ...PAL[to], ...(to !== style ? { B: PAL[style].B, B2: PAL[style].B2 } : {}) }, X = o.oido, elige = (L, d) => (!X ? pick(L) : L.map(s => [igual(hits(s.split('/')[0]), X[d]) + rnd() * 0.12, s]).sort((a, b) => b[0] - a[0])[0][1]), zero = !P.order.length, casa = !S.hop && fr !== 'intimo', fino = k => { const L = pal[k] || [], ya = new Set(P.order.map(t => P.tr[t].snd)), con = x => (x[1] === ':' ? x : 'b:' + x), F = L.filter(x => !ya.has(con(x))); return o.usa?.[k] || con(pick(F.length ? F : L)); };
    P.style = style; P.hop = S.hop; P.of = 1; P.auto = true; P.nivel = true; P.bpm = o.bpm || Math.round(S.bpm + (rnd() * 4 - 2)); P.swing = S.sw; P.mac = { filter: 0, ...S.mac }; if (o.key != null) P.key = o.key; else if (zero) P.key = Math.floor(rnd() * 12);
    const VL = VUELTA[fv].filter(v => v !== last[fv] && !(o.chords && v.solo)), V = o.vuelta || (X ? VL.map(v => [igual(clean(v.B).split('').map(c => (/[-.]/.test(c) ? 0 : 1)), X.B) + rnd() * 0.12, v]).sort((a, b) => b[0] - a[0])[0][1] : pick(VL)); last[fv] = V; P.rich = !V.plain; P.chords = [...(o.chords || V.ch)]; P.order = []; P.tr = {}; delete P.eq; delete P.oido;
    const [kits, manos] = CAJAS[style].map(x => x.split(' ')), kit = 'k:' + pick(kits), kit2 = 'k:' + pick(kits.filter(x => 'k:' + x !== kit).concat(kits.length < 2 ? kits : [])), mano = 'k:' + pick(manos);
    // batería: un golpe por pista
    for (const key of ['K', 'c', 's', 'h', 'o', 'R', 'k', 'r', 'p', 'q', 'F', 'X']) {
      const r = R[key]; if (!r) continue; const [n, d, e, ...L] = r, [a, b] = elige(L, key === 'K' ? 'K' : 'cs'.includes(key) ? 'S' : 'hokR'.includes(key) ? 'H' : 'M').split('/'), f = fr, snd = 'pqr'.includes(d[0]) ? mano : key === 'k' ? kit2 : kit;
      const one = s => { const o = {}; if (d.length > 1) { const h = hits(s); for (const [j, x] of [...d].entries()) o[x] = h.map((v, i) => ((i >> 1) % 2 === j ? v : 0)); } else o[d] = key === 'X' ? [0.75, ...Array(31).fill(0)] : hits(s); return o; };
      const T = fila(P, key, key === 'K' ? 'kick' : 'rhythm', snd, { n, e, pat: one(a), ...(b ? { b: { pat: one(b) } } : {}) }), mt = {}; for (const x of d) { const m = mtOf(f, x); if (m) mt[x] = m; } if (Object.keys(mt).length) T.mt = mt;
      if (key === 'h' && fr === 'drill') { const L = T.pat.h.map((v, i) => (v && i > 5 ? i : -1)).filter(i => i > 0).sort(() => rnd() - 0.5).slice(0, 3); T.rl = { h: Object.fromEntries(L.map((i, j) => [i, [3, 2, 4][j]])) }; } // los redobles del drill, donde el charles ya pisa
      if (key === 'K' && casa && fr !== 'baile') T.alt = { q: { pat: { K: hits(F4) } } };
    }
    if (R.c && fr !== 'drill') fila(P, 'c2', 'rhythm', kit2, { e: EN.c2, pat: { c: hits(fr === 'boom' || fr === 'electro' ? '....6.......6...' : '....7.......7...') } });
    if (fr !== 'intimo') fila(P, 'h2', 'rhythm', kit2, { e: EN.h2, pat: { h: hits(some(fr === 'drill' ? ['..3...3...3...3.'] : ['.3.4.3.4.3.4.3.4', '3.3.3.3.3.3.3.33', '..4.3...4.3...4.'])) }, ...(mtOf(fr, 'h') ? { mt: { h: mtOf(fr, 'h') } } : {}) });
    if (fr !== 'intimo') fila(P, 'p2', 'rhythm', 'k:' + pick(manos), { e: EN.p2, pat: { [pick(['p', 'q', 'r'])]: hits(some(['................|......4.....4...', '.............4..|................', '....3..3........|................', '................|..4....4........'])) } });
    const bu = (BUCLE[fr] || BUCLE.casa).split(' '), br = (BREAK[fr] || BREAK.casa).split(' '); for (const [key, L] of [['Z', bu], ['Y', br]]) { if (o.sin?.includes(key)) continue; const id = Y.lib.real('l:' + pick(L)); fila(P, key, 'loop', id, { e: EN[key], notes: [{ s: 0, l: 32, r: 0 }] }); }
    // bajo y acordes: la misma idea
    let vB = V.B, vBb = V.Bb || V.B; { // cada canción le pone su firma al bajo: una nota de paso justo antes de otra, siempre en el mismo sitio
      const s = clean(V.B), at = [...s].map((c, i) => i).filter(i => i % 16 > 1 && i % 4 && s[i] === '.' && /\d/.test(s[i + 1] || '')); if (!X && fr !== 'intimo' && fr !== 'drill' && at.length && rnd() < 0.6) { const i = pick(at), pon = q => { const y = clean(q); return y[i] === '.' ? y.slice(0, i) + '0' + y.slice(i + 1) : q; }; vB = pon(vB); vBb = pon(vBb); }
    }
    const ch0 = P.chords, two = [[ch0[0], ch0[1], ch0[2]], [ch0[2], ch0[3], ch0[0]]], B = fila(P, 'B', 'bass', fino('B'), { e: EN.B, notes: bassOf(P, vB, two[0]) }); { const x = bassOf(P, vB, two[1]), y = bassOf(P, vBb, two[1]); B.b = { notes: x }; B.d = { notes: y }; B.alt = { v: { notes: B.notes.filter(n => n.s % 16 < 10), b: { notes: x.filter(n => n.s % 16 < 10) } } }; } // la vuelta larga: distinta solo al final de los ocho compases
    if (S.slide) for (const x of [B.notes, B.b.notes, B.d.notes]) D.slides(x);
    if (!/ocho/.test(B.snd)) fila(P, 'B2', 'bass', fino('B2'), { e: EN.B2, like: idOf(P, 'B'), notes: [] });
    const A = fila(P, 'A', 'chords', fino('A'), { e: EN.A, notes: chordsOf(V.a), d: { notes: chordsOf(V.b || V.a) } }); A.alt = { p: { notes: chordsOf('6---------------|6-----------5---') } };
    if (!o.usa?.A && !o.chords && (S.hop === 1 ? rnd() < 0.55 : /^(casa|disco|pasos)$/.test(fr) && !V.solo && rnd() < 0.35)) disco(P, A, !S.hop); const ch = P.chords, real = A.k === 'loop'; // en el hip hop, casi siempre, unos compases de un disco
    fila(P, 'A2', 'chords', fino('A2'), real ? { e: EN.A2, notes: chordsOf('......6-......5-|......6-........') } : { e: EN.A2, like: idOf(P, 'A'), notes: [] }); fila(P, 'S', 'chords', fino('S'), { e: EN.S, notes: chordsOf(pick(GOLPE)) });
    fila(P, 'G', 'chords', fino('G'), { e: EN.G, src: 'pad', notes: chordsOf('6---------------|6---------------') });
    { const L = lineaOf(P, ch), T = fila(P, 'L', 'lead', fino('L'), { e: EN.L, notes: L.slice(0, 2), b: { notes: L.slice(2).map(n => ({ ...n, s: n.s - 32 })) } }); for (const x of [T.notes, T.b.notes]) for (const n of x) delete n.m; }
    fila(P, 'T', 'chords', fino('T'), { e: EN.T, arp: pick(['sube', 'salta', 'baja']), notes: chordsOf(pick(PUNTEO)) });
    const rf = pick(RIFF[fm]), M = fila(P, 'M', 'lead', fino('M'), { e: EN.M, notes: riffOf(P, rf, ch.slice(0, 2)), b: { notes: riffOf(P, rf, ch.slice(2)) } }); { const [a, b] = clean(rf).match(/.{16}/g), end = a + (b === '................' ? '....c-b-a-------' : b.slice(0, 8) + 'a-------'); M.d = { notes: riffOf(P, end, ch.slice(2)) }; } M.alt = { p: { notes: M.notes.filter((n, i) => i % 2 === 0).map(n => ({ ...n, l: Math.min(8, n.l + 2) })), b: { notes: M.b.notes.filter((n, i) => i % 2 === 0).map(n => ({ ...n, l: Math.min(8, n.l + 2) })) } } };
    fila(P, 'M2', 'lead', fino('M2'), { e: EN.M2, like: idOf(P, 'M'), notes: [] });
    { const busy = new Set(M.notes.flatMap(n => Array.from({ length: n.l }, (_, i) => n.s + i))), L = CONTESTA.map(s => [s, riffOf(P, s, ch.slice(0, 2)).filter(n => busy.has(n.s)).length]).sort((a, b) => a[1] - b[1] || rnd() - 0.5), s = L[0][0]; fila(P, 'N', 'lead', fino('N'), { e: EN.N, notes: riffOf(P, s, ch.slice(0, 2)), b: { notes: riffOf(P, s, ch.slice(2)) } }); } // contesta donde el riff calla
    // Detrás de los acordes de los discos que gustan suele haber una melodía que casi nadie ve: larga, aguda, once decibelios por debajo
    if (!/^(drill|duro|baile)$/.test(fr)) { const s = pick(ESCONDIDA); fila(P, 'E', 'lead', 'b:' + pick(['silbo', 'silbo', 'lejos']), { e: EN.E, notes: riffOf(P, s, ch.slice(0, 2), 72, 72), b: { notes: riffOf(P, s, ch.slice(2), 72, 72) } }); }
    P.order.sort((a, b) => ORDEN.indexOf(P.tr[a].of) - ORDEN.indexOf(P.tr[b].of)); if (o.sin) for (const t of [...P.order]) if (o.sin.includes(P.tr[t].of) || o.sin.includes(P.tr[t].role)) { P.order.splice(P.order.indexOf(t), 1); delete P.tr[t]; }
    P.forma = o.forma || D.forma(P); arregla(P, o.form); return P;
  }
  const igual = (a, b) => { let c = 0, e = 1e-9, f = 1e-9; for (let i = 0; i < 32; i++) { c += a[i] * b[i]; e += a[i] ** 2; f += b[i] ** 2; } return c / Math.sqrt(e * f); };
  const last = {}, idOf = (P, key) => P.order.find(t => P.tr[t].of === key), at = (P, key) => P.tr[idOf(P, key)];
  // Unos compases de un disco como base: sus acordes mandan y el bajo los sigue
  function disco(P, A, mano) { // mano: en el house solo valen los tocados por una persona
    const L = Y.BANK.loop.filter(x => x[6] && /^(Piano|Rhodes|Guitarra|Discos)/.test(x[4]) && /^(acordes|disco)$/.test(x[6].r) && Math.abs(Math.log2(x[3] / P.bpm)) < 0.16 && new Set(x[6].ch).size > 1 && (!mano || /^(gt|so|sh)-/.test(x[0]))); if (!L.length) return; const x = pick(L), id = 'l:' + x[0]; P.chords = [...x[6].ch]; Object.assign(A, { k: 'loop', snd: id, notes: [{ s: 0, l: 32, r: 0 }] }); delete A.d; delete A.alt; A.n = mano ? NOMBRE.A : 'El disco'; const B = at(P, 'B'), c = P.chords; if (B) for (const n of [...B.notes, ...B.b.notes, ...B.d.notes]) if (n.x) delete n.x, n.r = 2; return c;
  }

  // ---------- El arreglo ----------
  /* Cada pista sabe con cuánta energía entra; cada sección, cuánta tiene. Lo nuevo no entra de golpe: de una en una o de dos en dos, cada cuatro compases */
  const NIVEL = { intro: 0.42, groove: 0.62, break: 0.72, subida: 0.6, drop: 0.86, outro: 0.45 }, SIN = { break: /^(K|c|c2|s|h|h2|o|R|F|r|B2|Y)$/, subida: /^(K|B|B2|R|c2|Y)$/ };
  function arregla(P, form) {
    let song = D.song(P, form && form !== 'corta' ? form : 'corta'); const drops = song.filter(s => s.t === 'drop').length, seen = {}; let prev = new Set(), bars = 0, abierto = false; const out = [], key = t => P.tr[t].of;
    song = song.flatMap(s => (s.bars > 8 && s.bars % 8 === 0 ? Array.from({ length: s.bars / 8 }, (_, i) => ({ ...cp(s), bars: 8, ...(i ? { seg: i } : {}), ...(i < s.bars / 8 - 1 ? { m: undefined } : {}) })) : [s])); // de ocho en ocho: algo cambia siempre
    song.forEach((s, i) => {
      const n = (seen[s.t] = (seen[s.t] || 0) + 1), nx = song[i + 1], total = song.filter(x => x.t === s.t).length, role = new Set(P.order.filter(t => s.on[t]).map(t => P.tr[t].role)); let E = NIVEL[s.t] + (s.t === 'drop' ? (n === total ? 0.14 : (n - 1) * 0.05) : s.t === 'groove' ? Math.min(0.2, (n - 1) * 0.06) : s.t === 'break' ? (n - 1) * 0.06 : 0);
      if (role.size < 5 && s.n && !/break|subida/.test(s.t)) E = Math.min(E, 0.66); const on = {}, rg = {}, au = {}, vo = {}, pt = {}, mine = new Set();
      for (const t of P.order) {
        const T = P.tr[t], k = key(t); if (!k) { on[t] = !!s.on[t]; continue; } let ok = T.e <= E && (role.has(T.role) || (T.role === 'percu' && role.has('bateria')) || (k === 'B2' && role.has('bajo')) || (k === 'L' && role.has('acordes')) || (k === 'G' && role.has('acordes') && s.t === 'break') || (/^[FX]$/.test(k) && role.has('bateria')));
        if (SIN[s.t]?.test(k)) ok = false; if (s.t === 'break') { if (/^[pq]$|^p2$/.test(k)) ok = ok && n % 2 === 0; else if (/^[kZ]$/.test(k)) ok = k === 'k' || !idOf(P, 'k') || n % 2 === 1; } /* en los discos el pulso no se va del todo ni en el parón */ if (k === 'X') ok = i > 0 && /drop|groove/.test(s.t) && !s.seg; if (k === 'F') ok = !!nx && !/break|intro|outro/.test(s.t) && s.bars >= 4;
        if (s.t === 'subida' && k === 'c') ok = true; if (/^(M|M2|N)$/.test(k) && s.t === 'intro') ok = false;
        on[t] = ok; if (ok) mine.add(k);
      }
      // que no hablen todos a la vez
      const quita = k => { const t = idOf(P, k); if (t && on[t]) { on[t] = false; mine.delete(k); } }; if (mine.has('M')) { if (n % 2 && s.t !== 'drop') quita('N'); if (n < 2) quita('M2'); if (mine.has('N') && mine.has('T')) quita(n % 2 ? 'T' : 'N'); } if (mine.has('E') && mine.has('N')) quita(n % 2 ? 'N' : 'E'); if (mine.has('Z') && mine.has('Y') && E < 0.95) quita(n % 2 ? 'Y' : 'Z'); if (mine.has('G') && mine.has('L') && mine.has('T') && E < 0.9) quita('T'); if (mine.has('S') && s.t === 'break') quita('S'); if (s.t === 'drop' && n % 2 === 0 && mine.has('G') && mine.has('A2')) quita('G');
      // en los discos de hip hop suenan cinco o seis cosas a la vez, no veinte: aquí las capas se turnan y cada vuelta trae otras
      if (/^(boom|electro|intimo)$/.test(FAM[P.style]?.[0])) { const turno = (L, max) => { const H = L.filter(k => mine.has(k)), keep = new Set(H.map((_, j) => H[(j + i * max) % H.length]).slice(0, max)); H.forEach(k => keep.has(k) || quita(k)); }, D2 = s.t === 'drop' ? 1 : 0; turno(['h2', 'k', 'r', 'p', 'q', 'p2', 'R', 'Z', 'Y'], 2 + D2); turno(['A2', 'S', 'L', 'T', 'M2', 'N', 'G'], 1 + D2); if (n !== total) quita('c2'); }
      // lo nuevo entra repartido
      const nuevo = ['h', 'o', 'k', 'r', 'p', 'q', 'h2', 'p2', 'Z', 'Y', 'B2', 'A2', 'S', 'L', 'T', 'M2', 'N', 'R', 'c2', 's'].filter(k => mine.has(k) && !prev.has(k)); if (s.bars >= 8 && s.t !== 'break' && nuevo.length > 2 && (i > 0 || nuevo.length > 1)) { const now = s.t === 'drop' ? 4 : 2; nuevo.slice(now).forEach((k, j) => { const from = Math.min(s.bars - 2, 4 + 2 * ((j >> 1) % 2)); rg[idOf(P, k)] = [[from, s.bars, '']]; }); }
      const F = idOf(P, 'F'), X = idOf(P, 'X'), K = idOf(P, 'K'); if (F && on[F]) rg[F] = [[s.bars - 2, s.bars, '']]; if (X && on[X]) rg[X] = [[0, 1, '']];
      if (K && on[K] && s.bars >= 8 && nx && (nx.t === 'drop' || n % 3 === 0) && !s.m) rg[K] = [[0, s.bars - 1, '']]; // el último compás respira sin bombo
      // filtros: los acordes se van abriendo; en el parón empiezan bajo tierra
      const A = idOf(P, 'A'), G = idOf(P, 'G'), M = idOf(P, 'M'), tono = t => P.tr[t].tone; if (A && on[A]) { if (s.t === 'break') { au[A] = [0.42, tono(A)]; if (P.tr[A].alt?.p && n % 2) pt[A] = 'p'; } else if (!abierto && s.t !== 'drop') { au[A] = [0.34, 0.7]; abierto = true; } else if (s.t === 'outro') au[A] = [tono(A), 0.4]; else if (s.t === 'subida') au[A] = [0.45, tono(A)]; } if (G && on[G] && s.t === 'break') { au[G] = [0.35, tono(G)]; vo[G] = [0.4, 1.15]; } if (M && on[M] && s.t === 'break') pt[M] = 'p';
      // en el techno el riff casi no cambia de nota: lo que cuenta la historia es el filtro, que tarda la canción entera en abrirse
      if (/^(duro|grave)$/.test(FAM[P.style]?.[0]) && M && on[M]) { const all = song.reduce((a, x) => a + x.bars, 0), ab = x => +(x < 0.72 ? 0.4 + 0.58 * (x / 0.72) ** 1.3 : 0.98 - 0.45 * (x - 0.72) / 0.28).toFixed(2); au[M] = [ab(bars / all), ab((bars + s.bars) / all)]; }
      const B = idOf(P, 'B'); if (B && on[B] && s.t === 'groove' && n === 1) pt[B] = 'v'; for (const k of ['k', 'Z', 'Y', 'L']) { const t = idOf(P, k); if (t && on[t] && !prev.has(k) && !rg[t] && s.bars >= 8) vo[t] = [0.3, 1]; }
      const O = { t: s.t, bars: s.bars, on, ...(s.n && !s.seg ? { n: s.n } : {}), ...(s.m ? { m: s.m } : {}), ...(s.half ? { half: 1 } : {}), ...(s.ch ? { ch: s.ch } : {}), ...(Object.keys(rg).length ? { rg } : {}), ...(Object.keys(pt).length ? { pt } : {}), ...(Object.keys(au).length ? { au } : {}), ...(Object.keys(vo).length ? { vo } : {}) };
      if (s.t === 'subida') O.dj = [30, 420]; if (!Object.values(on).some(Boolean)) for (const k of ['A', 'G', 'M']) if (idOf(P, k)) O.on[idOf(P, k)] = true; for (const t in rg) if (!on[t]) delete rg[t]; out.push(O); prev = mine; bars += s.bars;
    });
    const solo = ['M', 'N', 'T', 'E'].map(k => idOf(P, k)); for (const t of P.order) if (key(t) && !out.some(s => s.on[t])) { const line = solo.includes(t), L = out.filter(s => !line || solo.filter(x => s.on[x]).length < 2).sort((a, b) => (b.t === 'drop') - (a.t === 'drop') || b.bars - a.bars); let s = L[0]; if (!s) for (const x of out) { const v = solo.find(y => x.on[y] && out.filter(z => z.on[y]).length > 1); if (v) { x.on[v] = false; s = x; break; } } /* todas ocupadas: otra línea que ya suena más veces le deja el sitio */ if (s) { s.on[t] = true; if (s.bars >= 8) (s.rg ||= {})[t] = [[4, s.bars, '']]; } }
    // el riff se asoma antes de su momento: suelto, a media luz, para que al llegar ya lo conozcas
    const Mi = idOf(P, 'M'); if (Mi) { let at = 0; const sg = b => (b * 240) / P.bpm, st = out.map(s => { const a = at; at += s.bars; return a; }), i = out.findIndex(s => s.on[Mi]); if (i > 1 && sg(st[i]) > 45) { const N0 = idOf(P, 'N'), L = out.map((s, j) => j).filter(j => j > 0 && j < i && /groove|break/.test(out[j].t) && sg(st[j]) < 62 && out[j].bars >= 4 && !(N0 && out[j].on[N0] && out.filter(x => x.on[N0]).length < 2)), j = L.at(-1); if (j != null) { const s = out[j], N = idOf(P, 'N'); s.on[Mi] = true; if (N && s.on[N]) s.on[N] = false; if (P.tr[Mi].alt?.p) (s.pt ||= {})[Mi] = 'p'; (s.au ||= {})[Mi] = [0.32, 0.62]; (s.vo ||= {})[Mi] = [0.45, 0.85]; } } }
    // dos secciones seguidas con lo mismo: a la segunda le entra algo, o a la primera le falta
    distintas(P, out);
    { const U = out.at(-1), b = out.reduce((s, x) => s + x.bars, 0); if (form === 'viral' && U.bars === 4 && b * 240 / P.bpm < 112) U.bars = 8; } // lo justo para que una distribuidora no la mire raro
    P.song = out; return out;
  }
  function distintas(P, out = P.song) {
    const capas = s => P.order.filter(t => s.on[t]).join(); out.forEach((s, i) => { if (!i || capas(s) !== capas(out[i - 1])) return; const E = ['r', 'p', 'k', 'h2', 'S', 'q', 'A2', 'Z', 'G', 'L', 'c2', 'p2'].map(k => idOf(P, k)).filter(Boolean), x = E.find(t => !s.on[t] && !(s.t === 'break' && /^(h2|c2|r)$/.test(P.tr[t].of))); if (x) { s.on[x] = true; (s.vo ||= {})[x] = [0.3, 1]; } else for (const t of E.slice(0, 2)) out[i - 1].on[t] = false; });
  }
  // Otra canción en el mismo sitio. Lo fijado y lo tuyo se queda donde estaba
  function otra(P) {
    const keep = P.order.filter(t => P.tr[t].lock || !P.tr[t].y).map(t => P.tr[t]), sale = keep.map(T => T.of).filter(Boolean), old = { key: P.key, bpm: P.bpm, chords: keep.some(T => /bass|chords|lead/.test(T.k)) ? P.chords : null }, was = P.song; make(P, P.style, { ...old, sin: sale });
    for (const T of keep) { const id = D.add(P, T.k, T.snd); P.tr[id] = T; P.song.forEach((s, i) => (s.on[id] = was[Math.min(i, was.length - 1)] ? /drop|groove/.test(s.t) : false)); } P.order.sort((a, b) => (ORDEN.indexOf(P.tr[a].of) + 99) % 99 - (ORDEN.indexOf(P.tr[b].of) + 99) % 99); return P.order.length;
  }
  Y.oficio = { distintas, make, arregla, otra, idOf, at, PAL, FAM, RITMO, VUELTA, RIFF, SITIO, EN, ORDEN, riffOf, bassOf, chordsOf, NOMBRE };
})();
