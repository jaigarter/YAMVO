/* House simple, 125, Sol menor. Un solo acorde de rhodes sacado de "Small Talk" y movido entero de tono, como se hacía con un sampler:
   Sol menor 9, Mi bemol mayor 9, Re menor 9, Do menor 9. Bombo de 909, bajo redondo y una cantante. Nada más de lo necesario. */
Y.taller.LISTA.parque = () => {
  const o = new Y.taller.Obra({ name: 'Zapatos en el parqué', bpm: 125, key: 7, men: 1, swing: .6, lufs: -9.5 }), K = (id) => ({ t: 'k', id }), AC = { t: 'smp', src: 'ds.ac1', root: 60 };
  o.pista('bom', 'Bombo 909', K('909'), 0, -14, { fx: { lo: 1.5, dr: .08 } }).pista('pal', 'Palmas, un pelo antes', K('909'), 1, -22.5, { fx: { hp: 220, rv: .16, rt: 'cuarto' } }).pista('caj', 'Caja corta debajo', K('rho'), 1, -26, { fx: { hp: 180, sp: .3 } })
    .pista('fan', 'Cajas fantasma', K('909'), 1, -33, { fx: { hp: 350, sp: .4, rv: .1, rt: 'cuarto' }, pan: -.12 }).pista('abi', 'Charles abierto', K('909'), 2, -26, { fx: { hp: 500 }, pan: .06 }).pista('cha', 'Charles cerrado', K('rho'), 2, -30, { fx: { hp: 900, hi: -1 }, pan: .16 })
    .pista('sac', 'Agitador', K('rho'), 3, -34, { fx: { hp: 1500 }, pan: -.3 }).pista('per', 'Percusión de fondo', null, 3, -34, { fx: { hp: 300, sp: .5, rv: .12, rt: 'cuarto' }, pan: .28 })
    .pista('baj', 'Bajo redondo', { t: 'i', id: 'ba2' }, 7, -20, { fx: { lo: 1.5, dr: .15, co: .3, pu: .25, i: { r: .07, lp: .75 } } }).pista('sub', 'Suelo del bajo', { t: 'i', id: 'mbs' }, 7, -23.5, { fx: { fil: -.88, pu: .35, i: { r: .06, a: .005 } } })
    .pista('aco', 'Acorde del disco', AC, 5, -21, { fx: { hp: 170, sp: .35, dr: .1, de: .1, rv: .08, rt: 'cuarto', pu: .15, i: { r: .05 } } }).pista('ac2', 'El mismo acorde, lejos', AC, 5, -31, { fx: { hp: 400, de: .4, rv: .4, rt: 'capilla', i: { r: .25 } }, pan: -.3 })
    .pista('dx', 'Piano FM', { t: 'i', id: 'fm1' }, 4, -27, { fx: { hp: 250, rv: .25, rt: 'cuarto', de: .15, i: { r: .3 } }, pan: .22 }).pista('cue', 'Violines', { t: 'i', id: 'vln' }, 9, -31, { fx: { hp: 350, rv: .3, rt: 'capilla', pu: .3, i: { a: .25, r: .5 } } })
    .pista('voz', 'Voz', null, 8, -21, { fx: { hp: 170, co: .45, hi: 1.5, rv: .2, rt: 'capilla', de: .1 } }).pista('cor', 'Voz, segunda', null, 8, -26, { fx: { hp: 260, co: .3, rv: .35, rt: 'capilla', de: .15 }, pan: -.2 }).pista('tro', 'Voz troceada', null, 8, -25.5, { fx: { hp: 300, sp: .4, de: .22 }, pan: .15 });
  o.gol('bom', 'a', { 'Bombo 1': 'X...X...X...X...' }).gol('bom', 'b', { 'Bombo 1': 'X...X...X...X..o' }).gol('pal', 'a', { Palmas: ['....x.......x.......x.......X...', -5] }).gol('caj', 'a', { 'Caja 2': ['....x.......x.......x.......x...', -9] }).gol('fan', 'a', { 'Caja 3': '.......,..,......,.....,..-....,' });
  o.gol('abi', 'a', { Abierto: '..x...x...x...x.' }).gol('cha', 'a', { 'Charles 2': 'o,.,o,.-o..,o,.,o,.,o-.,o,.,o.-,' }).gol('sac', 'a', { Sacudir: '-,o,-,o,-,o,-,o,' }).buc('per', 'a', 'hp.perc7', 4);
  const A = { G: 65, E: 58, D: 60, C: 58 }, ri = (c, i) => [[0, A[c], 1.5, .8], [3, A[c], 1, .6], [6, A[c], 2.4, .88], [11, A[c], 1, .62], [14, A[c], 1.4, .78]].map(([s, ...r]) => [s + i, ...r]), rj = (c, i) => [[3, A[c], 1.2, .8], [6, A[c], 2.6, .88], [10, A[c], 1, .6], [13, A[c], 1.2, .75]].map(([s, ...r]) => [s + i, ...r]);
  o.not('aco', 'a', 4, [...ri('G', 0), ...rj('G', 16), ...ri('E', 32), ...rj('D', 48)]).not('aco', 'b', 4, [...ri('G', 0), ...rj('G', 16), ...ri('C', 32), ...rj('D', 48)]).not('aco', 'c', 4, [[0, 65, 4, .85], [32, 58, 4, .8], [48, 60, 4, .8]]).not('ac2', 'a', 4, [[14, 65, 2, .7], [45, 58, 2, .7], [61, 60, 2, .7]]);
  const b = (r, i, q) => [[2, r, 1.6, .9], [5, r, .8, .55], [6, r + 12, 1.1, .7], [10, r, 1.7, .9], [14, q, 1.5, .75]].map(([s, ...x]) => [s + i, ...x]);
  o.not('baj', 'a', 4, [...b(31, 0, 34), ...b(31, 16, 29), ...b(27, 32, 27), ...b(26, 48, 29)]).not('baj', 'b', 4, [...b(31, 0, 34), ...b(31, 16, 26), ...b(24, 32, 27), ...b(26, 48, 30)]);
  o.not('sub', 'a', 4, [31, 31, 27, 26].flatMap((r, k) => [[2 + k * 16, r, 2.4, .9], [10 + k * 16, r, 2.4, .9]])).not('sub', 'b', 4, [31, 31, 24, 26].flatMap((r, k) => [[2 + k * 16, r, 2.4, .9], [10 + k * 16, r, 2.4, .9]]));
  o.not('dx', 'a', 4, [[6, 74, 2, .6], [8, 77, 3, .7], [11, 74, 2, .55], [14, 72, 5, .65], [38, 70, 2, .6], [40, 74, 3, .65], [44, 72, 4, .6], [52, 69, 3, .6], [55, 72, 2, .55], [58, 74, 5, .65]]).not('cue', 'a', 4, [[0, [74, 81], 31, .6], [32, [74, 79], 15.5, .6], [48, [72, 77], 15.5, .6]]);
  o.sue('voz', 'a', 4, [[4, 'fv.voz226', { d: .17, v: 1.03, len: 12 }]]).sue('voz', 'b', 4, [[0, 'fv.voz128', { d: .32, len: 11 }]]).sue('voz', 'c', 4, [[0, 'fv.voz217', { d: .46 }], [32, 'fv.voz186', { d: .24 }]]).sue('cor', 'a', 4, [[0, 'fv.voz129', { d: .23, v: .97, len: 11 }]]).sue('cor', 'b', 4, [[32, 'fv.voz187', { d: .29, v: .97 }]]);
  o.sue('tro', 'a', 2, [[3, 'fv.voz226', { off: 1.41, len: .4 }], [6, 'fv.voz226', { off: .67, len: .45 }], [11, 'fv.voz226', { off: 1.41, len: .3 }], [14, 'fv.voz226', { off: 1.79, len: .5 }], [22, 'fv.voz226', { off: .67, len: .4 }], [27, 'fv.voz226', { off: 1.41, len: .4 }], [29, 'fv.voz226', { off: 2.2, len: .6 }]]);
  o.au('aco', 'cut', [[0, .2], [8, .24], [16, .5], [48, .5], [48.01, .3], [55.9, .5], [96, .5]]);
  const R = { bom: 'aaab', pal: 'a', caj: 'a', fan: 'a', abi: 'a', cha: 'a', sac: 'a' };
  return o.monta([
    ['Bombo', 8, { bom: 'aaab', cha: 'a', aco: '////a', sac: '////a', per: 'a' }],
    ['Acorde', 8, { ...R, abi: '////a', per: 'a', aco: 'ab', ac2: 'a' }],
    ['Bajo', 16, { ...R, per: 'a', aco: 'ab', baj: 'ab', sub: 'ab', tro: '////a//a', ac2: 'a' }],
    ['Voz', 16, { ...R, per: 'a', aco: 'ab', baj: 'ab', sub: 'ab', voz: 'acab', dx: '////a' }],
    ['Aire', 8, { aco: 'cb', cue: 'a', voz: 'ba', cor: 'a', cha: '////a', sac: 'a' }],
    ['Todo', 16, { ...R, per: 'a', aco: 'ab', baj: 'ab', sub: 'ab', voz: 'acab', cor: '/////b', cue: 'a', dx: '/////a', tro: '/a' }],
    ['Solo ritmo', 8, { ...R, per: 'a', baj: 'ab', sub: 'ab', tro: 'a', ac2: 'a' }],
    ['Todo otra vez', 16, { ...R, per: 'a', aco: 'ab', baj: 'ab', sub: 'ab', voz: 'babc', cor: 'a//////b', cue: 'a', dx: 'a' }],
    ['Salida', 8, { bom: 'aaab', pal: 'a', cha: 'a', abi: 'a', sac: 'a', per: 'a', aco: 'a', baj: 'a////', sub: 'a////' }],
  ]);
};
