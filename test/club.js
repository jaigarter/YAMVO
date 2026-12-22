// Masteriza una canción club completa y mide el resultado.
(async () => {
  const { b, p } = await require('./page').open();
  console.log(await p.evaluate(async () => {
    const P = Y.data.create('speed'); P.song = Y.data.song('club'); P.tr.vox.on = true; const t = performance.now();
    const { chs, sr } = await Y.export.master(P), ms = performance.now() - t;
    let pk = 0; for (const c of chs) for (const v of c) pk = Math.max(pk, Math.abs(v));
    let at = 0; const secs = P.song.map(s => { const n = Math.round(s.bars * 16 * Y.engine.stepDur(P) * sr), l = Y.dsp.lufs(chs.map(c => c.subarray(at, at + n)), sr); at += n; return s.t + ' ' + l.toFixed(1); });
    return { minutos: +(chs[0].length / sr / 60).toFixed(2), renderSeg: +(ms / 1000).toFixed(1), lufs: +Y.dsp.lufs(chs, sr).toFixed(1), picoDb: +(20 * Math.log10(pk)).toFixed(2), secs };
  })); await b.close();
})();
