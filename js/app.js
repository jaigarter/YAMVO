/* Interfaz. Todo cambio pasa por edit(): se puede deshacer y se guarda solo. */
{
  const D = Y.data, E = Y.engine, L = E.live, X = Y.export, $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('yamvo:' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('yamvo:' + k, JSON.stringify(v)); } catch { /* sin espacio o bloqueado */ } } };
  const narrow = matchMedia('(max-width: 720px)');
  const I = {
    prev: '<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  };

  let P = store.get('cur') || D.create('ukg'), tab = 'idea', open = null, page = 0, sel = 0, undo = [], redo = [], dirty = false;
  if (!P.tr || !D.STYLES[P.style]) P = D.create('ukg');
  P.solo = null; L.P = P;

  // ---------- Cambios, deshacer y guardado ----------
  const snap = () => JSON.stringify(P);
  function mark() { undo.push(snap()); if (undo.length > 80) undo.shift(); redo = []; dirty = true; }
  function changed(view = true) { L.G?.set(P); if (view) render(); save(); }
  function edit(fn) { mark(); fn(); changed(); }
  function swap(from, to) { if (!from.length) return; to.push(snap()); load(JSON.parse(from.pop()), false); }
  function load(p, reset = true) { P = p; P.solo = null; L.P = P; if (reset) { undo = []; redo = []; dirty = false; sel = 0; } sel = Math.min(sel, P.song.length - 1); changed(); }

  let cloud = null, sT;
  function save() {
    clearTimeout(sT);
    sT = setTimeout(() => {
      store.set('cur', P);
      if (!dirty) return;
      P.ts = Date.now(); const all = store.get('songs') || {}; all[P.id] = P; store.set('songs', all);
      cloud?.put(P);
    }, 700);
  }
  addEventListener('pagehide', () => store.set('cur', P));
  (async () => { // en claude.ai los temas te siguen entre dispositivos
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = await user?.id?.(); if (!db || !id) return;
    let busy = false, next = null;
    const put = async p => {
      next = p; if (busy) return; busy = true;
      while (next) { const q = next; next = null; try { await db.doc(`data/users/${id}/${q.id}`).set({ json: JSON.stringify(q), ts: q.ts }); } catch { /* queda en este dispositivo */ } }
      busy = false;
    };
    const s = await db.collection(`data/users/${id}`).get(), all = store.get('songs') || {};
    for (const d of s.docs) { const v = d.data(); try { if (!all[d.id] || all[d.id].ts < v.ts) all[d.id] = JSON.parse(v.json); } catch { /* dato ilegible */ } }
    store.set('songs', all);
    cloud = { put, del: k => db.doc(`data/users/${id}/${k}`).delete().catch(() => {}) };
  })().catch(() => {});

  let tT; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tT); tT = setTimeout(() => ($('toast').hidden = true), 3200); };

  // ---------- Dibujo ----------
  function preview(t) {
    const T = P.tr[t]; let s = [8, 16, 24].map(x => `<line class="bar" x1="${x * 10}" x2="${x * 10}" y1="0" y2="60"/>`).join('');
    if (t === 'kick') s += (T.pat.K || []).map((v, i) => (v ? `<rect x="${i * 10 + .6}" y="${30 - 26 * v}" width="${14}" height="${52 * v}" rx="3"/>` : '')).join('');
    else if (t === 'rhythm') D.INFO.rhythm.rows.forEach(([k], r) => (T.pat[k] || []).forEach((v, i) => { if (v) s += `<rect x="${i * 10 + 1}" y="${r * 7.5 + .8}" width="7.4" height="6" rx="1.5" opacity="${.35 + v * .65}"/>`; }));
    else {
      const top = t === 'chords' ? 1 : t === 'bass' ? 5 : D.INFO[t].rows, h = Math.max(6, 60 / top - 1.5);
      for (const n of T.notes) s += t === 'chords' ? [0, 1, 2, 3].map(k => `<rect x="${n.s * 10 + .8}" y="${k * 15 + 2}" width="${n.l * 10 - 1.6}" height="11" rx="2"/>`).join('')
        : `<rect x="${n.s * 10 + .8}" y="${(top - 1 - n.r) * (60 - h) / (top - 1)}" width="${n.l * 10 - 1.6}" height="${h}" rx="2"/>`;
    }
    return `<svg viewBox="0 0 320 60" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  }
  const soundName = t => (E.soundList(t).find(x => x[0] === P.tr[t].snd) || E.soundList(t)[0])[1];

  function bandHTML(t) {
    const T = P.tr[t], n = D.INFO[t].n, op = open === t;
    return `<div class="row">
      <button class="mute" data-a="mute" aria-pressed="${T.on}" title="Encender o apagar">${n}<small>${T.on ? 'suena' : 'apagado'}</small></button>
      <button class="pat" data-a="open" aria-expanded="${op}" aria-label="Editar ${n}">${preview(t)}<i></i></button>
      <div class="snd"><button data-a="prev" aria-label="Sonido anterior de ${n}">${I.prev}</button><span>${soundName(t)}</span><button data-a="next" aria-label="Sonido siguiente de ${n}">${I.next}</button></div>
      <button class="idea" data-a="idea">Otra idea</button>
      <button class="lock" data-a="lock" aria-pressed="${!!T.lock}" aria-label="Fijar ${n}" title="Fijar: Sorpréndeme no lo toca">${I.lock}</button>
      <input class="vol" type="range" min="0" max="1.2" step="0.01" value="${T.vol}" data-v="vol" id="vol-${t}" aria-label="Volumen de ${n}">
    </div>${op ? editorHTML(t) : ''}`;
  }

  function editorHTML(t) {
    const T = P.tr[t], n = narrow.matches ? 16 : 32, off = narrow.matches ? page * 16 : 0;
    let h = `<div class="ed"><div class="edtop"><button class="chip" data-a="solo" aria-pressed="${P.solo === t}">Solo</button>
      <label>Volumen<input type="range" id="ev-${t}" min="0" max="1.2" step="0.01" value="${T.vol}" data-v="vol"></label>`;
    if (t !== 'kick') h += `<label>Brillo<input type="range" id="et-${t}" min="0" max="1" step="0.01" value="${T.tone}" data-v="tone"></label>`;
    if (t !== 'kick' && t !== 'bass') h += `<label>Eco<input type="range" id="es-${t}" min="0" max="1" step="0.01" value="${T.space}" data-v="space"></label>`;
    if (t === 'vox') h += `<button class="chip" data-a="upload">Subir una voz o sample</button>`;
    h += `<button class="chip" data-a="clear">Vaciar</button></div>`;
    if (t === 'chords') h += `<div class="edtop"><button class="chip" data-a="prog">Otra progresión</button><button class="chip" data-a="rich" aria-pressed="${P.rich}">Acordes jazzy</button></div>
      <div class="prog">${P.chords.map((d, i) => `<select id="ch-${i}" data-ch="${i}" aria-label="Acorde del compás ${i + 1}">${D.DEG.map(x => `<option value="${x}"${x === d ? ' selected' : ''}>${D.chordName(P, x)}</option>`).join('')}</select>`).join('')}</div>`;
    if (narrow.matches) h += `<div class="edtop">${[0, 1].map(i => `<button class="chip" data-a="page" data-i="${i}" aria-pressed="${page === i}">Compás ${i + 1}</button>`).join('')}</div>`;
    h += `<div class="grid" style="--n:${n}">`;
    const cell = (r, s, c, lab) => `<button data-r="${r}" data-s="${s}" class="${s % 4 ? '' : 'q '}${c}" aria-label="${lab}, paso ${s + 1}" aria-pressed="${/on/.test(c)}"></button>`;
    if (T.pat) D.INFO[t].rows.forEach(([k, lab]) => { h += `<span>${lab}</span>`; for (let s = off; s < off + n; s++) { const v = T.pat[k]?.[s] || 0; h += cell(k, s, v ? (v < .6 ? 'on soft' : 'on') : '', lab); } });
    else {
      const rows = D.INFO[t].rows, R = Array.isArray(rows) ? rows : Array.from({ length: rows }, (_, i) => D.noteName(P, D.leadMidi(P, i)));
      for (let r = R.length - 1; r >= 0; r--) {
        h += `<span>${R[r]}</span>`;
        for (let s = off; s < off + n; s++) { const x = T.notes.find(x => x.r === r && s >= x.s && s < x.s + x.l); h += cell(r, s, x ? (x.s === s || s === off ? 'on' : 'on hold') : '', R[r]); }
      }
    }
    return h + `</div><p class="hint">${T.pat ? 'Toca una casilla para poner o quitar un golpe.' : t === 'chords' ? 'Toca para poner un acorde y arrastra a la derecha para alargarlo.' : 'Toca para poner una nota y arrastra a la derecha para alargarla. Todas encajan con tus acordes.'}</p></div>`;
  }

  function renderBand(t) { const b = $('b-' + t); b.classList.toggle('off', !P.tr[t].on || (P.solo && P.solo !== t)); b.innerHTML = bandHTML(t); }
  function renderSong() {
    const bars = P.song.reduce((s, x) => s + x.bars, 0), sec = Math.round(bars * 240 / P.bpm);
    $('dur').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    $('matrix').innerHTML = P.song.map((s, i) => `<div class="col" style="--b:${s.bars}"><button class="head" data-i="${i}" aria-pressed="${i === sel}">${D.SEC[s.t]}<small>${s.bars} compases</small><i></i></button>${D.TR.map(t => `<button class="cell${P.tr[t].on ? '' : ' mut'}" style="--c:var(--${t})" data-i="${i}" data-t="${t}" aria-pressed="${!!s.on[t]}" aria-label="${D.INFO[t].n} en ${D.SEC[s.t]} ${i + 1}"><span>${D.INFO[t].n}${P.tr[t].on ? '' : ' (apagada)'}</span></button>`).join('')}</div>`).join('');
    const s = P.song[sel];
    $('sectools').innerHTML = `<button class="hot" data-s="play">Escuchar desde aquí</button>
      <select id="sec-t" aria-label="Tipo de sección">${Object.entries(D.SEC).map(([k, v]) => `<option value="${k}"${k === s.t ? ' selected' : ''}>${v}</option>`).join('')}</select>
      <select id="sec-b" aria-label="Duración">${[4, 8, 16, 32].map(b => `<option value="${b}"${b === s.bars ? ' selected' : ''}>${b} compases</option>`).join('')}</select>
      <button data-s="left" aria-label="Mover antes">${I.prev}</button><button data-s="right" aria-label="Mover después">${I.next}</button><button data-s="dup">Duplicar</button><button data-s="del">Borrar</button>`;
  }
  let shown = null;
  const center = () => { const n = $('styles'), b = n.querySelector('[aria-pressed=true]'); n.scrollLeft = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; };
  document.fonts?.ready.then(center);
  function render() {
    const f = document.activeElement?.id;
    document.querySelectorAll('#styles button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === P.style));
    if (document.activeElement !== $('name')) $('name').value = P.name;
    $('undo').disabled = !undo.length; $('redo').disabled = !redo.length;
    if (shown !== P.style) { shown = P.style; center(); }
    $('bpm').textContent = P.bpm + ' BPM'; $('key').value = P.key;
    for (const k of ['filter', 'space', 'punch']) $('m-' + k).value = P.mac[k]; $('m-swing').value = P.swing;
    $('idea').hidden = tab !== 'idea'; $('cancion').hidden = tab !== 'cancion';
    for (const t of ['idea', 'cancion']) $('t-' + t).setAttribute('aria-selected', t === tab);
    if (tab === 'idea') D.TR.forEach(renderBand); else renderSong();
    if (f && document.activeElement?.id !== f) $(f)?.focus?.();
  }

  // ---------- Franjas ----------
  $('styles').innerHTML = Object.entries(D.STYLES).map(([k, s]) => `<button data-k="${k}">${s.n}<small>${s.d}</small></button>`).join('');
  $('bands').innerHTML = D.TR.map(t => `<section class="band" id="b-${t}" data-t="${t}" style="--c:var(--${t})" aria-label="${D.INFO[t].n}"></section>`).join('');
  $('key').innerHTML = D.NOTES.map((n, i) => `<option value="${i}">${n} menor</option>`).join('');
  const bandOf = e => e.target.closest('.band')?.dataset.t;

  function step(t, d) {
    const l = E.soundList(t).filter(x => x[0] !== 'mio' || E.hasSample()), i = Math.max(0, l.findIndex(x => x[0] === P.tr[t].snd));
    P.tr[t].snd = l[(i + d + l.length) % l.length][0];
  }
  const demo = t => { if (!L.playing) E.audition(t === 'kick' ? { t, d: 'K' } : t === 'rhythm' ? { t, d: 'c' } : { t, r: 2, l: 4, midi: t === 'chords' ? D.voicings(P)[0] : [t === 'bass' ? D.bassMidi(P, P.chords[0], 0) : D.leadMidi(P, 3)] }); };
  $('bands').addEventListener('click', e => {
    const b = e.target.closest('[data-a]'), t = bandOf(e); if (!b) return;
    const T = P.tr[t], a = b.dataset.a;
    if (a === 'open') { open = open === t ? null : t; page = 0; render(); }
    else if (a === 'page') { page = +b.dataset.i; render(); }
    else if (a === 'solo') { P.solo = P.solo === t ? null : t; render(); }
    else if (a === 'upload') $('file').click();
    else if (a === 'lock') { T.lock = !T.lock; changed(); }
    else edit(() => {
      if (a === 'mute') { T.on = !T.on; if (P.solo) P.solo = null; }
      if (a === 'prev' || a === 'next') step(t, a === 'next' ? 1 : -1);
      if (a === 'idea') { D.idea(P, t); T.on = true; }
      if (a === 'clear') { if (T.pat) T.pat = {}; else T.notes = []; }
      if (a === 'rich') P.rich = !P.rich;
      if (a === 'prog') { const n = T.notes, i = T.i; D.idea(P, t); T.notes = n; T.i = i; }
    });
    if (a === 'prev' || a === 'next') demo(t);
  });
  $('bands').addEventListener('change', e => { const i = e.target.dataset.ch; if (i != null) { edit(() => (P.chords[i] = +e.target.value)); if (!L.playing) E.audition({ t: 'chords', midi: D.voicings(P)[i], l: 6 }); } });

  // Controles deslizantes: un solo paso de deshacer por gesto
  let sliding = null;
  function slide(el, apply) {
    el.addEventListener('input', e => { if (sliding !== e.target) { mark(); sliding = e.target; $('undo').disabled = false; } apply(e); L.G?.set(P); save(); });
    el.addEventListener('change', () => (sliding = null));
  }
  slide($('bands'), e => {
    const k = e.target.dataset.v; if (!k) return; const t = bandOf(e); P.tr[t][k] = +e.target.value;
    if (k === 'vol') for (const id of ['vol-', 'ev-']) if ($(id + t)) $(id + t).value = e.target.value;
  });
  for (const k of ['filter', 'space', 'punch']) slide($('m-' + k), e => { let v = +e.target.value; if (k === 'filter' && Math.abs(v) < .05) v = e.target.value = 0; P.mac[k] = v; });
  slide($('m-swing'), e => (P.swing = +e.target.value));
  $('m-filter').addEventListener('dblclick', () => edit(() => (P.mac.filter = 0)));

  // Rejilla: pintar golpes, poner y alargar notas
  let drag = null;
  const fits = (T, s, r) => T.notes.find(n => s >= n.s && s < n.s + n.l && (r == null || n.r === r));
  function put(t, r, s) { // pistas de una sola voz: la nueva recorta a la anterior
    const T = P.tr[t], c = fits(T, s); if (c) { if (c.s === s) T.notes.splice(T.notes.indexOf(c), 1); else c.l = s - c.s; }
    const n = { s, l: 1, r }; T.notes.push(n); return n;
  }
  function cellDown(b, t) {
    const T = P.tr[t], s = +b.dataset.s; mark();
    if (T.pat) {
      const k = b.dataset.r, row = T.pat[k] ||= Array(32).fill(0), v = row[s] ? 0 : .85; row[s] = v; drag = { t, k, v };
      if (v && !L.playing) E.audition({ t, d: k });
    } else {
      const r = +b.dataset.r, n = fits(T, s, r);
      if (n) { T.notes.splice(T.notes.indexOf(n), 1); drag = null; }
      else { drag = { t, n: put(t, r, s) }; if (!L.playing) E.audition({ t, r, midi: t === 'chords' ? D.voicings(P)[0] : [t === 'bass' ? D.bassMidi(P, P.chords[0], r) : D.leadMidi(P, r)] }); }
    }
    changed();
  }
  $('bands').addEventListener('pointerdown', e => { const b = e.target.closest('.grid button'); if (!b || e.button) return; e.preventDefault(); cellDown(b, bandOf(e)); });
  $('bands').addEventListener('click', e => { const b = e.target.closest('.grid button'); if (b && e.detail === 0) { const { r, s } = b.dataset, t = bandOf(e); cellDown(b, t); drag = null; $('b-' + t).querySelector(`[data-r="${r}"][data-s="${s}"]`)?.focus(); } });
  addEventListener('pointermove', e => {
    if (!drag) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.grid button'); if (!b || bandOf({ target: b }) !== drag.t) return;
    const s = +b.dataset.s, T = P.tr[drag.t];
    if (drag.k) { if (b.dataset.r !== drag.k || !!T.pat[drag.k][s] === !!drag.v) return; T.pat[drag.k][s] = drag.v; }
    else {
      const n = drag.n, l = Math.max(1, s - n.s + 1); if (l === n.l) return;
      n.l = l; T.notes = T.notes.filter(x => x === n || x.s < n.s || x.s >= n.s + l);
    }
    changed();
  });
  for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => (drag = null));

  // ---------- Cabecera y transporte ----------
  $('styles').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; edit(() => { const on = P.tr.vox.on; P = D.create(b.dataset.k, P); P.tr.vox.on = on; L.P = P; sel = 0; }); });
  $('name').addEventListener('input', e => { dirty = true; P.name = e.target.value || 'Tema sin título'; save(); });
  $('name').addEventListener('keydown', e => e.key === 'Enter' && e.target.blur());
  $('undo').onclick = () => swap(undo, redo); $('redo').onclick = () => swap(redo, undo);
  $('bpm-').onclick = () => edit(() => (P.bpm = Math.max(100, P.bpm - 1))); $('bpm+').onclick = () => edit(() => (P.bpm = Math.min(150, P.bpm + 1)));
  $('key').onchange = e => edit(() => (P.key = +e.target.value));
  $('surprise').onclick = () => {
    edit(() => { for (const t of D.TR) if (!P.tr[t].lock) { const c = P.chords; D.idea(P, t); if (t === 'chords' && P.tr.bass.lock) P.chords = c; if (t !== 'kick' && t !== 'rhythm' && Math.random() < .5) step(t, 1 + Math.floor(Math.random() * 4)); } });
    if (!L.playing) play();
  };
  function play(sec = 0) { L.want = tab === 'cancion' ? 'song' : 'loop'; if (L.playing) { L.jump = sec; } else E.start(sec); ui(); }
  function stop() { E.stop(); ui(); }
  function ui() { document.body.classList.toggle('playing', L.playing); $('play').setAttribute('aria-label', L.playing ? 'Parar' : 'Reproducir'); if (!L.playing) document.querySelectorAll('.now').forEach(x => x.classList.remove('now')); }
  L.onstop = ui;
  $('play').onclick = () => (L.playing ? stop() : play(tab === 'cancion' ? sel : 0));
  for (const t of ['idea', 'cancion']) $('t-' + t).onclick = () => { tab = t; L.want = t === 'cancion' ? 'song' : 'loop'; if (L.playing) L.jump = t === 'cancion' ? sel : 0; render(); scrollTo(0, 0); };
  addEventListener('pointerup', e => { const b = e.target.closest?.('button'); if (b) setTimeout(() => document.activeElement === b && b.blur()); });
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || /^(text|textarea)$/.test(e.target.type) || e.target.tagName === 'SELECT') return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? swap(redo, undo) : swap(undo, redo); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('play').click(); }
    const t = D.TR[+e.key - 1]; if (t) edit(() => (P.tr[t].on = !P.tr[t].on));
  });
  narrow.addEventListener('change', render);

  // Cabezal: sigue al reloj de audio
  function frame() {
    requestAnimationFrame(frame); if (!L.playing || !L.ctx) return;
    const now = L.ctx.currentTime - (L.ctx.outputLatency || 0); let v = null;
    while (L.vis.length && L.vis[0].t <= now) {
      v = L.vis.shift();
      for (const t of new Set(v.ev)) { const m = $('b-' + t)?.querySelector('.mute'); if (m) { m.classList.remove('hit'); void m.offsetWidth; m.classList.add('hit'); } }
    }
    if (!v) return;
    const s = (v.bar % 2) * 16 + v.step; $('bands').style.setProperty('--p', s);
    if (open) { document.querySelectorAll('.now').forEach(x => x.classList.remove('now')); document.querySelectorAll(`.grid [data-s="${s}"].on`).forEach(x => x.classList.add('now')); }
    if (tab === 'cancion') document.querySelectorAll('.head i').forEach((x, i) => (x.style.width = i === v.sec ? (v.bar * 16 + v.step + 1) / (P.song[i].bars * 16) * 100 + '%' : 0));
  }
  frame();

  // ---------- Canción ----------
  $('matrix').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i;
    const t = b.dataset.t;
    if (t) edit(() => { if (P.tr[t].on) P.song[i].on[t] = !P.song[i].on[t]; else P.tr[t].on = P.song[i].on[t] = true; }); else { sel = i; renderSong(); }
  });
  $('sectools').addEventListener('click', e => {
    const a = e.target.closest('[data-s]')?.dataset.s, S = P.song; if (!a) return;
    if (a === 'play') return play(sel);
    if (a === 'del' && S.length < 2) return toast('La canción necesita al menos una sección.');
    edit(() => {
      if (a === 'dup') S.splice(++sel, 0, JSON.parse(JSON.stringify(S[sel - 1])));
      if (a === 'del') { S.splice(sel, 1); sel = Math.min(sel, S.length - 1); }
      const j = sel + (a === 'left' ? -1 : a === 'right' ? 1 : 0); if (j !== sel && S[j]) { [S[sel], S[j]] = [S[j], S[sel]]; sel = j; }
    });
  });
  $('sectools').addEventListener('change', e => edit(() => { const b = P.song[sel].bars; if (e.target.id === 'sec-t') P.song[sel] = D.section(e.target.value, b); else P.song[sel].bars = +e.target.value; }));
  document.querySelectorAll('[data-tpl]').forEach(b => (b.onclick = () => edit(() => { P.song = D.song(b.dataset.tpl); sel = 0; })));

  // ---------- Tu propio audio ----------
  const idb = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open('yamvo', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onerror = no; r.onsuccess = () => { const q = fn(r.result.transaction('a', mode).objectStore('a')); q.onsuccess = () => ok(q.result); q.onerror = no; }; });
  $('file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const ab = await f.arrayBuffer(), keep = ab.slice(0); await E.setSample(ab);
      edit(() => { P.tr.vox.snd = 'mio'; P.tr.vox.on = true; }); toast('Listo: tu audio ya suena troceado en la pista Voz.');
      try { await idb('readwrite', s => s.put(keep, 'vox')); } catch { /* solo esta sesión */ }
    } catch (x) { toast(x.message === 'long' ? 'Ese audio es muy largo. Sube un trozo de menos de un minuto.' : 'No puedo leer ese archivo. Prueba con WAV o MP3.'); }
  };
  (async () => { try { const ab = await idb('readonly', s => s.get('vox')); if (ab) await E.setSample(ab); } catch { /* sin sample guardado */ } })();

  // ---------- Mis temas ----------
  const dlg = id => { const d = $(id); d.showModal(); d.querySelector('.close').onclick = () => d.close(); d.onclick = e => e.target === d && d.close(); };
  function list() {
    const all = Object.values(store.get('songs') || {}).sort((a, b) => b.ts - a.ts);
    $('list').innerHTML = all.map(p => `<li><button class="open" data-id="${esc(p.id)}">${esc(p.name)}<small>${esc(D.STYLES[p.style]?.n || '')}, ${new Date(p.ts).toLocaleDateString('es')}</small></button><button data-del="${esc(p.id)}">Borrar</button></li>`).join('') || '<li>Aquí se guarda solo todo lo que hagas.</li>';
  }
  $('songs').onclick = () => { list(); dlg('d-songs'); };
  $('new').onclick = () => { load(D.create(P.style)); $('d-songs').close(); tab = 'idea'; render(); };
  let sure = null;
  $('list').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const all = store.get('songs') || {};
    if (b.dataset.id) { load(all[b.dataset.id]); $('d-songs').close(); return; }
    if (sure !== b.dataset.del) { sure = b.dataset.del; b.textContent = '¿Seguro?'; return; }
    delete all[sure]; store.set('songs', all); cloud?.del(sure); if (P.id === sure) dirty = false; sure = null; list();
  };

  // ---------- Exportar ----------
  const inClaude = !!window.claude?.use; let busy = false, ready = null;
  $('export').onclick = () => dlg('d-export');
  async function deliver() {
    const [name, blob] = ready;
    if (inClaude) {
      const d = await claude.use('downloads'); if (!d) throw new Error('nodl');
      await d.save({ filename: name, data: blob });
    } else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
    $('ex-m').textContent = 'Listo: ' + name;
  }
  const failed = x => { $('ex-m').textContent = x.code === 'declined' ? 'No se ha guardado.' : x.message === 'nodl' ? 'Aquí no se pueden guardar archivos. Abre la página en claude.ai desde un navegador.' : 'No se ha podido guardar. Inténtalo otra vez.'; };
  $('ex-s').onclick = () => deliver().catch(failed);
  const lame = () => (window.lamejs ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/lame.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); }));
  document.querySelectorAll('[data-ex]').forEach(b => (b.onclick = async () => {
    if (busy) return; busy = true; if (L.playing) stop();
    const kind = b.dataset.ex, bar = p => ($('ex-b').value = p), msg = m => ($('ex-m').textContent = m), Q = JSON.parse(snap());
    const fn = (Q.name.replace(/[\\/:*?"<>|]/g, '').trim() || 'Yamvo') + ` ${Q.bpm} BPM`;
    document.querySelectorAll('.opt').forEach(x => (x.disabled = true)); $('ex-p').hidden = false; $('ex-s').hidden = true; bar(0);
    try {
      if (kind === 'stems') { msg('Grabando cada pista…'); ready = [fn + ' pistas.zip', await X.stems(Q, bar)]; }
      else {
        msg('Grabando la canción…'); const r = await X.master(Q, p => bar(p * (kind === 'mp3' ? .5 : .95)));
        if (kind === 'mp3') { msg('Convirtiendo a MP3…'); await lame(); ready = [fn + '.mp3', await X.mp3(r.chs, r.sr, p => bar(.5 + p / 2))]; }
        else { const w = X.wav(r.chs, r.sr); ready = inClaude ? [fn + '.zip', X.zip([[fn + '.wav', w]])] : [fn + '.wav', new Blob([w], { type: 'audio/wav' })]; }
      }
      bar(1); $('ex-s').hidden = false; await deliver();
    } catch (x) { if (ready && !$('ex-s').hidden) failed(x); else msg('No se ha podido grabar. Cierra otras pestañas y prueba otra vez.'); }
    busy = false; document.querySelectorAll('.opt').forEach(x => (x.disabled = false));
  }));

  render();
}
