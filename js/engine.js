/* Motor: secuenciador → eventos → voces → mezcla. El mismo código suena en vivo y al exportar. */
window.Y = window.Y || {};
(() => {
  const D = Y.data, dsp = Y.dsp, hz = m => 440 * Math.pow(2, (m - 69) / 12);

  // ---------- Secuenciador (no sabe nada de audio; también alimenta el MIDI) ----------
  const hash = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // sec: null en modo bucle, o { t, bars, on, next }
  function stepEvents(P, sec, bar, step) {
    const ev = [], i = (bar % 2) * 16 + step, on = t => P.tr[t].on && (!P.solo || P.solo === t) && (!sec || sec.on[t]);
    const last = sec ? bar === sec.bars - 1 : false, auto = P.auto && !P.of, hop = P.hop; // en las canciones de oficio (js/oficio.js) cada relleno y cada plato está escrito en su pista
    const fill = auto && (bar % 8 === 7 || last) && step >= 12;
    const m = last ? sec.m : 0, gap = sec && last && step >= 12 && (m ? m === 'corte' || m === 'falso' : auto && sec.next === 'drop'); // silencio justo antes del drop
    const fake = sec && sec.pm === 'falso' && bar === 0;                        // drop de mentira: un golpe, y la voz sola
    const rise = auto && sec && sec.t === 'subida', build = rise ? bar - (sec.bars - 4) : -1; // últimos 4 compases
    if (sec?.ch) P = { ...P, chords: sec.ch }; // en un remix cada sección lleva los acordes del trozo de canción que se oye
    const deg = P.chords[bar % 4], hush = sec && Number.isFinite(sec.bars) && (sec.m ? sec.m === 'corte' || sec.m === 'falso' : auto && sec.next === 'drop') ? sec.bars * 16 - 4 - bar * 16 - step : 1e9, upTo = (l, k) => (k === 'vox' ? l : Math.max(1, Math.min(l, hush))); let first = true; // lo que venía sonando también calla
    for (const t of P.order) {
      const T = P.tr[t], k = T.k; if (!on(t) || (gap && k !== 'vox') || (fake && step && k !== 'vox')) continue;
      const Wt = P.tr[T.like]?.notes ? T.like : t, Wo = P.tr[Wt], rg = sec?.rg?.[t]; let key = sec?.pt?.[t] ?? sec?.pt?.[Wt]; // cada sección puede tocar lo suyo; dentro, la vuelta
      if (rg) { const b = Number.isFinite(sec.bars) ? bar : bar % sec.len, r = rg.find(r => b >= r[0] && b < r[1]); if (!r) continue; key = r[2] ?? key; } // regiones recortadas o partidas
      const W = Wo.alt?.[key] || Wo, V = cell(W, k, bar);
      if (T.snd[1] === ':' && T.snd[0] === 'p') { // una pista de una canción de verdad: compás a compás, desde donde diga la sección
        if (T.trozos) { for (const c of T.trozos) if (c.s === (bar % 2) * 16 + step) ev.push({ t, k, p: 1, at: (sec?.at || 0) + c.b, from: c.f, l: Math.min(c.l, upTo(c.l, k)), v: 1 }); continue; } // su voz, troceada y tocada como un instrumento
        const cut = last && sec && k !== 'vox' && !T.snd.endsWith(':v') && (m ? m === 'corte' || m === 'falso' : auto && sec.next === 'drop'); const tart = T.tart && sec?.t === 'drop' && bar % 4 === 3 && !last; if (tart && step >= 8 && (step < 12 ? step % 2 === 0 : true)) ev.push({ t, k, p: 1, at: (sec?.at || 0) + bar, from: 8, l: step < 12 ? 2 : 1, v: 1 }); /* la voz se atasca al final de la frase */ if (step === 0) ev.push({ t, k, p: 1, at: (sec?.at || 0) + (sec?.len ? bar % sec.len : bar), l: fake && !T.snd.endsWith(':v') ? 1 : tart ? 8 : cut ? 12 : 16, v: 1 }); continue;
      }
      if (T.snd[0] === 'v' && T.snd[1] === ':') { // canta la letra: cada nota lleva su sílaba y sabe cuál viene detrás
        if (gap && !fake && m !== 'corte' && m !== 'falso') continue; const L = Y.canto.part(T, sec, bar), key = n => D.leadMidi(P, n.r) + 12 * ((T.oct || 0) - (T.snd === 'v:dani' ? 1 : 0));
        L.forEach((n, j) => { if (Math.floor(n.s) !== i) return; const p = L[j - 1], q = L[j + 1]; ev.push({ t, k, y: n.y, midi: [key(n)], from: p && n.s - p.s - p.l < 0.6 ? key(p) : 0, nx: q && q.s - n.s - n.l < 0.6 ? q.y : null, deg, r: n.r, l: n.l, off: n.s - i, v: 0.95 }); }); continue;
      }
      if (k === 'kick') {
        const j = half(sec, bar, step); if (j < 0) continue; const v = fill && !hop && bar % 16 === 15 && step === 12 ? 0 : V.pat.K?.[j] || 0;
        if (v) ev.push({ t, k, d: 'K', v, off: T.mt?.K?.[j] });
      } else if (k === 'rhythm') {
        const j0 = half(sec, bar, step); if (j0 >= 0) for (const d in V.pat) { const v = V.pat[d]?.[j0]; if (v && (!rise || !'cs'.includes(d))) for (let R = T.rl?.[d]?.[i] || 1, j = 0; j < R; j++) ev.push({ t, k, d, v: v * (R > 1 ? 0.62 + 0.38 * (j + 1) / R : 1) * (P.of ? 0.95 + 0.1 * hash(i, d.charCodeAt(0), bar) : T.mt ? 0.94 + 0.1 * hash(i, d.charCodeAt(0), bar) : 0.88 + 0.24 * hash(i, d.charCodeAt(0), bar)), off: R > 1 ? j / R : T.mt?.[d]?.[i] }); }
        if (first && !hop && !P.of) { // redobles y platos de house: en el hip hop no pintan nada
          if (fill && !rise && step > 12 && hash(bar, step, 3) > 0.25) ev.push({ t, k, d: 's', v: 0.35 + (step - 12) * 0.12 });
          if (auto && sec && sec.t === 'drop' && bar >= sec.bars / 2 && step % 4 === 2 && !T.pat.R) ev.push({ t, k, d: 'R', v: 0.55 });
        }
        first = false;
      } else for (const [n, Wn] of here(T, V, W, k, sec, bar, i, t)) {
        if (k === 'loop') { ev.push({ t, k, r: 0, s: n.s, l: fake ? 1 : upTo(n.l, k), v: 1, bar }); continue; }
        const g = n.c ?? deg; let midi = k === 'chords' ? (n.c != null ? D.voz(P, n.c) : D.voicings(P)[bar % 4]) : [k === 'bass' ? D.bassMidi(P, g, n.r) : D.leadMidi(P, n.r)]; // n.c: otro acorde sin esperar al compás siguiente
        if (T.arp && k === 'chords') midi = [arp(T.arp, midi, V.notes.filter(x => x.s < n.s).length)];
        if (T.oct) midi = midi.map(x => x + 12 * T.oct); if (n.x) midi = midi.map(m => m + n.x); if (k === 'chords' && n.o) midi = midi.map(m => m + 12 * n.o);
        ev.push({ t, k, midi, root: 52 + (((P.key + g - 52) % 12) + 12) % 12, r: n.r, ...(n.t ? { off: n.t } : {}), ...(Wn?.smp ? { q: Wn.smp[n.r] } : {}), ...(n.g ? { g: n.g } : {}), l: fake ? Math.min(2, n.l) : upTo(n.l, k), v: n.v || (step % 4 ? 0.8 : 0.92) + 0.12 * hash(i, n.r, bar) });
      }
    }
    if (last && step === 0 && m === 'reves') ev.push({ t: 'fx', k: 'fx', d: 'reves', v: 1 });
    const fx = sec?.fx || 'rollo'; // cómo se sube: con redoble, con palmas, con aire, barriendo o sin nada
    if (build >= 0 && !gap && !hop && fx === 'rollo' && step % [4, 4, 2, 1][build] === 0) ev.push({ t: 'fx', k: 'fx', d: 's', v: 0.16 + (build * 16 + step) / 64 * 0.42 });
    if (build >= 0 && !gap && !hop && fx === 'palmas' && step % [8, 4, 4, 2][build] === (build < 2 ? 4 % [8, 4][build] : 0)) ev.push({ t: 'fx', k: 'fx', d: 'c', v: 0.3 + (build * 16 + step) / 64 * 0.4 });
    if (auto && sec && Number.isFinite(sec.bars) && bar === Math.max(0, sec.bars - 2) && step === 0 && sec.next === 'drop' && fx !== 'nada' && sec.m !== 'reves') ev.push({ t: 'fx', k: 'fx', d: 'aire', v: 1, bars: Math.min(2, sec.bars) });
    if (auto && sec && sec.t !== 'loop' && bar === 0 && step === 0) {
      if (hop) { if (sec.t === 'drop') ev.push({ t: 'fx', k: 'fx', d: 'C', v: 0.4 }); }
      else if (sec.t === 'drop') ev.push({ t: 'fx', k: 'fx', d: 'C', v: 1 }, { t: 'fx', k: 'fx', d: 'I', v: 1 });
      else if (sec.t !== 'intro') ev.push({ t: 'fx', k: 'fx', d: 'C', v: 0.5 });
      if (rise && !hop && /rollo|barrido/.test(fx)) ev.push({ t: 'fx', k: 'fx', d: 'riser', v: 1, bars: sec.bars });
    } else if (auto && (!sec || sec.t === 'loop') && bar % 8 === 0 && step === 0 && bar && !hop) ev.push({ t: 'fx', k: 'fx', d: 'C', v: 0.4 });
    return ev;
  }
  const B_EVERY = k => (k === 'lead' || k === 'vox' || k === 'chords' ? 4 : 8);
  // Un patrón son hasta ocho compases: A, B, C y D, de dos en dos. Si solo hay A y B, la B es la vuelta
  const cellIx = (W, k, bar) => (W.c || W.d ? [0, W.b ? 1 : 0, W.c ? 2 : 0, W.d ? 3 : W.b ? 1 : 0][(bar % 8) >> 1] : W.b && bar % B_EVERY(k) >= B_EVERY(k) - 2 ? 1 : 0), cell = (W, k, bar) => W[['', 'b', 'c', 'd'][cellIx(W, k, bar)]] || W;
  const half = (sec, bar, step) => (!sec?.half ? (bar % 2) * 16 + step : step % 2 ? -1 : ((bar % 4) * 16 + step) >> 1); // a medio tiempo: el mismo ritmo, el doble de lento
  // Lo que toca en este paso, y las entradas en anacrusa del trozo que viene (notas con paso negativo)
  function* here(T, V, W, k, sec, bar, i, t) {
    for (const n of V.notes) if (n.s === i) yield [n, W]; if (k !== 'vox' || i < 24 || bar % 2 === 0) return;
    const end = sec && bar === sec.bars - 1, S = end ? sec.nx : sec, X = end ? (S?.on[t] ? T.alt?.[S.pt?.[t]] || T : null) : W; if (X?.notes) for (const n of cell(X, k, end ? 0 : bar + 1).notes) if (n.s === i - 32) yield [n, X];
  }
  // Arpegio: una nota del acorde cada vez, así que siempre sigue la armonía
  function arp(how, v, n) { const L = v.length, up = [...v, ...v.map(x => x + 12)], N = up.length, i = how === 'baja' ? N - 1 - n % N : how === 'salta' ? (n * 3) % N : (n % (2 * N - 2) < N ? n % (2 * N - 2) : 2 * N - 2 - n % (2 * N - 2)); return L ? up[i] : 60; }
  // El swing retrasa las semicorcheas pares
  const stepDur = P => 15 / P.bpm;
  const swingOff = (P, step) => (step % 2 ? (P.swing - 0.5) * 2 * stepDur(P) : 0);

  // Lo que cada cual se aparta de la rejilla: el retraso grabado del batería o, si no lo hay, el de quien toca por detrás del golpe
  const LAZY = { bass: 0.09, chords: 0.06, lead: 0.1 }, lag = (P, e) => (P.tr[e.t]?.lag || 0) * stepDur(P) + (e.off != null ? e.off : P.of ? 0 : P.hop === 1 ? (e.d === 's' || e.d === 'c' ? 0.08 : LAZY[e.k] || 0) : 0) * stepDur(P);

  // ---------- Sonidos ----------
  const cache = new WeakMap();
  const waves = ctx => {
    let w = cache.get(ctx); if (w) return w;
    const mk = h => ctx.createPeriodicWave(new Float32Array(h.length + 1), new Float32Array([0, ...h]));
    w = {
      organ: mk([1, 0.75, 0.42, 0.3, 0, 0.16, 0, 0.1]), organb: mk([1, 0.62, 0.34, 0.12, 0, 0.05]), round: mk([1, 0.22, 0.09, 0.03]),
      piano: mk(Array.from({ length: 24 }, (_, i) => Math.pow(i + 1, -1.05) * (i % 7 === 6 ? 0.3 : 1) * (i ? 1 : 0.85))),
      glot: mk(Array.from({ length: 48 }, (_, i) => Math.pow(i + 1, -1.15))),
    };
    cache.set(ctx, w); return w;
  };

  // Las voces terminadas se desconectan a mano: si no, se acumulan y el render se vuelve cada vez más lento
  const bins = new WeakMap();
  const trash = (ctx, node, at) => { if (!bins.has(ctx)) bins.set(ctx, []); bins.get(ctx).push([at, node]); };
  function sweep(ctx, now) {
    const l = bins.get(ctx); if (!l) return;
    bins.set(ctx, l.filter(([at, n]) => at > now || (n.disconnect(), false)));
  }

  // Ayudante de voz: osciladores y envolventes que se limpian solos
  function voice(ctx, out, t, dur, rel) {
    const end = t + dur + rel * 7 + 0.02;
    const link = (n, to) => { n.connect(to); if (to === out) trash(ctx, n, end + 0.1); return n; };
    const V = {
      osc(type, f, det = 0, to = out) {
        const o = ctx.createOscillator();
        if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type);
        o.frequency.value = f; o.detune.value = det; link(o, to); o.start(t); o.stop(end); return o;
      },
      gain(v, to = out) { const g = ctx.createGain(); g.gain.value = v; return link(g, to); },
      amp(peak, a, d, s, to = out) {
        const g = ctx.createGain(), p = g.gain, off = Math.max(t + dur, t + a + 0.005);
        p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + a);
        if (d) p.setTargetAtTime(peak * s, t + a, d);
        p.setTargetAtTime(0, off, rel); return link(g, to);
      },
      filt(type, f, q, to = out) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return link(b, to); },
      env(param, from, to, d, at = t) { param.setValueAtTime(from, t); param.setTargetAtTime(to, at, d); },
      pan(v, to = out) { if (!ctx.createStereoPanner) return V.gain(0.7, to); const p = ctx.createStereoPanner(); p.pan.value = v; return link(p, to); },
    };
    return V;
  }

  const BASS = {
    redondo: ['Redondo', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, d, 0.03), a = V.amp(0.62 * v, 0.006, 0.25, 0.75);
      const lp = V.filt('lowpass', 900, 0.5, a); V.env(lp.frequency, 1100, 380, 0.08);
      V.osc(waves(c).round, f, 0, lp); V.osc('triangle', f, 4, V.gain(0.25, lp));
    }],
    organo: ['Órgano', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, Math.min(d, 0.3), 0.035), a = V.amp(0.6 * v, 0.003, 0.14, 0.35);
      V.osc(waves(c).organb, f, 0, a);
      const k = V.gain(0, a); V.env(k.gain, 0.5, 0, 0.012); V.osc('sine', f * 4, 0, k);
    }],
    seco: ['Seco', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, Math.min(d, 0.16), 0.025), a = V.amp(0.55 * v, 0.003, 0.12, 0.5);
      const lp = V.filt('lowpass', 1800, 5, a); V.env(lp.frequency, 1900 * v, 190, 0.045);
      V.osc('sawtooth', f, 0, V.gain(0.5, lp)); V.osc('square', f, 6, V.gain(0.25, lp)); V.osc('sine', f, 0, V.gain(0.75, a));
    }],
    warp: ['Warp', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, d, 0.03), a = V.amp(0.5 * v, 0.004, 0.3, 0.8);
      const lp = V.filt('lowpass', 700, 6, a); lp.frequency.setValueAtTime(260, t);
      lp.frequency.linearRampToValueAtTime(1500 * v, t + Math.min(0.09, d * 0.5)); lp.frequency.setTargetAtTime(280, t + Math.min(0.09, d * 0.5), 0.1);
      for (const x of [-14, 13]) { const s = V.osc('sawtooth', f, x, V.gain(0.34, lp)); s.frequency.setValueAtTime(f * 0.8, t); s.frequency.exponentialRampToValueAtTime(f, t + 0.06); }
      V.osc('sine', f, 0, V.gain(0.8, a));
    }],
    donk: ['Donk', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, Math.min(d, 0.35), 0.03), a = V.amp(0.6 * v, 0.002, 0.16, 0.5), car = V.osc('sine', f * 2, 0, V.gain(0.45, a));
      const ix = c.createGain(); ix.connect(car.frequency); V.env(ix.gain, f * 9 * v, f * 1.2, 0.05); V.osc('sine', f * 2, 0, ix);
      V.osc('sine', f, 0, V.gain(0.75, a));
    }],
    acido: ['Ácido', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, d, 0.02), a = V.amp(0.4 * v, 0.003, 0.3, 0.7);
      const l2 = V.filt('lowpass', 900, 3, a), l1 = V.filt('lowpass', 900, 13, l2);
      for (const l of [l1, l2]) V.env(l.frequency, 2600 * v, 260, 0.07);
      V.osc('sawtooth', f, 0, V.gain(0.5, l1)); V.osc('sine', f, 0, V.gain(0.6, a));
    }],
  };

  const CHORD = {
    stab: ['Stab deep', (c, o, t, fs, d, v) => {
      const V = voice(c, o, t, Math.min(d, 0.22), 0.07), a = V.amp(0.17 * v, 0.004, 0.16, 0.45);
      const lp = V.filt('lowpass', 2000, 2.2, a); V.env(lp.frequency, 5200 * v, 850, 0.1);
      const L = V.pan(-0.55, lp), R = V.pan(0.55, lp);
      for (const f of fs) { V.osc('sawtooth', f, -9, L); V.osc('sawtooth', f, 9, R); V.osc('triangle', f, 0, lp); }
    }],
    organo: ['Órgano', (c, o, t, fs, d, v) => {
      const V = voice(c, o, t, Math.min(d, 0.3), 0.03), a = V.amp(0.2 * v, 0.003, 0.2, 0.6), k = V.gain(0, a); V.env(k.gain, 0.35, 0, 0.014);
      const L = V.pan(-0.35, a), R = V.pan(0.35, a);
      for (const f of fs) { V.osc(waves(c).organ, f, -4, L); V.osc(waves(c).organ, f, 4, R); V.osc('sine', f * 3, 0, k); }
    }],
    piano: ['Piano house', (c, o, t, fs, d, v) => {
      const V = voice(c, o, t, Math.max(d, 0.14), 0.09), a = V.amp(0.27 * v, 0.002, 0.42, 0.12);
      const pk = V.filt('peaking', 2400, 0.8, a); pk.gain.value = 5;
      const lp = V.filt('lowpass', 4000, 0.4, pk); V.env(lp.frequency, 8500 * v, 1300, 0.16);
      const L = V.pan(-0.45, lp), R = V.pan(0.45, lp);
      for (const f of fs) { V.osc(waves(c).piano, f, -3.5, L); V.osc(waves(c).piano, f * 1.0006, 3.5, R); }
      const k = V.gain(0, a); V.env(k.gain, 0.4, 0, 0.007); V.osc('square', 1370, 0, k);
    }],
    rhodes: ['Rhodes', (c, o, t, fs, d, v) => {
      const V = voice(c, o, t, d, 0.12), a = V.amp(0.23 * v, 0.003, 0.7, 0.35), L = V.pan(-0.4, a), R = V.pan(0.4, a);
      fs.forEach((f, i) => {
        const car = V.osc('sine', f, i % 2 ? 3 : -3, i % 2 ? L : R), m = c.createGain(); m.connect(car.frequency);
        V.env(m.gain, f * 1.5 * v, f * 0.3, 0.22); V.osc('sine', f, 0, m);
        const tn = V.gain(0, i % 2 ? R : L); V.env(tn.gain, 0.16 * v, 0, 0.05); V.osc('sine', Math.min(f * 13, 9000), 0, tn);
      });
    }],
    colchon: ['Colchón', (c, o, t, fs, d, v) => {
      const V = voice(c, o, t, d, 0.28), a = V.amp(0.13 * v, Math.min(0.22, d * 0.5), 0, 1);
      const lp = V.filt('lowpass', 900, 0.8, a); lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2800, t + d);
      const L = V.pan(-0.8, lp), R = V.pan(0.8, lp);
      for (const f of fs) { V.osc('sawtooth', f, -11, L); V.osc('sawtooth', f, 11, R); V.osc('triangle', f / 2, 0, lp); }
    }],
    cuerdas: ['Cuerdas', (c, o, t, fs, d, v) => {
      const V = voice(c, o, t, d, 0.16), a = V.amp(0.13 * v, Math.min(0.06, d * 0.5), 0.5, 0.8), hp = V.filt('highpass', 320, 0.5, a);
      const lp = V.filt('lowpass', 4600, 0.5, hp), L = V.pan(-0.75, lp), R = V.pan(0.75, lp);
      for (const f of fs) { V.osc('sawtooth', f, -8, L); V.osc('sawtooth', f, 8, R); V.osc('sawtooth', f * 2, 3, V.gain(0.35, lp)); }
    }],
  };

  const LEAD = {
    pluck: ['Pluck', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, Math.min(d, 0.2), 0.06), a = V.amp(0.3 * v, 0.002, 0.12, 0.3), lp = V.filt('lowpass', 3000, 3, a);
      V.env(lp.frequency, 5200 * v, 700, 0.06); V.osc('sawtooth', f, -6, V.pan(-0.3, lp)); V.osc('square', f, 6, V.pan(0.3, lp));
    }],
    campana: ['Campana', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, d + 0.12, 0.16), a = V.amp(0.3 * v, 0.002, 0.35, 0.2), car = V.osc('sine', f, 0, a), m = c.createGain();
      m.connect(car.frequency); V.env(m.gain, f * 2.4 * v, f * 0.15, 0.11); V.osc('sine', f * 3.5, 0, m); V.osc('sine', f * 2, 5, V.gain(0.22, a));
    }],
    kalimba: ['Kalimba', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, 0.12, 0.13), a = V.amp(0.42 * v, 0.001, 0.22, 0.2); V.osc('sine', f, 0, a);
      const k = V.gain(0, a); V.env(k.gain, 0.45, 0, 0.022); V.osc('sine', f * 5.42, 0, k);
      const k2 = V.gain(0, a); V.env(k2.gain, 0.22, 0, 0.07); V.osc('sine', f * 2.01, 0, k2);
    }],
    cuerda: ['Lead ancho', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, d, 0.07), a = V.amp(0.2 * v, 0.008, 0.3, 0.7), lp = V.filt('lowpass', 4200, 1, a), L = V.pan(-0.6, lp), R = V.pan(0.6, lp);
      V.env(lp.frequency, 6500 * v, 2400, 0.12);
      V.osc('sawtooth', f, -12, L); V.osc('sawtooth', f, 12, R); V.osc('sawtooth', f, 0, lp); V.osc('square', f / 2, 0, V.gain(0.4, lp));
    }],
    flauta: ['Flauta', (c, o, t, f, d, v) => {
      const V = voice(c, o, t, d, 0.07), a = V.amp(0.36 * v, 0.035, 0, 1), s = V.osc('triangle', f, 0, V.filt('lowpass', f * 4, 0.5, a));
      const g = V.osc('sine', 5.3, 0, (() => { const x = c.createGain(); x.gain.setValueAtTime(0, t); x.gain.linearRampToValueAtTime(11, t + 0.35); x.connect(s.detune); return x; })());
      return g;
    }],
  };

  // Voz sintética: fuente glotal por formantes reales
  const FORM = { ah: [850, 1220, 2810], eh: [610, 1900, 2560], oh: [450, 820, 2830], uh: [370, 950, 2670] };
  const sing = (from, to) => (c, o, t, f, d, v) => {
    const dur = Math.max(d, 0.16), V = voice(c, o, t, dur, 0.05), a = V.amp(0.85 * v, 0.018, 0.25, 0.75), src = V.gain(0.5);
    src.disconnect();
    FORM[to].forEach((F, i) => {
      const b = V.filt('bandpass', F, [7, 10, 14][i], V.gain([1, 0.62, 0.36][i], a)); src.connect(b);
      b.frequency.setValueAtTime(FORM[from][i], t); b.frequency.setTargetAtTime(F, t + 0.02, 0.045);
    });
    src.connect(V.filt('lowpass', f * 1.4, 0.6, V.gain(0.28, a)));
    const vib = c.createGain(); vib.gain.setValueAtTime(0, t); vib.gain.linearRampToValueAtTime(16, t + 0.3); V.osc('sine', 5.6, 0, vib);
    for (const x of [-9, 0, 8]) { const s = V.osc(waves(c).glot, f, x, src); vib.connect(s.detune); s.frequency.setValueAtTime(f * 0.92, t); s.frequency.setTargetAtTime(f, t, 0.022); }
  };
  const VOX = { ah: ['Aah', sing('oh', 'ah')], oh: ['Ooh', sing('uh', 'oh')], eh: ['Ey', sing('ah', 'eh')], uh: ['Uh', sing('oh', 'uh')] };

  const SOUNDS = { bass: BASS, chords: CHORD, lead: LEAD, vox: VOX, kick: null, rhythm: null };
  const soundList = t => (SOUNDS[t] ? Object.entries(SOUNDS[t]).map(([k, v]) => [k, v[0]]) : Object.entries(dsp.KITS).map(([k, v]) => [k, v.n]));
  // Igualan el volumen de los sonidos (medido con test/calibrate.js)
  const TRIM = {
    bass: { redondo: 0.23, organo: 0.49, seco: 0.33, warp: 0.40, donk: 0.38, acido: 0.37 },
    chords: { stab: 0.47, organo: 0.50, piano: 0.32, rhodes: 0.47, colchon: 0.46, cuerdas: 0.61 },
    lead: { pluck: 0.68, campana: 0.49, kalimba: 0.49, cuerda: 0.54, flauta: 0.38 },
    vox: { ah: 0.48, oh: 0.38, eh: 0.48, uh: 0.38 },
  };

  // ---------- Muestras ----------
  const kits = {}, irs = {};
  function buffer(ctx, sr, chs) { const b = ctx.createBuffer(chs.length, chs[0].length, sr); chs.forEach((c, i) => b.getChannelData(i).set(c)); return b; }
  function kit(ctx, id) {
    const sr = 44100;
    if (!kits.fx) kits.fx = { C: buffer(ctx, sr, dsp.cymbal(sr, 0.55, 3200, 101)), R: buffer(ctx, sr, dsp.cymbal(sr, 0.09, 6500, 131)) }; const real = Y.lib.buffer('k:estudio'); if (real?.C && !kits.fx.real) kits.fx = { C: real.C, R: real.R || kits.fx.R, real: true }; // platos de verdad en cuanto estén
    if (id[1] === ':') return Y.lib.buffer(id) || kits.fx;
    if (!dsp.KITS[id]) id = 'clasico';
    if (!kits[id]) { const r = dsp.renderKit(sr, id); r.K = dsp.bombo(r.K, sr); for (const k in r) r[k] = buffer(ctx, sr, r[k]); kits[id] = r; }
    return kits[id];
  }
  const DRUMGAIN = { K: 0.46, c: 0.7, s: 0.62, h: 0.32, o: 0.4, k: 0.32, r: 0.3, p: 0.34, q: 0.34, R: 0.24, C: 0.28 };
  const WOB = [0, -0.8, 0.5, -0.3, 1, -0.6, 0.25];
  const PEAK = { K: 0.98, h: 1.05, o: 1, k: 0.95 };
  const LATE = { c: 0.004, s: 0.002, k: 0.003, h: 0.001 }; // nadie toca clavado
  const DRUMPAN = { R: 0.2, h: 0.12, k: -0.25, r: 0.3, p: -0.35, q: 0.25 };

  // ---------- Mezcla ----------
  function shaper(k) { const n = 2049, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(x * k) / Math.tanh(k); } return c; }

  const asym = (() => { const n = 2049, c = new Float32Array(n), z = Math.tanh(0.35); for (let i = 0; i < n; i++) c[i] = Math.tanh((i / (n - 1) * 2 - 1) * 2.6 + 0.35) - z; return c; })();
  // Cuánto se abre cada cosa. El bombo, el bajo y la caja se quedan en el centro, que es donde pegan
  const wideOf = (q, k, tuned) => (q.ancho != null ? q.ancho : k === 'chords' ? (q.src === 'pad' ? 0.5 : 0.35) : k === 'lead' ? 0.22 : k === 'vox' ? (q.role === 'coros' ? 0.45 : 0.14) : k === 'loop' ? (tuned ? (tuned.r === 'bajo' ? 0 : 0.32) : 0.2) : 0);

  function graph(ctx, P, { master = true, solo = null } = {}) {
    const G = { ctx, solo, in: {}, P }, gn = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    const bq = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
    G.out = gn(1, ctx.destination);
    let mix = G.out;
    if (master) {
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08; lim.connect(G.out);
      const clip = ctx.createWaveShaper(); clip.curve = shaper(1.3); clip.oversample = ctx instanceof OfflineAudioContext ? '4x' : '2x'; clip.connect(lim);
      const glue = ctx.createDynamicsCompressor(); glue.threshold.value = -12; glue.knee.value = 8; glue.ratio.value = 1.6; glue.attack.value = 0.03; glue.release.value = 0.18; glue.connect(clip);
      // Tono final, ajustado contra 44 másteres profesionales (test/mide.py)
      const air = G.air = bq('highshelf', 8500, 0.7, glue), pres = bq('peaking', 3400, 0.6, air), body = G.body = bq('peaking', 820, 0.45, pres), mud = G.mud = bq('peaking', 190, 0.7, body); pres.gain.value = 3;
      // El tono del máster, ya en directo: lo mide Y.export.tune sobre la canción (P.eq); mientras no la haya medido, el de su sitio
      let e = mud; if (Y.artista) { const F = Y.export.CORTES; G.eq = F.map((f, i) => (i > 11 ? null : (e = bq('peaking', f, 1.4, e)))); }
      mix = bq('highpass', 30, 0.7, e);
      G.limiter = lim;
    }
    // Momentos: toda la mezcla pasa por una cinta (retardo variable), una puerta y un filtro
    G.gate = gn(1, mix); G.tape = ctx.createDelay(3); G.tape.delayTime.value = 0; G.tape.connect(G.gate); G.water = bq('lowpass', 20000, 0.9, G.tape);
    G.toss = gn(0); G.t1 = ctx.createDelay(2); const tfb = gn(0.62), tlp = bq('lowpass', 3000, 0.5, tfb); G.tossOut = gn(0.75, mix); G.tape.connect(G.toss); G.toss.connect(G.t1); G.t1.connect(tlp); tfb.connect(G.t1); G.t1.connect(G.tossOut);
    G.djHP = bq('highpass', 10, 0.9, G.water); G.djLP = bq('lowpass', 20000, 0.9, G.djHP); G.pre = gn(master ? 0.57 : 0.8, G.djLP);

    G.drv = gn(1); const sh = ctx.createWaveShaper(); sh.curve = shaper(1.6); sh.oversample = '2x'; G.drvOut = gn(1, G.pre); G.drv.connect(sh); sh.connect(G.drvOut);
    // El bombo va por su cuenta: con las palmas y los charles en la misma saturación se aplastaban unos a otros. Un poco de pecho, un poco de clic, y directo a la mezcla
    { G.bombo = gn(1); const s = ctx.createWaveShaper(), clic = bq('peaking', 3200, 0.8, G.bomboOut = gn(1, G.pre)), pecho = bq('peaking', 118, 0.6, clic); s.curve = shaper(1.35); s.oversample = '2x'; pecho.gain.value = 3.5; clic.gain.value = 10; G.bombo.connect(s); s.connect(pecho); }
    G.sweepLP = bq('lowpass', 20000, 0.8, G.pre); G.sweepHP = bq('highpass', 10, 0.8, G.sweepLP);
    G.duck = gn(1, G.sweepHP); G.hueco = gn(1, G.duck); // lo que acompaña se aparta un poco mientras alguien canta
     G.duckB = gn(1, G.pre);
    { const a = ctx.createWaveShaper(), i = gn(2.6, a), o = bq('highpass', 7500, 0.6, gn(0.16, G.sweepHP)); a.curve = shaper(2.4); a.oversample = '2x'; a.connect(o); G.duck.connect(bq('highpass', 3800, 0.6, i)); } // brillo: armónicos nuevos por arriba para todo lo que canta

    const conv = ctx.createConvolver(); conv.normalize = false; conv.buffer = irs[ctx.sampleRate] ||= buffer(ctx, ctx.sampleRate, dsp.reverbIR(ctx.sampleRate, 2.4));
    G.rev = gn(1, conv); G.revOut = gn(0.5, G.duck); conv.connect(G.revOut);
    G.dly = gn(1); const hp = bq('highpass', 350, 0.6, bq('lowpass', 4200, 0.6, gn(1))), merge = ctx.createChannelMerger(2);
    G.d1 = ctx.createDelay(2); G.d2 = ctx.createDelay(2); G.fb = gn(0.38);
    const dhp = bq('highpass', 350, 0.6, G.d1); G.dly.connect(dhp); G.d1.connect(G.d2); G.d2.connect(G.fb); const flp = bq('lowpass', 3800, 0.6, dhp); G.fb.connect(flp);
    G.d1.connect(merge, 0, 0); G.d2.connect(merge, 0, 1); G.dlyOut = gn(0.4, G.duck); merge.connect(G.dlyOut); hp.disconnect();

    // Ancho: lo mismo sumado a un lado y restado al otro (Y.dsp.wideIR)
    G.wide = gn(1); G.wide.channelCount = 1; G.wide.channelCountMode = 'explicit'; const wc = ctx.createConvolver(); wc.normalize = false; wc.buffer = irs['w' + ctx.sampleRate] ||= buffer(ctx, ctx.sampleRate, dsp.wideIR(ctx.sampleRate)); G.wide.connect(wc);
    const wm = ctx.createChannelMerger(2), wn = gn(-1); wc.connect(wm, 0, 0); wc.connect(wn); wn.connect(wm, 0, 1); G.wideOut = gn(1, G.duck); wm.connect(G.wideOut);

    const HPF = { chords: 150, lead: 220, vox: 180, loop: 120 };
    G.track = (t, k) => { // cada pista se crea la primera vez que hace falta
      const m = k === 'loop' ? Y.lib.tune(G.P?.tr[t]?.snd) : null, way = m ? (m.r === 'bajo' ? 'bass' : 'chords') : k; // un piano grabado se mezcla como un piano, no como una batería
      if (G.in[t]) { if (G.in[t].way === way) return G.in[t]; G.in[t].level.disconnect(); delete G.in[t]; } const kind = k; k = way;
      const level = gn(1, k === 'fx' ? G.pre : k === 'kick' ? G.bombo : k === 'rhythm' || k === 'loop' ? G.drv : k === 'bass' ? G.duckB : k === 'chords' || k === 'lead' ? G.hueco : G.duck);
      const pan = ctx.createStereoPanner(), tone = bq('lowpass', 20000, 0.4, pan); pan.connect(level);
      const cut = k === 'kick' || k === 'fx' ? null : bq('highpass', m ? 30 : HPF[kind] || 10, 0.6, tone), T = { way, level, tone, pan, cut, in: gn(1, cut || tone) };
      if (k === 'bass') { // dientes: los armónicos del grave, aparte y sin grave, para que el bajo se siga oyendo en un móvil. El de abajo queda limpio
        const d = bq('highpass', 190, 0.6, bq('lowpass', 2600, 0.5, T.bite = gn(0, tone))), w = ctx.createWaveShaper(); w.curve = asym; w.oversample = '2x'; w.connect(d); T.in.connect(gn(3.2, w)); }
      T.rev = gn(0, G.rev); level.connect(T.rev); T.dly = gn(0, G.dly); level.connect(T.dly); T.wide = gn(0, G.wide); level.connect(T.wide);
      return (G.in[t] = T);
    };
    // La voz cantada viene a 22 kHz: un poco de saturación por arriba le devuelve el aire
    G.air4 = T => { if (T.air4) return T.air4; const i = gn(1, T.in), h = ctx.createBiquadFilter(), w = ctx.createWaveShaper(), h2 = ctx.createBiquadFilter(), g = gn(0.5, T.in); h.type = h2.type = 'highpass'; h.frequency.value = 3200; h2.frequency.value = 7500; w.curve = shaper(6); w.oversample = '2x'; const p = gn(3); i.connect(h); h.connect(p); p.connect(w); w.connect(h2); h2.connect(g); return (T.air4 = i); };
    G.track('fx', 'fx').rev.gain.value = 0.35;
    if (ctx.createAnalyser && master && !(ctx instanceof OfflineAudioContext)) { G.an = ctx.createAnalyser(); G.an.fftSize = 1024; G.out.connect(G.an); }
    G.set = (P, now) => {
      const set = (p, v) => (now ? (p.cancelScheduledValues(0), p.value = v) : p.setTargetAtTime(v, ctx.currentTime, 0.02));
      G.P = P; for (const t in G.in) if (t !== 'fx' && !P.tr[t]) { G.in[t].level.disconnect(); delete G.in[t]; }
      for (const t of P.order) {
        const q = P.tr[t], k = q.k, old = G.in[t], T = G.track(t, k), isNew = T !== old, tuned = k === 'loop' && Y.lib.tune(q.snd), put = isNew ? (p, v) => (p.value = v) : set, mute = k === 'loop' && (!q.on || (P.solo && P.solo !== t));
        put(T.level.gain, mute ? 0 : Math.pow(q.vol / 0.8, 2) * ((TRIM[k] || {})[q.snd] ?? 1));
        put(T.tone.frequency, k === 'kick' ? 20000 : Math.min(20000, 250 * Math.pow(2, q.tone * 6.35)));
        put(T.pan.pan, q.pan || 0); if (T.cut) put(T.cut.frequency, q.hp || (tuned ? 30 : HPF[k]) || 10);
        put(T.wide.gain, wideOf(q, k, tuned)); if (T.bite) put(T.bite.gain, /^b:ocho/.test(q.snd) ? 0.1 : /subsuelo|pitido$|se35|filtrado|retumbo|roto|redondo/.test(q.snd) ? 0.3 : 0.17);
        put(T.rev.gain, q.space * P.mac.space * 1.5); put(T.dly.gain, k === 'loop' ? (tuned && tuned.r !== 'bajo' ? q.space * P.mac.space * 0.35 : 0) : q.space * P.mac.space * (k === 'rhythm' || k === 'chords' ? 0.35 : 0.9));
      }
      if (G.eq) { const q = Y.export.eqOf(P); G.eq.forEach((b, i) => b && set(b.gain, q[i] || 0)); }
      if (G.air) { set(G.air.gain, P.hop ? 3 : 0); set(G.body.gain, P.hop ? 3.5 : 1.8); set(G.mud.gain, P.hop ? -2.5 : 0); }
      const d = P.mac.punch; set(G.drv.gain, 0.5 + d * 0.7); set(G.drvOut.gain, 1.05 - d * 0.35); set(G.bombo.gain, 0.6 + d * 0.6); set(G.bomboOut.gain, 1.05 - d * 0.3);
      G.duckDepth = P.hop ? 0.84 - d * 0.24 : 0.6 - d * 0.5; // el bombeo es cosa del house
      const f = P.mac.filter;
      set(G.djLP.frequency, f < 0 ? 20000 * Math.pow(2, f * 7) : 20000); set(G.djHP.frequency, f > 0 ? 10 * Math.pow(2, f * 7.3) : 10);
      set(G.d1.delayTime, stepDur(P) * 3); set(G.d2.delayTime, stepDur(P) * 3); set(G.t1.delayTime, stepDur(P) * 3); G.P = P;
    };
    G.set(P, true);
    return G;
  }

  const H = { voice, noise: ctx => noise(ctx) };
  // ---------- De evento a sonido ----------
  function play(G, P, e, t) {
    const { ctx } = G;
    if (e.d === 'K') { // el bombo aparta al resto, aunque se exporten pistas sueltas
      const dep = 1 - (1 - G.duckDepth) * Math.min(1, e.v + 0.1);
      for (const [n, x, r] of [[G.duck, dep, P.hop ? 0.085 : 0.11], P.hop === 2 ? [G.duckB, 1 - 0.75 * Math.min(1, e.v + 0.1), 0.03] : [G.duckB, dep * (P.hop ? 0.4 : 0.22), P.hop ? 0.065 : 0.1]]) { n.gain.setTargetAtTime(x, t, 0.003); n.gain.setTargetAtTime(1, t + (P.hop === 2 && n === G.duckB ? 0.035 : 0.05), r); } // en el drill el 808 se quita del todo un instante: así el bombo pega y no se anulan
    }
    if (G.solo && G.solo !== e.t) return;
    const T = G.track(e.t, e.k), Q = P.tr[e.t];
    if (e.d === 'riser') {
      const len = e.bars * 16 * stepDur(P), n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
      n.buffer = noise(ctx); n.loop = true; b.type = 'bandpass'; b.Q.value = 0.7;
      b.frequency.setValueAtTime(300, t); b.frequency.exponentialRampToValueAtTime(8500, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.075, t + len * 0.97); g.gain.linearRampToValueAtTime(0, t + len);
      n.connect(b); b.connect(g); g.connect(T.in); trash(ctx, g, t + len + 0.2); n.start(t); n.stop(t + len + 0.05); G.riser = n; return;
    }
    if (e.d === 'reves') { // la primera frase de la sección que viene, del revés y con cola
      const v = P.order.find(t => /^S:/.test(P.tr[t].snd) && P.tr[t].on && P.tr[t].notes.length), n = v && P.tr[v].notes.reduce((a, b) => (b.l > a.l ? b : a)), ph = n && Y.lib.phrase(P.tr[v].smp?.[n.r], P);
      const src = ph?.buf || kits.fx?.C || kit(ctx, 'clasico').C, len = 16 * stepDur(P), rate = ph?.rate || 0.7, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = backwards(ctx, src); s.playbackRate.value = rate;
      const dur = Math.min(len, src.duration / rate); g.gain.setValueAtTime(0.0001, t + len - dur); g.gain.exponentialRampToValueAtTime(0.5, t + len - 0.02); g.gain.linearRampToValueAtTime(0, t + len);
      s.connect(g); g.connect(T.in); g.connect(G.rev); trash(ctx, g, t + len + 0.2); s.start(t + len - dur, Math.max(0, src.duration - dur * rate)); s.stop(t + len + 0.02); return;
    }
    if (e.d === 'aire') { // un plato de verdad, del revés: aspira hacia el drop
      const C = kit(ctx, 'k:estudio').C || kits.fx.C, len = e.bars * 16 * stepDur(P), s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = backwards(ctx, C); f.type = 'highpass'; f.frequency.value = 900; const dur = Math.min(len, C.duration);
      g.gain.setValueAtTime(0.0001, t + len - dur); g.gain.exponentialRampToValueAtTime(0.2, t + len - 0.03); g.gain.linearRampToValueAtTime(0, t + len); s.connect(f); f.connect(g); g.connect(T.in); trash(ctx, g, t + len + 0.2); s.start(t + len - dur, Math.max(0, C.duration - dur)); s.stop(t + len + 0.02); return;
    }
    if (e.d === 'I') {
      const V = voice(ctx, T.in, t, 0.1, 0.28), o = V.osc('sine', 60, 0, V.amp(0.26, 0.004, 0, 1)); o.frequency.setTargetAtTime(36, t, 0.25); return;
    }
    if (e.d) {
      const main = Q || P.tr[P.order.find(t => P.tr[t].k === 'rhythm')], K = kit(ctx, main ? main.snd : 'clasico'), s = ctx.createBufferSource(), g = ctx.createGain();
      const id = Q?.smp?.[e.d], own0 = id && Y.lib.buffer(id), own = own0?.buf || own0, buf0 = own || K[e.d] || kits.fx[e.d]; if (!buf0) return; const buf = Q?.syn ? Y.sinte.golpe(ctx, buf0, Q.syn) : buf0;
      const bank = own || (main?.snd[1] === ':' && K[e.d]); t += LATE[e.d] || 0;
      const wob = e.d === 'K' || e.d === 'C' ? 0 : WOB[((G.hits ||= {})[e.d] = (G.hits[e.d] || 0) + 1) % 7]; // nadie da dos golpes iguales: cambia un pelo el tono, la fuerza y el brillo
      s.buffer = buf; s.playbackRate.value = 1 + wob * 0.009; g.gain.value = DRUMGAIN[e.d] * Math.pow(e.v, 1.3) * (1 + wob * 0.06) * (bank ? PEAK[e.d] || 0.8 : 1);
      const luz = (3500 + 16000 * e.v * e.v) * (1 + wob * 0.12); if (bank && e.d !== 'K' && luz < 17000) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = luz; s.connect(f); f.connect(g); } else s.connect(g); // flojo = más oscuro
      if (DRUMPAN[e.d] && Q?.pan == null && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = DRUMPAN[e.d]; g.connect(p); p.connect(T.in); trash(ctx, p, t + buf.duration + 0.1); } else { g.connect(T.in); trash(ctx, g, t + buf.duration + 0.1); }
      const O = (G.open ||= {}), who = P.of ? 'of' : e.t;
      if (e.d === 'h' && O[who]) { O[who].gain.setTargetAtTime(0, t, 0.008); O[who] = null; } // el cerrado corta al abierto, aunque vayan en pistas distintas
      if (e.d === 'o') O[who] = g;
      s.start(t); return;
    }
    if (e.p) {
      const b = Y.pieza?.bar(Q.snd, P, e.at); if (!b) return; const X = Y.pieza.X, len = e.l * stepDur(P), s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b.buf; s.playbackRate.value = b.rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + X); g.gain.setValueAtTime(1, t + len); g.gain.linearRampToValueAtTime(0, t + len + X);
      s.connect(g); g.connect(T.in); trash(ctx, g, t + len + 0.2); s.start(t, b.off + (e.from || 0) / 16 * b.bar); s.stop(t + len + X + 0.01); return;
    }
    const sd = stepDur(P), d = e.l * sd * 0.96, snd = Q.snd, fs = e.midi?.map(hz);
    if (e.y) { // una sílaba: la voz, sus dobles a los lados y, si se quiere, un coro con las notas del acorde
      const B = Y.lib.voiceBank(snd); if (!B) return; const hard = Q.hard ?? 0.55, main = Q.role === 'coros' ? 0.55 : 1, one = (f, from, g, pan, late, salt) => {
        const r = Y.canto.voice(ctx, B, e, { f, from, d: e.l * sd * (e.nx ? 1 : 0.94), hard, salt }); if (!r) return; let at = t - r.pre + late, off = 0; if (at < ctx.currentTime) { off = ctx.currentTime - at; at = ctx.currentTime; if (off > r.buf.duration) return; }
        const s = ctx.createBufferSource(), v = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = r.buf; v.gain.value = g; p.pan.value = pan; s.connect(v); v.connect(p); p.connect(G.air4(T)); trash(ctx, p, at + r.buf.duration + 0.2); s.start(at, off);
      }, c = (f, x) => f * Math.pow(2, x / 12), F = fs[0], Fr = e.from ? hz(e.from) : 0;
      one(F, Fr, 1.5 * main, 0, 0, 0); if (Q.dob !== false) { one(c(F, 0.09), Fr && c(Fr, 0.09), 0.5 * main, -0.75, 0.014, 1); one(c(F, -0.1), Fr && c(Fr, -0.1), 0.5 * main, 0.75, 0.023, 2); }
      if (Q.arm) { const C = D.tones(P, e.deg).map(x => (x + P.key) % 12), up = [3, 4, 5, 7, 8].find(x => C.includes((e.midi[0] + x) % 12)) || 7, dn = [3, 4, 5, 7, 8].find(x => C.includes((e.midi[0] - x + 120) % 12)) || 5; one(c(F, up), 0, 0.42 * main, 0.5, 0.018, 3); one(c(F, -dn), 0, 0.42 * main, -0.5, 0.027, 4); }
      return;
    }
    if (e.k === 'loop') { // el bucle se acelera o frena con el tempo, como en un sampler viejo
      const b = Y.lib.loop(snd, P); if (!b) return; const len = e.l * sd;
      if (Y.lib.tune(snd)) { // cuatro compases; cada tramo se funde con el siguiente, que es la misma música
        const X = 0.006, off = (((e.bar || 0) >> 1) % 2 * 32 + e.s) / 64 * b.duration, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = b.duration / (64 * sd); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + X); g.gain.setValueAtTime(0.5, t + len); g.gain.linearRampToValueAtTime(0, t + len + X);
        s.connect(g); g.connect(T.in); trash(ctx, g, t + len + 0.2); s.start(t, off); s.stop(t + len + 0.03); if (e.join) try { G.loops?.[e.t]?.stop(t + X); } catch { /* ya había acabado */ } (G.loops ||= {})[e.t] = s; return;
      }
      const off = e.s / 32 * b.duration;
      const V = voice(ctx, T.in, t, len - 0.004, 0.004), s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = b.duration / (32 * sd); s.connect(V.amp(0.5, off ? 0.003 : 0.0005, 0, 1)); s.start(t, off); s.stop(t + len + 0.03); if (e.join) try { G.loops?.[e.t]?.stop(t); } catch { /* ya había acabado */ } (G.loops ||= {})[e.t] = s; return;
    }
    if (snd[0] === 'S' && snd[1] === ':') { // frases cantadas: una sola garganta, la nueva calla a la anterior
      const id = e.q || Q.smp?.[e.r], p = id && Y.lib.phrase(id, P); if (!p) return; const O = (G.mouth ||= {}), old = O[e.t]; if (old) { old.gain.cancelScheduledValues(t); old.gain.setTargetAtTime(0, t, 0.012); }
      const nat = e.l >= Y.lib.steps(id, P), len = nat ? p.dur : Math.min(p.dur, e.l * sd), H = G.hueco.gain, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = p.buf; s.playbackRate.value = p.rate; g.gain.setValueAtTime(PHRASE * e.v, t); g.gain.setValueAtTime(PHRASE * e.v, t + Math.max(0, len - 0.02)); g.gain.linearRampToValueAtTime(0, t + len);
      s.connect(g); g.connect(T.in); trash(ctx, g, t + len + 0.2); s.start(t); s.stop(t + len + 0.05); O[e.t] = g; if (D.roleOf(P, e.t) === 'voz' && len > 0.4) { H.cancelScheduledValues(t); H.setTargetAtTime(0.76, t, 0.05); H.setTargetAtTime(1, t + len * 0.9, 0.18); } return;
    }
    const cut = Y.lib.sliced(snd);
    if (cut) {
      const i = e.r % cut.slices.length, st = cut.slices[i], s = ctx.createBufferSource(), g = ctx.createGain();
      const len = Math.min(Math.max(d, 0.12), cut.buf.duration - st);
      s.buffer = cut.buf; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.75 * e.v, t + 0.004);
      g.gain.setValueAtTime(0.75 * e.v, t + len); g.gain.linearRampToValueAtTime(0, t + len + 0.03);
      s.connect(g); g.connect(T.in); trash(ctx, g, t + len + 0.2); s.start(t, st, len + 0.05); return;
    }
    if (snd[0] === 'y' && snd[1] === ':') return Y.sinte.toca(H, G, P, e, t, d, T.in);
    const mold = Y.sinte.tocado(Q) ? Y.sinte.molde(H, G, P, e, t, d, T.in) : null, dest = mold ? mold.to : T.in; // el sinte, encima de cualquier instrumento
    if (/^[bi]:/.test(snd)) return bank(G, e, t, snd, d, dest, mold);
    if (snd[0] === 'u') return; // audio propio que no está en este dispositivo
    if (snd[1] === ':') return library(G, P, e, t, snd, d, dest);
    const S = SOUNDS[e.k], fn = (S[snd] && S[snd][1]) || Object.values(S)[0][1];
    fn(ctx, dest, t, e.k === 'chords' ? fs : fs[0], d, e.v);
  }
  // Instrumentos del banco propio (bank/): muestras estéreo por zonas, o un acorde entero en una sola
  const PHRASE = 0.55, LV = { bass: 0.235, chords: 0.22, lead: 0.4, vox: 0.43 };
  const far = (z, m, v) => Math.abs(z.m - m) + (z.v ? Math.abs(z.v - v) * 40 : 0); // si hay varias fuerzas grabadas, primero la fuerza y luego la tecla
  function bank(G, e, t, id, d, out, mold) {
    const { ctx } = G, Z = Y.lib.inst(id); if (!Z) return;
    const o = Y.lib.meta(id), one = o.one, notes = one ? [e.k === 'chords' ? e.root : e.midi[0]] : e.midi, dur = Math.max(d, o.min || 0.06), rel = mold ? Math.max(o.rel || 0.06, mold.S.r) : o.rel || 0.06, ancho = mold && mold.S.gro > 0.02 ? mold.S.gro : 0;
    const V = voice(ctx, out, t, dur, rel), a = V.amp(LV[e.k] * o.g * Math.pow(e.v, 1.4) * (one && e.k === 'chords' ? 1.9 : 1), 0.0015, 0, 1), lp = V.filt('lowpass', Z[0].v ? 20000 : Math.min(20000, 2500 + 15000 * e.v * e.v), 0.4, a);
    if (o.mono) { const O = (G.mono ||= {}); O[e.t]?.gain.setTargetAtTime(0, t, 0.006); O[e.t] = a; }
    notes.forEach((m, i) => {
      const z = Z.reduce((b, x) => (far(x, m, e.v) < far(b, m, e.v) ? x : b)), s = ctx.createBufferSource(); s.buffer = z.buf; const rt = Math.pow(2, (m - z.m) / 12); s.playbackRate.value = rt; if (e.g) { s.playbackRate.setValueAtTime(rt, t + dur * 0.5); s.playbackRate.exponentialRampToValueAtTime(rt * Math.pow(2, e.g / 12), t + dur * 0.5 + Math.min(0.12, dur * 0.35)); } s.connect(lp);
      const at = t + (notes.length > 1 ? i * 0.0022 : 0); s.start(at); s.stop(t + dur + rel * 7); // los dedos no caen a la vez
      mold?.vib?.connect(s.detune); if (ancho) { const s2 = ctx.createBufferSource(); s2.buffer = z.buf; s2.playbackRate.value = rt; s2.detune.value = 5 + ancho * 17; s.detune.value = -5 - ancho * 17; s.disconnect(); s.connect(V.pan(-ancho * 0.8, lp)); s2.connect(V.pan(ancho * 0.8, lp)); mold.vib?.connect(s2.detune); s2.start(at + 0.004 + ancho * 0.008); s2.stop(t + dur + rel * 7); }
    });
  }
  // Instrumentos de la biblioteca: grabados (g:) y ondas (w:). «Largo» sostiene la nota; si no, es un golpe corto
  function library(G, P, e, t, id, d, out) {
    const { ctx } = G, long = !!P.tr[e.t].long, dur = long ? d : Math.min(d, e.k === 'bass' ? 0.24 : 0.2), lv = { bass: 0.28, chords: 0.23, lead: 0.35, vox: 0.38 }[e.k] * e.v;
    const w = Y.lib.wave(ctx, id); if (!w) return;
    const V = voice(ctx, out, t, dur, long ? 0.12 : 0.05), bass = e.k === 'bass', pad = long && e.k === 'chords';
    const a = V.amp(lv * w.g, pad ? 0.12 : 0.004, pad ? 0 : long ? 0.4 : 0.14, long ? 0.75 : 0.35), lp = V.filt('lowpass', 3000, bass ? 2.5 : 1.2, a);
    if (pad) { lp.frequency.setValueAtTime(700, t); lp.frequency.linearRampToValueAtTime(4200, t + dur); }
    else V.env(lp.frequency, (bass ? 2600 : 7500) * e.v, long ? (bass ? 700 : 3200) : bass ? 240 : 900, long ? 0.2 : 0.07);
    const L = bass ? lp : V.pan(-0.5, lp), R = bass ? lp : V.pan(0.5, lp);
    for (const m of e.midi) { const f = hz(m); if (bass) V.osc(w.w, f, 0, lp); else { V.osc(w.w, f, -8, L); V.osc(w.w, f, 8, R); } if (bass) V.osc('sine', f, 0, V.gain(0.8 / w.g, a)); }
  }

  let nz;
  const noise = ctx => { if (!nz) { const r = dsp.rng(5); nz = buffer(ctx, 44100, [Float32Array.from({ length: 88200 }, () => r() * 2 - 1)]); } return nz; };

  const back = new WeakMap(), backwards = (ctx, b) => { if (!back.has(b)) back.set(b, buffer(ctx, b.sampleRate, Array.from({ length: b.numberOfChannels }, (_, c) => b.getChannelData(c).slice().reverse()))); return back.get(b); };

  // Momentos únicos: lo que pasa en el último compás antes de la sección siguiente
  const still = (G, t) => { for (const [p, v] of [[G.tape.delayTime, 0], [G.gate.gain, 1], [G.water.frequency, 20000], [G.toss.gain, 0]]) { p.cancelScheduledValues(t); p.setValueAtTime(v, t); } };
  function moment(G, P, m, t) {
    const sd = stepDur(P), end = t + 16 * sd, d = G.tape.delayTime, g = G.gate.gain;
    if (m === 'cinta') { // la cinta se frena: el retardo crece cada vez más deprisa y el tono se hunde
      const a = t + 8 * sd, T = 8 * sd, n = 64; d.setValueAtTime(0, a); d.setValueCurveAtTime(Float32Array.from({ length: n }, (_, i) => T * (i / (n - 1)) ** 2 / 2), a, T - 0.012);
      g.setValueAtTime(1, a + T * 0.72); g.linearRampToValueAtTime(0, end - 0.012);
    } else if (m === 'tarta') { // disco rayado: repite un trozo cada vez más corto
      let at = 0; for (const [from, len, by] of [[0, 8, 4], [8, 4, 2], [12, 4, 1]]) for (let s = from; s < from + len; s += by) { const x = t + s * sd; if (at || s) { g.setValueAtTime(1, x - 0.004); g.linearRampToValueAtTime(0, x - 0.001); d.setValueAtTime((s - from) * sd, x - 0.0005); g.setValueAtTime(0, x); g.linearRampToValueAtTime(1, x + 0.004); } at++; }
    } else if (m === 'eco') { // el último golpe se va al vacío
      const a = t + 8 * sd; G.toss.gain.setValueAtTime(0, a); G.toss.gain.linearRampToValueAtTime(1, a + 0.01); G.toss.gain.setValueAtTime(1, a + 3 * sd); G.toss.gain.linearRampToValueAtTime(0, a + 3 * sd + 0.02); g.setValueAtTime(1, a + 3 * sd); g.linearRampToValueAtTime(0, a + 3 * sd + 0.02);
      G.tossOut.gain.cancelScheduledValues(t); G.tossOut.gain.setValueAtTime(0.6, t); G.tossOut.gain.setValueAtTime(0.6, end); G.tossOut.gain.linearRampToValueAtTime(0, end + 6 * sd);
    } else if (m === 'agua') { G.water.frequency.setValueAtTime(14000, t); G.water.frequency.exponentialRampToValueAtTime(190, end - 2 * sd); }
    if (/cinta|tarta|eco|agua/.test(m)) still(G, end - 0.0005);
  }

  // Movimiento de filtros por sección
  function enter(G, P, sec, t) {
    const len = sec && sec.t !== 'loop' ? sec.bars * 16 * stepDur(P) : 0;
    for (const [p, v] of [[G.sweepHP.frequency, 10], [G.sweepLP.frequency, 20000]]) { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, 0.004); }
    for (const id in G.in) { const T = G.in[id], q = P.tr[id]; if (!q || (!T.mov && !sec?.au?.[id] && !sec?.vo?.[id])) continue; // cada pista abre o cierra su filtro, entra o se va poco a poco
      const f = x => (q.k === 'kick' ? 20000 : Math.min(20000, 250 * Math.pow(2, x * 6.35))), A = len && sec.au?.[id], B = len && sec.vo?.[id], go = (p, a, b, exp) => { p.cancelScheduledValues(t); p.setValueAtTime(a, t); if (b !== a) p[exp ? 'exponentialRampToValueAtTime' : 'linearRampToValueAtTime'](b, t + len - 0.01); };
      go(T.tone.frequency, f(A ? A[0] : q.tone), f(A ? A[1] : q.tone), 1); go(T.in.gain, B ? B[0] : 1, B ? B[1] : 1); T.mov = !!(A || B); }
    if (!sec || !P.auto) return; if (P.of) { if (sec.dj) { const [a, b] = sec.dj; G.sweepHP.frequency.setValueAtTime(a, t + 0.03); G.sweepHP.frequency.exponentialRampToValueAtTime(b, t + len - 0.04); } return; }
    const ramp = (p, a, b, l = len) => { p.setValueAtTime(a, t + 0.03); p.exponentialRampToValueAtTime(b, t + l - 0.04); };
    if (sec.t === 'subida') ramp(G.sweepHP.frequency, 40, 700);
    if (sec.t === 'break') ramp(G.sweepLP.frequency, 1400, 16000, len * 0.8);
    if (sec.t === 'intro') ramp(G.sweepLP.frequency, 900, 9000);
    if (sec.t === 'outro') ramp(G.sweepLP.frequency, 12000, 500);
  }

  const withNext = song => { const n = { v: 0, h: 0 }; return song.map((s, i) => { const c = s.t === 'groove' ? 'v' : 'h', vb = n[c]; n[c] += Math.ceil(s.bars / 4); return { ...s, vb, next: song[i + 1]?.t, nx: song[i + 1], pm: song[i - 1]?.m }; }); }; // vb: por qué verso va la letra

  // ---------- Transporte en vivo ----------
  const live = { ctx: null, G: null, P: null, playing: false, mode: 'loop', want: 'loop', sel: 0, sec: 0, bar: 0, step: 0, next: 0, vis: [], onstop: null };
  function boot() {
    if (live.ctx) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* iOS antiguo */ }
    live.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    live.G = graph(live.ctx, live.P);
  }
  const joins = new Set(), join = t => { if (live.playing) joins.add(t); }; // un bucle recién puesto entra ya, por donde vaya el compás
  function tick() {
    if (!live.playing) return;
    const { ctx, G } = live, P = live.P;
    if (live.step === 0) sweep(ctx, ctx.currentTime);
    if (live.next < ctx.currentTime - 0.3) live.next = ctx.currentTime + 0.05; // la pestaña estuvo dormida
    const ahead = P.order.some(t => P.tr[t].snd[0] === 'v' && P.tr[t].snd[1] === ':') ? 0.4 : 0.18; // las consonantes van por delante del golpe
    while (live.next < ctx.currentTime + ahead) {
      if (live.step === 0 && live.want !== live.mode) { live.mode = live.want; live.bar = 0; if (live.jump != null) live.sec = live.jump; live.jump = null; live.fresh = true; }
      else if (live.step === 0 && live.jump != null) { live.sec = live.jump; live.bar = 0; live.jump = null; live.fresh = true; }
      let sec = null;
      if (live.mode === 'song') {
        const S = withNext(P.song);
        if (live.sec >= S.length) { const end = live.next; live.playing = false; clearInterval(live.timer); live.sec = 0; live.bar = 0; setTimeout(() => live.onstop?.(), Math.max(0, (end - ctx.currentTime) * 1000)); return; }
        sec = S[live.sec];
      } else { const S = P.song[live.sel] || P.song[0]; sec = { t: 'loop', bars: Infinity, on: S.on, at: S.at, ch: S.ch, len: S.bars, pt: S.pt, rg: S.rg, half: S.half }; }
      if (live.step === 0 && live.bar === 0 && (live.mode === 'song' || live.fresh)) { if (live.fresh) try { G.riser?.stop(live.next); } catch { /* ya parado */ } still(G, live.next); enter(G, P, sec, live.next); live.fresh = false; }
      if (sec?.m && live.step === 0 && live.bar === sec.bars - 1) moment(G, P, sec.m, live.next);
      const at = live.next + swingOff(P, live.step), ev = stepEvents(P, sec, live.bar, live.step), i = (live.bar % 2) * 16 + live.step;
      const tune = P.key + '|' + P.bpm; if (live.tune !== tune) { if (live.tune) for (const t of P.order) if (Y.lib.tune(P.tr[t].snd)) joins.add(t); live.tune = tune; } // cambió el tono: los bucles se vuelven a preparar y entran por donde vaya
      for (const t of joins) { const on = P.tr[t]?.on && P.tr[t].notes && sec.on[t] && P.tr[t].snd[0] !== 'p'; if (on && !Y.lib.loop(P.tr[t].snd, P)) continue; joins.delete(t); const n = on && P.tr[t].notes.find(n => n.s < i && i < n.s + n.l); if (n) ev.push({ t, k: 'loop', r: 0, s: i, l: n.s + n.l - i, v: 1, bar: live.bar, join: true }); }
      for (const e of ev) play(G, P, e, Math.max(ctx.currentTime, at + lag(P, e)));
      live.vis.push({ t: at, step: live.step, bar: live.bar, sec: live.mode === 'song' ? live.sec : -1, d: stepDur(P), ev: ev.map(e => e.t) });
      live.next += stepDur(P);
      if (++live.step === 16) { live.step = 0; live.bar++; if (sec && live.bar >= sec.bars) { live.bar = 0; live.sec++; } }
    }
  }
  function start(sec, bar = 0) {
    boot(); live.ctx.resume();
    live.G.out.gain.cancelScheduledValues(0); live.G.out.gain.value = 1;
    Object.assign(live, { playing: true, mode: live.want, step: 0, bar, sec: sec || 0, next: live.ctx.currentTime + (Object.values(live.P.tr).some(T => /^v:/.test(T.snd)) ? 0.26 : 0.06), vis: [], fresh: true, jump: null });
    clearInterval(live.timer); live.timer = setInterval(tick, 30); tick();
  }
  function stop() {
    live.playing = false; clearInterval(live.timer); live.vis = [];
    if (!live.G) return;
    // Grafo nuevo: corta colas y todo lo ya programado, sin clics
    const old = live.G; old.out.gain.setTargetAtTime(0, live.ctx.currentTime, 0.015);
    setTimeout(() => { try { old.out.disconnect(); old.riser?.stop(); } catch { /* ya parado */ } }, 150);
    live.G = graph(live.ctx, live.P);
  }
  // Escuchar una nota o golpe suelto
  function audition(e) { boot(); live.ctx.resume(); play(live.G, live.P, { v: 0.85, l: 2, ...e }, live.ctx.currentTime + 0.01); }

  // Tecla pulsada: suena hasta que se suelta
  function hold(e) { boot(); live.ctx.resume(); const { ctx, G, P } = live, T = G.track(e.t, e.k), real = T.in, g = ctx.createGain(); g.connect(real); T.in = g; try { play(G, P, { v: 0.85, l: 32, ...e }, ctx.currentTime + 0.004); } finally { T.in = real; } return () => { const t = ctx.currentTime; g.gain.setTargetAtTime(0, t, 0.045); setTimeout(() => g.disconnect(), 600); }; }

  // Escuchar un sample del explorador sin meterlo en la canción; los bucles entran a compás si algo suena
  let pre = null;
  const hush = () => { if (pre) { const { g, s } = pre; pre = null; g.gain.setTargetAtTime(0, live.ctx.currentTime, 0.01); s.stop(live.ctx.currentTime + 0.08); } };
  function preview(id, d, raw) { // raw: tal como se grabó, sin llevarlo al tono de la canción
    boot(); live.ctx.resume(); hush(); const { ctx, G, P } = live, s = ctx.createBufferSource(), g = ctx.createGain(); let t = ctx.currentTime + 0.01, off = 0, v = 0.5;
    if (id[0] === 's') { const p = Y.lib.phrase(id, P); if (!p) return; s.buffer = p.buf; s.playbackRate.value = p.rate; v = PHRASE; }
    else { let b = id[0] === 'l' && !raw ? Y.lib.loop(id, P) : Y.lib.buffer(id); if (!b) return; if (Array.isArray(b)) b = b[0].buf; if (b.buf) b = b.buf; s.buffer = b; if (id[0] === 'l' && !raw) { const n = Y.lib.tune(id) ? 4 : 2; s.playbackRate.value = b.duration / (n * 16 * stepDur(P)); if (live.playing) { t = live.next; off = ((live.bar % n) * 16 + live.step) / (n * 16) * b.duration; } } else v = 0.8 * (DRUMGAIN[d] || 0.8); }
    g.gain.value = v; s.connect(g); g.connect(G.pre); trash(ctx, g, t + s.buffer.duration * 1.5 + 0.2); s.start(t, off); pre = { s, g };
  }

  // ---------- Render sin conexión ----------
  // Una canción de veinte y pico pistas pesa: se corta por secciones y cada trozo lo hace un núcleo. Cada uno arranca cuatro compases antes de su sitio,
  // para llegar con las colas y los compresores como estarían, y se funden justo antes del uno
  function cortes(song, k) { const tot = song.reduce((a, s) => a + s.bars, 0), C = []; let b = 0; const at = song.map(s => { const x = b; b += s.bars; return x; });
    for (let j = 1; j < k; j++) { let best = -1, bs = 1e9; for (let i = 1; i < song.length; i++) { if (C.includes(i)) continue; const d = Math.abs(at[i] - tot * j / k) + (/break|subida/.test(song[i - 1].t) ? 6 : 0) + (song[i - 1].m ? 6 : 0); if (d < bs) { bs = d; best = i; } } if (best > 0) C.push(best); }
    return [0, ...C.sort((a, b) => a - b)]; }
  async function render(P, o = {}) {
    await Y.lib.ensure(P); const k = o.from || o.song === false || o.uno ? 1 : Math.min(4, Math.max(1, (globalThis.navigator?.hardwareConcurrency || 2) - 1)), L = k > 1 ? withNext(P.song) : [], tot = L.reduce((a, s) => a + s.bars, 0); if (k < 2 || tot < 32 || L.length < 4) return trozo(P, o);
    const C = cortes(L, k), bar = 16 * stepDur(P), pr = C.map(() => 0), at = i => L.slice(0, i).reduce((a, s) => a + s.bars, 0) * bar;
    const R = await Promise.all(C.map((c, j) => { const pv = j ? L[c - 1] : null, pre = pv ? Math.min(4, pv.bars) : 0; return trozo(P, { ...o, tail: j === C.length - 1 ? o.tail ?? 2.5 : 0.02, from: [...(pv ? [{ ...pv, skip: pv.bars - pre }] : []), ...L.slice(c, C[j + 1])], onprogress: o.onprogress && (x => { pr[j] = x; o.onprogress(pr.reduce((a, b) => a + b, 0) / pr.length); }) }).then(r => ({ ...r, pre, t: at(c) })); }));
    const sr = R[0].sr, X = 352, last = R.at(-1), n = Math.round((last.t - last.pre * bar) * sr) + last.chs[0].length, chs = [0, 1].map(c => { const y = new Float32Array(n); R.forEach((r, j) => { const x = r.chs[c], S = Math.round(r.t * sr), off = S - Math.round(r.pre * bar * sr), end = j + 1 < R.length ? Math.round(R[j + 1].t * sr) : n;
      for (let i = j ? S - X : 0; i < end; i++) { const v = x[i - off] || 0, f = j && i < S ? (i - S + X) / X : 1; y[i] = f < 1 ? y[i] * (1 - f) + v * f : v; } r.chs[c] = null; }); return y; });
    return { sr, chs };
  }
  async function trozo(P, { song = true, bars = 8, from = null, solo = null, master = true, tail = 2.5, onprogress } = {}) {
    const sr = 44100, sd = stepDur(P), list = [];
    const secs = from ? from : song ? withNext(P.song) : [null];
    let n = 0;
    for (const s of secs) for (let b = s?.skip || 0; b < (s ? s.bars : bars); b++) for (let k = 0; k < 16; k++) list.push([s, b, k, n++ * sd]);
    const ctx = new OfflineAudioContext(2, Math.ceil((n * sd + tail) * sr), sr), G = graph(ctx, P, { master, solo });
    let i = 0;
    const feed = until => {
      for (; i < list.length && list[i][3] < until; i++) {
        const [s, b, k, t] = list[i];
        if (s && b === 0 && k === 0) enter(G, P, s, t);
        if (s?.m && k === 0 && b === s.bars - 1) moment(G, P, s.m, t);
        for (const e of stepEvents(P, s, b, k)) play(G, P, e, Math.max(0, t + swingOff(P, k) + lag(P, e)));
      }
      onprogress?.(Math.min(1, i / list.length));
    };
    if (ctx.suspend) { // por trozos: rápido y con progreso real
      const hop = 1;
      feed(hop + 0.2);
      for (let t = hop; t < n * sd; t += hop) ctx.suspend(t).then(() => { sweep(ctx, t); feed(t + hop + 0.2); ctx.resume(); });
    } else feed(Infinity);
    const buf = await ctx.startRendering();
    return { sr, chs: [buf.getChannelData(0), buf.getChannelData(1)] };
  }

  async function decodeOwn(ab) { // audio del usuario: normaliza y trocea
    const ctx = live.ctx || new OfflineAudioContext(2, 44100, 44100), b = await ctx.decodeAudioData(ab);
    if (b.duration > 60) throw new Error('long');
    let pk = 1e-6; for (let c = 0; c < b.numberOfChannels; c++) for (const v of b.getChannelData(c)) pk = Math.max(pk, Math.abs(v));
    for (let c = 0; c < b.numberOfChannels; c++) { const y = b.getChannelData(c); for (let i = 0; i < y.length; i++) y[i] *= 0.9 / pk; }
    return { buf: b, slices: dsp.slices(b.getChannelData(0), b.sampleRate, 7) };
  }

  const wake = () => { boot(); live.ctx.resume(); };
  Y.engine = { hold, cellIx, B_EVERY, wake, live, start, stop, join, audition, preview, hush, render, stepEvents, stepDur, swingOff, withNext, soundList, decodeOwn, SOUNDS };
})();
