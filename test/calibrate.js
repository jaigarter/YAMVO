// Mide la sonoridad de cada sonido en solitario y propone los ajustes TRIM.
(async () => {
  const { b, p } = await require('./page').open();
  const r = await p.evaluate(async () => {
    const TARGET = { bass: -19, chords: -23, lead: -25, vox: -24 }, out = {};
    for (const t of Object.keys(TARGET)) for (const [id] of Y.engine.soundList(t)) {
      if (id === 'mio') continue;
      const P = Y.data.create('deep'); P.key = 7; P.mac.space = 0; P.tr[t].on = true; P.tr[t].snd = id; P.tr[t].tone = 0.75;
      P.tr[t].notes = [0, 4, 8, 12, 16, 20, 24, 28].map((s, i) => ({ s, l: 3, r: t === 'chords' ? 0 : i % (t === 'bass' ? 3 : 6) }));
      P.tr.kick.on = P.tr.rhythm.on = false;
      const { chs, sr } = await Y.engine.render(P, { song: false, bars: 4, solo: t, master: false, tail: 0.5 });
      (out[t] ||= {})[id] = +Math.pow(10, (TARGET[t] - Y.dsp.lufs(chs, sr)) / 20).toFixed(2);
    }
    return out;
  });
  console.log(JSON.stringify(r)); await b.close();
})();
