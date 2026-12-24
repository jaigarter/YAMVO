/* Biblioteca: catálogo de sonidos y carga bajo demanda.
   Banco propio:  b:id instrumento · k:id caja · k:id:fila golpe · l:id bucle     Grabados: o:grupo:n golpe     u:id audio del usuario
   Un bucle con tono (piano, guitarra, bajo…) dura cuatro compases y sabe su tono y sus acordes; troceado es S:~id, y cada trozo, s:~id:n
   Voces:  s:paquete:n  una frase · S:id  juego de siete frases (cada fila, una)
   Solo para canciones antiguas:  g:piano  instrumento grabado · w:120  onda · o:kick:3  golpe grabado · f:K:27  golpe de fábrica */
window.Y = window.Y || {};
(() => {
  const L = Y.LIB || { waves: [], inst: [], one: {} }, B = Y.BANK, find = (t, id) => B[t].find(x => x[0] === id), dsp = Y.dsp, SR = 44100, ready = new Map(), busy = new Map(), files = new Map();
  let takes = {}, takeOf = () => Promise.reject(); // tomas de tu voz (t:id), ya afinadas
  const meta = id => (id?.startsWith('t:') ? takes[id.slice(2)] || null : id?.startsWith('l:') ? find('loop', id.slice(2))?.[6] : null) || null; // { key, ch, r: papel, f: familia }
  const voz = a => { if (a[0] !== '~') return find('voz', a); const x = find('loop', a.slice(1)); return x && [a, x[1], x[2], x[6].key, x[3], Array.from({ length: 8 }, (_, i) => ['Trozo ' + (i + 1), 0, 0, 120 / x[3]])]; };
  let ac; const mem = () => (ac ||= new OfflineAudioContext(1, 1, SR));

  // Pide solo el trozo necesario; si el servidor no sabe, guarda el archivo entero
  let ranges = null; // ¿sabe el servidor dar trozos? Lo dice la primera petición
  async function get(file, off, len, dir) {
    const r = await fetch(dir + file, off == null ? {} : { headers: { Range: `bytes=${off}-${off + len - 1}` } });
    if (!r.ok) throw new Error(file); const ab = await r.arrayBuffer(); if (r.status === 206) return ab; files.set(file, ab); return null;
  }
  const whole = new Map(), full = (file, dir) => { if (!whole.has(file)) whole.set(file, get(file, null, 0, dir).finally(() => whole.delete(file))); return whole.get(file); };
  async function bytes(file, off, len, dir = 'lib/') {
    if (off != null && !files.has(file)) {
      if (ranges === null) { const p = get(file, off, len, dir); ranges = p.then(x => !!x, () => (ranges = null)); const x = await p; if (x) return x; }
      else if (await ranges) { const x = await get(file, off, len, dir); if (x) return x; }
    }
    if (!files.has(file)) await full(file, dir);
    const f = files.get(file); return off == null ? f : f.slice(off, off + len);
  }
  async function decode(ab, ch = 1) { // quita el silencio que añade el MP3 al principio
    const b = await mem().decodeAudioData(ab), C = Math.min(ch, b.numberOfChannels), xs = Array.from({ length: C }, (_, c) => b.getChannelData(c)); let pk = 0; for (const x of xs) for (const v of x) pk = Math.max(pk, Math.abs(v));
    let i = 0; while (i < b.length && xs.every(x => Math.abs(x[i]) < pk * 0.02)) i++;
    i = Math.max(0, i - 24); const o = mem().createBuffer(C, Math.max(1, b.length - i), b.sampleRate); xs.forEach((x, c) => o.getChannelData(c).set(x.subarray(i))); return o;
  }
  // Los sonidos retirados pasan a su relevo: las canciones viejas siguen sonando
  const KICKS = ['z08', 'z01', 'z22', 'z06', 'z37', 'z29', 'z23'].map(x => `k:${x}:K`), AL = B.alias || {}; function real(id) {
    if (typeof id !== 'string' || id[1] !== ':') return id; const [k, a, n] = id.split(':'); let t;
    if (/[sS]/.test(k)) { t = a[0] === '~' ? AL['l:' + a.slice(1)] : AL['S:' + a]; if (!t) return id; const to = a[0] === '~' ? '~' + t.slice(2) : t.slice(2); return `${k}:${to}` + (n == null ? '' : ':' + (a[0] === '~' ? n : +n % find('voz', to)[5].length)); }
    if (k === 'o' && (a === 'loop' || a === 'fx')) return 'l:hq-1'; if (k === 'o' && a === 'kick') return KICKS[+n % KICKS.length]; return AL[id] || id;
  }
  const renew = P => { for (const T of Object.values(P.tr || {})) { const was = T.snd; T.snd = real(was); if (T.snd !== was && /^S:/.test(T.snd)) T.smp = setRows(T.snd); else for (const r in T.smp || {}) T.smp[r] = real(T.smp[r]); for (const A of Object.values(T.alt || {})) for (const r in A.smp || {}) A.smp[r] = real(A.smp[r]); if (/^o:(loop|fx)/.test(was) && T.k !== 'loop') T.snd = 'S:grito', T.smp = setRows(T.snd); } return P; };
  const part = (x, file) => (x.f ? bytes(x.f + '.mp3', x.o, x.n, 'bank/') : bytes(file, null, 0, 'bank/')); // los nuevos van varios por archivo

  /* El soplido de los discos y las salas: se busca cuánto hay cuando nadie toca, y ahí se cierran solo los agudos. Los golpes pasan enteros */
  function hush(o) {
    const n = o.length, C = o.numberOfChannels, W = 256, m = Math.ceil(n / W); if (m < 40) return; const hi = Array.from({ length: C }, (_, c) => { const x = o.getChannelData(c), l = dsp.biquad(x.slice(), SR, 'lp', 3200, 0.5); return x.map((v, i) => v - l[i]); }), e = new Float32Array(m);
    for (let i = 0; i < m; i++) { let s = 0; for (const h of hi) for (let j = i * W; j < Math.min(n, (i + 1) * W); j++) s += h[j] * h[j]; e[i] = Math.sqrt(s / W / C); }
    const S = [...e].sort((a, b) => a - b), floor = S[m * 0.08 | 0], top = S[m * 0.97 | 0]; if (floor < 1e-5 || top < floor * 5) return; // si suena siempre igual de fuerte no es soplido: es música
    const G = e.map(v => Math.min(1, Math.max(0.12, (v / (floor * 3)) ** 1.6))); let g = G[0]; const X = hi.map((_, c) => o.getChannelData(c)); for (let i = 0; i < n; i++) { const k = i / W | 0, t = Math.max(G[k], G[Math.min(m - 1, k + 1)]); g += (t - g) * (t > g ? 0.02 : 0.0009); for (let c = 0; c < C; c++) X[c][i] -= hi[c][i] * (1 - g); }
  }

  const cuerpo = (o, largo) => { const y = dsp.bombo(Array.from({ length: o.numberOfChannels }, (_, c) => o.getChannelData(c)), o.sampleRate, largo), b = mem().createBuffer(y.length, y[0].length, o.sampleRate); y.forEach((x, c) => b.getChannelData(c).set(x)); return b; };
  async function fetchSound(id) {
    const [k, a, n] = id.split(':');
    if (k === 'b') { const x = find('inst', a), ab = await part(x[4], a + '.mp3'); return Promise.all(x[5].map(async ([m, o, l, v]) => ({ m, v, buf: await decode(ab.slice(o, o + l), 2) }))); }
    if (k === 'k') { const x = find('kit', a), ab = await part(x[4] || {}, `kit-${a}.mp3`), R = x[3], one = async r => { const o = await decode(ab.slice(R[r][0], R[r][0] + R[r][1]), 2); return r === 'K' || /^bombos/.test(a) ? cuerpo(o, /808/.test(x[1] + x[2])) : o; }; return n ? one(n) : Object.fromEntries(await Promise.all(Object.keys(R).map(async r => [r, await one(r)]))); }
    if (k === 'v') { // voz que canta la letra: un clic marca dónde empieza el banco
      const M = B.canto[a], b = await new OfflineAudioContext(1, 1, M.sr).decodeAudioData((await bytes(`canto-${a}.mp3`, null, 0, 'bank/')).slice(0)), x = b.getChannelData(0); let p = 0; for (let i = 0; i < 4000; i++) if (Math.abs(x[i]) > Math.abs(x[p])) p = i;
      return { ...Y.canto.bank(M, x.slice(p + 800, p + 800 + M.len)), id: a };
    }
    if (k === 'S' || k === 'y') return true;
    if (k === 's' && a[0] === '~') { if (!await load('l:' + a.slice(1))) throw new Error(a); const b = ready.get('l:' + a.slice(1)), v = voz(a), L = Math.floor(b.length / 8), o = mem().createBuffer(b.numberOfChannels, L, SR), st = +n * L - 260; for (let c = 0; c < b.numberOfChannels; c++) { const x = b.getChannelData(c), y = o.getChannelData(c); for (let i = 0; i < L; i++) y[i] = x[(st + i + b.length) % b.length] * Math.min(1, i / 90, (L - i) / 400); } return { buf: o, key: v[3], bpm: null }; }
    if (k === 's') { const v = find('voz', a), [, off, len] = v[5][+n]; return { buf: await decode(await bytes(`v-${a}.mp3`, off, len, 'bank/')), key: v[3], bpm: v[4] }; }
    if (k === 'l') { // MP3 con un clic de referencia: se corta en la muestra exacta
      const N = find('loop', a)[5], [pk, off, len] = B.pack?.[a] || [], b = await mem().decodeAudioData((await (pk ? bytes(`frases-${pk}.mp3`, off, len, 'bank/') : bytes(`x-${a}.mp3`, null, 0, 'bank/'))).slice(0)), x = b.getChannelData(0); let p = 0; while (p < 7000 && Math.abs(x[p]) < 0.3) p++; for (let i = p, e = p + 40; i < e; i++) if (Math.abs(x[i]) > Math.abs(x[p])) p = i; // el primero, no el mayor: un bombo puede ganarle
      const st = p + 1764, o = mem().createBuffer(b.numberOfChannels, N, SR); for (let c = 0; c < o.numberOfChannels; c++) o.getChannelData(c).set(b.getChannelData(c).subarray(st, st + N)); if (a !== 'polvo') hush(o); return o;
    }
    if (k === 'u') return own(a);
    if (k === 'i') { // un sample tuyo, tocable por todo el teclado: se busca su nota y se iguala su fuerza
      const { buf } = await own(a), x = buf.getChannelData(0), m = Y.mochila.nota(x, buf.sampleRate), n = Math.min(x.length, buf.sampleRate * 0.4 | 0); let e = 0; for (let i = 0; i < n; i++) e += x[i] * x[i]; const Z = [{ m: m ?? 60, buf }]; Z.o = { rel: 0.12, min: 0.06, g: Math.min(2, 0.16 / (Math.sqrt(e / n) + 1e-6)) }; return Z;
    }
    if (k === 't') { const p = await takeOf(a), o = mem().createBuffer(2, p.l.length, SR); [p.l, p.r].forEach((x, c) => { const y = o.getChannelData(c); for (let i = 0; i < x.length; i++) y[i] = x[i] / 32767; }); return o; }
    if (k === 'w') { await bytes('waves.wav'); return true; }
    if (k === 'f') { const c = dsp.fab(a, +n).mk(SR), b = mem().createBuffer(c.length, c[0].length, SR); c.forEach((x, i) => b.getChannelData(i).set(x)); return a === 'K' ? cuerpo(b) : b; }
    const [, off, len] = L.one[a][+n]; return decode(await bytes(`one/${a}.mp3`, off, len));
  }
  let own = () => Promise.reject(); // lo pone la interfaz: lee el audio guardado
  function load(id) {
    id = real(id);     if (!id || id[1] !== ':' || ready.has(id)) return Promise.resolve(true); if (id[0] === 'p') return Y.pieza.get(id.split(':')[1]).then(() => true, () => false);
    if (!busy.has(id)) busy.set(id, fetchSound(id).then(v => { ready.set(id, v); if (meta(id)) room(id); return true; }, () => false).finally(() => busy.delete(id)));
    return busy.get(id);
  }
  // Los bucles largos pesan: se guardan los últimos y los que usa la canción
  const recent = [], room = id => { recent.push(id); const P = Y.engine?.live?.P, keep = new Set(P?.tr ? used(P) : []); for (let i = 0; recent.length > 24 && i < recent.length - 1;) { if (keep.has(recent[i])) i++; else { const x = recent.splice(i, 1)[0]; ready.delete(x); fitted.delete(x); } } };
  const used = P => Object.values(P.tr).flatMap(t => [t.snd, ...Object.values(t.smp || {}), ...Object.values(t.alt || {}).flatMap(a => Object.values(a.smp || {}))]).filter(Boolean).concat('k:estudio');
  const ensure = async P => { const ok = (await Promise.all(used(P).map(load))).every(Boolean); for (const id of used(P)) if (id?.startsWith('s:')) { phrase(id, P); await new Promise(r => setTimeout(r)); } for (const id of used(P)) if (meta(id)) await fit(id, P); if (used(P).some(id => id?.startsWith('p:')) && !await Y.pieza.cook(P)) return false; return ok; };
  // Un bucle con tono se lleva al tono y al tempo de la canción por separado: ni ardilla ni monstruo
  const fitted = new Map(), cooking = new Map(); let line = Promise.resolve();
  const want = (id, P) => { const m = meta(id), semi = wrap(P.key - m.key), M = Math.round(960 / P.bpm * SR * Math.pow(2, semi / 12)); return { M, semi }; };
  function fit(id, P) {
    const { M } = want(id, P), b = ready.get(id), have = fitted.get(id); if (have?.M === M) return Promise.resolve(true); const k = id + M; if (cooking.has(k)) return cooking.get(k);
    const p = line = line.then(() => load(id)).then(async () => {
      const b = ready.get(id); if (!b) return false; if (want(id, P).M !== M) return true; // ya han cambiado el tono o el tempo otra vez
      if (Math.abs(M / b.length - 1) < 0.004) { fitted.set(id, { M, buf: b }); return true; }
      const y = await dsp.restretch([b.getChannelData(0), b.getChannelData(b.numberOfChannels - 1)], M, () => new Promise(r => setTimeout(r))), o = mem().createBuffer(2, M, SR); y.forEach((x, c) => o.getChannelData(c).set(x)); fitted.set(id, { M, buf: o }); return true;
    }).finally(() => cooking.delete(k)); cooking.set(k, p); return p;
  }
  // Mientras se prepara suena la última versión buena, o nada si la que hay desafinaría
  function loop(id, P) { if (id[0] === 'p') return null; if (!meta(id)) return ready.get(id) || (load(id), null); const h = fitted.get(id); if (h && h.M === want(id, P).M) return h.buf; fit(id, P); return null; }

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
    if (k === 'b') return find('inst', a)?.[1] || a; if (k === 'y') return Y.sinte.PRE[a]?.n || a;
    if (k === 'k') { const x = find('kit', a); return !x ? a : /^bombos/.test(a) ? `Bombo ${+n + 1 + (a === 'bombos2' ? 8 : 0)}` : n ? `${ROW[n]}, ${x[1]}` : x[1]; }
    if (k === 'l') return find('loop', a)?.[1] || a;
    if (k === 'p') return Y.pieza.name(id); if (k === 'v') return B.canto[a]?.n || a; if (k === 't') return takes[a]?.n || 'Tu voz';
    if (k === 'S') return a === 'mix' ? 'Tus samples' : a[0] === '~' ? voz(a)[1] + ', troceado' : SETS.find(x => x[0] === a)?.[1] || a;
    if (k === 's') return voz(a)?.[5][+n]?.[0] || a;
    if (k === 'u' || k === 'i') return ownNames[a] || 'Tu audio';
    if (k === 'w') return (waveName[a] || ['Onda', a]).join(' ');
    if (k === 'f') return `${dsp.fab(a, +n).n} ${+n + 1}`;
    return L.one[a]?.[+n]?.[0] || id;
  }
  // Juegos de voz: siete frases de la misma sesión, una por fila
  const V7 = [
    ['fs', 'I Can Feel It 1|Hold on to My Love|Freedom 1|Save Me|Come On 1|Woo-Hoo 1|Hey Hey 1'], ['ab', "Take Me Higher|Turn Me Out|All Night Long|What You've Got 1|Show Me 1|Ooh 1|Yeah 3"], ['f', 'Freedom|You Make Me Crazy|To Be Free 1|I Feel Alive|Hey Baby|Scat 2|Oh'],
    ['e', 'Come On and Set Me Free|All Night Long 1|What You Do to Me 1|In Your Eyes|Body|Ohh|Ha'], ['es', "Your Love|Take Me Higher|Don't Walk Away|The Sun Goes Down|Lose My Mind|Oh Baby|Forever"], ['c', "Never Thought I'd Be With You|Come With Me|Mi Amor|Besame|Baila|No No No|Ah"],
    ['grito', 'Bring The Beat In 1|Here We Go 1|Check It Out 1|Come On 1|Move 1|Rhythm 1|Hey 1'], ['grito2', 'Can You Handle It 1|Rewind 1|Vibe Wit Me 1|I Like It 1|Body Language|Yeah Baby|Bring it Back Now 1'], ['susurro', 'Come to Me|Touch Me|Show Me What You Want|Deeper|Fantasy|Breathe|Desire'], ['latina', 'Baila Conmigo|Esta Noche|En Fuego|Que Rico 1|Mi Amor|Vamos|Ay 1'],
    ['discurso', 'We Are All Connected|The Power of Dreams|Close Your Eyes 1|There is No Reality|The Universal Chaos|Technology is Magic|Continuous'], ['rebelde', "We are the Resistance|They Can't Control Us|Open Your Eyes 1|Wake Up 1|Rise Up|This is a Revolution 1|Listen Up 1"],
    ['moda', "Welcome to the Fashion Show|Express Yourself|You've Got It 1|The World is Your Runway|Fabulous 1|Classy|Do You Feel Beautiful"], ['cine', "Good Evening Ladies and Gentlemen 1|Lights Camera Action 1|It's Showtime 1|Are You Ready to Party|The Show Must Go On 1|Take My Picture 1|VIP"],
    ['calma', 'You Are Peaceful|We Are All Connected|Let it Go|Close Your Eyes|Go Deeper|Breathe|We Are One'], ['maquina', "Access Granted|Transmission Complete|We're Being Monitored|Pattern Not Recognized|Sequence Complete|System Error|Hello 1"], ['fuerza', 'Elevate|Energy|Harmony|Unity|Spirit|Power|Uplifting'],
  ];
  const kindOf = id => (/^ck/.test(id) ? 'Canciones cantadas' : /^ad\d/.test(id) ? 'Adornos' : /^(moda|cine|calma|maquina|fuerza|boca)$/.test(id) ? 'Voz hablada' : /^e[a-df-gm]$|^ee$/.test(id) ? 'Etéreas' : /^(fisk|norf|south|dinw)/.test(id) ? 'Góspel antiguo' : /^(grito|sus|lat|dis|reb)/.test(id) ? 'Voz hablada' : 'Cantantes');
  const SETS = B.voz.map(v => { const L = v[5], w = V7.find(x => x[0] === v[0])?.[1].split('|').map(n => { let i = L.findIndex(x => x[0] === n); if (i < 0) i = L.findIndex(x => x[0].startsWith(n.replace(/ \d$/, ''))); return i; }).filter(i => i >= 0); return [v[0], v[1], v[2], kindOf(v[0]), (w || L.map((_, i) => i)).slice(0, 7)]; });
  const setRows = id => id[2] === '~' ? Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(r => [r, `s:${id.slice(2)}:${r}`])) : Object.fromEntries((SETS.find(x => 'S:' + x[0] === id)?.[4] || []).map((n, r) => [r, `s:${id.slice(2)}:${n}`]));
  // Las frases de esa garganta que aún no se han usado, para que ninguna canción repita siempre las mismas
  const more = (id, not = []) => { const v = voz(id.slice(2)); return v ? v[5].map((x, i) => [i, x[3]]).filter(([i]) => !not.includes(`s:${v[0]}:${i}`) && !/^(Percussion|Breath)/.test(v[5][i][0])) : []; };
  const partes = id => { const v = /^S:ck/.test(id || '') && voz(id.slice(2)); return v ? v[6] : null; }, singsIn = id => voz((id || '').slice(2))?.[3] ?? null;
  const secs = d => d.toFixed(1).replace('.', ',') + ' s', phrases = () => { // las siete elegidas de cada sesión van delante; etéreas y góspel, en una carpeta cada una
    const by = new Map(); for (const v of B.voz) { const s = SETS.find(x => x[0] === v[0]), g = /Etéreas|Adornos/.test(s[3]) ? s[3] : v[1], it = v[5].map((x, i) => [`s:${v[0]}:${i}`, x[0], `${v[1]}, ${secs(x[3])}`]); if (!by.has(g)) by.set(g, []); by.get(g).push(...s[4].map(i => it[i]), ...it.filter((_, i) => !s[4].includes(i))); }
    return [...by].map(([n, items]) => ({ n, items }));
  };
  const TONAL = ['Piano', 'Rhodes y Wurli', 'Órgano', 'Guitarra', 'Bajo', 'Cuerdas', 'Vientos', 'Arpegios', 'Rave', 'Baile', 'Discos'];
  const loops = tonal => { const by = new Map(tonal ? TONAL.map(n => [n, []]) : []); for (const x of B.loop) { if (!!x[6] !== !!tonal) continue; const c = x[4] || 'Percusión a mano'; if (!by.has(c)) by.set(c, []); by.get(c).push(['l:' + x[0], x[1], tonal ? `${x[2]}. ${Y.data.NOTES[Math.round(x[6].key) % 12]} menor, ${Math.round(x[3])}` : x[2]]); } return [...by].filter(x => x[1].length).map(([n, items]) => ({ n, items })); };
  // ¿Cuánto comparten las notas del bucle con los acordes de la canción, compás a compás? 1 = calcado
  const suits = (id, P) => { const m = meta(id); if (!m) return 0; let s = 0; for (let i = 0; i < 4; i++) { const a = Y.data.tones(P, m.ch[i]).slice(0, 4), b = Y.data.tones(P, P.chords[i]).slice(0, 4); s += a.filter(x => b.includes(x)).length / 4; } return s / 4; };
  // Todo lo que se puede soltar en una canción, para el explorador de samples
  let all;
  const FRESH = { 1: /^l:(anden|azoteas|enero|tottenham|deptford|lewisham|croydon|gante|charleroi|vidigal|rocinha)-/, 0: /^l:(te|sh|f2)-/ }, news = tonal => { // lo último, mezclado para que no salgan veinte pianos seguidos
    const G = loops(tonal).map(g => g.items.filter(x => FRESH[+tonal].test(x[0]))), items = []; for (let i = 0; G.some(g => i < g.length); i++) for (const g of G) if (g[i]) items.push(g[i]); return { n: 'Novedades', h: tonal ? 'Melodías' : 'Baterías', items, dup: true };
  };
  const samples = () => all ||= [
    news(true), news(false), ...phrases().map(g => ({ ...g, h: 'Voces' })), ...loops(true).map(g => ({ ...g, h: 'Melodías' })), ...loops().map(g => ({ ...g, h: 'Baterías' })),
    ...[['K', 'Bombos'], ['c', 'Palmas'], ['s', 'Cajas'], ['h', 'Charles'], ['k', 'Shakers'], ['p', 'Percusión aguda'], ['q', 'Percusión grave']].map(([r, n]) => ({ n, h: 'Golpes', row: r, items: catalog(r === 'K' ? 'kick' : 'rhythm', r).slice(1).flatMap(g => g.items).map(x => [x[0], x[1], x[2] || '']) })),
  ];
  // Una frase, en el tono y al tempo de la canción
  const cooked = new Map(), wrap = d => ((d % 12) + 17) % 12 - 5, slow = (bpm, P) => (bpm ? Math.max(0.7, Math.min(1.4, bpm / P.bpm)) : 1);
  function phrase(id, P) {
    const v = ready.get(id); if (!v) { load(id); return null; }
    const semi = v.key == null ? 0 : wrap(P.key - v.key), rate = Math.pow(2, semi / 12), f = slow(v.bpm, P) * rate, k = `${id}|${semi}|${f.toFixed(3)}`; if (cooked.has(k)) return cooked.get(k);
    let buf = v.buf; if (Math.abs(f - 1) > 0.02 && id[2] !== '~') { const y = dsp.stretch(buf.getChannelData(0), f); buf = mem().createBuffer(1, y.length, buf.sampleRate); buf.getChannelData(0).set(y); }
    const r = { buf, rate, dur: buf.duration / rate }; if (cooked.size > 80) cooked.delete(cooked.keys().next().value); cooked.set(k, r); return r;
  }
  const steps = (id, P) => { const [, a, n] = (id || '::').split(':'), v = a && voz(a); return a[0] === '~' ? 8 : v ? Math.max(1, Math.min(64, Math.ceil(v[5][+n][3] * slow(v[4], P) / (15 / P.bpm) - 0.35))) : 4; };

  // [{ n: carpeta, items: [[id, nombre, descripción]] }]
  const memo = {}, CATS = { bass: ['Bajos'], chords: ['Pianos', 'Teclas', 'Órganos', 'Stabs', 'Sintes', 'Guitarras', 'Cuerdas y pads', 'Melodías'], lead: ['Sintes', 'Melodías', 'Vientos', 'Guitarras', 'Pianos', 'Teclas', 'Órganos', 'Cuerdas y pads'], vox: ['Voces'] };
  for (const x of B.inst) { if (/^(steinway|grancola|vertical|knight|fieltro|warp|roto|nueva)$/.test(x[0]) && x[3] === 'Teclas') x[3] = 'Pianos'; else if (/^(alto|baritono|cantante|clarinete|fagot|flauta|fliscorno|oboe|saxo|saxolargo|sordina|staccato|travesera|trombon|trompa|trompatap|trompeta|tuba)$/.test(x[0])) x[3] = 'Vientos'; }
  function catalog(k, row) {
    const key = k + (row || ''); if (memo[key]) return memo[key]; const kits = B.kit.filter(x => !/^bombos/.test(x[0])), out = [];
    if (k === 'kick' || (k === 'rhythm' && row)) {
      const r = k === 'kick' ? 'K' : row;
      out.push({ n: 'Cajas enteras', items: kits.map(x => ['k:' + x[0], x[1], x[2]]) }, { n: ROW[r] + ' de cada caja', items: kits.map(x => [`k:${x[0]}:${r}`, x[1], '']) });
      if (k === 'kick') out.push({ n: 'Más bombos', items: Object.keys(find('kit', 'bombos')[3]).map((_, i) => ['k:bombos:' + i, 'Bombo ' + (i + 1), ['largo y suave', 'corto, con pegada', 'subgrave', 'seco, a 12 bits', 'sucio', 'gordo', 'de cinta', 'con aire'][i]]).concat(Object.keys(find('kit', 'bombos2')[3]).map((_, i) => ['k:bombos2:' + i, 'Bombo ' + (i + 9), 'de pack de house'])) });
      for (const [g, re, n] of FROM[r] || []) out.push({ n, items: (L.one[g] || []).map((x, i) => [`o:${g}:${i}`, x[0], '']).filter(x => re.test(x[1])) });
    } else if (k === 'rhythm') out.push({ n: 'Cajas enteras', items: kits.map(x => ['k:' + x[0], x[1], x[2]]) });
    else if (k === 'loop') out.push(...loops(true), ...loops());
    else if (k === 'vox' && row != null) out.push(...phrases());
    else if (k === 'vox') { out.push({ n: 'Cantan tu letra', items: Object.entries(B.canto).map(([id, x]) => ['v:' + id, x.n, x.d]) }); for (const c of ['Cantantes', 'Canciones cantadas', 'Etéreas', 'Adornos', 'Voz hablada']) out.push({ n: c, items: SETS.filter(x => x[3] === c).map(x => ['S:' + x[0], x[1], x[2]]) }); out.push({ n: 'Voces tocadas', items: B.inst.filter(x => x[3] === 'Voces').map(x => ['b:' + x[0], x[1], x[2]]) }); }
    else { const N = new Map((B.nota?.[k] || '').split(' ').map((x, i) => [x, i])), at = x => N.get(x[0]) ?? 999; for (const c of CATS[k]) out.push({ n: c, items: B.inst.filter(x => x[3] === c).sort((a, b) => at(a) - at(b)).map(x => ['b:' + x[0], x[1], x[2]]) }); out.splice(1, 0, ...(Y.sinte.CARP[k] || [])); } // los que mejor suenan, primero
    return (memo[key] = out);
  }

  Y.lib = {
    real, renew, more, partes, singsIn, load, ensure, loop, fit, tune: meta, suits, loops, name, catalog, samples, phrase, steps, setRows, wave, meta: id => (id[0] === 'i' ? ready.get(id)?.o || { g: 1 } : find('inst', id.slice(2))[4]),
    setOwn(fn, names) { own = fn; ownNames = names; }, forget: id => { ready.delete(id); fitted.delete(id); }, setTakes(fn, m) { takeOf = fn; takes = m; },
    voiceBank: id => ready.get(id) || (load(id), null), buffer: id => ready.get(id) || (load(id), null), inst: id => ready.get(id) || (load(id), null),
    sliced: id => (/^u:/.test(id) ? ready.get(id) || (load(id), null) : null),
  };
})();
