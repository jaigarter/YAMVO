// El compositor por oficio: todos los estilos, muchas canciones. Filas, sonidos que existen, nadie pisa a nadie, formas que respiran y nada de voces sin pedirlas.
(async () => {
  const { b, p } = await require('./page').open();
  const r = await p.evaluate(() => {
    const D = Y.data, O = Y.oficio, bad = [], Q0 = {}, F = {}, N = [], ok = id => /^(k:|b:|l:|o:|y:)/.test(id) && (id[0] !== 'y' || !!Y.sinte.PRE[id.slice(2)]) && (id[0] !== 'b' || !!Y.BANK.inst.find(x => 'b:' + x[0] === id)) && (id[0] !== 'l' || !!Y.BANK.loop.find(x => 'l:' + x[0] === id)); let same = 0, tot = 0;
    for (const st of Object.keys(O.FAM)) { const seen = new Set(); for (let i = 0; i < 12; i++) {
      const P = D.create('vacio'); Y.producer.build(P, { a: st, auto: true }); const no = x => bad.push(`${st} ${i}: ${x}`), n = P.order.length; N.push(n); tot++;
      if (n < 20 || n > 30) no(`${n} filas`); if (new Set(P.order.map(t => P.tr[t].n)).size !== n) no('dos filas con el mismo nombre');
      for (const t of P.order) { const T = P.tr[t], u = P.song.filter(s => s.on[t]).length; if (!ok(T.snd)) no(`${T.n}: sonido ${T.snd}`); if (!u) no(`${T.n} no suena nunca`); if (/voz|coros/.test(D.roleOf(P, t)) || /^(v:|S)/.test(T.snd)) no(`${T.n}: voz sin pedirla`);
        for (const x of T.notes || []) if (!(x.s >= 0 && x.s < 32 && x.l > 0 && x.s + x.l <= 33)) { no(`${T.n}: nota fuera ${JSON.stringify(x)}`); break; } }
      const at = k => O.idOf(P, k), M = ['M', 'N', 'T'].map(at).filter(Boolean); let max = 0;
      P.song.forEach((s, j) => { const on = P.order.filter(t => s.on[t]).length; max = Math.max(max, on); if (!on) no(`sección ${j} vacía`); if (M.filter(t => s.on[t] && !P.tr[t].like).length > 2) no(`sección ${j}: tres líneas a la vez`); });
      if (max < 14) no(`lo más lleno son ${max} capas`); const lens = new Set(P.song.map(s => P.order.filter(t => s.on[t]).length)); if (lens.size < 4) no('no crece'); const secs = P.song.reduce((a, s) => a + s.bars, 0) * 240 / P.bpm; if (secs < 70 || secs > 330) no(`dura ${secs | 0} s`);
      F[P.forma] = (F[P.forma] || 0) + 1; const sig = JSON.stringify([P.chords, P.tr[at('B') || at('K')].notes, P.tr[at('K')].pat, P.tr[at('K')].snd, P.tr[at('M')].notes, P.tr[at('A')].snd, P.tr[at('h')]?.pat]); if (seen.has(sig)) { same++; (Q0[st] = (Q0[st] || 0) + 1); } seen.add(sig);
      const A = JSON.stringify(P); Y.producer.again(P); if (JSON.stringify(P) === A) no('otra versión sale igual'); const m = P.order.length; Y.producer.shape(P, 'club'); if (P.order.length !== m) no('cambiar la forma cambia las pistas');
    } }
    // lo que se pide, se respeta
    const Q = D.create('vacio'); Y.producer.build(Q, { a: 'jersey', b: 'carta', auto: true, bpm: 126, key: 4, snd: { bajo: 'b:bajista', voz: D.create('jersey') && 'S:0' } });
    const pide = [Q.bpm === 126, Q.key === 4, Q.tr[O.idOf(Q, 'B')].snd === 'b:bajista', Q.order.some(t => D.roleOf(Q, t) === 'voz')];
    return { canciones: tot, filas: [Math.min(...N), Math.max(...N)], formas: F, iguales: same, repite: Q0, pide, bad: bad.length, L: [...new Set(bad.map(x => x.replace(/ \d+:/, ':')))].slice(0, 30) };
  });
  console.log(JSON.stringify(r, null, 1)); await b.close(); console.log(r.bad || r.iguales > 1 || r.pide.includes(false) ? 'MAL' : 'BIEN'); process.exit(r.bad ? 1 : 0);
})();
