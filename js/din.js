/* Dinámica dentro del hilo de audio: el limitador del máster (mira 3 ms por delante, no deja pasar un pico) y el compresor de pista. */
class Lim extends AudioWorkletProcessor {
  constructor(o) { super(); const s = sampleRate, p = o.processorOptions || {}; this.c = Math.pow(10, (p.techo === undefined ? -1 : p.techo) / 20); this.L = Math.round(s * .003); this.d = [new Float32Array(this.L), new Float32Array(this.L)]; this.g = new Float32Array(this.L * 2 + 2).fill(1); this.q = []; this.box = new Float32Array(this.L).fill(1); this.sum = this.L; this.i = 0; this.n = 0; this.e = 1; this.slow = 1; this.rf = 1 - Math.exp(-1 / (s * .05)); this.rs = 1 - Math.exp(-1 / (s * .35)); this.red = 1; this.t = 0; }
  process([I], [O]) {
    const a = I[0], b = I[1] || I[0], x = O[0], y = O[1] || O[0], L = this.L; if (!a) { for (let k = 0; k < x.length; k++) this.paso(0, 0, x, y, k, L); return true; }
    for (let k = 0; k < x.length; k++) this.paso(a[k], b[k], x, y, k, L);
    if ((this.t += x.length) > 2048) { this.port.postMessage(this.red); this.red = 1; this.t = 0; } return true;
  }
  paso(l, r, x, y, k, L) {
    const m = Math.max(Math.abs(l), Math.abs(r)), w = m > this.c ? this.c / m : 1, q = this.q; while (q.length && q[q.length - 1][1] >= w) q.pop(); q.push([this.n, w]); if (q[0][0] <= this.n - L) q.shift(); this.n++;
    // mínimo de la ventana, suelta lenta y media: la ganancia ya ha bajado cuando llega el pico
    const mn = q[0][1]; this.slow = mn < this.slow ? this.slow + (mn - this.slow) * this.rs * 4 : this.slow + (mn - this.slow) * this.rs; this.e = mn < this.e ? mn : Math.min(mn, this.e + (Math.max(this.slow, this.e) - this.e + .02 * (mn - this.e)) * this.rf);
    const i = this.i, D = this.d; this.sum += this.e - this.box[i]; this.box[i] = this.e; const g = Math.min(1, this.sum / L), o0 = D[0][i], o1 = D[1][i]; D[0][i] = l; D[1][i] = r; this.i = i + 1 === L ? 0 : i + 1; if (g < this.red) this.red = g;
    let u = o0 * g, v = o1 * g; const c = this.c; x[k] = u > c ? c : u < -c ? -c : u; y[k] = v > c ? c : v < -c ? -c : v; if ((this.n & 65535) === 0) { this.sum = 0; for (const z of this.box) this.sum += z; }
  }
}
class Comp extends AudioWorkletProcessor { // q = cuánto aprieta, 0..1. Sin retraso, para no descuadrar las pistas
  static get parameterDescriptors() { return [{ name: 'q', defaultValue: .3, minValue: 0, maxValue: 1, automationRate: 'k-rate' }]; }
  constructor() { super(); this.e = -60; this.r = 0; this.at = 1 - Math.exp(-1 / (sampleRate * .012)); this.re = 1 - Math.exp(-1 / (sampleRate * .14)); }
  process([I], [O], P) {
    if (!I[0]) return true; const q = P.q[0], th = -12 - q * 16, ra = 1 - 1 / (1.6 + q * 4), mk = Math.pow(10, (-th * ra * .42) / 20), a = I[0], b = I[1] || I[0];
    for (let k = 0; k < a.length; k++) { const p = (a[k] * a[k] + b[k] * b[k]) * .5, d = 10 * Math.log10(p + 1e-9) + 3; this.e += (d - this.e) * (d > this.e ? this.at : this.re); const ov = this.e - th, kn = ov > 4 ? ov : ov < -4 ? 0 : (ov + 4) * (ov + 4) / 16, g = Math.pow(10, -kn * ra / 20) * mk; for (let c = 0; c < O.length; c++) O[c][k] = (I[c] || a)[k] * g; } return true;
  }
}
class SP extends AudioWorkletProcessor { // un muestreador de 1987: 26 kHz, 12 bits y sin suavizar entre muestras. q = cuánto, 0..1
  static get parameterDescriptors() { return [{ name: 'q', defaultValue: .5, minValue: 0, maxValue: 1, automationRate: 'k-rate' }]; }
  constructor() { super(); this.f = 1; this.z = [0, 0]; this.h = [0, 0]; this.p = [0, 0]; }
  process([I], [O], P) {
    if (!I[0]) return true; const q = P.q[0], paso = 26040 * Math.pow(2, -Math.max(0, q - .5) * 1.7) / sampleRate, mez = Math.min(1, q * 2.5), niv = 2048 * Math.pow(2, -Math.max(0, q - .5) * 5), a = 1 - Math.exp(-2 * Math.PI * Math.min(.45, paso * .47)), s = 1 - Math.exp(-2 * Math.PI * Math.min(.45, paso * .62)), n = O[0].length;
    for (let k = 0; k < n; k++) { this.f += paso; const t = this.f >= 1; if (t) this.f -= 1; for (let c = 0; c < O.length; c++) { const x = (I[c] || I[0])[k]; this.z[c] += (x - this.z[c]) * a; if (t) { const v = Math.tanh(this.z[c] * 1.5); this.h[c] = Math.round(v * niv) / niv / 1.46; } this.p[c] += (this.h[c] - this.p[c]) * s; O[c][k] = x + (this.p[c] * 1.08 - x) * mez; } } return true;
  }
}
class Capta extends AudioWorkletProcessor { process([I]) { if (I[0]) this.port.postMessage(I.map((c) => c.slice())); return true; } }
registerProcessor('y-lim', Lim); registerProcessor('y-comp', Comp); registerProcessor('y-sp', SP); registerProcessor('y-capta', Capta);
