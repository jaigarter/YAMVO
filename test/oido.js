// ¿Entiende las canciones? Se le dan temas de los que sabemos tempo, tono, acordes y dónde cae el uno: node test/oido.js [desde] [hasta]
const { open } = require('./page.js'), [a = 0, z = 19] = process.argv.slice(2);
(async () => {
  const { b, p } = await open(); await p.exposeFunction('guarda', (k, d, m) => { require('fs').writeFileSync(`${process.env.DUMP}/${k}.raw`, Buffer.from(d, 'latin1').length ? Buffer.from(d, 'base64') : ''); require('fs').writeFileSync(`${process.env.DUMP}/${k}.json`, m); }); const r = await p.evaluate(async ([a, z, dump]) => {
    const out = [], D = Y.data; let sd = 5; Math.random = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const ks = Object.keys(D.SCENES).slice(a, z); for (const k of ks) { let P = D.create(k); P.bpm += Math.round(Math.random() * 6 - 3); await Y.lib.ensure(P); const S = Math.max(1, P.song.findIndex(s => s.t === 'groove')), sec = P.song.slice(S, S + 3).map(s => ({ ...s, m: 0 })), st = {}, off = 0.37;
      for (const [q, re] of [['d', /bombo|bateria|break|percu/], ['b', /bajo|sub/], ['m', /acordes|colchon|arpegio|melodia|contra|textura/], ['v', /voz|coros/]]) { const N = JSON.parse(JSON.stringify(P)); for (const t of N.order) if (!re.test(N.tr[t].role)) N.tr[t].on = false; const r = await Y.engine.render(N, { from: sec.map(s => ({ ...s })), master: false, tail: 0.1 }), o = Math.round(off * 44100); st[q] = r.chs.map(c => { const y = new Int16Array(c.length + o); for (let i = 0; i < c.length; i++) y[i + o] = Math.max(-1, Math.min(1, c[i])) * 28000; return y; }); }
      if (dump) { let s = ''; for (const q of 'dbmv') { const u = new Uint8Array(st[q][0].buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); } await window.guarda(k, btoa(s), JSON.stringify({ bpm: P.bpm, key: P.key, chords: P.chords, off, n: st.d[0].length })); }
      const t0 = performance.now(), A = await Y.pieza.analyse(st), bar = 240 / P.bpm, d0 = ((A.beats[A.bar0] / 44100 - off) / bar % 1 + 1.5) % 1 - 0.5, hit = A.ch.filter((c, i) => c === P.chords[(Math.round((A.beats[A.bar0 + i * 4] / 44100 - off) / bar) % 4 + 4) % 4]).length / A.ch.length, kd = ((A.key - P.key) % 12 + 12) % 12;
      out.push(`${k.padEnd(9)} tempo ${P.bpm} → ${A.bpm}${A.steady ? '' : ' (suelto)'}  uno ${(d0 * bar * 1000).toFixed(0)} ms  tono ${kd ? 'MAL +' + kd : 'bien'}  acordes ${(hit * 100).toFixed(0)} % (${P.chords} / ${A.four})  encaje ${A.fit}  ${Math.round(performance.now() - t0)} ms`); }
    return out;
  }, [+a, +z, !!process.env.DUMP]);
  console.log(r.join('\n')); await b.close();
})().catch(e => { console.log('FALLA', e.message.slice(0, 600)); process.exit(1); });
