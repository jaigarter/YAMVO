// Mide cada sonido del sintetizador y le pone el volumen de los instrumentos grabados: node tools/sinte.js  → bank/sinte.js
const parte = async (i, of) => {
  const { b, p } = await require('../test/page').open(); p.on('console', m => console.log(m.text()));
  const G = await p.evaluate(async ([i, of]) => {
    const out = {}, META = { bass: -24, chords: -21, lead: -22 }, malos = [];
    for (const [id, x] of Object.entries(Y.sinte.PRE).filter((_, n) => n % of === i)) {
      const largo = x.p.a > 0.08, P = Y.data.create('vacio'), t = Y.data.add(P, x.k, 'y:' + id); P.key = 7; P.mac.space = 0; x.p.g = 0.3; P.tr[t].notes = (largo ? [0, 8, 16, 24] : [0, 4, 8, 12, 16, 20, 24, 28]).map((s, i) => ({ s, l: largo ? 8 : 3, r: x.k === 'chords' ? 0 : i % (x.k === 'bass' ? 3 : 6) }));
      const { chs, sr } = await Y.engine.render(P, { song: false, bars: 2, solo: t, master: false, tail: 0.3 }), l = Y.dsp.lufs(chs, sr); let pk = 0; for (const v of chs[0]) pk = Math.max(pk, Math.abs(v)); if (!(l > -60)) malos.push(id + ' ' + l);
      out[id] = +Math.min(7, 0.3 * Math.pow(10, (META[x.k] - l) / 20)).toFixed(3); const cresta = 20 * Math.log10(pk) - l; if (cresta > 20 || out[id] >= 7) malos.push(id + ' g ' + out[id] + ' cresta ' + cresta.toFixed(0));
    }
    console.log(Object.keys(out).length, 'sonidos; raros:', malos.join(', ') || 'ninguno'); return out;
  }, [i, of]); await b.close(); return G;
};
(async () => { // en tres navegadores a la vez
  const G = Object.assign({}, ...await Promise.all([0, 1, 2].map(i => parte(i, 3))));
  require('fs').writeFileSync(require('path').join(__dirname, '../bank/sinte.js'), '/* Generado por tools/sinte.js: el volumen de cada sonido del sintetizador */\nY.SINTE_G = ' + JSON.stringify(G) + ';\n'); process.exit(0);
})();
