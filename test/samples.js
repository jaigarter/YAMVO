// Todos los samples con tono: cargan, miden lo que deben, empalman; y al cambiar tono y tempo siguen siendo la misma música en su sitio.
// Uso: samples.js [desde] [hasta]   (para repartir la lista entre varios procesos)
(async () => {
  const { b, p } = await require('./page').open(), [, , A = 0, Z = 9999] = process.argv;
  const r = await p.evaluate(async ([A, Z]) => {
    const out = [], say = (c, n) => out.push([!!c, n]), LB = Y.lib, D = Y.data, E = Y.engine, L = Y.BANK.loop.filter(x => x[5]).slice(+A, +Z), rms = (x, a = 0, z = x.length) => { let e = 0; for (let i = a; i < z; i++) e += x[i] * x[i]; return Math.sqrt(e / (z - a)); }; let bad = 0, seam = 0, vols = [];
    for (const x of L) {
      const id = 'l:' + x[0], ok = await LB.load(id), b = ok && LB.buffer(id), c = b && b.getChannelData(0); if (!ok || b.length !== x[5]) { bad++; say(false, id + ' no carga'); continue; }
      const n = c.length, bars = x[6] ? 4 : 2, want = 240 / x[3] * bars * 44100, e = rms(c), hf = i => Math.abs(c[(i + 1) % n] - c[i % n]); let mx = 0; for (let i = 0; i < n - 1; i += 3) mx = Math.max(mx, hf(i)); const j = hf(n - 1);
      if (Math.abs(n - want) > want * 0.003 || !(e > 0.02 && e < 0.45) || c.some(v => !isFinite(v) || Math.abs(v) > 1.05)) { bad++; say(false, `${id}: ${n} muestras (esperaba ${Math.round(want)}), nivel ${(20 * Math.log10(e)).toFixed(1)}`); }
      if (j > (x[6] ? Math.max(0.11, mx * 0.6) : 0.7)) { seam++; say(false, `${id}: chasquido en el empalme ${j.toFixed(3)}`); }
      if (x[6]) { vols.push(20 * Math.log10(e)); if (!(x[6].key >= 0 && x[6].key < 12.6) || x[6].ch.length !== 4 || !x[6].ch.every(d => D.DEG.includes(d))) say(false, id + ' con acordes raros'); }
    }
    say(!bad && !seam, `${L.length} bucles: cargan, miden lo justo y empalman; con tono, entre ${Math.min(...vols).toFixed(0)} y ${Math.max(...vols).toFixed(0)} dB`); if (+A) return out;
    // En la canción: ocho compases, otro tono y otro tempo. La segunda vuelta es igual que la primera y no hay agujeros en las costuras
    for (const id of ['rimini-pItalo', 'belle-cDetroit', 'gt-funk1', 'so-grandpiano1'].map(x => LB.real('l:' + x))) {
      const P = D.create('vacio'); P.auto = false; P.bpm = 127; const t = D.add(P, 'loop', id), m = LB.tune(id); P.tr[t].space = 0; P.key = (Math.round(m.key) + 3) % 12; const sr = 44100, bar = 240 / P.bpm * sr, x = (await E.render(P, { from: [{ t: 'loop', bars: 8, on: { [t]: true } }], master: false, tail: 0.1 })).chs[0], f = LB.loop(id, P);
      let c = 0, u = 0, w = 0; for (let i = Math.round(bar * 0.1); i < bar * 3.9; i++) { const y = x[i + Math.round(bar * 4)]; c += x[i] * y; u += x[i] ** 2; w += y ** 2; } const same = c / Math.sqrt(u * w), at = k => rms(x, Math.round(bar * k - 130), Math.round(bar * k + 130)), T = f.length, g = k => rms(f.getChannelData(0), Math.max(0, Math.round(T * k / 4 - 130)), Math.round(T * k / 4 + 130)); const dip = at(2) / g(2) / (rms(x) / rms(f.getChannelData(0)));
      say(same > 0.97 && Math.abs(20 * Math.log10(dip)) < 2.5, `${id}: la vuelta se repite igual (${same.toFixed(3)}), costura ${(20 * Math.log10(dip)).toFixed(1)} dB`);
      const back = f.duration / (64 * E.stepDur(P)); say(Math.abs(12 * Math.log2(back) - 3) < 0.5, `${id}: sube ${(12 * Math.log2(back)).toFixed(2)} semitonos sin cambiar de velocidad`);
    }
    // Troceado: cada trozo cae sobre su acorde
    { const P = D.create('vacio'), t = D.add(P, 'vox', LB.real('S:~rimini-pItalo')); D.sing(P, P.tr[t]); let ok = await LB.ensure(P), hit = 0; for (let bar = 0; bar < 4; bar++) for (let s = 0; s < 16; s++) for (const e of E.stepEvents(P, null, bar, s)) if (e.t === t) { hit++; if (e.r >> 1 !== bar) ok = false; } const x = (await E.render(P, { from: [{ t: 'loop', bars: 4, on: { [t]: true } }], tail: 0.1 })).chs[0]; say(ok && hit > 8 && rms(x) > 0.01, `troceado: ${hit} golpes, cada uno sobre su acorde`); }
    // Otra versión y cruce entre todos los sitios: ninguna capa se queda sin sonido
    { let mute = 0; const K = Object.keys(D.SCENES); for (let i = 0; i < 76; i++) { const P = D.create(K[i % K.length]); Y.producer.again(P); mute += P.order.filter(t => !P.tr[t].snd).length; for (const z of K) { const Q = JSON.parse(JSON.stringify(P)); Y.producer.cross(Q, z); mute += Q.order.filter(t => !Q.tr[t].snd).length; } } say(!mute, `otra versión y cruce no dejan capas sin sonido (${mute})`); }
    // Limpia: ni ruido ni campanas si no se piden, y las capas se turnan
    { let dust = 0, bell = 0, most = 0, duel = 0; const K = Object.keys(D.SCENES); for (let i = 0; i < 95; i++) { const P = D.create('vacio'); Y.producer.build(P, { a: K[i % K.length], auto: true }); for (const t of P.order) { dust += P.tr[t].snd === 'l:polvo'; bell += /^b:(campana|glock|cristal|tubulares|chimes|cencerro|xilofono)$/.test(P.tr[t].snd); } for (const s of P.song) { const L = P.order.filter(t => s.on[t]).map(t => P.tr[t].role); most = Math.max(most, L.length); duel += L.includes('melodia') && L.includes('contra') && L.includes('voz'); } } say(!dust && !bell, `sin ruido ni campanas de serie (${dust}, ${bell})`); say(most <= 11 && !duel, `como mucho ${most} capas a la vez y nadie pisa a la voz`); }
    // Canciones que nacen de un sample
    let born = 0, dis = 0, n = 0, few = 0; for (let i = 0; i < 80; i++) {
      const P = D.create(Object.keys(D.SCENES)[i % Object.keys(D.SCENES).length]), s = P.order.find(t => LB.tune(P.tr[t].snd)); if (P.order.length < 11) few++; if (s) { born++; if (LB.tune(P.tr[s].snd).ch.join() !== P.chords.join()) say(false, 'no sigue los acordes del sample'); }
      for (const m of P.order.filter(t => P.tr[t].k === 'lead')) for (const x of P.tr[m].notes) { const c = D.tones(P, P.chords[x.s >> 4]), k = D.PENTA[x.r % 5]; if (x.s % 4 === 0 || x.l > 2) { n++; if (!c.includes(k) && c.some(y => [1, 11].includes((y - k + 12) % 12))) dis++; } }
      if (s) { Y.producer.again(P); Y.producer.cross(P, 'niebla'); if (P.order.some(t => P.tr[t].k === 'loop' && P.tr[t].snd[0] !== 'l')) say(false, 'cruce con pistas rotas'); }
    }
    say(born > 18 && born < 58 && !few && dis / n < 0.12, `${born} de 80 canciones nacen de un sample; notas que chocan: ${(100 * dis / n).toFixed(1)} %`);
    const o = Y.producer.understand('garage con una guitarra'), Q = D.create('vacio'); Y.producer.build(Q, { ...o, auto: true }); say(Q.order.some(t => /^l:(gt|fs|.*-gWah)/.test(Q.tr[t].snd)), '«con una guitarra» trae una guitarra de verdad'); const len = Y.producer.prompt(Q, 'x').length; say(len < 18000, `lo que lee Claude: ${len} letras`);
    return out;
  }, [A, Z]);
  for (const [ok, m] of r) console.log(ok ? 'ok  ' : 'FALLA', m); await b.close(); process.exit(r.every(x => x[0]) ? 0 : 1);
})();
