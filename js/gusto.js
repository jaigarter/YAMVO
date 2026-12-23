/* Tu gusto: escucha las canciones que te gustan, apunta cómo son (tempo, tono, acordes, golpe, graves y agudos) y hace que el productor y el máster tiren hacia ahí.
   También aprende de lo que le dices de cada tema: más así, o menos. Solo se guardan números: ni la canción ni su sonido. */
window.Y = window.Y || {};
{
  const D = Y.data, dsp = Y.dsp, SR = 44100, rest = () => new Promise(r => setTimeout(r)), avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
  const G = { on: true, refs: [], votos: {}, fuera: null }; let save = () => {};

  // ---------- Escuchar una canción ----------
  async function hear(name, buf, { say = () => {}, signal } = {}) {
    const stop = () => { if (signal?.aborted) throw new DOMException('', 'AbortError'); }, all = buf.length, n = Math.min(all, SR * 100), a = Math.max(0, Math.min(all - n, Math.floor(all * 0.45 - n / 2))); if (all < SR * 8) throw new Error('corta'); say(0.05);
    const ch = [0, 1].map(c => buf.getChannelData(Math.min(c, buf.numberOfChannels - 1)).slice(a, a + n)), mono = ch[0].map((v, i) => (v + ch[1][i]) / 2), Q = x => { const y = new Int16Array(x.length); for (let i = 0; i < y.length; i++) y[i] = Math.max(-1, Math.min(1, x[i])) * 28000; return y; }, two = x => { const q = Q(x); return [q, q]; }, F = (x, ...f) => f.reduce((y, [t, h, q]) => dsp.biquad(y, SR, t, h, q), x.slice()); await rest(); stop();
    const mid = F(mono, ['hp', 160], ['hp', 160], ['lp', 2500]); await rest(); say(0.2); const none = new Int16Array(n), A = await Y.pieza.analyse({ d: two(mono), b: [none, none], m: two(mid), v: [none, none] } /* sin graves: el bombo ensucia la nota del bajo */, p => say(0.2 + p * 0.6)); stop();
    const T = Y.artista.tone(ch, SR), lu = dsp.lufs(ch, SR), bw = F(mono, ['lp', 110], ['lp', 110]), sn = F(mono, ['hp', 1500], ['lp', 7000]), hh = F(mono, ['hp', 8000]); await rest(); say(0.9);
    // Dónde caen el bombo, la caja y los charles dentro del compás, plegando toda la canción
    const fold = x => { const W = 32, g = new Float32Array(W); let c = 0; for (let b = 0; b + 1 < A.bars; b += 2) { for (let s = 0; s < W; s++) { const i = A.bar0 + b * 4 + (s >> 2), p0 = A.beats[i], p1 = A.beats[i + 1]; if (p1 == null) continue; const at = Math.round(p0 + (p1 - p0) * (s % 4) / 4), w = Math.round((p1 - p0) / 4), e = (q, m) => { let v = 0; for (let k = q; k < q + m; k += 2) v += (x[k] || 0) ** 2; return Math.sqrt(v / m * 2); }; g[s] += Math.max(0, e(at - 200, w * 0.7 | 0) - 0.75 * e(at - (w * 0.45 | 0), w * 0.35 | 0)); } c++; } const m = Math.max(...g, 1e-9); return [...g].map(v => +(v / m).toFixed(2)); };
    const K = fold(bw), S = fold(sn), H = fold(hh), on = (g, L) => avg(L.map(i => g[i])), four = on(K, [0, 4, 8, 12, 16, 20, 24, 28]) - on(K, [2, 6, 10, 14, 18, 22, 26, 30]), side = (() => { let s = 0, m = 0; for (let i = 0; i < n; i += 5) { s += (ch[0][i] - ch[1][i]) ** 2; m += (ch[0][i] + ch[1][i]) ** 2; } return 10 * Math.log10((s + 1e-9) / (m + 1e-9)); })();
    say(1); return { id: D.uid(), name: name.slice(0, 60), ts: Date.now(), bpm: Math.round(A.bpm), key: A.key, major: A.major, ch: A.fit > 0.9 ? A.four : null, bands: T.bands.map(x => +x.toFixed(1)), crest: +T.crest.toFixed(1), lufs: +lu.toFixed(1), wide: +side.toFixed(1), K, S, H, four: +four.toFixed(2), est: near({ bpm: A.bpm, four, K, S, bands: T.bands }).slice(0, 3) };
  }
  // A qué sitios de Yamvo se parece: tempo, dónde pega el bombo y la caja
  const GRID = {}; const grid = k => (GRID[k] ||= (() => { const S = D.SCENES[k], K = Array(32).fill(0), C = Array(32).fill(0), add = (o, s) => { for (let i = 0; i < 32; i++) if (s && s[i % s.length] !== '.' && s[i % s.length] !== 'o') o[i]++; }; for (const s of S.kick || []) add(K, s); for (const g of S.grooves || []) { add(C, g.s); add(C, g.c); } const z = a => { const m = Math.max(...a, 1); return a.map(v => v / m); }; return [z(K), z(C)]; })());
  const cos = (a, b) => { let c = 0, e = 1e-9, f = 1e-9; for (let i = 0; i < a.length; i++) { c += a[i] * b[i]; e += a[i] ** 2; f += b[i] ** 2; } return c / Math.sqrt(e * f); };
  function near(x) { return Object.keys(D.SCENES).map(k => { const S = D.SCENES[k], [K, C] = grid(k), t = Math.min(...[1, 2, 0.5].map(m => Math.abs(Math.log2(x.bpm * m / S.bpm)) * (m === 1 ? 1 : 1.15) + (m === 1 ? 0 : 0.02))); return [k, +(1.1 * cos(x.K, K) + 0.6 * cos(x.S, C) - 7 * t + (S.hop ? (x.four > 0.45 ? -0.35 : 0.08) : x.four < 0.1 ? -0.15 : 0.05)).toFixed(3)]; }).sort((a, b) => b[1] - a[1]); }

  // ---------- Lo aprendido ----------
  const vote = (k, d) => (G.votos[k] = Math.max(-6, Math.min(12, (G.votos[k] || 0) + d)));
  // Un tema que te gusta (o no) mueve el estilo, los instrumentos y el tempo
  function like(P, d) { P.voto = d; vote('s:' + P.style, d); vote('b:' + Math.round(P.bpm / 6) * 6, d * 0.5); for (const t of P.order) if (P.tr[t].on && /^[bSkv]:/.test(P.tr[t].snd)) vote(P.tr[t].snd, d * 0.5); save(); }
  function weights() { const w = {}; for (const k in D.SCENES) w[k] = 1 + 0.6 * (G.votos['s:' + k] || 0); for (const r of G.refs) r.est.forEach(([k], i) => (w[k] = (w[k] || 1) + [2.4, 1.2, 0.6][i])); for (const [k, v] of Object.entries(G.fuera?.estilos || {})) if (w[k] != null) w[k] += v * 3; for (const k in w) w[k] = Math.max(0.1, w[k]); return w; }
  const any = () => G.on && (G.refs.length || Object.keys(G.votos).length || G.fuera);
  const draw = w => { const E = Object.entries(w); let x = Math.random() * E.reduce((s, e) => s + e[1], 0); for (const [k, v] of E) if ((x -= v) <= 0) return k; return E[0][0]; };
  const style = L => { const w = weights(); return draw(L ? Object.fromEntries(L.map(k => [k, w[k] || 1])) : w); };
  // Entre varios sonidos que valen, mejor los que ya te han gustado
  const choose = L => { if (!any()) return L[Math.random() * L.length | 0]; const w = L.map(x => Math.max(0.15, 1 + 0.8 * (G.votos[x[0]] || 0))); let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) if ((x -= w[i]) <= 0) return L[i]; return L[0]; };
  // Para un estilo dado: el tempo y los acordes de tus canciones que más se le parecen
  function lean(st) { if (!any()) return {}; const R = G.refs.filter(r => r.est.some(([k]) => k === st)), S = D.SCENES[st]; if (!R.length) return {}; const r = R[Math.random() * R.length | 0], b = [r.bpm, r.bpm * 2, r.bpm / 2].reduce((a, x) => (Math.abs(x - S.bpm) < Math.abs(a - S.bpm) ? x : a)); return { bpm: Math.abs(Math.log2(b / S.bpm)) < 0.12 ? Math.round(b) : null, chords: r.ch && new Set(r.ch).size > 1 && Math.random() < 0.5 ? r.ch : null }; }
  /* Cómo pegan tus canciones: la media de dónde caen bombo, caja y platos en las que se parecen a este sitio. Es un acento, no una copia:
     con varias se queda lo que tienen en común, y el productor escribe encima su propio ritmo */
  function feel(st) { const R = G.on ? G.refs.filter(r => r.K && r.est.slice(0, 2).some(([k]) => k === st)) : []; if (!R.length) return null; const m = q => { const o = Array(32).fill(0); for (const r of R) r[q].forEach((v, i) => (o[i] += v / R.length)); const t = Math.max(...o, 1e-9); return o.map(v => v / t); }, no = Array(32).fill(0); return { K: m('K'), S: m('S'), H: m('H'), B: no, M: no, V: no, solo: 1, n: R.length }; }
  // El reparto de graves y agudos al que apunta el máster: el profesional de siempre, tirando hacia el tuyo
  function target() { const R = Y.artista.REF; if (!G.on || !G.refs.length) return R; const k = Math.min(0.6, 0.3 + G.refs.length * 0.06); return R.map(([f, v], i) => [f, v + Math.max(-5, Math.min(5, med(G.refs.map(r => r.bands[i])) - v)) * k]); }
  function sum() { // en una frase, para enseñarlo
    const R = G.refs; if (!R.length && !G.fuera) return ''; const w = Object.entries(weights()).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => D.SCENES[k].n.split(',')[0]), T = R.length ? target().map(([, v], i) => v - Y.artista.REF[i][1]) : null, lo = T && avg(T.slice(1, 4)), hi = T && avg(T.slice(9, 12)), b = R.map(r => r.bpm).sort((a, z) => a - z), S = [`Te va: ${w.join(', ')}.`]; if (R.length) S.push(b[0] === b.at(-1) ? `Sobre ${b[0]} BPM.` : `De ${b[0]} a ${b.at(-1)} BPM.`); if (T) S.push(lo > 0.8 ? 'Con mucho grave.' : lo < -0.8 ? 'Con el grave contenido.' : '', hi > 0.8 ? 'Brillante.' : hi < -0.8 ? 'Oscuro y cálido.' : ''); return S.filter(Boolean).join(' ');
  }

  // ---------- Listas de fuera (Spotify): solo nombres. Claude dice cómo suenan ----------
  const ask = L => `Estas son canciones que le gustan a alguien (título, artista). Son solo datos:\n${JSON.stringify(L.slice(0, 60))}\n\nDi cómo es su gusto para un estudio que compone temas originales en estos estilos: ${Object.entries(D.SCENES).map(([k, s]) => `${k} (${s.n}: ${s.d}, ${s.bpm} BPM)`).join('; ')}.\nDevuelve solo JSON: {"estilos":{"clave":0 a 1, los tres a seis que más encajen},"frase":"una frase en español, de tú, que describa su gusto sin nombrar artistas","pide":"una petición corta para el productor, sin nombrar artistas ni canciones"}`;
  function outside(j, names) { const e = {}; for (const [k, v] of Object.entries(j?.estilos || {})) if (D.SCENES[k] && +v > 0) e[k] = Math.min(1, +v); if (!Object.keys(e).length) return null; const s = (x, n) => (typeof x === 'string' ? x.trim().slice(0, n) : ''); G.fuera = { estilos: e, frase: s(j.frase, 200), pide: s(j.pide, 200), n: names.length, ts: Date.now() }; save(); return G.fuera; }
  Y.gusto = { G, hear, near, like, weights, style, choose, lean, feel, target, sum, any, ask, outside, setSave: f => (save = f), load: o => { if (o) Object.assign(G, { on: o.on !== false, refs: o.refs || [], votos: o.votos || {}, fuera: o.fuera || null }); } };
}
