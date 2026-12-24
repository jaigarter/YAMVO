/* Canciones de verdad: separarlas en voz, batería, bajo y resto; entenderlas (tempo, tono, acordes, estribillo) y tocarlas dentro de un tema nuevo.
   Una pieza: { id, name, sr, n, bpm, beats: [muestra de cada pulso], bar0, key, det, major, ch: [grado de cada compás], act: { v, d, b, m: [0-1 por compás] }, hook, verse, st: { d, b, m, v: [Int16 izq, Int16 der] } } */
window.Y = window.Y || {};
{
  const SR = 44100, LEN = 486400, STEP = LEN * 0.75, OV = LEN - STEP, SC = 1 / 28000, KIND = ['d', 'b', 'm', 'v'], NAME = { v: 'Voz', d: 'Batería', b: 'Bajo', m: 'Resto' }, dsp = Y.dsp, D = Y.data;
  const rest = () => new Promise(r => setTimeout(r)), mem = new Map(); let disk = null; // disco: { get(id), put(p), del(id) } lo pone la interfaz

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

  // ---------- Guardar y volver a abrir ----------
  async function make(name, buf, { say = () => {}, signal } = {}) {
    const n = Math.min(buf.length, SR * 330), chs = [0, 1].map(c => buf.getChannelData(Math.min(c, buf.numberOfChannels - 1)).slice(0, n)); if (n < SR * 8) throw new Error('corta');
    let pk = 1e-6; for (const c of chs) for (const v of c) pk = Math.max(pk, Math.abs(v)); if (pk > 1.05 || pk < 0.3) for (const c of chs) for (let i = 0; i < n; i++) c[i] *= 0.98 / pk;
    const st = await split(chs, { say: (p, left) => say('separa', p, left), signal }), p = { id: D.uid(), name, n, ts: Date.now(), ...await analyse(st, x => say('oye', x)), st }; mem.set(p.id, p); let kept = true; try { await disk?.put(p); } catch { kept = false; } p.kept = kept; return p;
  }
  async function get(id) { if (!mem.has(id)) { const p = await disk?.get(id); if (!p) throw new Error('falta'); mem.set(id, p); } return mem.get(id); }

  // ---------- Llevarla al tempo y al tono del tema ----------
  // k: cuántos pulsos de la canción caben en uno del tema (½, 1 o 2). Se elige el que menos la deforma
  const ratio = (p, bpm) => [1, 2, 0.5].reduce((a, b) => (Math.abs(Math.log2(bpm * b / p.bpm)) < Math.abs(Math.log2(bpm * a / p.bpm)) - 0.05 ? b : a));
  const semis = (p, P) => { const d = P.key - p.key; return ((d % 12) + 17) % 12 - 5 - p.det; };
  const pos = (p, x) => { const B = p.beats, i = Math.max(0, Math.min(B.length - 2, Math.floor(x))); return B[i] + (x - i) * (B[i + 1] - B[i]); };
  /* Estira siguiendo un mapa (muestra de salida → muestra de entrada). Busca en cada salto el trozo que mejor casa con lo que venía sonando */
  function warp(chs, map, N, W = 2048) {
    const H = W / 2, S = Math.round(W * 0.27), w = Float32Array.from({ length: W }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / W)), o = chs.map(() => new Float32Array(N + W)), [a, b] = chs, m = i => (a[i] || 0) + (b[i] || 0); let pos = 0;
    for (let q = -H, k = 0; q < N; k++, q += H) {
      let s = Math.round(map(q));
      if (k) { const r = pos + H; let best = -Infinity, bi = 0; const sim = d => { let c = 0, e = 1e-6; for (let i = 0; i < H; i += 4) { const u = m(s + d + i); c += u * m(r + i); e += u * u; } return c / Math.sqrt(e); }; for (let d = -S; d <= S; d += 7) { const c = sim(d) - Math.abs(d) * 1e-6; if (c > best) { best = c; bi = d; } } const c0 = bi; for (let d = c0 - 6; d <= c0 + 6; d++) { const c = sim(d); if (c > best) { best = c; bi = d; } } s += bi; }
      for (let c = 0; c < 2; c++) { const x = chs[c], y = o[c]; for (let i = Math.max(0, -q); i < W; i++) y[q + i] += (x[s + i] || 0) * w[i]; } pos = s;
    }
    return o.map(x => x.subarray(0, N));
  }
  const cooked = new Map(), X = 0.01, sig = (p, P) => { const k = P.rmx?.k || ratio(p, P.bpm); return { k, semi: semis(p, P), tag: `${P.bpm}|${k}|${semis(p, P).toFixed(2)}` }; };
  // Los tramos que usa el tema: cada sección lee la canción desde su compás «at»
  const runs = P => { const R = []; for (const t of P.order) { const id = P.tr[t].snd; if (id?.startsWith('p:')) for (const s of P.song) if (s.on[t]) { const r = [id, s.at || 0, s.bars]; if (!R.some(x => x[0] === r[0] && x[1] === r[1] && x[2] >= r[2])) R.push(r); } } return R; };
  let line = Promise.resolve();
  function cook(P) {
    const need = runs(P); if (!need.length) return Promise.resolve(true);
    return (line = line.catch(() => {}).then(async () => {
      let ok = true; const keep = new Set();
      for (const [id, at, bars] of need) {
        const [, a, s] = id.split(':'); let p; try { p = await get(a); } catch { ok = false; continue; } const { k, semi, tag } = sig(p, P), key = `${id}|${tag}|${at}|${bars}`; keep.add(key); if (cooked.has(key)) continue;
        const rate = 2 ** (semi / 12), bar = 240 / P.bpm * SR * rate, N = Math.ceil(bar * bars + X * 3 * SR), b0 = p.bar0 + at * 4 * k, from = Math.max(0, Math.floor(pos(p, b0) - SR * 0.6)), to = Math.min(p.n, Math.ceil(pos(p, b0 + bars * 4 * k) + SR * 0.8)), src = p.st[s].map(c => Float32Array.from(c.subarray(from, to), v => v * SC)), g = Math.min(3, (s === 'v' ? 0.062 : 0.075) / Math.max(0.012, p.lvl[s]));
        if (s === 'v') { clean(src); level(src); } const y = warp(src, q => pos(p, b0 + q / bar * 4 * k) - from, N, s === 'v' ? 2048 : s === 'd' ? 1024 : 4096), buf = new AudioBuffer({ length: N, numberOfChannels: 2, sampleRate: SR }); y.forEach((c, i) => { for (let j = 0; j < N; j++) c[j] *= g; buf.copyToChannel(c, i); }); cooked.set(key, { id, tag, at, bars, buf, bar: bar / SR, rate }); await rest();
      }
      for (const x of cooked.keys()) if (cooked.size > 40 && !keep.has(x)) cooked.delete(x); return ok;
    }));
  }
  // Todas las palabras a la misma altura, sin barro y con aire: que se entienda encima de un bombo
  function level(chs) {
    const W = 441, n = Math.ceil(chs[0].length / W), e = new Float32Array(n); for (const c of chs) { dsp.biquad(c, SR, 'pk', 300, 0.9, -2); dsp.biquad(c, SR, 'pk', 3300, 0.7, 2.5); dsp.biquad(c, SR, 'pk', 11000, 0.6, 2.5); } for (let i = 0; i < n; i++) { let s = 0; for (const c of chs) for (let j = i * W; j < Math.min(c.length, (i + 1) * W); j += 2) s += c[j] * c[j]; e[i] = Math.sqrt(s / W); }
    const S = [...e].filter(v => v > 1e-4).sort((a, b) => a - b), top = S[S.length * 0.85 | 0] || 0; if (top < 1e-3) return; const G = e.map((_, i) => { let m = 0; for (let j = -5; j < 6; j++) m += (e[Math.max(0, Math.min(n - 1, i + j))] || 0) / 11; return m < top * 0.06 ? 1 : Math.min(2.2, Math.max(0.6, (top * 0.8 / m) ** 0.5)); });
    for (const c of chs) { let g = 1; for (let i = 0; i < c.length; i++) { const w = G[i / W | 0]; g += (w - g) * (w < g ? 0.003 : 0.0006); c[i] *= g; } }
  }
  // La voz separada trae un hilo de música detrás: se cierra cuando no canta
  function clean(chs) { const W = 441, n = Math.ceil(chs[0].length / W), e = new Float32Array(n); let pk = 0; for (let i = 0; i < n; i++) { let s = 0; for (const c of chs) for (let j = i * W; j < Math.min(c.length, (i + 1) * W); j += 2) s += c[j] * c[j]; e[i] = Math.sqrt(s / W); pk = Math.max(pk, e[i]); } const th = pk * 0.03; let g = 1; for (const c of chs) dsp.biquad(c, SR, 'hp', 95); const G = Float32Array.from(e, (_, i) => { let m = 0; for (let j = Math.max(0, i - 6); j < Math.min(n, i + 9); j++) m = Math.max(m, e[j]); return Math.min(1, (m / th) ** 1.5); }); for (const c of chs) { g = G[0]; for (let i = 0; i < c.length; i++) { const t = G[i / W | 0]; g += (t - g) * 0.002; c[i] *= g; } } }
  function bar(id, P, at) { const p = mem.get(id.split(':')[1]); if (!p) return null; const { tag } = sig(p, P); for (const c of cooked.values()) if (c.id === id && c.tag === tag && at >= c.at && at < c.at + c.bars) return { buf: c.buf, off: (at - c.at) * c.bar, rate: c.rate, bar: c.bar }; return null; }

  // ---------- El remix ----------
  // Quién suena dónde y qué trozo de la canción se oye en cada sección
  const chordsAt = (p, at, k) => { const b = Math.max(0, Math.min(p.bars - 1, Math.floor(at * k))); return [0, 1, 2, 3].map(i => p.fours[b][0][Math.floor(i * k) % 4]); };
  function move(P, s, at) { const p = mem.get(P.rmx.id); s.at = at; if (p && P.rmx.good) s.ch = chordsAt(p, at, P.rmx.k); }
  /* Estudiar la canción: dónde caen, dentro de dos compases, su bombo, su caja, sus platos, su bajo, sus acordes y las sílabas de quien canta.
     «at» y «bars» van en compases del remix; k, cuántos pulsos de la canción caben en uno del remix. Cada lista tiene 32 pasos, de 0 a 1 */
  function study(p, at, bars, k) {
    const A = Math.max(0, Math.floor(pos(p, p.bar0 + at * 4 * k)) - 2000), Z = Math.min(p.n, Math.ceil(pos(p, p.bar0 + (at + bars) * 4 * k)) + 2000), cut = (s, ...f) => { const [l, r] = p.st[s], y = new Float32Array(Math.max(0, Z - A)); for (let i = 0; i < y.length; i++) y[i] = (l[A + i] + r[A + i]) * SC / 2; for (const [t, h] of f) dsp.biquad(y, SR, t, h); return y; };
    const fold = x => {
      const g = new Float32Array(32), e = (q, n) => { let v = 0, c = 0; for (let i = Math.max(0, q); i < Math.min(x.length, q + n); i += 2) { v += x[i] * x[i]; c++; } return c ? Math.sqrt(v / c) : 0; };
      for (let b = 0; b < bars; b++) for (let s = 0; s < 16; s++) { const u = p.bar0 + (at + b) * 4 * k + s / 4 * k, q = Math.round(pos(p, u)) - A, w = Math.max(400, Math.round((pos(p, u + k / 4) - pos(p, u)) * 0.8)); g[(b % 2) * 16 + s] += Math.max(0, e(q - 250, w) - 0.8 * e(q - 250 - (w >> 1), w >> 1)); }
      const m = Math.max(...g, 1e-9); return [...g].map(v => v / m);
    };
    return { K: fold(cut('d', ['lp', 120])), S: fold(cut('d', ['hp', 350], ['lp', 4500])), H: fold(cut('d', ['hp', 7500])), B: fold(cut('b', ['lp', 400])), M: fold(cut('m', ['hp', 180])), V: fold(cut('v', ['hp', 180])) };
  }
  const tile = v => Array.from({ length: 32 }, (_, i) => v[i % v.length] || 0), alike = (a, b) => { let c = 0, e = 1e-9, f = 1e-9; for (let i = 0; i < 32; i++) { c += a[i] * b[i]; e += a[i] ** 2; f += b[i] ** 2; } return c / Math.sqrt(e * f); }, hits = N => { const o = Array(32).fill(0); for (const n of N) o[n.s] = 1; return o; };
  /* Un ritmo para esta canción y ninguna otra. El sitio pone el idioma (qué golpes son suyos); la canción, el acento: los golpes sueltos van donde ella empuja,
     la percusión contesta donde la voz respira y el bajo pisa donde pisaba el suyo */
  function beat(P, S, X, Y2) {
    const T = r => P.tr[P.order.find(t => P.tr[t].role === r && P.tr[t].y)], gap = X.V.map((v, i) => 0.7 * (1 - v) * (i % 2 ? 0.8 : 1) + 0.5 * X.M[i]), mean = L => { const o = Array(32).fill(0); for (const x of L) tile(x).forEach((v, i) => (o[i] += v / L.length)); return o; };
    const top = (score, n, ok = () => true) => { const out = []; for (const [i] of score.map((v, i) => [i, v]).sort((a, b) => b[1] - a[1])) if (out.length < n && score[i] > 0.12 && ok(i, out)) out.push(i); return out; };
    const kick = T('bombo'), PK = S.kick.map(D.parseHits), pr = mean(PK), four = [0, 4, 8, 12, 16, 20, 24, 28].every(i => pr[i] > 0.8);
    if (kick?.pat) {
      const make = (x, more) => { const K = Array(32).fill(0); if (four) { for (let i = 0; i < 32; i += 4) K[i] = 1; for (const i of top(x.K.map((v, i) => (i % 4 && i % 16 > 5 && (more || i > 15) ? v + 0.4 * x.B[i] : 0)), more ? 3 : 1)) K[i] = 0.55; } else { const n = Math.round(PK.reduce((s, q) => s + tile(q).filter(Boolean).length, 0) / PK.length) + (more ? 1 : 0); K[0] = 1; for (const i of top(pr.map((v, i) => 0.6 * v + 0.55 * x.K[i] + 0.15 * x.B[i] - (i % 2 ? 0.12 : 0)), n - 1, (i, o) => i && ![...o, 0].some(j => Math.abs(j - i) < 2))) K[i] = Math.min(1, 0.7 + 0.3 * x.K[i]); } return K; };
      delete kick.mt; kick.pat = { K: make(X) }; kick.b = { pat: { K: make(Y2, true) } };
    }
    if (P.of) { // cada golpe ya va en su pista y se eligió por parecido: aquí la percusión de mano se va a los huecos de esta canción
      for (const [q, w] of [['p', 0.9], ['q', 0.7], ['r', 0.5]]) { const t = P.tr[P.order.find(t => P.tr[t].of === q)]; if (!t?.pat) continue; for (const d in t.pat) { const n = Math.max(3, Math.min(6, t.pat[d].filter(Boolean).length)), take = x => { const h = x.V.map((v, i) => w * (1 - v) + 0.5 * x.M[i] + 0.25 * t.pat[d][i] - (i % 4 ? 0 : 0.5) - (i % 2 ? 0.08 : 0)), v = Array(32).fill(0); for (const i of top(h, n, (i, o) => !o.some(j => Math.abs(i - j) < 2))) v[i] = 0.5 + 0.2 * h[i]; return v; }; t.pat = { ...t.pat, [d]: take(X) }; t.b = { pat: { ...t.b?.pat, [d]: take(Y2) } }; } }
      return gap;
    }
    const dr = T('bateria'); if (dr?.pat) {
      const G = D.pick(S.grooves), rows = [...new Set(S.grooves.flatMap(g => Object.keys(g)))].filter(r => G[r] || Math.random() < 0.35), make = (x, more) => { const g2 = x.V.map((v, i) => 0.7 * (1 - v) + 0.5 * x.M[i]), pat = {}; for (const r of rows) {
        const L = S.grooves.filter(g => g[r]).map(g => D.parseHits(g[r])), q = mean(L), n = tile(D.pick(L)).filter(Boolean).length, src = /[cs]/.test(r) ? x.S : /[ohk]/.test(r) ? x.H : g2, main = q.map(v => v > 0.75), v = Array(32).fill(0); q.forEach((a, i) => { if (main[i]) v[i] = a; });
        const w = /[ohkcs]/.test(r) ? 0.45 : 0.8; for (const i of top(q.map((a, i) => (main[i] ? 0 : a * 0.8 + w * src[i] - (/[cs]/.test(r) && !a ? 0.35 : !a ? 0.15 : 0))), Math.max(0, n - main.filter(Boolean).length) + (more && /[srpq]/.test(r) ? 1 : 0))) v[i] = Math.min(0.9, 0.3 + 0.3 * q[i] + 0.35 * src[i]);
        if (v.some(Boolean)) pat[r] = v; } return pat; };
      delete dr.mt; dr.pat = make(X); dr.b = { pat: make(Y2, true) };
    }
    if (X.solo) return gap; // de tu gusto se aprende el pulso; las notas las pone el productor
    const ba = T('bajo'); if (ba?.notes && !ba.like) {
      const K = kick?.pat?.K || [], C = S.bass.map(D.parseNotes), make = x => { const base = C.map(n => [alike(hits(n), x.B) + Math.random() * 0.12, n]).sort((a, b) => b[0] - a[0])[0][1], N = base.filter(n => n.s === 0 || x.B[n.s] > 0.08 || n.s % 8 === 0).map(n => ({ ...n }));
        for (const i of top(x.B.map((v, i) => (v > 0.45 && !N.some(n => Math.abs(n.s - i) < 2) ? v - (K[i] ? 0.25 : 0) : 0)), 3)) { const a = [...N].reverse().find(n => n.s < i) || N[0]; N.push({ s: i, l: 1, r: a?.r || 0 }); } N.sort((a, b) => a.s - b.s); return N.map((n, i) => ({ ...n, l: Math.max(1, Math.min(n.l, (N[i + 1]?.s ?? 32) - n.s)) })); };
      ba.notes = make(X); ba.b = { notes: make(Y2) }; if (S.slide) { D.slides(ba.notes); D.slides(ba.b.notes); }
    }
    const ac = T('acordes'); if (ac?.notes && ac.k === 'chords') { const make = x => { const C = S.chords.map(D.parseNotes).map(n => [n.reduce((s, z) => s - x.V[z.s] + 0.6 * x.M[z.s], 0) / n.length + Math.random() * 0.1, n]).sort((a, b) => b[0] - a[0])[0][1], N = C.filter(z => z.s === 0 || x.V[z.s] < 0.75); return N.length > 1 ? N : C; }; ac.notes = make(X); ac.b = { notes: make(Y2) }; }
    return gap;
  }
  // El gancho del remix sale de su propia voz: las dos sílabas con más ataque del estribillo, tocadas en los huecos
  function chop(p, at, k, gap) {
    const on = []; for (let b = 0; b < 8; b++) { const s = study(p, at + b, 1, k).V, u = q => Math.round(pos(p, p.bar0 + (at + b) * 4 * k + q / 4 * k)), e = q => { let v = 0; for (let i = u(q); i < u(q + 2); i += 4) v += (p.st.v[0][i] * SC) ** 2; return Math.sqrt(v); }; for (let i = 0; i < 14; i++) if (s[i] > 0.5) on.push({ b, f: i, w: s[i] * e(i) }); } on.sort((a, b) => b.w - a.w); if (on.length < 2) return null;
    const A = on[0], B = on.find(x => x.b !== A.b || Math.abs(x.f - A.f) > 3) || on[1], S = gap.map((v, i) => [v + (i % 4 === 2 ? 0.25 : i % 4 === 3 ? 0.18 : i % 8 === 0 ? 0.2 : 0) + Math.random() * 0.2, i]).sort((a, b) => b[0] - a[0]), pick = []; for (const [, i] of S) if (pick.length < 5 && i < 16 && !pick.some(j => Math.abs(i - j) < 2)) pick.push(i); pick.sort((a, b) => a - b);
    const L = [...pick, ...pick.map((i, j) => (j === pick.length - 1 ? Math.min(30, i + 14) : i + 16))].filter((v, i, a) => !i || v > a[i - 1]); return L.map((s, i) => { const c = i % pick.length === pick.length - 2 || i === L.length - 1 ? B : A; return { s, b: c.b, f: c.f, l: Math.max(1, Math.min(3, (L[i + 1] ?? 32) - s)) }; });
  }
  function remix(P, p, style, o = {}) {
    const S = D.SCENES[style], T = o.bpm || (base => Math.round(Math.max(base * 0.955, Math.min(base * 1.045, p.bpm / ratio(p, base)))))(S.bpm), k = ratio(p, T), L = p.bars / k, src = b => b / k, H = src(p.hook), W = src(p.verse);
    // ¿Me fío de los acordes que he oído? Si los compases sueltos no dicen lo mismo que la vuelta de cuatro, mejor los suyos: su armonía y su bajo, con batería nueva
    const F = p.fours[p.hook]?.[0] || [0, 0, 0, 0], N = Math.min(8, p.bars - p.hook), agree = N > 0 ? Array.from({ length: N }, (_, i) => p.ch[p.hook + i] === F[i % 4]).filter(Boolean).length / N : 0, good = (p.fours[p.hook]?.[1] + p.fours[p.verse]?.[1]) / 2 > 0.95 && agree >= 0.7, bare = good ? [] : ['acordes', 'colchon', 'arpegio', 'bajo', 'sub'];
    const form = o.corto ? 'edit' : p.sung && !S.hop && p.hook < p.bars * 0.3 ? 'remixya' : 'remix';
    const fit = (a, n) => Math.max(0, Math.min(a, Math.floor(L - n))), X = study(p, fit(H, 8), Math.min(8, Math.floor(L)), k), X2 = study(p, fit(W, 8), Math.min(8, Math.floor(L)), k);
    Y.producer.build(P, { oido: X, a: style, b: style, bpm: T, key: (p.key + (o.tono || 0) + 12) % 12, chords: good ? p.four : [0, 0, 0, 0], sin: ['voz', 'coros', 'melodia', 'contra', ...bare], auto: true, form, name: o.name || `${p.name} (${o.corto ? 'edit' : 'remix'} ${S.n.split(',')[0]})`.slice(0, 60) });
    const gap = beat(P, S, X, X2);
    P.rmx = { id: p.id, name: p.name, k, good }; const song = P.song, put = (r, s, more) => { const t = D.add(P, 'loop', `p:${p.id}:${s}`); P.order.splice(P.order.indexOf(t), 1); P.order.unshift(t); Object.assign(P.tr[t], { role: r, vol: { voz: 0.86, bajo: 0.9, coros: 0.7 }[r] || 0.6, pan: 0, space: { voz: 0.32, bajo: 0, coros: 0.5 }[r] ?? 0.12, hp: { voz: 0, bajo: 0, coros: 220 }[r] ?? 160, lock: true, ...more }); return t; };
    const m = put('original', 'm'), low = good ? null : put('bajo', 'b'), bits = p.sung && !o.corto && chop(p, fit(H, 8), k, gap), cut = bits ? put('coros', 'v', { trozos: bits }) : null, v = p.sung ? put('voz', 'v', P.hop ? {} : { tart: 1 }) : null, sing = b => { let s = 0, n = 0; for (let i = Math.floor(b * k); i < Math.min(p.bars, (b + 8) * k); i++) { s += p.act.v[i]; n++; } return n ? s / n : 0; }; let g = 0, d = 0;
    song.forEach((s, i) => {
      let at = H; const again = cut && s.t === 'drop' && song[i - 1]?.t === 'drop'; // el segundo drop de cada pareja lo canta su voz troceada
      if (s.t === 'groove') { at = W + 8 * (g++ % 2); if (at + s.bars > L || (v && sing(at) < 0.25)) at = W; } else if (s.t === 'drop' && !again) { if (song[i - 1]?.t !== 'drop') d = 0; at = H + 8 * d++; if (at + s.bars > L || (v && sing(at) < 0.4)) at = H; } else if (s.t === 'subida' || (o.corto && s.t === 'intro')) at = o.corto ? H : H + 4; if (o.corto && s.t === 'outro') at = H; if (at + s.bars > L) at = fit(at, s.bars); move(P, s, at);
      const on = (t, x) => { if (t) s.on[t] = !!x; }; on(cut, again); on(v, !again && (o.corto || !/intro|outro/.test(s.t) || (form === 'remixya' && s.t === 'intro') || (P.hop && s.t === 'intro'))); on(m, !good || !v ? s.t !== 'subida' : /intro|break|subida|outro/.test(s.t) || (P.hop && s.t === 'drop')); on(low, /groove|drop|outro/.test(s.t));
    });
    Y.producer.turns(P); return P;
  }
  // La canción entera otra vez, más rápida o más lenta, como circula por TikTok
  // corto: solo desde el estribillo, dieciséis compases y un fundido
  async function speed(p, how, { corto } = {}) {
    const f = { rapida: 1.22, lenta: 0.84, graves: 0.92, cuarto: 1 }[how] || 1, A = corto ? Math.max(0, Math.round(pos(p, p.bar0 + p.hook * 4))) : 0, Z = corto ? Math.min(p.n, Math.round(pos(p, p.bar0 + Math.min(p.bars, p.hook + 16) * 4))) : p.n, M = Z - A, n = Math.floor(M / f), ctx = new OfflineAudioContext(2, n + SR * 3, SR), b = new AudioBuffer({ length: M, numberOfChannels: 2, sampleRate: SR }), lift = how === 'graves' ? { v: 0.95, d: 1.1, b: 1.5, m: 0.7 } : { v: 1, d: 1, b: 1, m: 1 }; for (let c = 0; c < 2; c++) { const y = b.getChannelData(c); for (const k of KIND) { const x = p.st[k][c]; for (let i = 0; i < M; i++) y[i] += x[A + i] * SC * lift[k]; } if (corto) for (let i = 0; i < SR * 1.5; i++) y[M - 1 - i] *= i / (SR * 1.5); for (let i = 0; i < 300; i++) y[i] *= i / 300; }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = f; s.connect(g); g.connect(ctx.destination);
    if (how === 'lenta') { const w = ctx.createConvolver(), q = ctx.createGain(), lp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(), ir = dsp.reverbIR(SR, 2.4), rb = new AudioBuffer({ length: ir[0].length, numberOfChannels: 2, sampleRate: SR }); ir.forEach((x, i) => rb.copyToChannel(x, i)); w.normalize = false; w.buffer = rb; hp.type = 'highpass'; hp.frequency.value = 260; q.gain.value = 0.34; lp.type = 'lowshelf'; lp.frequency.value = 110; lp.gain.value = 2.5; s.connect(hp); hp.connect(w); w.connect(q); q.connect(ctx.destination); s.disconnect(g); s.connect(lp); lp.connect(g); }
    else if (how === 'graves') { const lo = ctx.createBiquadFilter(), sh = ctx.createWaveShaper(), hp = ctx.createBiquadFilter(); lo.type = 'lowshelf'; lo.frequency.value = 95; lo.gain.value = 7; hp.type = 'highpass'; hp.frequency.value = 28; sh.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh((i / 1024 - 1) * 2.2) / Math.tanh(2.2)); sh.oversample = '4x'; s.disconnect(g); s.connect(hp); hp.connect(lo); lo.connect(sh); sh.connect(g); }
    else if (how === 'cuarto') { const lp = ctx.createBiquadFilter(), l2 = ctx.createBiquadFilter(), lo = ctx.createBiquadFilter(), w = ctx.createConvolver(), q = ctx.createGain(), ir = dsp.reverbIR(SR, 2.4), rb = new AudioBuffer({ length: ir[0].length, numberOfChannels: 2, sampleRate: SR }); ir.forEach((x, i) => rb.copyToChannel(x, i)); w.normalize = false; w.buffer = rb; for (const x of [lp, l2]) { x.type = 'lowpass'; x.frequency.value = 480; } lo.type = 'lowshelf'; lo.frequency.value = 120; lo.gain.value = 4; q.gain.value = 0.2; g.gain.value = 1.7; s.disconnect(g); s.connect(lp); lp.connect(l2); l2.connect(lo); lo.connect(g); l2.connect(w); w.connect(q); q.connect(ctx.destination); } else { const h = ctx.createBiquadFilter(); h.type = 'highshelf'; h.frequency.value = 7000; h.gain.value = 1.5; s.disconnect(g); s.connect(h); h.connect(g); }
    s.start(); const r = await ctx.startRendering(), chs = [r.getChannelData(0), r.getChannelData(1)]; dsp.limit(chs, SR, 1); return { chs, sr: SR };
  }
  const stem = (p, ks) => { const o = [0, 1].map(() => new Float32Array(p.n)); for (const k of ks) for (let c = 0; c < 2; c++) { const x = p.st[k][c]; for (let i = 0; i < p.n; i++) o[c][i] += x[i] * SC; } let pk = 0; for (const c of o) for (const v of c) pk = Math.max(pk, Math.abs(v)); if (pk > 0.98) for (const c of o) for (let i = 0; i < c.length; i++) c[i] *= 0.98 / pk; return o; };

  Y.pieza = { study, beat, move, split, analyse, make, get, cook, bar, remix, speed, stem, ratio, NAME, KIND, X, mem, setDisk: d => (disk = d), name: id => { const [, a, s] = id.split(':'), p = mem.get(a); return `${NAME[s]}${p ? ' de ' + p.name : ''}`; } };
}
