/* Tararea: lo que cantas se vuelve melodía o bajo en el tono de la canción; lo que haces con la boca, batería.
   Todo se calcula aquí, el sonido no sale del aparato. */
window.Y = window.Y || {};
(() => {
  const D = Y.data, mean = a => a.reduce((s, x) => s + x, 0) / (a.length || 1), med = a => [...a].sort((p, q) => p - q)[a.length >> 1];
  function down(x, sr, to = 11025) { // media por tramos: baja la frecuencia de muestreo sin que se doblen los agudos
    const k = Math.max(1, Math.round(sr / to)), n = Math.floor(x.length / k), y = new Float32Array(n); let a = x; if (k > 1) a = Y.dsp.biquad(x.slice(), sr, 'lp', to * 0.4); for (let i = 0; i < n; i++) y[i] = a[i * k]; return [y, sr / k];
  }
  // Altura de la voz cada centésima (YIN)
  function pitch(x, sr) {
    const [y, r] = down(x, sr), W = Math.round(r * 0.046), T0 = Math.floor(r / 900), T1 = Math.ceil(r / 65), hop = Math.round(r / 100), out = [], d = new Float32Array(T1 + 1); let top = 0;
    for (let a = 0; a + W + T1 < y.length; a += hop) {
      let e = 0; for (let i = 0; i < W; i++) e += y[a + i] * y[a + i]; e = Math.sqrt(e / W); top = Math.max(top, e); let f = 0, q = 1;
      if (e > 0.002) {
        let run = 0; d[0] = 1; for (let t = 1; t <= T1; t++) { let s = 0; for (let i = 0; i < W; i++) { const z = y[a + i] - y[a + i + t]; s += z * z; } run += s; d[t] = s * t / (run + 1e-12); }
        let t = 0; for (let i = T0; i < T1; i++) if (d[i] < 0.16) { while (i + 1 < T1 && d[i + 1] < d[i]) i++; t = i; break; } if (!t) { for (let i = T0; i < T1; i++) if (!t || d[i] < d[t]) t = i; }
        q = d[t]; const A = d[t - 1], B = d[t], C = d[t + 1], s = A + C - 2 * B; f = r / (t + (s ? (A - C) / (2 * s) : 0));
      }
      out.push({ t: a / r, e, q, m: f ? 69 + 12 * Math.log2(f / 440) : 0 });
    }
    for (const o of out) o.on = o.e > top * 0.1 && o.q < 0.3; return out;
  }
  // De la curva a notas sueltas: cambia cuando la voz se queda en otra altura, respira o vuelve a atacar
  function notes(x, sr) {
    const F = pitch(x, sr), out = []; let cur = null, off = 0, away = 0;
    const end = i => { if (cur && F[i].t - cur.t >= 0.07) { const k = cur.m; out.push({ t: cur.t, d: F[i].t - cur.t, m: med(k.slice(Math.min(3, k.length >> 2))), v: Math.max(...cur.e) }); } cur = null; off = away = 0; };
    for (let i = 0; i < F.length; i++) {
      const f = F[i]; if (!f.on) { if (cur && ++off >= 4) end(i - off + 1); continue; } off = 0; if (!cur) { cur = { t: f.t, m: [f.m], e: [f.e] }; continue; }
      const c = med(cur.m.slice(-14)), hi = Math.max(...cur.e.slice(-8, -1)), lo = Math.min(...cur.e.slice(-7)); if (cur.m.length > 9 && lo < hi * 0.5 && f.e > lo * 1.7 && f.e > hi * 0.55) { end(i); cur = { t: f.t, m: [f.m], e: [f.e] }; continue; } // «da-da» en la misma nota
      if (Math.abs(f.m - c) > 0.75) { if (++away >= 5) { const s = i - away + 1; end(s); cur = { t: F[s].t, m: F.slice(s, i + 1).map(z => z.m), e: F.slice(s, i + 1).map(z => z.e) }; } } else { away = 0; cur.m.push(f.m); cur.e.push(f.e); }
    }
    if (cur && F.length) end(F.length - 1); return out;
  }
  // Coloca los ataques en semicorcheas. Con claqueta solo corrige el retraso; sin ella busca también a qué velocidad cantabas
  function grid(N, P, free) {
    const sd = 15 / P.bpm, first = N[0]?.t || 0; let B = null; const R = free ? Array.from({ length: 61 }, (_, i) => 0.62 * Math.pow(1.6 / 0.62, i / 60)) : [1], O = free ? [0, 0.01, 0.02, -0.01, -0.02] : Array.from({ length: 28 }, (_, i) => -0.05 + i * 0.01);
    for (const r of R) for (const o of O) { const base = free ? first + o : o; let e = 0, w = 0; for (const n of N) { const p = (n.t - base) / (sd * r), q = Math.abs(p - Math.round(p)), g = Math.round(p) % 2 ? 1.25 : 1; e += q * g * (n.d + 0.1); w += n.d + 0.1; } e = e / w + (free ? 0.06 * Math.abs(Math.log2(r)) : Math.abs(o - 0.06) * 0.25); if (!B || e < B.e) B = { e, r, base }; }
    return N.map(n => ({ ...n, s: Math.max(0, Math.round((n.t - B.base) / (sd * B.r))), l: Math.max(1, Math.round(n.d / (sd * B.r))) }));
  }
  const cutUp = L => { // primera mitad, A; segunda, la vuelta B
    L = L.filter(n => n.s < 64).sort((a, b) => a.s - b.s || b.l - a.l); L = L.filter((n, i) => !i || n.s !== L[i - 1].s); L.forEach((n, i) => (n.l = Math.min(n.l, (L[i + 1]?.s ?? 64) - n.s, 32 - n.s % 32))); const half = b => L.filter(n => (n.s >= 32) === b).map(({ s, l, r }) => ({ s: s % 32, l, r })); return { a: half(false), b: half(true) };
  };
  // Lleva la frase entera al tono de la canción moviéndola lo menos posible: la forma de lo que cantas se conserva
  function melody(N, P, free) {
    if (!N.length) return null; const G = grid(N, P, free), rows = Array.from({ length: 10 }, (_, r) => D.leadMidi(P, r)); let B = null;
    for (let s = -30; s <= 42; s++) { let e = 0, w = 0; for (const n of G) { e += Math.min(...rows.map(m => Math.abs(m - n.m - s))) * (n.d + 0.05); w += n.d + 0.05; } const pc = Math.abs(((s % 12) + 18) % 12 - 6), mid = mean(G.map(n => n.m)) + s; e = e / w + pc * 0.03 + Math.abs(mid - rows[4]) * 0.008; if (!B || e < B.e) B = { e, s }; }
    return cutUp(G.map(n => ({ ...n, r: rows.reduce((b, m, r) => (Math.abs(m - n.m - B.s) < Math.abs(rows[b] - n.m - B.s) ? r : b), 0) })));
  }
  function bassline(N, P, free) {
    const M = melody(N, P, free); if (!M) return null; const f = L => L.map(n => { const deg = P.chords[n.s >> 4], pc = D.leadMidi(P, n.r) % 12, d = r => { const x = Math.abs(D.bassMidi(P, deg, r) % 12 - pc); return Math.min(x, 12 - x); }; return { ...n, r: [0, 2, 3, 1, 4].reduce((b, r) => (d(r) < d(b) ? r : b), 0) }; }); return { a: f(M.a), b: f(M.b) };
  }
  // Boca a batería: «pum» es bombo, «ka» caja, «ts» charles
  function beats(x, sr) {
    const hop = Math.round(sr / 200), n = Math.floor(x.length / hop), E = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < hop; j++) s += x[i * hop + j] ** 2; E[i] = Math.sqrt(s / hop); }
    const top = Math.max(...E), out = []; let last = -99; for (let i = 2; i < n - 1; i++) { const was = Math.min(E[i - 1], E[i - 2], E[Math.max(0, i - 3)]); if (E[i] > top * 0.08 && E[i] > was * 2.2 && i - last > 14) { last = i; const a = i * hop, w = x.slice(a, a + Math.round(sr * 0.06)), all = mean([...w].map(v => v * v)) + 1e-12, p = (t, f) => mean([...Y.dsp.biquad(w.slice(), sr, t, f)].map(v => v * v)) / all, lo = p('lp', 260), hi = p('hp', 4200); out.push({ t: i / 200, d: 0.05, v: Math.min(1, 0.4 + 0.6 * Math.max(...E.slice(i, i + 8)) / top), d3: lo > 0.45 ? 'K' : hi > 0.5 ? 'h' : 's' }); } } return out;
  }
  function drums(N, P, free) {
    if (N.length < 2) return null; const G = grid(N, P, free).filter(n => n.s < 64), end = Math.max(...G.map(n => n.s)), half = b => { const pat = {}; for (const n of G) { if ((n.s >= 32) !== b) continue; (pat[n.d3] ||= Array(32).fill(0))[n.s % 32] = n.v; if (end < 16) pat[n.d3][n.s + 16] = n.v; } return pat; }; return { a: half(false), b: half(true) };
  }

  // Micrófono: cuatro golpes de claqueta y graba cuatro compases
  async function record(P, { onstate, signal, base } = {}) {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('sin micro'), { name: 'NotFoundError' }); Y.engine.wake(); const ctx = Y.engine.live.ctx;
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), src = ctx.createMediaStreamSource(st), sp = ctx.createScriptProcessor(2048, 1, 1), z = ctx.createGain(), got = []; z.gain.value = 0; src.connect(sp); sp.connect(z); z.connect(ctx.destination);
    const beat = 60 / P.bpm, t0 = ctx.currentTime + 0.35, go = t0 + 4 * beat, end = go + 16 * beat; let lv = 0; sp.onaudioprocess = e => { const x = e.inputBuffer.getChannelData(0).slice(); got.push([e.playbackTime - x.length / ctx.sampleRate, x]); lv = Math.max(...x.map(Math.abs)); };
    for (let i = 0; i < 4; i++) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = i ? 1100 : 1650; g.gain.setValueAtTime(0.25, t0 + i * beat); g.gain.exponentialRampToValueAtTime(0.001, t0 + i * beat + 0.05); o.connect(g); g.connect(ctx.destination); o.start(t0 + i * beat); o.stop(t0 + i * beat + 0.06); }
    let bed = null; if (base) { bed = ctx.createBufferSource(); const g = ctx.createGain(); g.gain.value = 0.7; bed.buffer = base; bed.connect(g); g.connect(ctx.destination); bed.start(go); bed.stop(end); } // la base, por los cascos
    try { await new Promise((ok, no) => { const iv = setInterval(() => { const t = ctx.currentTime; if (signal?.aborted) { clearInterval(iv); return no(Object.assign(new Error('fuera'), { name: 'AbortError' })); } onstate?.(t < go ? { count: Math.min(4, Math.max(1, 4 - Math.floor((t - t0) / beat))) } : { at: (t - go) / (end - go), level: lv }); if (t > end + 0.25 || signal?.done) { clearInterval(iv); ok(); } }, 40); }); }
    finally { try { bed?.stop(); } catch { /* no había empezado */ } st.getTracks().forEach(t => t.stop()); src.disconnect(); sp.disconnect(); sp.onaudioprocess = null; }
    const sr = ctx.sampleRate, out = new Float32Array(Math.round((ctx.currentTime - go) * sr)); for (const [t, x] of got) { const a = Math.round((t - go) * sr); for (let i = Math.max(0, -a); i < x.length && a + i < out.length; i++) out[a + i] = x[i]; } return { x: out, sr };
  }
  async function file(f) { const ctx = Y.engine.live.ctx || new OfflineAudioContext(1, 1, 44100), b = await ctx.decodeAudioData(await f.arrayBuffer()), n = Math.min(b.length, b.sampleRate * 20), x = b.getChannelData(0).slice(0, n); return { x, sr: b.sampleRate }; }
  Y.hum = { pitch, notes, melody, bassline, beats, drums, record, file };
})();
