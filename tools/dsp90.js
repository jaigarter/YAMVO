// Herramientas de audio para la forja: osciladores, filtros, efectos y muestreadores de época.
const { spawnSync } = require('child_process');
const SR = 44100, FS = 88200, TAU = Math.PI * 2, hz = m => 440 * 2 ** ((m - 69) / 12), db = d => 10 ** (d / 20);
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const make = (secs, fn, fs = FS) => { const a = new Float32Array(Math.ceil(secs * fs)); for (let i = 0; i < a.length; i++) a[i] = fn(i / fs, i); return a; };

// ---- Osciladores con antialiasing (polyBLEP) y deriva analógica
const blep = (t, dt) => (t < dt ? (t /= dt, t + t - t * t - 1) : t > 1 - dt ? (t = (t - 1) / dt, t * t + t + t + 1) : 0);
function osc(kind, seed = 1, drift = 1.5) {
  const r = rng(seed * 977 + 13); let ph = r(), d = 0, tg = (r() - .5) * 2, n = 0;
  return (f, pw = .5) => {
    if (n++ % 6000 === 0) tg = (r() - .5) * 2; d += (tg - d) * 5e-5; const dt = f * (1 + d * drift * .000578) / FS; ph += dt; if (ph >= 1) ph -= 1;
    if (kind === 'saw') return 2 * ph - 1 - blep(ph, dt); if (kind === 'sin') return Math.sin(TAU * ph); if (kind === 'tri') return 4 * Math.abs(ph - .5) - 1;
    let p2 = ph + 1 - pw; if (p2 >= 1) p2 -= 1; return (ph < pw ? 1 : -1) + blep(ph, dt) - blep(p2, dt) - (2 * pw - 1);
  };
}
// ---- Filtro de escalera de 4 polos con saturación en el lazo
function ladder(fs = FS) {
  let a = 0, b = 0, c = 0, d = 0;
  return (x, f, k = 0, drv = 1) => {
    const g = Math.tan(Math.PI * Math.min(f, fs * .45) / fs), G = g / (1 + g), h = 1 / (1 + g), G2 = G * G, G4 = G2 * G2; x *= 1 + k * .45;
    const S = h * (a * G2 * G + b * G2 + c * G + d), y = (G4 * x + S) / (1 + k * G4); let u = Math.tanh((x - k * y) * drv) / drv, v;
    v = (u - a) * G; u = v + a; a = u + v; v = (u - b) * G; u = v + b; b = u + v; v = (u - c) * G; u = v + c; c = u + v; v = (u - d) * G; u = v + d; d = u + v; return u;
  };
}
function svf(fs = FS) { let s1 = 0, s2 = 0; const o = { lp: 0, bp: 0, hp: 0 }; return (x, f, q = .7) => { const g = Math.tan(Math.PI * Math.min(f, fs * .45) / fs), k = 1 / q, a = 1 / (1 + g * (g + k)); const hp = (x - (g + k) * s1 - s2) * a, bp = g * hp + s1, lp = g * bp + s2; s1 = g * hp + bp; s2 = g * bp + lp; o.lp = lp; o.bp = bp * k; o.hp = hp; return o; }; }
// ---- Biquads a 44,1 kHz
function bq(x, type, f, q = .707, gain = 0, fs = SR) {
  const w = TAU * Math.min(f, fs * .47) / fs, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = 10 ** (gain / 40), sq = 2 * Math.sqrt(A) * al; let b0, b1, b2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; } else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = -b1 / 2; } else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; }
  else if (type === 'pk') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
  else if (type === 'hs') { b0 = A * (A + 1 + (A - 1) * c + sq); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - sq); a0 = A + 1 - (A - 1) * c + sq; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - sq; }
  else { b0 = A * (A + 1 - (A - 1) * c + sq); b1 = 2 * A * (A - 1 - (A + 1) * c); b2 = A * (A + 1 - (A - 1) * c - sq); a0 = A + 1 + (A - 1) * c + sq; a1 = -2 * (A - 1 + (A + 1) * c); a2 = A + 1 + (A - 1) * c - sq; }
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], y = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; } return x;
}
const eq = (st, ...a) => { for (const c of st) bq(c, ...a); return st; };
// ---- 88,2 → 44,1 kHz
const FIR = (() => { const N = 63, h = []; let s = 0; for (let i = 0; i < N; i++) { const n = i - 31, w = .42 - .5 * Math.cos(TAU * i / 62) + .08 * Math.cos(2 * TAU * i / 62), v = (n ? Math.sin(Math.PI * n * .47) / (Math.PI * n) : .47) * w; h.push(v); s += v; } return h.map(v => v / s); })();
const down = x => { const o = new Float32Array(x.length >> 1); for (let i = 0; i < o.length; i++) { let s = 0; for (let k = 0; k < 63; k++) { const j = i * 2 + k - 31; if (j >= 0 && j < x.length) s += x[j] * FIR[k]; } o[i] = s; } return o; };
const st = m => [m, m.slice()];
const mix = (a, b, g = 1) => { for (let i = 0; i < Math.min(a.length, b.length); i++) a[i] += b[i] * g; return a; };
const scale = (s, g) => { for (const c of s) for (let i = 0; i < c.length; i++) c[i] *= g; return s; };
const peak = s => { let p = 1e-9; for (const c of s) for (const v of c) p = Math.max(p, Math.abs(v)); return p; };
const sat = (s, d, bias = 0) => { const p = peak(s), o = Math.tanh(bias * d); for (const c of s) for (let i = 0; i < c.length; i++) c[i] = (Math.tanh((c[i] / p + bias) * d) - o) / Math.tanh(d); return s; };
const pad = (s, secs) => s.map(c => { const o = new Float32Array(c.length + Math.round(secs * SR)); o.set(c); return o; });

