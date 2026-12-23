// Monta y graba una canción entera de un sitio: node test/pista.js escalera [semilla] [lola|dani: canta una letra] → $OUT/escalera.wav y sus medidas
const { open } = require('./page.js'), fs = require('fs'), [st, seed = 1, voz] = process.argv.slice(2);
(async () => {
  const { b, p } = await open(), t0 = Date.now(), r = await p.evaluate(async ([st, seed, voz]) => {
    let s = +seed * 7919; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const P = voz ? Y.data.create('vacio') : Y.data.create(st, { name: st }); if (voz) Y.producer.build(P, { a: st, form: 'viral', auto: true, snd: { voz: 'v:' + voz } }); const ok = await Y.lib.ensure(P), M = await Y.producer.listen(P), n = Y.producer.mix(P, M), R = await Y.export.master(P), w = Y.export.wav(R.chs, R.sr); let bin = ''; const u = new Uint8Array(w.buffer || w); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768));
    let pk = 0; for (const c of R.chs) for (const v of c) pk = Math.max(pk, Math.abs(v)); return { ok, key: P.key, ch: P.chords, bpm: P.bpm, let: P.order.map(t => P.tr[t].let).filter(Boolean)[0], sw: P.swing, capas: P.order.map(t => P.tr[t].role + '=' + P.tr[t].snd), form: P.song.map(s => s.t + s.bars + (s.m ? '/' + s.m : '')).join(' '), n, lufs: Y.dsp.lufs(R.chs, R.sr), pk: 20 * Math.log10(pk), secs: R.chs[0].length / R.sr, wav: btoa(bin) };
  }, [st, seed, voz]);
  fs.writeFileSync(`${process.env.OUT || '.'}/${st}${voz ? '-' + voz : ''}.wav`, Buffer.from(r.wav, 'base64')); delete r.wav; console.log(st, (Date.now() - t0) / 1000, 's', JSON.stringify(r)); await b.close();
})().catch(e => { console.log('FALLA', st, e.message.slice(0, 400)); process.exit(1); });
