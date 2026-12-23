/* Canta lo que escribas: parte la letra en sílabas, las busca en un banco de voz (bank/canto.js, tools/voz.py)
   y las encadena vuelta a vuelta de cuerda vocal, cada una en la nota que toca. */
window.Y = window.Y || {};
(() => {
  // ---------- Letra → sílabas ----------
  const CL = /^[pbtdkgf]r$|^[pbkgf]l$/, plain = s => s.normalize('NFD').replace(/(?!\u0303)[\u0300-\u0307\u0309-\u036f]/g, '').normalize('NFC');
  function sounds(w) { // una palabra, en sonidos: {c} consonante, {v} vocal (h: fuerte o con tilde, tl: tilde)
    const o = [], s = w.toLowerCase().normalize('NFC'); const C = c => o.push({ c }), V = (v, h, tl) => o.push({ v, h, tl });
    for (let i = 0; i < s.length; i++) {
      const c = s[i], n = plain(s[i + 1] || ''), n2 = plain(s[i + 2] || ''), front = /[ei]/;
      if (/[aeiouáéíóúü]/.test(c)) { const v = plain(c).replace('ü', 'u'), tl = /[áéíóú]/.test(c); V(v, tl || /[aeo]/.test(v), tl); }
      else if (c === 'c' && n === 'h') { C('ch'); i++; } else if (c === 's' && n === 'h') { C('ch'); i++; } else if (c === 'l' && n === 'l') { C('y'); i++; } else if (c === 'r' && n === 'r') { C('rr'); i++; }
      else if (c === 'q') { C('k'); if (n === 'u') i++; } else if (c === 'c') C(front.test(n) ? 'z' : 'k'); else if (c === 'g') { if (n === 'u' && front.test(n2) && s[i + 1] !== 'ü') { C('g'); i++; } else C(front.test(n) ? 'j' : 'g'); }
      else if (c === 'y') { if (/[aeiou]/.test(n)) C('y'); else V('i', false); } else if (c === 'r') C(i === 0 || /[nls]/.test(s[i - 1]) ? 'rr' : 'r');
      else if (c === 'v') C('b'); else if (c === 'w') { C('g'); V('u', false); } else if (c === 'x') { if (i) C('k'); C('s'); } else if (/[pbtdkfzsjmnñl]/.test(c)) C(c);
    }
    return o;
  }
  function word(w) {
    const S = sounds(w), nuc = []; // núcleos: dos vocales van juntas si una es floja
    S.forEach((x, i) => { if (!x.v) return; const L = nuc.at(-1), p = L && L.i.at(-1) === i - 1; if (p && !(x.h && S[i - 1].h) && L.i.length < 3 && !(x.tl && !/[aeo]/.test(x.v)) && !(S[i - 1].tl && !/[aeo]/.test(S[i - 1].v)) && x.v !== S[i - 1].v) L.i.push(i); else nuc.push({ i: [i] }); });
    if (!nuc.length) return []; const out = nuc.map(n => ({ on: '', v: n.i.map(i => S[i].v), co: [], tl: n.i.some(i => S[i].tl) }));
    const con = (a, b) => S.slice(a, b).map(x => x.c), first = con(0, nuc[0].i[0]); out[0].on = CL.test(first.slice(-2).join('')) ? first.slice(-2).join('') : first.at(-1) || '';
    for (let k = 1; k < nuc.length; k++) { const c = con(nuc[k - 1].i.at(-1) + 1, nuc[k].i[0]), t = c.slice(-2).join(''), n = c.length > 1 && CL.test(t) ? 2 : Math.min(1, c.length); out[k].on = c.slice(c.length - n).join(''); out[k - 1].co = c.slice(0, c.length - n); }
    out.at(-1).co = con(nuc.at(-1).i.at(-1) + 1, S.length); for (const s of out) s.co = s.co.map(c => ({ m: 'n', ñ: 'n', rr: 'r', y: '' }[c] ?? c)).filter(c => /^[nsrlz]$/.test(c)).slice(0, 1);
    const st = out.findIndex(s => s.tl), k = st >= 0 ? st : /[aeiouns]$/.test(plain(w.toLowerCase())) ? Math.max(0, out.length - 2) : out.length - 1; out.forEach((s, i) => { s.st = i === k && w.length > 2; s.w = i === 0; }); return out;
  }
  const syl = line => (line.match(/[\p{L}]+/gu) || []).flatMap(w => word(w)), lines = t => (t || '').split(/[\n/]+/).map(syl).filter(l => l.length);
  // Reparte las sílabas entre las notas. Sobran notas: la última vocal se alarga. Sobran sílabas: las notas largas se parten
  function lay(S, N) {
    if (!S.length || !N.length) return []; let L = [...N].sort((a, b) => a.s - b.s).map(n => ({ ...n }));
    while (L.length < S.length) { let k = 0; L.forEach((n, i) => { if (n.l > L[k].l) k = i; }); const n = L[k]; if (n.l <= 0.5) break; const h = n.l > 1 ? Math.ceil(n.l / 2) : n.l / 2; L.splice(k, 1, { ...n, l: h }, { ...n, s: n.s + h, l: n.l - h }); }
    const out = [], extra = L.length - S.length, at = new Set(); // las notas de más caen donde hay acento, y nunca al principio de la frase
    if (extra > 0) { const cand = S.map((s, i) => [s.st ? 1 : 0, i]).sort((a, b) => b[0] - a[0] || b[1] - a[1]); for (let k = 0; k < extra; k++) at.add(cand[k % cand.length][1] + ':' + Math.floor(k / cand.length)); }
    let j = 0; S.forEach((s, i) => { let n = 1; while (at.has(i + ':' + (n - 1))) n++; for (let k = 0; k < n && j < L.length; k++, j++) out.push({ ...L[j], y: { on: k ? '' : s.on, v: k ? [s.v.at(-1) === 'i' && s.v.length > 1 ? s.v.at(-2) : s.v.at(-1)] : s.v, co: k === n - 1 ? s.co : [], tie: k > 0 } }); });
    return out;
  }

  // ---------- Garganta ----------
  function bank(M, pcm) { const U = {}; for (const [k, c, v, at, n, vs, st, en, mk, on] of M.u) U[k + c + v] = { x: pcm.subarray(at, at + n), vs, st, en, mk, on }; return { U, per: M.per, sr: M.sr }; }
  // Cuánto se adelanta la consonante: [muestras de soplo, cuánto se acelera lo sonoro, total]
  function lead(B, H, room = 0.17) { const cs = Math.max(0, H.on - H.vs), v = cs / Math.max(1, cs / (0.09 * B.sr)), q = Math.max(1, (H.vs + v) / (room * B.sr)); return [Math.round(H.vs / q), cs / Math.max(1, v / q) || 1, Math.round((H.vs + v) / q)]; }
  const ess = c => (/s|tʃ|ch|S/.test(c) ? 0.42 : /[zθfx]/.test(c) ? 0.8 : 1); // las eses, a raya: cantadas y con compresor silban
  // Una sílaba en una nota. Devuelve la onda y cuántos segundos antes del golpe empieza (las consonantes van por delante)
  function sing(B, y, f, d, o = {}) {
    const { U, per, sr } = B, H = U['o' + y.on + y.v[0]] || U['o' + y.v[0]]; if (!H) return null; const nx = o.nx, cu = y.co[0] ? U['c' + y.co[0] + y.v.at(-1)] : nx?.on ? U['v' + (nx.on[1] === 'l' || nx.on[1] === 'r' && nx.on !== 'rr' ? nx.on[0] : nx.on) + y.v.at(-1)] : null;
    const [un, k, pre] = lead(B, H, o.room), D = Math.max(0.05 * sr, Math.round(d * sr) - (nx ? lead(B, U['o' + nx.on + nx.v[0]] || H, o.room)[2] : 0));
    const cv = cu ? cu.en : 0, ct = cu ? cu.x.length - cu.en : 0, cv2 = cu ? Math.min(cv, D * 0.45) : 0, tail = cu && y.co[0] ? Math.min(ct, 0.13 * sr, nx ? D * 0.4 : 1e9) : 0, N = pre + D + Math.round(tail) + 2 * per + 400, out = new Float32Array(N);
    const sk0 = H.vs - Math.round(un); for (let i = 0; i < un; i++) out[i] += H.x[sk0 + i] * ess(y.on) * Math.min(1, i / 60) * Math.min(1, (un - i) / 60);
    const end = pre + D - (y.co[0] && nx ? tail * 0.7 : 0), cAt = cu ? end - Math.round(cv2) : 1e9, X = Math.round(0.035 * sr), rnd = o.rnd || Math.random, F = [f, o.from || f], hard = o.hard ?? 0.5, dr = (rnd() - 0.5) * 0.12 * (1 - hard);
    const V = y.v, glide = i => U['o' + V[i]], segs = V.length === 1 ? [[H, 0]] : V.length === 2 ? (/[iu]/.test(V[0]) && !/[iu]/.test(V[1]) ? [[H, 0], [glide(1), pre + Math.min(0.07 * sr, D * 0.25)]] : [[H, 0], [glide(1), pre + D * 0.6]]) : [[H, 0], [glide(1), pre + Math.min(0.07 * sr, D * 0.2)], [glide(2), pre + D * 0.7]];
    const grain = (u, src, at, g) => { // dos vueltas con ventana, colocadas con precisión de fracción de muestra
      const m = u.mk + Math.round((src - u.mk) / per) * per, a = Math.ceil(at - per), z = Math.floor(at + per); for (let i = Math.max(0, a); i <= z && i < N; i++) { const q = i - at, p = m + q, j = Math.floor(p); if (j < 0 || j + 1 >= u.x.length) continue; const fr = p - j; out[i] += (u.x[j] * (1 - fr) + u.x[j + 1] * fr) * (0.5 + 0.5 * Math.cos(Math.PI * q / per)) * g; }
    };
    const still = (u, t) => { const L = Math.max(per * 2, u.en - u.st - per), q = (t * 0.35) % (2 * L); return u.st + (q < L ? q : 2 * L - q); };
    let t = un, ph = 0; const stop = cu ? cAt + cv2 + X : end + 0.03 * sr;
    while (t < stop && t < N) {
      const s = (t - pre) / sr, leg = y.tie || o.from ? Math.exp(-Math.max(0, s + 0.02) / (hard > 0.8 ? 0.006 : 0.03)) : 0, scoop = o.from || hard > 0.8 ? 0 : -0.9 * Math.exp(-Math.max(0, s + 0.05) / 0.04) * (1 - hard), vib = d > 0.3 ? Math.min(1, Math.max(0, (s - 0.22) / 0.3)) * 0.32 * (1 - hard * 0.75) * Math.sin(2 * Math.PI * 5.5 * s) : 0;
      const fq = F[0] * Math.pow(F[1] / F[0], leg) * Math.pow(2, (scoop + vib + dr) / 12), T = sr / fq, g0 = Math.min(1, T / per * 1.05) * (t < un + 3 * per && un ? 0.7 : 1);
      let env = Math.min(1, (t - un + per) / (y.on ? per * 2 : 0.018 * sr)) * (1 - 0.18 * Math.min(1, Math.max(0, s) / Math.max(0.2, d))); if (!cu && t > end - 0.045 * sr) env *= Math.max(0, (stop - t) / (0.075 * sr));
      const cx = cu ? Math.min(1, Math.max(0, (t - cAt + X) / X)) : 0; let w = 1;
      if (cx < 1) for (let i = segs.length - 1; i >= 0 && w > 0; i--) { const [u, a] = segs[i], XX = 0.075 * sr, m = i ? Math.min(1, Math.max(0, (t - a + XX / 2) / XX)) : 1; if (m > 0) { const q = H.vs + (t - un) * (t < pre ? k : 1); grain(u, u === H && q < H.st ? q : still(u, t), t, g0 * env * w * m * (1 - cx)); } w *= 1 - m; }
      if (cx > 0 && cu) { const q = (t - cAt) * (cv / Math.max(1, cv2)) + (cx < 1 ? 0 : 0); if (q < cv) grain(cu, Math.max(0, q), t, g0 * env * cx); else if (!/[szk]/.test(y.co[0])) grain(cu, Math.min(cu.x.length - per, cv + (q - cv)), t, g0 * env * Math.max(0, 1 - (q - cv) / (0.09 * sr))); }
      t += T; if (++ph > 9000) break;
    }
    if (cu && /[szk]/.test(y.co[0])) { const a = Math.round(cAt + cv2), n = Math.round(tail); for (let i = 0; i < n && a + i < N; i++) out[a + i] += cu.x[cu.en + i] * Math.min(1, i / 60) * Math.min(1, (n - i) / (n * 0.4)) * 0.8 * ess(y.co[0]); }
    return { x: out, pre: pre / sr };
  }

  // ---------- De la letra a la canción ----------
  // Las estrofas se separan con una línea en blanco. La primera es el estribillo, salvo que alguna diga «Estrofa» o «Estribillo»
  const memo = new Map(), keep = (k, f) => { if (!memo.has(k)) { if (memo.size > 300) memo.delete(memo.keys().next().value); memo.set(k, f()); } return memo.get(k); };
  function stanzas(text) {
    return keep('t' + text, () => {
      const S = (text || '').split(/\n\s*\n/).map(b => { const m = b.match(/^\s*[[(]?(estribillo|coro|hook|estrofa|verso|puente)[^\n:]*[\])]?:?\s*(\n|(?<=:))/i); return { v: m ? /estrofa|verso|puente/i.test(m[1]) : null, L: lines(m ? b.slice(m[0].length) : b) }; }).filter(s => s.L.length), tag = S.some(s => s.v != null);
      const H = S.filter((s, i) => (tag ? s.v === false : i === 0)), V = S.filter((s, i) => (tag ? s.v !== false : i > 0)); return { hook: (H.length ? H : S).flatMap(s => s.L), verse: V.flatMap(s => s.L) };
    });
  }
  // Lo que se canta en estos dos compases. sec: la sección (null = bucle)
  function part(T, sec, bar) {
    const S = stanzas(T.let), vs = sec?.t === 'groove' && S.verse.length, L = vs ? S.verse : S.hook, half = bar % 4 >> 1, N = half && T.b?.notes?.length ? T.b.notes : T.notes; if (!L.length || !N?.length) return [];
    const line = L[(((bar >> 2) + (sec?.vb || 0)) * 2 + half) % L.length], low = vs ? 2 : 0; return keep(JSON.stringify([line, N, low]), () => lay(line, N.map(n => ({ ...n, r: Math.max(0, n.r - low) }))));
  }
  // Escribe una melodía a la medida de la letra: los acentos caen en su sitio y al final se respira
  function melody(P, T, rnd = Math.random) {
    const D = Y.data, S = stanzas(T.let), L = S.hook, pick = a => a[rnd() * a.length | 0]; if (!L.length) return; const fast = 60 / P.bpm < 0.5, half = P.bpm > 118 && !P.hop;
    const rhythm = line => { let B, bs = -1e9; const n = line.length; for (let k = 0; k < 160; k++) {
      let s = pick([0, 0, 2, 4]); const N = [], room = 28 - s, base = Math.max(1, Math.min(4, room / n)); for (let i = 0; i < n; i++) { const y = line[i]; let l = pick(base > 3 ? [2, 3, 4, 4, 6] : base > 2 ? [2, 2, 3, 4] : base > 1.4 ? [1, 2, 2, 3] : [1, 1, 2]); if (y.st && rnd() < 0.5) l++; if (i === n - 1) l = Math.max(4, Math.min(8, 32 - s)); N.push({ s, l }); s += l; }
      if (s > 32) continue; let v = 0; N.forEach((x, i) => { const y = line[i]; v += y.st ? (x.s % 4 === 0 ? 1 : x.s % 2 === 0 ? 0.5 : -0.4) : x.s % 8 === 0 && i ? -0.3 : 0; if (x.l === 1 && half) v -= 0.25; }); v = v / n * 3 - Math.abs(s - 26) * 0.06 + (N.some(x => x.s % 4 === 3 || x.s % 4 === 2) ? 0.3 : 0) + rnd() * 0.5; if (v > bs) { bs = v; B = N; } } return B || line.map((_, i) => ({ s: Math.floor(i * 28 / n), l: Math.max(1, Math.floor(28 / n)) })); };
    const pc = r => D.PENTA[r % 5], tune = (N, line, bars, like) => { let B, bs = -1e9; const ch = bars.map(b => D.tones(P, P.chords[b])); for (let k = 0; k < 140; k++) {
      let r = 1 + (rnd() * 4 | 0); const R = N.map((x, i) => { const now = r; if (like && i < like.length - 2 && rnd() < 0.9) return like[i].r; r += pick([0, 1, 1, -1, -1, 2, -2, 0]); r = Math.max(0, Math.min(6, r)); return now; }); let v = 0;
      N.forEach((x, i) => { const C = ch[Math.min(1, x.s >> 4)], q = pc(R[i]), w = (line[i]?.st ? 1 : 0.4) * (x.l > 3 ? 1.5 : 1); v += C.includes(q) ? w : C.some(c => (c - q + 12) % 12 === 1 || (q - c + 12) % 12 === 1) ? -1.5 * w : 0; if (i) { const j = Math.abs(R[i] - R[i - 1]); if (j > 2) v -= j * 0.4; } }); v /= Math.sqrt(N.length);
      const span = Math.max(...R) - Math.min(...R); v -= span < 2 ? 1 : span > 5 ? 0.6 : 0; if (R.at(-1) === 0 || R.at(-1) === 5) v += like ? 0.6 : 0.1; v += rnd() * 0.4; if (v > bs) { bs = v; B = R; } } return N.map((x, i) => ({ ...x, r: B[i] })); };
    const a = L[0], b = L[1] || L[0], ra = rhythm(a), A = tune(ra, a, [0, 1]), rb = Math.abs(a.length - b.length) < 1 ? ra.map(x => ({ ...x })) : rhythm(b); T.notes = A; T.b = { notes: tune(rb, b, [2, 3], A) };
  }

  // Letras de reserva, por si no hay conexión con Claude. Escritas para esta app
  const LETRAS = {
    triste: ['si me ves en la ventana\nno me digas que te vas\n\nguardé tu voz en el teléfono\ny la pongo al despertar', 'todavía huele a lluvia\nla chaqueta que me diste\n\nhe contado las farolas\ndesde el día que te fuiste', 'cuídate por mí esta noche\nque yo cuido lo demás\n\nno era un sitio, eras tú\nel que daba claridad'],
    baile: ['quédate un poco más\nque la noche no se acaba\n\nse ha parado el reloj\ny ninguno dice nada', 'dame tu mano y sube\nque aquí arriba no hay pena\n\nlos zapatos en la mano\ny la calle siempre llena', 'no me sueltes ahora\nque está sonando la nuestra\n\ntres de la mañana\ny la luna de respuesta'],
    calle: ['yo vengo de abajo\nno me cuentes la historia\n\ncuatro en el portal\ny una sola memoria', 'mira cómo late el barrio\ncuando nadie está mirando\n\nllevo el frío en los bolsillos\ny la noche trabajando'],
    duro: ['más fuerte que ayer\nno pares, no pares\n\nsudor y metal\nluces en los mares', 'baja la persiana\nsube la energía'],
  };
  const reserva = P => { const s = P.style, L = LETRAS[/carta|niebla|detroit|rimini/.test(s) ? 'triste' : /bloque|escalera|mascara|buhardilla|parque|tienda/.test(s) ? 'calle' : /fundicion|chicago|sheffield|baile/.test(s) ? 'duro' : 'baile']; return L[Math.random() * L.length | 0]; };

  // ---------- Al vuelo, para el motor ----------
  const cache = new Map();
  function voice(ctx, B, e, o) { // guarda cada sílaba ya cantada: en un bucle solo se calcula una vez
    const y = e.y, k = [B.id, y.on, y.v.join(''), y.co.join(''), y.tie ? 1 : 0, e.nx?.on ?? '-', e.nx?.v[0] ?? '', o.f.toFixed(2), (o.from || 0).toFixed(2), o.d.toFixed(3), o.hard, o.salt || 0].join('|');
    if (!cache.has(k)) { let h = 7; for (const c of k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822519) + 1) >>> 0) / 4294967296, r = sing(B, y, o.f, o.d, { from: o.from, hard: o.hard, nx: e.nx, rnd }); if (cache.size > 500) cache.delete(cache.keys().next().value); if (r) { const b = ctx.createBuffer(1, r.x.length, B.sr); b.getChannelData(0).set(r.x); cache.set(k, { buf: b, pre: r.pre }); } else cache.set(k, null); }
    return cache.get(k);
  }
  Y.canto = { syl, lines, lay, bank, sing, stanzas, part, melody, voice, reserva, count: t => lines(t).map(l => l.length) };
})();
