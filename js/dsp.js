/* DSP puro (sin Web Audio): batería sintetizada, reverb, medidor LUFS y limitador. */
window.Y = window.Y || {};
(() => {
  const TAU = Math.PI * 2;

  // Ruido con semilla: cada render suena exactamente igual.
  const rng = seed => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Biquad RBJ aplicado in situ
  function biquad(x, sr, type, f, q = 0.707, db = 0) {
    f = Math.min(f, sr * 0.47);
    const w = TAU * f / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = Math.pow(10, db / 40);
    let b0, b1, b2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
    if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; }
    else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = -b1 / 2; }
    else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; }
    else { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y;
    }
    return x;
  }

  const make = (sr, secs, fn) => {
    const a = new Float32Array(Math.ceil(sr * secs));
    for (let i = 0; i < a.length; i++) a[i] = fn(i / sr, i);
    return a;
  };
  const finish = (chs, peak, sr) => {
    let m = 1e-9;
    for (const c of chs) for (const v of c) m = Math.max(m, Math.abs(v));
    const fade = Math.floor(sr * 0.008);
    for (const c of chs) for (let i = 0; i < c.length; i++)
      c[i] *= peak / m * Math.min(1, (c.length - 1 - i) / fade);
    return chs;
  };
  const drive = (a, d) => { if (d > 0) for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * (1 + d)); return a; };

  function kick(sr, p) {
    const n = rng(1); let ph = 0;
    const a = make(sr, p.dec * 4.2 + 0.05, t => {
      const f = p.f + p.sweep * Math.exp(-t / p.pd) + p.snap * Math.exp(-t / 0.0045);
      ph += TAU * f / sr;
      const env = Math.min(1, t / 0.0008) * (t < 0.03 ? 1 : Math.exp(-(t - 0.03) / p.dec));
      return Math.sin(ph) * env;
    });
    drive(a, p.drive);
    const click = biquad(make(sr, 0.02, t => (n() * 2 - 1) * Math.exp(-t / 0.0022)), sr, 'bp', 3200, 0.7);
    for (let i = 0; i < click.length; i++) a[i] += click[i] * p.click;
    if (p.lp) biquad(a, sr, 'lp', p.lp);
    return finish([a], 0.95, sr);
  }

  function clap(sr, p) {
    return finish([11, 23].map(s => {
      const n = rng(s), hits = [0, 0.0105, 0.021].map((h, i) => h + (s === 23 ? i * 0.0009 : 0));
      const a = make(sr, p.dec * 6 + 0.06, t => {
        let e = 0;
        for (const h of hits) if (t >= h) e = Math.max(e, Math.exp(-(t - h) / 0.0045));
        if (t >= 0.029) e = Math.max(e, 0.75 * Math.exp(-(t - 0.029) / p.dec));
        return (n() * 2 - 1) * e;
      });
      const b = a.slice();
      biquad(a, sr, 'bp', p.f, 1.3); biquad(b, sr, 'hp', 3000);
      for (let i = 0; i < a.length; i++) a[i] = a[i] * 1.5 + b[i] * p.air;
      return biquad(biquad(a, sr, 'hp', 420), sr, 'lp', p.lp || 14000);
    }), 0.8, sr);
  }

  function snare(sr, p) {
    let p1 = 0, p2 = 0;
    const body = make(sr, p.dec * 6 + 0.04, t => {
      const b = 1 + 0.6 * Math.exp(-t / 0.012);
      p1 += TAU * p.f * b / sr; p2 += TAU * p.f * 1.78 * b / sr;
      return (Math.sin(p1) + 0.6 * Math.sin(p2)) * Math.exp(-t / (p.dec * 0.55));
    });
    return finish([31, 47].map(s => {
      const n = rng(s);
      const nz = make(sr, p.dec * 6 + 0.04, t => (n() * 2 - 1) * Math.exp(-t / p.dec));
      biquad(nz, sr, 'hp', 1500); biquad(nz, sr, 'pk', 5200, 0.8, 5);
      for (let i = 0; i < nz.length; i++) nz[i] = nz[i] * p.noise + body[i] * 0.55;
      return biquad(drive(nz, 0.5), sr, 'lp', p.lp || 15000);
    }), 0.8, sr);
  }

  function hat(sr, p) {
    const parts = [205.3, 304.4, 369.6, 522.7, 540, 800].map(f => f * p.tune);
    return finish([5, 9].map((s, c) => {
      const n = rng(s), ph = parts.map((_, i) => (i * 0.37 + c * 0.21) % 1);
      const a = make(sr, p.dec * 6 + 0.02, t => {
        let m = 0;
        for (let i = 0; i < 6; i++) { ph[i] = (ph[i] + parts[i] / sr) % 1; m += ph[i] < 0.5 ? 1 : -1; }
        const e = p.hold && t < p.hold ? 1 : Math.exp(-(t - (p.hold || 0)) / p.dec);
        return (m / 6 * 0.8 + (n() * 2 - 1) * 0.55) * e * Math.min(1, t / 0.0006);
      });
      biquad(a, sr, 'hp', p.hp); biquad(a, sr, 'hp', p.hp * 0.8);
      return biquad(a, sr, 'lp', p.lp || 15500);
    }), 0.6, sr);
  }

  const shaker = (sr, lp) => finish([61, 67].map(s => {
    const n = rng(s);
    const a = make(sr, 0.14, t => (n() * 2 - 1) * (t < 0.022 ? Math.pow(t / 0.022, 2) : Math.exp(-(t - 0.022) / 0.022)));
    return biquad(biquad(biquad(a, sr, 'bp', 7200, 0.7), sr, 'hp', 3500), sr, 'lp', lp || 15000);
  }), 0.55, sr);

  function rim(sr) {
    const n = rng(3);
    const a = make(sr, 0.09, t => (Math.sin(TAU * 1720 * t) * 0.8 + Math.sin(TAU * 520 * t) * 0.7) * Math.exp(-t / 0.011)
      + (n() * 2 - 1) * Math.exp(-t / 0.002) * 0.5);
    return finish([biquad(drive(a, 1), sr, 'hp', 380)], 0.7, sr);
  }

  function conga(sr, f, dec) {
    const n = rng(f | 0); let ph = 0;
    const a = make(sr, dec * 6, t => {
      ph += TAU * f * (1 + 0.22 * Math.exp(-t / 0.014)) / sr;
      return (Math.sin(ph) + 0.35 * Math.sin(ph * 1.51) * Math.exp(-t / 0.05) + 0.18 * Math.sin(ph * 2.33) * Math.exp(-t / 0.03)) * Math.exp(-t / dec);
    });
    const slap = biquad(make(sr, 0.03, t => (n() * 2 - 1) * Math.exp(-t / 0.004)), sr, 'bp', 1900, 0.9);
    for (let i = 0; i < slap.length; i++) a[i] += slap[i] * 0.9;
    return finish([a], 0.7, sr);
  }

  function cymbal(sr, dec, hp, seed) {
    const base = [341, 487, 623, 811, 1031, 1279, 1543, 1877];
    return finish([seed, seed + 2].map((s, c) => {
      const n = rng(s), ph = base.map((_, i) => (i * 0.31 + c * 0.4) % 1);
      const a = make(sr, dec * 5, t => {
        let m = 0;
        for (let i = 0; i < base.length; i++) { ph[i] = (ph[i] + base[i] * 1.37 / sr) % 1; m += ph[i] < 0.5 ? 1 : -1; }
        return (m / 8 * 0.6 + (n() * 2 - 1) * 0.7) * (0.35 * Math.exp(-t / (dec * 0.12)) + 0.65 * Math.exp(-t / dec));
      });
      return biquad(biquad(a, sr, 'hp', hp), sr, 'lp', 14000);
    }), 0.6, sr);
  }

  // Textura de cinta: menos resolución y agudos redondeados
  const tape = (chs, sr) => {
    for (const a of chs) {
      let h = 0;
      for (let i = 0; i < a.length; i++) { if (i % 2 === 0) h = Math.round(a[i] * 180) / 180; a[i] = h; }
      biquad(a, sr, 'lp', 8200);
    }
    return chs;
  };

  const KITS = {
    clasico: { n: 'Clásico 909', k: { f: 49, sweep: 150, pd: 0.028, snap: 420, dec: 0.13, click: 0.5, drive: 0.9 }, c: { f: 1150, dec: 0.085, air: 0.4 }, s: { f: 190, dec: 0.085, noise: 1 }, h: { tune: 1.6, dec: 0.028, hp: 7200 }, o: { tune: 1.6, dec: 0.1, hold: 0.05, hp: 6800 } },
    club: { n: 'Club', k: { f: 47, sweep: 190, pd: 0.022, snap: 600, dec: 0.115, click: 0.75, drive: 1.8 }, c: { f: 1350, dec: 0.06, air: 0.55 }, s: { f: 205, dec: 0.065, noise: 1.1 }, h: { tune: 1.9, dec: 0.02, hp: 8200 }, o: { tune: 1.8, dec: 0.075, hold: 0.045, hp: 7600 } },
    garage: { n: 'Garage', k: { f: 54, sweep: 170, pd: 0.018, snap: 500, dec: 0.105, click: 0.6, drive: 1.1 }, c: { f: 1500, dec: 0.05, air: 0.6 }, s: { f: 245, dec: 0.055, noise: 1.2 }, h: { tune: 2, dec: 0.017, hp: 8400 }, o: { tune: 1.9, dec: 0.06, hold: 0.03, hp: 7400 } },
    calido: { n: 'Cálido', k: { f: 46, sweep: 110, pd: 0.03, snap: 200, dec: 0.15, click: 0.22, drive: 0.6, lp: 6500 }, c: { f: 980, dec: 0.09, air: 0.25, lp: 9500 }, s: { f: 175, dec: 0.08, noise: 0.8, lp: 9500 }, h: { tune: 1.4, dec: 0.026, hp: 6300, lp: 12500 }, o: { tune: 1.4, dec: 0.09, hold: 0.04, hp: 6000, lp: 12000 } },
    cinta: { n: 'Cinta', tape: true, k: { f: 48, sweep: 130, pd: 0.03, snap: 260, dec: 0.14, click: 0.4, drive: 2.4, lp: 5200 }, c: { f: 1050, dec: 0.1, air: 0.4 }, s: { f: 180, dec: 0.1, noise: 1 }, h: { tune: 1.5, dec: 0.032, hp: 5600 }, o: { tune: 1.5, dec: 0.11, hold: 0.05, hp: 5200 } },
  };

  function renderKit(sr, id) {
    const K = KITS[id], lp = K.tape ? 9000 : 15000;
    const r = {
      K: kick(sr, K.k), c: clap(sr, K.c), s: snare(sr, K.s), h: hat(sr, K.h), o: hat(sr, K.o),
      k: shaker(sr, lp), r: rim(sr), p: conga(sr, 330, 0.07), q: conga(sr, 215, 0.1),
    };
    if (K.tape) for (const i in r) tape(r[i], sr);
    return r;
  }

  // Fábrica: miles de golpes posibles a partir de una semilla. El nombre describe cómo suena.
  const FAB = { K: 420, c: 260, s: 260, h: 260, o: 180, p: 180 };
  function fab(type, seed) {
    const r = rng(seed * 7919 + type.charCodeAt(0)), u = (a, b) => a + (b - a) * r(), w = (v, a, b, n) => n[Math.min(n.length - 1, Math.floor((v - a) / (b - a) * n.length))];
    if (type === 'K') { const p = { f: u(42, 60), sweep: u(70, 260), pd: u(0.012, 0.045), snap: u(100, 900), dec: u(0.06, 0.2), click: u(0.05, 1), drive: u(0.2, 4), lp: r() < 0.35 ? u(3500, 9000) : 0 }; return { n: `${w(p.dec, 0.06, 0.2, ['Seco', 'Redondo', 'Largo'])} ${w(p.drive, 0.2, 4, ['limpio', 'gordo', 'sucio'])}`, mk: sr => kick(sr, p) }; }
    if (type === 'c') { const p = { f: u(800, 1900), dec: u(0.03, 0.14), air: u(0.1, 0.9), lp: u(7000, 16000) }; return { n: `${w(p.dec, 0.03, 0.14, ['Corta', 'Media', 'Amplia'])} ${w(p.f, 800, 1900, ['grave', 'natural', 'aguda'])}`, mk: sr => clap(sr, p) }; }
    if (type === 's') { const p = { f: u(140, 330), dec: u(0.03, 0.13), noise: u(0.5, 1.5), lp: u(7000, 16000) }; return { n: `${w(p.dec, 0.03, 0.13, ['Chasquido', 'Seca', 'Abierta'])} ${w(p.f, 140, 330, ['grave', 'media', 'aguda'])}`, mk: sr => snare(sr, p) }; }
    if (type === 'p') { const f = u(120, 620), d = u(0.03, 0.16); return { n: `${w(f, 120, 620, ['Grave', 'Media', 'Aguda'])} ${w(d, 0.03, 0.16, ['seca', 'redonda', 'larga'])}`, mk: sr => conga(sr, f, d) }; }
    const o = type === 'o', p = { tune: u(1.1, 2.6), dec: o ? u(0.05, 0.2) : u(0.01, 0.045), hold: o ? u(0.02, 0.08) : 0, hp: u(5000, 9500), lp: u(10500, 16000) };
    return { n: `${w(p.dec, o ? 0.05 : 0.01, o ? 0.2 : 0.045, ['Fino', 'Medio', 'Largo'])} ${w(p.hp, 5000, 9500, ['oscuro', 'metálico', 'brillante'])}`, mk: sr => hat(sr, p) };
  }

  // Reverb de placa. Cada banda muere al ritmo medido en una placa de verdad (Zenodo 3746119): unos 2,1 s, y menos arriba.
  // Los agudos corren más por el metal que los graves, así que llegan antes: de ahí ese «sss» suave del principio
  const PLACA = [[260, 1.87, 1], [520, 2.2, 1], [1040, 2.14, 1], [2080, 2.1, 0.86], [4160, 1.8, 0.62], [7600, 1.1, 0.42], [12500, 0.6, 0.26]];
  function reverbIR(sr, secs) {
    return [71, 79].map(s => {
      const n = rng(s), N = Math.ceil(sr * secs), o = new Float32Array(N);
      PLACA.forEach(([f, rt, g], j) => {
        const x = new Float32Array(N), pre = 0.012 + 0.011 / (1 + f / 700), k = Math.log(1000) / rt; for (let i = pre * sr | 0; i < N; i++) { const t = i / sr - pre; x[i] = (n() * 2 - 1) * Math.exp(-k * t) * Math.min(1, t / (0.004 + 1.6 / f)); }
        biquad(x, sr, 'bp', f, 1.1); let e = 0; for (const v of x) e += v * v; const h = g / Math.sqrt(e / Math.min(rt, 2.2)); for (let i = 0; i < N; i++) o[i] += x[i] * h;
      });
      biquad(o, sr, 'hp', 240); for (let i = 0, q = sr * 0.15 | 0; i < q; i++) o[N - 1 - i] *= i / q;
      let e = 0; for (const v of o) e += v * v; const g = 1 / Math.sqrt(e); for (let i = 0; i < N; i++) o[i] *= g; return o;
    });
  }
  // Ensanchador: 28 ms de ruido que se apaga. Se suma a la izquierda y se resta a la derecha, así que en mono desaparece y no se come nada
  function wideIR(sr) {
    const M = 4096, N = Math.ceil(sr * 0.034), r = rng(23), re = new Float32Array(M), im = new Float32Array(M), w = i => { const t = i / sr; return i < N ? Math.exp(-t / 0.0085) * Math.min(1, t / 0.0012) : 0; }; for (let i = 0; i < N; i++) re[i] = (r() * 2 - 1) * w(i);
    for (let k = 0; k < 14; k++) { // se allana el espectro y se vuelve a recortar, hasta que ninguna nota sobresale
      if (k) for (let i = 0; i < M; i++) { re[i] = i < N ? re[i] / M : 0; im[i] = 0; } fft(re, im);
      for (let i = 0; i < M; i++) { const f = Math.min(i, M - i) * sr / M, t = (f / 190) ** 2 / (1 + (f / 190) ** 2) / Math.sqrt(1 + (f / 9000) ** 4), g = t / (Math.hypot(re[i], im[i]) + 1e-6); re[i] *= g; im[i] *= g; } fft(re, im, true);
    }
    const o = Float32Array.from({ length: N }, (_, i) => re[i] * Math.min(1, (N - i) / 200)); let e = 0; for (const v of o) e += v * v; const g = 0.8 / Math.sqrt(e); return [o.map(v => v * g)];
  }

  // Sonoridad integrada (ITU-R BS.1770, con puertas)
  function lufs(chs, sr) {
    const f0 = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196;
    const K = Math.tan(Math.PI * f0 / sr), Vh = Math.pow(10, G / 20), Vb = Math.pow(Vh, 0.4996667741545416), a0 = 1 + K / Q + K * K;
    const S1 = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0];
    const f1 = 38.13547087602444, Q1 = 0.5003270373238773, K1 = Math.tan(Math.PI * f1 / sr), d = 1 + K1 / Q1 + K1 * K1;
    const S2 = [1, -2, 1, 2 * (K1 * K1 - 1) / d, (1 - K1 / Q1 + K1 * K1) / d];
    const hop = Math.floor(sr * 0.1), N = Math.floor(chs[0].length / hop), pw = new Float64Array(N);
    for (const c of chs) {
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0, u1 = 0, u2 = 0, z1 = 0, z2 = 0;
      for (let i = 0; i < N * hop; i++) {
        const x = c[i], y = S1[0] * x + S1[1] * x1 + S1[2] * x2 - S1[3] * y1 - S1[4] * y2;
        x2 = x1; x1 = x; y2 = y1; y1 = y;
        const z = S2[0] * y + S2[1] * u1 + S2[2] * u2 - S2[3] * z1 - S2[4] * z2;
        u2 = u1; u1 = y; z2 = z1; z1 = z;
        pw[(i / hop) | 0] += z * z / hop;
      }
    }
    const bl = [];
    for (let i = 0; i + 4 <= N; i++) bl.push((pw[i] + pw[i + 1] + pw[i + 2] + pw[i + 3]) / 4);
    const L = p => -0.691 + 10 * Math.log10(p + 1e-20), avg = a => a.reduce((s, v) => s + v, 0) / (a.length || 1);
    const g1 = bl.filter(p => L(p) > -70), rel = L(avg(g1)) - 10;
    return L(avg(g1.filter(p => L(p) > rel)));
  }

  // Limitador con anticipación. Modifica in situ; nunca pasa del techo.
  // Entre muestra y muestra la onda sube más: se mira en tres puntos intermedios, como miden las plataformas
  const TP = [0.25, 0.5, 0.75].map(f => Float32Array.from({ length: 12 }, (_, i) => { const x = i - 5 - f, w = 0.5 + 0.5 * Math.cos(Math.PI * x / 6.5); return Math.sin(Math.PI * x) / (Math.PI * x) * w; }));
  function limit(chs, sr, gain, ceil = 0.885) {
    const n = chs[0].length, W = Math.floor(sr * 0.003), rel = Math.exp(-1 / (sr * 0.07));
    const need = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let p = 0; for (const c of chs) p = Math.max(p, Math.abs(c[i]));
      need[i] = Math.min(1, ceil / (p * gain + 1e-12));
    }
    const near = ceil * 0.6 / gain; for (const c of chs) for (let i = 6; i < n - 7; i++) if (Math.abs(c[i]) > near || Math.abs(c[i + 1]) > near) for (const T of TP) { let v = 0; for (let k = 0; k < 12; k++) v += c[i - 5 + k] * T[k]; v = Math.abs(v) * gain; if (v > ceil) { const g = ceil / v; if (g < need[i]) need[i] = g; if (g < need[i + 1]) need[i + 1] = g; } }
    // mínimo deslizante hacia delante (cola monótona) + media de W muestras
    const dq = new Int32Array(n); let hd = 0, tl = 0, sum = W, g = 1, j = 0;
    const box = new Float32Array(W).fill(1);
    for (let i = 0; i < n; i++) {
      for (; j < Math.min(n, i + W); j++) { while (tl > hd && need[dq[tl - 1]] >= need[j]) tl--; dq[tl++] = j; }
      while (dq[hd] < i) hd++;
      const m = need[dq[hd]];
      g = m < g ? m : m + (g - m) * rel;
      sum += g - box[i % W]; box[i % W] = g;
      const k = gain * Math.min(sum / W, need[i]);
      for (const c of chs) c[i] *= k;
    }
    return chs;
  }

  // Trocea un audio del usuario por sus golpes de voz
  function slices(x, sr, max = 8) {
    const H = Math.floor(sr * 0.01), e = [];
    for (let i = 0; i + H < x.length; i += H) { let s = 0; for (let k = 0; k < H; k++) s += x[i + k] ** 2; e.push(Math.log10(s / H + 1e-7)); }
    const on = [];
    for (let i = 2; i < e.length - 2; i++) {
      const fl = e[i + 1] - e[i - 2];
      if (e[i + 2] > -4.5 && fl > 0.25) on.push([fl + e[i + 2] * 0.3, i]);
    }
    on.sort((a, b) => b[0] - a[0]);
    const pick = [];
    for (const [, i] of on) if (pick.length < max && pick.every(p => Math.abs(p - i) > 14)) pick.push(i);
    if (pick.length < 4) { pick.length = 0; for (let i = 0; i < max; i++) pick.push(Math.floor(e.length * i / max)); }
    return pick.sort((a, b) => a - b).map(i => Math.max(0, (i - 1) * 0.01));
  }

  // Estira la voz sin cambiarle el tono (WSOLA): cada ventana se engancha donde mejor encaja con la anterior
  function stretch(x, f) {
    const W = 1536, H = W / 2, S = 420, N = Math.round(x.length * f), o = new Float32Array(N + W), w = Float32Array.from({ length: W }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / W));
    let pos = 0; for (let i = 0; i < H; i++) o[i] = x[i] * (1 - w[i]) || 0;
    for (let k = 0, q = 0; q < N; k++, q += H) {
      let a = Math.round(q / f);
      if (k) { // busca el parecido con lo que venía sonando
        const ref = pos + H; let best = -Infinity, bi = 0;
        const sim = d => { let c = 0, e = 1e-6; for (let i = 0; i < H; i += 4) { const u = x[a + d + i] || 0; c += u * (x[ref + i] || 0); e += u * u; } return c / Math.sqrt(e); };
        for (let d = -S; d <= S; d += 6) { const c = sim(d); if (c > best) { best = c; bi = d; } }
        const c0 = bi; for (let d = c0 - 5; d <= c0 + 5; d++) { const c = sim(d); if (c > best) { best = c; bi = d; } }
        a += bi;
      }
      for (let i = 0; i < W; i++) o[q + i] += (x[a + i] || 0) * w[i]; pos = a;
    }
    return o.subarray(0, N);
  }

  // ---- Cambiar la duración de un bucle entero sin tocar el tono: vocoder de fase con los picos enganchados.
  // Trata el audio como un círculo, así que el empalme queda igual de limpio que el original
  const FF = {}; function fft(re, im, inv) {
    const n = re.length, F = (FF[n] ||= (() => { const c = new Float32Array(n / 2), s = new Float32Array(n / 2), r = new Uint32Array(n), b = Math.log2(n); for (let i = 0; i < n / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / n); s[i] = -Math.sin(2 * Math.PI * i / n); } for (let i = 0; i < n; i++) { let x = i, y = 0; for (let k = 0; k < b; k++) { y = (y << 1) | (x & 1); x >>= 1; } r[i] = y; } return { c, s, r }; })());
    for (let i = 0; i < n; i++) { const j = F.r[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, st = n / L; for (let k = 0, w = 0; k < h; k++, w += st) { const c = F.c[w], s = inv ? -F.s[w] : F.s[w]; for (let i = k; i < n; i += L) { const j = i + h, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; } } }
  }
  async function restretch(chs, M, pause = () => null) {
    const N = 4096, H = 1024, h = N / 2, n = chs[0].length, L = chs[0], R = chs[1] || L, f = M / n, PRE = 5, out = [new Float32Array(M + N * 2), new Float32Array(M + N * 2)], w = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    const E = 256, en = Float32Array.from({ length: Math.floor(n / E) }, (_, i) => { let s = 0; for (let j = 1; j < E; j++) { const a = L[i * E + j] - L[i * E + j - 1]; s += a * a; } return Math.sqrt(s); }), hit = new Uint8Array(en.length); let top = 0; for (const v of en) top = Math.max(top, v);
    for (let i = 0; i < en.length; i++) { const q = k => en[(i - k + en.length) % en.length]; if (en[i] > top * 0.08 && en[i] > 2.2 * (q(2) + q(3) + q(4)) / 3 && !(hit[(i - 1 + en.length) % en.length] || hit[(i - 2 + en.length) % en.length])) hit[i] = 1; }
    const spec = (a, A) => { for (let i = 0; i < N; i++) { const j = ((a + i) % n + n) % n; A.re[i] = L[j] * w[i]; A.im[i] = R[j] * w[i]; } fft(A.re, A.im); }, Z = () => ({ re: new Float32Array(N), im: new Float32Array(N) }), X = Z(), W = Z(), Y1 = Z(), mag = new Float32Array(h + 1), ph = new Float32Array(h + 1), th = new Float32Array(h + 1), last = new Float32Array(h + 1), pk = new Int32Array(h);
    // L y R viajan juntos en una sola transformada; la rotación es la misma en los dos, y así no se mueve la imagen estéreo
    const mid = (A, k) => { const j = (N - k) % N, lr = A.re[k] + A.re[j], li = A.im[k] - A.im[j], rr = A.im[k] + A.im[j], ri = A.re[j] - A.re[k]; const sa = lr + rr, sb = li + ri, da = lr - rr, db = li - ri; return sa * sa + sb * sb >= da * da + db * db ? [sa, sb] : [da, db]; };
    let was = null; for (let k = -PRE; (k - 1) * H < M + 512; k++) {
      const c = k * H / f, a = Math.round(c - h), i0 = Math.round((was ?? c - H) / E), i1 = Math.round(c / E); let on = k === -PRE; for (let i = i0; i < i1; i++) if (hit[((i % en.length) + en.length) % en.length]) on = true; was = c; spec(a, X); if (!on) spec(a - H, W);
      let np = 0; for (let b = 0; b <= h; b++) { const [x, y] = mid(X, b); mag[b] = x * x + y * y; ph[b] = Math.atan2(y, x); }
      if (on) th.fill(0); else {
        for (let b = 2; b < h - 2; b++) if (mag[b] > mag[b - 1] && mag[b] >= mag[b + 1] && mag[b] > mag[b - 2] && mag[b] >= mag[b + 2]) pk[np++] = b;
        for (let p = 0, b = 0; p < np; p++) { const q = pk[p], [x, y] = mid(W, q), end = p < np - 1 ? (q + pk[p + 1]) >> 1 : h, r = last[q] + (ph[q] - Math.atan2(y, x)) - ph[q]; for (; b <= end; b++) th[b] = r; }
      }
      for (let b = 0; b <= h; b++) { last[b] = th[b] + ph[b]; const c = Math.cos(th[b]), s = Math.sin(th[b]), j = (N - b) % N; Y1.re[b] = X.re[b] * c - X.im[b] * s; Y1.im[b] = X.re[b] * s + X.im[b] * c; if (j !== b) { Y1.re[j] = X.re[j] * c + X.im[j] * s; Y1.im[j] = X.im[j] * c - X.re[j] * s; } }
      fft(Y1.re, Y1.im, true); const o = k * H - h + N, g = 1 / N / 1.5; for (let i = 0; i < N; i++) { const q = o + i; if (q >= 0 && q < M + N * 2) { out[0][q] += Y1.re[i] * w[i] * g; out[1][q] += Y1.im[i] * w[i] * g; } }
      if ((k & 15) === 0) await pause();
    }
    return out.map(x => { const y = x.slice(N, N + M), e = 512; for (let i = 0; i < e; i++) { const q = i / e; y[M - e + i] = y[M - e + i] * Math.cos(q * Math.PI / 2) + x[N - e + i] * Math.sin(q * Math.PI / 2); } return y; });
  }

  /* El bombo, con cuerpo. En los discos, lo que hay entre 45 y 120 Hz va de 15 a 20 dB por encima del clic; muchas 909 grabadas son casi todo clic.
     Se busca su nota, se le pone debajo un golpe entero en esa nota y con lo que dura el suyo, y el clic se queda en su sitio: se oye, pero no manda */
  const pico = (x, sr, a, b) => { const y = biquad(biquad(x.slice(), sr, 'hp', a), sr, 'lp', b); let m = 1e-6; for (const v of y) m = Math.max(m, Math.abs(v)); return m; };
  function notaDe(x, sr) { // de 40 a 66 Hz, después del latigazo
    const a = sr * 0.05 | 0, n = Math.min(x.length - a, sr * 0.22 | 0); if (n < sr * 0.06) return 50; let best = [0, 50];
    for (let f = 40; f <= 66; f += 0.5) { let c = 0, s = 0; for (let i = 0; i < n; i += 8) { const w = TAU * f * i / sr, h = 0.5 - 0.5 * Math.cos(TAU * i / n); c += x[a + i] * h * Math.cos(w); s += x[a + i] * h * Math.sin(w); } const e = c * c + s * s; if (e > best[0]) best = [e, f]; } return best[1];
  }
  const cruce = (x, sr, f, t) => biquad(biquad(x, sr, t, f, 0.54), sr, t, f, 1.31), media = c => (c.length < 2 ? c[0].slice() : Float32Array.from(c[0], (v, i) => (v + c[1][i]) / 2)), tope = x => { let m = 1e-6; for (const v of x) m = Math.max(m, Math.abs(v)); return m; };
  function bombo(chs, sr, largo) { // largo: un 808, que vive de su cola
    const m0 = media(chs), pk = tope(m0), n0 = m0.length; for (let i = 0; i < n0; i++) m0[i] /= pk;
    const cuerpo = Math.max(pico(m0, sr, 30, 60), pico(m0, sr, 60, 110)), db = x => 20 * Math.log10(x), falta = Math.min(1, Math.max(0, (11 - db(cuerpo / pico(m0, sr, 1000, 5000))) / 8 + Math.max(0, -3 - db(cuerpo)) / 6)); // 0: ya es un señor bombo
    const n = Math.max(n0, sr * 0.42 | 0), f0 = notaDe(m0, sr), lo = cruce(m0.slice(), sr, 140, 'lp'); let e = 0, top = 0, dur = 0.12, ini = 0; const k = 1 - 1 / (sr * 0.012);
    for (let i = 0; i < n0; i++) { e = Math.max(Math.abs(lo[i]), e * k); if (e > top) top = e; else if (e > top * 0.2) dur = i / sr; } while (ini < n0 && Math.abs(m0[ini]) < 0.08) ini++;
    dur = Math.min(0.3, Math.max(0.15, dur)); const y = new Float32Array(n), tau = dur / 2.2, hold = Math.min(0.055, dur * 0.3); let ph = 0;
    if (falta) for (let i = ini; i < n; i++) { const t = (i - ini) / sr; ph += TAU / sr * (f0 * (1 + 1.9 * Math.exp(-t / 0.031)) + 260 * Math.exp(-t / 0.0042)); const a = Math.min(1, t / 0.0015) * (t < hold ? 1 : Math.exp(-(t - hold) / tau)), d = 1.15 + 1.1 * Math.exp(-t / 0.04); y[i] = Math.tanh(d * Math.sin(ph) * a) / Math.tanh(d); }
    const out = chs.map(c => { const x = new Float32Array(n); for (let i = 0; i < n0; i++) x[i] = c[i] / pk; const l = cruce(x.slice(), sr, 140, 'lp'); for (let i = 0; i < n; i++) x[i] -= l[i] * falta; return x; });
    const cl = pico(media(out), sr, 900, 6000), g = 1 + falta * (Math.min(cl < 0.9 ? 2.4 : 1, (cl < 0.9 ? 0.9 : 1.2) / cl) - 1); // el clic asoma, sin pasar por encima del golpe
    for (const c of out) for (let i = 0; i < n; i++) c[i] = c[i] * g + y[i] * falta;
    const p = Math.max(...out.map(tope)), F = Math.min(900, n >> 2), D = 1.35; let r = 0; const q = Math.min(n, sr * 0.2 | 0);
    for (const c of out) for (let i = 0; i < n; i++) { c[i] = Math.tanh(c[i] * D / p) / Math.tanh(D) * (i > n - F ? (n - i) / F : 1); if (i < q) r += c[i] * c[i] / q / out.length; }
    // Pega y se quita: medido en los discos, el golpe aguanta unos 90 ms y a los 200 ya ha caído 9 dB. Una cola que se queda arriba no es fuerza, es un zumbido que tapa el golpe siguiente
    { const H = 32, m = Math.ceil(n / H), E = new Float32Array(m), S = media(out); let s = 0, mx = 1e-9; const ka = 1 - Math.exp(-H / (sr * 0.004)), kr = 1 - Math.exp(-H / (sr * 0.02)); for (let j = 0; j < m; j++) { let q = 0; for (let i = j * H; i < Math.min(n, j * H + H); i++) q = Math.max(q, Math.abs(S[i])); s += (q - s) * (q > s ? ka : kr); E[j] = s; if (j * H < sr * 0.12) mx = Math.max(mx, s); }
      let g = 1; for (let i = 0; i < n; i++) { const t = (i - ini) / sr - 0.09, top = t > 0 ? mx * 10 ** (-t * (largo ? 28 : 80) / 20) : mx, w = Math.min(1, top / (E[i / H | 0] + 1e-9)); g += (w - g) * 0.004; for (const c of out) c[i] *= g; } }
    { r = 0; for (const c of out) for (let i = 0; i < q; i++) r += c[i] * c[i] / q / out.length; }
    const z = Math.min(1, 0.46 / Math.sqrt(r)); for (const c of out) for (let i = 0; i < n; i++) c[i] *= z; return out;
  }

  Y.dsp = { bombo, restretch, fft, stretch, FAB, fab, rng, biquad, KITS, renderKit, cymbal, reverbIR, wideIR, lufs, limit, slices };
})();
