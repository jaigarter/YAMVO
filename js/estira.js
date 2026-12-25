/* Obrero: cambia lo que dura un sonido, o su tono, sin que se note.
   Entra { id, chs, sr, vel, semi, modo, bucle, bat } y sale { id, chs }. vel 2 = el doble de rápido.
   modo 'cinta': como un vinilo, el tono baja con la velocidad (remuestreo con ventana, limpio). */
if (typeof importScripts === 'function') importScripts('estira-wasm.js');
let mod = null, carga = null, cfg = ''; // una sola carga compartida: si llegan dos encargos a la vez no se pisan
/** Remuestreo de calidad: seno cardinal con ventana de Kaiser, 32 puntos. */
function cinta(x, r, bucle) {
  const n = x.length, m = Math.max(1, Math.round(n / r)), y = new Float32Array(m), H = 16, F = 512, fc = Math.min(1, 1 / r) * .97, L = Math.ceil(H / fc), T = new Float32Array((L * 2 + 1) * (F + 1));
  const I0 = (v) => { let s = 1, t = 1; for (let k = 1; k < 24; k++) { t *= (v / 2 / k) ** 2; s += t; } return s; }, b0 = I0(8.6), W = L * 2 + 1;
  for (let f = 0; f <= F; f++) { let s = 0; for (let k = -L; k <= L; k++) { const d = k - f / F, a = d / (L + 1); const v = Math.abs(a) >= 1 ? 0 : (d === 0 ? fc : Math.sin(Math.PI * fc * d) / (Math.PI * d)) * I0(8.6 * Math.sqrt(1 - a * a)) / b0; T[f * W + k + L] = v; s += v; } for (let k = 0; k < W; k++) T[f * W + k] /= s; }
  const st = n / m;
  for (let i = 0; i < m; i++) { const p = i * (bucle ? st : r), q = Math.floor(p), g = (p - q) * F, f = Math.floor(g), w = g - f, o = f * W; let s = 0; for (let k = 0; k < W; k++) { let j = q + k - L; if (bucle) j = ((j % n) + n) % n; else if (j < 0 || j >= n) continue; s += x[j] * (T[o + k] + (T[o + W + k] - T[o + k]) * w); } y[i] = s; }
  return y;
}
/** Dónde pega cada golpe (en muestras del original). */
function golpes(chs, sr) {
  const n = chs[0].length, h = Math.round(sr * .0029), N = Math.floor(n / h), e = new Float32Array(N), o = []; let a = 0;
  for (let i = 0; i < N; i++) { let s = 0; for (const x of chs) for (let j = i * h; j < i * h + h; j++) { const d = x[j] - a * .95; a = x[j]; s += d * d; } e[i] = Math.log10(1e-7 + s / h); }
  const f = new Float32Array(N); for (let i = 1; i < N; i++) f[i] = Math.max(0, e[i] - Math.max(e[i - 1], i > 1 ? e[i - 2] : -9, i > 2 ? e[i - 3] : -9)); let mx = -9; for (const v of e) mx = Math.max(mx, v); let last = -99;
  if (N > 2 && Math.max(e[0], e[1], e[2]) > mx - 2.2) { o.push(0); last = 0; }
  for (let i = 1; i < N; i++) if (f[i] > .35 && e[i] > mx - 3.2 && i - last > .045 * sr / h) { let j = Math.max(0, (i - 1) * h), pk = 0; const z = Math.min(n, (i + 2) * h); for (let k = j; k < z; k++) pk = Math.max(pk, Math.abs(chs[0][k])); while (j < z && Math.abs(chs[0][j]) < pk * .12) j++; o.push(Math.max(0, j - Math.round(sr * .001))); last = i; }
  return o;
}
async function estira({ chs, sr, vel, semi, modo, bucle, bat }) {
  const C = chs.length, n = chs[0].length, m = Math.max(1, Math.round(n / vel));
  if (modo === 'cinta') { const r = vel * Math.pow(2, (semi || 0) / 12); return chs.map((x) => cinta(x, r, bucle)); }
  if (!mod) mod = await (carga = carga || SignalsmithStretch()); const M = mod, k = C + '/' + sr + '/' + (bat ? 1 : 0); if (cfg !== k) { if (bat) M._configure(C, Math.round(sr * .06), Math.round(sr * .015), false); else M._presetDefault(C, sr); cfg = k; }
  M._reset(); M._setTransposeSemitones(semi || 0, 8000 / sr); M._setFormantSemitones(0, false); M._setFormantBase(0);
  const iL = M._inputLatency(), oL = M._outputLatency(), B = 1024, ib = Math.ceil(B * vel) + 8, cap = Math.max(ib, B) + 16, ptr = M._setBuffers(C, cap), pre = Math.round(sr * .35), X = bucle ? Math.min(m >> 2, Math.round(sr * .045)) : 0, out = chs.map(() => new Float32Array(m + X));
  const heap = () => (M.exports ? M.exports.memory.buffer : M.HEAP8.buffer), at = (x, i) => bucle ? x[((i % n) + n) % n] : i < 0 || i >= n ? 0 : x[i];
  // lo que sale en la muestra q (contando desde el arranque) corresponde a la entrada (q - oL) * vel + iL... se alinea con esa cuenta
  const ini = -Math.round(pre * vel); let inp = ini, qo = 0; const tot = pre + m + X + oL + Math.ceil(iL / vel) + B, desp = pre + oL + iL / vel;
  while (qo < tot) { const want = ini + Math.round((qo + B) * vel), c = Math.max(0, want - inp), hb = heap(); for (let ch = 0; ch < C; ch++) { const b = new Float32Array(hb, ptr + ch * cap * 4, cap), x = chs[ch]; for (let i = 0; i < c; i++) b[i] = at(x, inp + i); } inp += c; M._process(c, B); const h2 = heap(); for (let ch = 0; ch < C; ch++) { const b = new Float32Array(h2, ptr + (C + ch) * cap * 4, B), y = out[ch]; for (let i = 0; i < B; i++) { const j = Math.round(qo + i - desp); if (j >= 0 && j < m + X) y[j] = b[i]; } } qo += B; }
  if (X) for (let ch = 0; ch < C; ch++) { const y = out[ch]; for (let i = 0; i < X; i++) { const w = i / X, a = Math.cos(w * Math.PI / 2), b = Math.sin(w * Math.PI / 2); y[i] = y[m + i] * a + y[i] * b; } out[ch] = y.slice(0, m); } // la vuelta no se nota
  if (bat && !semi) { // cada golpe recupera su ataque original, intacto
    const G = golpes(chs, sr), f = Math.round(sr * .022), fi = Math.round(sr * .008), z = Math.round(sr * .055), r = Math.round(sr * .03);
    G.forEach((g, i) => { const d = Math.round(g / vel), nx = i + 1 < G.length ? Math.round(G[i + 1] / vel) : bucle ? m + Math.round((G[0] || 0) / vel) : m, len = Math.min(z + r, Math.max(fi * 4, nx - d - f)), rr = Math.min(r, len >> 1); for (let ch = 0; ch < C; ch++) { const x = chs[ch], y = out[ch]; for (let j = -f; j < len; j++) { let q = d + j; if (bucle) q = ((q % m) + m) % m; else if (q < 0 || q >= m) continue; const w = j < fi - f ? (j + f) / fi : j > len - rr ? .5 + .5 * Math.cos(Math.PI * (j - len + rr) / rr) : 1; y[q] = y[q] * (1 - w) + at(x, g + j) * w; } } });
  }
  return out;
}
if (typeof importScripts === 'function') onmessage = async ({ data }) => { try { const o = await estira(data); postMessage({ id: data.id, chs: o }, o.map((x) => x.buffer)); } catch (x) { postMessage({ id: data.id, err: String(x && x.message || x) }); } };
else module.exports = { estira, cinta, golpes };
