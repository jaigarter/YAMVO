/* Conocimiento musical: escenas, patrones y armonía.
   Ritmo:  X fuerte · x normal · o suave · . silencio  (16 pasos = 1 compás; se repite hasta 32)
   Notas:  dígito = fila · '-' alarga la nota · '.' silencio
     Bajo:    0 raíz · 1 tercera · 2 quinta · 3 séptima · 4 octava (siempre sobre el acorde que suena)
     Melodía: 0–9 pentatónica menor de la tonalidad (no hay notas malas)
     Voz:     0–6 igual */
window.Y = window.Y || {};
(() => {
  const FOUR = 'X...X...X...X...', PAD = ['x---------------x---------------', 'x-------------------------------', 'x-------x-------x---------------'];
  // Cada escena es un sitio y una hora. tracks: [tipo, sonido, patrones propios?]
  const SCENES = {
    jersey: {
      n: 'Jersey, 1992', d: 'Órgano, góspel y sudor', bpm: 122, sw: 0.59, mac: { space: 0.45, punch: 0.45 },
      tracks: [['kick', 'k:jersey'], ['rhythm', 'k:jersey'], ['bass', 'b:organo90'], ['chords', 'b:garaje-m9'], ['chords', 'b:barrasluz', 'pad'], ['lead', 'b:saxo'], ['vox', 'S:fs']],
      kick: [FOUR, 'X...X...X...X...X...X...X..xX...'],
      grooves: [
        { c: '....X.......X...', o: '..x...x...x...x.', h: 'x.oxx.oxx.oxx.ox', r: '.......o..o.....' },
        { c: '....X.......X..o', s: '.......o.o......', o: '..x...x...x...x.', h: 'o.xo..xoo.xo..xo', k: 'x.x.x.x.x.x.x.x.' },
        { c: '....X.......X...', s: '....x..o....x.o.', o: '..x...x...x...x.', k: 'o.xoo.xoo.xoo.xo' },
      ],
      bass: ['0..0..4...3.0...0..0..4...2.3.4.', '..0..0-...0.3.4...0..0-...4.3.2.', '0.....0..3..4...0.....0..2..3...', '0--..0..0-..3.4.0--..0..0-..2.3.'],
      chords: ['x..x...x..x...x.x..x...x..x.....', '..x..x....x..x....x..x....x.x...', '...x..x....x..x....x..x...x...x.', 'x.....x..x......x.....x..x..x...'],
      lead: ['....7-..5-..4-......7-..5-4-2---', '..4.5...7-......5.4...2-........', '9---7---5---....7---5---4---....'],
      vox: ['............2-..............3-..', '4-......3-......4-..3-..2-......', '......2-..............2-..3---..'],
      prog: [[0, 5, 0, 7], [8, 7, 0, 0], [5, 7, 0, 3], [0, 3, 8, 7]],
    },
    azotea: {
      n: 'Azotea en el Bronx', d: 'Congas de verdad y Rhodes', bpm: 124, sw: 0.57, mac: { space: 0.5, punch: 0.4 },
      tracks: [['kick', 'k:azotea'], ['rhythm', 'k:azotea'], ['loop', 'l:pm-3'], ['bass', 'b:zapatilla'], ['chords', 'b:rhodesfase'], ['lead', 'b:flauta']],
      kick: [FOUR, 'X...X...X...X..oX...X...X...X...'],
      grooves: [
        { c: '....x.......x...', o: '..x...x...x...x.', h: 'o.ooo.ooo.ooo.oo', k: 'x.o.x.o.x.o.x.o.' },
        { c: '....x.......x...', o: '..x...x...x...x.', r: 'x..x..x...x.x...', h: 'o.o.o.ooo.o.o.oo' },
        { s: '............x...', c: '....x...........', o: '..x...x...x...x.', k: 'x.xox.xox.xox.xo', p: '...x..x....x..xx' },
      ],
      bass: ['0..0..3.4...3.2.0..0..3.4.4.3.2.', '0-.4..0-..3-..2.0-.4..0-..2-..3.', '..0.0..4..3.0.....0.0..4..3.2.3.', '0---..0.3-4-....0---..0.2-3-....'],
      chords: ['x--..x-....x--..x--..x-....x-x-.', '..x---..x-........x---..x-..x-..', 'x-----..x--..x-.x-----..x--.....', '...x-....x--.......x-....x--..x-'],
      lead: ['5-4-5-7-....5-4-2---....4-5-....', '....9---7-5-7---........7-5-4---', '..5.7...9-7-5-....4.5...7-5-4-..', '7-----5-4---....7-----9-7---5---'],
      prog: [[5, 10, 0, 0], [0, 5, 8, 10], [1, 0, 1, 0], [8, 10, 0, 7]],
    },
    chicago: {
      n: 'Sótano de Chicago', d: 'Crudo, ácido, 1987', bpm: 121, sw: 0.54, mac: { space: 0.3, punch: 0.75 },
      tracks: [['kick', 'k:chicago'], ['rhythm', 'k:chicago'], ['bass', 'b:acido'], ['chords', 'b:jack-m7'], ['chords', 'b:coro', 'pad'], ['vox', 'S:grito']],
      kick: [FOUR, 'X...X...X...X.x.', 'X...X...X...X...X...X..xX..xX...'],
      grooves: [
        { c: '....X.......X...', o: '..x...x...x...x.', h: 'x.xxx.xxx.xxx.xx' },
        { s: '....x..x.x..x...', c: '....X.......X...', h: 'xoxoxoxoxoxoxoxo', o: '..............x.' },
        { c: 'x...X..x....X...', r: '..x..x..x..x..x.', o: '..x...x...x...x.', q: '.......x......x.', p: '..........x..x..' },
      ],
      bass: ['0.0.4.0.3.0.0.4.0.0.4.0.3.2.4.0.', '00.40.30.0.40.3.00.40.30.4.02.3.', '0..04..00.3.0..40..04..00.3.2.3.', '0.400.3.0.400.4.0.400.3.0.23.4.3'],
      chords: ['...x......x........x......x.....', '......x.......x.......x..x......', 'x..x..x.........x..x..x.........'],
      lead: ['0.......4.......3.......2.......', '..7...7...5.......7...7...4.....'],
      vox: ['2.2...2.........2.2...2...3.....', '......3.......3.......3...2.2...', '2..2..2.....................3.3.'],
      prog: [[0, 0, 0, 0], [0, 0, 1, 1], [0, 0, 10, 10]],
    },
    detroit: {
      n: 'Detroit con lluvia', d: 'Cuerdas y máquinas tristes', bpm: 126, sw: 0.52, mac: { space: 0.6, punch: 0.45 },
      tracks: [['kick', 'k:lluvia'], ['rhythm', 'k:lluvia'], ['bass', 'b:nueva'], ['chords', 'b:motor-m9'], ['chords', 'b:solina', 'pad'], ['lead', 'b:silbido']],
      kick: [FOUR, 'X...X...X...X...X...X.x.X...X...'],
      grooves: [
        { c: '....x.......x...', h: 'x.xox.xox.xox.xo', o: '..x...x...x...x.', r: '...x..x..x....x.' },
        { h: 'xxoxxxoxxxoxxxox', o: '..x...x...x...x.', p: '......x...x.....', q: '..x..........x..', c: '............x...' },
        { c: '....x.......x...', R: 'x.o.x.o.x.o.x.o.', h: '..x...x...x...x.', k: 'oxoxoxoxoxoxoxox' },
      ],
      bass: ['0.0..0.0..3.0.4.0.0..0.0..2.3.4.', '0-0.0-0.3-0.4-0.0-0.0-0.2-3.4-3.', '..0.0.....3.0.....0.0.....4.3.2.'],
      chords: ['x..x..x...x..x..x..x..x.....x...', '...x..x...x........x..x...x..x..', 'x.....x.....x...x.....x..x......'],
      lead: ['0.4.7.5.4.7.9.7.0.4.7.5.4.2.4.5.', '7...5...4.7.....9...7...5.4.....', '..5.7.9...7.5.....5.7.9...5.4...'],
      prog: [[0, 0, 8, 8], [8, 10, 0, 0], [0, 7, 8, 10], [5, 8, 0, 10]],
    },
    rimini: {
      n: 'Rímini, seis de la mañana', d: 'Piano, mar y resaca feliz', bpm: 119, sw: 0.56, mac: { space: 0.7, punch: 0.35 },
      tracks: [['kick', 'k:jersey'], ['rhythm', 'k:azotea'], ['loop', 'l:shaker'], ['bass', 'b:traste'], ['chords', 'b:steinway'], ['chords', 'b:alba', 'pad'], ['lead', 'b:saxolargo'], ['vox', 'S:es']],
      kick: [FOUR],
      grooves: [
        { c: '....x.......x...', o: '..x...x...x...x.', p: '...o..x....o..x.' },
        { c: '....x.......x...', o: '..x...x...x...x.', r: '......x..x......', q: '..........x..x..' },
      ],
      bass: ['0-----0-3-..4---0-----0-2-..3---', '0---..0...3-4-..0---..0...4-3-2-', '..0-..0-....3-4-..0-..0-....2-3-'],
      chords: ['x--x--x---x--x--x--x--x---x-----', 'x---..x--..x----x---..x--..x--x-', '..x-..x-..x---....x-..x-..x---x-'],
      lead: ['5-------7---9-------7---5-------', '....4---5---7-------........5-4-', '9-----7-5-------4-----5-7-------'],
      prog: [[8, 10, 0, 3], [3, 10, 8, 5], [8, 7, 5, 10], [5, 7, 8, 10]],
    },
    pirata: {
      n: 'Antena pirata', d: 'Londres, 2-step de tejado', bpm: 132, sw: 0.63, mac: { space: 0.4, punch: 0.5 },
      tracks: [['kick', 'k:pirata'], ['rhythm', 'k:pirata'], ['loop', 'l:br-azulejo'], ['bass', 'b:pirata'], ['chords', 'b:vinilo-m9'], ['lead', 'b:pluck'], ['vox', 'S:f']],
      kick: ['X.........x.....', 'X.........x.....X......x..x.....', 'X..x......x.....X.........x..o..'],
      grooves: [
        { s: '....X.......X...', h: 'x.xoo.xox.xoo.xo', r: '.......x..x....x', o: '..............x.' },
        { s: '....X..o.o..X..o', h: '..xo..xoo.xo..xo', k: 'o.x.o.x.o.x.o.x.', p: '...x......x..x..' },
        { s: '....X.......X..o....X..o....X.o.', h: 'xox.xoxoxox.xoxo', r: '...x.....x......', q: '..........x.....' },
      ],
      bass: ['0---..0...3-..4.0-....0-..2-3-..', '0-..0-....4-..3-..0-..0---..2-3-', '..0---..3-..4-....0---..2-..0-3-', '0-----..0.3-....0-----..4.3.2-..'],
      chords: ['..x-...x..x-......x-...x..x-..x.', 'x-.x-.....x-....x-.x-.....x-..x-', '...x..x-.....x.....x..x-..x..x..'],
      lead: ['....5.7...5.4.......5.7...9.7...', '..4..5....2..0....4..5....7..5..', '......4.5.4.2.........4.5.7.5...'],
      vox: ['..3.3-..2-....0...3.3-..4-......', '4-..3.2.....2.3.4-..3.2.....0...', '......3-.3..2-........4-.4..3-..'],
      prog: [[0, 8, 5, 7], [0, 5, 8, 7], [5, 7, 0, 3], [1, 1, 0, 0]],
    },
    sheffield: {
      n: 'Sheffield, 1990', d: 'Bleep, subgrave y nave vacía', bpm: 118, sw: 0.52, mac: { space: 0.5, punch: 0.6 },
      tracks: [['kick', 'k:lluvia'], ['rhythm', 'k:chicago'], ['bass', 'b:subsuelo'], ['lead', 'b:pitido8'], ['chords', 'b:coro', 'pad'], ['chords', 'b:fm-m11']],
      kick: ['X...X...X...X...', 'X..x..X...x.X...', 'X.....x.X...x...'],
      grooves: [
        { s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.', o: '..............x.', r: '...x..x...x.....' },
        { c: '....X.......X...', h: 'xxoxxxoxxxoxxxox', q: '..x..x....x.....' },
      ],
      bass: ['0-----0...0-..3-0-----0...4-3-2-', '0-0-....3---....0-0-....4---2---', '0---0.0...0.3---0---0.0...0.4-3-'],
      chords: ['x...............x..x............', '......x.................x.......'],
      lead: ['7.7...5...7.7...4...7.7...5.4...', '0..5..7..0..5...0..5..9..7..5...', '7...7.7.....5.7.7...7.7.....9.7.'],
      prog: [[0, 0, 0, 0], [0, 0, 8, 8], [0, 0, 1, 0]],
    },
    niebla: {
      n: 'Niebla', d: 'Dub que no se acaba nunca', bpm: 121, sw: 0.54, mac: { space: 0.75, punch: 0.4 },
      tracks: [['kick', 'k:selva'], ['rhythm', 'k:cinta'], ['loop', 'l:br-trapecio'], ['bass', 'b:subsuelo'], ['chords', 'b:niebla-m7'], ['lead', 'b:sordina'], ['vox', 'S:norfolk']],
      kick: [FOUR],
      grooves: [
        { o: '..x...x...x...x.', k: 'o.ooo.ooo.ooo.oo', r: '...........x....' },
        { h: '..x...x...x...x.', c: '............o...', q: '.......o..o.....' },
      ],
      bass: ['0---......0-....0---......3-..0-', '..0-....0-....3-..0-....0-......', '0-------..3-4---0-------........'],
      chords: ['......x...............x.........', '..x...........x.................', '......x..x............x.........'],
      lead: ['....7.......5...........4.......', '..5...4.............7...5.......'],
      prog: [[0, 0, 0, 0], [0, 0, 5, 5], [0, 0, 0, 10]],
    },
    domingo: {
      n: 'Domingo, sur del río', d: 'Speed garage con el sol fuera', bpm: 133, sw: 0.6, mac: { space: 0.35, punch: 0.65 },
      tracks: [['kick', 'k:almacen'], ['rhythm', 'k:almacen'], ['loop', 'l:br-patio'], ['bass', 'b:warp'], ['chords', 'b:garaje-m7'], ['lead', 'b:saxo'], ['vox', 'S:e']],
      kick: [FOUR, 'X...X...X...X..oX...X...X..xX...'],
      grooves: [
        { c: '....X.......X...', s: '.......o.o.....o', r: '...x..x...x..x..' },
        { s: '....X.......X...', c: '....x.......x...', k: 'xoxxxoxxxoxxxoxx', p: '.......x..x....x' },
      ],
      bass: ['0---..0-0---3-4-0---..0-4---3-2-', '..0---0-..3---2-..0---0-..4---3-', '0-0-..4---..3-..0-0-..2---..3-..'],
      chords: ['x..x..x.........x..x..x.....x.x.', '..x...x...x...x...x...x...x..x..', '......x..x............x..x..x...'],
      lead: ['0..0..2..2..4...0..0..5..4..2...', '7.7...5.....7...7.7...4.........', '....4.....5.4.......4.....7.5...'],
      vox: ['3.3.3-....2-....3.3.4-....2-....', '....4---..4.3.......4---..2.0...'],
      prog: [[0, 0, 8, 10], [0, 0, 5, 3], [0, 10, 8, 10]],
    },
    filtro: {
      n: 'Filtro abierto', d: 'París, discos de segunda mano', bpm: 125, sw: 0.57, mac: { space: 0.4, punch: 0.7 },
      tracks: [['kick', 'k:cinta'], ['rhythm', 'k:cinta'], ['loop', 'l:pandereta'], ['bass', 'b:se02'], ['chords', 'b:metal-m9'], ['chords', 'b:muteada', 'rasgueo'], ['lead', 'b:muteada'], ['vox', 'S:ab']],
      kick: [FOUR, 'X...X...X...X.x.'],
      grooves: [
        { c: '....X.......X...', o: '..x...x...x...x.', h: 'xoxoxoxoxoxoxoxo' },
        { c: '....X.......X..o', s: '....x.......x...', o: '..x...x...x...x.', k: 'x.oxx.oxx.oxx.ox' },
      ],
      bass: ['0..0.04.0..3.2.30..0.04.0..2.3.4', '0.0.4..0.0.4.3..0.0.4..0.0.2.3..', '..0.0.4.0.0.3.4...0.0.4.3.3.2.2.'],
      chords: ['x-----..x..x....x-----..x..x..x.', 'x..x....x..x....x..x....x-------', '..x.x-....x.x-....x.x-..x---....'],
      rasgueo: ['..x.x.xx..x.x.x...x.x.xx..x.xx..', 'x.xx.xx.x.xx.x..x.xx.xx.x.xx.xx.'],
      lead: ['7-5-4-5-7---....9-7-5-7-4---....', '....5.7.9...7.5.....5.7.9.7.5...'],
      prog: [[5, 8, 0, 7], [8, 10, 5, 0], [5, 10, 3, 8], [0, 3, 5, 10]],
    },
    // ---------- Hip hop: el ritmo lo toca un batería (js/grooves.js) y la canción va por estrofas y estribillos ----------
    escalera: {
      n: 'Escalera C, 1994', d: 'Piano oscuro, bombo y caja', bpm: 90, sw: 0.56, hop: 1, mac: { space: 0.32, punch: 0.6 },
      tracks: [['kick', 'k:callejon'], ['rhythm', 'k:callejon'], ['bass', 'b:filtrado'], ['chords', 'b:vertical'], ['vox', 'S:rebelde']],
      kick: ['X......x..X.....X..x...x..X.....'],
      grooves: [{ s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' }, { s: '....X..o....X...', h: 'x.xox.x.x.x.x.xo' }],
      bass: ['0--..0-...3-....0--..0-.....2-3-', '0-----..0-....4-0-----..3-..2-..', '0--....0..0--...0--....0..3--.2-', '0-..0---....3-..0-..0---......4-'],
      chords: ['x-----x-........x-----x-..x-....', 'x---..x---......x---..x---..x-x-', 'x--x--x-....x---x--x--x-........', 'x-------x---..x-x-------x-......'],
      lead: ['5---4-..2-......5---4-..0-......', '..4-5-7-....5-4-..4-5-7-....9---', '7-------5---4---2-------........'],
      vox: ['............2---............3---', '0---............1---............'],
      prog: [[0, 0, 8, 7], [0, 8, 0, 10], [0, 1, 0, 7], [0, 5, 8, 7], [0, 0, 5, 8]],
    },
    tienda: {
      n: 'Tienda de discos', d: 'Contrabajo, Rhodes y vientos', bpm: 96, sw: 0.58, hop: 1, mac: { space: 0.36, punch: 0.5 },
      tracks: [['kick', 'k:mpc'], ['rhythm', 'k:mpc'], ['bass', 'b:contrabajo'], ['chords', 'b:rhodes'], ['lead', 'b:sordina'], ['vox', 'S:grito']],
      kick: ['X..x...x..X.....X..x...x..X..x..'],
      grooves: [{ s: '....X..o.o..X...', h: 'x.x.x.x.x.x.x.x.' }, { s: '....X.......X..o', h: 'xoxox.xoxoxox.xo', r: '..........x.....' }],
      bass: ['0--.0-3-..4-3-2-0--.0-3-..2-1-0-', '0-..3-4-..0-..2-0-..3-4-..3-2-1-', '0---..0-2-..3-4-0---..0-4-3-2-..', '..0-0---..3-2-..0-..0---4-..3-2-'],
      chords: ['x-----..x-......x-----..x-..x-..', 'x-..x-......x---x-..x-......x-x-', '..x-....x-----....x-....x-------', 'x-----------x---x-----------x-..'],
      lead: ['....5-7-9---7-5-........4-5-7---', '9---7-..5-7-..........4-5---....', '..7-7-5-4-......7-7-5-4-..2-0---'],
      vox: ['0---............1---............', '........2---............3---....'],
      prog: [[0, 5, 0, 5], [5, 10, 3, 8], [0, 3, 5, 10], [8, 7, 0, 0], [5, 7, 0, 0]],
    },
    mascara: {
      n: 'Máscara de hierro', d: 'Soul troceado y villanos de cómic', bpm: 86, sw: 0.57, hop: 1, mac: { space: 0.3, punch: 0.55 },
      tracks: [['kick', 'k:mpc'], ['rhythm', 'k:callejon'], ['bass', 'b:filtrado'], ['chords', 'b:vinilo-m9'], ['lead', 'b:travesera'], ['vox', 'S:discurso']],
      kick: ['X......x..X..x..X......x..X.....'],
      grooves: [{ s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' }, { s: '....X.......X.o.', h: '..x...x...x...x.' }],
      bass: ['0-----0-..0-....0-----0-..3-2-..', '0---....0---3---0---....0---2---', '0-..0-......3-4-0-..0-......2-1-'],
      chords: ['x..x....x.....x.x..x....x...x...', 'x.....x.x.......x.....x.x...x.x.', '..x...x.....x.....x...x.....x.x.'],
      lead: ['7-5-4-5-........7-5-4-2-........', '....9---7---5-------9---7---4---', '4-4-5---....7-5-4-4-5---....2-0-'],
      vox: ['0-------........1-------........', '........3-------........4-------'],
      prog: [[8, 10, 0, 0], [0, 3, 8, 7], [5, 8, 0, 7], [3, 10, 8, 7], [8, 7, 5, 7]],
    },
    parque: {
      n: 'Fiesta en el parque, 1986', d: 'Caja de ritmos, metales y scratch', bpm: 102, sw: 0.54, hop: 2, mac: { space: 0.34, punch: 0.65 },
      tracks: [['kick', 'k:ochenta'], ['rhythm', 'k:ochenta'], ['bass', 'b:goma'], ['chords', 'b:seccion-m9'], ['lead', 'b:trompeta'], ['vox', 'S:grito2']],
      kick: ['X.....x...X.....X.....x...X..x..', 'X..x..X...x.....X..x..X...x...x.', 'X.........X..x..X..x......X.....'],
      grooves: [{ s: '....X.......X...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, { s: '....X.......X...', h: 'xxxxxxxxxxxxxxxx', p: '..x..x....x..x..' }, { c: '....X.......X..o', h: 'x.xxx.x.x.xxx.x.', o: '......x.......x.', p: 'x...x...x.x.x...' }],
      bass: ['0.0...3.4...0...0.0...3.4...3.2.', '0--.0...3.0...4.0--.0...3.0...2.', '0...0.0.....3.4.0...0.0.....2.3.'],
      chords: ['x.......x.x.....x.......x.....x.', '......x.........x.....x.x.......', 'x..x............x..x......x.x...'],
      lead: ['7.7.5.7.........7.7.5.4.........', '....5.7.9.7.5.......5.7.9.7.4...'],
      vox: ['0.0.0---........1.1.1---........', '0-------....2-..1-------....3-..'],
      prog: [[0, 0, 0, 0], [0, 0, 10, 10], [0, 0, 5, 5], [0, 10, 8, 7]],
    },
    // ---------- Lo de ahora: drill, jazz rap londinense, canciones de lágrima, techno duro y baile brasileño ----------
    // slide: el bajo resbala · roll: los charles se atropellan · plain: acordes sencillos · sin: papeles que sobran · form: su manera de contar la canción
    bloque: {
      n: 'Bloque 9, sin ascensor', d: 'Drill: 808 que resbala y piano helado', bpm: 142, sw: 0.5, hop: 2, slide: 1, roll: 1, sin: ['sub'], mac: { space: 0.4, punch: 0.7 },
      tracks: [['kick', 'k:bloque'], ['rhythm', 'k:bloque'], ['bass', 'b:ocho'], ['chords', 'b:grancola'], ['chords', 'b:coroah', 'pad'], ['lead', 'b:violin'], ['vox', 'S:eg']],
      kick: ['X.....X...X.....X..X......X.....', 'X..X......X.....X.....X...X..X..', 'X.........X..X....X.......X.....', 'X.....X......X..X..X..X...X.....'],
      grooves: [
        { s: '........X...................X...', h: 'x..x..x.x..x..x.x..x..x.x..x.xx.', p: '......................x.........' },
        { s: '........X.............o.....X...', h: 'x..x..x...x..x..x..x..x...x..x.x', r: '..............x.......x.......x.', o: '..............................x.' },
        { s: '........X.......o...........X..o', c: '........x...................x...', h: 'x..x..x.x..x..x.', q: '....x.................x..x......' },
      ],
      bass: ['0-----0---0-----0--0------4-----', '0--------0--3---0-----0---2-3---', '0---------4--0----0-------3-----', '0-----4-0-------0--0----3---2---'],
      chords: ['x-----------....x-------....x---', 'x--------...x---x--------...x---', 'x-----x-----....x-----x-----....'],
      lead: ['7--5--4-....7---7--5--9-........', '....4--5--7-........5--4--2-....', '9--7--5---......9--7--4---......'],
      vox: ['0-------........1-------....2---', '....2-----------....3-----------'],
      prog: [[0, 0, 8, 7], [0, 0, 1, 0], [0, 8, 5, 7], [0, 5, 1, 0]],
    },
    buhardilla: {
      n: 'Buhardilla en Lewisham', d: 'Jazz rap de Londres: piano, saxo y sala', bpm: 88, sw: 0.58, hop: 1, mac: { space: 0.42, punch: 0.42 },
      tracks: [['kick', 'k:jazzclub'], ['rhythm', 'k:jazzclub'], ['bass', 'b:contrabajo'], ['chords', 'b:grancola'], ['lead', 'b:alto'], ['vox', 'S:discurso']],
      kick: ['X..x...x..X.....X......x..X..x..'],
      grooves: [{ s: '....X..o.o..X..o', h: 'x.x.x.xox.x.x.x.' }, { s: '....X.......X..o', h: 'xoxox.xoxoxox.xo', R: 'x...x..xx...x..x' }],
      bass: ['0-----3-4---3-2-0-----0-2-3-4---', '0---2-3---4-....0---4-3---2-1-..', '0-..0-3-..4---3-0-..0-2-..3-2-1-'],
      chords: ['x-------..x-----x-----x-....x---', 'x---..x-----....x---..x-----x-x-', '..x-----x---....x-------..x-x---'],
      lead: ['....5-7-9-7-5---........4-5-7-5-', '7---9-7-....5-4-7---5-4-........', '..4-5---7-5-4-..2---....4-5-4-2-'],
      vox: ['0-----------....1-----------....', '........2---............3-------'],
      prog: [[5, 10, 3, 8], [8, 7, 5, 0], [3, 8, 5, 10], [5, 7, 8, 10], [0, 5, 10, 3]],
    },
    carta: {
      n: 'Carta sin enviar', d: 'Guitarra, piano de fieltro y nudo en la garganta', bpm: 96, sw: 0.53, hop: 2, plain: 1, form: 'carta', sin: ['sub', 'break'], mac: { space: 0.7, punch: 0.25 },
      tracks: [['kick', 'k:carta'], ['rhythm', 'k:carta'], ['bass', 'b:traste'], ['chords', 'b:cuarto'], ['chords', 'b:corouh', 'pad'], ['lead', 'b:fieltro'], ['vox', 'S:eb']],
      kick: ['X.....x.X.......X.....x.X...x...', 'X.......x.X.....X.......x.X.....', 'X..x....X.......X..x....X.....x.'],
      grooves: [{ s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' }, { s: '....X.......X..o', h: 'xoxoxoxoxoxoxoxo' }, { r: '....x.......x...', k: 'x.o.x.o.x.o.x.o.' }],
      bass: ['0-------0-----2-0-------0-----4-', '0-----0-0-------0-----0-0---2-3-', '0-----------2---0-----------4---'],
      chords: ['x---x---x---x---x---x---x---x-x-', 'x-----x-----x---x-----x-----x---', 'x-------x---x---x-------x---x---'],
      lead: ['5---4---2-------5---4---7-------', '..4-5-7-----5-4-..4-5-9-----7---', '7-----5-4-------7-----5-2-------', '4---5---7---9---7-------5---4---'],
      vox: ['0-------------..1-------------..', '........0-------........2-------'],
      prog: [[8, 3, 10, 0], [3, 10, 0, 8], [0, 8, 3, 10], [8, 10, 3, 3], [5, 8, 3, 10]],
    },
    fundicion: {
      n: 'Fundición, 148', d: 'Techno duro con alma de house', bpm: 146, sw: 0.5, sin: ['sub'], mac: { space: 0.42, punch: 0.95 },
      tracks: [['kick', 'k:fundicion'], ['rhythm', 'k:fundicion'], ['bass', 'b:retumbo'], ['chords', 'b:rave-m7'], ['lead', 'b:hoover'], ['vox', 'S:e']],
      kick: [FOUR, 'X...X...X...X...X...X...X...X.x.', 'X...X...X...X...X...X...X..xX...'],
      grooves: [
        { c: '....X.......X...', o: '..X...X...X...X.', h: 'x.ox.xo.x.ox.xo.' },
        { c: '....X.......X..x', o: '..X...X...X...X.', R: 'X.x.X.x.X.x.X.x.' },
        { c: '....X.......X...', o: '..X...X...X...X.', h: 'xxxxxxxxxxxxxxxx', q: '.......x..x....x', p: '...x......x.....' },
      ],
      bass: ['..0...0...0...0...0...0...0...0.', '.000.000.000.000.000.000.000.333', '..0...0...0...4...0...0...3...2.', '..00..00..00..00..00..00..33..22'],
      chords: ['x..x..x.x..x....x..x..x.x...x.x.', '..x...x...x...x...x...x...x..xx.', 'x.....x...x.x...x.....x...x...x.'],
      lead: ['7-5-7---....4-5-7-5-9---........', '0---....3---....0---....5-4-....', '7.7.5.7.........7.7.9.7.5.4.....'],
      vox: ['2.2.2.2.....3...2.2.2.2.....4...', '......3-........3-....3-........'],
      prog: [[0, 0, 0, 0], [0, 0, 8, 10], [0, 0, 1, 0], [0, 3, 8, 10]],
    },
    baile: {
      n: 'Baile del morro', d: 'Funk brasileño: tambor y grave roto', bpm: 130, sw: 0.5, sin: ['sub', 'colchon'], slide: 1, mac: { space: 0.25, punch: 0.9 },
      tracks: [['kick', 'k:morro'], ['rhythm', 'k:morro'], ['bass', 'b:roto'], ['lead', 'b:silbido'], ['chords', 'b:rave-m7'], ['vox', 'S:latina']],
      kick: ['X.......X.X.....', 'X.......X.X...x.', 'X...X...X...X...', 'X..x....X.X.....X..x....X.X..xX.'],
      grooves: [
        { s: '...X..X.....X...', p: '..o..o..o.o..o.o', k: 'x.x.x.x.x.x.x.x.' },
        { s: '...X..X.....X..x', q: '........x.x.....', r: '..x.......x...x.', o: 'x...x...x...x...' },
        { c: '...X..X.....X...', p: 'x..x..x...x.x...', q: '..............xx', h: 'x.xxx.xxx.xxx.xx' },
      ],
      bass: ['0.......0.0.....0.......0.0...4.', '0--...0-0-0-....0--...0-0-3-2-..', '0..0..0...0.0...0..0..0...3.4...', '0-----..0-0---..0-----..4-3---..'],
      chords: ['x..x..x...x.x...x..x..x...x.x...', '..............x...............x.', 'x...............x..x..x.........'],
      lead: ['4..4..5...4.2...4..4..5...7.5...', '7.7.5..7.5..4...7.7.5..7.9..7...', '0..2..4..2..0.2.0..2..4..5..4.2.'],
      vox: ['0..0..0.........0..0..1.........', '....2...........2..2..2...3.....'],
      prog: [[0, 0, 0, 0], [0, 0, 1, 0], [0, 0, 8, 7], [0, 1, 0, 1]],
    },
  };
  const CHOP = ['x-------------------------------', 'x---------------x-------x---x---', 'x-----x-----x---x-----x-----x---', '........x-------........x---x-x-', 'x---x---x-x-xxxxx---x---x-x-x---'];
  const OLD = { deep: 'azotea', tech: 'chicago', clasico: 'jersey', afro: 'azotea', ukg: 'pirata', speed: 'domingo', bassline: 'sheffield', lofi: 'niebla' }; // canciones de versiones anteriores

  const NOTES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const FLATS = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  // Acordes que siempre encajan en la tonalidad menor: [grado, versión rica, versión sencilla]
  const RICH = { 1: ['maj7', [0, 4, 7, 11]], 0: ['m9', [0, 3, 7, 10, 14]], 3: ['maj9', [0, 4, 7, 11, 14]], 5: ['m9', [0, 3, 7, 10, 14]], 7: ['m7', [0, 3, 7, 10]], 8: ['maj7', [0, 4, 7, 11]], 10: ['9sus', [0, 5, 7, 10, 14]] };
  const PLAIN = { 1: ['', [0, 4, 7]], 0: ['m', [0, 3, 7]], 3: ['', [0, 4, 7]], 5: ['m', [0, 3, 7]], 7: ['m', [0, 3, 7]], 8: ['', [0, 4, 7]], 10: ['', [0, 4, 7]] };
  const DEG = [0, 1, 3, 5, 7, 8, 10], PENTA = [0, 3, 5, 7, 10];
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

  // El mismo reparto para un acorde que no está en los cuatro compases: el que menos se mueve desde el primero
  let zKey = '', zVal = {}; function voz(P, d) {
    const k = P.key + '|' + P.rich + '|' + P.chords; if (k !== zKey) { zKey = k; zVal = {}; } const i = P.chords.indexOf(d); if (i >= 0) return voicings(P)[i]; if (zVal[d]) return zVal[d];
    const a = voicings(P)[0], pcs = [...new Set((table(P)[d] || [0, [0, 3, 7, 10]])[1].map(x => (P.key + d + x) % 12))], L = []; for (let i = 0; i < pcs.length; i++) for (let o = 48; o < 72; o += 12) { const v = pcs.map((_, j) => pcs[(i + j) % pcs.length]).reduce((s, p) => { const from = s.length ? s.at(-1) + 1 : o; let m = from + (((p - from) % 12) + 12) % 12; s.push(m); return s; }, []); L.push(v); }
    return (zVal[d] = L.sort((x, y) => cost(x) - cost(y))[0]); function cost(v) { return v.reduce((s, n) => s + Math.min(...a.map(p => Math.abs(p - n))), 0) + Math.abs(v.reduce((x, y) => x + y, 0) / v.length - 64) * 0.4 + (v.at(-1) - v[0] > 19 ? 6 : 0); }
  }

  const bassMidi = (P, deg, row) => {
    const third = [0, 7, 5].includes(deg) ? 3 : 4, sev = table(P)[deg][1].includes(11) ? 11 : 10;
    return 28 + ((P.key + deg - 28) % 12 + 12) % 12 + [0, third, 7, sev, 12][row];
  };
  const leadMidi = (P, row) => 57 + (P.key + 3) % 12 + PENTA[row % 5] + 12 * Math.floor(row / 5);

  const VEL = { X: 1, x: 0.8, o: 0.42, 1: 0.14, 2: 0.24, 3: 0.34, 4: 0.44, 5: 0.55, 6: 0.66, 7: 0.78, 8: 0.89, 9: 1 };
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

  // Tipos de pista. P.order da el orden; P.tr[id].k, el tipo
  const INFO = {
    kick: { n: 'Bombo', d: 'El pulso', rows: [['K', 'Bombo']] },
    rhythm: { n: 'Batería', d: 'Palmas, caja, charles y percusión', rows: [['R', 'Ride'], ['o', 'Hat abierto'], ['h', 'Hat cerrado'], ['k', 'Shaker'], ['r', 'Aro'], ['p', 'Percu aguda'], ['q', 'Percu grave'], ['s', 'Caja'], ['c', 'Palmas']] },
    loop: { n: 'Bucle', d: 'Breaks, 909, house, percusión', rows: ['Suena'] },
    bass: { n: 'Bajo', d: 'SE-1 analógico, órgano, FM, ácido', rows: ['Raíz', 'Tercera', 'Quinta', 'Séptima', 'Octava'] },
    chords: { n: 'Acordes', d: 'Rhodes, Wurlitzer, piano, órgano, stabs', rows: ['Acorde'] },
    lead: { n: 'Melodía', d: 'Flauta, saxo, trompeta, violín', rows: 10 },
    vox: { n: 'Voz', d: 'Cantantes de verdad, góspel, consignas', rows: 7 },
  };
  const KINDS = Object.keys(INFO), DRUM = { kick: 1, rhythm: 1 };

  const pick = a => a[Math.floor(Math.random() * a.length)], uid = () => Math.random().toString(36).slice(2, 10);
  const other = (a, cur) => { const i = Math.floor(Math.random() * a.length); return i === cur ? (i + 1) % a.length : i; };
  const scene = P => SCENES[P.style] || SCENES[OLD[P.style]] || pick(Object.values(SCENES)); // en un proyecto vacío, cada idea viene de un sitio distinto

  // Charles que se atropellan: algún golpe se parte en dos, tres o cuatro
  const roll = h => { const r = Array(32).fill(0); for (const [i, n] of pick([[[14, 3], [30, 4]], [[11, 2], [27, 3], [31, 2]], [[6, 3], [22, 2], [29, 4]], [[3, 2], [14, 4], [26, 3]]])) { let k = i; while (k > 0 && !h[k]) k--; if (h[k]) r[k] = n; } return r; };
  // 808 que resbala: una o dos notas largas acaban en otra altura
  const slides = N => { const L = N.filter(n => n.l >= 3); for (let i = 0; i < 2 && L.length; i++) { const n = L.splice(Math.random() * L.length | 0, 1)[0]; n.g = pick(n.s > 18 ? [12, 7, 12, -5] : [12, 3, 5, -5]); } return N; };
  // Una idea nueva para una pista
  function idea(P, t, S = scene(P)) {
    const T = P.tr[t], k = T.k;
    if (S.hop === 1 && DRUM[k] && Y.HUMAN) { // bombo y resto vienen de la misma toma, con sus retrasos
      if (k === 'kick' || P.hi == null) P.hi = other(Y.HUMAN, P.hi); const [sw, G] = Y.HUMAN[P.hi]; P.swing = sw; T.pat = {}; T.mt = {};
      for (const r in G) if ((r === 'K') === (k === 'kick')) { const v = T.pat[r] = Array(32).fill(0), m = T.mt[r] = Array(32).fill(0); for (let i = 0; i < G[r].length; i += 3) { v[G[r][i]] = G[r][i + 1] / 20; m[G[r][i]] = G[r][i + 2] / 100; } }
    } else if (k === 'kick') { delete T.mt; T.i = other(S.kick, T.i); T.pat = { K: parseHits(S.kick[T.i]) }; }
    else if (k === 'rhythm') {
      delete T.mt; T.i = other(S.grooves, T.i);
      const g = { ...S.grooves[T.i] };
      if (Math.random() < 0.45) { const g2 = pick(S.grooves), x = pick(['r', 'p', 'q', 'k', 'h']); if (g2[x]) g[x] = g2[x]; }
      T.pat = {}; for (const x in g) T.pat[x] = parseHits(g[x]); delete T.rl; if (S.roll && T.pat.h) T.rl = { h: roll(T.pat.h) };
    } else if (/^S:/.test(T.snd)) sing(P, T);
    else {
      const L = k === 'loop' ? CHOP : T.src === 'pad' ? PAD : (T.src && S[T.src]) || S[k] || pick(Object.values(SCENES).filter(s => s[k]))[k];
      T.i = other(L, T.i);
      let n = parseNotes(L[T.i]);
      if ((k === 'lead' || k === 'vox') && Math.random() < 0.4) { // misma frase, otra respuesta
        const d = pick([-1, 1, 2]), top = INFO[k].rows - 1;
        n = n.map(x => (x.s >= 16 ? { ...x, r: Math.max(0, Math.min(top, x.r + d)) } : x));
      }
      T.notes = k === 'bass' && S.slide ? slides(n) : n;
    }
  }
  // Con frases cantadas la gracia está en los huecos: una larga que dice algo y cortas que contestan
  const PHR = [[[0, 'L']], [[0, 'L'], [28, 'S']], [[0, 'S', 2], [3, 'S', 2], [6, 'S'], [16, 'L']], [[4, 'S'], [16, 'L']], [[8, 'L'], [28, 'S']], [[0, 'L'], [16, 'L2'], [28, 'S']], [[14, 'S', 2], [16, 'L'], [30, 'S', 2]], [[0, 'S', 3], [6, 'S', 3], [12, 'S'], [22, 'S', 2], [25, 'S', 2], [28, 'S']]];
  // Un sample troceado: los trozos de los dos primeros compases van en A y los de los otros dos en B, y así cada uno cae sobre su acorde
  const CHOPS = ['a--a--b-a--b--b-', 'a-----a-b---b-b-', 'a--a--a-b-----bb', '..a---a---b---b-', 'a-aa--b---b-a---', 'a-------b--b--b-', 'a--b--a---b-b-..', 'a-a---b-..a---bb'];
  function chop(T) {
    const cell = (p, r0) => { const o = []; [...p].forEach((c, s) => { if (c === '-') { if (o.length) o.at(-1).l++; } else if (c !== '.') o.push({ s, l: 1, r: Math.min(6, r0 + (c === 'b' ? 1 : 0)) }); }); return o; }, at = (a, b, r) => [...cell(a, r), ...cell(b, r + 2).map(n => ({ ...n, s: n.s + 16 }))];
    const a = pick(CHOPS), b = Math.random() < 0.6 ? a : pick(CHOPS), z = pick(CHOPS); T.notes = at(a, b, 0); T.b = { notes: at(a, z, 4) };
  }
  function sing(P, T) {
    if (T.snd[2] === '~') return chop(T); for (const k of ['b', 'c', 'd']) delete T[k]; const X = parte(P, T.snd, 'h'); if (X) return void Object.assign(T, X);
    const R = Object.keys(T.smp || {}).map(r => [+r, Y.lib.steps(T.smp[r], P)]); if (!R.length) return; T.notes = frase(P, T, R);
  }
  const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  function frase(P, T, R, F) {
    const by = [...R].sort((a, b) => a[1] - b[1]), h = Math.ceil(by.length / 2), S = shuf(by.slice(0, h))[0], [A, B] = shuf(by.slice(-h)), rows = { S, L: A, L2: B || A }; if (!F) { T.i = other(PHR, T.i); F = PHR[T.i]; }
    return F.map(([s, x, cut], i) => ({ s, l: Math.max(1, Math.min(cut || 32, rows[x][1], (F[i + 1]?.[0] ?? 32) - s)), r: rows[x][0] }));
  }
  // Una canción cantada entera ya sabe qué es estrofa y qué es estribillo, y dónde entra cada frase
  function parte(P, id, key) {
    const G = Y.lib.partes(id)?.[key]; if (!G) return null; const ids = [...new Set(G.map(x => x[1]))].slice(0, 7), L = G.filter(x => ids.includes(x[1])), C = [[], [], [], []], sid = id.slice(2), smp = Object.fromEntries(ids.map((n, r) => [r, `s:${sid}:${n}`]));
    L.forEach(([s, n], i) => { const q = s < 0 ? 0 : Math.min(3, s >> 5), r = ids.indexOf(n); C[q].push({ s: s - 32 * q, l: Math.max(1, Math.min(Y.lib.steps(smp[r], P), (L[i + 1]?.[0] ?? 160) - s)), r }); });
    if (!C[0].length && !C[1].length) C.push(...C.splice(0, 2)); // que entre cantando
    return { smp, notes: C[0], b: { notes: C[1] }, c: { notes: C[2] }, d: { notes: C[3] } };
  }
  // Ocho compases nuevos con frases que esa garganta aún no ha cantado en esta canción
  const AIRE = { v: [[[0, 'L']], [[2, 'L'], [24, 'S']], [[8, 'L']], [[0, 'L'], [16, 'L2']], [[4, 'S'], [12, 'L']]], p: [[[0, 'L']], [[8, 'L']], [[0, 'L'], [20, 'S']]], f: [[[0, 'L'], [16, 'L2'], [28, 'S']], [[0, 'S', 3], [6, 'S', 3], [12, 'S'], [16, 'L']], [[0, 'L'], [24, 'S', 2], [28, 'S', 2]]] };
  function nuevas(P, T, how, not) {
    const X = parte(P, T.snd, how === 'f' ? 'h2' : how); if (X) return X; let L = Y.lib.more(T.snd, not).map(x => [`s:${T.snd.slice(2)}:${x[0]}`, x[1]]); if (L.length < 5) { const k = Y.lib.singsIn(T.snd), ad = k != null && Y.BANK.voz.find(v => /^ad/.test(v[0]) && v[3] === k); if (ad) L = L.concat(Y.lib.more('S:' + ad[0], not).map(x => [`s:${ad[0]}:${x[0]}`, x[1]])); } if (L.length < 3) return null;
    const long = shuf(L.filter(x => x[1] > (how === 'v' ? 1 : 1.3))), short = shuf(L.filter(x => x[1] <= 1.3)), S = [...long.slice(0, 4), ...short.slice(0, 7 - Math.min(4, long.length))].slice(0, 7), smp = Object.fromEntries(S.map((x, r) => [r, x[0]])), rows = S.map((x, r) => [r, Y.lib.steps(x[0], P)]), F = shuf(AIRE[how] || AIRE.v), one = i => frase(P, {}, i % 2 ? [...rows].reverse().slice(0, 5) : rows, F[i % F.length]); for (const x of S) not.push(x[0]);
    const A = one(0); return { smp, notes: A, b: { notes: one(1) }, c: { notes: Math.random() < 0.5 ? A : one(2) }, d: { notes: one(3) } };
  }
  const chords = (P, S = scene(P)) => { P.pi = other(S.prog, P.pi); P.chords = [...S.prog[P.pi]]; };

  const VOL = { kick: 0.8, rhythm: 0.8, loop: 0.7, bass: 0.8, chords: 0.8, lead: 0.75, vox: 0.75 };
  const SPACE = { kick: 0, rhythm: 0.1, loop: 0.1, bass: 0, chords: 0.35, lead: 0.5, vox: 0.5 };
  function add(P, k, snd, src) { // pista nueva, vacía, encendida en todas las secciones
    const id = k + '-' + uid(), T = P.tr[id] = { k, snd, on: true, vol: src === 'pad' ? 0.6 : VOL[k], tone: DRUM[k] || k === 'loop' ? 1 : 0.85, space: SPACE[k], ...(src ? { src } : {}) };
    if (/^S:/.test(snd)) T.smp = Y.lib.setRows(snd);
    if (DRUM[k]) T.pat = {}; else T.notes = k === 'loop' ? [{ s: 0, l: 32, r: 0 }] : [];
    P.order.push(id); for (const s of P.song) s.on[id] = true;
    return id;
  }
  // La canción sigue al sample: se pone en sus acordes y, si aún no había nada con notas, en su tono. Devuelve qué ha cambiado
  function follow(P, id) {
    const m = Y.lib.tune(P.tr[id].snd); if (!m) return null; const pitched = P.order.filter(t => t !== id && (['bass', 'chords', 'lead'].includes(P.tr[t].k) || Y.lib.tune(P.tr[t].snd))), firm = P.order.some(t => t !== id && Y.lib.tune(P.tr[t].snd)); let what = null;
    if (!pitched.length) { const k = Math.round(m.key) % 12; if (P.key !== k) { P.key = k; what = 'tono'; } }
    if (!firm && !/melodia|arpegio/.test(m.r) && P.chords.join() !== m.ch.join()) { P.chords = [...m.ch]; what = what || 'acordes'; }
    return what;
  }
  // Monta las pistas de una escena sobre un proyecto
  function fill(P, S) {
    if (Y.oficio) return void Y.oficio.make(P, P.style, { key: P.key });
    P.nivel = true; P.bpm = S.bpm; P.swing = S.sw; P.hop = S.hop; P.rich = !S.plain; P.mac = { filter: 0, ...S.mac }; P.auto = true; chords(P, S); const pal = Y.producer?.PAL[P.style], RO = { kick: 'bombo', rhythm: 'bateria', bass: 'bajo', chords: 'acordes', lead: 'melodia', vox: 'voz' }; P.forma = forma(P);
    for (const [k, own, src] of S.tracks) { const r = src === 'pad' ? 'colchon' : src ? null : RO[k], snd = (r && Math.random() < 0.8 && pal?.[r]) || (k === 'loop' ? pal?.percu : null) || Y.lib.real(own); if (k === 'vox') { const q = Y.lib.singsIn(snd); if (q != null) P.key = q; } const id = add(P, k, snd, src); P.tr[id].y = 1; if (k !== 'loop') idea(P, id, S); } // y: puesto por el productor
    P.song = song(P, 'corta');
    Y.producer?.build(P, { fresh: true }); // y las capas que faltan
  }
  function create(style, keep) {
    const P = { v: 2, id: keep?.id || uid(), name: keep?.name || 'Sin título', style, bpm: 122, key: keep?.key ?? pick([5, 7, 9, 0, 2, 4]), swing: 0.57, rich: true, chords: [0, 0, 5, 7], mac: { filter: 0, space: 0.5, punch: 0.45 }, auto: false, order: [], tr: {}, song: [{ t: 'groove', bars: 8, on: {} }] };
    if (SCENES[style]) fill(P, SCENES[style]);
    return P;
  }
  // Canciones de la primera versión: seis pistas fijas
  function migrate(P) {
    Y.lib.renew(P);
    if (P.order) return P;
    P.v = 2; P.auto = true; P.order = ['kick', 'rhythm', 'bass', 'chords', 'lead', 'vox'].filter(t => P.tr[t]);
    for (const t of P.order) { P.tr[t].k = t; if (P.tr[t].snd === 'mio') P.tr[t].snd = 'u:vox'; }
    return P;
  }

  const SEC_HOP = { groove: 'Estrofa', drop: 'Estribillo', break: 'Puente' }, secName = (P, t, s) => s?.n || (P.hop && SEC_HOP[t]) || SEC[t];
  const SEC = { intro: 'Intro', groove: 'Groove', break: 'Break', subida: 'Subida', drop: 'Drop', outro: 'Outro' };
  // El papel de cada capa. Una canción seria tiene muchas, y cada una hace una sola cosa
  const ROLE = {
    bombo: 'Bombo', bateria: 'Batería', break: 'Break', percu: 'Percusión', textura: 'Textura', bajo: 'Bajo', sub: 'Capa del bajo', acordes: 'Acordes', colchon: 'Colchón',
    arpegio: 'Arpegio', melodia: 'Melodía', contra: 'Contestación', voz: 'Voz', coros: 'Coros', original: 'Canción original',
  };
  const roleOf = (P, id) => {
    const T = P.tr[id], k = T.k, s = T.snd, before = P.order.slice(0, P.order.indexOf(id)).filter(t => P.tr[t].k === k && !P.tr[t].role).length; if (T.role) return T.role;
    return k === 'kick' ? 'bombo' : k === 'rhythm' ? 'bateria' : k === 'loop' ? (Y.lib.tune(s) ? (Y.lib.tune(s).r === 'disco' ? 'acordes' : Y.lib.tune(s).r) : s === 'l:polvo' ? 'textura' : /^l:(br|t9|h[sq]|hse|tr[89]|rtro|jaz|lofi|bbap|rok)-/.test(s) ? 'break' : 'percu') : k === 'bass' ? (before ? 'sub' : 'bajo')
      : k === 'chords' ? (T.arp ? 'arpegio' : T.src === 'pad' ? 'colchon' : 'acordes') : k === 'lead' ? (before ? 'contra' : 'melodia') : before ? 'coros' : 'voz';
  };
  const ON = {
    intro: 'bombo bateria percu textura', groove: 'bombo bateria break percu textura bajo sub', break: 'break percu textura colchon acordes voz melodia', subida: 'bateria break percu colchon arpegio acordes voz coros',
    drop: Object.keys(ROLE).join(' '), outro: 'bombo bateria break percu textura bajo sub',
  };
  const mk = (P, t, bars, on = ON[t]) => {
    const L = on.split(' '), s = { t, bars, on: Object.fromEntries(P.order.map(id => [id, L.includes(roleOf(P, id))])) };
    if (P.order.length && !Object.values(s.on).some(Boolean)) for (const id of P.order) s.on[id] = P.tr[id].k !== 'kick' || P.order.length === 1; // nunca un hueco mudo
    return s;
  };
  // Algo entra o se va cada ocho compases; el gancho está desde el primer segundo
  const RIT = 'bombo bateria break bajo sub percu', FORM = {
    corta: [['intro', 8, 'voz percu textura bombo', 1], ['groove', 8, 'bombo bateria bajo sub percu textura coros'], ['groove', 8, RIT + ' textura acordes coros', 1], ['break', 8, 'voz colchon acordes textura arpegio'], ['subida', 8, 'voz coros bateria percu break colchon arpegio', 2],
      ['drop', 8, RIT + ' acordes voz coros'], ['drop', 8, RIT + ' acordes voz coros melodia colchon arpegio', 1], ['groove', 8, 'bombo bateria bajo sub percu textura melodia contra', 1], ['break', 8, 'voz colchon contra textura'], ['subida', 8, 'voz coros bateria break colchon arpegio contra', 2],
      ['drop', 8, RIT + ' acordes voz coros melodia arpegio'], ['drop', 8, ON.drop], ['outro', 8, 'bombo bateria percu break textura bajo sub coros']],
    club: [['intro', 16, 'bombo bateria percu textura'], ['groove', 8, 'bombo bateria bajo sub percu textura'], ['groove', 16, RIT + ' textura coros', 1], ['groove', 16, RIT + ' acordes coros', 1], ['break', 16, 'voz colchon acordes textura arpegio'], ['subida', 8, 'voz coros bateria percu break colchon arpegio', 2],
      ['drop', 16, RIT + ' acordes voz coros'], ['drop', 16, RIT + ' acordes voz coros melodia colchon arpegio', 1], ['groove', 16, 'bombo bateria bajo sub percu textura melodia contra', 1], ['break', 16, 'voz colchon contra textura'], ['subida', 8, 'voz coros bateria break colchon arpegio contra', 2],
      ['drop', 16, RIT + ' acordes voz coros melodia arpegio'], ['drop', 16, ON.drop], ['outro', 8, 'bombo bateria percu break textura bajo sub'], ['outro', 8, 'bombo bateria percu textura']],
  };
  // Hip hop: el sample solo, y luego estrofas de dieciséis y estribillos de ocho
  const BB = 'bombo bateria bajo acordes textura'; FORM.calle = [['intro', 4, 'acordes textura coros', 1], ['groove', 8, BB], ['groove', 8, BB + ' percu contra', 1], ['drop', 8, BB + ' percu sub melodia voz coros colchon', 1], ['groove', 8, BB + ' percu'], ['groove', 8, BB + ' percu contra arpegio', 1],
    ['drop', 8, BB + ' percu sub melodia voz coros colchon'], ['break', 4, 'acordes colchon melodia textura voz', 2], ['drop', 8, ON.drop], ['outro', 8, 'bombo bateria acordes textura contra']];
  // De lágrima: una guitarra sola, la voz encima, y la batería no entra hasta que ya duele
  const CA = 'acordes arpegio textura'; FORM.carta = [['intro', 8, CA], ['groove', 8, CA + ' melodia bajo'], ['groove', 8, CA + ' voz bajo bateria', 1], ['drop', 8, 'bombo bateria bajo acordes colchon voz melodia textura coros percu'], ['break', 8, 'acordes voz textura contra', 1], ['drop', 8, 'bombo bateria bajo acordes colchon voz melodia textura coros percu arpegio'], ['drop', 8, ON.drop], ['outro', 8, 'acordes melodia textura colchon']];
  // Remixes: la canción de verdad manda; primero se oye de lejos, luego la voz con ritmo nuevo, y el estribillo en el drop
  const RB = 'bombo bateria bajo percu voz'; FORM.remix = [['intro', 8, 'bombo bateria percu textura original', 1], ['groove', 8, RB + ' break'], ['groove', 8, RB + ' break sub acordes', 1], ['break', 8, 'voz original colchon textura'], ['subida', 4, 'bateria voz original arpegio', 2], ['drop', 8, 'bombo bateria bajo sub percu break acordes arpegio voz original melodia'], ['drop', 8, 'bombo bateria bajo sub percu break acordes arpegio colchon voz original melodia', 1],
    ['groove', 8, RB + ' break sub acordes', 1], ['break', 8, 'voz original colchon textura'], ['subida', 4, 'bateria voz original arpegio', 2], ['drop', 8, 'bombo bateria bajo sub percu break acordes arpegio voz original melodia'], ['drop', 8, 'bombo bateria bajo sub percu break acordes arpegio colchon voz original melodia'], ['outro', 8, 'bombo bateria percu bajo textura original']];
  // Cuando la canción enseña el estribillo enseguida, el remix también: voz sola, subida y adentro
  FORM.remixya = [['intro', 4, 'voz original', 2], ['drop', 8, RB + ' sub break acordes arpegio original'], ['groove', 8, RB + ' break sub acordes', 1], ['break', 8, 'voz original colchon'], ['subida', 4, 'bateria voz original arpegio', 2], ['drop', 8, RB + ' sub break acordes arpegio original'], ['drop', 8, RB + ' sub break acordes colchon original', 1],
    ['groove', 8, 'bombo bateria bajo percu voz', 1], ['break', 4, 'voz original colchon', 2], ['drop', 8, RB + ' sub break acordes arpegio original'], ['drop', 8, RB + ' sub break acordes colchon original'], ['outro', 8, 'bombo bateria percu bajo original']];
  // Para un vídeo: el estribillo entra ya, y en un minuto está todo dicho
  FORM.edit = [['intro', 2, 'voz original textura', 2], ['drop', 8, 'bombo bateria bajo sub percu break acordes arpegio voz original'], ['drop', 8, 'bombo bateria bajo sub percu break acordes arpegio colchon voz original melodia', 1], ['break', 4, 'voz original colchon textura', 2], ['drop', 8, 'bombo bateria bajo sub percu break acordes arpegio colchon voz original melodia'], ['outro', 2, 'bombo bateria bajo voz textura original']];
  FORM.remixcalle = [['intro', 4, 'original textura voz', 1], ['groove', 8, RB + ' break acordes'], ['groove', 8, RB + ' break acordes textura', 1], ['drop', 8, RB + ' sub break acordes colchon original', 1], ['groove', 8, RB + ' break acordes'], ['drop', 8, RB + ' sub break acordes colchon original', 1], ['break', 4, 'original voz colchon textura'], ['drop', 8, RB + ' sub break acordes colchon arpegio original'], ['outro', 4, 'bombo bateria original textura']];
  // Para plataformas: el gancho en los primeros segundos, estribillo antes de los treinta, y a los dos minutos y medio ya ha dicho todo
  const VI = 'bombo bateria break percu bajo sub acordes'; FORM.viral = [['intro', 4, 'voz melodia acordes textura', 2], ['drop', 8, VI + ' voz coros melodia'], ['groove', 8, 'bombo bateria percu bajo sub textura contra acordes', 1], ['break', 8, 'voz colchon acordes textura arpegio'], ['subida', 4, 'voz coros bateria percu colchon arpegio', 2],
    ['drop', 8, VI + ' voz coros melodia arpegio'], ['drop', 8, ON.drop, 1], ['break', 4, 'voz melodia colchon textura'], ['subida', 4, 'voz bateria percu colchon arpegio', 2], ['drop', 8, ON.drop], ['outro', 4, 'bombo bateria bajo acordes textura']];
  FORM.viralcalle = [['intro', 4, 'acordes melodia voz textura', 1], ['drop', 8, BB + ' percu break sub melodia voz coros', 1], ['groove', 8, BB + ' break contra'], ['drop', 4, BB + ' percu break sub melodia voz coros colchon', 2], ['groove', 8, BB + ' break percu arpegio', 1], ['drop', 8, BB + ' percu break sub melodia voz coros colchon'], ['break', 4, 'acordes colchon melodia voz textura', 2], ['drop', 8, ON.drop], ['outro', 4, 'bombo bateria acordes textura contra']];
  /* Maneras de contar una canción. [tipo, compases, quién suena, momento al acabar, { n nombre, fx cómo se sube, half medio tiempo, ch otros acordes }] */
  const T4 = 'bombo bateria bajo sub percu', TODO = RIT + ' acordes voz coros melodia arpegio', FORMAS = {
    clasica: ['Clásica', 'entra, sube, cae, respira y vuelve a caer', 'casa', FORM.corta],
    cancion: ['Canción', 'estrofa, estribillo, puente: la voz cuenta algo', 'casa', [['intro', 4, 'voz acordes textura', 0, { n: 'Gancho' }], ['groove', 16, T4 + ' voz acordes', 0, { n: 'Estrofa' }], ['subida', 4, 'voz colchon acordes percu coros', 2, { n: 'Antes', fx: 'aire' }], ['drop', 16, RIT + ' acordes voz coros melodia', 1, { n: 'Estribillo' }], ['groove', 16, T4 + ' voz contra acordes', 0, { n: 'Estrofa 2' }], ['subida', 4, 'voz colchon arpegio coros', 2, { n: 'Antes', fx: 'palmas' }], ['drop', 8, RIT + ' acordes voz coros arpegio', 0, { n: 'Estribillo' }], ['break', 8, 'acordes colchon melodia contra', 1, { n: 'Puente' }], ['drop', 16, ON.drop, 0, { n: 'Último estribillo' }], ['outro', 4, 'voz acordes colchon', 0, { n: 'Final' }]]],
    directa: ['Directa', 'empieza ya arriba y no pide permiso', 'casa', [['drop', 8, RIT + ' acordes voz'], ['groove', 8, T4 + ' voz', 0, { n: 'A lo seco' }], ['drop', 8, RIT + ' acordes voz coros melodia', 1], ['break', 4, 'voz bajo', 2, { n: 'Voz y bajo' }], ['drop', 16, RIT + ' acordes voz coros arpegio', 1], ['groove', 8, 'bombo percu bajo melodia', 0, { n: 'Hueco' }], ['break', 8, 'voz colchon acordes', 2], ['drop', 16, ON.drop], ['outro', 4, 'bombo bateria bajo acordes']]],
    capas: ['Capa a capa', 'nada cae: todo crece hasta que te das cuenta', 'casa', [['intro', 8, 'bombo percu voz'], ['groove', 8, 'bombo percu bajo coros'], ['groove', 8, T4], ['groove', 8, T4 + ' acordes'], ['groove', 8, T4 + ' break acordes coros'], ['groove', 8, T4 + ' break acordes coros arpegio', 1], ['drop', 16, RIT + ' acordes melodia arpegio coros'], ['break', 8, 'voz acordes', 2, { n: 'Se queda sola' }], ['drop', 16, ON.drop, 0, { n: 'Todo a la vez' }], ['groove', 8, T4 + ' arpegio'], ['outro', 8, 'bombo percu arpegio']]],
    alreves: ['Del revés', 'primero la emoción, a solas; luego el ritmo', 'casa', [['break', 8, 'voz acordes', 0, { n: 'A solas' }], ['break', 8, 'voz acordes colchon arpegio coros', 2, { n: 'Se llena' }], ['drop', 16, RIT + ' acordes voz coros'], ['groove', 8, T4, 1, { n: 'Solo ritmo' }], ['groove', 8, T4 + ' melodia contra acordes'], ['break', 8, 'melodia colchon', 2, { n: 'Respira' }], ['drop', 16, ON.drop], ['outro', 8, 'voz acordes', 0, { n: 'A solas otra vez' }]]],
    dosmundos: ['Dos canciones en una', 'a mitad cambian los acordes y es otro sitio', 'casa', [['intro', 8, 'bombo bateria percu voz'], ['groove', 8, T4 + ' acordes'], ['drop', 16, RIT + ' acordes voz coros', 1], ['break', 8, 'acordes colchon melodia', 0, { n: 'La puerta', ch: 1 }], ['subida', 4, 'acordes percu arpegio coros', 2, { ch: 1, fx: 'barrido' }], ['drop', 16, RIT + ' acordes melodia arpegio coros', 0, { n: 'El otro lado', ch: 1 }], ['groove', 8, T4 + ' voz acordes', 1, { ch: 1 }], ['drop', 16, ON.drop, 0, { ch: 1 }], ['outro', 8, 'bombo percu acordes', 0, { ch: 1 }]]],
    pregunta: ['Pregunta y respuesta', 'uno pregunta, la pista contesta', 'casa', [['intro', 4, 'voz percu'], ['drop', 4, RIT + ' acordes melodia'], ['groove', 4, 'voz bateria percu', 0, { n: 'Pregunta' }], ['drop', 4, RIT + ' acordes melodia coros', 0, { n: 'Respuesta' }], ['groove', 4, 'voz bajo sub', 0, { n: 'Pregunta' }], ['drop', 8, RIT + ' acordes arpegio coros', 1, { n: 'Respuesta' }], ['break', 8, 'voz acordes colchon', 1], ['groove', 4, 'bombo percu voz', 0, { n: 'Pregunta' }], ['drop', 4, RIT + ' acordes melodia', 0, { n: 'Respuesta' }], ['groove', 4, 'bombo bajo contra', 2, { n: 'Pregunta' }], ['drop', 16, ON.drop, 0, { n: 'Todos a la vez' }], ['groove', 8, T4 + ' melodia'], ['drop', 8, TODO], ['outro', 4, 'voz percu']]],
    engano: ['Falso final', 'parece que se acaba… y no', 'casa', [['intro', 8, 'bombo bateria percu coros'], ['groove', 16, T4 + ' voz acordes', 1], ['drop', 16, RIT + ' acordes voz melodia', 1], ['groove', 8, T4 + ' contra'], ['outro', 4, 'acordes voz colchon', 'eco', { n: 'Se acaba' }], ['break', 4, 'voz', 'corte', { n: 'Silencio' }], ['drop', 16, ON.drop, 0, { n: 'No se acaba' }], ['drop', 8, TODO], ['outro', 8, 'bombo bateria bajo acordes']]],
    recarga: ['Rebobina', 'cae, la gente grita, se rebobina y cae otra vez', 'garage', [['intro', 8, 'voz bateria percu', 2], ['drop', 8, RIT + ' acordes voz', 'cinta'], ['break', 2, 'voz coros', 'corte', { n: '¡Otra vez!' }], ['drop', 16, RIT + ' acordes voz coros melodia', 1], ['groove', 16, T4 + ' voz acordes', 0, { n: 'Estrofa' }], ['break', 8, 'voz acordes colchon', 0], ['subida', 4, 'voz bateria percu coros', 2, { fx: 'palmas' }], ['drop', 8, RIT + ' acordes voz coros arpegio', 'cinta'], ['break', 2, 'voz coros', 'corte', { n: '¡Otra vez!' }], ['drop', 16, ON.drop], ['outro', 8, 'bombo bateria bajo percu']]],
    dub: ['Dub', 'las cosas se van al eco y vuelven', 'casa', [['intro', 8, 'bombo percu voz textura'], ['groove', 8, T4], ['groove', 4, 'bajo acordes', 'eco', { n: 'Al eco' }], ['groove', 16, T4 + ' acordes coros'], ['groove', 4, 'bombo voz', 'eco', { n: 'Al eco' }], ['drop', 16, RIT + ' acordes voz melodia', 1], ['break', 8, 'colchon voz bajo'], ['groove', 8, 'bombo bateria bajo sub voz acordes', 2, { n: 'Medio tiempo', half: 1 }], ['drop', 16, ON.drop, 1], ['outro', 8, 'bombo percu acordes']]],
    medio: ['A medias', 'en mitad del drop el ritmo se parte por dos', 'casa duro', [['intro', 8, 'bombo bateria percu melodia'], ['groove', 8, T4 + ' voz', 0], ['drop', 16, RIT + ' acordes melodia coros', 2], ['drop', 8, 'bombo bateria bajo sub acordes voz', 1, { n: 'A medias', half: 1 }], ['groove', 8, T4 + ' arpegio'], ['break', 8, 'voz acordes colchon'], ['subida', 4, 'voz percu arpegio coros', 2], ['drop', 8, 'bombo bateria bajo sub acordes voz melodia', 2, { n: 'A medias', half: 1 }], ['drop', 16, ON.drop, 0, { n: 'A toda' }], ['outro', 8, 'bombo bateria bajo percu']]],
    calle: ['De la calle', 'el sample, estrofas de dieciséis y estribillo', 'hop', FORM.calle],
    versos: ['Tres estrofas', 'la última, sin sample: solo ritmo y voz', 'hop', [['intro', 4, 'acordes textura', 1], ['groove', 16, BB + ' percu', 0], ['drop', 8, BB + ' percu sub melodia voz coros', 1], ['groove', 16, BB + ' break contra'], ['drop', 8, BB + ' percu sub melodia voz coros colchon', 1], ['groove', 8, 'bombo bateria bajo voz', 0, { n: 'Sin sample' }], ['groove', 8, BB + ' arpegio', 2], ['drop', 8, ON.drop], ['outro', 4, 'acordes melodia']]],
    cambio: ['Cambio de ritmo', 'a mitad se para la cinta y empieza otra', 'hop', [['intro', 4, 'acordes voz', 1], ['groove', 16, BB + ' percu'], ['drop', 8, BB + ' percu sub melodia voz coros', 0], ['groove', 8, BB + ' contra', 'cinta'], ['break', 4, 'acordes melodia', 'corte', { n: 'Otra cinta', ch: 1 }], ['drop', 8, BB + ' percu sub melodia colchon', 0, { n: 'La otra', ch: 1 }], ['groove', 16, BB + ' percu break arpegio', 1, { ch: 1 }], ['drop', 8, ON.drop, 0, { ch: 1 }], ['outro', 8, 'acordes bateria bombo contra', 0, { ch: 1 }]]],
    primero: ['Estribillo primero', 'el gancho abre, cierra y se queda', 'hop', [['drop', 8, BB + ' percu sub melodia voz coros', 1], ['groove', 16, BB + ' percu'], ['drop', 8, BB + ' percu sub melodia voz coros colchon'], ['groove', 16, BB + ' break contra', 1], ['break', 4, 'acordes voz colchon', 2], ['drop', 16, ON.drop], ['outro', 4, 'voz acordes']]],
    cinta: ['Cinta de ritmos', 'escenas cortas pegadas una tras otra', 'hop', [['intro', 2, 'voz', 'corte'], ['groove', 8, BB + ' voz', 'tarta'], ['drop', 8, BB + ' percu sub melodia'], ['break', 4, 'acordes contra', 'cinta'], ['groove', 8, 'bombo bateria bajo voz coros', 0, { n: 'Desnuda' }], ['drop', 8, BB + ' percu break sub melodia arpegio coros', 'reves'], ['groove', 8, BB + ' contra', 'corte', { ch: 1 }], ['drop', 8, ON.drop, 0, { ch: 1 }], ['outro', 4, 'acordes', 0, { ch: 1 }]]],
    mediodrill: ['A medias', 'el ritmo se parte y el grave ocupa toda la calle', 'drill', [['intro', 8, 'acordes melodia voz', 2], ['drop', 8, BB + ' percu melodia voz coros'], ['groove', 16, BB + ' percu voz', 0], ['drop', 8, BB + ' melodia coros', 2, { n: 'A medias', half: 1 }], ['groove', 8, BB + ' percu arpegio contra'], ['break', 4, 'acordes voz colchon', 2], ['drop', 16, ON.drop], ['outro', 4, 'acordes melodia']]],
    carta: ['Carta', 'la batería no entra hasta que ya duele', 'carta', FORM.carta],
    crece: ['Crece hasta romper', 'una sola subida, y al final se queda el piano', 'carta', [['intro', 8, 'acordes'], ['groove', 8, 'acordes voz'], ['groove', 8, 'acordes voz arpegio bajo'], ['groove', 8, 'acordes voz arpegio bajo contra bateria', 2], ['drop', 16, 'bombo bateria bajo acordes colchon voz melodia coros percu'], ['drop', 8, ON.drop, 'corte'], ['outro', 8, 'acordes voz', 0, { n: 'Solo el piano' }]]],
    desnuda: ['Desnuda', 'casi todo a solas; el ritmo, un minuto y nada más', 'carta', [['intro', 4, 'voz', 0], ['break', 8, 'acordes voz', 0, { n: 'Estrofa' }], ['break', 8, 'acordes voz colchon contra', 1, { n: 'Estrofa 2' }], ['drop', 16, 'bombo bateria bajo acordes colchon voz melodia coros'], ['break', 8, 'acordes melodia', 1, { n: 'Respira' }], ['drop', 8, ON.drop], ['outro', 8, 'acordes melodia']]],
  };
  // Las cortas, para que se pegue: tres maneras de llegar al estribillo antes de los quince segundos
  const VIRAL = [FORM.viral, [['drop', 8, VI + ' voz coros', 1], ['groove', 8, 'bombo bateria percu bajo sub voz', 0, { n: 'Estrofa' }], ['subida', 4, 'voz colchon arpegio coros', 2, { fx: 'aire' }], ['drop', 8, VI + ' voz coros melodia'], ['drop', 8, VI + ' voz melodia arpegio', 1], ['break', 8, 'voz acordes colchon', 2], ['drop', 16, ON.drop], ['outro', 4, 'voz acordes']], [['intro', 4, 'voz', 2, { n: 'Voz sola' }], ['drop', 8, VI + ' voz melodia'], ['groove', 4, 'voz bajo sub percu', 0, { n: 'Pregunta' }], ['drop', 4, VI + ' melodia coros', 0, { n: 'Respuesta' }], ['groove', 8, 'bombo bateria percu bajo sub acordes voz', 1, { n: 'Estrofa' }], ['break', 8, 'voz acordes arpegio', 2], ['drop', 8, VI + ' voz coros melodia'], ['drop', 8, ON.drop], ['outro', 4, 'voz acordes colchon']]];
  const sitio = P => (P.style === 'carta' ? 'carta' : P.style === 'bloque' ? 'drill' : P.hop ? 'hop' : /pirata|domingo|niebla/.test(P.style) ? 'garage' : P.style === 'fundicion' || P.style === 'baile' ? 'duro' : 'casa');
  const formas = P => { const s = sitio(P), ok = { drill: /drill|hop/, garage: /garage|casa/, duro: /duro|casa/ }[s] || new RegExp(s); return Object.keys(FORMAS).filter(k => ok.test(FORMAS[k][2])); };
  const usadas = [], forma = P => { const L = formas(P), rest = L.filter(k => !usadas.includes(k)), k = pick(rest.length ? rest : L); usadas.push(k); if (usadas.length > 6) usadas.shift(); return k; }; // la próxima canción no se cuenta igual que las últimas
  // Cómo se pasa de una sección a la siguiente
  const MOM = { corte: ['Silencio', 'todo calla un instante'], cinta: ['Frenazo de cinta', 'la canción se hunde como un plato parado'], tarta: ['Disco rayado', 'se atasca, cada vez más corto'], eco: ['Eco al vacío', 'el último golpe se va lejos'], reves: ['Voz del revés', 'la frase que viene, aspirada hacia atrás'], falso: ['Falsa entrada', 'parece que cae… y solo queda la voz'], agua: ['Bajo el agua', 'se tapa todo y se abre de golpe'] };
  const TO = { 1: ['cinta', 'eco', 'reves', 'agua'], 2: ['corte', 'falso', 'tarta', 'corte'] };
  function song(P, kind) {
    const my = /^(corta|calle|carta)$/.test(kind) && P.forma && formas(P).includes(P.forma) ? FORMAS[P.forma][3] : kind === 'viral' && !P.hop && P.style !== 'carta' ? pick(VIRAL) : FORMAS[kind]?.[3];
    const own = SCENES[P.style]?.form; if (own && /^(corta|club|viral)$/.test(kind)) kind = own; if (P.hop && (kind === 'corta' || kind === 'club')) kind = 'calle'; if (P.hop && /^(remix|viral)$/.test(kind)) kind += 'calle';
    const last = {}, mom = n => { const L = (P.hop ? ['corte', 'tarta', 'cinta', 'reves', 'corte'] : TO[n]).filter(x => x !== last[n]); return (last[n] = pick(L)); };
    const vs = P.order.find(t => /^v:/.test(P.tr[t].snd) && Y.canto.stanzas(P.tr[t].let).verse.length); // quien canta letra canta también las estrofas, y ahí la melodía se calla
    let L = my || FORM[kind]; if (/^viral/.test(kind) && P.bpm > 132) { const i = L.findLastIndex(x => x[0] === 'break'); L = [...L.slice(0, i), L.find(x => x[0] === 'groove'), L.find(x => x[0] === 'drop'), ...L.slice(i)]; } // a esta velocidad se haría corta
    const firm = P.order.some(t => Y.lib.tune(P.tr[t].snd) || P.tr[t].snd[0] === 'p'), alt = SCENES[P.style]?.prog || [], two = !firm && L.some(x => x[4]?.ch) ? [...pick(alt.filter(c => c.join() !== P.chords.join()).concat([[P.chords[2], P.chords[3], P.chords[0], P.chords[1]]]))] : null, UP = shuf(P.hop ? ['nada'] : ['aire', 'barrido', 'palmas', 'nada', 'rollo']); let up = 0;
    return L.map(([t, bars, on, m, x = {}]) => { if (x.half) on = on.replace(/\b(break|percu)\b/g, ''); const s = { ...mk(P, t, bars, on), ...(m && P.auto ? { m: typeof m === 'string' ? m : mom(m) } : {}), ...(x.n ? { n: x.n } : {}), ...(x.half ? { half: 1 } : {}), ...(two && x.ch ? { ch: [...two] } : {}) }; if (t === 'subida') s.fx = x.fx || UP[up++ % UP.length]; if (vs && t === 'groove') { s.on[vs] = true; for (const x of P.order) if (/melodia|coros/.test(roleOf(P, x)) && x !== vs) s.on[x] = false; } return s; });
  }

  // Tono de fábrica, en dB por banda (Y.export.CORTES): lo que le falta a cada sitio para sonar como un disco. Lo mide tools/tono.js
  const TONO = {
    jersey: [-0.1, 0, 1.3, 1.3, 0.4, -0.4, -1.6, -1.7, -1.4, -0.9, -0.3, -0.2, 0],
    azotea: [0, 0, 1.4, 1.6, 0, -0.6, -1.6, -0.8, 0, 1.2, 2.7, 2.7, 0],
    chicago: [-1.5, -0.1, 2.3, 2, 0.5, 0, -1.3, -1.3, -0.8, 0, 1.3, 2.5, 0],
    detroit: [-2.7, 0, 1.5, 0.4, -1.5, -1.6, -1.3, -0.2, 0, 0, 0, 0, 0],
    rimini: [-0.1, 0, 2.3, 1.8, 0, -1.7, -2.7, -2.7, -1.3, 0, 0.2, 0, 0],
    pirata: [0, 2.4, 0.6, 0, -1.4, -2.4, -2.5, -2.4, -1.2, 0, 0.6, 0, 0],
    sheffield: [-2.7, -0.2, 1.1, 0.8, 0.3, 0, -0.7, 0, 0.9, 0.7, 0.5, 0.8, 0],
    niebla: [-2.7, -0.7, 1.4, 1.7, 0.8, 0, 0, 0, -0.7, -0.9, 0, 0.7, 0],
    domingo: [-1.6, -0.4, 1.4, 1.3, 0, -0.4, -0.6, -1.4, -0.8, 0, 0, -0.9, 0],
    filtro: [-1.4, -0.2, 0.6, 0.9, 0.2, 0, -0.9, -2.3, -2.3, -0.8, 0, 0.5, 0],
    escalera: [0, 2.7, 2.6, 0, -1.7, -2.7, -2.7, -2, -2.2, -2.3, -2.7, -2.3, 0],
    tienda: [0, 1.5, 0.6, 0.1, -0.3, -0.8, -1, -1.4, -2.7, -2.7, -2.7, -2.5, 0],
    mascara: [0, 1.3, 0.9, 0, -0.5, -2.3, -2.7, -2.7, -2.3, -2, -1.8, -1.6, 0],
    parque: [-2.7, -0.3, 2.7, 2.7, 2.7, 2.7, 0.8, -0.5, -0.6, 0, 0.6, 0, 0],
    bloque: [0, 0.8, 1.4, 0.8, 0, -0.9, -1.4, -0.4, 0, 0.5, 2, 0, 0],
    buhardilla: [0, 2.2, 0.5, 0, -0.7, -2.7, -2, -1.7, -1.8, -1.8, -2.7, -2.7, 0],
    carta: [0, 1.4, 1.4, 2, -0.5, -2.7, -2.4, -0.3, 1.3, 1.4, 1.8, 1.9, 0],
    fundicion: [-2.3, -0.2, 2.3, 2, 0.4, 0, 0, -1.6, -1.9, -0.6, 0.2, 0, 0],
    baile: [0, 2.3, 0.9, 0, -0.2, -0.5, -0.2, 0, 0.9, 2.3, 2.4, 0.1, 0],
  }; for (const k in TONO) SCENES[k].eq = TONO[k];

  Y.data = { SCENES, NOTES, noteName, DEG, INFO, KINDS, DRUM, SEC, secName, FORM, FORMAS, formas, forma, nuevas, parte, frase, shuf, chordName, voicings, voz, MAX: 34, bassMidi, leadMidi, idea, chords, create, add, follow, fill, migrate, song, section: mk, uid, ROLE, roleOf, MOM, PENTA, parseNotes, parseHits, slides, sing, pick, scene, PAD, CHOP, tones: (P, d) => RICH[d][1].map(i => (d + i) % 12) };
})();
