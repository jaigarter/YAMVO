/* Biblioteca: catálogo de sonidos y carga bajo demanda.
   Identificadores:  g:piano  instrumento grabado · w:120  onda · o:kick:3  golpe grabado · f:K:27  golpe de fábrica */
window.Y = window.Y || {};
(() => {
  const L = Y.LIB || { waves: [], inst: [], one: {} }, dsp = Y.dsp, SR = 44100, ready = new Map(), busy = new Map(), files = new Map();
  let ac; const mem = () => (ac ||= new OfflineAudioContext(1, 1, SR));

  // Pide solo el trozo necesario; si el servidor no sabe, guarda el archivo entero
  async function bytes(file, off, len) {
    if (!files.has(file)) {
      const r = await fetch('lib/' + file, off == null ? {} : { headers: { Range: `bytes=${off}-${off + len - 1}` } });
      if (!r.ok) throw new Error(file);
      const ab = await r.arrayBuffer(); if (r.status === 206) return ab;
      files.set(file, ab);
    }
    const f = files.get(file); return off == null ? f : f.slice(off, off + len);
  }
  async function decode(ab) { // quita el silencio que añade el MP3 al principio
    const b = await mem().decodeAudioData(ab), x = b.getChannelData(0); let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v));
    let i = 0; while (i < x.length && Math.abs(x[i]) < pk * 0.02) i++;
    i = Math.max(0, i - 24); const o = mem().createBuffer(1, Math.max(1, b.length - i), b.sampleRate); o.getChannelData(0).set(x.subarray(i)); return o;
  }
  const instRow = id => L.inst.find(x => x[0] === id.slice(2));

  async function fetchSound(id) {
    const [k, a, n] = id.split(':');
    if (k === 'g') {
      const row = instRow(id), ab = await bytes(`gm/${a}.mp3`);
      return Promise.all(row[3].map(async ([m, off, len]) => {
        const buf = await decode(ab.slice(off, off + len)), x = buf.getChannelData(0), N = Math.min(x.length, SR * 0.5); let s = 0; for (let i = 0; i < N; i++) s += x[i] * x[i];
        return { m, buf, g: Math.min(12, 0.32 / Math.sqrt(s / N + 1e-6)) };
      }));
    }
    if (k === 'w') { await bytes('waves.wav'); return true; }
    if (k === 'f') { const c = dsp.fab(a, +n).mk(SR), b = mem().createBuffer(c.length, c[0].length, SR); c.forEach((x, i) => b.getChannelData(i).set(x)); return b; }
    const [, off, len] = L.one[a][+n], buf = await decode(await bytes(`one/${a}.mp3`, off, len));
    return a === 'loop' || a === 'fx' ? { buf, slices: dsp.slices(buf.getChannelData(0), buf.sampleRate, 7) } : buf;
  }
  function load(id) {
    if (!id || id[1] !== ':' || ready.has(id)) return Promise.resolve(true);
    if (!busy.has(id)) busy.set(id, fetchSound(id).then(v => { ready.set(id, v); return true; }, () => false).finally(() => busy.delete(id)));
    return busy.get(id);
  }
  const used = P => Object.values(P.tr).flatMap(t => [t.snd, ...Object.values(t.smp || {})]);
  const ensure = async P => (await Promise.all(used(P).map(load))).every(Boolean);

  // Onda de un ciclo → osciladores sin aliasing
  const pw = new WeakMap();
  function wave(ctx, id) {
    if (!files.has('waves.wav')) { load(id); return null; }
    if (!pw.has(ctx)) pw.set(ctx, {}); const c = pw.get(ctx); if (c[id]) return c[id];
    const N = 256, x = new Int16Array(files.get('waves.wav'), 44 + id.slice(2) * N * 2, N), H = 96, re = new Float32Array(H), im = new Float32Array(H); let e = 0, pk = 0;
    for (let k = 1; k < H; k++) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const w = 2 * Math.PI * k * i / N; a += x[i] * Math.cos(w); b += x[i] * Math.sin(w); } re[k] = a / N / 16384; im[k] = b / N / 16384; }
    for (let i = 0; i < N; i++) { e += x[i] * x[i]; pk = Math.max(pk, Math.abs(x[i])); }
    return (c[id] = { w: ctx.createPeriodicWave(re, im), g: Math.min(4, 0.5 * pk / Math.sqrt(e / N)) });
  }

  // ---------- Catálogo ----------
  const waveName = {}; for (const [g, a, n] of L.waves) for (let i = 0; i < n; i++) waveName[a + i] = [g, i + 1];
  const FN = { K: 'Bombo', c: 'Palmas', s: 'Caja', h: 'Hat', o: 'Hat abierto', p: 'Conga' };
  const ONE = { K: ['kick'], c: ['clap', 'snare'], s: ['snare', 'clap'], h: ['hat', 'shaker'], o: ['hat'], k: ['shaker', 'hat'], r: ['perc', 'clap'], p: ['perc'], q: ['perc'] };
  const GN = { kick: 'Bombos', snare: 'Cajas', clap: 'Palmas', hat: 'Hats', shaker: 'Shakers', perc: 'Percusión', fx: 'Texturas', loop: 'Bucles' };
  const FAB = { K: 'K', c: 'c', s: 's', h: 'h', o: 'o', p: 'p', q: 'p', r: 'p' };
  function name(id, t) {
    if (!id) return '';
    if (id[1] !== ':') return Y.engine.soundList(t).find(x => x[0] === id)?.[1] || id;
    const [k, a, n] = id.split(':');
    if (k === 'g') return instRow(id)?.[1] || a;
    if (k === 'w') return (waveName[a] || ['Onda', a]).join(' ');
    if (k === 'f') return `${dsp.fab(a, +n).n} ${+n + 1}`;
    return L.one[a]?.[+n]?.[0] || id;
  }
  // [{ h: familia, n: carpeta, items: [[id, nombre]] }]
  const memo = {};
  function catalog(t, row) {
    const key = t + (row || ''), out = [];
    if (memo[key]) return memo[key];
    if (t === 'kick' || t === 'rhythm') {
      const r = row || 'K', f = FAB[r];
      out.push({ h: 'Yamvo', n: 'Kits', kit: true, items: Y.engine.soundList(t) });
      if (f) out.push({ h: 'Yamvo', n: 'Fábrica', items: Array.from({ length: dsp.FAB[f] }, (_, i) => [`f:${f}:${i}`, name(`f:${f}:${i}`)]) });
      for (const g of ONE[r]) out.push({ h: 'Grabados', n: GN[g], items: (L.one[g] || []).map((x, i) => [`o:${g}:${i}`, x[0]]) });
    } else {
      out.push({ h: 'Yamvo', n: 'Sintes', items: Y.engine.soundList(t).filter(x => x[0] !== 'mio') });
      if (t === 'vox') for (const g of ['loop', 'fx']) out.push({ h: 'Se trocean solos', n: GN[g], items: (L.one[g] || []).map((x, i) => [`o:${g}:${i}`, x[0]]) });
      const first = { bass: 'Bajos', chords: 'Teclas', lead: 'Mazas', vox: 'Voces' }[t], cats = [...new Set(L.inst.map(x => x[2]))].sort((a, b) => (b === first) - (a === first));
      for (const c of cats) out.push({ h: 'Grabados', n: c, items: L.inst.filter(x => x[2] === c).map(x => ['g:' + x[0], x[1]]) });
      for (const [g, a, n] of L.waves) out.push({ h: 'Ondas', n: g, items: Array.from({ length: n }, (_, i) => ['w:' + (a + i), `${g} ${i + 1}`]) });
    }
    return (memo[key] = out);
  }
  const total = L.waves.reduce((s, x) => s + x[2], 0) + L.inst.length + Object.values(L.one).reduce((s, x) => s + x.length, 0) + Object.values(dsp.FAB).reduce((a, b) => a + b, 0);

  Y.lib = {
    sustained: id => id[0] === 'g' && ['Colchones', 'Cuerdas', 'Voces'].includes(instRow(id)?.[2]),
    load, ensure, name, catalog, wave, total,
    buffer: id => ready.get(id) || (load(id), null), inst: id => ready.get(id) || (load(id), null),
    sliced: id => (/^o:(loop|fx):/.test(id) ? ready.get(id) || (load(id), null) : null),
  };
})();
