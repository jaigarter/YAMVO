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
  function match(chs, sr, hop) {
    const A = Y.artista, C = (a, b) => Math.sqrt(a * b); let G = A.REF.map(() => 0);
    const { bands } = A.tone(chs, sr), d = A.REF.map(([, r], i) => r - (hop && i > 9 ? 2.5 : 0) - bands[i]), w = i => { const x = [d[i - 1] ?? d[i], d[i], d[i + 1] ?? d[i]]; return x[0] * 0.2 + x[1] * 0.6 + x[2] * 0.2; };
    G = G.map((_, i) => { const x = i < 1 || i > 11 ? 0 : w(i); return Math.sign(x) * Math.min(3, Math.max(0, Math.abs(x) - 0.7) * 0.75); });
    G.forEach((g, i) => { if (Math.abs(g) < 0.25) return; const f = C(A.REF[i][0], A.REF[i + 1]?.[0] || 19000); for (const c of chs) Y.dsp.biquad(c, sr, 'pk', f, 1.4, g); }); return G;
  }
  // Máster: sonoridad de pista de club y techo de -1 dB
  async function master(P, onp) {
    P = { ...P, solo: null };
    const r = await E.render(P, { onprogress: onp });
    await pause();
    match(r.chs, r.sr, P.hop); await pause();
    const g = Math.pow(10, (-9.5 - Y.dsp.lufs(r.chs, r.sr)) / 20);
    Y.dsp.limit(r.chs, r.sr, g);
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
  Y.export = { match, wav, mp3, zip, midi, master, stems };
})();
