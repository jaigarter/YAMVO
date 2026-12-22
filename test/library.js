// Comprueba que cada sonido de la biblioteca carga, suena y tiene un volumen parecido al resto.
(async () => {
  const run = async (t, part) => {
    const { b, p } = await require('./page').open();
    const r = await p.evaluate(async ([t, part]) => {
      const T = { bass: -24, chords: -21, lead: -22 }[t], out = [], inst = Y.LIB.inst.map(x => 'g:' + x[0]).filter((_, i) => i % 3 === part), wv = Array.from({ length: 14 }, (_, i) => 'w:' + (i * 311 + part * 97));
      for (const id of [...inst, ...wv]) {
        const P = Y.data.create('deep'); P.key = 7; P.mac.space = 0; P.tr[t].on = true; P.tr[t].snd = id; P.tr[t].notes = [0, 4, 8, 12, 16, 20, 24, 28].map((s, i) => ({ s, l: 3, r: t === 'chords' ? 0 : i % (t === 'bass' ? 3 : 6) }));
        const ok = await Y.lib.ensure(P), { chs, sr } = await Y.engine.render(P, { song: false, bars: 2, solo: t, master: false, tail: .3 }); out.push([id, ok, +(Y.dsp.lufs(chs, sr) - T).toFixed(1)]);
      }
      return out;
    }, [t, part]);
    await b.close(); const v = r.map(x => x[2]).sort((a, b) => a - b);
    console.log(t, 'sonidos', r.length, 'fallos', r.filter(x => !x[1]).length, 'desvío dB  mín', v[0], 'p10', v[v.length / 10 | 0], 'mediana', v[v.length >> 1], 'p90', v[v.length * .9 | 0], 'máx', v.at(-1), '\n  raros:', r.filter(x => Math.abs(x[2] - v[v.length >> 1]) > 5).map(x => x[0] + ' ' + x[2]).join(', '));
  };
  await Promise.all([run('bass', 0), run('chords', 1), run('lead', 2)]);
  // todos los golpes grabados se decodifican y no están en silencio
  const { b, p } = await require('./page').open();
  console.log(await p.evaluate(async () => { let n = 0, bad = []; for (const g in Y.LIB.one) for (let i = 0; i < Y.LIB.one[g].length; i++) { const id = `o:${g}:${i}`; const ok = await Y.lib.load(id), v = ok && (Y.lib.sliced(id)?.buf || Y.lib.buffer(id)); n++; if (!v || v.duration < .01) bad.push(id); } return `golpes ${n}, malos ${bad.length} ${bad.slice(0, 5)}`; })); await b.close();
})();
