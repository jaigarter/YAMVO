/* El oído: separa una canción en voz, batería, bajo y resto; saca su tempo y su tono; y convierte lo que tarareas en notas.
   Todo se calcula aquí, el sonido no sale del aparato. Una canción separada: { d, b, m, v: [Int16 izq, Int16 der] } */
window.Y = window.Y || {};
(() => {
  const SR = 44100, LEN = 486400, STEP = LEN * 0.75, OV = LEN - STEP, SC = 1 / 28000, KIND = ['d', 'b', 'm', 'v'], dsp = Y.dsp, D = { DEG: [0, 1, 3, 5, 7, 8, 10] }, mean = a => a.reduce((s, x) => s + x, 0) / (a.length || 1), med = a => [...a].sort((p, q) => p - q)[a.length >> 1];
  const rest = () => new Promise(r => setTimeout(r));

  // ---------- Separar ----------
  const cores = () => { const h = navigator.hardwareConcurrency || 2, m = navigator.deviceMemory || (/iP(hone|ad)|Android/.test(navigator.userAgent) ? 2 : 8); return Math.max(1, Math.min(4, h - 1, Math.floor(m / 2))); };
  async function split(chs, { say = () => {}, signal } = {}) {
    const n = chs[0].length, segs = []; for (let a = 0; a === 0 || a + OV < n; a += STEP) segs.push(a); const last = segs.length - 1;
    const res = await fetch('bank/separa.bin'); if (!res.ok) throw new Error('pesos'); const w = await res.arrayBuffer(), out = Array.from({ length: 8 }, () => new Int16Array(n)), W = [], part = {}; let done = 0, next = 0; const t0 = performance.now(), G = (() => { let e = 0; const [a, b] = [chs[0], chs[1] || chs[0]]; for (let i = 0; i < n; i++) { const m = (a[i] + b[i]) / 2; e += m * m; } return Math.sqrt(e / n) + 1e-5; })(); // la red espera la canción a volumen normalizado
    const tell = () => { const p = Math.min(0.999, (done + Object.values(part).reduce((a, b) => a + b, 0)) / segs.length), t = (performance.now() - t0) / 1000; say(p, p > 0.04 ? Math.round(t / p - t) : null); };
    try {
      await Promise.all(Array.from({ length: Math.min(cores(), segs.length) }, () => new Promise((ok, no) => {
        const k = new Worker('js/separa.js'); W.push(k); k.onerror = x => no(new Error(x.message || 'obrero'));
        const go = () => { if (signal?.aborted) return no(new DOMException('', 'AbortError')); if (next > last) return ok(); const i = next++, a = segs[i], z = Math.min(n, a + LEN), L = chs[0].slice(a, z), R = (chs[1] || chs[0]).slice(a, z); k.postMessage({ i, L, R, a: i ? OV : 0, b: i < last ? OV : 0, g: G }, [L.buffer, R.buffer]); };
        k.onmessage = ({ data: m }) => { if (signal?.aborted) return no(new DOMException('', 'AbortError')); if (m.err) return no(new Error(m.err)); if (m.ok) return go(); if (m.k) { part[m.i] = m.k; return tell(); } const a = segs[m.i], l = m.y.length / 8; for (let c = 0; c < 8; c++) { const o = out[c], q = c * l; for (let j = 0; j < l; j++) o[a + j] += m.y[q + j]; } delete part[m.i]; done++; tell(); go(); };
        k.postMessage({ w: w.slice(0) });
      })));
    } finally { W.forEach(k => k.terminate()); }
    return Object.fromEntries(KIND.map((k, i) => [k, [out[i * 2], out[i * 2 + 1]]]));
  }

  // ---------- Entender ----------
  const mono = (st, ks, a = 0, z = st.d[0].length) => { const o = new Float32Array(z - a); for (const k of ks) for (const c of st[k]) for (let i = a; i < z; i++) o[i - a] += c[i] * SC / 2; return o; };
  // Ataques: cuánto crece el espectro en cada salto
  function onsets(x, H = 441, N = 1024) {
    const n = Math.max(1, Math.floor((x.length - N) / H)), o = new Float32Array(n), re = new Float32Array(N), im = new Float32Array(N), p = new Float32Array(N / 2), pl = new Float32Array(4), w = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)), lo = new Float32Array(n);
    for (let i = 0; i < n; i += 2) { // dos ventanas por transformada
      for (let j = 0; j < N; j++) { re[j] = (x[i * H + j] || 0) * w[j]; im[j] = (x[(i + 1) * H + j] || 0) * w[j]; } dsp.fft(re, im);
      for (const q of [0, 1]) { if (i + q >= n) break; let s = 0, l = 0; for (let k = 1; k < N / 2; k++) { const a = re[k], b = im[k], c = re[N - k], d = im[N - k], g = (q ? Math.hypot(b + d, a - c) : Math.hypot(a + c, b - d)) / 2, m = Math.log1p(20 * g), u = m - p[k]; if (u > 0) s += u; if (k < 4) { l += Math.max(0, g - pl[k]); pl[k] = g; } p[k] = m; } o[i + q] = s; lo[i + q] = l; }
    }
    return { o, lo };
  }
  const smooth = (o, W) => { const n = o.length, c = new Float64Array(n + 1); for (let i = 0; i < n; i++) c[i + 1] = c[i] + o[i]; return Float32Array.from(o, (v, i) => { const a = Math.max(0, i - W), b = Math.min(n, i + W + 1); return Math.max(0, v - (c[b] - c[a]) / (b - a)); }); };
  function pulse(st) {
    const F = 100, dr = onsets(mono(st, ['d'])), al = onsets(mono(st, ['m', 'b', 'v'])), sum = a => a.reduce((x, y) => x + y, 0), kd = sum(dr.o), ka = sum(al.o), o = smooth(dr.o.map((v, i) => v / (kd + 1e-6) + 0.35 * (al.o[i] || 0) / (ka + 1e-6)), 40), n = o.length; { const s = [...o].sort((a, b) => a - b)[n * 0.97 | 0] + 1e-12; for (let i = 0; i < n; i++) o[i] = Math.min(1.6, o[i] / s); }
    // tempo: periodicidad del espectro de ataques en ventanas de diez segundos (pulso, corcheas, semicorcheas, blanca y compás), con preferencia por lo que se baila
    const NW = 8192, M = new Float32Array(NW / 2), hz = b => b / 60 * NW / F, mg = b => { const i = hz(b), j = Math.floor(i), u = i - j; return j + 1 < NW / 2 ? M[j] * (1 - u) + M[j + 1] * u : 0; }; let mean = 0; for (const v of o) mean += v / n;
    for (let a = 0; a === 0 || a + 1024 <= n; a += 400) { const re = new Float32Array(NW), im = new Float32Array(NW); for (let i = 0; i < 1024; i++) re[i] = ((o[a + i] ?? mean) - mean) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / 1024)); dsp.fft(re, im); for (let i = 0; i < NW / 2; i++) M[i] += Math.hypot(re[i], im[i]); }
    let best = [-1, 120]; for (let b = 66; b < 172; b += 0.25) { const s = (mg(b) + 0.9 * mg(b * 2) + 0.7 * mg(b * 4) + 0.7 * mg(b / 2) + 0.5 * mg(b / 4) - 0.35 * mg(b * 1.5) - 0.35 * mg(b * 4 / 3) - 0.4 * mg(b * 2 / 3)) * Math.exp(-0.5 * (Math.log2(b / 112) / 0.6) ** 2); if (s > best[0]) best = [s, b]; }
    if (best[1] > 152) best[1] /= 2; // un hip hop a 81 no va a 162
    const T = 60 * F / best[1], score = new Float32Array(n), from = new Int32Array(n).fill(-1);
    for (let i = 0; i < n; i++) { let m = 0, k = -1; for (let j = Math.max(0, Math.round(i - T * 1.6)); j <= i - T * 0.6; j++) { const v = score[j] - 60 * Math.log((i - j) / T) ** 2 * 0.35; if (v > m) { m = v; k = j; } } score[i] = o[i] + m; from[i] = k; }
    let e = n - 1; for (let i = Math.max(0, n - Math.round(T * 1.5)); i < n; i++) if (score[i] > score[e]) e = i; const B = []; for (let i = e; i >= 0; i = from[i]) B.push(i); B.reverse();
    // ¿Va a claqueta? Entonces una recta clavada; si no, los pulsos suavizados
    const line = (I, V) => { const N = I.length, mx = I.reduce((a, b) => a + b, 0) / N, my = V.reduce((a, b) => a + b, 0) / N; let a = 0, b = 0; for (let i = 0; i < N; i++) { a += (I[i] - mx) * (V[i] - my); b += (I[i] - mx) ** 2; } const k = a / b; return [my - k * mx, k]; };
    let beats, steady = false; const val = L => L.reduce((s, x) => { const i = Math.round(x); return s + Math.max(o[i] || 0, 0.8 * (o[i - 1] || 0), 0.8 * (o[i + 1] || 0)); }, 0) / Math.max(1, L.length);
    { // primero el tempo que más resuena en toda la canción; luego dónde empieza
      let bb = [-1, T]; const N = Math.min(n, 26000), P2 = 2 * Math.PI; for (let d = -0.013; d <= 0.013; d += 0.00025) { const q = T * (1 + d); let s = 0; for (const [m, g] of [[1, 1], [2, 0.8], [4, 0.6]]) { const w = P2 * m / q, cw = Math.cos(w), sw = Math.sin(w); let c = 1, z = 0, a = 0, b = 0; for (let i = 0; i < N; i++) { a += o[i] * c; b += o[i] * z; const t = c * cw - z * sw; z = z * cw + c * sw; c = t; } s += g * Math.hypot(a, b); } if (s > bb[0]) bb = [s, q]; }
      let q = bb[1]; const near = Math.round(60 * F / q); if (Math.abs(60 * F / q - near) < 0.09) q = 60 * F / near; const line = p => { const L = []; for (let x = p; x < n + 4; x += q) L.push(x); return L; }; let top = [-1, 0]; for (let p = 0; p < q; p += 0.5) { const s = val(line(p)); if (s > top[0]) top = [s, p]; } beats = line(top[1]); steady = top[0] > 0.8 * val(B) || B.filter(x => { const e = (((x - top[1]) / q) % 1 + 1.5) % 1 - 0.5; return Math.abs(e * q) < 5; }).length > 0.7 * B.length; if (steady) best[1] = 60 * F / q;
    }
    if (!steady) {
 beats = B.map((_, i) => { const a = Math.max(0, i - 4), z = Math.min(B.length, i + 5), J = Array.from({ length: z - a }, (_, j) => a + j), [c, k] = line(J, J.map(j => B[j])); return c + k * i; }); while (beats[0] > T) beats.unshift(beats[0] - (beats[1] - beats[0])); }
    while (beats[0] > (beats[1] - beats[0])) beats.unshift(beats[0] - (beats[1] - beats[0]));
    const S = beats.map(b => Math.max(0, Math.round(b * 441 + 441 * 0.9))); // el salto se ve un poco antes de que ocurra
    return { beats: S, bpm: 60 * SR / ((S.at(-1) - S[0]) / (S.length - 1)), steady, dr, F };
  }
  const NF = 8192, FR = i => i * SR / NF, PC = Float32Array.from({ length: NF / 2 }, (_, i) => (i ? 69 + 12 * Math.log2(FR(i) / 440) : 0));
  function chroma(x, a, z, det, lo, hi) { // solo picos, para que el ruido no vote
    const c = new Float32Array(12), re = new Float32Array(NF), im = new Float32Array(NF), H = NF / 2; for (let p = a; p < z - H / 2; p += H) { for (let i = 0; i < NF; i++) { re[i] = (x[p + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / NF)); im[i] = 0; } dsp.fft(re, im); const m = i => Math.hypot(re[i], im[i]); let p0 = m(1), p1 = m(2); for (let i = 2; FR(i) < hi && i < H - 1; i++) { const p2 = m(i + 1); if (FR(i) > lo && p1 > p0 && p1 >= p2) { const d = 0.5 * (p0 - p2) / (p0 - 2 * p1 + p2 - 1e-9), k = 69 + 12 * Math.log2((i + d) * SR / NF / 440) - det, r = Math.round(k); c[((r % 12) + 12) % 12] += Math.sqrt(p1) * Math.max(0, 1 - 2 * Math.abs(k - r)); } p0 = p1; p1 = p2; } }
    let e = 1e-9; for (const v of c) e += v * v; e = Math.sqrt(e); return c.map(v => v / e);
  }
  function tuning(x) { // cuánto se aparta de 440, en semitonos
    let sx = 0, sy = 0; const re = new Float32Array(NF), im = new Float32Array(NF), st = Math.max(NF, Math.floor(x.length / 160)); for (let p = 0; p + NF < x.length; p += st) { for (let i = 0; i < NF; i++) { re[i] = x[p + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / NF)); im[i] = 0; } dsp.fft(re, im); const m = i => Math.hypot(re[i], im[i]); for (let i = 40; i < 380; i++) { const a = m(i - 1), b = m(i), c = m(i + 1); if (b > a && b >= c && b > 2) { const d = 0.5 * (a - c) / (a - 2 * b + c), k = 69 + 12 * Math.log2((i + d) * SR / NF / 440), f = 2 * Math.PI * (k - Math.round(k)); sx += Math.cos(f) * Math.sqrt(b); sy += Math.sin(f) * Math.sqrt(b); } } }
    return Math.atan2(sy, sx) / 2 / Math.PI;
  }
  const MIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17], MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], corr = (c, p, k) => { let a = 0, b = 0, d = 0; const mc = c.reduce((x, y) => x + y, 0) / 12, mp = p.reduce((x, y) => x + y, 0) / 12; for (let i = 0; i < 12; i++) { const u = c[(i + k) % 12] - mc, v = p[i] - mp; a += u * v; b += u * u; d += v * v; } return a / Math.sqrt(b * d + 1e-9); };
  const TRI = { 0: [0, 3, 7], 1: [1, 5, 8], 3: [3, 7, 10], 5: [5, 8, 0], 7: [7, 10, 2], 8: [8, 0, 3], 10: [10, 2, 5] };
  async function analyse(st, say = () => {}) {
    const n = st.d[0].length, P = pulse(st); say(0.35); await rest(); const { beats } = P, har = mono(st, ['m', 'v']), low = mono(st, ['b']), det = tuning(har); say(0.5); await rest();
    // ¿Dónde cae el uno? Se miran las ocho corcheas del compás: el bombo en el uno, la caja en el dos y el cuatro, los acordes que cambian y las capas que entran y salen
    const HB = []; for (let i = 0; i + 1 < beats.length; i++) HB.push(beats[i], (beats[i] + beats[i + 1]) / 2 | 0); const nh = HB.length - 1, HC = []; for (let i = 0; i < nh; i++) { HC.push([chroma(har, HB[i], HB[i + 1], det, 130, 2200), chroma(low, HB[i], HB[i + 1], det, 38, 260)]); if (i % 60 === 0) { say(0.5 + 0.3 * i / nh); await rest(); } }
    const add = (a, b) => a.map((v, i) => v + b[i]), Z = () => new Float32Array(12), cosd = (a, b) => { let c = 0, e = 1e-9, f = 1e-9; for (let i = 0; i < 12; i++) { c += a[i] * b[i]; e += a[i] * a[i]; f += b[i] * b[i]; } return 1 - c / Math.sqrt(e * f); }, sumc = (i, j, q) => { let a = Z(); for (let k = Math.max(0, i); k < Math.min(nh, j); k++) a = add(a, HC[k][q]); return a; };
    const near = (o, i) => { const c = Math.round(HB[i] / 441); let m = 0; for (let j = c - 3; j < c + 5; j++) m = Math.max(m, o[j] || 0); return m; }, z8 = f => { const r = Array(8).fill(0); let c = 0; for (let i = 4; i < nh - 4; i++) { r[i % 8] += f(i); c++; } const m = r.reduce((a, b) => a + b, 0) / 8, d = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / 8) + 0.06 * m + 1e-6; return r.map(v => (v - m) / d); };
    const en = KIND.map(k => HB.slice(0, nh).map((a, i) => { let e = 0; for (let j = a; j < HB[i + 1]; j += 6) e += (st[k][0][j] * SC) ** 2; return Math.sqrt(e / Math.max(1, (HB[i + 1] - a) / 6)); })), ref = en.map(r => [...r].sort((a, b) => b - a)[nh * 0.1 | 0] + 1e-4), nov = Array.from({ length: nh }, (_, i) => (i < 8 || i > nh - 8 ? 0 : en.reduce((s, r, q) => { let a = 0, b = 0; for (let j = 0; j < 8; j++) { a += r[i + j]; b += r[i - 1 - j]; } return s + Math.abs(a - b) / 8 / ref[q]; }, 0))), jump = nov.map((v, i) => (v > 0.4 && v === Math.max(...nov.slice(Math.max(0, i - 6), i + 7)) ? v * v : 0));
    const lo = z8(i => near(P.dr.lo, i)), sn = z8(i => Math.max(0, near(P.dr.o, i)) ** 2), chg = z8(i => cosd(sumc(i, i + 4, 0), sumc(i - 4, i, 0)) + 1.2 * cosd(sumc(i, i + 3, 1), sumc(i - 3, i, 1))), jm = z8(i => jump[i]); let h0 = 0, top = -99; for (let p = 0; p < 8; p++) { const q = d => (p + d) % 8, s = lo[p] + 0.3 * lo[q(4)] + 0.45 * (sn[q(2)] + sn[q(6)]) + 0.9 * chg[p] + 0.7 * jm[p]; if (s > top) { top = s; h0 = p; } }
    if (h0 % 2) { P.beats = P.beats.slice(0, -1).map((b, i) => HB[i * 2 + 1]); h0--; HC.shift(); } const beat = P.beats, at = i => beat[Math.max(0, Math.min(beat.length - 1, i))] ?? 0, nb = Math.min(beat.length - 1, HC.length >> 1), bar0 = h0 / 2, BC = Array.from({ length: nb }, (_, i) => [add(HC[i * 2][0], HC[i * 2 + 1][0]), add(HC[i * 2][1], HC[i * 2 + 1][1])]);
    const bars = Math.floor((nb - bar0) / 4), ba = b => at(bar0 + b * 4), all = BC.reduce((s, [a, b]) => add(add(s, a), b.map(v => v * 0.7)), Z());
    const lb = BC.reduce((s, [, b]) => add(s, b), Z()), ln = Math.hypot(...lb) + 1e-6; // la nota que más manda en el bajo suele ser la tónica: deshace el empate con la quinta
    let k = [-9, 0, false]; const tot = all.reduce((a, b) => a + b, 0); for (let i = 0; i < 12; i++) for (const maj of [false, true]) { let ins = 0; for (const x of maj ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10]) ins += all[(i + x) % 12] / tot; const s = corr(all, maj ? MAJ : MIN, i) + 2 * ins + (maj ? 0 : 0.02) + 0.4 * lb[(maj ? i + 9 : i) % 12] / ln; if (s > k[0]) k = [s, i, maj]; } const major = k[2], key = major ? (k[1] + 9) % 12 : k[1]; say(0.85); await rest();
    const cb = Array.from({ length: bars }, (_, b) => { let a = Z(), l = Z(); for (let i = 0; i < 4; i++) { const x = BC[bar0 + b * 4 + i]; if (x) { a = add(a, x[0]); l = add(l, x[1]); } } return [a, l]; }), deg = (a, l) => { let m = [-9, 0]; const e = Math.hypot(...a) + 1e-6, f = Math.hypot(...l) + 1e-6; for (const d of D.DEG) { const T = TRI[d]; let s = 0; for (const x of T) s += a[(key + x) % 12] / e; s = s / 1.732 + 0.75 * l[(key + d) % 12] / f + 0.12 * l[(key + T[2]) % 12] / f + (d === 0 ? 0.03 : 0) - (d === 1 ? 0.08 : 0); if (s > m[0]) m = [s, d]; } return m; }, ch = cb.map(([a, l]) => deg(a, l)[1]);
    // Quién suena en cada compás
    const act = {}, lvl = {}; for (const x of KIND) { const r = Array.from({ length: bars }, (_, b) => { let e = 0; const a = ba(b), z = Math.min(n, ba(b + 1)); for (let i = a; i < z; i += 3) e += (st[x][0][i] * SC) ** 2 + (st[x][1][i] * SC) ** 2; return Math.sqrt(e / Math.max(1, (z - a) / 3) / 2); }), s = [...r].sort((a, b) => a - b), t = s[Math.floor(s.length * 0.9)] || 0; lvl[x] = t; act[x] = r.map(v => +(t < 0.004 ? 0 : Math.min(1, v / t)).toFixed(2)); }
    const loud = Array.from({ length: bars }, (_, b) => KIND.reduce((s, x) => s + act[x][b] * lvl[x], 0)), lm = Math.max(...loud, 1e-6), sung = lvl.v > 0.012 && act.v.filter(v => v > 0.35).length > 6;
    const sim = (a, b, L) => { let s = 0; for (let i = 0; i < L; i++) { const x = cb[a + i][0], y = cb[b + i][0]; let c = 0, e = 0, f = 0; for (let j = 0; j < 12; j++) { c += x[j] * y[j]; e += x[j] ** 2; f += y[j] ** 2; } s += c / Math.sqrt(e * f + 1e-9); } return s / L; }, W = Math.min(8, Math.max(1, bars)), avg = (v, b) => { let s = 0; for (let i = 0; i < W; i++) s += v[b + i] || 0; return s / W; };
    const S = []; for (let b = 0; b + W <= bars; b++) { let rep = 0; for (let c = 0; c + W <= bars; c += 2) if (Math.abs(c - b) >= W) rep = Math.max(rep, sim(b, c, W)); const start = b ? Math.max(0, loud[b] - loud[b - 1]) / lm + (sung ? Math.max(0, act.v[b] - act.v[b - 1]) * 0.3 : 0) : 0.1; S.push({ b, hook: (sung ? 1.1 * avg(act.v, b) : 0.4 * avg(act.m, b)) + 0.9 * avg(loud, b) / lm + 0.6 * rep + 0.35 * start, v: avg(act.v, b) }); }
    const hook = S.length ? S.reduce((a, b) => (b.hook > a.hook ? b : a)).b : 0, verse = S.filter(x => Math.abs(x.b - hook) >= W && (x.b - hook) % 4 === 0).reduce((a, b) => (!a || b.v - 0.15 * b.hook + (b.b < hook ? 0.05 : 0) > a.v - 0.15 * a.hook + (a.b < hook ? 0.05 : 0) ? b : a), null)?.b ?? hook;
    // Los cuatro acordes que mejor cuentan lo que pasa desde cada compás, y cuánto encajan
    const fours = Array.from({ length: bars }, (_, h) => { let f = 0; const L = [0, 1, 2, 3].map(i => { let a = Z(), l = Z(); for (let b = h + i; b < Math.min(bars, h + 8); b += 4) { a = add(a, cb[b][0]); l = add(l, cb[b][1]); } if (h + i >= bars) return 0; const [s, d] = deg(a, l); f += s / 4; return d; }); return [L, +f.toFixed(2)]; }), [four, fit] = fours[hook] || [[0, 0, 0, 0], 0]; say(1);
    return { bpm: +P.bpm.toFixed(2), steady: P.steady, beats: beat, bar0, bars, key, major, det: +det.toFixed(3), ch, fours, four, fit, act, lvl, sung, hook, verse };
  }

  const a16 = x => { const y = new Int16Array(x.length); for (let i = 0; i < y.length; i++) y[i] = Math.max(-32000, Math.min(32000, x[i] * 28000)); return y; };
  /** Tempo, compás y tono de un audio cualquiera, sin separarlo. */
  async function escucha(chs, say) { const n = Math.min(chs[0].length, SR * 150), x = new Float32Array(n), z = new Int16Array(n); for (const c of chs) for (let i = 0; i < n; i++) x[i] += c[i] / chs.length; const lo = dsp.biquad(x.slice(), SR, 'lp', 180), hi = dsp.biquad(x.slice(), SR, 'hp', 180), a = a16(x), st = { d: [a, a], b: [a16(lo), a16(lo)], m: [a16(hi), a16(hi)], v: [z, z] }; return analyse(st, say); }

  // ---------- Voz a notas ----------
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
  // Boca a batería: «pum» es bombo, «ka» caja, «ts» charles
  function beats(x, sr) {
    const hop = Math.round(sr / 200), n = Math.floor(x.length / hop), E = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < hop; j++) s += x[i * hop + j] ** 2; E[i] = Math.sqrt(s / hop); }
    const top = Math.max(...E), out = []; let last = -99; for (let i = 2; i < n - 1; i++) { const was = Math.min(E[i - 1], E[i - 2], E[Math.max(0, i - 3)]); if (E[i] > top * 0.08 && E[i] > was * 2.2 && i - last > 14) { last = i; const a = i * hop, w = x.slice(a, a + Math.round(sr * 0.06)), all = mean([...w].map(v => v * v)) + 1e-12, p = (t, f) => mean([...Y.dsp.biquad(w.slice(), sr, t, f)].map(v => v * v)) / all, lo = p('lp', 260), hi = p('hp', 4200); out.push({ t: i / 200, d: 0.05, v: Math.min(1, 0.4 + 0.6 * Math.max(...E.slice(i, i + 8)) / top), d3: lo > 0.45 ? 'K' : hi > 0.5 ? 'h' : 's' }); } } return out;
  }
  Y.oido = { split, analyse, escucha, pitch, notes, beats, onsets, chroma, tuning, SC };
  Y.hum = Y.oido;
})();
