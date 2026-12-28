/* El corte para un vídeo: busca la mejor caída de la canción, empieza unos compases antes y acaba en compás justo, para que al repetirse el vídeo enganche. Dice en qué segundo pasa cada cosa, que es donde hay que cambiar de plano. */
(() => {
const Y = (window.Y = window.Y || {}), C = (Y.corte = {});
const toca = (t, a, b) => !t.m && t.cl.some((c) => !c.m && c.at < b - 1e-6 && c.at + c.len > a + 1e-6 && (!c.notes || c.notes.length));
/** Dónde empieza y acaba cada parte, en negras. Sin marcas, de ocho en ocho compases. */
C.partes = (P) => { const fin = Math.ceil(Y.nucleo.fin(P) / 4) * 4, M = (P.mk || []).filter((m) => m.at < fin).sort((a, b) => a.at - b.at), L = M.length > 1 ? M.map((m) => [m.at, m.n]) : Array.from({ length: Math.ceil(fin / 32) }, (_, i) => [i * 32, '']); return L.map(([a, n], i) => ({ a, b: i + 1 < L.length ? L[i + 1][0] : fin, n: n || 'Parte ' + (i + 1) })).filter((q) => q.b > q.a); };
/** Cuánto cae en cada cambio de parte: entra el bombo, entra el bajo y suena más gente que antes. */
C.caidas = (P) => { const S = C.partes(P), n = (a, b, g) => P.tr.filter((t) => (!g || t.gr === g) && toca(t, a, b)).length; return S.map((s, i) => { if (!i) return null; const b = Math.min(s.b, s.a + 16), a = Math.max(0, s.a - 16), de = (g) => n(s.a, b, g) && !n(a, s.a - 2, g) ? 1 : 0; return { at: s.a, n: s.n, v: n(s.a, b) + (n(s.a, b) - n(a, s.a)) * .5 + de('bom') * 7 + de('bajo') * 4 - (s.b - s.a < 32 ? 3 : 0) - (n(s.a, b, 'bom') ? 0 : 12) }; }).filter(Boolean).sort((x, y) => y.v - x.v); };
/** El corte: { a, b } en negras, dur en segundos, cae = segundo de la caída, golpes = [{ s, n, f }]. */
C.elige = (P, seg = 30) => {
  const spb = 60 / P.bpm, fin = Math.max(4, Math.ceil(Y.nucleo.fin(P) / 4) * 4), cab = Math.floor((seg * 1.06) / (spb * 4)); let n = cab >= 4 ? cab - cab % 2 : Math.max(1, cab); if (n >= 8 && (n - n % 4) * 4 * spb >= seg * .8) n -= n % 4; n = Math.min(n, fin / 4);
  const D = C.caidas(P)[0], pre = n < 8 ? 2 : Math.max(2, 2 * Math.round(n * .14)); let a = D ? D.at - pre * 4 : 0; a = Math.max(0, Math.min(a, fin - n * 4)); const b = a + n * 4, S = C.partes(P), g = [], seg1 = (x) => Math.round((x - a) * spb * 100) / 100;
  for (let x = a; x < b; x += 4) { const s = S.find((q) => q.a === x); if (D && x === D.at) g.push({ s: seg1(x), n: D.n, f: 2 }); else if (s && x > a) g.push({ s: seg1(x), n: s.n, f: 1 }); else if (x > a && D && x > D.at && (x - D.at) % 16 === 0) g.push({ s: seg1(x), n: 'Cambio pequeño', f: 0 }); }
  return { a, b, dur: (b - a) * spb, compas: 4 * spb, cae: D && D.at >= a && D.at < b ? seg1(D.at) : null, golpes: g };
};
/** Bordes limpios: sin chasquido al empezar ni al repetirse. */
C.lima = (chs, sr) => { const e = Math.round(sr * .004), s = Math.round(sr * .03); for (const x of chs) { const n = x.length; for (let i = 0; i < e && i < n; i++) x[i] *= i / e; for (let i = 0; i < s && i < n; i++) x[n - 1 - i] *= i / s; } return chs; };
})();