const at = (b, p) => { const i = Math.floor(p), f = p - i; return i < 0 ? 0 : (b[i] || 0) * (1 - f) + (b[i + 1] || 0) * f; };
// ---- Chorus de cubos (BBD) tipo Juno, conjunto de máquina de cuerdas y tremolo
function chorus(s, { rate = .51, lo = 1.6, hi = 5.3, wet = .7, dry = .75, tone = 9000 } = {}) {
  const m = s[0].map((v, i) => (v + s[1][i]) / 2); bq(m, 'lp', tone); const mid = (lo + hi) / 2, dep = (hi - lo) / 2;
  return s.map((c, k) => c.map((v, i) => { const t = (i / SR * rate + .1) % 1, tri = (4 * Math.abs(t - .5) - 1) * (k ? -1 : 1); return v * dry + wet * at(m, i - (mid + dep * tri) * SR / 1000); }));
}
function ensemble(s, wet = 1) {
  const m = s[0].map((v, i) => (v + s[1][i]) / 2); bq(m, 'lp', 8500); const d = (i, p) => (6 + 2.1 * Math.sin(TAU * (i / SR * .61 + p)) + .32 * Math.sin(TAU * (i / SR * 5.9 + p))) * SR / 1000;
  const T = [0, 1 / 3, 2 / 3].map(p => m.map((_, i) => at(m, i - d(i, p)))); return [0, 1].map(k => m.map((v, i) => v * .25 + wet * .6 * (T[1][i] + (k ? T[2][i] : T[0][i]))));
}
const trem = (s, rate, dep) => s.map((c, k) => c.map((v, i) => v * (1 - dep * (.5 + .5 * Math.sin(TAU * rate * i / SR + k * Math.PI)))));
function phaser(s, rate = .35, dep = .8) { return s.map((c, k) => { const z = new Float32Array(4); let fb = 0; return c.map((v, i) => { const f = 350 * 2 ** (1.6 + 1.6 * Math.sin(TAU * rate * i / SR + k * .7)), a = (Math.tan(Math.PI * f / SR) - 1) / (Math.tan(Math.PI * f / SR) + 1); let x = v + fb * .35; for (let n = 0; n < 4; n++) { const y = a * x + z[n]; z[n] = x - a * y; x = y; } fb = x; return (v + x * dep) * .7; }); }); }
function leslie(s, rate = 6.6) { const m = s[0].map((v, i) => (v + s[1][i]) / 2), lo = bq(m.slice(), 'lp', 800), hi = m.map((v, i) => v - lo[i]); return [0, 1].map(k => m.map((_, i) => { const p = TAU * rate * i / SR + k * 1.9, q = TAU * rate * .87 * i / SR + k * 1.5; return at(hi, i - (1.2 + .32 * Math.sin(p)) * SR / 1000) * (.72 + .28 * Math.cos(p)) + at(lo, i - 20 - 5 * Math.sin(q)) * (.86 + .14 * Math.cos(q)); })); }
// ---- Placa: difusores + red de 8 retardos con modulación lenta
function plate(s, { secs = 1.6, damp = .35, pre = .012, hp = 220 } = {}) {
  const n = s[0].length, m = new Float32Array(n), P = Math.round(pre * SR); for (let i = P; i < n; i++) m[i] = (s[0][i - P] + s[1][i - P]) / 2; bq(m, 'hp', hp);
  for (const [d, g] of [[142, .75], [107, .75], [379, .625], [277, .625]]) { const b = new Float32Array(d); let p = 0; for (let i = 0; i < n; i++) { const y = b[p], x = m[i] - g * y; b[p] = x; m[i] = y + g * x; if (++p === d) p = 0; } }
  const D = [1423, 1777, 2137, 2503, 2851, 3163, 3511, 3907], B = D.map(d => new Float32Array(d + 40)), z = new Float32Array(8), g = D.map(d => 10 ** (-3 * d / SR / secs)), L = new Float32Array(n), R = new Float32Array(n), y = new Float32Array(8), p = new Int32Array(8);
  for (let i = 0; i < n; i++) {
    let sum = 0; for (let k = 0; k < 8; k++) { const N = B[k].length, md = 12 + 10 * Math.sin(TAU * (.31 + k * .07) * i / SR + k); let q = p[k] - D[k] - md; while (q < 0) q += N; const a = q | 0, f = q - a, v = B[k][a] * (1 - f) + B[k][(a + 1) % N] * f; z[k] += (v - z[k]) * (1 - damp); y[k] = z[k] * g[k]; sum += y[k]; }
    sum *= .25; for (let k = 0; k < 8; k++) { B[k][p[k]] = m[i] * (k & 1 ? 1 : -1) * .4 + y[k] - sum; if (++p[k] === B[k].length) p[k] = 0; }
    L[i] = y[0] - y[2] + y[4] - y[6]; R[i] = y[1] - y[3] + y[5] - y[7];
  } return [L, R];
}
const wetp = (s, w, o) => { const r = plate(s, o); return s.map((c, k) => mix(c, r[k], w)); };
// ---- Muestreador de los 80/90: pocos kHz, pocos bits, sin interpolar
function sampler(s, { rate = 26040, bits = 12, lp = 0 } = {}) { const pk = peak(s), q = 2 ** (bits - 1); for (const c of s) { const o = c.slice(); for (let i = 0; i < c.length; i++) { const j = Math.floor(Math.floor(i * rate / SR) * SR / rate); c[i] = Math.round((o[j] || 0) / pk * q) / q * pk; } if (lp) bq(c, 'lp', lp); } return s; }
function tape(s, { drive = 1.4, wow = .35, hiss = 0, lp = 13000 } = {}) { s = sat(s, drive, .06); s = s.map(c => c.map((_, i) => at(c, i - 60 - wow * (22 * Math.sin(TAU * .63 * i / SR) + 3 * Math.sin(TAU * 7.3 * i / SR) + 8 * Math.sin(TAU * 1.9 * i / SR + 1))))); eq(s, 'pk', 75, .8, 1.5); eq(s, 'lp', lp, .6); if (hiss) s.forEach((c, k) => { const r = rng(91 + k); let h = 0; for (let i = 0; i < c.length; i++) { const w = r() * 2 - 1; c[i] += (w - h) * hiss; h = w; } }); return s; }
function comp(s, { th = -18, ratio = 4, att = .008, rel = .12, make: mk = 0 } = {}) { let e = 0; const pk = peak(s), a = Math.exp(-1 / (att * SR)), r = Math.exp(-1 / (rel * SR)), T = db(th); for (let i = 0; i < s[0].length; i++) { const x = Math.max(Math.abs(s[0][i]), Math.abs((s[1] || s[0])[i])) / pk; e = x > e ? a * e + (1 - a) * x : r * e + (1 - r) * x; const g = (e > T ? (e / T) ** (1 / ratio - 1) : 1) * db(mk); for (const c of s) c[i] *= g; } return s; }
function fin(s, secs, pk = .89) { const n = Math.min(s[0].length, Math.round(secs * SR)); s = s.map(c => c.slice(0, n)); const f = Math.min(n >> 2, 3000), g = pk / peak(s); for (const c of s) for (let i = 0; i < n; i++) c[i] *= g * (i > n - f ? ((n - i) / f) ** 1.5 : 1); return s; }
function read(f, ch = 2) { const b = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', ch, '-ar', SR, '-f', 'f32le', '-'], { maxBuffer: 1 << 29 }).stdout, x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))), n = x.length / ch; return Array.from({ length: ch }, (_, c) => Float32Array.from({ length: n }, (_, i) => x[i * ch + c])); }
const onset = (s, th = .02, back = 60) => { const p = peak(s) * th; let i = 0; while (i < s[0].length && s.every(c => Math.abs(c[i]) < p)) i++; return s.map(c => c.slice(Math.max(0, i - back))); };
// Tasa variable: gasta bits donde hacen falta. Frente a 192 kbps fijos, 1,4 dB más de señal/ruido y una cuarta parte menos
function mp3(s, kb) { const n = s[0].length, C = s.length, x = new Float32Array(n * C); for (let c = 0; c < C; c++) for (let i = 0; i < n; i++) x[i * C + c] = s[c][i]; return spawnSync('ffmpeg', ['-v', 'error', '-f', 'f32le', '-ar', SR, '-ac', C, '-i', '-', '-c:a', 'libmp3lame', '-q:a', kb > 192 ? 0 : kb === 192 ? 2 : kb > 160 ? 3 : kb >= 160 ? 4 : 5, '-compression_level', 1, '-write_xing', '0', '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', '-'], { input: Buffer.from(x.buffer), maxBuffer: 1 << 28 }).stdout; }
module.exports = { SR, FS, TAU, hz, db, rng, make, osc, ladder, svf, bq, eq, down, st, mix, scale, peak, sat, pad, at, chorus, ensemble, trem, phaser, leslie, plate, wetp, sampler, tape, comp, fin, read, onset, mp3 };
