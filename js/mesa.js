/* La mesa de montaje: regiones, trozos y copias. Una región es [compás, compás, variante] dentro de su sección.
   Aquí no hay pantalla: solo cambia la canción, para poder probarlo a solas. */
{
  const cp = x => JSON.parse(JSON.stringify(x)), CELL = ['', 'b', 'c', 'd'], KEEP = ['notes', 'pat', 'b', 'c', 'd', 'smp', 'rl', 'mt'];
  const total = P => P.song.reduce((s, x) => s + x.bars, 0), startOf = (P, i) => P.song.slice(0, i).reduce((s, x) => s + x.bars, 0);
  const secAt = (P, bar) => { let a = 0; for (let i = 0; i < P.song.length; i++) { if (bar < a + P.song[i].bars) return [i, bar - a]; a += P.song[i].bars; } return [P.song.length - 1, P.song[P.song.length - 1].bars - 1]; };
  const regs = (P, i, t) => { const s = P.song[i], k = s?.pt?.[t] ?? s?.pt?.[P.tr[t]?.like] ?? ''; if (!s?.on[t]) return []; return s.rg?.[t] ? s.rg[t].filter(r => r[0] < s.bars).map(r => [r[0], Math.min(s.bars, r[1]), r[2] ?? k]) : [[0, s.bars, k]]; };
  function setRegs(P, i, t, L) {
    const s = P.song[i]; L = L.map(([a, b, k]) => [Math.max(0, a), Math.min(s.bars, b), k || '']).filter(r => r[1] > r[0]).sort((a, b) => a[0] - b[0]); if (s.rg) { delete s.rg[t]; if (!Object.keys(s.rg).length) delete s.rg; }
    s.on[t] = L.length > 0; if (!L.length) return; if (L.length === 1 && L[0][0] === 0 && L[0][1] === s.bars) { if (L[0][2]) (s.pt ||= {})[t] = L[0][2]; else if (s.pt) delete s.pt[t]; } else (s.rg ||= {})[t] = L;
  }
  const each = (P, from, to, fn) => { let a = 0; P.song.forEach((s, i) => { const x = Math.max(from, a) - a, y = Math.min(to, a + s.bars) - a; if (y > x) fn(i, x, y); a += s.bars; }); };
  const list = (P, t) => P.song.flatMap((s, i) => { const o = startOf(P, i); return regs(P, i, t).map(([a, b, k]) => ({ i, t, a: a + o, b: b + o, k })); });
  const wipe = (P, t, from, to) => each(P, from, to, (i, x, y) => setRegs(P, i, t, regs(P, i, t).flatMap(([a, b, k]) => [[a, Math.min(b, x), k], [Math.max(a, y), b, k]].filter(r => r[1] > r[0]))));
  const grow = (P, bars) => { while (total(P) < bars) P.song.push({ t: 'groove', bars: Math.min(8, Math.max(4, Math.ceil((bars - total(P)) / 4) * 4)), on: {}, n: 'Nueva' }); };
  function stamp(P, t, from, to, k) { grow(P, to); wipe(P, t, from, to); each(P, from, to, (i, x, y) => setRegs(P, i, t, [...regs(P, i, t), [x, y, k]])); }
  const split = (P, t, bar) => { const [i, b] = secAt(P, bar), L = regs(P, i, t), r = L.find(r => b > r[0] && b < r[1]); if (!r) return false; setRegs(P, i, t, L.flatMap(x => (x === r ? [[x[0], b, x[2]], [b, x[1], x[2]]] : [x]))); return true; };
  // Cambiar lo que dura una sección sin perder lo que había dentro
  function bars(P, i, n) { const s = P.song[i], was = s.bars; s.bars = n; for (const t in s.rg || {}) { s.rg[t] = s.rg[t].map(r => [r[0], r[1] === was ? n : Math.min(n, r[1]), r[2]]).filter(r => r[1] > r[0]); if (!s.rg[t].length) { delete s.rg[t]; s.on[t] = false; } } }

  // ---------- Variantes: lo que toca una pista solo en algunos sitios ----------
  const root = (P, t) => (P.tr[P.tr[t]?.like] ? P.tr[P.tr[t].like] : P.tr[t]), body = (P, t, k) => { const T = root(P, t); return T?.alt?.[k] || T; };
  const fresh = T => { let n = 1; while (T.alt?.['u' + n]) n++; return 'u' + n; };
  function own(P, t) { const T = P.tr[t], L = P.tr[T.like]; if (L) { for (const k of KEEP) if (L[k] && k !== 'smp') T[k] = cp(L[k]); if (L.alt) T.alt = cp(L.alt); } delete T.like; return T; } // deja de seguir a otra
  function pour(P, t0, k, t1 = t0) { const W = body(P, t0, k), S = root(P, t0), T = own(P, t1), key = fresh(T); (T.alt ||= {})[key] = cp(Object.fromEntries(KEEP.filter(x => W[x] ?? (x === 'smp' && S.smp)).map(x => [x, W[x] ?? S.smp]))); return key; }
  const kin = (P, a, b) => a !== b && P.tr[a]?.k === P.tr[b]?.k && P.tr[a].k !== 'loop' && !/^[ptuv]:|^S:~/.test(P.tr[a].snd + P.tr[b].snd) && !/^[ptuv]:|^S:~/.test(P.tr[b].snd);
  const unique = (P, R) => { const made = {}; return R.map(r => { const id = r.t + r.k, k = (made[id] ||= pour(P, r.t, r.k)); wipe(P, r.t, r.a, r.b); stamp(P, r.t, r.a, r.b, k); return { ...r, k }; }); };
  const uses = (P, t, k) => P.song.map((s, i) => i).filter(i => regs(P, i, t).some(r => r[2] === k));
  function tidy(P) { for (const t of P.order) { const T = P.tr[t]; for (const k in T.alt || {}) if (k[0] === 'u' && !P.order.some(x => (x === t || P.tr[x].like === t) && uses(P, x, k).length)) delete T.alt[k]; } } // variantes tuyas que ya no suenan en ningún sitio

  // ---------- Mover, copiar y pegar ----------
  function move(P, R, dBar, to, copy) { // R: regiones elegidas; to(t) dice a qué pista van
    const lo = Math.min(...R.map(r => r.a)); dBar = Math.max(-lo, dBar); if (!copy) for (const r of R) wipe(P, r.t, r.a, r.b);
    return R.map(r => { const t = to(r.t), k = t === r.t ? r.k : pour(P, r.t, r.k, t); stamp(P, t, r.a + dBar, r.b + dBar, k); return { t, a: r.a + dBar, b: r.b + dBar, k }; });
  }
  const clip = R => { const a = Math.min(...R.map(r => r.a)); return { w: Math.max(...R.map(r => r.b)) - a, L: R.map(r => ({ t: r.t, d: r.a - a, l: r.b - r.a, k: r.k })) }; };
  function paste(P, C, at, cur) { const one = new Set(C.L.map(x => x.t)).size === 1 && C.L[0].t, made = {}; return C.L.filter(x => P.tr[x.t]).map(x => { const t = one && kin(P, one, cur) ? cur : x.t; let k = body(P, x.t, x.k) === root(P, x.t) ? '' : x.k; if (t !== x.t) k = made[x.k] ||= pour(P, x.t, k, t); stamp(P, t, at + x.d, at + x.d + x.l, k); return { t, a: at + x.d, b: at + x.d + x.l, k }; }); }
  const swapSec = (P, i, to, copy) => { const s = copy ? cp(P.song[i]) : P.song.splice(i, 1)[0], j = copy ? to : to > i ? to - 1 : to; P.song.splice(j, 0, s); return j; };
  Y.mesa = { CELL, total, startOf, secAt, regs, setRegs, list, wipe, stamp, split, bars, root, body, own, pour, kin, unique, uses, tidy, move, clip, paste, swapSec, grow };
}
