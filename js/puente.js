/* Dónde vive el motor de voz. Si la carpeta `voz/` está al lado, canta un hilo de esta misma página. Si no cabe aquí,
   `voz/donde.json` dice en qué página está ({"en": "…"}): se abre dentro del aviso, se le pasa la letra y devuelve el audio.
   Desde fuera es igual que un Worker: postMessage, terminate y onmessage. */
window.Y = window.Y || {};
(() => {
'use strict';
let sitio; const donde = () => sitio || (sitio = fetch('voz/donde.json').then((r) => r.ok ? r.json() : null).then((j) => (j && j.en) || '', () => ''));
const B64 = (s) => { const b = atob(s), n = b.length, o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = b.charCodeAt(i); return o; };
let ab = null; const vivos = new Set(), pide = new Map(), aviso = (id, m) => { const p = pide.get(id); if (p && p.w.onmessage) p.w.onmessage({ data: { id: p.id, ...m } }); };
const cae = (t) => { for (const [id] of pide) aviso(id, { err: t }); pide.clear(); cierra(); };
const cierra = () => { if (!ab) return; clearTimeout(ab.t); try { ab.v && ab.v.remove(); } catch { /* ya no estaba */ } ab.el.remove(); ab = null; };
const llama = () => ({ server: 'Artifacts', tool: 'render_artifact', input: { slug: ab.en, input: { yamvo: 1, pide: [...pide].map(([id, p]) => ({ id, k: p.k, ...p.m })) } }, theme: 'dark' });
const NO = 'No he podido abrir la página de las voces. Recarga Yamvo y prueba otra vez.';
const oye = (m) => { if (!ab || !m || typeof m !== 'object') return; if (m.listo) { clearTimeout(ab.t); return; } const p = pide.get(m.id); if (!p) return;
  if (typeof m.b === 'string') { (p.a[m.f] = p.a[m.f] || [])[m.i] = m.b; return; }
  if (m.fin) { const g = {}; for (const f of ['voz', 'izq', 'der']) { const T = (p.a[f] || []).map(B64), n = T.reduce((s, t) => s + t.length, 0); if (n !== m.fin.n[f] * 2) { pide.delete(m.id); if (p.w.onmessage) p.w.onmessage({ data: { id: p.id, err: 'La voz ha llegado cortada. Prueba otra vez.' } }); break; } const u = new Uint8Array(n); let a = 0; for (const t of T) { u.set(t, a); a += t.length; } const v = new DataView(u.buffer), x = new Float32Array(n / 2), k = m.fin.g[f] / 32767; for (let i = 0; i < x.length; i++) x[i] = v.getInt16(i * 2, true) * k; g[f] = x; } if (pide.has(m.id)) { aviso(m.id, { ok: { ini: m.fin.ini, notas: m.fin.notas, ...g } }); pide.delete(m.id); } if (!pide.size) cierra(); return; }
  if (m.baja !== undefined || m.canta !== undefined) aviso(m.id, m.baja !== undefined ? { baja: +m.baja } : { canta: +m.canta }); else if (m.err) { aviso(m.id, { err: String(m.err).slice(0, 300) }); pide.delete(m.id); if (!pide.size) cierra(); } };
const manda = async (en) => { if (ab) { if (ab.v) ab.v.update(llama()); return; } const el = document.createElement('div'); el.className = 'puente'; el.title = 'Yamvo voces'; const d = document.getElementById('dlg'); (d && d.open ? d : document.body).append(el); const yo = ab = { el, en, v: null, t: setTimeout(() => cae(NO), 60000) };
  const e = window.claude && window.claude.use ? await window.claude.use('embed') : null; if (ab !== yo) return; if (!e || !e.render) return cae(NO); const v = await e.render(el, llama()); if (ab !== yo) { try { v.remove(); } catch { /* ya no estaba */ } return; } yo.v = v; v.onMessage(oye); v.onStatus((s) => { if (ab === yo && (s.status === 'fallback' || s.status === 'blocked')) cae(NO); }); v.update(llama()); };
let nid = 0; const lejos = (k, en) => { const w = { k, onmessage: null, onerror: null, postMessage(m) { const id = 'p' + Date.now().toString(36) + (++nid), { id: suyo, ...r } = m; pide.set(id, { w, k, id: suyo, m: JSON.parse(JSON.stringify(r)), a: {} }); manda(en).catch(() => cae(NO)); }, terminate() { for (const [id, p] of pide) if (p.w === w) pide.delete(id); if (!pide.size) cierra(); else if (ab && ab.v) ab.v.update(llama()); vivos.delete(w); } }; vivos.add(w); return w; };
/** El que canta: un hilo de esta página o la página de las voces. */
Y.puente = { donde, obrero: (k, en) => en ? lejos(k, en) : new Worker('js/cantor-obrero.js') };
})();
