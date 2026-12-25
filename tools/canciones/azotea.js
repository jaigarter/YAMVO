/* Hip hop, 92. De "Small Talk" (banda de jazz de la Fuerza Aérea de EE. UU., años 70): la intro de contrabajo y rhodes, cuatro semitonos más grave.
   Re menor 9 sobre Sol pasa a Si bemol menor 9 sobre Mi bemol. El bajo se vuelve a tocar con otro contrabajo, mucho más gordo. */
Y.taller.LISTA.azotea = () => {
  const o = new Y.taller.Obra({ name: 'Azotea en obras', bpm: 92, key: 3, men: 1, swing: .59, lufs: -10.5 }), K = (id) => ({ t: 'k', id });
  const pts = [6.66, 7.35, 7.87, 8.4, 8.98, 9.49, 9.88, 10.9, 11.59, 12, 12.42, 12.66, 13.28, 14.12, 15.15, 15.69, 16.26].map((t) => +(t - 6.65).toFixed(3)), pd = {}; for (let i = 0; i < 16; i++) pd[i] = [0, -4];
  const fl = [0, 1, 2, 3, 4, 5, 6, 7, 8], pf = Y.taller.PUL['ds.st4'];
  o.pista('bom', 'Bombo', K('h90'), 0, -14, { fx: { sp: .35, lo: 1.5 } }).pista('bo2', 'Bombo de madera', K('jre'), 0, -22, { fx: { hp: 55, sp: .3 } })
    .pista('caj', 'Caja', K('dus'), 1, -17.5, { fx: { sp: .4, hp: 110 } }).pista('ca2', 'Caja, el chasquido', K('jre'), 1, -23, { fx: { hp: 260, sp: .3, rv: .12, rt: 'cuarto' } })
    .pista('hat', 'Charles', K('jre'), 2, -28, { fx: { hp: 320, sp: .3 }, pan: .1 }).pista('rid', 'Ride', K('jre'), 2, -30, { fx: { hp: 400, sp: .35 }, pan: -.12 }).pista('shk', 'Pandereta', null, 3, -33, { fx: { hp: 900, sp: .3 }, pan: .18 })
    .pista('brk', 'Break de vinilo por debajo', null, 1, -29, { fx: { hp: 420, sp: .6 } })
    .pista('baj', 'Contrabajo', { t: 'i', id: 'con' }, 7, -19.5, { fx: { lo: 4, mi: -1, co: .35, sp: .25, i: { r: .09 } } }).pista('sub', 'Contrabajo, solo el suelo', { t: 'i', id: 'mbs' }, 7, -23.5, { fx: { fil: -.88, i: { r: .08, a: .006 } } })
    .pista('rho', 'Rhodes del disco, troceado', { t: 'cor', src: 'ds.st1', pts, pd, gate: 1 }, 5, -20, { fx: { sp: .45, hp: 150, hi: -1.5, wi: .5 } })
    .pista('dis', 'El disco tal cual', { t: 'cor', src: 'ds.st2', pts, pd, gate: 1 }, 5, -19, { fx: { sp: .6, wi: .3 } })
    .pista('fla', 'Flauta del disco', { t: 'cor', src: 'ds.st4', pts: [0, 2, 4, 6, 8].map((i) => pf[i]), pd: { 0: [0, -4], 1: [0, -4], 2: [0, -4], 3: [0, -4] }, gate: 1 }, 9, -19.5, { fx: { sp: .45, hp: 170, wi: .5 } })
    .pista('vib', 'Vibráfono', { t: 'i', id: 'vib' }, 10, -25.5, { fx: { sp: .3, rv: .22, rt: 'cuarto', hp: 200 }, pan: -.22 })
    .pista('vin', 'Aguja', null, 11, -39, { fx: { hp: 200 } }).pista('scr', 'Scratch', null, 8, -25, { fx: { hp: 250, sp: .3 }, pan: .12 });
  o.gol('bom', 'a', { 'Bombo 1': 'X.....,x..X.....X......x..x.....' }).gol('bom', 'b', { 'Bombo 1': 'X.....,x..X.....X..x...x..X....,' }).gol('bom', 'c', { 'Bombo 1': 'X...............' });
  o.gol('bo2', 'a', { 'Bombo 1': 'x......o..x.....x......o..x.....' }).gol('caj', 'a', { 'Caja 2': '....X.......X..,....X..,....X...' }).gol('caj', 'b', { 'Caja 2': '....X.......X..,....X..,.,..X.oo' });
  o.gol('ca2', 'a', { 'Caja 1': ['....x.......x.......x.......x...', 6], 'Caja floja': '.......,.-............,..-......' }).gol('hat', 'a', { 'Charles 1': 'x.-.x.o,x.-.x.-.x.-,x.o.x.-.x...', 'Medio abierto': '..............................o.' }).gol('hat', 'b', { 'Charles 1': 'x.-.x.-.x.-.x.-.' });
  o.gol('rid', 'a', { Ride: 'x...o..-x...o.-.' }).buc('shk', 'a', 'ss.perc1', 2).buc('brk', 'a', 'vy.bate7', 2);
  // Mi♭ = 27, y al final de la vuelta baja por Si♭ como hacía el disco
  o.not('baj', 'a', 2, [[0, 27, 5, .95], [7, 27, 1.5, .6], [8, 39, 1.6, .7], [10, 34, 3, .85], [14, 37, 1.6, .75], [16, 27, 4.5, .95], [22, 30, 1.6, .7], [23, 32, 1.4, .7], [24, 34, 4, .9], [29, 33, 1, .55], [30, 34, 1.6, .7]]);
  o.not('baj', 'b', 2, [[0, 32, 5, .95], [7, 32, 1.4, .6], [10, 39, 2.6, .8], [14, 36, 1.6, .7], [16, 32, 4.5, .95], [22, 32, 1.4, .7], [24, 30, 3, .85], [28, 29, 1.8, .75], [30, 28, 1.6, .7]]);
  o.not('sub', 'a', 2, [[0, 27, 5, .9], [10, 34, 3, .8], [16, 27, 4.5, .9], [24, 34, 4, .85]]).not('sub', 'b', 2, [[0, 32, 5, .9], [10, 27, 2.6, .8], [16, 32, 4.5, .9], [24, 30, 3, .8], [28, 29, 3, .7]]);
  const R = { a: [[0, 7, 5], [6, 8, 2], [8, 9, 3], [11, 10, 2], [13, 11, 3, .8], [16, 7, 4], [20, 1, 3], [23, 2, 3], [26, 12, 6]], b: [[0, 14, 4], [4, 15, 3], [7, 2, 4], [11, 3, 5, .85], [16, 0, 5], [22, 12, 5], [27, 7, 2], [29, 7, 3]], c: [[0, 7, 6], [16, 7, 3], [19, 7, 3], [22, 12, 8]] };
  for (const v of 'abc') { o.cor('rho', v, 2, R[v]); o.cor('dis', v, 2, R[v]); } o.cor('dis', 'd', 2, [[0, 0, 4], [4, 1, 4], [8, 2, 4], [12, 3, 4], [16, 4, 4], [20, 5, 3], [23, 6, 9]]);
  o.cor('fla', 'a', 2, [[0, 0, 8], [8, 1, 8], [16, 2, 8], [24, 3, 8]]).cor('fla', 'b', 2, [[0, 1, 6], [6, 1, 2, .7], [8, 1, 8], [16, 2, 8], [24, 3, 5], [29, 3, 3, .75]]);
  o.not('vib', 'a', 4, [[22, [70, 73], 3, .55], [26, 77, 6, .6], [54, [68, 72], 3, .5], [57, 70, 7, .55]]).not('vib', 'b', 4, [[2, 77, 2, .55], [4, 75, 2, .5], [6, 73, 6, .6], [34, 80, 2, .5], [36, 77, 2, .5], [38, 75, 8, .55]]);
  o.sue('vin', 'a', 4, [[0, 'vy.text2', { fo: .4, fi: .2 }], [44, 'hh.text1', { fo: .4, fi: .2 }]]).sue('scr', 'a', 4, [[60, 'he.efec2'], [62, 'he.efec1']]).sue('scr', 'b', 4, [[28, 'he.efec1'], [60, 'he.efec3'], [63, 'he.efec1']]);
  return o.monta([
    ['Aguja', 4, { vin: 'a', dis: 'd' }],
    ['Entra el bombo', 4, { vin: 'a', dis: 'c', bom: 'a', hat: 'b', scr: 'a' }],
    ['Gancho', 8, { vin: 'a', rho: 'ab', bom: 'aaab', bo2: 'a', caj: 'aaab', ca2: 'a', hat: 'a', brk: 'a', baj: 'a', sub: 'a', vib: 'b' }],
    ['Estrofa', 16, { vin: 'a', rho: 'acab', bom: 'aaab', bo2: 'a', caj: 'aaab', ca2: 'a', hat: 'a', baj: 'a', sub: 'a', vib: '----a' }],
    ['Flauta', 8, { vin: 'a', fla: 'aaba', bom: 'aaab', bo2: 'a', caj: 'a', ca2: 'a', rid: 'a', shk: 'a', brk: 'a', baj: 'b', sub: 'b', scr: '----b' }],
    ['Se queda solo', 4, { vin: 'a', dis: 'd', baj: '/a' }],
    ['Estrofa 2', 16, { vin: 'a', rho: '//cacacab', bom: 'aaab', bo2: 'a', caj: 'aaab', ca2: 'a', hat: 'a', brk: '//a', baj: 'a', sub: 'a', vib: '--------b' }],
    ['Flauta', 8, { vin: 'a', fla: 'aaba', bom: 'aaab', bo2: 'a', caj: 'a', ca2: 'a', rid: 'a', shk: 'a', brk: 'a', baj: 'b', sub: 'b', scr: 'b' }],
    ['Gancho', 8, { vin: 'a', rho: 'ab', bom: 'aaab', bo2: 'a', caj: 'aaab', ca2: 'a', hat: 'a', rid: 'a', shk: 'a', brk: 'a', baj: 'a', sub: 'a', vib: 'ab' }],
    ['Se va', 4, { vin: 'a', dis: 'd' }],
  ]);
};
