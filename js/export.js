/* Exportar: máster WAV/MP3, pistas sueltas y MIDI para seguir en otro programa. */
window.Y = window.Y || {};
(() => {
  const E = Y.engine, D = Y.data, pause = () => new Promise(r => setTimeout(r));

  function wav(chs, sr) { // 24 bits
    const n = chs[0].length, C = chs.length, u = new Uint8Array(44 + n * C * 3), v = new DataView(u.buffer);
    const s = (o, t) => [...t].forEach((c, i) => (u[o + i] = c.charCodeAt(0)));
    s(0, 'RIFF'); v.setUint32(4, 36 + n * C * 3, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, C, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * C * 3, true); v.setUint16(32, C * 3, true); v.setUint16(34, 24, true); s(36, 'data'); v.setUint32(40, n * C * 3, true);
    for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < C; c++) {
      const x = Math.max(-1, Math.min(1, chs[c][i])) * 8388607 | 0;
      u[o++] = x; u[o++] = x >> 8; u[o++] = x >> 16;
    }
    return u;
  }

  async function mp3(chs, sr, onp) {
    const enc = new lamejs.Mp3Encoder(2, sr, 320), n = chs[0].length, B = 1152, out = [], pcm = c => {
      const a = new Int16Array(n); for (let i = 0; i < n; i++) a[i] = Math.max(-1, Math.min(1, c[i])) * 32767; return a;
    }, L = pcm(chs[0]), R = pcm(chs[1]);
    for (let i = 0; i < n; i += B) {
      const d = enc.encodeBuffer(L.subarray(i, i + B), R.subarray(i, i + B)); if (d.length) out.push(d);
      if (i % (B * 200) === 0) { onp?.(i / n); await pause(); }
    }
    out.push(enc.flush());
    return new Blob(out, { type: 'audio/mpeg' });
  }

  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = u => { let c = -1; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  function zip(files) { // sin comprimir: el audio no baja de tamaño
    const parts = [], dir = []; let off = 0;
    for (const [name, data] of files) {
      const nm = new TextEncoder().encode(name), h = new DataView(new ArrayBuffer(30)), c = crc(data), d = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
      d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint16(14, 0x21, true); d.setUint32(16, c, true); d.setUint32(20, data.length, true); d.setUint32(24, data.length, true); d.setUint16(28, nm.length, true); d.setUint32(42, off, true);
      parts.push(h.buffer, nm, data); dir.push(d.buffer, nm); off += 30 + nm.length + data.length;
    }
    const size = dir.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...dir, e.buffer], { type: 'application/zip' });
  }

  const title = (P, t) => `${D.INFO[P.tr[t].k].n}, ${Y.lib.name(P.tr[t].snd, P.tr[t].k)}`.replace(/[\\/:*?"<>|]/g, '');
  function midi(P) {
    const TPQ = 480, S = TPQ / 4, L = P.order.filter(t => P.tr[t].k !== 'loop'), tracks = Object.fromEntries(L.map(t => [t, []])), GM = { K: 36, c: 39, s: 38, h: 42, o: 46, k: 70, r: 37, p: 63, q: 64, R: 51 };
    let n = 0;
    for (const s of E.withNext(P.song)) for (let b = 0; b < s.bars; b++) for (let k = 0; k < 16; k++, n++)
      for (const e of E.stepEvents(P, s, b, k)) {
        if (!tracks[e.t]) continue;
        const at = Math.round(n * S + (k % 2 ? (P.swing - 0.5) * 2 * S : 0)), len = Math.round((e.l || 1) * S * 0.95);
        for (const m of e.midi || [GM[e.d]]) tracks[e.t].push([at, 1, m, Math.round(Math.min(1, e.v) * 115) + 5], [at + len, 0, m, 0]);
      }
    const vlq = x => { const o = [x & 127]; while (x >>= 7) o.unshift(x & 127 | 128); return o; };
    const str = t => [...new TextEncoder().encode(t)], u32 = x => [x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255];
    const chunk = d => [...str('MTrk'), ...u32(d.length + 4), ...d, 0, 255, 47, 0];
    const us = Math.round(6e7 / P.bpm);
    let out = [...str('MThd'), 0, 0, 0, 6, 0, 1, 0, L.length + 1, TPQ >> 8, TPQ & 255].concat(chunk([0, 255, 81, 3, us >> 16, us >> 8 & 255, us & 255]));
    L.forEach((t, i) => {
      const ch = D.DRUM[P.tr[t].k] ? 9 : i % 9, nm = str(title(P, t)), d = [0, 255, 3, nm.length, ...nm]; let last = 0;
      for (const [at, on, m, v] of tracks[t].sort((a, b) => a[0] - b[0] || a[1] - b[1])) { d.push(...vlq(at - last), (on ? 144 : 128) | ch, m, v); last = at; }
      out = out.concat(chunk(d));
    });
    return new Uint8Array(out);
  }

  // Acerca el reparto de graves y agudos al de los másteres de referencia: solo lo que se sale, y nunca más de 3 dB
  // ---------- Tono y fuerza de cada sitio ----------
  const CORTES = [33.5, 56, 88, 141, 232, 387, 671, 1200, 2117, 3742, 6519, 10909, 16310]; // el centro de cada banda de Y.artista.REF
  //            25   45   70   110  180  300  500  900  1k6  2k8   5k  8k5  14k
  /* Lo que se aprende de los discos que le gustan a Yamvo, en medias por familia: manda el grave, y de 300 Hz a 5 kHz hay mucho menos de lo que parece.
     Ese hueco es lo que hace que cada cosa se oiga clara. Y el golpe vive entre 60 y 120 Hz: por debajo de 45 no hay casi nada, que solo quita fuerza */
  const CLUB = [-4, 0, 3, 2, 0, -2.5, -3.5, -3.5, -3.5, -3.5, -2.5, -2, -1], DURO = [-5, 0.5, 3, 2, 0.5, -2, -3, -4, -4, -4, -2, -2.5, -2], CALLE = [-4, -0.5, 3, 2.5, 0.5, -2, -2.5, -3, -3.5, -3, -2.5, -2, 0];
  const TILT = {
    bloque: [-1, 1.5, 3, 2, 0.5, -1.5, -2.5, -2.5, -2.5, -2, -0.5, 0, 0], baile: [-1, 1, 3, 2, 0.5, -1.5, -2.5, -2.5, -2.5, -2, -1, -0.5, 0], fundicion: DURO,
    escalera: CALLE, mascara: CALLE, tienda: CALLE, parque: CALLE, buhardilla: CALLE, carta: CALLE.map(v => v / 2),
  };
  const LOUD = { bloque: -8.8, baile: -8.8, fundicion: -8.8, carta: -11, buhardilla: -11.2, escalera: -11, mascara: -11, tienda: -11, parque: -10.5 }; // lo de la calle, lo triste y el jazz respiran; lo duro aprieta
  const ref = P => { const k = TILT[P?.style] || CLUB, T = Y.artista.REF.map(([f, v], i) => [f, v + (k[i] || 0)]); return Y.gusto?.target(T) || T; };
  function match(chs, sr, P) {
    const A = Y.artista, REF = ref(P), C = (a, b) => Math.sqrt(a * b); let G = A.REF.map(() => 0);
    const { bands } = A.tone(chs, sr), d = REF.map(([, r], i) => r - (P?.hop === 1 && i > 9 ? 2.5 : 0) - bands[i]), w = i => { const x = [d[i - 1] ?? d[i], d[i], d[i + 1] ?? d[i]]; return x[0] * 0.2 + x[1] * 0.6 + x[2] * 0.2; };
    G = G.map((_, i) => { const x = i > 11 ? 0 : i < 1 ? Math.min(0, d[0]) : w(i); return Math.sign(x) * Math.min(3, Math.max(0, Math.abs(x) - 0.7) * 0.75); });
    G.forEach((g, i) => { if (Math.abs(g) < 0.25) return; const f = C(A.REF[i][0], A.REF[i + 1]?.[0] || 19000); for (const c of chs) Y.dsp.biquad(c, sr, 'pk', f, 1.4, g); }); return G;
  }
  const eqOf = P => P.eq || Y.data.SCENES[P.style]?.eq || [];
  // Oye cuatro compases de lo más lleno y deja el tono del máster puesto en la canción
  async function tune(P) {
    const s = P.song.filter(x => x.t === 'drop').at(-1) || P.song[0]; if (!s || P.order.length < 4) return; const r = await E.render({ ...P, solo: null }, { from: [{ ...s, m: 0, t: 'loop', bars: 4 }], tail: 0.05 }), old = eqOf(P);
    const G = match(r.chs, r.sr, P); P.eq = G.map((g, i) => +Math.max(-5, Math.min(5, (old[i] || 0) + g)).toFixed(1));
  }
  /* El acabado, en tres pasos: cada banda se mantiene firme (sube lo que se esconde, sujeta lo que se dispara), el grave se queda en el centro
     y, si falta aire comparado con los discos de referencia, se fabrica con los armónicos de lo que ya hay arriba */
  /* Nitidez: de 750 Hz para arriba no se sube lo que está flojo, al revés. Cada golpe asoma y, en cuanto pasa, su sitio se queda limpio.
     Medido en los discos: entre golpe y golpe los agudos caen 20 dB o más; rellenar ese hueco es lo que hace que una mezcla suene a niebla */
  function nitidez(B, add, E, k, up, dn, r) {
    const m = E.length, a1 = k(0.001, 1), r1 = k(0.03, 1), a2 = k(0.09, 1), r2 = k(0.35, 1); let f = E[0] || 0, s = f; const top = [...E].sort((a, b) => a - b)[m * 0.7 | 0]; if (top < 1e-9) return;
    const G = E.map(e => { f += (e - f) * (e > f ? a1 : r1); s += (e - s) * (e > s ? a2 : r2); return 10 ** (Math.max(-dn, Math.min(up, 10 * Math.log10((f + top * 1e-4) / (s + top * 1e-4)) * r)) / 20); });
    for (let c = 0; c < B.length; c++) { const x = B[c], y = add[c], n = x.length; let g = G[0]; for (let i = 0; i < n; i++) { const w = G[Math.min(m - 1, i / 64 + 0.5 | 0)]; g += (w - g) * (w > g ? 0.03 : 0.006); y[i] += x[i] * (g - 1); } }
  }
  function polish(chs, sr, P) {
    const hop = P?.hop === 1, n = chs[0].length, bq = Y.dsp.biquad, H = 64, m = Math.ceil(n / H), k = (a, b) => 1 - Math.exp(-H / (sr * a * b)), REF = ref(P);
    if (chs[1]) { const S = Float32Array.from(chs[0], (v, i) => (v - chs[1][i]) / 2), hi = bq(bq(S.slice(), sr, 'hp', 170, 0.54), sr, 'hp', 170, 1.31); for (let i = 0; i < n; i++) { const c = (chs[0][i] + chs[1][i]) / 2; chs[0][i] = c + hi[i]; chs[1][i] = c - hi[i]; } }
    // Por debajo de 170 Hz, todo al centro: ahí está la fuerza. Y por arriba los lados se quedan 7 dB por debajo del centro, como en los discos: más abierto ya no es ancho, es borroso
    if (chs[1]) { const M = Float32Array.from(chs[0], (v, i) => (v + chs[1][i]) / 2), S = Float32Array.from(chs[0], (v, i) => (v - chs[1][i]) / 2), hs = bq(S.slice(), sr, 'hp', 1100, 0.6), hm = bq(M.slice(), sr, 'hp', 1100, 0.6); let a = 0, b = 1e-9; for (let i = 0; i < n; i++) { a += hs[i] * hs[i]; b += hm[i] * hm[i]; } const q = Math.sqrt(a / b), w = 1 - Math.min(1, 0.45 / (q + 1e-9)); if (w > 0.02) for (let i = 0; i < n; i++) { chs[0][i] -= hs[i] * w; chs[1][i] += hs[i] * w; } }
    const add = chs.map(() => new Float32Array(n));
    for (const [lo, hi, at, re, up, dn, r] of [[0, 130, 0.045, 0.16, 1.5, 1.2, 0.3], [130, 750, 0.02, 0.14, 2, 3, 0.35], [750, 4500, 0, 0, 2, 5.5, 0.5], [4500, 0, 0, 0, 3, 11, 0.9]]) {
      const B = chs.map(c => { const x = c.slice(); if (lo) bq(x, sr, 'hp', lo, 0.6); if (hi) bq(x, sr, 'lp', hi, 0.6); return x; }), E = new Float32Array(m); for (let j = 0; j < m; j++) { let e = 0; for (const x of B) for (let i = j * H; i < Math.min(n, j * H + H); i++) e += x[i] * x[i]; E[j] = e / H / chs.length; }
      if (!at) { nitidez(B, add, E, k, up, dn, r); continue; }
      const ka = k(at, 1), kr = k(re, 1); let s = 0; for (let j = 0; j < m; j++) { s += (E[j] - s) * (E[j] > s ? ka : kr); E[j] = Math.sqrt(s); } const Q = [...E].sort((a, b) => a - b), ref = Q[m * 0.7 | 0]; if (ref < 1e-4) continue; let g = 1;
      const G = E.map(e => { if (e < ref * 0.06) return 1; const d = 20 * Math.log10(ref / e) * r; return 10 ** (Math.max(-dn, Math.min(up, d)) / 20); }); for (let c = 0; c < chs.length; c++) { const x = B[c], y = add[c]; g = G[0]; for (let i = 0; i < n; i++) { g += (G[i / H | 0] - g) * 0.01; y[i] += x[i] * (g - 1); } }
    }
    for (let c = 0; c < chs.length; c++) for (let i = 0; i < n; i++) chs[c][i] += add[c][i];
    const T = Y.artista.tone(chs, sr).bands, miss = Math.min(9, REF[12][1] - T[12]) - (hop ? 4 : 0); if (miss < -2) for (const c of chs) bq(c, sr, 'pk', 16000, 0.8, Math.max(-6, miss + 1)); /* y si sobra, se quita */ if (miss > 1.5) { const g = Math.min(0.5, 10 ** ((miss - 9) / 20)); for (const c of chs) { const x = bq(c.slice(), sr, 'hp', 5500), y = new Float32Array(n); let e = 1e-3; for (let i = 0; i < n; i++) { e = Math.max(Math.abs(x[i]), e * 0.9994); const v = x[i] / (e + 1e-3); y[i] = (Math.tanh(v * 2.6 + 0.35) - 0.336) * e; } bq(bq(y, sr, 'hp', 10500), sr, 'hp', 9500); for (let i = 0; i < n; i++) c[i] += y[i] * g; } }
    return chs;
  }
  /* Fuerza sin aplastar: primero se redondean las puntas (caja, bombo), que es lo que obliga al limitador a agacharse, y después limita.
     La diferencia con la señal original se calcula con su integral, para que recortar no meta suciedad por arriba */
  function clip(chs, g, k = 0.62) {
    const w = 1 - k, lc = u => u + Math.log((1 + Math.exp(-2 * u)) / 2), f = x => { const a = Math.abs(x); return a <= k ? 0 : Math.sign(x) * (k + w * Math.tanh((a - k) / w) - a); }, F = x => { const a = Math.abs(x); return a <= k ? 0 : k * (a - k) + w * w * lc((a - k) / w) - (a * a - k * k) / 2; };
    for (const c of chs) { let x0 = 0, F0 = 0; for (let i = 0; i < c.length; i++) { const x = c[i] * g, F1 = F(x), d = x - x0; c[i] = x + (Math.abs(d) < 1e-4 ? f((x + x0) / 2) : (F1 - F0) / d); x0 = x; F0 = F1; } }
  }
  async function finish(chs, sr, P, rest = () => {}) {
    match(chs, sr, P); await rest(); polish(chs, sr, P); await rest(); match(chs, sr, P); await rest(); const want = LOUD[P.style] ?? -9.8;
    const g = 10 ** ((want + 0.3 - Y.dsp.lufs(chs, sr)) / 20); clip(chs, g); await rest(); Y.dsp.limit(chs, sr, 10 ** ((want - Y.dsp.lufs(chs, sr)) / 20));
    await rest(); const d = want - Y.dsp.lufs(chs, sr); if (d > 0.4) { const u = 10 ** (Math.min(2.5, d) / 20); clip(chs, u, 0.55); await rest(); Y.dsp.limit(chs, sr, 1.03); } /* con el bombo mandando, una vuelta no basta */ return chs;
  }
  // Máster: sonoridad de pista de club y techo de -1 dB
  async function master(P, onp) {
    P = { ...P, solo: null };
    const r = await E.render(P, { onprogress: onp });
    await pause();
    await finish(r.chs, r.sr, P, pause);
    return r;
  }
  async function stems(P, onp) {
    P = { ...P, solo: null };
    const files = [], L = P.auto ? [...P.order, 'fx'] : P.order, act = L.filter(t => t === 'fx' || (P.tr[t].on && P.song.some(s => s.on[t])));
    for (let i = 0; i < act.length; i++) {
      const t = act[i], r = await E.render(P, { solo: t, master: false, onprogress: p => onp?.((i + p) / act.length) });
      files.push([`${String(i + 1).padStart(2, '0')} ${t === 'fx' ? 'Efectos' : title(P, t)}.wav`, wav(r.chs, r.sr)]);
      await pause();
    }
    files.push(['MIDI.mid', midi(P)]);
    return zip(files);
  }
  Y.export = { CORTES, LOUD, eqOf, tune, ref, finish, match, polish, wav, mp3, zip, midi, master, stems };
})();
