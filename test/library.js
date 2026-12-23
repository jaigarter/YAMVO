// Comprueba que cada sonido de la biblioteca carga, suena y tiene un volumen parecido al resto.
(async () => {
  const run = async (t, part = 0, of = 1) => {
    const { b, p } = await require('./page').open();
    const r = await p.evaluate(async ([t, part, of]) => {
      const T = { bass: -24, chords: -21, lead: -22, vox: -22 }[t], out = [];
      for (const [id] of Y.lib.catalog(t).flatMap(g => g.items).filter(([id]) => id[0] !== 'v').filter((_, i) => i % of === part)) {
        const P = Y.data.create('vacio'); P.key = 7; P.mac.space = 0; const q = Y.data.add(P, t, id); P.tr[q].notes = [0, 4, 8, 12, 16, 20, 24, 28].map((s, i) => ({ s, l: 3, r: t === 'chords' ? 0 : i % (t === 'bass' ? 3 : 6) }));
        const ok = await Y.lib.ensure(P), { chs, sr } = await Y.engine.render(P, { song: false, bars: 2, solo: q, master: false, tail: .3 }); out.push([id, ok, +(Y.dsp.lufs(chs, sr) - T).toFixed(1)]);
      }
      return out;
    }, [t, part, of]);
    await b.close(); const v = r.map(x => x[2]).sort((a, b) => a - b);
    console.log(t, 'sonidos', r.length, 'fallos', r.filter(x => !x[1]).length, 'desvío dB  mín', v[0], 'p10', v[v.length / 10 | 0], 'mediana', v[v.length >> 1], 'p90', v[v.length * .9 | 0], 'máx', v.at(-1), '\n  raros:', r.filter(x => Math.abs(x[2] - v[v.length >> 1]) > 3).map(x => x[0] + ' ' + x[2]).join(', '));
  };
  const [t, x, n] = process.argv.slice(2); if (t) await run(t, +x || 0, +n || 1); else await Promise.all([run('bass'), run('chords'), run('lead'), run('vox')]); // por partes: node test/library.js chords 0 3
})();
