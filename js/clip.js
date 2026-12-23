/* Vídeo vertical del mejor momento: subida, drop y todas las capas moviéndose a la vez. */
window.Y = window.Y || {};
(() => {
  const D = Y.data, E = Y.engine, W = 720, H = 1280, COL = { kick: '#d9a441', rhythm: '#d57842', bass: '#4f8fdc', chords: '#57ab6c', lead: '#9b80d6', vox: '#d06a90', loop: '#c9b458' };
  // Abajo queda un margen: ahí ponen TikTok y Reels sus botones y el texto
  // Los últimos compases de la subida y el drop que viene detrás, sin pasar de medio minuto
  function moment(P) {
    const S = E.withNext(P.song), bar = 240 / P.bpm, room = Math.floor(28 / bar); let i = S.findIndex((s, k) => s.t === 'drop' && S[k - 1] && S[k - 1].t !== 'drop'); if (i < 0) i = Math.max(1, S.findIndex(s => s === S.reduce((b, x) => (P.order.filter(t => x.on[t]).length > P.order.filter(t => b.on[t]).length ? x : b), S[0])));
    const L = [], a = S[i - 1]; let n = 0; if (a) { const k = Math.min(4, a.bars); L.push({ ...a, skip: a.bars - k }); n += k; } for (let k = Math.min(i, S.length - 1); k < S.length && n < room; k++) { const b = Math.min(S[k].bars, room - n); if (b < 2) break; L.push({ ...S[k], bars: b, m: b === S[k].bars ? S[k].m : undefined }); n += b; } return { L, bars: n, dur: n * bar, drop: a ? Math.min(4, a.bars) * bar : 0 };
  }
  const type = () => ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t));
  const pic = P => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml,' + encodeURIComponent(Y.art.cover(P).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" ')); });
  const lum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11) / 255; };
  function scene(P, M, img) { // todo lo que se dibuja sale de las notas reales
    const sd = E.stepDur(P), rows = P.order.filter(t => M.L.some(s => s.on[t]) && P.tr[t].on), ev = [], bg = Y.art.C[P.style]?.[0] || '#26272a', dark = lum(bg) < 0.5, ink = dark ? '#fff' : '#111'; let n = 0;
    for (const s of M.L) for (let b = s.skip || 0; b < s.bars; b++) for (let k = 0; k < 16; k++, n++) for (const e of E.stepEvents(P, s, b, k)) if (rows.includes(e.t)) ev.push({ t: n * sd, d: Math.max(0.06, (e.l || 1) * sd), r: rows.indexOf(e.t), k: e.k, K: e.d === 'K', v: e.v || 1 });
    const words = P.name.split(' '), lines = c => { const L = ['']; for (const w of words) { const x = (L[L.length - 1] + ' ' + w).trim(); if (c.measureText(x).width > W - 130 && L[L.length - 1]) L.push(w); else L[L.length - 1] = x; } return L.slice(0, 3); };
    return (c, t) => {
      const last = ev.filter(e => e.K && e.t <= t && e.t > t - 0.4).pop(), hit = last ? Math.exp(-(t - last.t) * 11) : 0, open = Math.min(1, Math.max(0, (t - M.drop) * 5)), R = 205 + 28 * open + 14 * hit;
      c.fillStyle = bg; c.fillRect(0, 0, W, H); if (t > M.drop && t < M.drop + 0.16) { c.fillStyle = ink; c.globalAlpha = 1 - (t - M.drop) / 0.16; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
      c.fillStyle = ink; c.textBaseline = 'alphabetic'; c.font = '800 76px -apple-system, "Segoe UI", Roboto, sans-serif'; const L = lines(c); L.forEach((x, i) => c.fillText(x, 60, 150 + i * 80)); c.font = '500 30px -apple-system, "Segoe UI", Roboto, sans-serif'; c.globalAlpha = 0.72; c.fillText(`Yamvo, ${P.bpm} BPM, ${D.NOTES[P.key].toLowerCase()} menor`, 62, 158 + L.length * 80 - 30); c.globalAlpha = 1;
      const cx = W / 2, cy = 560; c.save(); c.translate(cx, cy); c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = '#0c0c0d'; c.fill(); c.strokeStyle = '#ffffff14'; c.lineWidth = 2; for (let r = R * 0.6; r < R - 6; r += 9) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
      c.rotate(t * 3.49); c.beginPath(); c.arc(0, 0, R * 0.56, 0, 7); c.clip(); c.drawImage(img, -R * 0.56, -R * 0.56, R * 1.12, R * 1.12); c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fillStyle = '#0c0c0d'; c.fill(); c.restore();
      const top = 838, h = 215 / rows.length, x0 = 200, px = 165; c.fillStyle = '#0d0e0f'; c.fillRect(0, top - 18, W, 251); for (const e of ev) { const x = x0 + (e.t - t) * px, w = Math.max(4, e.d * px - 2); if (x > W || x + w < 0) continue; const now = e.t <= t && e.t + Math.max(e.d, 0.12) > t; c.fillStyle = COL[e.k]; c.globalAlpha = now ? 1 : e.t < t ? 0.35 : 0.8; c.fillRect(x, top + e.r * h, w, h - 3); if (now) { c.fillStyle = '#fff'; c.globalAlpha = 0.95 * Math.exp(-(t - e.t) * 7); c.fillRect(x, top + e.r * h, w, h - 3); } } c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(x0 - 1, top - 18, 3, 251);
    };
  }
  async function make(P, canvas, { onprogress, signal } = {}) {
    P = { ...JSON.parse(JSON.stringify(P)), solo: null }; const mime = type(); if (!mime || !canvas.captureStream) throw new Error('novideo');
    const M = moment(P), a = await E.render(P, { from: M.L, tail: 1.2, onprogress: p => onprogress?.('audio', p) }); Y.export.match(a.chs, a.sr, P.hop); Y.export.polish(a.chs, a.sr, P.hop); Y.export.match(a.chs, a.sr, P.hop); Y.dsp.limit(a.chs, a.sr, 10 ** ((-9.5 - Y.dsp.lufs(a.chs, a.sr)) / 20)); for (const c of a.chs) for (let i = Math.floor(M.dur * a.sr), n = c.length - i, k = 0; k < n; k++) c[i + k] *= 1 - k / n;
    canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'), draw = scene(P, M, await pic(P)), len = M.dur + 1; E.wake(); const ctx = E.live.ctx, buf = ctx.createBuffer(2, a.chs[0].length, a.sr); a.chs.forEach((c, i) => buf.getChannelData(i).set(c));
    draw(g, 0); const out = ctx.createMediaStreamDestination(), s = ctx.createBufferSource(); s.buffer = buf; s.connect(out); s.connect(ctx.destination); const st = canvas.captureStream(30); st.addTrack(out.stream.getAudioTracks()[0]);
    const rec = new MediaRecorder(st, { mimeType: mime, videoBitsPerSecond: 6e6, audioBitsPerSecond: 192000 }), bits = []; rec.ondataavailable = e => e.data.size && bits.push(e.data); const done = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = no; }); rec.start(1000); const t0 = ctx.currentTime + 0.12; s.start(t0);
    await new Promise(ok => { const iv = setInterval(() => { const t = Math.max(0, ctx.currentTime - t0); draw(g, t); onprogress?.('video', Math.min(1, t / len)); if (t >= len || signal?.aborted) { clearInterval(iv); ok(); } }, 1000 / 30); });
    s.stop(); rec.stop(); await done; st.getTracks().forEach(t => t.stop()); if (signal?.aborted) throw Object.assign(new Error('fuera'), { name: 'AbortError' }); return { blob: new Blob(bits, { type: mime.split(';')[0] }), ext: /mp4/.test(mime) ? 'mp4' : 'webm', dur: len, plain: /avc1.*mp4a/.test(mime) || /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent) };
  }
  Y.clip = { make, moment, scene, pic, type, W, H };
})();
