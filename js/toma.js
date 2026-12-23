/* Tu voz, afinada: busca la altura, la lleva a la escala de la canción sin cambiarte el timbre, y le pone dobles y coros.
   Una toma dura cuatro compases y se comporta como un sample con tono: t:id */
window.Y = window.Y || {};
(() => {
  const dsp = Y.dsp, SR = 44100, MENOR = [0, 2, 3, 5, 7, 8, 10], med = a => [...a].sort((p, q) => p - q)[a.length >> 1];
  function resample(x, a, b) { if (a === b) return x; const n = Math.floor(x.length * b / a), y = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * a / b, j = Math.floor(p), u = p - j; y[i] = (x[j] || 0) * (1 - u) + (x[j + 1] || 0) * u; } return y; }

  // A qué nota va cada momento. Si cantas en otro tono, primero se mueve la frase entera lo menos posible
  function plan(F, P) {
    const on = F.filter(f => f.on); if (on.length < 12) return null; const inKey = m => MENOR.map(d => { const x = (P.key + d - m) % 12, y = ((x % 12) + 18) % 12 - 6; return y; }).reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a));
    let B = null; for (let s = -5; s <= 6; s += 0.5) { let e = 0; for (const f of on) e += Math.min(0.5, Math.abs(inKey(f.m + s))) ** 2; e = e / on.length + Math.abs(s) * 0.0035; if (!B || e < B.e) B = { e, s }; }
    const T = F.map(() => 0); let i = 0; while (i < F.length) { // frase a frase, camino más barato entre notas de la escala
      if (!F[i].on) { i++; continue; } let j = i; while (j < F.length && (F[j].on || (F[j + 1]?.on && F[j + 2]?.on))) j++; const N = j - i, m = F.slice(i, j).map((f, k, L) => (f.on ? f.m : L[k - 1]?.m ?? f.m) + B.s); let lo = Math.floor(Math.min(...m)) - 1, hi = Math.ceil(Math.max(...m)) + 1; if (hi - lo > 40) { lo = Math.floor(med(m)) - 14; hi = lo + 28; } const S = []; for (let n = lo; n <= hi; n++) if (MENOR.includes((((n - P.key) % 12) + 12) % 12)) S.push(n);
      if (S.length) { let C = S.map(n => Math.min(3, Math.abs(m[0] - n))); const from = []; for (let k = 1; k < N; k++) { const b = C.indexOf(Math.min(...C)), f = [], D = S.map((n, q) => { const stay = C[q], go = C[b] + 1.5; f.push(go < stay ? b : q); return Math.min(stay, go) + Math.min(3, Math.abs(m[k] - n)); }); from.push(f); C = D; } let q = C.indexOf(Math.min(...C)); for (let k = N - 1; k >= 0; k--) { T[i + k] = S[q]; if (k) q = from[k - 1][q]; } } i = Math.max(j, i + 1);
    }
    return { T, move: B.s };
  }
  // Vuelta a vuelta de cuerda vocal: las mismas vueltas, más juntas o más separadas. extra: grados por encima (coros); cents: para los dobles
  function shift(x, sr, F, T, P, { hard = 0.6, steps = 0, cents = 0, move = 0 } = {}) {
    const n = x.length, y = new Float32Array(n), at = t => Math.max(0, Math.min(F.length - 1, Math.round(t / sr * 100 - 2.3))), up = m => { if (!steps) return m; const d = (((m - P.key) % 12) + 12) % 12, i = MENOR.indexOf(Math.round(d)); return i < 0 ? m : m - d + MENOR[(i + steps + 70) % 7] + 12 * Math.floor((i + steps) / 7); };
    const slow = F.map((f, i) => { let s = 0, w = 0; for (let k = Math.max(0, i - 8); k < Math.min(F.length, i + 9); k++) if (F[k].on && T[k] === T[i]) { s += F[k].m; w++; } return w ? s / w : f.m; }), R = new Float32Array(F.length); let r = 0; const g = 1 - Math.exp(-1 / (0.6 + 7 * (1 - hard)));
    for (let i = 0; i < F.length; i++) { const f = F[i]; let want = 0; if (f.on && T[i]) { const e = f.m * hard + slow[i] * (1 - hard); want = up(T[i]) - e; if (hard < 0.35) want *= 0.86; } else want = r; if (f.on && !F[i - 1]?.on) r = want; r += (want - r) * (f.on ? g : 0.5); R[i] = r; }
    const lp = dsp.biquad(x.slice(), sr, 'lp', 900), M = []; let t = 0; while (t < n) { // marcas, siempre en la cresta de la vuelta
      const f = F[at(t)], v = f.on && f.m > 30, T0 = v ? sr / (440 * 2 ** ((f.m - 69) / 12)) : sr * 0.006; let c = t; if (v) { const w = T0 * (M.length && M.at(-1).v ? 0.18 : 0.5); let b = -1e9; for (let k = Math.max(0, Math.round(t - w)); k < Math.min(n, t + w); k++) if (lp[k] > b) { b = lp[k]; c = k; } } if (M.length && c <= M.at(-1).p) c = M.at(-1).p + Math.max(8, T0 * 0.5); M.push({ p: Math.round(c), T: T0, v }); t = c + T0;
    }
    let o = M[0]?.p || 0, j = 0; while (o < n) { while (j + 1 < M.length && Math.abs(M[j + 1].p - o) <= Math.abs(M[j].p - o)) j++; const m = M[j], q = m.v ? 2 ** ((R[at(o)] + cents / 100) / 12) : 1, W = Math.round(m.T), O = Math.round(o); for (let k = -W; k <= W; k++) { const a = m.p + k, b = O + k; if (a >= 0 && a < n && b >= 0 && b < n) y[b] += x[a] * (0.5 + 0.5 * Math.cos(Math.PI * k / W)); } o += m.T / q; }
    return y;
  }
  // Limpia y nivela: fuera golpes graves, silencio donde respiras, y todas las palabras al mismo volumen
  function tidy(x, sr) {
    x = dsp.biquad(dsp.biquad(x.slice(), sr, 'hp', 95), sr, 'hp', 80); dsp.biquad(x, sr, 'pk', 280, 0.9, -2); dsp.biquad(x, sr, 'pk', 3400, 0.8, 2.5); const W = Math.round(sr * 0.01), n = Math.ceil(x.length / W), e = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = i * W; k < Math.min(x.length, (i + 1) * W); k++) s += x[k] * x[k]; e[i] = Math.sqrt(s / W); }
    const S = [...e].sort((a, b) => a - b), top = S[n * 0.92 | 0] + 1e-5, floor = Math.min(top * 0.12, S[n * 0.1 | 0] * 2.5 + top * 0.012); let g = 0; const G = e.map((_, i) => { let m = 0, l = 0; for (let k = Math.max(0, i - 3); k < Math.min(n, i + 6); k++) m = Math.max(m, e[k]); for (let k = Math.max(0, i - 6); k < Math.min(n, i + 7); k++) l += e[k] / 13; return m < floor ? 0 : Math.min(4, (top / Math.max(l, top * 0.12)) ** 0.55); });
    for (let i = 0; i < x.length; i++) { const w = G[i / W | 0]; g += (w - g) * (w > g ? 0.004 : 0.0007); x[i] *= g; } let pk = 1e-6; for (const v of x) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] / pk * 1.4) * 0.72; return x;
  }
  /* raw: lo grabado, desde el uno. Devuelve { l, r, move } de cuatro compases justos, listo para repetirse */
  function bake(raw, sr, P, { hard = 0.6, dob = true, arm = false } = {}) {
    const N = Math.round(960 / P.bpm * SR); let x = resample(raw, sr, SR); if (x.length < N) { const y = new Float32Array(N); y.set(x); x = y; } else x = x.slice(0, N); x = tidy(x, SR); const F = Y.hum.pitch(x, SR), K = plan(F, P); if (!K) return null;
    const l = new Float32Array(N), r = new Float32Array(N), put = (o, g, pan, ms) => { const y = shift(x, SR, F, K.T, P, { move: K.move, hard, ...o }), d = Math.round(ms * SR / 1000), a = g * Math.cos((pan + 1) * Math.PI / 4) * 1.414, b = g * Math.sin((pan + 1) * Math.PI / 4) * 1.414; if (o.steps) dsp.biquad(y, SR, 'hp', 260); for (let i = 0; i < N; i++) { const v = y[(i - d + N) % N]; l[i] += v * a; r[i] += v * b; } };
    put({}, 1, 0, 0); if (dob) { put({ cents: 9 }, 0.36, -0.85, 17); put({ cents: -11 }, 0.36, 0.85, 26); } if (arm) { put({ steps: 2, cents: 4 }, 0.34, 0.55, 12); put({ steps: -3, cents: -5 }, 0.3, -0.55, 21); }
    let pk = 1e-6; for (const c of [l, r]) for (const v of c) pk = Math.max(pk, Math.abs(v)); for (const c of [l, r]) for (let i = 0; i < N; i++) c[i] *= 0.9 / pk; return { l, r, move: K.move, F, T: K.T };
  }
  // Una nota de voz subida no trae claqueta: se corta el silencio del principio
  const trim = (x, sr) => { let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); let i = 0; while (i < x.length && Math.abs(x[i]) < pk * 0.12) i++; return x.slice(Math.max(0, i - Math.round(sr * 0.03))); };
  // El micro llega tarde: se busca el retraso que deja los ataques más cerca de las semicorcheas
  function align(x, sr, P, late = 0.06) { const N = Y.hum.notes(x, sr), sd = 15 / P.bpm; let B = [9, late]; if (N.length > 2) for (let o = late - 0.05; o <= late + 0.09; o += 0.005) { let e = 0, w = 0; for (const n of N) { const p = (n.t - o) / sd, q = Math.abs(p - Math.round(p)) * (Math.round(p) % 2 ? 1.25 : 1); e += q * (n.d + 0.1); w += n.d + 0.1; } e = e / w + Math.abs(o - late) * 1.2; if (e < B[0]) B = [e, o]; } return x.slice(Math.max(0, Math.round(B[1] * sr))); }
  Y.toma = { align, bake, plan, shift, tidy, trim };
})();
