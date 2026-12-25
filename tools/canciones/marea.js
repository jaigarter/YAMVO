/* Deep house, 121, Do menor. Rhodes de verdad, piano de cola con golpes cortos, bajo de órgano y un vibráfono que contesta a la voz. Dos compases por acorde:
   Do menor 9, Fa menor 9, La bemol mayor 7, Sol menor 7. */
Y.taller.LISTA.marea = () => {
  const o = new Y.taller.Obra({ name: 'Última línea, primer sol', bpm: 121, key: 0, men: 1, swing: .58, lufs: -9.5 }), K = (id) => ({ t: 'k', id });
  o.pista('bom', 'Bombo hondo', K('rho'), 0, -14, { fx: { lo: 1, dr: .06 } }).pista('pal', 'Palmas, un pelo antes', K('main'), 1, -23.5, { fx: { hp: 240, rv: .2, rt: 'cuarto' } }).pista('caj', 'Caja debajo', K('jak'), 1, -27, { fx: { hp: 180 } }).pista('aro', 'Aro', K('jak'), 1, -30, { fx: { hp: 300, rv: .15, rt: 'cuarto', de: .12 }, pan: -.24 })
    .pista('abi', 'Charles abierto', K('main'), 2, -26.5, { fx: { hp: 500, hi: -1 }, pan: .06 }).pista('cha', 'Charles cerrado', K('dha'), 2, -31, { fx: { hp: 900 }, pan: .18 }).pista('sac', 'Agitador', K('jak'), 3, -33, { fx: { hp: 1200 }, pan: -.3 }).pista('con', 'Percusión de mano', null, 3, -31, { fx: { hp: 160, sp: .3, rv: .16, rt: 'cuarto' }, pan: .3 })
    .pista('baj', 'Bajo de órgano', { t: 'i', id: 'obs' }, 7, -19.5, { fx: { lo: 1, dr: .1, co: .3, pu: .25, i: { r: .07, lp: .8 } } }).pista('sub', 'Suelo del bajo', { t: 'i', id: 'mbs' }, 7, -24, { fx: { fil: -.88, pu: .35, i: { r: .06, a: .005 } } })
    .pista('rho', 'Rhodes Suitcase', { t: 'i', id: 'sui' }, 5, -22, { fx: { hp: 150, dr: .12, wi: 1.2, rv: .15, rt: 'cuarto', pu: .2, i: { r: .3 } } }).pista('pia', 'Piano a golpes', { t: 'i', id: 'pia' }, 4, -23.5, { fx: { hp: 220, sp: .4, co: .4, hi: 1, rv: .12, rt: 'cuarto', de: .08, i: { r: .06 } }, pan: -.1 })
    .pista('org', 'Órgano al fondo', { t: 'i', id: 'or2' }, 4, -31, { fx: { hp: 250, fil: -.3, wi: 1.3, rv: .2, rt: 'capilla', pu: .35, i: { a: .05, r: .3 } } }).pista('vib', 'Vibráfono', { t: 'i', id: 'vib' }, 10, -25.5, { fx: { hp: 250, rv: .25, rt: 'capilla', de: .16 }, pan: .22 }).pista('chl', 'Chelos', { t: 'i', id: 'chl' }, 9, -30, { fx: { hp: 140, wi: 1.2, rv: .25, rt: 'capilla', pu: .3, i: { a: .3, r: .6 } } })
    .pista('voz', 'Voz', null, 8, -21, { fx: { hp: 170, co: .45, hi: 1.5, rv: .24, rt: 'capilla', de: .14 } }).pista('cor', 'Voz, eco y segunda', null, 8, -28, { fx: { hp: 350, rv: .5, rt: 'larga', de: .3 }, pan: -.25 });
  o.gol('bom', 'a', { 'Bombo 1': 'X...X...X...X...' }).gol('bom', 'b', { 'Bombo 1': 'X...X...X...X.o.' }).gol('pal', 'a', { 'Palmas 1': ['....x.......x.......x.......X...', -5] }).gol('caj', 'a', { 'Caja 2': ['....x.......x...', -8] }).gol('aro', 'a', { Aro: '...x..,...x..-.....x......x..x..' });
  o.gol('abi', 'a', { Abierto: '..x...x...x...x.' }).gol('cha', 'a', { 'Charles 1': 'o,.-o,.,o,.-o..,o,.,o,.-o,.,o.-,' }).gol('sac', 'a', { Sacudir: 'o,-,o,-,o,-,o,-,' }).buc('con', 'a', 'hp.perc13', 4);
  const V = { C: [58, 62, 63, 67], F: [56, 60, 63, 67], A: [55, 60, 63, 67], G: [53, 58, 62, 65] }, rr = (c, i) => [[0, V[c], 5, .72], [7, V[c].slice(1), 1.4, .5], [10, V[c], 4, .62], [19, V[c].slice(1), 1.6, .55], [22, V[c], 6, .66]].map(([s, ...x]) => [s + i, ...x]), pp = (c, i) => [[3, V[c].map((p) => p + 12), 1, .78], [6, V[c].map((p) => p + 12), 1.4, .85], [11, V[c].slice(1).map((p) => p + 12), 1, .62], [14, V[c].map((p) => p + 12), 1.2, .8], [22, V[c].map((p) => p + 12), 1.4, .82], [25, V[c].slice(1).map((p) => p + 12), 1, .62], [27, V[c].map((p) => p + 12), 1.2, .75]].map(([s, ...x]) => [s + i, ...x]), S8 = ['C', 'F', 'A', 'G'];
  o.not('rho', 'a', 8, S8.flatMap((c, k) => rr(c, k * 32))).not('rho', 'b', 8, S8.flatMap((c, k) => [[k * 32, V[c], 28, .66]])).not('pia', 'a', 8, S8.flatMap((c, k) => pp(c, k * 32))).not('org', 'a', 8, S8.flatMap((c, k) => [[k * 32, V[c].map((p) => p + 12), 31, .6]])).not('chl', 'a', 8, [[0, [48, 55], 31, .6], [32, [53, 60], 31, .6], [64, [56, 63], 31, .6], [96, [55, 62], 31, .6]]);
  const b = (r, i) => [[0, r, 1.3, .7], [3, r, 1.2, .85], [6, r + 12, 1.2, .7], [10, r, 2, .9], [14, r + 7, 1.2, .7], [19, r, 1.4, .85], [22, r, 1.2, .75], [26, r + 12, 1, .65], [27, r + 10, 1.2, .7], [30, r + 7, 1.4, .7]].map(([s, ...x]) => [s + i, ...x]);
  o.not('baj', 'a', 8, [...b(36, 0), ...b(29, 32), ...b(32, 64), ...b(31, 96)]).not('sub', 'a', 8, [36, 29, 32, 31].flatMap((r, k) => [[3, r, 2.2, .85], [10, r, 3, .9], [19, r, 3.4, .9]].map(([s, ...x]) => [s + k * 32, ...x])));
  o.not('vib', 'a', 8, [[20, 74, 2, .6], [22, 75, 2, .6], [24, 79, 6, .7], [52, 72, 2, .55], [54, 75, 7, .65], [84, 79, 2, .6], [86, 77, 2, .55], [88, 75, 7, .65], [116, 70, 2, .55], [118, 74, 2, .6], [120, 77, 6, .65]]).not('vib', 'b', 8, [[6, 79, 1.5, .6], [8, 82, 1.5, .65], [10, 79, 3, .7], [14, 75, 6, .6], [38, 80, 1.5, .6], [40, 79, 1.5, .6], [42, 75, 6, .65], [70, 75, 1.5, .55], [72, 79, 1.5, .6], [74, 84, 7, .7], [102, 82, 2, .6], [105, 79, 1.5, .55], [107, 77, 2, .55], [110, 74, 8, .6]]);
  o.sue('voz', 'a', 8, [[0, 'fv.voz46', { d: .21, v: 1.03 }], [32, 'fv.voz212', { d: .03 }], [64, 'fv.voz146', { d: .47 }], [80, 'fv.voz150', { d: .46 }], [96, 'fv.voz212', { d: .03 }]]).sue('voz', 'b', 8, [[0, 'fv.voz123', { d: .41 }], [32, 'fv.voz121', { d: .21 }], [64, 'fv.voz123', { d: .41 }], [96, 'fv.voz152', { d: .25 }]]).sue('cor', 'a', 8, [[8, 'fv.voz47', { d: .21, v: 1.03 }], [40, 'fv.voz212', { d: .03, g: -2 }]]);
  o.au('rho', 'cut', [[0, .22], [16, .5], [104, .5], [112, .28]]);
  const R = { bom: 'aaaaaaab', pal: 'a', caj: 'a', abi: 'a', cha: 'a', sac: 'a', aro: 'a' };
  return o.monta([
    ['Orilla', 8, { rho: 'a', bom: 'a', cha: '////a', sac: '////a' }],
    ['Entra', 8, { ...R, abi: '////a', rho: 'a', con: 'a', chl: 'a' }],
    ['Bajo', 16, { ...R, rho: 'a', con: 'a', baj: 'a', sub: 'a', vib: '////a', voz: '' + '////b' }],
    ['Voz', 16, { ...R, rho: 'a', con: 'a', baj: 'a', sub: 'a', voz: 'a', cor: 'a', pia: '////a', org: 'a' }],
    ['Sin suelo', 8, { rho: 'b', chl: 'a', org: 'a', voz: 'a', cor: 'a', vib: 'b', sac: '////a', aro: '//a' }],
    ['Piano', 16, { ...R, rho: 'a', con: 'a', baj: 'a', sub: 'a', pia: 'a', org: 'a', voz: '////a', vib: 'a////', chl: 'a' }],
    ['Vibráfono', 16, { ...R, rho: 'a', con: 'a', baj: 'a', sub: 'a', vib: 'b', chl: 'a', voz: '////b', pia: '////a' }],
    ['Se aleja', 8, { bom: 'a', pal: 'a', cha: 'a', sac: 'a', con: 'a', rho: 'a', baj: 'a' }],
    ['Orilla', 4, { rho: 'b', chl: 'a' }],
  ]);
};
