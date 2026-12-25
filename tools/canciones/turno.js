/* Hip hop oscuro, 90. Un piano de pared grabado y pasado por la SP como si viniera de un disco, y encima los metales de "A Jazz Suite" (NORAD, años 60).
   Si menor, dos compases que no resuelven: Si menor, Sol, Fa sostenido con la novena bemol. */
Y.taller.LISTA.turno = () => {
  const o = new Y.taller.Obra({ name: 'Último metro', bpm: 90, key: 11, men: 1, swing: .57, lufs: -10.5 }), K = (id) => ({ t: 'k', id }), t0 = Y.taller.T0['ds.js1'], q = Y.taller.PUL['ds.js1'];
  const pts = [.5, 1.22, 1.78, 2.33, 2.86, 3.38, 3.92, 4.4, 5].map((t) => +(t - t0).toFixed(3)), pd = {}; for (let i = 0; i < 8; i++) pd[i] = [0, -1];
  o.pista('bom', 'Bombo', K('h90'), 0, -14, { fx: { sp: .45, lo: 1 } }).pista('bo2', 'Bombo, el golpe', K('dus'), 0, -21, { fx: { hp: 70, sp: .4 } })
    .pista('caj', 'Caja seca', K('dus'), 1, -17.5, { fx: { sp: .5, hp: 130, dr: .1 } }).pista('ca2', 'Caja, la cola', K('jre'), 1, -23, { fx: { hp: 300, sp: .4, rv: .2, rt: 'cuarto' } })
    .pista('hat', 'Charles', K('h90'), 2, -28, { fx: { hp: 400, sp: .3 }, pan: .08 }).pista('rid', 'Ride', K('jre'), 2, -31, { fx: { hp: 500, sp: .5 }, pan: -.12 })
    .pista('brk', 'Break de vinilo por debajo', null, 1, -29, { fx: { hp: 450, sp: .65 } })
    .pista('baj', 'Contrabajo', { t: 'i', id: 'con' }, 7, -19.5, { fx: { lo: 4, co: .4, sp: .3, i: { r: .08 } } }).pista('sub', 'Suelo del bajo', { t: 'i', id: 'mbs' }, 7, -22.5, { fx: { fil: -.88, i: { r: .08, a: .006 } } })
    .pista('pia', 'Piano de pared, muestreado', { t: 'i', id: 'par' }, 5, -20, { fx: { sp: .7, hp: 130, hi: -2, dr: .12, wi: .3, i: { r: .12 } } }).pista('pi2', 'La nota de arriba', { t: 'i', id: 'par' }, 5, -26, { fx: { sp: .65, hp: 300, wi: .3, rv: .18, rt: 'cuarto', i: { r: .3 } }, pan: .14 })
    .pista('chl', 'Chelos al fondo', { t: 'i', id: 'chl' }, 9, -29, { fx: { sp: .6, fil: -.3, wi: .5, rv: .2, rt: 'cuarto', i: { a: .12, r: .3 } } })
    .pista('met', 'Metales del disco', { t: 'cor', src: 'ds.js1', pts, pd, gate: 1 }, 10, -21.5, { fx: { sp: .5, hp: 200, wi: .4 } })
    .pista('vin', 'Aguja', null, 11, -38, { fx: { hp: 180 } }).pista('scr', 'Scratch', null, 8, -25, { fx: { hp: 250, sp: .3 } });
  o.gol('bom', 'a', { 'Bombo 1': 'X.x.......X.....X..x......X..x..' }).gol('bom', 'b', { 'Bombo 1': 'X.x.......X.....X..x....x.X.....' }).gol('bo2', 'a', { 'Bombo 2': 'x.o.......x.....x..o......x..o..' }).gol('caj', 'a', { 'Caja 3': '....X.......X.......X.......X...' }).gol('caj', 'b', { 'Caja 3': '....X.......X.......X..,.,..X..o' }).gol('caj', 'c', { 'Caja 3': '....X.......X.o.' });
  o.gol('ca2', 'a', { 'Caja 1': ['....x.......x...', 5] }).gol('hat', 'a', { 'Charles 1': 'x.x.o.x.x.x.o.x,' }).gol('hat', 'b', { 'Charles 1': 'x.x.o.x.x.x.o.xo' }).gol('rid', 'a', { Ride: 'x...x...x...x...' }).buc('brk', 'a', 'cd.bate1', 1);
  o.not('pia', 'a', 2, [[0, [47, 54, 59, 62], 3, .8], [3, [59, 62], 1.2, .6], [6, [54, 59, 66], 2, .72], [9, 61, 1, .6], [10, [59, 62], 3, .7], [16, [43, 55, 59, 62], 3, .8], [19, [59, 62], 1.2, .58], [22, [55, 59, 66], 2, .72], [24, [42, 54, 58, 64], 3, .8], [28, [55, 61], 1.4, .66], [30, [54, 58], 1.8, .6]]);
  o.not('pia', 'b', 2, [[0, [47, 54, 59, 62], 3, .8], [3, [59, 62], 1.2, .6], [6, [54, 59, 66], 2, .72], [9, 61, 1, .6], [10, [59, 62], 3, .7], [16, [40, 55, 59, 64], 3, .8], [19, [59, 64], 1.2, .58], [22, [55, 59, 67], 2, .72], [24, [42, 54, 58, 64], 6, .82]]);
  o.not('pi2', 'a', 4, [[12, 74, 4, .6], [28, 73, 4, .6], [44, 78, 2, .55], [46, 74, 3, .55], [60, 70, 4, .6]]).not('chl', 'a', 2, [[0, [47, 54], 15, .6], [16, [43, 50], 7.5, .6], [24, [42, 49], 7.5, .6]]);
  o.not('baj', 'a', 2, [[0, 35, 2, .9], [2, 35, 1.5, .6], [7, 33, 1, .6], [8, 35, 1.4, .75], [10, 30, 3.4, .85], [16, 31, 2.6, .92], [19, 31, 2, .7], [24, 30, 1.6, .85], [26, 30, 2.4, .85], [29, 34, 1, .6], [30, 33, 1.6, .7]]);
  o.not('sub', 'a', 2, [[0, 35, 4, .85], [10, 30, 4, .85], [16, 31, 5, .9], [24, 30, 5, .9]]);
  o.cor('met', 'a', 2, [[0, 0, 4], [4, 0, 2, .7], [6, 1, 3], [16, 3, 3], [19, 3, 3, .8]]).cor('met', 'b', 2, [[17, 1, 2, .7], [19, 5, 2, .8], [21, 6, 2, .95]]);
  o.sue('vin', 'a', 4, [[0, 'vy.text2', { fi: .3, fo: .4 }], [44, 'hh.text2', { fi: .3, fo: .4 }]]).sue('scr', 'a', 2, [[12, 'he.efec1'], [28, 'he.efec4']]);
  const D = { vin: 'a', bom: 'ab', bo2: 'a', caj: 'aaab', ca2: 'a', hat: 'aaab', baj: 'a', sub: 'a' };
  return o.monta([
    ['Andén vacío', 4, { vin: 'a', pia: 'a', chl: '/a' }],
    ['Estrofa', 16, { ...D, pia: 'aaab', pi2: '//aa', met: '///b///b' }],
    ['Gancho', 8, { ...D, pia: 'a', met: 'a', chl: 'a', rid: 'a', brk: 'a', scr: '/a' }],
    ['Sólo batería y bajo', 4, { ...D, brk: 'a', scr: '/a' }],
    ['Estrofa 2', 16, { ...D, pia: 'aaab', pi2: '////aa', chl: '////a', met: '///b///b' }],
    ['Gancho', 8, { ...D, pia: 'a', met: 'a', chl: 'a', rid: 'a', brk: 'a', pi2: 'a' }],
    ['Se para', 2, { vin: 'a', pia: 'a', chl: 'a' }],
    ['Último gancho', 8, { ...D, pia: 'ab', met: 'a', chl: 'a', rid: 'a', brk: 'a', pi2: 'a', scr: '/a' }],
    ['Se va el tren', 4, { vin: 'a', pia: 'a', baj: 'a' }],
  ]);
};
