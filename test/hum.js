// Tararea notas y golpes sintéticos conocidos y comprueba que salen los mismos.
(async () => {
  const { b, p } = await require('./page').open();
  const r = await p.evaluate(() => {
    const D = Y.data, H = Y.hum, P = D.create('vacio'); P.key = 9; P.bpm = 124; P.chords = [0, 0, 5, 7]; const sr = 44100, sd = 15 / P.bpm, out = [], rnd = Y.dsp.rng(4);
    const sing = (seq, { tr = 0, late = 0, speed = 1, vib = 0.25 } = {}) => { // voz: armónicos con vibrato, desafinada y con soplido
      const x = new Float32Array(Math.round(sr * (seq.at(-1)[0] + seq.at(-1)[1] + 6) * sd * speed)); let ph = 0;
      for (const [s, l, row] of seq) { const a = Math.round((s * sd * speed + late + (rnd() - 0.5) * 0.02) * sr), n = Math.round(l * sd * speed * 0.86 * sr), m = D.leadMidi(P, row) - 12 + tr + (rnd() - 0.5) * 0.5; for (let i = 0; i < n; i++) { const t = i / sr, f = 440 * 2 ** ((m + vib * Math.sin(t * 34) * Math.min(1, t * 6) - 1.2 * Math.exp(-t * 60) - 69) / 12); ph += 2 * Math.PI * f / sr; const e = Math.min(1, i / 700, (n - i) / 900); x[a + i] += e * 0.2 * (Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.4 * Math.sin(3 * ph) + 0.2 * Math.sin(5 * ph)); } }
      for (let i = 0; i < x.length; i++) x[i] += (rnd() - 0.5) * 0.004; return x;
    };
    const seq = [[0, 3, 4], [3, 3, 5], [6, 2, 7], [8, 6, 5], [16, 3, 4], [19, 3, 5], [22, 2, 3], [24, 6, 2], [32, 4, 7], [36, 4, 7], [40, 8, 5], [52, 6, 0]], want = seq.map(([s, , r]) => s + ':' + r).join(' '), flat = M => M ? [...M.a, ...M.b.map(n => ({ ...n, s: n.s + 32 }))].map(n => n.s + ':' + n.r).join(' ') : 'nada';
    const t0 = performance.now(); const same = (n, got, w = want) => out.push([got === w, n, got === w ? '' : `\n   quería ${w}\n   salió  ${got}`]);
    same('con claqueta y 80 ms de retraso', flat(H.melody(H.notes(sing(seq, { late: 0.08 }), sr), P)));
    same('cantado en otro tono (+3) y sin claqueta', flat(H.melody(H.notes(sing(seq, { tr: 3, late: 0.7 }), sr), P, true))); // la frase se mueve entera
    same('nota de voz, 12 % más lenta', flat(H.melody(H.notes(sing(seq, { late: 1.3, speed: 1.12 }), sr), P, true)));
    out.push([H.notes(sing([[0, 1, 0]].slice(0, 1), {}).fill(0), sr).length === 0, 'silencio: ninguna nota', '']); const B = H.bassline(H.notes(sing(seq, { late: 0.08 }), sr), P); out.push([B.a.length === 8 && B.a.every(n => n.r >= 0 && n.r < 5), 'de voz a bajo', '']);
    const hits = [[0, 'K'], [4, 's'], [6, 'h'], [8, 'K'], [10, 'K'], [12, 's'], [14, 'h'], [16, 'K'], [20, 's'], [26, 'h'], [28, 's']], x = new Float32Array(sr * 5); for (const [s, d] of hits) { const a = Math.round((s * sd + 0.06) * sr); let l = 0, z = 0; for (let i = 0; i < sr * 0.09; i++) { const t = i / sr, w = rnd() * 2 - 1; l += (w - l) * 0.25; const h = w - z; z = w; x[a + i] += d === 'K' ? 0.8 * Math.sin(2 * Math.PI * (90 * t + 3 * (1 - Math.exp(-t * 40)))) * Math.exp(-t * 35) : d === 's' ? 1.1 * l * Math.exp(-t * 40) : 0.25 * h * Math.exp(-t * 60); } }
    const G = H.drums(H.beats(x, sr), P), g = Object.entries(G.a).flatMap(([d, v]) => v.flatMap((y, s) => (y ? [[s, d]] : []))).sort((a, b) => a[0] - b[0]).map(y => y.join('')).join(' '); same('ritmo con la boca', g, hits.map(y => y.join('')).join(' ')); out.push([true, `en ${Math.round(performance.now() - t0)} ms`, '']); return out;
  });
  for (const [ok, n, m] of r) console.log(ok ? 'ok  ' : 'FALLA', n, m); await b.close(); process.exit(r.every(x => x[0]) ? 0 : 1);
})();
