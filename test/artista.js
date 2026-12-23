// El artista compone: node test/artista.js <escenas,separadas> [semilla] [n] → notas de cada tema, máster medido y WAV en $OUT
const { open } = require('./page.js'), fs = require('fs'), [st = 'jersey,domingo', seed = 1] = process.argv.slice(2);
(async () => {
  const { b, p } = await open(), t0 = Date.now(); p.on('console', m => /ERR/.test(m.text()) && console.log(m.text()));
  const r = await p.evaluate(async ([st, seed]) => {
    let sd = seed * 977; Math.random = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const A = { name: 'Prueba', face: 3, styles: st.split(','), hist: [] }, says = [], P = await Y.artista.compose(A, { say: (m, x) => says.at(-1) !== m && says.push(m) }), tc = performance.now(), R = await Y.export.master(P), T = Y.artista.tone(R.chs, R.sr);
    const w = Y.export.wav(R.chs, R.sr); let s = ''; for (let i = 0; i < w.length; i += 32768) s += String.fromCharCode(...w.subarray(i, i + 32768));
    return { want: Y.export.LOUD[P.style] ?? -9, name: P.name, style: P.style, bpm: P.bpm, nota: P.nota, secs: R.chs[0].length / R.sr, lufs: Y.dsp.lufs(R.chs, R.sr), sonido: Y.artista.balance(T, P.hop), crest: T.crest, form: P.song.map(s => s.t + s.bars).join(' '), capas: P.order.map(t => P.tr[t].role + '=' + P.tr[t].snd).join(' '), no: Y.artista.blockers(P), cr: Y.artista.credits(P), hoja: Y.artista.sheet(P, 'Prueba', 150, 8).length, jpg: (await Y.artista.jpg(P)).length, wav: btoa(s) };
  }, [st, +seed]);
  const f = `${process.env.OUT || '.'}/art-${r.style}-${seed}.wav`; fs.writeFileSync(f, Buffer.from(r.wav, 'base64')); delete r.wav; console.log((Date.now() - t0) / 1000, JSON.stringify(r, null, 1)); const bad = r.no.length || r.secs < 110 || r.secs > 185 || r.jpg < 5e4 || Math.abs(r.lufs - r.want) > 1; console.log(bad ? 'FALLA' : 'ok'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FALLA', e.message.slice(0, 900)); process.exit(1); });
