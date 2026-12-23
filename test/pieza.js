// Separa y entiende una canción de verdad: node test/pieza.js cancion.mp3 [segundos] → medidas, y las cuatro pistas en $OUT
const { open } = require('./page.js'), fs = require('fs'), path = require('path'), [f, secs = 60, ss = 0] = process.argv.slice(2), OUT = process.env.OUT || '.';
(async () => {
  const { b, p } = await open(), id = path.basename(f).replace(/\.\w+$/, '').replace(/\W+/g, '-').slice(0, 24), t0 = Date.now(); await p.evaluate(() => { const i = document.createElement('input'); i.type = 'file'; i.id = 'tf'; document.body.append(i); }); await p.setInputFiles('#tf', f);
  const r = await p.evaluate(async ([secs, ss]) => {
    const ab = await document.getElementById('tf').files[0].arrayBuffer(), B = await new OfflineAudioContext(2, 44100, 44100).decodeAudioData(ab), n = Math.min(B.length - ss * 44100, secs * 44100), c = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: 44100 }); for (let i = 0; i < 2; i++) c.copyToChannel(B.getChannelData(Math.min(i, B.numberOfChannels - 1)).subarray(ss * 44100, ss * 44100 + n), i);
    const t = {}; let t0 = performance.now(); const P = await Y.pieza.make('prueba', c, { say: (k, x, l) => { t[k] ??= performance.now(); } }), out = {}; const T = [(t.oye - t0) / 1000, (performance.now() - t.oye) / 1000];
    let e = 0, d = 0; const S = Y.pieza.stem(P, ['d', 'b', 'm', 'v']); for (let i = 0; i < n; i += 7) { const x = c.getChannelData(0)[i]; e += x * x; d += (x - S[0][i]) ** 2; } window.__P = P;
    const { st, beats, ...m } = P; return { T, suma: 10 * Math.log10(e / d), beats: beats.length, b0: beats[P.bar0] / 44100, m };
  }, [+secs, +ss]);
  console.log(id, JSON.stringify(r)); for (const k of 'dbmv') { const s = await p.evaluate(k => { const [L, R] = __P.st[k], u = new Uint8Array(L.length * 4), v = new DataView(u.buffer); for (let i = 0; i < L.length; i++) { v.setInt16(i * 4, L[i], true); v.setInt16(i * 4 + 2, R[i], true); } let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, k); fs.writeFileSync(`${OUT}/pz-${id}-${k}.raw`, Buffer.from(s, 'base64')); }
  await b.close();
})().catch(e => { console.log('FALLA', e.message.slice(0, 600)); process.exit(1); });
