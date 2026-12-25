/* Garage de cuatro bombos, 130, La menor. Un collage: tres discos distintos y una cantante cortados en trozos de menos de medio segundo, todos llevados al mismo acorde
   y tocados como si fueran un órgano. Fa mayor 7, Mi menor 7, La menor 9. */
Y.taller.LISTA.escalera = () => {
  const o = new Y.taller.Obra({ name: 'Portal con eco', bpm: 130, key: 9, men: 1, swing: .64, lufs: -9.3 }), K = (id) => ({ t: 'k', id }), smp = (src) => ({ t: 'smp', src, root: 60 });
  o.pista('bom', 'Bombo', K('nga'), 0, -14, { fx: { lo: 1, dr: .08 } }).pista('pal', 'Palmas, un pelo antes', K('nga'), 1, -22, { fx: { hp: 240, rv: .14, rt: 'cuarto' } }).pista('caj', 'Caja corta', K('909'), 1, -26, { fx: { hp: 200, sp: .4 } }).pista('fan', 'Cajas fantasma', K('nga'), 1, -32, { fx: { hp: 350, sp: .4 }, pan: .14 })
    .pista('abi', 'Charles abierto', K('909'), 2, -26, { fx: { hp: 500 }, pan: -.06 }).pista('cha', 'Charles cerrado', K('nga'), 2, -29.5, { fx: { hp: 800 }, pan: .16 }).pista('per', 'Percusión', K('nga'), 3, -31, { fx: { hp: 300, rv: .14, rt: 'cuarto' }, pan: -.28 })
    .pista('baj', 'Bajo con dedos', { t: 'i', id: 'ba3' }, 7, -20, { fx: { lo: 2, dr: .15, co: .4, pu: .2, i: { r: .05 } } }).pista('sub', 'Suelo del bajo', { t: 'i', id: 'mbs' }, 7, -23.5, { fx: { fil: -.88, pu: .3, i: { r: .06, a: .005 } } })
    .pista('c1', 'Corte 1: rhodes', smp('ds.ac1'), 5, -23, { fx: { hp: 200, sp: .4, pu: .15, i: { r: .03 } }, pan: -.12 }).pista('c2', 'Corte 2: orquesta', smp('ds.ac5'), 9, -24, { fx: { hp: 220, sp: .4, pu: .15, i: { r: .03 } }, pan: .18 }).pista('c3', 'Corte 3: saxos', smp('ds.ac3'), 10, -25, { fx: { hp: 220, sp: .4, pu: .15, i: { r: .03 } }, pan: -.24 })
    .pista('v1', 'Corte 4: voz', null, 8, -22, { fx: { hp: 260, sp: .25, co: .3, hi: 1, de: .12, rv: .1, rt: 'cuarto' }, pan: .06 }).pista('v2', 'Corte 5: otra voz', null, 8, -25, { fx: { hp: 320, sp: .25, co: .3, de: .15 }, pan: -.3 })
    .pista('voz', 'La frase entera', null, 8, -20.5, { fx: { hp: 170, co: .45, hi: 1.5, rv: .22, rt: 'capilla', de: .12 } }).pista('cue', 'Violines', { t: 'i', id: 'vln' }, 9, -28.5, { fx: { hp: 350, sp: .25, rv: .24, rt: 'capilla', pu: .25, i: { a: .06, r: .25 } } }).pista('pia', 'Piano', { t: 'i', id: 'pia' }, 4, -24.5, { fx: { hp: 260, sp: .4, co: .4, hi: 1.5, rv: .1, rt: 'cuarto', i: { r: .06 } }, pan: .1 });
  o.gol('bom', 'a', { 'Bombo 1': 'X...X...X...X...X...X...X.o.X...' }).gol('bom', 'b', { 'Bombo 1': 'X...X...X...X...X...X...X.o.X..o' }).gol('pal', 'a', { 'Palmas 1': ['....x.......x.......x.......X...', -6] }).gol('caj', 'a', { 'Caja 2': ['....x.......x.......x.......x...', -10] }).gol('fan', 'a', { 'Caja 3': '.......-.,.....-.......-..,..-..' });
  o.gol('abi', 'a', { Abierto: '..x...x...x...x...x...x...x...o.' }).gol('cha', 'a', { 'Charles 1': 'o..-o..,o..-o,..o..-o,.,o..-o..-' }).gol('per', 'a', { 'Perc 1': '...o......o.........o..o........', 'Perc 2': '......o......o............o..o..' });
  // el mismo acorde en cada disco: [rhodes, orquesta, saxos]
  const H = { F: [60, 64, 64], E: [62, 59, 59], A: [55, 64, 64] }, ta = [['F', 0], ['E', 16], ['A', 32], ['A', 48]], P1 = [[0, 1.2, .85], [6, 1, .7], [11, 1, .75]], P2 = [[3, 1, .8], [8, 1.2, .8], [14, 1, .7]], P3 = [[5, .8, .7], [10, .8, .75], [13, .8, .65]];
  [['c1', P1, 0], ['c2', P2, 1], ['c3', P3, 2]].forEach(([id, L, k]) => { o.not(id, 'a', 4, ta.flatMap(([c, i]) => L.map(([s, l, v]) => [s + i, H[c][k], l, v]))); });
  o.not('c1', 'b', 4, [[0, 60, 10, .8], [16, 62, 10, .8], [32, 55, 14, .8]]);
  const b = (r, i, q) => [[0, r, 1.4, .85], [3, r, .9, .6], [4, r + 12, 1, .7], [6, r, 1.2, .8], [10, r + 12, 1.1, .75], [11, r + 10, .9, .55], [14, q, 1.4, .75]].map(([s, ...x]) => [s + i, ...x]);
  o.not('baj', 'a', 4, [...b(29, 0, 31), ...b(28, 16, 31), ...b(33, 32, 36), ...b(33, 48, 31)]).not('sub', 'a', 4, [29, 28, 33, 33].flatMap((r, k) => [[0, r, 2.4, .85], [6, r, 3, .85]].map(([s, ...x]) => [s + k * 16, ...x])));
  o.sue('v1', 'a', 2, [[2, 'fv.voz201', { off: .47, len: .4 }], [5, 'fv.voz201', { off: .2, len: .35 }], [7, 'fv.voz201', { off: .87, len: .4 }], [12, 'fv.voz201', { off: .47, len: .35 }], [15, 'fv.voz201', { off: 1.05, len: .5 }], [18, 'fv.voz72', { off: .48, len: .4 }], [21, 'fv.voz72', { off: .95, len: .4 }], [25, 'fv.voz201', { off: .2, len: .35 }], [28, 'fv.voz201', { off: .47, len: .6 }]]);
  o.sue('v2', 'a', 2, [[4, 'fv.voz154', { off: .22, len: .3 }], [9, 'fv.voz154', { off: .78, len: .35 }], [20, 'fv.voz188', { off: 0, len: .35 }], [23, 'fv.voz154', { off: .22, len: .3 }], [30, 'fv.voz154', { off: .78, len: .4 }]]);
  o.sue('voz', 'a', 4, [[0, 'fv.voz201', { d: .47 }], [32, 'fv.voz72', { d: .36 }]]).sue('voz', 'b', 4, [[0, 'fv.voz201', { d: .47 }], [32, 'fv.voz188', { d: .46 }], [48, 'fv.voz154', { d: .29 }]]);
  o.not('cue', 'a', 4, [[0, [69, 76], 6, .7], [6, [72, 81], 9, .75], [16, [71, 79], 6, .7], [22, [74, 78], 9, .7], [32, [72, 79], 6, .7], [38, [76, 83], 12, .78], [52, [74, 81], 2, .6], [54, [72, 79], 9, .7]]);
  const PV = { F: [69, 72, 76, 81], E: [67, 71, 74, 79], A: [67, 72, 76, 83] }; o.not('pia', 'a', 4, ta.flatMap(([c, i]) => [[0, PV[c], 1.4, .82], [3, PV[c], 1, .65], [6, PV[c], 1.6, .85], [10, PV[c], 1, .62], [13, PV[c], 1.4, .78]].map(([s, ...x]) => [s + i, ...x])));
  o.au('c1', 'cut', [[0, .2], [15, .5], [100, .5]]).au('c2', 'cut', [[0, .2], [15, .5], [100, .5]]);
  const R = { bom: 'aaab', pal: 'a', caj: 'a', fan: 'a', abi: 'a', cha: 'a', per: 'a' }, CC = { c1: 'a', c2: 'a', c3: 'a' }, BB = { baj: 'a', sub: 'a' };
  return o.monta([
    ['Eco', 8, { bom: 'aaab', cha: 'a', c1: 'a', c2: '////a', per: '////a' }],
    ['Se arma', 8, { ...R, ...CC, abi: '////a', v2: '////a' }],
    ['Baja el bajo', 16, { ...R, ...CC, ...BB, v1: '////a', v2: 'a' }],
    ['La frase', 16, { ...R, ...CC, ...BB, voz: 'ab', v2: 'a', cue: '////////a' }],
    ['Rellano', 8, { c1: 'b', cue: 'a', voz: 'ab', cha: '////a', fan: '////a' }],
    ['Todo', 16, { ...R, ...CC, ...BB, v1: 'a', v2: 'a', pia: 'a', cue: '////a' }],
    ['Solo cortes', 8, { bom: 'aaab', pal: 'a', cha: 'a', ...CC, v1: 'a', v2: 'a' }],
    ['Todo, con la frase', 16, { ...R, ...CC, ...BB, voz: 'ab', v2: 'a', pia: '////a', cue: 'a' }],
    ['Fuera', 8, { bom: 'aaab', pal: 'a', cha: 'a', abi: 'a', per: 'a', c1: 'a', baj: 'a', sub: 'a' }],
  ]);
};
