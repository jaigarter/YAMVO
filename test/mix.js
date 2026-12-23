// Mide la mezcla completa de cada escena: sonoridad, pico y reparto por bandas.
(async () => {
  const { b, p } = await require('./page').open(), only = process.argv.slice(2);
  const r = await p.evaluate(async only => {
    const out = [], wait = await Promise.all(Object.keys(Y.data.SCENES).filter(k => !only.length || only.includes(k)).map(k => Y.lib.ensure(Y.data.create(k)))); if (wait.some(x => !x)) out.push({ st: 'FALTAN SONIDOS' });
    const db = x => +(20 * Math.log10(x + 1e-9)).toFixed(1);
    for (const st of Object.keys(Y.data.SCENES).filter(k => !only.length || only.includes(k))) {
      const P = Y.data.create(st), t0 = performance.now();
      const { chs, sr } = await Y.engine.render(P, { song: false, bars: 4, tail: 0.1 });
      const ms = Math.round(performance.now() - t0), rms = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
      const L = chs[0], R = chs[1], mid = L.map((v, i) => (v + R[i]) / 2), side = L.map((v, i) => (v - R[i]) / 2);
      let pk = 0, bad = 0; for (const v of L) { if (!isFinite(v)) bad++; pk = Math.max(pk, Math.abs(v)); }
      const band = (lo, hi, src = mid) => { let a = src.slice(); if (lo) { a = Y.dsp.biquad(a, sr, 'hp', lo); a = Y.dsp.biquad(a, sr, 'hp', lo); } if (hi) { a = Y.dsp.biquad(a, sr, 'lp', hi); a = Y.dsp.biquad(a, sr, 'lp', hi); } return db(rms(a)); };
      const lu = Y.dsp.lufs(chs, sr), g = Math.pow(10, (-9 - lu) / 20), c2 = [L.slice(), R.slice()]; Y.dsp.limit(c2, sr, g);
      let p2 = 0; for (const v of c2[0]) p2 = Math.max(p2, Math.abs(v));
      out.push({ st, lufs: +lu.toFixed(1), pk: db(pk), bad, sub: band(20, 90), low: band(90, 250), mid: band(250, 2000), pres: band(2000, 6000), air: band(6000, 0), side: db(rms(side)), sideLow: band(0, 120, side), fin: +Y.dsp.lufs(c2, sr).toFixed(1), finPk: db(p2), ms });
    }
    return out;
  }, only);
  console.table(r); await b.close();
})();
