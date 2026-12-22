/* Biblioteca: catálogo de sonidos y carga bajo demanda.
   Banco propio:  b:id instrumento · k:id caja · k:id:fila golpe · l:id bucle     Grabados: o:grupo:n golpe     u:id audio del usuario
   Solo para canciones antiguas:  g:piano  instrumento grabado · w:120  onda · o:kick:3  golpe grabado · f:K:27  golpe de fábrica */
window.Y = window.Y || {};
(() => {
  const L = Y.LIB || { waves: [], inst: [], one: {} }, B = Y.BANK, find = (t, id) => B[t].find(x => x[0] === id), dsp = Y.dsp, SR = 44100, ready = new Map(), busy = new Map(), files = new Map();
  let ac; const mem = () => (ac ||= new OfflineAudioContext(1, 1, SR));

  // Pide solo el trozo necesario; si el servidor no sabe, guarda el archivo entero
  async function bytes(file, off, len, dir = 'lib/') {
    if (!files.has(file)) {
      const r = await fetch(dir + file, off == null ? {} : { headers: { Range: `bytes=${off}-${off + len - 1}` } });
      if (!r.ok) throw new Error(file);
      const ab = await r.arrayBuffer(); if (r.status === 206) return ab;
      files.set(file, ab);
    }
    const f = files.get(file); return off == null ? f : f.slice(off, off + len);
  }
  async function decode(ab, ch = 1) { // quita el silencio que añade el MP3 al principio
    const b = await mem().decodeAudioData(ab), C = Math.min(ch, b.numberOfChannels), xs = Array.from({ length: C }, (_, c) => b.getChannelData(c)); let pk = 0; for (const x of xs) for (const v of x) pk = Math.max(pk, Math.abs(v));
    let i = 0; while (i < b.length && xs.every(x => Math.abs(x[i]) < pk * 0.02)) i++;
    i = Math.max(0, i - 24); const o = mem().createBuffer(C, Math.max(1, b.length - i), b.sampleRate); xs.forEach((x, c) => o.getChannelData(c).set(x.subarray(i))); return o;
  }
  const instRow = id => L.inst.find(x => x[0] === id.slice(2));

  async function fetchSound(id) {
    const [k, a, n] = id.split(':');
    if (k === 'b') { const ab = await bytes(a + '.mp3', null, 0, 'bank/'); return Promise.all(find('inst', a)[5].map(async ([m, o, l]) => ({ m, buf: await decode(ab.slice(o, o + l), 2) }))); }
    if (k === 'k') { const ab = await bytes(`kit-${a}.mp3`, null, 0, 'bank/'), R = find('kit', a)[3], one = async r => decode(ab.slice(R[r][0], R[r][0] + R[r][1]), 2); return n ? one(n) : Object.fromEntries(await Promise.all(Object.keys(R).map(async r => [r, await one(r)]))); }
    if (k === 'l') return mem().decodeAudioData((await bytes(`loop-${a}.wav`, null, 0, 'bank/')).slice(0));
    if (k === 'u') return own(a);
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
  let own = () => Promise.reject(); // lo pone la interfaz: lee el audio guardado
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
  // Golpes grabados que merecen la pena para cada fila
  const REAL = { p: /^(Conga|Bong|Darbuka|Agog|Claves|Cencerro|Caja china|Tri|Cajón)/, q: /^(Conga|Bong|Darbuka|Cajón|Pandero|Tambor de madera|Tom)/, r: /^(Claves|Caja china|Cencerro|Agog)/ };
  const FROM = { k: [['shaker', /^(?!Carraca)/, 'Shakers grabados']], h: [['hat', /^(Hi-hat|Pandereta)/, 'Platos grabados']], o: [['hat', /^(Hi-hat|Pandereta)/, 'Platos grabados']], s: [['snare', /^Caja/, 'Cajas grabadas']], c: [['clap', /^(Palmas|Chasquido)/, 'Palmas grabadas']] };
  for (const r in REAL) FROM[r] = [['perc', REAL[r], 'Percusión grabada']];
  const ROW = { K: 'Bombo', c: 'Palmas', s: 'Caja', h: 'Charles', o: 'Charles abierto', k: 'Shaker', r: 'Aro', p: 'Percusión', q: 'Percusión', R: 'Ride', C: 'Crash' };
  const waveName = {}; for (const [g, a, n] of L.waves) for (let i = 0; i < n; i++) waveName[a + i] = [g, i + 1];
  let ownNames = {};
  function name(id, t) {
    if (!id) return '';
    if (id[1] !== ':') return Y.engine.soundList(t).find(x => x[0] === id)?.[1] || id;
    const [k, a, n] = id.split(':');
    if (k === 'b') return find('inst', a)?.[1] || a;
    if (k === 'k') { const x = find('kit', a); return !x ? a : a === 'bombos' ? `Bombo ${+n + 1}` : n ? `${ROW[n]}, ${x[1]}` : x[1]; }
    if (k === 'l') return find('loop', a)?.[1] || a;
    if (k === 'u') return ownNames[a] || 'Tu audio';
    if (k === 'g') return instRow(id)?.[1] || a;
    if (k === 'w') return (waveName[a] || ['Onda', a]).join(' ');
    if (k === 'f') return `${dsp.fab(a, +n).n} ${+n + 1}`;
    return L.one[a]?.[+n]?.[0] || id;
  }
  // [{ n: carpeta, items: [[id, nombre, descripción]] }]
  const memo = {}, CATS = { bass: ['Bajos'], chords: ['Teclas', 'Órganos', 'Stabs', 'Cuerdas y pads'], lead: ['Melodías', 'Teclas', 'Órganos', 'Cuerdas y pads'], vox: ['Voces'] };
  function catalog(k, row) {
    const key = k + (row || ''); if (memo[key]) return memo[key]; const kits = B.kit.filter(x => x[0] !== 'bombos'), out = [];
    if (k === 'kick' || (k === 'rhythm' && row)) {
      const r = k === 'kick' ? 'K' : row;
      out.push({ n: 'Cajas enteras', items: kits.map(x => ['k:' + x[0], x[1], x[2]]) }, { n: ROW[r] + ' de cada caja', items: kits.map(x => [`k:${x[0]}:${r}`, x[1], '']) });
      if (k === 'kick') out.push({ n: 'Más bombos', items: Object.keys(find('kit', 'bombos')[3]).map((_, i) => ['k:bombos:' + i, 'Bombo ' + (i + 1), ['largo y suave', 'corto, con pegada', 'subgrave', 'seco, a 12 bits', 'sucio', 'gordo', 'de cinta', 'con aire'][i]]) });
      for (const [g, re, n] of FROM[r] || []) out.push({ n, items: (L.one[g] || []).map((x, i) => [`o:${g}:${i}`, x[0], '']).filter(x => re.test(x[1])) });
    } else if (k === 'rhythm') out.push({ n: 'Cajas enteras', items: kits.map(x => ['k:' + x[0], x[1], x[2]]) });
    else if (k === 'loop') out.push({ n: 'Bucles tocados a mano', items: B.loop.map(x => ['l:' + x[0], x[1], x[2]]) });
    else for (const c of CATS[k]) out.push({ n: c, items: B.inst.filter(x => x[3] === c).map(x => ['b:' + x[0], x[1], x[2]]) });
    return (memo[key] = out);
  }

  Y.lib = {
    load, ensure, name, catalog, wave, meta: id => find('inst', id.slice(2))[4],
    setOwn(fn, names) { own = fn; ownNames = names; }, forget: id => ready.delete(id),
    buffer: id => ready.get(id) || (load(id), null), inst: id => ready.get(id) || (load(id), null),
    sliced: id => (/^(o:(loop|fx)|u):/.test(id) ? ready.get(id) || (load(id), null) : null),
  };
})();
