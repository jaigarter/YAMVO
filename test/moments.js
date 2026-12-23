// Cada momento hace lo que dice: calla, frena, se atasca, resuena... y el drop entra limpio y a tiempo.
(async () => {
  const { b, p } = await require('./page').open();
  const r = await p.evaluate(async () => {
    const D = Y.data, E = Y.engine, out = [], P = D.create('jersey'); P.bpm = 120; await Y.lib.ensure(P); const sd = E.stepDur(P), bar = 16 * sd, sr = 44100, on = P.song.find(s => s.t === 'drop').on;
    const rms = (x, a, z) => { let e = 0; const i = Math.round(a * sr), n = Math.round((z - a) * sr); for (let k = i; k < i + n; k++) e += x[k] * x[k]; return 20 * Math.log10(Math.sqrt(e / n) + 1e-9); };
    const mudo = Object.fromEntries(Object.entries(on).map(([t, v]) => [t, v && P.tr[t].k !== 'vox'])), cut = async (m, master = true, o = on) => (await E.render(P, { master, from: E.withNext([{ t: 'groove', bars: 2, on: o, m }, { t: 'groove', bars: 2, on: o }]), tail: 0.1 })).chs[0];
    soft = x => Y.dsp.biquad(x, sr, 'lp', 700), [dry, tape] = [soft(await cut(null, false)), soft(await cut('cinta', false))], base = await cut(), B = await Promise.all(Object.keys(D.MOM).map(async m => [m, await cut(m)])), end = 2 * bar, quiet = await Promise.all([null, 'corte', 'falso', 'eco'].map(m => cut(m, true, mudo))), deep = i => rms(quiet[i], end - 0.15, end - 0.02) - rms(quiet[0], end - 0.15, end - 0.02), hole = i => deep(i) < -8, say = (c, n) => out.push([!!c, n]);
    const zc = (x, a, z) => { let n = 0; for (let i = Math.round(a * sr) + 1; i < z * sr; i++) if (x[i] * x[i - 1] < 0) n++; return n / (z - a); };
    // lo que sale tiene que ser la misma canción, leída cada vez más despacio
    // en el silencio solo puede quedar la voz: se mide sin ella
    let sl = 0; const slow = () => { const T = 8 * sd, a = end - T; let c = 0, u = 0, w = 0; for (let t = 0.05; t < T * 0.7; t += 1 / sr) { const q = (a + t - T * (t / (T - 0.012)) ** 2 / 2) * sr, i = Math.floor(q), y = dry[i] + (dry[i + 1] - dry[i]) * (q - i), z = tape[Math.round((a + t) * sr)]; c += y * z; u += y * y; w += z * z; } return c / Math.sqrt(u * w); };
    for (const [m, x] of B) {
      const bad = x.some(v => !isFinite(v)), late = rms(x, end + 0.02, end + bar) - rms(base, end + 0.02, end + bar), pre = Math.max(...Array.from({ length: 100 }, (_, i) => Math.abs(x[Math.round((0.2 + i * 0.01) * sr)] - base[Math.round((0.2 + i * 0.01) * sr)]))); let jump = 0; for (let i = Math.round((end - bar) * sr); i < Math.round((end - 0.01) * sr); i++) jump = Math.max(jump, Math.abs(x[i] - x[i - 1]));
      const last = rms(x, end - 0.15, end - 0.02), ref = rms(base, end - 0.15, end - 0.02), ok = { corte: hole(1), falso: hole(2) && rms(x, end + 0.6, end + bar - 0.1) < rms(base, end + 0.6, end + bar - 0.1) - 4, cinta: last < ref - 12 && (sl = slow()) > 0.95, tarta: (() => { let c = 0, a = 0, d = 0; const i0 = Math.round((end - bar + 4 * sd + 0.02) * sr), L = Math.round(4 * sd * sr); for (let i = i0; i < i0 + L * 0.8; i++) { c += x[i] * x[i - L]; a += x[i] ** 2; d += x[i - L] ** 2; } return c / Math.sqrt(a * d) > 0.85; })(), eco: deep(3) < -3 && last > -60, reves: true, agua: zc(x, end - 0.3, end) < zc(base, end - 0.3, end) * 0.6 }[m];
      say(ok && !bad && (m === 'falso' || Math.abs(late) < 1.6) && jump < 0.9, `${m}: final ${last.toFixed(1)} dB (sin él ${ref.toFixed(1)}), entrada ${late.toFixed(1)} dB, salto ${jump.toFixed(2)}${{ corte: `, hueco ${deep(1).toFixed(1)} dB`, eco: `, hueco ${deep(3).toFixed(1)} dB` }[m] || ''}${m === 'cinta' ? `, sigue la curva ${sl.toFixed(3)}` : ''}`);
    }
    // capas: arpegio, capa que sigue al bajo, vuelta B
    const ev = b => Array.from({ length: 16 }, (_, k) => E.stepEvents(P, { t: 'loop', bars: Infinity, on }, b, k)).flat(), by = r => P.order.find(t => P.tr[t].role === r); const bajo = by('bajo'), sub = by('sub'), arp = by('arpegio');
    say([0, 3, 6, 7].every(b => ev(b).filter(e => e.t === bajo).map(e => e.midi[0]).join() === ev(b).filter(e => e.t === sub).map(e => e.midi[0] - 12 * (P.tr[sub].oct || 0)).join()), 'la capa sigue al bajo, también en la vuelta');
    say([0, 1, 2, 3].every(b => { const pcs = D.tones(P, P.chords[b]).map(x => (x + P.key) % 12); return ev(b).filter(e => e.t === arp).every(e => e.midi.length === 1 && pcs.includes(e.midi[0] % 12)); }), 'el arpegio solo toca notas del acorde');
    let dis = 0, n = 0; for (let i = 0; i < 60; i++) { const Q = D.create(Object.keys(D.SCENES)[i % 10]), m = Q.order.find(t => Q.tr[t].role === 'melodia'); for (const x of Q.tr[m].notes) { const c = D.tones(Q, Q.chords[x.s >> 4]), k = D.PENTA[x.r % 5]; if (x.s % 4 === 0 || x.l > 2) { n++; if (!c.includes(k) && c.some(y => [1, 11].includes((y - k + 12) % 12))) dis++; } } if (Q.order.length < 14) say(false, Q.style + ' con ' + Q.order.length + ' capas'); if (Y.producer.advice(Q).some(a => a.id !== 'oido')) say(false, Q.style + ': ' + Y.producer.advice(Q).map(a => a.t)); }
    say(dis / n < 0.12, `notas fuertes que chocan con el acorde: ${(100 * dis / n).toFixed(1)} %`); return out;
  });
  for (const [ok, m] of r) console.log(ok ? 'ok  ' : 'FALLA', m); await b.close(); process.exit(r.every(x => x[0]) ? 0 : 1);
})();
