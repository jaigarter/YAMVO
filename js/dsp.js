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

  function reverbIR(sr, secs) {
    return [71, 79].map(s => {
      const n = rng(s), pre = 0.014; let lp = 0;
      const a = make(sr, secs, t => {
        if (t < pre) return 0;
        const u = (t - pre) / secs, c = 0.62 * Math.pow(1 - u, 1.6) + 0.04; // los agudos mueren antes
        lp += c * ((n() * 2 - 1) - lp);
        return lp * Math.exp(-u * 6.2) * Math.min(1, (t - pre) / 0.004);
      });
      biquad(a, sr, 'hp', 260);
      let e = 0; for (const v of a) e += v * v;
      const g = 1 / Math.sqrt(e); for (let i = 0; i < a.length; i++) a[i] *= g;
      return a;
    });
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
  function limit(chs, sr, gain, ceil = 0.89) {
    const n = chs[0].length, W = Math.floor(sr * 0.003), rel = Math.exp(-1 / (sr * 0.07));
    const need = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let p = 0; for (const c of chs) p = Math.max(p, Math.abs(c[i]));
      need[i] = Math.min(1, ceil / (p * gain + 1e-12));
    }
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

  Y.dsp = { stretch, FAB, fab, rng, biquad, KITS, renderKit, cymbal, reverbIR, lufs, limit, slices };
})();
