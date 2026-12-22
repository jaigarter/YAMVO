/* Interfaz. Todo cambio pasa por edit(): se puede deshacer y se guarda solo. */
{
  const D = Y.data, E = Y.engine, L = E.live, X = Y.export, LB = Y.lib, A = Y.art, $ = id => document.getElementById(id), q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('yamvo:' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('yamvo:' + k, JSON.stringify(v)); } catch { /* sin espacio o bloqueado */ } } };
  const narrow = matchMedia('(max-width: 860px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const I = {
    prev: '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>', dots: '<svg viewBox="0 0 24 24"><path class="f" d="M4 10.3h3.400v3.400H4zM10.3 10.3h3.400v3.400h-3.400zM16.600 10.3H20v3.400h-3.400z"/></svg>',
  };
  const NM = t => (t === 'master' ? 'Máster' : D.INFO[t].n), kind = t => (D.TR.indexOf(t) < 2 ? 'smp' : 'snd');

  let P = D.create('ukg'), cur = 'bass', sel = 0, cycle = true, page = 0, rowSel = 'c', undo = [], redo = [], dirty = false, inStudio = false;
  const point = () => { L.P = P; L.sel = sel; };
  point();

  // ---------- Cambios, deshacer y guardado ----------
  const snap = () => JSON.stringify(P);
  function mark() { undo.push(snap()); if (undo.length > 80) undo.shift(); redo = []; dirty = true; }
  function changed() { L.G?.set(P); LB.ensure(P); render(); save(); }
  function edit(fn) { mark(); fn(); changed(); }
  function setP(p) { P = p; P.solo = null; sel = Math.max(0, Math.min(sel, P.song.length - 1)); point(); }
  function swap(from, to) { if (!from.length) return; to.push(snap()); setP(JSON.parse(from.pop())); dirty = true; changed(); }
  let cloud = null, sT;
  function flush() { clearTimeout(sT); if (!dirty) return; P.ts = Date.now(); const all = store.get('songs') || {}; all[P.id] = P; store.set('songs', all); cloud?.put(P); dirty = false; }
  function save() { clearTimeout(sT); sT = setTimeout(flush, 700); }
  addEventListener('pagehide', flush);
  (async () => { // en claude.ai las canciones te siguen entre dispositivos
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = await user?.id?.(); if (!db || !id) return;
    let busy = false; const next = new Map();
    const put = async p => {
      next.set(p.id, p); if (busy) return; busy = true;
      while (next.size) { const [k, v] = next.entries().next().value; next.delete(k); try { await db.doc(`data/users/${id}/${k}`).set({ json: JSON.stringify(v), ts: v.ts }); } catch { /* queda en este dispositivo */ } }
      busy = false;
    };
    const s = await db.collection(`data/users/${id}`).get(), all = store.get('songs') || {};
    for (const d of s.docs) { const v = d.data(); try { if (!all[d.id] || all[d.id].ts < v.ts) all[d.id] = JSON.parse(v.json); } catch { /* dato ilegible */ } }
    store.set('songs', all); cloud = { put, del: k => db.doc(`data/users/${id}/${k}`).delete().catch(() => {}) };
    if (!inStudio) home();
  })().catch(() => {});
  let tT; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tT); tT = setTimeout(() => ($('toast').hidden = true), 3200); };

  // ---------- Entrada e inicio ----------
  const EASE = 'cubic-bezier(.22,.9,.24,1)', anim = (el, k, ms, o = {}) => el.animate(k, { duration: calm.matches ? 1 : ms, easing: EASE, fill: 'both', ...o }).finished;
  const secs = p => p.song.reduce((s, x) => s + x.bars, 0) * 240 / p.bpm, mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  function home() {
    const all = Object.values(store.get('songs') || {}).filter(p => p?.tr && D.STYLES[p.style]).sort((a, b) => b.ts - a.ts), n = LB.total.toLocaleString('es', { useGrouping: 'always' });
    $('stats').textContent = (all.length ? `${all.length} ${all.length === 1 ? 'canción' : 'canciones'}, ` : '') + n + ' sonidos';
    $('new').innerHTML = Object.entries(D.STYLES).map(([k, s]) => `<div class="tile"><button data-new="${k}"><span class="art">${A.cover({ style: k })}</span><b>${s.n}</b><small>${s.bpm} BPM</small></button></div>`).join('');
    $('songs').innerHTML = all.map(p => `<div class="tile"><button data-open="${esc(p.id)}"><span class="art">${A.cover(p)}</span><b>${esc(p.name)}</b><small>${D.STYLES[p.style].n}, ${mmss(secs(p))}</small></button><button class="more" data-more="${esc(p.id)}" aria-label="Opciones de ${esc(p.name)}">${I.dots}</button></div>`).join('') || '<p class="empty">Todavía no hay nada. Elige un estilo arriba y ya estará sonando. Se guarda solo.</p>';
  }
  let entered = false;
  async function unlock() { // zoom hacia dentro del vinilo; las portadas llegan desde el frente
    if (entered) return; entered = true; $('home').inert = false; E.wake();
    const lock = $('lock');
    anim(q('.tip'), { opacity: [1, 0] }, 160);
    anim(q('.disc'), { transform: ['scale(1)', 'scale(7)'] }, 760, { easing: 'cubic-bezier(.6,0,.3,1)' });
    anim(lock, { opacity: [1, 1, 0] }, 620, { easing: 'ease-in' }).then(() => lock.remove());
    anim($('home'), { transform: ['scale(.86)', 'scale(1)'] }, 900, { delay: 190 }).then(() => ($('home').style.transform = ''));
    const w = innerWidth / 2, h = innerHeight / 2;
    qa('.tile, .who').forEach(el => {
      const r = el.getBoundingClientRect(), x = r.x + r.width / 2 - w, y = r.y + r.height / 2 - h, far = Math.hypot(x, y) / Math.hypot(w, h);
      anim(el, { transform: [`translate(${x * 1.3}px,${y * 1.3}px) scale(2.3)`, 'none'], opacity: [0, 1, 1] }, 820, { delay: 210 + far * 170 }).then(() => el.getAnimations().forEach(a => a.cancel()));
    });
  }
  $('lock').onclick = unlock; let ty = 0;
  $('lock').addEventListener('touchstart', e => (ty = e.touches[0].clientY), { passive: true }); $('lock').addEventListener('touchend', e => { if (ty - e.changedTouches[0].clientY > 40) unlock(); });

  // La portada crece hasta ser el estudio, y al volver encoge hasta su sitio
  async function zoom(tile, p, into) {
    const r = (q('.art', tile || document.body) || $('home')).getBoundingClientRect(), S = $('studio'), H = $('home'), f = document.createElement('div');
    f.id = 'flyer'; f.innerHTML = A.cover(p); document.body.append(f);
    const small = `translate(${r.x}px,${r.y}px) scale(${r.width / innerWidth},${r.height / innerHeight})`, T = [small, 'none'], rad = [`${10 * innerWidth / r.width}px / ${10 * innerHeight / r.height}px`, '0px'], ms = 520;
    H.style.transformOrigin = `${r.x + r.width / 2}px ${r.y + r.height / 2 + H.scrollTop}px`;
    const d = into ? x => x : x => [...x].reverse();
    S.hidden = false; H.hidden = false;
    await Promise.all([
      anim(f, { transform: d(T), borderRadius: d(rad) }, ms), anim(f, { opacity: into ? [1, 1, 0, 0] : [0, 0, 1, 1] }, ms, { easing: 'linear' }),
      anim(S, { transform: d(T), borderRadius: d(rad) }, ms), anim(H, { transform: d(['scale(1)', 'scale(1.45)']), opacity: d([1, 0]) }, ms),
    ]);
    f.remove(); for (const x of [S, H]) x.getAnimations().forEach(a => a.cancel());
    S.hidden = !into; H.hidden = into; H.inert = into;
  }
  let moving = false;
  async function open(p, tile, fresh) {
    if (moving) return; moving = true; undo = []; redo = []; setP(p); dirty = !!fresh; inStudio = true;
    sel = Math.max(0, P.song.findIndex(s => s.t === 'drop')); cycle = true; cur = 'bass'; page = 0; lastSec = -1; point(); LB.ensure(P);
    $('studio').hidden = false; fit(); render(); $('scroll').scrollLeft = startOf(sel) * pb - 40; if (fresh) save();
    await zoom(tile, P, true); moving = false; if (fresh) play();
  }
  async function leave() {
    if (moving) return; moving = true; if (L.playing) stop(); closeLib(); $('pop').hidden = true; flush(); inStudio = false; $('home').hidden = false; home();
    await zoom(q(`[data-open="${CSS.escape(P.id)}"]`), P, false); moving = false;
  }
  $('home').addEventListener('click', e => {
    const b = e.target.closest('button'), m = q('.menu'); m?.remove(); if (!b) return; const all = store.get('songs') || {}, d = b.dataset;
    if (d.new) open(D.create(d.new, { name: freeName(D.STYLES[d.new].n, all) }), b, true);
    if (d.open) open(all[d.open], b);
    if (d.more && !(m && m.dataset.id === d.more)) b.insertAdjacentHTML('afterend', `<div class="menu" data-id="${esc(d.more)}"><button data-dup="${esc(d.more)}">Duplicar</button><button data-del="${esc(d.more)}">Borrar</button></div>`);
    if (d.dup) { const c = JSON.parse(JSON.stringify(all[d.dup])); c.id = Math.random().toString(36).slice(2, 10); c.name += ' copia'; c.ts = Date.now(); all[c.id] = c; store.set('songs', all); cloud?.put(c); home(); }
    if (d.del) { const gone = all[d.del]; delete all[d.del]; store.set('songs', all); cloud?.del(d.del); home(); toast(`«${gone.name}» borrada.`); }
  });
  const freeName = (n, all) => { const s = new Set(Object.values(all).map(p => p.name)); let i = 1; while (s.has(`${n} ${i}`)) i++; return `${n} ${i}`; };
  $('back').onclick = leave;

  // ---------- Línea de tiempo ----------
  const total = () => P.song.reduce((s, x) => s + x.bars, 0), startOf = i => P.song.slice(0, i).reduce((s, x) => s + x.bars, 0);
  let pb = 10; function fit() { pb = Math.max(narrow.matches ? 9 : 7, ($('scroll').clientWidth - 40) / total()); $('time').style.setProperty('--pb', pb + 'px'); $('time').style.setProperty('--bars', total()); }
  function mini(t) { // lo que de verdad toca la pista, en miniatura
    const T = P.tr[t]; let s = '';
    if (t === 'kick') (T.pat.K || []).forEach((v, i) => { if (v) s += `<rect x="${i * 10 + 1}" y="${20 - 18 * v}" width="7" height="${36 * v}"/>`; });
    else if (t === 'rhythm') D.INFO.rhythm.rows.forEach(([k], r) => (T.pat[k] || []).forEach((v, i) => { if (v) s += `<rect x="${i * 10 + 1}" y="${r * 5 + .5}" width="7" height="4" opacity="${.4 + v * .6}"/>`; }));
    else { const top = t === 'chords' ? 1 : t === 'bass' ? 5 : D.INFO[t].rows; for (const n of T.notes) for (const y of t === 'chords' ? [3, 13, 23, 33] : [(top - 1 - n.r) * 35 / (top - 1) + .5]) s += `<rect x="${n.s * 10 + .8}" y="${y}" width="${n.l * 10 - 2}" height="4.4"/>`; }
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 40" preserveAspectRatio="none" fill="#000" fill-opacity=".72">${s}</svg>`)}")`;
  }
  const soundOf = t => { const T = P.tr[t]; return t === 'kick' && T.smp?.K ? LB.name(T.smp.K) : LB.name(T.snd, t); };
  function timeline() {
    const S = P.song, N = total(), at = S.map((_, i) => startOf(i)), px = i => `left:calc(${at[i]} * var(--pb));width:calc(${S[i].bars} * var(--pb) - 1px)`;
    let r = ''; const stepB = pb * 4 > 34 ? 4 : pb * 8 > 34 ? 8 : 16; for (let b = 0; b < N; b += stepB) r += `<span style="left:calc(${b} * var(--pb))">${b + 1}</span>`;
    $('time').innerHTML = `<div class="ruler"><div class="cy" style="${px(sel)}"></div>${r}</div>
      <div class="secs">${S.map((s, i) => `<button data-sec="${i}" style="${px(i)}" aria-pressed="${i === sel}">${D.SEC[s.t]}</button>`).join('')}<button class="add" data-add style="left:calc(${N} * var(--pb) + 4px)" aria-label="Añadir sección">+</button></div>
      ${D.TR.map(t => `<div class="lane${t === cur ? ' sel' : ''}${P.tr[t].on && (!P.solo || P.solo === t) ? '' : ' off'}" data-t="${t}" style='--img:${mini(t)}'>${S.map((s, i) => `<button class="rg${s.on[t] ? ' on' : ''}${i === sel ? ' cur' : ''}" data-i="${i}" data-n="${esc(soundOf(t))}" style="--c:var(--${t});${px(i)}" aria-pressed="${!!s.on[t]}" aria-label="${NM(t)} en ${D.SEC[s.t]}, compás ${at[i] + 1}"></button>`).join('')}</div>`).join('')}<div id="head"></div>`;
    $('heads').innerHTML = D.TR.map(t => `<div class="hd${t === cur ? ' sel' : ''}${P.tr[t].on ? '' : ' off'}" data-t="${t}" style="--c:var(--${t})"><button class="ic" aria-label="Elegir ${NM(t)}">${A.icon(t)}</button><button class="nm" tabindex="-1"><b>${NM(t)}</b><small>${esc(soundOf(t))}</small></button><button class="mute" data-mute aria-pressed="${!P.tr[t].on}" aria-label="Silenciar ${NM(t)}" title="Silenciar">M</button></div>`).join('')
      + `<div class="hd master${cur === 'master' ? ' sel' : ''}" data-t="master" style="--c:var(--master)"><button class="ic" aria-label="Elegir Máster">${A.icon('master')}</button><button class="nm" tabindex="-1"><b>Máster</b></button></div>`;
    head(lastPos);
  }
  $('heads').addEventListener('click', e => { const h = e.target.closest('.hd'); if (!h) return; const t = h.dataset.t; if (e.target.closest('[data-mute]')) return edit(() => (P.tr[t].on = !P.tr[t].on)); pickTrack(t); });
  function pickTrack(t) { cur = t; page = 0; render(); if (!$('lib').hidden) t === 'master' ? closeLib() : openLib(); }
  // Tocar una región la elige; tocar la elegida la apaga; tocar un hueco la enciende
  $('time').addEventListener('click', e => {
    const b = e.target.closest('button'), ln = e.target.closest('.lane'); if (e.target.closest('.ruler')) return seek(e);
    if (!b) return ln && pickTrack(ln.dataset.t);
    if (b.dataset.add != null) return edit(() => { P.song.push(D.section('drop', 8)); sel = P.song.length - 1; point(); fit(); });
    if (b.dataset.sec) { const i = +b.dataset.sec, again = i === sel; choose(i); return again ? popover() : ($('pop').hidden = true); }
    const i = +b.dataset.i, t = ln.dataset.t, on = P.song[i].on[t], T = P.tr[t];
    if (on && T.on && (cur !== t || sel !== i)) { cur = t; page = 0; choose(i); return; }
    edit(() => { cur = t; if (!T.on) { T.on = true; P.song[i].on[t] = true; } else P.song[i].on[t] = !on; });
  });
  function choose(i) { sel = i; point(); if (L.playing && !cycle) L.jump = i; render(); if (!L.playing) head(startOf(i)); }
  function seek(e) { const x = (e.clientX - $('time').getBoundingClientRect().left) / pb; let i = P.song.findIndex((s, k) => x < startOf(k) + s.bars); if (i < 0) i = P.song.length - 1; choose(i); }
  function popover() {
    const s = P.song[sel], b = q(`[data-sec="${sel}"]`).getBoundingClientRect(), p = $('pop'), sr = $('studio').getBoundingClientRect(); p.hidden = false;
    p.innerHTML = `<div class="seg wrap">${Object.entries(D.SEC).map(([k, v]) => `<button data-ty="${k}" aria-pressed="${k === s.t}">${v}</button>`).join('')}</div><div class="seg">${[4, 8, 16, 32].map(n => `<button style="flex:1" data-bars="${n}" aria-pressed="${n === s.bars}">${n}</button>`).join('')}</div>
      <div class="r"><button class="txt" data-mv="-1" aria-label="Mover antes">${I.prev}</button><button class="txt" data-mv="1" aria-label="Mover después">${I.next}</button><button class="txt" data-dup>Duplicar</button><button class="txt" data-del>Borrar</button></div><button class="txt" data-club>${total() > 100 ? 'Montar versión corta' : 'Montar versión club'}</button>`;
    p.style.left = Math.max(8, Math.min(innerWidth - 262, b.left - sr.left)) + 'px'; p.style.top = b.bottom - sr.top + 8 + 'px';
  }
  $('pop').addEventListener('click', e => {
    const d = e.target.closest('button')?.dataset, S = P.song; if (!d) return; if ('del' in d && S.length < 2) return toast('Tiene que quedar al menos una sección.');
    edit(() => {
      if (d.ty) S[sel] = D.section(d.ty, S[sel].bars); if (d.bars) S[sel].bars = +d.bars; if ('dup' in d) S.splice(++sel, 0, JSON.parse(JSON.stringify(S[sel - 1]))); if ('del' in d) S.splice(sel, 1);
      if (d.mv) { const j = sel + +d.mv; if (S[j]) { [S[sel], S[j]] = [S[j], S[sel]]; sel = j; } }
      if ('club' in d) { P.song = D.song(total() > 100 ? 'corta' : 'club'); sel = P.song.findIndex(s => s.t === 'drop'); }
      sel = Math.min(sel, P.song.length - 1); point(); fit();
    });
    'del' in d || 'club' in d ? ($('pop').hidden = true) : popover();
  });
  addEventListener('pointerdown', e => { if (!$('pop').hidden && !e.target.closest('#pop, .secs')) $('pop').hidden = true; });

  // ---------- Panel de la pista ----------
  const KN = { // [nombre, leer, escribir]
    vol: ['Volumen', T => T.vol / 1.2, (T, v) => (T.vol = v * 1.2)], tone: ['Brillo', T => T.tone, (T, v) => (T.tone = v)], space: ['Eco', T => T.space, (T, v) => (T.space = v)],
    filter: ['Filtro', () => (P.mac.filter + 1) / 2, (_, v) => (P.mac.filter = Math.abs(v - .5) < .025 ? 0 : v * 2 - 1)], room: ['Espacio', () => P.mac.space, (_, v) => (P.mac.space = v)], punch: ['Pegada', () => P.mac.punch, (_, v) => (P.mac.punch = v)], swing: ['Swing', () => (P.swing - .5) / .16, (_, v) => (P.swing = .5 + v * .16)],
  };
  const arc = (a, b) => { const p = v => { const w = (v * 270 - 225) * Math.PI / 180; return `${(32 + 25 * Math.cos(w)).toFixed(2)} ${(32 + 25 * Math.sin(w)).toFixed(2)}`; }; return Math.abs(a - b) < .004 ? '' : `M${p(Math.min(a, b))}A25 25 0 ${Math.abs(a - b) * 270 > 180 ? 1 : 0} 1 ${p(Math.max(a, b))}`; };
  const knobArt = (k, v) => `<svg viewBox="0 0 64 64"><path d="${arc(0, 1)}" stroke="#131416"/><path d="${arc(k === 'filter' ? .5 : 0, v)}" stroke="var(--c)"/><circle cx="32" cy="32" r="18" fill="#494a50" stroke="#1b1c1e" stroke-width="1.5"/><path d="M32 18v8" stroke="#fff" stroke-width="3" transform="rotate(${v * 270 - 135} 32 32)"/></svg>`;
  const knob = k => { const v = KN[k][1](P.tr[cur]); return `<div class="knob" data-k="${k}" id="k-${k}" role="slider" tabindex="0" aria-label="${KN[k][0]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v * 100)}">${knobArt(k, v)}<span>${KN[k][0]}</span></div>`; };
  function turn(el, v) { const k = el.dataset.k; v = Math.max(0, Math.min(1, v)); KN[k][2](P.tr[cur], v); v = KN[k][1](P.tr[cur]); el.firstChild.outerHTML = knobArt(k, v); el.setAttribute('aria-valuenow', Math.round(v * 100)); L.G?.set(P); save(); }
  let kd = null;
  $('panel').addEventListener('pointerdown', e => { const k = e.target.closest('.knob'); if (!k) return; e.preventDefault(); k.focus({ preventScroll: true }); k.setPointerCapture(e.pointerId); mark(); $('undo').disabled = false; kd = { k, y: e.clientY, x: e.clientX, v: KN[k.dataset.k][1](P.tr[cur]) }; });
  $('panel').addEventListener('pointermove', e => { if (kd) turn(kd.k, kd.v + (kd.y - e.clientY + (e.clientX - kd.x) * .5) / 170); });
  for (const x of ['pointerup', 'pointercancel']) $('panel').addEventListener(x, () => (kd = null));
  $('panel').addEventListener('dblclick', e => { const k = e.target.closest('.knob'); if (k) { mark(); turn(k, { vol: .667, tone: .75, filter: .5 }[k.dataset.k] ?? .5); } });
  $('panel').addEventListener('keydown', e => { const k = e.target.closest('.knob'), d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (k && d) { e.preventDefault(); e.stopPropagation(); mark(); turn(k, KN[k.dataset.k][1](P.tr[cur]) + d * .04); } });

  function panel() {
    const p = $('panel'), t = cur; p.style.setProperty('--c', `var(--${t})`);
    if (t === 'master') { p.innerHTML = `<div class="mast">${['filter', 'room', 'punch', 'swing'].map(knob).join('')}</div>`; return; }
    const T = P.tr[t], drum = kind(t) === 'smp', n = narrow.matches ? 16 : 32, off = narrow.matches ? page * 16 : 0;
    const where = LB.catalog(t, t === 'rhythm' ? rowSel : null).find(c => c.items.some(x => x[0] === (T.smp?.K && t === 'kick' ? T.smp.K : T.snd)))?.n || (T.snd === 'mio' ? 'Tu audio' : 'Kit');
    let h = `<div class="inst"><div class="plate"><button data-a="prev" aria-label="Sonido anterior">${I.prev}</button><button class="open" data-a="lib" title="Abrir biblioteca"><b>${esc(soundOf(t))}</b><small>${where}</small></button><button data-a="next" aria-label="Sonido siguiente">${I.next}</button></div>
      <div class="knobs">${(t === 'kick' ? ['vol'] : t === 'bass' ? ['vol', 'tone'] : ['vol', 'tone', 'space']).map(knob).join('')}</div>
      <div class="pair"><button class="txt go" data-a="idea">Otra idea</button><button class="txt" data-a="lock" aria-pressed="${!!T.lock}" aria-label="Fijar pista" title="Fijar: Sorpréndeme no la toca">${I.lock}</button></div></div>`;
    h += `<div class="edit"><div class="tools"><span>${t === 'rhythm' ? 'Toca un nombre para cambiar su sonido' : drum ? 'Toca para poner o quitar golpes' : 'Toca para poner, arrastra para alargar'}</span>
      <button class="txt mutem" data-a="mute" aria-pressed="${!T.on}">Silenciar</button>${n === 16 ? `<div class="seg">${[1, 2].map(i => `<button data-a="page" data-i="${i - 1}" aria-pressed="${page === i - 1}">Compás ${i}</button>`).join('')}</div>` : ''}
      ${!drum && T.snd[1] === ':' && T.snd[0] !== 'o' ? `<div class="seg"><button data-a="short" aria-pressed="${!T.long}">Corto</button><button data-a="long" aria-pressed="${!!T.long}">Largo</button></div>` : ''}
      ${t === 'chords' ? `<button class="txt" data-a="rich" aria-pressed="${P.rich}">Jazzy</button><button class="txt" data-a="prog">Otros acordes</button>` : ''}${t === 'vox' ? '<button class="txt" data-a="upload">Subir audio</button>' : ''}
      <button class="txt" data-a="solo" aria-pressed="${P.solo === t}">Solo</button><button class="txt" data-a="clear">Vaciar</button></div>`;
    if (t === 'chords') h += `<div class="prog">${P.chords.map((d, i) => `<select id="ch-${i}" data-ch="${i}" aria-label="Acorde del compás ${i + 1}">${D.DEG.map(x => `<option value="${x}"${x === d ? ' selected' : ''}>${D.chordName(P, x)}</option>`).join('')}</select>`).join('')}</div>`;
    const cell = (r, s, c, lab) => `<button class="c${s % 8 < 4 ? '' : ' q'}${s % 4 ? '' : ' b'} ${c}" data-r="${r}" data-s="${s}" aria-label="${lab}, paso ${s + 1}" aria-pressed="${/on|hold/.test(c)}"></button>`;
    h += `<div class="grid${t === 'kick' || t === 'chords' ? ' slim' : ''}" style="--n:${n}">`;
    if (drum) D.INFO[t].rows.forEach(([k, lab]) => { const own = T.smp?.[k]; h += t === 'kick' ? `<span class="rl">${lab}</span>` : `<button class="rl" data-row="${k}" title="${esc(own ? LB.name(own) : 'Sonido del kit')}">${esc(own ? LB.name(own) : lab)}</button>`; for (let s = off; s < off + n; s++) { const v = T.pat[k]?.[s] || 0; h += cell(k, s, v ? (v < .6 ? 'on one soft' : 'on one') : '', lab); } });
    else {
      const rows = D.INFO[t].rows, R = Array.isArray(rows) ? rows : Array.from({ length: rows }, (_, i) => D.noteName(P, D.leadMidi(P, i)));
      for (let r = R.length - 1; r >= 0; r--) { h += `<span class="rl">${R[r]}</span>`; for (let s = off; s < off + n; s++) { const x = T.notes.find(x => x.r === r && s >= x.s && s < x.s + x.l); h += cell(r, s, x ? (x.s === s ? (x.l === 1 ? 'on one' : 'on') : s === x.s + x.l - 1 ? 'hold end' : 'hold') : '', R[r]); } }
    }
    p.innerHTML = h + '</div></div>';
  }
  function render() {
    const f = document.activeElement?.id;
    if (document.activeElement !== $('name')) $('name').value = P.name; if (document.activeElement !== $('bpm')) $('bpm').value = P.bpm; $('key').value = P.key; $('undo').disabled = !undo.length;
    $('cycle').setAttribute('aria-pressed', cycle); $('studio').classList.toggle('cycling', cycle); if (!L.playing) $('where').textContent = D.SEC[P.song[sel].t];
    timeline(); panel(); if (!$('lib').hidden) list(false); if (f && document.activeElement?.id !== f) $(f)?.focus?.({ preventScroll: true });
  }

  // ---------- Sonidos ----------
  const demo = (t, k) => { if (!L.playing) E.audition(t === 'kick' ? { t, d: 'K' } : t === 'rhythm' ? { t, d: k || 'c' } : { t, r: 2, l: 6, midi: t === 'chords' ? D.voicings(P)[0] : [t === 'bass' ? D.bassMidi(P, P.chords[0], 0) : D.leadMidi(P, 3)] }); };
  const usedId = () => { const T = P.tr[cur]; return cur === 'rhythm' ? T.smp?.[rowSel] || T.snd : cur === 'kick' ? T.smp?.K || T.snd : T.snd; };
  let want = 0;
  async function use(id) { // suena en cuanto termina de cargar; si eliges otro antes, gana el último
    const t = cur, k = t === 'kick' ? 'K' : rowSel, me = ++want; if (!await LB.load(id)) return toast('No se ha podido cargar ese sonido. Comprueba la conexión.');
    if (id[0] === 'w') await LB.load('w:0'); if (me !== want) return;
    edit(() => { const T = P.tr[t]; if (kind(t) === 'smp') { if (id[1] === ':') (T.smp ||= {})[k] = id; else { T.snd = id; T.smp = {}; } } else { T.snd = id; if (LB.sustained(id)) T.long = true; else if (id[1] === ':' && T.long == null) T.long = t === 'vox'; } });
    demo(t, k);
  }
  function step(d) { const c = LB.catalog(cur, cur === 'rhythm' ? rowSel : null), id = usedId(), g = c.find(g => g.items.some(x => x[0] === id)) || c[0], i = g.items.findIndex(x => x[0] === id); use(g.items[(i + d + g.items.length) % g.items.length][0]); }
  let lc = 0, items = [];
  const RH = 36;
  function openLib(row) {
    if (row) rowSel = row; $('lib').hidden = false; $('lib-q').value = ''; const c = LB.catalog(cur, cur === 'rhythm' ? rowSel : null), id = usedId(); lc = Math.max(0, c.findIndex(g => g.items.some(x => x[0] === id))); list(true);
  }
  function closeLib() { $('lib').hidden = true; }
  function list(reset) {
    const c = LB.catalog(cur, cur === 'rhythm' ? rowSel : null), s = $('lib-q').value.trim().toLowerCase(), norm = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); let h = '', last = '';
    $('lib-t').textContent = NM(cur); $('lib-r').innerHTML = cur === 'rhythm' ? D.INFO.rhythm.rows.map(([k, n]) => `<button data-row="${k}" aria-pressed="${k === rowSel}">${n}</button>`).reverse().join('') : '';
    c.forEach((g, i) => { if (g.h !== last) h += `<h3>${last = g.h}</h3>`; h += `<button data-c="${i}" aria-pressed="${!s && i === lc}">${g.n}<small>${g.items.length}</small></button>`; });
    const st = $('lib-c').scrollTop; $('lib-c').innerHTML = h; $('lib-c').scrollTop = st;
    items = s ? c.flatMap(g => g.items.filter(x => norm(x[1] + ' ' + g.n).includes(norm(s)))) : c[lc].items; const l = $('lib-l');
    if (reset) { const i = items.findIndex(x => x[0] === usedId()); l.scrollTop = 0; rows(); l.scrollTop = Math.max(0, i * RH - 120); q('#lib-c [aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); }
    rows();
  }
  function rows() { // solo dibuja lo visible: hay carpetas con miles
    const l = $('lib-l'), a = Math.max(0, Math.floor(l.scrollTop / RH) - 4), id = usedId();
    l.innerHTML = `<div style="height:${items.length * RH + 12}px">${items.slice(a, a + Math.ceil(l.clientHeight / RH) + 10).map((x, i) => `<button tabindex="-1" role="option" data-id="${x[0]}" style="top:${(a + i) * RH + 5}px" aria-selected="${x[0] === id}">${esc(x[1])}</button>`).join('')}</div>`;
    if (!items.length) l.innerHTML = '<p style="padding:0 16px;color:var(--soft)">Nada con ese nombre.</p>';
  }
  $('lib-l').addEventListener('scroll', rows); $('lib-q').oninput = () => { $('lib-l').scrollTop = 0; list(false); }; $('lib-x').onclick = closeLib;
  $('lib-l').addEventListener('click', e => { const id = e.target.dataset.id; if (id) use(id); });
  $('lib-l').addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const i = Math.max(0, Math.min(items.length - 1, items.findIndex(x => x[0] === usedId()) + d)); if (!items[i]) return; use(items[i][0]); const l = $('lib-l'); if (i * RH < l.scrollTop) l.scrollTop = i * RH; if (i * RH + RH > l.scrollTop + l.clientHeight) l.scrollTop = i * RH - l.clientHeight + RH * 1.5; });
  $('lib-c').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; lc = +b.dataset.c; $('lib-q').value = ''; $('lib-l').scrollTop = 0; list(false); });
  $('lib-r').addEventListener('click', e => { const r = e.target.dataset.row; if (r) openLib(r); });

  $('panel').addEventListener('click', e => {
    const r = e.target.closest('[data-row]'); if (r) return openLib(r.dataset.row);
    const b = e.target.closest('[data-a]'); if (!b) return; const t = cur, T = P.tr[t], a = b.dataset.a;
    if (a === 'lib') return $('lib').hidden ? openLib() : closeLib();
    if (a === 'prev' || a === 'next') return step(a === 'next' ? 1 : -1);
    if (a === 'page') { page = +b.dataset.i; return panel(); }
    if (a === 'solo') { P.solo = P.solo === t ? null : t; return render(); }
    if (a === 'upload') return $('file').click();
    edit(() => {
      if (a === 'lock') T.lock = !T.lock; if (a === 'mute') T.on = !T.on; if (a === 'idea') { D.idea(P, t); T.on = true; }
      if (a === 'short' || a === 'long') T.long = a === 'long'; if (a === 'clear') { if (T.pat) T.pat = {}; else T.notes = []; }
      if (a === 'rich') P.rich = !P.rich; if (a === 'prog') { const n = T.notes, i = T.i; D.idea(P, t); T.notes = n; T.i = i; }
    });
  });
  $('panel').addEventListener('change', e => { const i = e.target.dataset.ch; if (i != null) { edit(() => (P.chords[i] = +e.target.value)); if (!L.playing) E.audition({ t: 'chords', midi: D.voicings(P)[i], l: 6 }); } });

  // Rejilla: pintar golpes, poner y alargar notas
  let drag = null;
  const fits = (T, s, r) => T.notes.find(n => s >= n.s && s < n.s + n.l && (r == null || n.r === r));
  function put(t, r, s) { const T = P.tr[t], c = fits(T, s); if (c) { if (c.s === s) T.notes.splice(T.notes.indexOf(c), 1); else c.l = s - c.s; } const n = { s, l: 1, r }; T.notes.push(n); return n; }
  function cellDown(b) {
    const t = cur, T = P.tr[t], s = +b.dataset.s; mark();
    if (T.pat) { const k = b.dataset.r, row = T.pat[k] ||= Array(32).fill(0), v = row[s] ? 0 : .85; row[s] = v; drag = { t, k, v }; if (v) demo(t, k); }
    else {
      const r = +b.dataset.r, n = fits(T, s, r);
      if (n) { T.notes.splice(T.notes.indexOf(n), 1); drag = null; }
      else { drag = { t, n: put(t, r, s) }; if (!L.playing) E.audition({ t, r, midi: t === 'chords' ? D.voicings(P)[0] : [t === 'bass' ? D.bassMidi(P, P.chords[0], r) : D.leadMidi(P, r)] }); }
    }
    changed();
  }
  $('panel').addEventListener('pointerdown', e => { const b = e.target.closest('.grid .c'); if (!b || e.button) return; e.preventDefault(); cellDown(b); });
  $('panel').addEventListener('click', e => { const b = e.target.closest('.grid .c'); if (b && e.detail === 0) { const { r, s } = b.dataset; cellDown(b); drag = null; q(`#panel .c[data-r="${r}"][data-s="${s}"]`)?.focus(); } });
  addEventListener('pointermove', e => {
    if (!drag) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.grid .c'); if (!b) return; const s = +b.dataset.s, T = P.tr[drag.t];
    if (drag.k) { if (b.dataset.r !== drag.k || !!T.pat[drag.k][s] === !!drag.v) return; T.pat[drag.k][s] = drag.v; }
    else { const n = drag.n, l = Math.max(1, s - n.s + 1); if (l === n.l) return; n.l = l; T.notes = T.notes.filter(x => x === n || x.s < n.s || x.s >= n.s + l); }
    changed();
  });
  for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => (drag = null));

  // ---------- Transporte ----------
  $('key').innerHTML = D.NOTES.map((n, i) => `<option value="${i}">${n} menor</option>`).join('');
  $('name').oninput = e => { dirty = true; P.name = e.target.value || 'Sin título'; save(); };
  for (const id of ['name', 'bpm']) $(id).addEventListener('keydown', e => e.key === 'Enter' && e.target.blur());
  $('bpm').onchange = e => { const v = Math.max(100, Math.min(150, Math.round(+e.target.value) || P.bpm)); e.target.value = v; edit(() => (P.bpm = v)); };
  $('key').onchange = e => edit(() => (P.key = +e.target.value));
  $('undo').onclick = () => swap(undo, redo);
  $('surprise').onclick = () => { edit(() => { for (const t of D.TR) if (!P.tr[t].lock) { const c = P.chords, on = P.tr[t].on; D.idea(P, t); P.tr[t].on = on; if (t === 'chords' && P.tr.bass.lock) P.chords = c; } }); if (!L.playing) play(); };
  function play() { point(); L.want = cycle ? 'loop' : 'song'; E.start(sel); follow = true; ui(); }
  function stop() { E.stop(); ui(); head(startOf(sel)); }
  function ui() { document.body.classList.toggle('playing', L.playing); $('play').setAttribute('aria-label', L.playing ? 'Parar' : 'Reproducir'); if (!L.playing) { seg = null; qa('.now').forEach(x => x.classList.remove('now')); } }
  L.onstop = ui;
  $('play').onclick = () => (L.playing ? stop() : play());
  $('rew').onclick = () => { sel = 0; point(); if (L.playing && !cycle) L.jump = 0; render(); $('scroll').scrollLeft = 0; if (!L.playing) head(0); };
  $('cycle').onclick = () => { cycle = !cycle; L.want = cycle ? 'loop' : 'song'; if (L.playing && !cycle) L.jump = sel; render(); };
  addEventListener('pointerup', e => { const b = e.target.closest?.('button'); if (b) setTimeout(() => document.activeElement === b && b.blur()); });
  addEventListener('keydown', e => {
    if (!entered) { if (!e.metaKey && !e.ctrlKey && e.key !== 'Tab') { e.preventDefault(); unlock(); } return; }
    if (!inStudio || q('dialog[open]') || /^(text|number|search)$/.test(e.target.type) || e.target.tagName === 'SELECT') { if (e.key === 'Escape' && inStudio) closeLib(); return; }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? swap(redo, undo) : swap(undo, redo); return; } if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('play').click(); }
    if (e.key === 'c') $('cycle').click(); if (e.key === 'Escape') { closeLib(); $('pop').hidden = true; }
    const t = D.TR[+e.key - 1]; if (t) edit(() => (P.tr[t].on = !P.tr[t].on));
    const m = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (m) { e.preventDefault(); const l = [...D.TR, 'master']; pickTrack(l[(l.indexOf(cur) + m + l.length) % l.length]); }
  });
  const relay = () => { if (inStudio) { fit(); render(); } }; addEventListener('resize', relay);

  // Cabezal continuo, siguiendo el reloj de audio
  let seg = null, lastPos = 0, lastSec = -1, follow = true;
  function head(b) { lastPos = b; const h = $('head'); if (h) h.style.transform = `translateX(${b * pb}px)`; }
  $('scroll').addEventListener('wheel', () => (follow = false), { passive: true });
  function frame() {
    requestAnimationFrame(frame); if (!L.playing || !L.ctx) return; const now = L.ctx.currentTime - (L.ctx.outputLatency || 0); let nu = false;
    while (L.vis.length && L.vis[0].t <= now) { seg = L.vis.shift(); nu = true; } if (!seg) return;
    const i = seg.sec < 0 ? Math.min(sel, P.song.length - 1) : seg.sec, S = P.song[i]; if (!S) return;
    const b = startOf(i) + seg.bar % S.bars + (seg.step + Math.min(1, (now - seg.t) / seg.d)) / 16; head(b);
    if (!nu) return; $('pos').textContent = `${Math.floor(b) + 1}.${(seg.step >> 2) + 1}`; if (i !== lastSec) { lastSec = i; $('where').textContent = D.SEC[S.t]; }
    const sc = $('scroll'), x = b * pb; if (follow && (x > sc.scrollLeft + sc.clientWidth - 30 || x < sc.scrollLeft)) sc.scrollLeft = Math.max(0, x - 40);
    const s = (seg.bar % 2) * 16 + seg.step; qa('#panel .now').forEach(x => x.classList.remove('now')); qa(`#panel .c[data-s="${s}"].on`).forEach(x => x.classList.add('now')); q(`#ch-${seg.bar % 4}`)?.classList.add('now');
  }
  frame();

  // ---------- Tu propio audio ----------
  const idb = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open('yamvo', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onerror = no; r.onsuccess = () => { const q = fn(r.result.transaction('a', mode).objectStore('a')); q.onsuccess = () => ok(q.result); q.onerror = no; }; });
  $('file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const ab = await f.arrayBuffer(), keep = ab.slice(0); await E.setSample(ab); edit(() => { P.tr.vox.snd = 'mio'; P.tr.vox.on = true; }); toast('Tu audio ya suena troceado en la pista Voz.');
      try { await idb('readwrite', s => s.put(keep, 'vox')); } catch { /* solo esta sesión */ }
    } catch (x) { toast(x.message === 'long' ? 'Ese audio es muy largo. Sube un trozo de menos de un minuto.' : 'No puedo leer ese archivo. Prueba con WAV o MP3.'); }
  };
  (async () => { try { const ab = await idb('readonly', s => s.get('vox')); if (ab) await E.setSample(ab); } catch { /* sin sample guardado */ } })();

  // ---------- Exportar ----------
  const inClaude = !!window.claude?.use; let busy = false, ready = null;
  $('export').onclick = () => { const d = $('d-export'); d.showModal(); q('.close', d).onclick = () => d.close(); d.onclick = e => e.target === d && d.close(); };
  async function deliver() {
    const [name, blob] = ready;
    if (inClaude) { const d = await claude.use('downloads'); if (!d) throw new Error('nodl'); await d.save({ filename: name, data: blob }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
    $('ex-m').textContent = 'Listo: ' + name;
  }
  const failed = x => { $('ex-m').textContent = x.code === 'declined' ? 'No se ha guardado.' : x.message === 'nodl' ? 'Aquí no se pueden guardar archivos. Abre la página en claude.ai desde un navegador.' : 'No se ha podido guardar. Inténtalo otra vez.'; };
  $('ex-s').onclick = () => deliver().catch(failed);
  const lame = () => (window.lamejs ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/lame.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); }));
  qa('[data-ex]').forEach(b => (b.onclick = async () => {
    if (busy) return; busy = true; if (L.playing) stop();
    const k = b.dataset.ex, bar = p => ($('ex-b').value = p), msg = m => ($('ex-m').textContent = m), Q = JSON.parse(snap()), fn = (Q.name.replace(/[\\/:*?"<>|]/g, '').trim() || 'Yamvo') + ` ${Q.bpm} BPM`;
    qa('.opt').forEach(x => (x.disabled = true)); $('ex-p').hidden = false; $('ex-s').hidden = true; bar(0);
    try {
      if (!await LB.ensure(Q)) throw new Error('lib');
      if (k === 'stems') { msg('Grabando cada pista…'); ready = [fn + ' pistas.zip', await X.stems(Q, bar)]; }
      else {
        msg('Grabando la canción…'); const r = await X.master(Q, p => bar(p * (k === 'mp3' ? .5 : .95)));
        if (k === 'mp3') { msg('Convirtiendo a MP3…'); await lame(); ready = [fn + '.mp3', await X.mp3(r.chs, r.sr, p => bar(.5 + p / 2))]; }
        else { const w = X.wav(r.chs, r.sr); ready = inClaude ? [fn + '.zip', X.zip([[fn + '.wav', w]])] : [fn + '.wav', new Blob([w], { type: 'audio/wav' })]; }
      }
      bar(1); $('ex-s').hidden = false; await deliver();
    } catch (x) { if (ready && !$('ex-s').hidden) failed(x); else msg(x.message === 'lib' ? 'Falta por cargar algún sonido. Comprueba la conexión y prueba otra vez.' : 'No se ha podido grabar. Cierra otras pestañas y prueba otra vez.'); }
    busy = false; qa('.opt').forEach(x => (x.disabled = false));
  }));

  { const old = store.get('cur'), all = store.get('songs') || {}; if (old?.tr && old.ts && !all[old.id]) { all[old.id] = old; store.set('songs', all); } }
  home();
}
