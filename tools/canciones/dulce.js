/* Hip hop, 88. De "You're Sweet" (The Falconaires, años 70): cuatro compases de saxos cortados en dieciséis y vueltos a montar en otro orden, un semitono abajo.
   Mi menor 7, Si menor 7, Mi menor 7, La 9. En la estrofa el sample va filtrado y manda el contrabajo; en el gancho se abre. */
Y.taller.LISTA.dulce = () => {
  const o = new Y.taller.Obra({ name: 'Lunes de barrio', bpm: 88, key: 4, men: 1, swing: .62, lufs: -10.5 }), K = (id) => ({ t: 'k', id }), t0 = Y.taller.T0['ds.sw1'];
  const pts = [1.72, 2.22, 2.46, 2.92, 3.58, 4.16, 4.96, 5.86, 6.36, 7, 7.31, 7.8, 8.01, 8.47, 9.15, 9.42, 10.3].map((t) => +(t - t0).toFixed(3)), pd = {}; for (let i = 0; i < 16; i++) pd[i] = [0, -1];
  const cor = (src) => ({ t: 'cor', src, pts, pd, gate: 1 });
  o.pista('bom', 'Bombo', K('vin'), 0, -14, { fx: { sp: .4, lo: 2, hi: -2 } }).pista('bo2', 'Bombo, la madera', K('jre'), 0, -23, { fx: { hp: 60, sp: .3 } })
    .pista('caj', 'Caja', K('h90'), 1, -17.5, { fx: { sp: .4, hp: 120 } }).pista('ca2', 'Caja de jazz encima', K('jre'), 1, -22, { fx: { hp: 200, sp: .35, rv: .14, rt: 'cuarto' } }).pista('aro', 'Aro', K('jre'), 1, -30, { fx: { hp: 300, sp: .3 }, pan: -.15 })
    .pista('hat', 'Charles', K('dus'), 2, -28.5, { fx: { hp: 350, sp: .3 }, pan: .3 }).pista('hab', 'Charles abierto', K('jre'), 2, -31, { fx: { hp: 400, sp: .3 }, pan: .12 }).pista('sha', 'Maracas', null, 3, -34, { fx: { hp: 1200 }, pan: -.4 })
    .pista('brk', 'Break de vinilo por debajo', null, 1, -28.5, { fx: { hp: 380, sp: .55, wi: 1.4 } })
    .pista('baj', 'Contrabajo', { t: 'i', id: 'con' }, 7, -19, { fx: { lo: 4, co: .35, sp: .25, i: { r: .1 } } }).pista('sub', 'Suelo del bajo', { t: 'i', id: 'mbs' }, 7, -23, { fx: { fil: -.88, i: { r: .08, a: .006 } } })
    .pista('sax', 'Saxos troceados', cor('ds.sw1'), 9, -20.5, { fx: { sp: .45, hp: 200, mi: -3, wi: 1.3, rv: .2, rt: 'cuarto' } }).pista('ban', 'La banda entera, bajita', cor('ds.sw1'), 9, -27, { fx: { sp: .75, fil: -.35, wi: 1.2, rv: .3, rt: 'cuarto' } })
    .pista('fil', 'Saxos filtrados', cor('ds.sw1'), 9, -23.5, { fx: { sp: .5, fil: -.72, wi: .3, dr: .15 } })
    .pista('tro', 'Trompeta con sordina', { t: 'i', id: 'tps' }, 10, -26, { fx: { sp: .3, hp: 250, rv: .3, rt: 'cuarto', de: .12, i: { a: .03, r: .25 } }, pan: .2 })
    .pista('vin', 'Aguja', null, 11, -38, { fx: { hp: 180 } }).pista('scr', 'Scratch', null, 8, -25, { fx: { hp: 250, sp: .3 }, pan: -.1 });
  o.gol('bom', 'a', { 'Bombo 2': 'X.....x...X..x..X..x......X.....' }).gol('bom', 'b', { 'Bombo 2': 'X.....x...X..x..X..x..x...X...o.' }).gol('bo2', 'a', { 'Bombo 1': 'x.........x.....x.........x.....' });
  o.gol('caj', 'a', { 'Caja 1': '....X.......X......,X.......X...' }).gol('caj', 'b', { 'Caja 1': '....X.......X..,...,X.......X.xx' }).gol('caj', 'c', { 'Caja 1': '............X.X.' }).gol('ca2', 'a', { 'Caja 2': ['....x.......x.......x.......x...', 7], 'Caja floja': '.,.....-.,......,-........-....,' }).gol('aro', 'a', { Aro: '...x......x..x..' });
  o.gol('hat', 'a', { 'Charles 1': 'x.o.x.o.x.o.x.o,x.o.x.o,x.o.x.o.' }).gol('hat', 'b', { 'Charles 1': 'x.o.x.o,x.o.x..,x.o.x.o.x.o.....' }).gol('hab', 'a', { 'Medio abierto': '..............................x.' }).buc('sha', 'a', 'pl.perc8', 1).buc('brk', 'a', 'db.bate3', 1);
  o.not('baj', 'a', 2, [[0, 28, 4.6, .95], [6, 28, 1.6, .65], [8, 35, 2.6, .85], [11, 38, 1, .6], [12, 40, 2.4, .8], [15, 35, 1, .5], [16, 28, 4.6, .95], [21, 28, 1, .5], [22, 31, 1.8, .75], [24, 33, 4, .9], [28, 37, 1.6, .7], [30, 35, 1.6, .7]]);
  o.not('baj', 'b', 2, [[0, 28, 5, .95], [6, 31, 1.5, .7], [8, 35, 3, .85], [12, 40, 1.4, .75], [14, 38, 1.6, .7], [16, 28, 5, .95], [22, 26, 1.6, .7], [24, 33, 3, .9], [27, 33, 1, .55], [28, 32, 1.8, .75], [30, 31, 1.6, .75]]);
  o.not('sub', 'a', 2, [[0, 28, 4.6, .9], [8, 35, 2.6, .8], [12, 28, 2.4, .75], [16, 28, 4.6, .9], [24, 33, 4, .85]]);
  const R = { a: [[0, 7, 4], [4, 7, 2, .8], [6, 9, 2], [8, 10, 3], [11, 11, 1], [12, 12, 3], [15, 13, 1, .85], [16, 7, 3], [19, 2, 3], [22, 9, 2], [24, 5, 5], [29, 6, 3]], b: [[0, 7, 3], [3, 7, 3, .85], [6, 9, 2], [8, 0, 3], [11, 1, 1], [12, 2, 3], [15, 3, 1], [16, 12, 3], [19, 12, 3, .85], [22, 14, 2], [24, 15, 5], [29, 15, 3, .8]], c: [[0, 7, 6], [8, 10, 4], [16, 7, 6], [24, 5, 6]] };
  for (const id of ['sax', 'ban', 'fil']) for (const v of 'abc') o.cor(id, v, 2, R[v]);
  o.not('tro', 'a', 4, [[6, 74, 3, .6], [9, 71, 9, .7], [38, 73, 3, .55], [41, 76, 4, .65], [45, 71, 11, .6]]).not('tro', 'b', 4, [[30, 66, 2, .55], [32, 67, 3, .6], [35, 71, 10, .65], [56, 73, 7, .55]]);
  o.sue('vin', 'a', 4, [[0, 'hh.text1', { fi: .3, fo: .4 }], [30, 'hh.text2', { fi: .3, fo: .4 }]]).sue('scr', 'a', 2, [[28, 'he.efec2'], [30, 'he.efec1']]).sue('scr', 'b', 4, [[26, 'he.efec1'], [28, 'he.efec1'], [58, 'he.efec3']]);
  return o.monta([
    ['Aguja y saxos', 4, { vin: 'a', ban: 'a', fil: 'a' }],
    ['Gancho', 8, { vin: 'a', sax: 'aaab', ban: 'aaab', bom: 'aaab', bo2: 'a', caj: 'aaab', ca2: 'a', hat: 'aab', hab: 'a', brk: 'a', baj: 'ab', sub: 'a', scr: '--/////a' }],
    ['Estrofa', 16, { vin: 'a', fil: 'aaab', bom: 'aaab', bo2: 'a', caj: 'aaab', ca2: 'a', hat: 'ab', baj: 'ab', sub: 'a', tro: '////b//b' }],
    ['Gancho', 8, { vin: 'a', sax: 'aaab', ban: 'aaab', bom: 'aaab', bo2: 'a', caj: 'aaab', ca2: 'a', hat: 'a', hab: 'a', sha: 'a', brk: 'a', baj: 'ab', sub: 'a', tro: 'a' }],
    ['Sin batería', 4, { vin: 'a', sax: 'c', baj: 'a', aro: 'a', scr: '/a' }],
    ['Estrofa 2', 16, { vin: 'a', fil: '//ababab', bom: 'aaab', bo2: 'a', caj: 'aaab', ca2: 'a', hat: 'ab', aro: '--------aaaaaaaa', brk: '//a', baj: 'ab', sub: 'a', tro: '//////b' }],
    ['Gancho', 12, { vin: 'a', sax: 'aaabab', ban: 'aaab', bom: 'aaab', bo2: 'a', caj: 'aaab', ca2: 'a', hat: 'a', hab: 'a', sha: 'a', brk: 'a', baj: 'ab', sub: 'a', tro: 'a//a', scr: '///ba' }],
    ['Se apaga', 4, { vin: 'a', ban: 'c', fil: 'c', baj: 'a' }],
  ]);
};
