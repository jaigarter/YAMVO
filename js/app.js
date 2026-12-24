/* Interfaz. Todo cambio pasa por edit(): se puede deshacer y se guarda solo. */
{
  const D = Y.data, E = Y.engine, L = E.live, X = Y.export, PR = Y.producer, MS = Y.mesa, LB = Y.lib, A = Y.art, $ = id => document.getElementById(id), q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('yamvo:' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('yamvo:' + k, JSON.stringify(v)); } catch { /* sin espacio o bloqueado */ } } };
  const narrow = matchMedia('(max-width: 860px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const I = {
    prev: '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>', dots: '<svg viewBox="0 0 24 24"><path class="f" d="M4 10.3h3.400v3.400H4zM10.3 10.3h3.400v3.400h-3.400zM16.600 10.3H20v3.400h-3.400z"/></svg>',
  };
  const K = t => P.tr[t]?.k || 'master', NM = t => (t === 'master' ? 'Máster' : P.tr[t].n || D.ROLE[P.tr[t].role || (LB.tune(P.tr[t].snd) && D.roleOf(P, t))] || D.INFO[K(t)].n), drumK = t => !!D.DRUM[K(t)];

  let P = D.create('vacio'), cur = 'master', sel = 0, cycle = true, page = 0, rowSel = 'c', undo = [], redo = [], dirty = false, inStudio = false, side = 0, rs = new Map(), fo = 'reg', ph = 0, puesto = false; // rs: regiones elegidas · fo: qué se está tocando (reg, sec, nota) · ph: dónde está el cabezal parado
  // Lo que se ve y se edita de una pista: la variante que suena en la región elegida, y de ella el trozo A, B, C o D
  const vk = t => { const R = MS.regs(P, sel, t), n = MS.startOf(P, sel), x = R.find(r => rs.has(`${t}|${r[0] + n}`)) || R[0], k = x?.[2] || ''; return MS.root(P, t)?.alt?.[k] ? k : ''; };
  const W = t => MS.body(P, t, vk(t)), smpOf = t => W(t).smp || P.tr[t].smp;
  function V(t, w) {
    if (P.tr[t].like && !P.tr[P.tr[t].like]) delete P.tr[t].like; const k = vk(t), T = w ? MS.own(P, t) : P.tr[t], B = w ? T.alt?.[k] || T : W(t), c = MS.CELL[side];
    if (w) { delete T.y; if (c && !B[c]) { const from = (c === 'd' && B.b) || B; B[c] = JSON.parse(JSON.stringify(from.pat ? { pat: from.pat } : { notes: from.notes })); } } return (c && B[c]) || B;
  }
  const point = () => { L.P = P; L.sel = sel; };
  point();

  // ---------- Cambios, deshacer y guardado ----------
  const snap = () => JSON.stringify(P);
  function mark() { undo.push(snap()); if (undo.length > 80) undo.shift(); redo = []; dirty = true; }
  function changed() { L.G?.set(P); LB.ensure(P); render(); save(); nivelar(); }
  function edit(fn) { mark(); said = null; fn(); changed(); }
  let said = null; // lo último que ha contado el productor
  function setP(p) { P = D.migrate(p); P.solo = null; if (P.nivel == null && !P.order.length) P.nivel = true; if (!P.tr[cur]) cur = P.order[0] || 'master'; sel = Math.max(0, Math.min(sel, P.song.length - 1)); ph = Math.min(ph, MS.total(P)); keepSel(); ns.clear(); point(); }
  function swap(from, to) { if (!from.length) return; to.push(snap()); setP(JSON.parse(from.pop())); dirty = true; said = null; changed(); }
  /* Volumen automático: cuando algo cambia, vuelve a escuchar lo nuevo y recoloca cada pista. Lo que muevas tú con el mando se queda donde lo dejes */
  let nT, niv = null; const nivelar = (ms = 1400) => { clearTimeout(nT); if (!inStudio || !P.nivel || P.order.length < 2) return; nT = setTimeout(nivela, ms); };
  function nivela() {
    if (niv || kd || drag || mv || hearing) return niv || nivelar(900); const me = P, id = P.id, L0 = P.order.join(); nT = 0;
    return (niv = PR.auto(P, null, () => P === me && P.id === id && P.order.join() === L0 && !kd).then(ch => { if (!ch || P !== me) return; L.G?.set(P); save(); if (!drag && !mv && P.tr[cur]) { const k = $('k-vol'); if (k) { const v = KN.vol[1](P.tr[cur]); k.firstChild.outerHTML = knobArt('vol', v); k.setAttribute('aria-valuenow', Math.round(v * 100)); } } }).catch(() => {}).finally(() => { niv = null; }));
  }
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
    store.set('songs', all); U.load(all._gusto); cloud = { put, del: k => db.doc(`data/users/${id}/${k}`).delete().catch(() => {}) };
    if (!inStudio) home();
  })().catch(() => {});
  let tT; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tT); tT = setTimeout(() => ($('toast').hidden = true), 3200); };

  // ---------- Entrada e inicio ----------
  const EASE = 'cubic-bezier(.22,.9,.24,1)', anim = (el, k, ms, o = {}) => el.animate(k, { duration: calm.matches ? 1 : ms, easing: EASE, fill: 'both', ...o }).finished;
  const secs = p => p.song.reduce((s, x) => s + x.bars, 0) * 240 / p.bpm, mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  function home() {
    const all = Object.values(store.get('songs') || {}).filter(p => p?.tr && p.song).sort((a, b) => b.ts - a.ts);
    doors(); $('stats').textContent = all.length ? `${all.length} ${all.length === 1 ? 'canción' : 'canciones'}` : 'Tu estudio';
    $('new').innerHTML = `<div class="tile blank"><button data-new="vacio"><span class="art">${A.cover({ style: 'vacio' })}</span><b>Proyecto vacío</b><small>Tú pones cada instrumento</small></button></div>` + Object.entries(D.SCENES).map(([k, s]) => `<div class="tile"><button data-new="${k}"><span class="art">${A.cover({ style: k })}</span><b>${s.n}</b><small>${s.d}</small></button></div>`).join('');
    $('songs').innerHTML = all.map(p => `<div class="tile"><button data-open="${esc(p.id)}"><span class="art">${A.cover(p)}</span><b>${esc(p.name)}</b><small>${p.by ? esc(p.by) + ', ' : ''}${mmss(secs(p))}, ${p.bpm} BPM</small></button><button class="more" data-more="${esc(p.id)}" aria-label="Opciones de ${esc(p.name)}">${I.dots}</button></div>`).join('') || '<p class="empty">Todavía no hay nada. Abre un proyecto vacío o entra en un sitio que ya esté sonando. Se guarda solo.</p>';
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
    const v = store.get('vuelve'), all = store.get('songs') || {}; if (v && Date.now() - v.ts < 12e4 && all[v.id]) { store.set('vuelve', null); setTimeout(async () => { await open(all[v.id]); hum = v.hum; openProd(); humUI('Ya tengo el micro. Dale a Grabar.'); }, 950); } // al dar permiso al micro la página se recarga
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
    if (moving) return; moving = true; undo = []; redo = []; cur = 'master'; setP(p); dirty = !!fresh; inStudio = true;
    zx = zy = 1; rs.clear(); fo = 'reg'; tec = false; gra = false; clip = clip?.ty === 'nota' ? clip : null; keysUI(); sel = Math.max(0, P.song.findIndex(s => s.t === 'drop')); ph = startOf(sel); cycle = true; cur = P.order.find(t => K(t) === 'bass') || P.order[0] || 'master'; page = 0; lastSec = -1; point(); LB.ensure(P);
    $('studio').hidden = false; fit(); render(); $('scroll').scrollLeft = startOf(sel) * pb - 40; if (fresh) save();
    await zoom(tile, P, true); moving = false; if (fresh && P.order.length) play(); if (fresh) nivelar(300);
  }
  async function leave() {
    if (moving) return; moving = true; if (L.playing) stop(); closeLib(); $('pop').hidden = true; flush(); inStudio = false; $('home').hidden = false; home();
    await zoom(q(`[data-open="${CSS.escape(P.id)}"]`), P, false); moving = false;
  }
  $('home').addEventListener('click', e => {
    const b = e.target.closest('button'), m = q('.menu'); m?.remove(); if (!b) return; const all = store.get('songs') || {}, d = b.dataset;
    if (d.new) open(D.create(d.new, { name: freeName(D.SCENES[d.new]?.n || 'Mi tema', all) }), b, true);
    if (d.open) open(all[d.open], b);
    if (d.more && !(m && m.dataset.id === d.more)) b.insertAdjacentHTML('afterend', `<div class="menu" data-id="${esc(d.more)}"><button data-dup="${esc(d.more)}">Duplicar</button><button data-del="${esc(d.more)}">Borrar</button></div>`);
    if (d.dup) { const c = JSON.parse(JSON.stringify(all[d.dup])); c.id = Math.random().toString(36).slice(2, 10); c.name += ' copia'; c.ts = Date.now(); all[c.id] = c; store.set('songs', all); cloud?.put(c); home(); }
    if (d.del) { const gone = all[d.del]; delete all[d.del]; store.set('songs', all); cloud?.del(d.del); home(); toast(`«${gone.name}» borrada.`); }
  });
  const freeName = (n, all) => { const s = new Set(Object.values(all).map(p => p.name)); let i = 1; const f = () => (i === 1 && n !== 'Mi tema' ? n : `${n} ${i}`); while (s.has(f())) i++; return f(); };
  $('back').onclick = leave;

  // ---------- Línea de tiempo ----------
  const total = () => MS.total(P), startOf = i => MS.startOf(P, i);
  let pb = 10, zx = 1, zy = 1; function fit() { const all = ($('scroll').clientWidth - 40) / total(); pb = Math.max(2.5, Math.min(260, Math.max(narrow.matches ? 9 : 7, all) * zx)); $('time').style.setProperty('--pb', pb + 'px'); $('time').style.setProperty('--bars', total()); $('arr').style.setProperty('--zy', zy); }
  // Acercar y alejar, como en Logic: lo que hay bajo el puntero no se mueve de su sitio
  function zoomTo(x, y = zy, cx) { const sc = $('scroll'), r = sc.getBoundingClientRect(), px = cx == null ? (L.playing || sc.scrollLeft < lastPos * pb && lastPos * pb < sc.scrollLeft + r.width ? lastPos * pb - sc.scrollLeft : r.width / 2) : cx - r.left, at = (sc.scrollLeft + px) / pb; const uno = Math.max(narrow.matches ? 9 : 7, ($('scroll').clientWidth - 40) / total()); zx = Math.max(.3, Math.min(260 / uno, x)); zy = Math.max(.55, Math.min(2.6, y)); fit(); timeline(); sc.scrollLeft = at * pb - px; follow = false; }
  function mini(t, k = '') { // lo que de verdad toca la pista, en miniatura: el trozo entero antes de repetirse
    const T = P.tr[t], B = MS.body(P, t, k), kd = T.k, ev = E.B_EVERY(kd), C = B.c || B.d ? [B, B.b || B, B.c || B, B.d || B.b || B] : B.b ? (ev === 4 ? [B, B.b] : [B, B, B, B.b]) : [B], w = C.length * 320; let s = '';
    C.forEach((N, c) => {
      const o = c * 320; if (kd === 'loop') return void (s += N.notes.map(n => Array.from({ length: n.l * 2 }, (_, j) => { const x = n.s * 10 + j * 5, h = 5 + 30 * Math.abs(Math.sin((x + 3) * 12.9898 + T.snd.length) * 43758.5453 % 1) * (j % 4 ? .6 : 1); return `<rect x="${o + x + .8}" y="${20 - h / 2}" width="3.2" height="${h}"/>`; }).join('')).join(''));
      if (kd === 'kick') (N.pat?.K || []).forEach((v, i) => { if (v) s += `<rect x="${o + i * 10 + 1}" y="${20 - 18 * v}" width="7" height="${36 * v}"/>`; });
      else if (kd === 'rhythm') D.INFO.rhythm.rows.forEach(([k], r) => (N.pat?.[k] || []).forEach((v, i) => { if (v) s += `<rect x="${o + i * 10 + 1}" y="${r * 4.4 + .3}" width="7" height="3.6" opacity="${.4 + v * .6}"/>`; }));
      else { const top = kd === 'chords' ? 1 : kd === 'bass' ? 5 : D.INFO[kd].rows; for (const n of N.notes || []) for (const y of kd === 'chords' ? [3, 13, 23, 33] : [(top - 1 - n.r) * 35 / (top - 1) + .5]) s += `<rect x="${o + Math.max(0, n.s) * 10 + .8}" y="${y}" width="${n.l * 10 - 2}" height="4.4"/>`; }
    });
    return [`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 40" preserveAspectRatio="none" fill="#000" fill-opacity=".68">${s}</svg>`)}")`, C.length * 2];
  }
  const soundOf = t => { const T = P.tr[t]; return K(t) === 'kick' && T.smp?.K ? LB.name(T.smp.K) : (T.syn?.de === T.snd && T.syn.n) || LB.name(T.snd, T.k); };
  const rid = r => `${r.t}|${r.a}`, chosen = () => [...rs.values()], pick1 = R => { rs = new Map(R.map(r => [rid(r), r])); };
  function keepSel() { const all = new Map(P.order.flatMap(t => MS.list(P, t)).map(r => [rid(r), r])); rs = new Map([...rs.keys()].filter(k => all.has(k)).map(k => [k, all.get(k)])); }
  const vname = (t, k) => (k[0] === 'u' ? ' ·' + k.slice(1) : { v: ' · estrofa', v2: ' · estrofa 2', p: ' · parón', f: ' · final' }[k] || '');
  function timeline() {
    const S = P.song, N = total(), at = S.map((_, i) => startOf(i)), px = (a, b) => `left:calc(${a} * var(--pb));width:calc(${b - a} * var(--pb) - 1px)`; keepSel();
    let r = ''; const st = [1, 2, 4, 8, 16, 32].find(n => pb * n > 34) || 32; for (let b = 0; b < N; b += st) r += `<span style="left:calc(${b} * var(--pb))">${b + 1}</span>`;
    $('time').style.setProperty('--gr', pb > 26 ? 1 : 4); $('time').innerHTML = `<div class="ruler"><div class="cy" style="${px(at[sel], at[sel] + S[sel].bars)}"></div>${r}</div>
      <div class="secs">${S.map((s, i) => `<button data-sec="${i}" style="${px(at[i], at[i] + s.bars)}" aria-pressed="${i === sel}" aria-label="${esc(D.secName(P, s.t, s))}, ${s.bars} compases">${esc(D.secName(P, s.t, s))}${s.m && S[i + 1] ? `<i class="mm" title="${D.MOM[s.m][0]}"></i>` : ''}<i class="rz"></i></button>`).join('')}<button class="add" data-add style="left:calc(${N} * var(--pb) + 4px)" aria-label="Añadir sección">+</button></div>
      ${P.order.map(t => { const im = {}, img = k => (im[k] ||= mini(t, k)), nm = esc(soundOf(t)); const R = S.map((s, i) => { let x = 0, h = ''; const gap = (a, b) => (b > a ? `<button class="rg hueco" data-a="${a + at[i]}" data-b="${b + at[i]}" style="${px(a + at[i], b + at[i])}" aria-label="Poner ${NM(t)} en ${esc(D.secName(P, s.t, s))}"></button>` : ''); for (const [a, b, k] of MS.regs(P, i, t)) { const [, n] = img(k), id = `${t}|${a + at[i]}`; h += gap(x, a) + `<button class="rg on${i === sel ? ' cur' : ''}${rs.has(id) ? ' sl' : ''}" data-a="${a + at[i]}" data-b="${b + at[i]}" data-k="${k}" data-n="${nm}${vname(t, k)}" style="--c:var(--${K(t)});--im:var(--i_${k || 'x'});--nb:${n};--of:${a % n};${px(a + at[i], b + at[i])}" aria-pressed="${rs.has(id)}" aria-label="${NM(t)} en ${esc(D.secName(P, s.t, s))}, compás ${a + at[i] + 1}"></button>`; x = b; } return h + gap(x, s.bars); }).join('');
        return `<div class="lane${t === cur ? ' sel' : ''}${P.tr[t].on && (!P.solo || P.solo === t) ? '' : ' off'}" data-t="${t}" style='${Object.entries(im).map(([k, v]) => `--i_${k || 'x'}:${v[0]}`).join(';')}'>${R}</div>`; }).join('')}<i id="band" hidden></i><i id="mark" hidden></i><div id="head"></div>`;
    $('arr').classList.toggle('many', P.order.length > 8); $('arr').classList.toggle('full', P.order.length > 15); $('empty').hidden = !!P.order.length; $('heads').innerHTML = P.order.map(t => `<div class="hd${t === cur ? ' sel' : ''}${P.tr[t].on ? '' : ' off'}" data-t="${t}" style="--c:var(--${K(t)})"><button class="ic" aria-label="Elegir ${NM(t)}">${A.icon(K(t))}</button><button class="nm" tabindex="-1"><b>${NM(t)}</b><small>${P.tr[t].like && !P.tr[t].of ? 'Sigue al bajo' : esc(soundOf(t))}</small></button><button class="mute" data-mute aria-pressed="${!P.tr[t].on}" aria-label="Silenciar ${NM(t)}" title="Silenciar">M</button></div>`).join('')
      + `<button class="addt" data-addt><i>+</i><span>Añadir pista</span></button><div class="hd master${cur === 'master' ? ' sel' : ''}" data-t="master" style="--c:var(--master)"><button class="ic" aria-label="Elegir Máster">${A.icon('master')}</button><button class="nm" tabindex="-1"><b>Máster</b></button></div>`;
    head(lastPos); bench();
  }
  $('heads').addEventListener('click', e => { if (e.target.closest('[data-addt]')) return addMenu(e.target.closest('[data-addt]')); const h = e.target.closest('.hd'); if (!h) return; const t = h.dataset.t; if (e.target.closest('[data-mute]')) return edit(() => (P.tr[t].on = !P.tr[t].on)); pickTrack(t); });
  function pickTrack(t) { cur = t; page = 0; side = 0; render(); if (!$('lib').hidden) t === 'master' ? closeLib() : openLib(); }
  /* Montaje libre. Tocar elige, arrastrar mueve (con Alt copia), los bordes recortan, tocar un hueco lo llena.
     Arrastrar por el vacío elige varias. Lo mismo con las secciones de arriba */
  let mv = null, dragged = false, clip = null; const LH = () => q('.lane')?.offsetHeight || 60, barAt = x => (x - $('time').getBoundingClientRect().left) / pb, snapB = b => (pb < 9 ? Math.round(b / 2) * 2 : Math.round(b));
  const regOf = b => { const t = b.closest('.lane').dataset.t, a = +b.dataset.a; return { t, a, b: +b.dataset.b, k: b.dataset.k, i: MS.secAt(P, a)[0] }; };
  function pickReg(r, add) { const id = rid(r); if (add) rs.has(id) ? rs.delete(id) : rs.set(id, r); else if (!rs.has(id)) pick1([r]); fo = 'reg'; ns.clear(); if (cur !== r.t) { cur = r.t; page = 0; } side = 0; choose(r.i, true); if (!$('lib').hidden) openLib(); }
  $('time').addEventListener('pointerdown', e => {
    dragged = false; if (e.button === 1) { e.preventDefault(); mv = { ty: 'pan', x: e.clientX, y: e.clientY, l: $('scroll').scrollLeft, t: $('arr').scrollTop }; return; } if (e.button) return; const touch = e.pointerType === 'touch', T = e.target;
    if (T.closest('.ruler')) { mv = { ty: 'scrub' }; seek(e); return; }
    const S = T.closest('[data-sec]'), G = T.closest('.rg.on'), edge = el => { const r = el.getBoundingClientRect(), w = Math.min(touch ? 16 : 9, r.width / 3); return e.clientX > r.right - w ? 1 : e.clientX < r.left + w ? -1 : 0; };
    if (S) { const i = +S.dataset.sec; if (touch && i !== sel) return; mv = { ty: edge(S) === 1 ? 'dura' : 'sec', i, el: S, x: e.clientX, b: P.song[i].bars }; return; }
    if (G) { const r = regOf(G); if (touch && !rs.has(rid(r))) return; mv = { ty: edge(G) ? 'filo' : 'reg', e: edge(G), r, x: e.clientX, y: e.clientY, el: G, had: rs.has(rid(r)), d: 0, dt: 0 }; return; }
    if (!touch && T.closest('.lane')) mv = { ty: 'red', x: e.clientX, y: e.clientY, was: e.shiftKey ? new Map(rs) : new Map() };
  });
  const els = () => qa('.rg.on.sl'), later = () => { if (!dragged) { dragged = true; document.body.classList.add('moviendo'); } };
  function nudge(e) { const sc = $('scroll'), r = sc.getBoundingClientRect(); if (e.clientX > r.right - 30) sc.scrollLeft += 14; else if (e.clientX < r.left + 30) sc.scrollLeft -= 14; }
  addEventListener('pointermove', e => {
    if (!mv) return; const m = mv; if (m.ty === 'pan') { $('scroll').scrollLeft = m.l + m.x - e.clientX; $('arr').scrollTop = m.t + m.y - e.clientY; follow = false; return; } if (m.ty === 'scrub') return seek(e);
    if (!dragged && Math.hypot(e.clientX - m.x, e.clientY - (m.y ?? e.clientY)) < 5) return; if (!dragged) { later(); if (m.ty === 'reg' && !m.had) { if (!e.shiftKey) rs.clear(); rs.set(rid(m.r), m.r); m.el.classList.add('sl'); qa('.rg.sl').forEach(x => rs.has(`${x.closest('.lane').dataset.t}|${x.dataset.a}`) || x.classList.remove('sl')); } } const dx = e.clientX - m.x;
    if (m.ty === 'reg') { nudge(e); const lo = Math.min(...chosen().map(r => r.a)); m.d = Math.max(-lo, snapB(dx / pb)); m.dt = Math.round((e.clientY - m.y) / LH()); m.copy = e.altKey; for (const x of els()) { x.style.transform = `translate(${m.d * pb}px, ${m.dt * LH()}px)`; x.classList.add('mv'); x.dataset.go = `${m.copy ? '+ ' : ''}${lo + m.d + 1}`; } }
    if (m.ty === 'filo') { const [i] = MS.secAt(P, m.r.a), o = startOf(i), lo = o, hi = o + P.song[i].bars; m.a = m.r.a; m.b = m.r.b; const x = Math.round(barAt(e.clientX)); if (m.e > 0) m.b = Math.max(m.r.a + 1, Math.min(hi, x)); else m.a = Math.min(m.r.b - 1, Math.max(lo, x)); m.el.style.left = m.a * pb + 'px'; m.el.style.width = (m.b - m.a) * pb - 1 + 'px'; m.el.classList.add('mv'); m.el.dataset.go = `${m.b - m.a}`; }
    if (m.ty === 'dura') { m.n = Math.max(1, Math.min(64, m.b + snapB(dx / pb))); m.el.style.width = m.n * pb - 1 + 'px'; m.el.dataset.go = m.n; m.el.classList.add('mv'); }
    if (m.ty === 'sec') { nudge(e); m.copy = e.altKey; const x = barAt(e.clientX); let j = 0, a = 0, best = 1e9; for (let n = 0; n <= P.song.length; n++) { if (Math.abs(a - x) < best) { best = Math.abs(a - x); j = n; m.at = a; } a += P.song[n]?.bars || 0; } m.to = j; m.el.style.transform = `translateX(${dx}px)`; m.el.classList.add('mv'); const k = $('mark'); k.hidden = false; k.style.left = m.at * pb - 1 + 'px'; }
    if (m.ty === 'red') { nudge(e); const z = $('time').getBoundingClientRect(), x0 = Math.min(m.x, e.clientX), x1 = Math.max(m.x, e.clientX), y0 = Math.min(m.y, e.clientY), y1 = Math.max(m.y, e.clientY), k = $('band'); k.hidden = false; k.style.cssText = `left:${x0 - z.left}px;top:${y0 - z.top}px;width:${x1 - x0}px;height:${y1 - y0}px`; rs = new Map(m.was); qa('.rg.on').forEach(b => { const r = b.getBoundingClientRect(), hit = r.left < x1 && r.right > x0 && r.top < y1 && r.bottom > y0, g = regOf(b); if (hit) rs.set(rid(g), g); b.classList.toggle('sl', rs.has(rid(g))); }); }
  });
  function letGo(e, no) {
    const m = mv; mv = null; if (!m) return; document.body.classList.remove('moviendo'); if (!dragged) return; setTimeout(() => (dragged = false)); if (no) return timeline(); const O = P.order;
    if (m.ty === 'red') { fo = 'reg'; const R = chosen(); if (R.length && !R.some(r => r.t === cur)) cur = R[0].t; return render(); }
    if (m.ty === 'reg') { if (!m.d && !m.dt) return timeline(); let bad = 0; const R = chosen(), to = t => { const u = O[O.indexOf(t) + m.dt]; if (!m.dt || !u) return t; if (MS.kin(P, t, u)) return u; bad++; return t; }; if (!m.d && R.every(r => to(r.t) === r.t)) { toast('Solo cabe en otra pista del mismo tipo.'); return timeline(); } edit(() => { pick1(MS.move(P, R, m.d, to, m.copy)); const r = chosen()[0]; cur = r.t; sel = MS.secAt(P, r.a)[0]; point(); fit(); }); if (bad && m.dt) toast('A otra pista solo pasa si es del mismo tipo.'); return; }
    if (m.ty === 'filo') { if (m.a === m.r.a && m.b === m.r.b) return timeline(); return edit(() => { MS.wipe(P, m.r.t, m.r.a, m.r.b); MS.stamp(P, m.r.t, m.a, m.b, m.r.k); cur = m.r.t; pick1([{ ...m.r, a: m.a, b: m.b }]); }); }
    if (m.ty === 'dura' && m.n && m.n !== m.b) return edit(() => { MS.bars(P, m.i, m.n); sel = m.i; fo = 'sec'; point(); fit(); });
    if (m.ty === 'sec' && m.to != null && (m.copy || (m.to !== m.i && m.to !== m.i + 1))) return edit(() => { sel = MS.swapSec(P, m.i, m.to, m.copy); fo = 'sec'; rs.clear(); point(); fit(); }); timeline();
  }
  addEventListener('pointerup', e => letGo(e)); addEventListener('pointercancel', e => letGo(e, true));
  $('time').addEventListener('click', e => {
    if (dragged) return; const b = e.target.closest('button'), ln = e.target.closest('.lane'); if (e.target.closest('.ruler')) return e.detail === 0 && seek(e); if (!b) return ln && pickTrack(ln.dataset.t);
    if (b.dataset.add != null) return edit(() => { P.song.push(P.auto ? D.section(P, 'drop', 8) : { t: 'groove', bars: 8, on: Object.fromEntries(P.order.map(t => [t, true])) }); PR.assign(P); sel = P.song.length - 1; point(); fit(); });
    if (b.dataset.sec) { const i = +b.dataset.sec, again = i === sel && fo === 'sec'; fo = 'sec'; rs.clear(); choose(i, true); return again ? popover() : ($('pop').hidden = true); }
    const t = ln.dataset.t; if (b.classList.contains('on')) return pickReg(regOf(b), e.shiftKey || e.metaKey || e.ctrlKey);
    const a = +b.dataset.a, z = +b.dataset.b; edit(() => { cur = t; P.tr[t].on = true; const k = P.song[MS.secAt(P, a)[0]].pt?.[t] || ''; MS.stamp(P, t, a, z, k); sel = MS.secAt(P, a)[0]; fo = 'reg'; side = 0; pick1([{ t, a, b: z, k }]); point(); });
  });
  function choose(i, stay) { sel = i; point(); if (L.playing && !cycle) L.jump = i; if (!L.playing) ph = startOf(i); puesto = false; render(); if (!L.playing) head(ph); }
  function seek(e) { const x = Math.max(0, Math.min(total() - .01, barAt(e.clientX))), b = pb > 60 ? Math.floor(x * 4) / 4 : Math.floor(x), [i, d] = MS.secAt(P, b); if (b === ph && i === sel && !L.playing) return; ph = b; puesto = true; const other = i !== sel; sel = i; point(); if (L.playing) { if (mv && !other) return; cycle ? (L.jump = i) : E.start(i, Math.floor(d)); } else head(b); if (other) render(); }

  // ---------- Copiar, pegar, partir ----------
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const MOD = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl ';
  function bench() { // la barra de editar: solo enseña lo que se puede hacer con lo que has elegido
    const R = chosen(), nn = fo === 'nota' ? ns.size : 0, has = fo === 'sec' || R.length || nn, bt = (k, n, t) => `<button class="txt" data-do="${k}" title="${t}">${n}</button>`; let h = '';
    if (nn) h = `<b>${plural(nn, 'nota', 'notas')}</b>` + bt('copy', 'Copiar', MOD + 'C') + (clip?.ty === 'nota' ? bt('paste', 'Pegar', MOD + 'V') : '') + bt('dup', 'Repetir', MOD + 'D') + bt('del', 'Quitar', 'Supr');
    else if (fo === 'sec') h = `<b>${esc(D.secName(P, P.song[sel].t, P.song[sel]))}</b>` + bt('copy', 'Copiar', MOD + 'C') + (clip && clip.ty !== 'nota' ? bt('paste', 'Pegar', MOD + 'V') : '') + bt('dup', 'Repetir', MOD + 'D') + bt('opt', 'Opciones', 'Tipo, duración y cómo acaba') + bt('del', 'Quitar', 'Supr');
    else if (R.length) h = `<b>${plural(R.length, 'región', 'regiones')}</b>` + bt('copy', 'Copiar', MOD + 'C') + (clip && clip.ty !== 'nota' ? bt('paste', 'Pegar', MOD + 'V') : '') + bt('dup', 'Repetir', MOD + 'D') + bt('cut', 'Partir', 'Por el cabezal o por la mitad (T)') + (R.some(r => K(r.t) !== 'loop' && !/^[ptuv]:/.test(P.tr[r.t].snd)) ? bt('uni', 'Hacer única', 'Cámbiala aquí sin tocar las demás') : '') + bt('del', 'Quitar', 'Supr');
    else h = (clip && clip.ty !== 'nota' ? bt('paste', 'Pegar', MOD + 'V') : '') + `<span>${narrow.matches ? 'Toca una región y arrástrala' : `Arrastra para mover, con Alt copias. Los bordes recortan. ${MOD.trim()} y rueda, zoom`}</span>`;
    if ($('ms').innerHTML !== h) $('ms').innerHTML = h; $('mesa').classList.toggle('hay', !!has);
  }
  function act(k) {
    const R = chosen();
    if (k === 'all') { if (fo === 'nota' && P.tr[cur]?.notes) { ns = new Set(V(cur).notes); panel(); return bench(); } fo = 'reg'; pick1(P.order.flatMap(t => MS.list(P, t))); return timeline(); }
    if (k === 'copy' || k === 'x') {
      if (fo === 'nota' && P.tr[cur]) { const Q = V(cur), L = ns.size ? [...ns] : Q.notes, lo = ns.size ? Math.min(...L.map(n => n.s)) : 0; clip = Q.pat ? { ty: 'nota', pat: JSON.parse(JSON.stringify(Q.pat)), k: K(cur) } : { ty: 'nota', L: L.map(n => ({ ...n, s: n.s - lo })), at: lo, w: Math.max(1, ...L.map(n => n.s + n.l)) - lo, k: K(cur) }; toast(Q.pat ? 'Ritmo copiado.' : plural(clip.L.length, 'nota copiada.', 'notas copiadas.')); }
      else if (fo === 'sec') { clip = { ty: 'sec', s: JSON.parse(JSON.stringify(P.song[sel])), id: P.id }; toast('Sección copiada.'); } else if (R.length) { clip = { ty: 'reg', ...MS.clip(R), id: P.id }; toast(R.length === 1 ? 'Región copiada. Pega donde quieras.' : `${R.length} regiones copiadas.`); } else return;
      return k === 'x' ? act('del') : bench();
    }
    if (k === 'paste') {
      if (!clip) return toast('Todavía no has copiado nada.');
      if (clip.ty === 'nota') { if (!P.tr[cur] || fo !== 'nota' && clip.k !== K(cur)) return toast('Elige una pista donde pegarlas.'); if (clip.pat ? !P.tr[cur].pat : !P.tr[cur].notes) return toast('Esto no cabe en esta pista.'); return edit(() => { const Q = V(cur, true); if (clip.pat) return void (Q.pat = JSON.parse(JSON.stringify(clip.pat))); const at = Math.max(0, Math.min(31, nAt ?? clip.at)), top = rowsOf(cur); ns = new Set(clip.L.map(n => ({ ...n, s: n.s + at, r: Math.min(top - 1, n.r) })).filter(n => n.s < 32)); lay(Q, [...ns]); }); }
      if (clip.id !== P.id) { clip = null; bench(); return toast('Eso era de otra canción.'); }
      if (clip.ty === 'sec') return edit(() => { P.song.splice(++sel, 0, JSON.parse(JSON.stringify(clip.s))); for (const t in P.song[sel].on) if (!P.tr[t]) delete P.song[sel].on[t]; fo = 'sec'; point(); fit(); });
      const at = Math.floor(R.length && !puesto ? Math.max(...R.map(r => r.b)) : ph); return edit(() => { const N = MS.paste(P, clip, at, cur); pick1(N); fo = 'reg'; ph = at + clip.w; puesto = true; sel = MS.secAt(P, at)[0]; if (N[0]) cur = N[0].t; point(); fit(); if (!L.playing) lastPos = ph; });
    }
    if (k === 'dup') {
      if (fo === 'nota' && ns.size) return edit(() => { const Q = V(cur, true), S = [...ns], lo = Math.min(...S.map(n => n.s)), w = Math.ceil((Math.max(...S.map(n => n.s + n.l)) - lo) / 4) * 4; ns = new Set(S.map(n => ({ ...n, s: n.s + w })).filter(n => n.s < 32)); lay(Q, [...ns]); });
      if (fo === 'sec') return edit(() => { P.song.splice(++sel, 0, JSON.parse(JSON.stringify(P.song[sel - 1]))); point(); fit(); }); if (!R.length) return; const C = MS.clip(R), at = Math.max(...R.map(r => r.b)); return edit(() => { pick1(MS.paste(P, C, at, cur)); sel = MS.secAt(P, at)[0]; point(); fit(); });
    }
    if (k === 'del') {
      if (fo === 'nota') { if (!ns.size) return; return edit(() => { const Q = V(cur, true); Q.notes = Q.notes.filter(n => !ns.has(n)); ns.clear(); }); }
      if (fo === 'sec') { if (P.song.length < 2) return toast('Tiene que quedar al menos una sección.'); return edit(() => { P.song.splice(sel, 1); sel = Math.min(sel, P.song.length - 1); point(); fit(); }); }
      if (R.length) return edit(() => { for (const r of R) MS.wipe(P, r.t, r.a, r.b); rs.clear(); MS.tidy(P); }); return;
    }
    if (k === 'cut' && R.length) return edit(() => { const N = []; for (const r of R) { const m = ph > r.a && ph < r.b ? Math.floor(ph) : r.a + (r.b - r.a >> 1); if (m > r.a && MS.split(P, r.t, m)) N.push({ ...r, b: m }); else N.push(r); } pick1(N); });
    if (k === 'uni' && R.length) { edit(() => pick1(MS.unique(P, R.filter(r => K(r.t) !== 'loop' && !/^[ptuv]:/.test(P.tr[r.t].snd))))); return toast('Ya va por libre: lo que cambies aquí no toca a las demás.'); }
    if (k === 'opt') return popover();
  }
  $('ms').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) act(b.dataset.do); });
  // Zoom: botones, ⌘ o Ctrl con la rueda, pellizco y teclas
  q('.zz').addEventListener('click', e => { const z = e.target.closest('[data-z]')?.dataset.z; if (z === '0') { zoomTo(1, 1); $('scroll').scrollLeft = 0; } else if (z) zoomTo(zx * (z === '+' ? 1.45 : 1 / 1.45), zy); });
  $('arr').addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && !e.altKey) return; e.preventDefault(); const f = Math.exp(-Math.max(-60, Math.min(60, e.deltaY || e.deltaX)) * .008); e.altKey ? zoomTo(zx, zy * f, e.clientX) : zoomTo(zx * f, zy, e.clientX); }, { passive: false });
  const tp = new Map(); let pin = null; $('arr').addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; tp.set(e.pointerId, e); if (tp.size === 2) { letGo(e, true); const [a, b] = [...tp.values()]; pin = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), zx, zy, h: Math.abs(a.clientX - b.clientX) >= Math.abs(a.clientY - b.clientY) }; } });
  addEventListener('pointermove', e => { if (!tp.has(e.pointerId)) return; tp.set(e.pointerId, e); if (!pin || tp.size < 2) return; const [a, b] = [...tp.values()], f = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / Math.max(20, pin.d); pin.h ? zoomTo(pin.zx * f, zy, (a.clientX + b.clientX) / 2) : zoomTo(zx, pin.zy * f, (a.clientX + b.clientX) / 2); dragged = true; });
  for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => { tp.delete(e.pointerId); if (tp.size < 2) pin = null; });
  $('arr').addEventListener('touchmove', e => { if (e.touches.length > 1 || (mv && mv.ty !== 'scrub' && dragged)) e.preventDefault(); }, { passive: false });

  function popover() {
    const s = P.song[sel], b = q(`[data-sec="${sel}"]`).getBoundingClientRect(), p = $('pop'), sr = $('studio').getBoundingClientRect(); p.hidden = false;
    p.innerHTML = `<div class="seg wrap">${Object.entries(D.SEC).map(([k, v]) => `<button data-ty="${k}" aria-pressed="${k === s.t}">${v}</button>`).join('')}</div><div class="seg">${[2, 4, 8, 16, 32].map(n => `<button style="flex:1" data-bars="${n}" aria-pressed="${n === s.bars}">${n}</button>`).join('')}</div>
      <div class="r"><button class="txt" data-mv="-1" aria-label="Mover antes">${I.prev}</button><button class="txt" data-mv="1" aria-label="Mover después">${I.next}</button><button class="txt" data-dup>Duplicar</button><button class="txt" data-del>Borrar</button></div>${P.song[sel + 1] ? `<label class="mom"><span>Al acabar</span><select id="mom"><option value="">Sigue sin más</option>${Object.entries(D.MOM).map(([k, v]) => `<option value="${k}"${k === s.m ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label><small id="mom-d">${s.m ? D.MOM[s.m][1] : 'Elige un momento y lo oyes'}</small>` : ''}${P.order.length > 3 && !P.rmx ? `<label class="mom"><span>Cómo se cuenta la canción</span><select id="forma">${D.formas(P).map(k => `<option value="${k}"${k === P.forma ? ' selected' : ''}>${D.FORMAS[k][0]}: ${D.FORMAS[k][1]}</option>`).join('')}</select></label>` : ''}<button class="txt" data-club>${total() > 130 ? 'Montar versión corta' : 'Montar versión club'}</button>`; p.className = ''; p.setAttribute('aria-label', 'Sección');
    p.style.left = Math.max(8, Math.min(innerWidth - 262, b.left - sr.left)) + 'px'; p.style.top = b.bottom - sr.top + 8 + 'px';
  }
  $('pop').addEventListener('click', e => {
    const d = e.target.closest('button')?.dataset, S = P.song; if (!d) return; if (d.add) return addTrack(d.add); if (d.tk) return trackCmd(d.tk); if ('del' in d && S.length < 2) return toast('Tiene que quedar al menos una sección.');
    edit(() => {
      if (d.ty) { if (P.auto) S[sel] = D.section(P, d.ty, S[sel].bars); else S[sel].t = d.ty; delete S[sel].n; PR.assign(P); } if (d.bars) MS.bars(P, sel, +d.bars); if ('dup' in d) S.splice(++sel, 0, JSON.parse(JSON.stringify(S[sel - 1]))); if ('del' in d) S.splice(sel, 1);
      if (d.mv) { const j = sel + +d.mv; if (S[j]) { [S[sel], S[j]] = [S[j], S[sel]]; sel = j; } }
      if ('club' in d) { PR.shape(P, total() > 130 ? 'corta' : 'club'); rs.clear(); sel = P.song.findIndex(s => s.t === 'drop'); }
      sel = Math.min(sel, P.song.length - 1); point(); fit();
    });
    'del' in d || 'club' in d ? ($('pop').hidden = true) : popover();
  });
  $('pop').addEventListener('change', e => { if (e.target.id === 'forma') { edit(() => { P.forma = e.target.value; PR.shape(P); rs.clear(); sel = 0; ph = 0; point(); fit(); }); $('scroll').scrollLeft = 0; return popover(); } if (e.target.id !== 'mom') return; const v = e.target.value; edit(() => { if (v) P.song[sel].m = v; else delete P.song[sel].m; }); popover(); if (v) hear(sel); });
  function hear(i) { cycle = false; point(); L.want = 'song'; E.start(i, Math.max(0, P.song[i].bars - 2)); follow = true; ui(); render(); } // dos compases antes de la costura
  addEventListener('pointerdown', e => { if (!$('pop').hidden && !e.target.closest('#pop, .secs, #mesa, [data-addt], [data-a=more]')) $('pop').hidden = true; });

  // ---------- Pistas: añadir, duplicar, mover, borrar ----------
  const kinds = () => `<button data-add="samples" class="smp" style="--c:var(--lead)"><span class="ic">${A.icon('samples')}</span><span><b>Samples</b><small>Pianos, guitarras, voces: escucha y suelta</small></span></button>` + D.KINDS.map(k => `<button data-add="${k}" style="--c:var(--${k})"><span class="ic">${A.icon(k)}</span><span><b>${D.INFO[k].n}</b><small>${D.INFO[k].d}</small></span></button>`).join('') + `<button data-add="canta" style="--c:var(--vox)"><span class="ic">${A.icon('vox')}</span><span><b>Que cante</b><small>Escribe una letra y la canta una voz</small></span></button><button data-add="toma" style="--c:var(--vox)"><span class="ic">${A.icon('mic')}</span><span><b>Tu voz</b><small>Cantas tú: te afino y te pongo coros</small></span></button><button data-add="audio" style="--c:var(--vox)"><span class="ic">${A.icon('audio')}</span><span><b>Tu audio</b><small>Un sample tuyo. También puedes arrastrarlo aquí</small></span></button>`;
  $('empty').innerHTML = `<h2>Está vacío. ¿Qué entra primero?</h2><button class="txt go big" data-prod>Que lo monte el productor</button><div class="kinds">${kinds()}</div>`;
  $('empty').addEventListener('click', e => { if (e.target.closest('[data-prod]')) return openProd(); const b = e.target.closest('[data-add]'); if (b) addTrack(b.dataset.add); });
  function addMenu(b) { const p = $('pop'), r = b.getBoundingClientRect(); p.innerHTML = `<div class="kinds">${kinds()}</div>`; p.className = 'big'; p.setAttribute('aria-label', 'Añadir pista'); p.hidden = false; const sr = $('studio').getBoundingClientRect(); p.style.left = Math.max(8, Math.min(innerWidth - p.offsetWidth - 8, r.left - sr.left + 8)) + 'px'; p.style.top = Math.max(8, Math.min(innerHeight - p.offsetHeight - 8, r.bottom - sr.top + 6)) + 'px'; }
  const START = { kick: 'k:jersey', rhythm: 'k:jersey', loop: 'l:tumbao', bass: 'b:organo90', chords: 'b:steinway', lead: 'b:vibra', vox: 'S:fs' };
  async function addTrack(k) {
    $('pop').hidden = true; if (k === 'samples') return openSamples(); if (k === 'audio') { fileFor = null; return $('file').click(); }
    if (k === 'toma') return singNow(); if (P.order.length >= D.MAX) return toast('Ya hay 34 pistas. Borra alguna para añadir más.');
    if (k === 'canta') { edit(() => { cur = D.add(P, 'vox', 'v:lola'); P.tr[cur].role = 'voz'; PR.write(P, cur); page = 0; for (const t of P.order) if (t !== cur && !P.tr[t].lock && /^S:|^v:/.test(P.tr[t].snd)) P.tr[t].on = false; if (P.song.length > 2) for (const s of P.song) s.on[cur] = /groove|drop|break/.test(s.t); }); /* dos cantando a la vez se pisan */ await LB.load('v:lola'); return L.playing || play(); }
    const have = P.order.filter(t => K(t) === k).map(t => P.tr[t].snd), c = LB.catalog(k).flatMap(g => g.items.map(x => x[0])), snd = have.includes(START[k]) ? c.find(x => !have.includes(x)) || c[0] : START[k];
    edit(() => { cur = D.add(P, k, snd); page = 0; }); openLib(); await LB.load(snd); demo(cur, 'c'); if (k === 'loop') L.playing ? E.join(cur) : play();
  }
  function trackCmd(c) {
    const t = cur, i = P.order.indexOf(t); if (i < 0) return; if (c === 'del') closeLib();
    edit(() => {
      if (c === 'dup') { const id = K(t) + '-' + D.uid(); P.tr[id] = JSON.parse(JSON.stringify(P.tr[t])); P.order.splice(i + 1, 0, id); for (const s of P.song) { s.on[id] = s.on[t]; if (s.pt?.[t]) s.pt[id] = s.pt[t]; if (s.rg?.[t]) s.rg[id] = JSON.parse(JSON.stringify(s.rg[t])); } cur = id; }
      if (c === 'del') { P.order.splice(i, 1); delete P.tr[t]; for (const s of P.song) { delete s.on[t]; delete s.pt?.[t]; delete s.rg?.[t]; } if (P.solo === t) P.solo = null; cur = P.order[Math.min(i, P.order.length - 1)] || 'master'; }
      if (c === 'up' || c === 'down') { const j = i + (c === 'up' ? -1 : 1); if (P.order[j]) [P.order[i], P.order[j]] = [P.order[j], P.order[i]]; }
    });
    if (c === 'dup' || c === 'del') $('pop').hidden = true; if (c === 'del') toast('Pista borrada. Con deshacer vuelve.');
  }
  function trackMenu(b) { const p = $('pop'), r = b.getBoundingClientRect(), sr = $('studio').getBoundingClientRect(); p.className = 'cmds'; p.setAttribute('aria-label', 'Pista'); p.innerHTML = [['dup', 'Duplicar pista'], ['up', 'Mover arriba'], ['down', 'Mover abajo'], ['del', 'Borrar pista']].map(([k, n]) => `<button data-tk="${k}">${n}</button>`).join(''); p.hidden = false; p.style.left = Math.min(innerWidth - 200, r.left - sr.left) + 'px'; p.style.top = r.top - sr.top - p.offsetHeight - 6 + 'px'; }

  // ---------- Panel de la pista ----------
  const KN = { // [nombre, leer, escribir]
    vol: ['Volumen', T => T.vol / 1.2, (T, v) => (T.vol = v * 1.2)], tone: ['Brillo', T => T.tone, (T, v) => (T.tone = v)], space: ['Eco', T => T.space, (T, v) => (T.space = v)],
    filter: ['Filtro', () => (P.mac.filter + 1) / 2, (_, v) => (P.mac.filter = Math.abs(v - .5) < .025 ? 0 : v * 2 - 1)], room: ['Espacio', () => P.mac.space, (_, v) => (P.mac.space = v)], punch: ['Pegada', () => P.mac.punch, (_, v) => (P.mac.punch = v)], swing: ['Swing', () => (P.swing - .5) / .16, (_, v) => (P.swing = .5 + v * .16)],
  };
  const arc = (a, b) => { const p = v => { const w = (v * 270 - 225) * Math.PI / 180; return `${(32 + 25 * Math.cos(w)).toFixed(2)} ${(32 + 25 * Math.sin(w)).toFixed(2)}`; }; return Math.abs(a - b) < .004 ? '' : `M${p(Math.min(a, b))}A25 25 0 ${Math.abs(a - b) * 270 > 180 ? 1 : 0} 1 ${p(Math.max(a, b))}`; };
  const deBase = k => { const T = P.tr[cur], was = T.syn; T.syn = undefined; const v = KN[k][1](T); T.syn = was; return v; };
  const knobArt = (k, v) => `<svg viewBox="0 0 64 64"><path d="${arc(0, 1)}" stroke="#ffffff24"/><path d="${arc(k === 'filter' ? .5 : 0, v)}" stroke="var(--c)"/><circle cx="32" cy="32" r="18" fill="url(#kg)" stroke="#ffffff59" stroke-width="1"/><path d="M32 18v8" stroke="#fff" stroke-width="3" transform="rotate(${v * 270 - 135} 32 32)"/></svg>`;
  const knob = k => { const v = KN[k][1](P.tr[cur]); return `<div class="knob" data-k="${k}" id="k-${k}" role="slider" tabindex="0" aria-label="${KN[k][0]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v * 100)}">${knobArt(k, v)}<span>${KN[k][0]}</span></div>`; };
  function turn(el, v) { const k = el.dataset.k; if (k === 'vol' && P.tr[cur]) P.tr[cur].mano = 1; v = Math.max(0, Math.min(1, v)); KN[k][2](P.tr[cur], v); v = KN[k][1](P.tr[cur]); el.firstChild.outerHTML = knobArt(k, v); el.setAttribute('aria-valuenow', Math.round(v * 100)); if (k[1] === '-') curvas(); else L.G?.set(P); save(); }
  let kd = null;
  $('panel').addEventListener('pointerdown', e => { const k = e.target.closest('.knob'); if (!k) return; e.preventDefault(); k.focus({ preventScroll: true }); k.setPointerCapture(e.pointerId); mark(); $('undo').disabled = false; kd = { k, y: e.clientY, x: e.clientX, v: KN[k.dataset.k][1](P.tr[cur]) }; });
  $('panel').addEventListener('pointermove', e => { if (kd) turn(kd.k, kd.v + (kd.y - e.clientY + (e.clientX - kd.x) * .5) / 170); });
  for (const x of ['pointerup', 'pointercancel']) $('panel').addEventListener(x, () => { const s = kd?.k.dataset.k[1] === '-'; kd = null; if (s) { oye(); nivelar(); } });
  $('panel').addEventListener('dblclick', e => { const k = e.target.closest('.knob'); if (k) { mark(); turn(k, { vol: .667, tone: .75, filter: .5 }[k.dataset.k] ?? (k.dataset.k[1] === '-' ? deBase(k.dataset.k) : .5)); } });
  $('panel').addEventListener('keydown', e => { const k = e.target.closest('.knob'), d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (k && d) { e.preventDefault(); e.stopPropagation(); mark(); turn(k, KN[k.dataset.k][1](P.tr[cur]) + d * .04); } });

  // ---------- El sintetizador de la pista ----------
  // Dos vistas de lo mismo: las notas, o por dentro. Un instrumento grabado también se abre: se le pone encima el filtro, la envolvente y el movimiento
  let vista = 'notas', guarda = false; const SI = Y.sinte, hasSin = t => P.tr[t] && !/^[ptuvS]:/.test(P.tr[t].snd) && K(t) !== 'loop', puro = t => /^y:/.test(P.tr[t].snd), en = (x, a, b) => Math.max(a, Math.min(b, x));
  const SY = t => (drumK(t) ? { ...SI.GOLPE, ...P.tr[t].syn } : SI.params(P.tr[t])), pon = (T, o) => { if (!drumK(cur) && T.syn?.de !== T.snd) T.syn = { de: T.snd }; Object.assign(T.syn ||= {}, o); }, base = (T, k) => (T.k === 'kick' || T.k === 'rhythm' ? SI.GOLPE[k] : (SI.PRE[T.snd.slice(2)]?.p || SI.LIMPIO)[k]);
  const lineal = k => [T => SY(cur)[k], (T, v) => pon(T, { [k]: v })], logar = (k, a, b) => [T => Math.log(en(SY(cur)[k] || a, a, b) / a) / Math.log(b / a), (T, v) => pon(T, { [k]: v < 0.01 && k === 'gl' ? 0 : +(a * Math.pow(b / a, v)).toFixed(4) })];
  for (const [k, n, f] of [['gro', 'Grosor'], ['sub', 'Sub'], ['fm', 'Metal'], ['air', 'Aire'], ['m2', 'Capa'], ['env', 'Golpe'], ['ed', 'Caída', logar('ed', 0.02, 2)], ['lr', 'Velocidad'], ['la', 'Cantidad'], ['drv', 'Suciedad'], ['gl', 'Deslizar', logar('gl', 0.01, 0.3)], ['tono', 'Tono'], ['pega', 'Pegada'], ['cola', 'Cola'], ['clic', 'Clic'], ['suc', 'Suciedad']]) KN['s-' + k] = [n, ...(f || lineal(k))];
  const COMPAS = ['1 compás', '1/2', '1/4 con puntillo', '1/4', '1/8 con puntillo', '1/8', '1/8 a tresillos', '1/16'], ritmo = S => (S.lo === 't' ? 'vibrato' : COMPAS[Math.min(7, Math.round(S.lr * 7))]);
  const FX = x => 30 * Math.pow(600, x), XF = f => Math.log(f / 30) / Math.log(600); // 30 Hz a 18 kHz
  function curvaF(S) { // el filtro, tal como corta
    const f0 = Math.min(18000, SI.corte(S.cut)), Q = 0.5 + S.res * S.res * 17, y = f => { const r = f / f0, d = Math.sqrt((1 - r * r) ** 2 + (r / Q) ** 2), n = S.ft === 'hp' ? r * r : S.ft === 'bp' ? r / Q : 1, m = S.cut > 0.99 && S.ft === 'lp' && S.res < 0.03 ? 1 : n / d; return 60 - en(20 * Math.log10(m + 1e-5), -36, 20) * 1.9; };
    const pts = Array.from({ length: 81 }, (_, i) => `${(i * 2.5).toFixed(1)} ${en(y(FX(i / 80)), 8, 112).toFixed(1)}`), hx = en(XF(f0), 0, 1) * 200, hy = 92 - S.res * 70;
    const fin = Math.min(18000, f0 * Math.pow(2, S.env * 6)), hx2 = en(XF(fin), 0, 1) * 200; return `<svg class="cur" id="cf" viewBox="0 0 200 120" preserveAspectRatio="none">${S.env > 0.02 ? `<rect x="${hx}" y="0" width="${Math.max(0, hx2 - hx)}" height="120" fill="var(--c)" opacity=".16"/>` : ''}<path d="M0 120L${pts.join('L')}L200 120Z" fill="var(--c)" opacity=".22"/><path d="M${pts.join('L')}" fill="none" stroke="var(--c)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><i class="asa" data-h="f" tabindex="0" role="slider" aria-label="Corte y resonancia" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(S.cut * 100)}" aria-valuetext="Corte ${Math.round(f0)} hercios, resonancia ${Math.round(S.res * 100)} por ciento" style="left:${hx / 2}%;top:${hy / 1.2}%"></i>`;
  }
  const ANCHO = { a: [0, 2, 52], d: [0.02, 2, 56], r: [0.02, 1, 60] }, aX = (k, v) => Math.sqrt(en(v / ANCHO[k][1], 0, 1)) * ANCHO[k][2], Xa = (k, x) => Math.max(ANCHO[k][0], +((en(x / ANCHO[k][2], 0, 1) ** 2) * ANCHO[k][1]).toFixed(4));
  function curvaV(S) { // la envolvente: cuánto tarda en entrar, en caer, dónde se queda y cuánto deja al soltar
    const x1 = 4 + aX('a', S.a), x2 = x1 + aX('d', S.d) + 4, x3 = x2 + 20, x4 = x3 + aX('r', S.r) + 4, y = v => 112 - v * 98, m = (a, b) => (a + b) / 2, h = (k, x, v, lab, now) => `<i class="asa" data-h="${k}" tabindex="0" role="slider" aria-label="${lab}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(now * 100)}" style="left:${x / 2}%;top:${y(v) / 1.2}%"></i>`, d = `M4 112L${x1} ${y(1)}C${x1 + (x2 - x1) * .25} ${y(S.s + (1 - S.s) * .25)} ${m(x1, x2)} ${y(S.s)} ${x2} ${y(S.s)}L${x3} ${y(S.s)}C${x3 + (x4 - x3) * .25} ${y(S.s * .25)} ${m(x3, x4)} 112 ${x4} 112`;
    return `<svg class="cur" id="cv" viewBox="0 0 200 120" preserveAspectRatio="none"><path d="${d}Z" fill="var(--c)" opacity=".22"/><path d="${d}" fill="none" stroke="var(--c)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>${h('a', x1, 1, 'Ataque: cuánto tarda en entrar', aX('a', S.a) / 52)}${h('d', x2, S.s, 'Caída y sostén', S.s)}${h('r', x4, 0, 'Cola al soltar', aX('r', S.r) / 60)}`;
  }
  const ondaArt = w => { const A = SI.arm[w], y = p => (w === 'saw' ? 1 - 2 * p : w === 'sqr' ? (p < .5 ? 1 : -1) : w === 'tri' ? (p < .25 ? 4 * p : p < .75 ? 2 - 4 * p : 4 * p - 4) : w === 'sin' ? Math.sin(p * 6.283) : A.reduce((a, h, i) => a + h * Math.sin(6.283 * p * (i + 1)), 0)); const Y = Array.from({ length: 49 }, (_, i) => y((i + .5) / 49)), m = Math.max(...Y.map(Math.abs)); return `<svg viewBox="0 0 36 20"><path d="M${Y.map((v, i) => `${(2 + i / 48 * 32).toFixed(1)} ${(10 - v / m * 7.5).toFixed(1)}`).join('L')}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`; };
  const segS = (k, L, now, lab) => `<div class="seg" role="group" aria-label="${lab}">${L.map(([v, n]) => `<button data-sy="${k}" data-n="${v}" aria-pressed="${v === now}">${n}</button>`).join('')}</div>`;
  const filaS = t => (K(t) === 'kick' ? 'K' : P.tr[t].pat?.[rowSel]?.some(v => v) ? rowSel : Object.keys(P.tr[t].pat || {}).find(r => P.tr[t].pat[r].some(v => v)) || 'c');
  function dibujaGolpe(t) { // la forma del golpe, ya con tus cambios
    const T = P.tr[t], r = filaS(t), o0 = T.smp?.[r] ? LB.buffer(T.smp[r]) : LB.buffer(T.snd)?.[r], o = o0?.buf || o0; if (!o?.getChannelData) return '<p>Cargando el golpe…</p>'; const [x] = SI.moldea([o.getChannelData(0)], o.sampleRate, T.syn), N = 150, seg = 0.5 * o.sampleRate / N, h = Array.from({ length: N }, (_, i) => { let m = 0; for (let j = i * seg | 0; j < Math.min(x.length, (i + 1) * seg); j++) m = Math.max(m, Math.abs(x[j])); return m; });
    return `<svg class="cur" viewBox="0 0 ${N} 100" preserveAspectRatio="none"><path d="${h.map((v, i) => `M${i + .5} ${50 - Math.max(.6, v * 47)}V${50 + Math.max(.6, v * 47)}`).join('')}" stroke="var(--c)" stroke-width=".72"/></svg>`;
  }
  function sinte(t) {
    const S = SY(t), T = P.tr[t], mod = (n, c, h) => `<section class="mod ${c}"><h4>${n}</h4>${h}</section>`, kn = L => `<div class="ks">${L.map(k => knob('s-' + k)).join('')}</div>`, toca = T.syn && Object.keys(T.syn).some(k => k !== 'de');
    const tools = `<div class="tools"><div class="seg" role="group" aria-label="Vista">${vistas(t)}</div>${guarda ? `<form id="s-g"><input id="s-n" maxlength="30" aria-label="Nombre del sonido" value="${esc(soundOf(t))} 2" autocomplete="off"><button class="txt go">Guardar</button></form>` : `<span>${drumK(t) ? 'Cambia el golpe y escúchalo al soltar el mando' : puro(t) ? 'Arrastra las curvas, gira los mandos y tócalo' : 'Es una grabación: aquí le pones filtro, envolvente y movimiento'}</span>`}
      ${drumK(t) ? '<button class="txt" data-a="toca">Escuchar</button>' : `<button class="txt" data-a="azar" title="Un sonido que no existía">Sorpréndeme</button><button class="txt" data-a="guarda">Guardar sonido</button>`}<button class="txt" data-a="limpia"${toca ? '' : ' disabled'}>Como estaba</button></div>`;
    if (drumK(t)) return `${tools}<div class="sin golpe"><div class="pant" id="pg">${dibujaGolpe(t)}</div>${kn(['tono', 'pega', 'cola', 'clic', 'suc'])}</div>`;
    return `${tools}<div class="sin">${mod(puro(t) ? 'Onda' : 'Cuerpo', puro(t) ? 'ond' : 'cue', (puro(t) ? `<div class="ondas" role="group" aria-label="Forma de onda">${SI.OND.map(([w, n]) => `<button data-sy="w" data-n="${w}" aria-pressed="${S.w === w}" aria-label="${n}" title="${n}">${ondaArt(w)}</button>`).join('')}</div>` : '') + kn(puro(t) ? ['gro', 'sub', 'fm', 'air'] : ['gro', 'sub', 'air']))}
      ${mod('Filtro', 'fil', `<div class="pant" data-p="f">${curvaF(S)}</div><div class="fila">${segS('ft', [['lp', '− agudos'], ['hp', '− graves']], S.ft === 'hp' ? 'hp' : 'lp', 'Tipo de filtro')}</div>`)}
      ${mod('Golpe de filtro', 'gol', kn(['env', 'ed']))}
      ${mod('Volumen', 'vol', `<div class="pant" data-p="v">${curvaV(S)}</div><p class="ley"><span>Entrada</span><span>Caída</span><span>Cola</span></p>`)}
      ${mod('Movimiento', 'mov', `${segS('lo', [['f', 'Filtro'], ['t', 'Tono'], ['v', 'Volumen']], S.lo, 'Qué se mueve')}${kn(['lr', 'la'])}<p class="ley" id="s-rit">${ritmo(S)}</p>`)}
      ${mod('Carácter', 'car', kn(puro(t) && K(t) !== 'chords' ? ['drv', 'gl'] : ['drv']))}</div>`;
  }
  const vistas = t => [['notas', drumK(t) ? 'Golpes' : 'Notas'], ['sinte', drumK(t) ? 'Sonido' : 'Sinte']].map(([v, n]) => `<button data-a="vista" data-i="${v}" aria-pressed="${v === vista}">${n}</button>`).join('');
  function curvas() { const S = SY(cur), f = q('#panel [data-p=f]'), v = q('#panel [data-p=v]'), d = document.activeElement?.dataset?.h; if (f) f.innerHTML = curvaF(S); if (v) v.innerHTML = curvaV(S); if ($('pg')) $('pg').innerHTML = dibujaGolpe(cur); if ($('s-rit')) $('s-rit').textContent = ritmo(S); if (d) q(`#panel [data-h=${d}]`)?.focus({ preventScroll: true }); if (!drumK(cur) && L.G) SI.mueve(L.G, cur, S); const l = q('#panel [data-a=limpia]'); if (l) l.disabled = false; }
  const oye = () => { if (!L.playing && !down.size) drumK(cur) ? E.audition({ t: cur, k: K(cur), d: filaS(cur) }) : demo(cur, null, 3, 8); };
  function agarra(h, dx, dy, S0) { // mover un asa: dx y dy, en partes de la pantallita
    const S = S0 || SY(cur), T = P.tr[cur]; if (h === 'f') pon(T, { cut: +en((Math.log(FX(en(XF(Math.min(18000, SI.corte(S.cut))) + dx, 0, 1)) / 55) / Math.log(2) / 8.5), 0, 1).toFixed(3), res: +en(S.res - dy * 1.7, 0, 1).toFixed(3) }); else if (h === 'd') pon(T, { d: Xa('d', aX('d', S.d) + dx * 200), s: +en(S.s - dy * 1.22, 0, 1).toFixed(3) }); else pon(T, { [h]: Xa(h, aX(h, S[h]) + dx * 200) }); curvas(); save();
  }
  let asa = null; $('panel').addEventListener('pointerdown', e => { const p = e.target.closest('[data-p]'); if (!p) return; e.preventDefault(); const r = p.getBoundingClientRect(), A = [...p.querySelectorAll('.asa')], a = A.map(x => { const b = x.getBoundingClientRect(); return [Math.hypot(b.x + b.width / 2 - e.clientX, b.y + b.height / 2 - e.clientY), x]; }).sort((x, y) => x[0] - y[0])[0][1]; p.setPointerCapture(e.pointerId); mark(); $('undo').disabled = false; a.focus({ preventScroll: true }); asa = { h: a.dataset.h, r, x: e.clientX, y: e.clientY, S: { ...SY(cur) } }; });
  $('panel').addEventListener('pointermove', e => { if (asa) agarra(asa.h, (e.clientX - asa.x) / asa.r.width, (e.clientY - asa.y) / asa.r.height, asa.S); });
  for (const x of ['pointerup', 'pointercancel']) $('panel').addEventListener(x, () => { if (asa) { asa = null; oye(); nivelar(); } });
  $('panel').addEventListener('keydown', e => { const h = e.target.dataset?.h, d = { ArrowUp: [0, -.05], ArrowDown: [0, .05], ArrowLeft: [-.03, 0], ArrowRight: [.03, 0] }[e.key]; if (h && d) { e.preventDefault(); e.stopPropagation(); mark(); agarra(h, ...d); } });
  $('panel').addEventListener('click', e => { const b = e.target.closest('[data-sy]'); if (!b) return; edit(() => pon(P.tr[cur], { [b.dataset.sy]: b.dataset.n })); oye(); });
  // Tus sonidos: se guardan en este dispositivo, y en cada canción viaja el suyo
  const MIOS = store.get('sonidos') || [], mios = k => (MIOS.some(x => x.k === k) ? [{ n: 'Mis sonidos', items: MIOS.filter(x => x.k === k).map(x => ['m:' + x.id, x.n, 'hecho por ti, sobre ' + LB.name(x.snd, k)]) }] : []);
  $('panel').addEventListener('submit', e => { if (e.target.id !== 's-g') return; e.preventDefault(); const n = $('s-n').value.trim() || 'Sin nombre', T = P.tr[cur]; MIOS.unshift({ id: D.uid(), n, k: T.k, snd: T.snd, syn: { ...T.syn, de: T.snd } }); store.set('sonidos', MIOS); guarda = false; T.syn = { ...T.syn, de: T.snd, n }; changed(); toast(`«${n}» está en la biblioteca, en Mis sonidos.`); });

  function panel() {
    const p = $('panel'), t = cur; p.style.setProperty('--c', `var(--${K(t)})`);
    if (t === 'master') { p.innerHTML = `<div class="mast">${['filter', 'room', 'punch', 'swing'].map(knob).join('')}<div class="autof"><button class="txt" data-a="auto" aria-pressed="${!!P.auto}">Transiciones</button><span>Redobles, platos y barridos entre secciones</span><button class="txt" data-a="nivel" aria-pressed="${!!P.nivel}">Volumen automático</button><span>Escucho cada pista y la pongo en su sitio. Lo que muevas tú, se queda</span></div></div>`; return; }
    if (P.tr[t].snd.startsWith('p:')) return strip(p, t);
    const T = P.tr[t], B = W(t), Q = V(t), key = vk(t), smp = smpOf(t) || {}, was = q('.gw', p), gx = was?.scrollLeft || 0, gy = was?.scrollTop || 0, k = T.k, drum = drumK(t), one = k === 'kick' || k === 'chords' || k === 'loop', n = narrow.matches ? 16 : 32, off = narrow.matches ? page * 16 : 0;
    const where = T.syn?.n && T.syn.de === T.snd ? 'hecho por ti' : LB.catalog(k).flatMap(c => c.items).find(x => x[0] === (T.smp?.K && k === 'kick' ? T.smp.K : T.snd))?.[2] || (/[ui]/.test(T.snd[0]) && T.snd[1] === ':' ? 'Tu audio' : NM(t));
    let h = `<div class="inst"><div class="plate"><button data-a="prev" aria-label="Sonido anterior">${I.prev}</button><button class="open" data-a="lib" title="Abrir biblioteca"><b>${esc(soundOf(t))}</b><small>${where}</small></button><button data-a="next" aria-label="Sonido siguiente">${I.next}</button></div>
      <div class="knobs">${(k === 'kick' ? ['vol'] : k === 'bass' ? ['vol', 'tone'] : ['vol', 'tone', 'space']).map(knob).join('')}</div>
      <div class="pair">${isT(t) ? '<button class="txt go" data-v="toma">Grabar otra</button>' : `<button class="txt go" data-a="idea">${(T.pat ? Object.keys(T.pat).length : T.notes.length || T.like) ? 'Otra idea' : 'Dame una idea'}</button>`}<button class="txt" data-a="lock" aria-pressed="${!!T.lock}" aria-label="Fijar pista" title="Fijar: el productor no la toca">${I.lock}</button><button class="txt" data-a="more" aria-label="Duplicar, mover o borrar pista" title="Duplicar, mover, borrar">${I.dots}</button></div></div>`;
    if (vista === 'sinte' && hasSin(t)) { p.innerHTML = h + `<div class="edit sint">${sinte(t)}</div>`; if (guarda) $('s-n').select(); return; }
    h += `<div class="edit"><div class="tools">${hasSin(t) ? `<div class="seg" role="group" aria-label="Vista">${vistas(t)}</div>` : ''}<span>${key ? `Esto suena solo en ${esc(sitios(t, key))}` : T.like ? `Sigue a «${NM(T.like).toLowerCase()}» nota a nota. Si la tocas, va por libre` : side ? 'La vuelta: suena al final de cada frase, para que no se repita' : k === 'rhythm' ? 'Toca un nombre para cambiar su sonido' : isV(t) ? 'Cada nota canta una sílaba' : isS(t) ? 'Cada fila es una frase. Toca su nombre para cambiarla' : k === 'loop' ? 'Corta el bucle: solo suena donde hay color' : drum ? 'Toca para poner o quitar golpes' : 'Toca para poner o quitar. Arrastra una nota para moverla y el final para alargarla. Mayús elige varias'}</span>
      <div class="seg" role="group" aria-label="Patrón">${(B.c || B.d ? [0, 1, 2, 3] : [0, 1]).map(i => `<button data-a="cel" data-i="${i}" aria-pressed="${side === i}" title="${B.c || B.d ? `Compases ${i * 2 + 1} y ${i * 2 + 2}` : i ? 'La vuelta: suena al final de cada frase' : 'El patrón de siempre'}">${'ABCD'[i]}${i === 1 && !B.b && !B.c ? ' +' : ''}</button>`).join('')}</div>${n === 32 ? `<div class="seg" role="group" aria-label="Zoom de la rejilla"><button data-a="gz" data-i="-1" aria-label="Alejar la rejilla">−</button><button data-a="gz" data-i="1" aria-label="Acercar la rejilla">+</button></div>` : ''}<button class="txt mutem" data-a="mute" aria-pressed="${!T.on}">Silenciar</button>${n === 16 ? `<div class="seg">${[1, 2].map(i => `<button data-a="page" data-i="${i - 1}" aria-pressed="${page === i - 1}">Compás ${i}</button>`).join('')}</div>` : ''}
      ${!drum && /^[gw]:/.test(T.snd) ? `<div class="seg"><button data-a="short" aria-pressed="${!T.long}">Corto</button><button data-a="long" aria-pressed="${!!T.long}">Largo</button></div>` : ''}
      ${k === 'chords' ? `<button class="txt" data-a="rich" aria-pressed="${P.rich}">Jazzy</button>${P.rmx ? '' : '<button class="txt" data-a="prog">Otros acordes</button>'}<button class="txt" data-a="arp" aria-pressed="${!!T.arp}" title="Toca las notas del acorde de una en una">Arpegio</button>` : ''}${k === 'vox' ? '<button class="txt" data-a="upload">Subir audio</button>' : ''}${LB.tune(T.snd) && !isT(t) ? '<button class="txt" data-a="chop" title="Corta el sample en siete trozos para tocarlo a tu manera">Trocear</button>' : /^S:~/.test(T.snd) ? '<button class="txt" data-a="whole">Entero</button>' : ''}
      <button class="txt" data-a="solo" aria-pressed="${P.solo === t}">Solo</button><button class="txt" data-a="clear">Vaciar</button></div>`;
    if (k === 'chords') h += `<div class="prog">${(P.song[sel].ch || P.chords).map((d, i) => `<select id="ch-${i}" data-ch="${i}" aria-label="Acorde del compás ${i + 1}">${D.DEG.map(x => `<option value="${x}"${x === d ? ' selected' : ''}>${D.chordName(P, x)}</option>`).join('')}</select>`).join('')}</div>`;
    const box = singer(t); if (box) h = h.replace('<div class="edit">', '<div class="edit canta">');
    const cell = (r, s, c, lab) => `<button class="c${s % 8 < 4 ? '' : ' q'}${s % 4 ? '' : ' b'} ${c}" data-r="${r}" data-s="${s}" aria-label="${lab}, paso ${s + 1}" aria-pressed="${/on|hold/.test(c)}"></button>`;
    h += `<div class="gw${one ? ' slim' : ''}"><div class="grid" style="--n:${n};--gz:${n === 32 ? gz : 1}">`;
    if (drum) D.INFO[k].rows.forEach(([k, lab]) => { const own = smp[k]; h += T.k === 'kick' ? `<span class="rl">${lab}</span>` : `<button class="rl" data-row="${k}" title="${esc(own ? LB.name(own) : 'Sonido del kit')}">${esc(own ? LB.name(own) : lab)}</button>`; for (let s = off; s < off + n; s++) { const v = Q.pat[k]?.[s] || 0; h += cell(k, s, v ? (v < .6 ? 'on one soft' : 'on one') : '', lab); } });
    else {
      const rows = D.INFO[k].rows, R = Array.isArray(rows) ? rows : /^S:/.test(T.snd) ? Array.from({ length: rows }, (_, i) => (smp[i] ? LB.name(smp[i]) : '+')) : /^(u|o):/.test(T.snd) ? Array.from({ length: rows }, (_, i) => 'Trozo ' + (i + 1)) : Array.from({ length: rows }, (_, i) => D.noteName(P, D.leadMidi(P, i)));
      for (let r = R.length - 1; r >= 0; r--) { h += isS(t) ? `<button class="rl" data-row="${r}" title="${esc(R[r] === '+' ? 'Poner una frase aquí' : R[r] + ': cambiar frase')}">${esc(R[r])}</button>` : `<span class="rl">${R[r]}</span>`; for (let s = off; s < off + n; s++) { const x = Q.notes.find(x => x.r === r && s >= Math.max(0, x.s) && s < x.s + x.l); h += cell(r, s, x ? (Math.max(0, x.s) === s ? (x.l === 1 ? 'on one' : 'on') : s === x.s + x.l - 1 ? 'hold end' : 'hold') + (ns.has(x) ? ' sl' : '') + (x.x && x.s === s ? ' sos' : '') : '', R[r]); } }
    }
    const w = document.activeElement?.id === 'let' && p.contains(document.activeElement) ? document.activeElement : null; p.innerHTML = h + '</div></div>' + box + '</div>'; const G = q('.gw', p); if (G && (gx || gy)) { G.scrollLeft = gx; G.scrollTop = gy; } if (w && $('let')) { const n = $('let'); n.value = w.value; n.focus({ preventScroll: true }); n.setSelectionRange(w.selectionStart, w.selectionEnd); }
  }
  const sitios = (t, k) => { const N = [...new Set(MS.uses(P, t, k).map(i => D.secName(P, P.song[i].t, P.song[i]).toLowerCase()))]; return N.length > 3 ? N.slice(0, 3).join(', ') + '…' : N.join(' y ') || 'esta región'; };
  // Quien canta: la letra (si es una voz de Yamvo) y cómo suena la garganta (también para tu voz grabada)
  const isV = t => /^v:/.test(P.tr[t]?.snd || ''), isT = t => /^t:/.test(P.tr[t]?.snd || ''), throat = t => (isT(t) ? tomas[P.tr[t].snd.slice(2)] : P.tr[t]);
  function singer(t) {
    if (!isV(t) && !isT(t)) return ''; const T = throat(t); if (!T) return '<div class="letra"><p class="fine">Esta toma está en otro dispositivo. Vuelve a grabarla aquí.</p></div>'; const hard = T.hard ?? 0.55, near = [0.2, 0.55, 1].reduce((a, b) => (Math.abs(b - hard) < Math.abs(a - hard) ? b : a));
    return `<div class="letra">${isV(t) ? `<label for="let">Letra. Primero el estribillo; línea en blanco, y la estrofa</label><textarea id="let" maxlength="1200" spellcheck="false" placeholder="quédate un poco más">${esc(P.tr[t].let || '')}</textarea><div class="btns"><button class="txt" data-v="letra">Otra letra</button><button class="txt" data-v="mel">Otra melodía</button></div>` : '<p class="fine">Tu voz, afinada a la canción. Cambia el tono o el tempo y te sigue.</p>'}
      <div class="seg" role="group" aria-label="Cuánto se afina">${[[0.2, 'Natural'], [0.55, 'Afinada'], [1, 'Robot']].map(([v, n]) => `<button data-v="hard" data-n="${v}" aria-pressed="${v === near}">${n}</button>`).join('')}</div><div class="btns"><button class="txt" data-v="dob" aria-pressed="${T.dob !== false}">Dobles</button><button class="txt" data-v="arm" aria-pressed="${!!T.arm}">Coro</button></div></div>`;
  }
  const rhyme = (t, x) => { const T = P.tr[t]; T.let = x; delete T.y; Y.canto.melody(P, T); };
  async function lyric(t) { // Claude escribe; si no está, tira del cajón
    const had = P.tr[t].let, id = P.id; let x = ''; if (sample) { toast('Escribiendo la letra…'); try { const r = await sample.json(`Escribe la letra de una canción. Estilo: ${D.SCENES[P.style]?.n || 'house'}, ${D.SCENES[P.style]?.d || ''}. Título: ${JSON.stringify(P.name)}. En español de la calle, concreta, con una imagen que se recuerde; nada cursi, nada de tópicos, nada de letras que existan. Estribillo de dos versos y estrofa de cuatro; cada verso, de cinco a ocho sílabas y sin signos raros. La canta una voz sintética: palabras fáciles de pronunciar.${had ? ' No repitas esta: ' + JSON.stringify(had.slice(0, 300)) : ''} Devuelve solo JSON: {"estribillo":["",""],"estrofa":["","","",""]}`, { modelTier: 'default', cache: false }), L = a => (Array.isArray(a) ? a : []).filter(s => typeof s === 'string' && s.trim()).map(s => s.trim().slice(0, 70)); const a = L(r?.estribillo).slice(0, 4), b = L(r?.estrofa).slice(0, 8); if (a.length) x = a.join('\n') + (b.length ? '\n\n' + b.join('\n') : ''); } catch { /* la escribo yo */ } }
    if (P.id !== id || !P.tr[t]) return; for (let i = 0; !x || (x === had && i < 9); i++) x = Y.canto.reserva(P); if ($('let')) $('let').blur(); edit(() => rhyme(t, x)); if (!L.playing) play();
  }
  async function rebake(t, how) { const id = P.tr[t].snd.slice(2), m = tomas[id]; if (!m) return; Object.assign(m, how); panel(); await new Promise(r => setTimeout(r, 30)); try { await bakeTake(id); } catch { return toast('No encuentro esa toma en este dispositivo.'); } LB.forget('t:' + id); await LB.load('t:' + id); await LB.fit('t:' + id, P); if (P.tr[t]) E.join(t); }
  $('panel').addEventListener('click', e => { const b = e.target.closest('[data-v]'), t = cur; if (!b) return; const a = b.dataset.v; if (a === 'letra') return lyric(t); if (a === 'mel') { edit(() => Y.canto.melody(P, P.tr[t])); return L.playing || play(); } if (a === 'toma') return singNow();
    const T = throat(t), how = a === 'hard' ? { hard: +b.dataset.n } : a === 'dob' ? { dob: T.dob === false } : { arm: !T.arm }; if (isT(t)) return rebake(t, how); edit(() => Object.assign(P.tr[t], how)); });
  $('panel').addEventListener('change', e => { if (e.target.id !== 'let') return; const x = e.target.value.trim(), t = cur; if (!isV(t) || x === (P.tr[t].let || '').trim()) return; edit(() => { if (Y.canto.count(x).length) rhyme(t, x); else P.tr[t].let = x; }); });
  // Un trozo de una canción de verdad: toda la canción a la vista, y qué parte suena en la sección elegida
  function strip(p, t) {
    const T = P.tr[t], [, id, kd] = T.snd.split(':'), pz = Y.pieza.mem.get(id), s = P.song[sel], k = P.rmx?.k || 1, a = (s.at || 0) * k, n = s.bars * k;
    p.innerHTML = `<div class="inst"><div class="plate one"><span class="open"><b>${esc(soundOf(t))}</b><small>${esc(P.rmx?.name || 'Tu canción')}</small></span></div><div class="knobs">${['vol', 'tone', 'space'].map(knob).join('')}</div><div class="pair"><button class="txt go" data-a="mute" aria-pressed="${!T.on}">${T.on ? 'Silenciar' : 'Que suene'}</button><button class="txt" data-a="solo" aria-pressed="${P.solo === t}" title="Solo">S</button><button class="txt" data-a="more" aria-label="Duplicar, mover o borrar pista">${I.dots}</button></div></div>
      <div class="edit"><div class="tools"><span>${pz ? `Toca la canción para elegir qué suena en «${D.secName(P, s.t)}»` : 'Abriendo la canción…'}</span>${pz ? `<button class="txt" data-at="${pz.hook / k}">Estribillo</button><button class="txt" data-at="${pz.verse / k}">Estrofa</button>` : ''}</div>
      ${pz ? `<div class="strip" id="strip" role="slider" tabindex="0" aria-label="Compás de la canción" aria-valuemin="1" aria-valuemax="${pz.bars}" aria-valuenow="${Math.round(a) + 1}">${Array.from({ length: pz.bars }, (_, i) => `<i class="${i >= a && i < a + n ? 'in' : ''}" style="height:${Math.round(8 + 92 * Math.min(1, pz.act[kd][i] || 0))}%"></i>`).join('')}</div>` : ''}</div>`;
    if (!pz) Y.pieza.get(id).then(() => cur === t && panel(), () => { const x = q('#panel .tools span'); if (x) x.textContent = 'La canción original no está en este dispositivo. Súbela aquí para volver a oírla.'; });
  }
  function moveTo(at) { const pz = Y.pieza.mem.get(P.rmx?.id), s = P.song[sel]; if (!pz) return; at = Math.max(0, Math.min(Math.floor(pz.bars / P.rmx.k - s.bars), Math.round(at))); if (at === s.at) return; edit(() => Y.pieza.move(P, s, at)); if (!L.playing) LB.ensure(P).then(() => !L.playing && play()); }
  $('panel').addEventListener('click', e => { const b = e.target.closest('[data-at]'), z = e.target.closest('#strip'); if (b) return moveTo(+b.dataset.at); if (z) { const r = z.getBoundingClientRect(), pz = Y.pieza.mem.get(P.rmx?.id); if (pz) moveTo(Math.round(((e.clientX - r.left) / r.width * pz.bars / P.rmx.k - P.song[sel].bars / 2) / 2) * 2); } });
  $('panel').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && e.target.id === 'strip') { e.preventDefault(); e.stopPropagation(); moveTo((P.song[sel].at || 0) + d * 2); } });
  function render() {
    const f = document.activeElement?.id;
    if (document.activeElement !== $('name')) $('name').value = P.name; if (document.activeElement !== $('bpm')) $('bpm').value = P.bpm; $('key').value = P.key; $('undo').disabled = !undo.length; $('heart').setAttribute('aria-pressed', P.voto === 1); $('studio').classList.toggle('nada', !P.order.length); tint();
    $('cycle').setAttribute('aria-pressed', cycle); $('studio').classList.toggle('cycling', cycle); if (!L.playing) $('where').textContent = D.secName(P, P.song[sel].t, P.song[sel]);
    timeline(); panel(); tip(); if (tec && !down.size) keysUI(); if (!$('lib').hidden) list(false); if (f && document.activeElement?.id !== f) $(f)?.focus?.({ preventScroll: true });
  }

  // ---------- Sonidos ----------
  const root = d => 52 + (((P.key + d - 52) % 12) + 12) % 12;
  const isP = t => (P.tr[t]?.snd || '').startsWith('p:');
  const isS = t => /^S:/.test(P.tr[t]?.snd || '');
  const demo = (t, k, r = 3, l = 6) => { const x = K(t); if (L.playing || !P.tr[t]) return; if (isS(t)) { const id = smpOf(t)?.[r] || Object.values(smpOf(t) || {})[0]; return id && E.preview(id); } if (x === 'loop') return E.audition({ t, k: x, s: 0, l: 32, r: 0 }); E.audition(x === 'kick' ? { t, k: x, d: 'K' } : x === 'rhythm' ? { t, k: x, d: k || 'c' } : { t, k: x, r, l, root: root(P.chords[0]), midi: x === 'chords' ? D.voicings(P)[0] : [x === 'bass' ? D.bassMidi(P, P.chords[0], r === 3 ? 0 : r) : D.leadMidi(P, r)] }); };
  let smpl = false, phr = null; // explorador de samples abierto · fila de voz que se está cambiando
  let tab = 'Melodías'; const TABS = ['Melodías', 'Voces', 'Baterías', 'Golpes', 'Texturas', 'Míos'], group = id => [...misGrupos(), ...LB.samples()].find(g => !g.dup && g.items.some(x => x[0] === id));
  // Con la canción empezada, primero los que ya van con sus acordes
  const pitched = () => P.order.some(t => ['bass', 'chords', 'lead'].includes(K(t)) || LB.tune(P.tr[t].snd)), suited = L => { if (!pitched()) return L; const S = L.map(x => [LB.suits(x[0], P), x]); return [...S.filter(x => x[0] >= 0.75).sort((a, b) => b[0] - a[0]).map(x => [x[1][0], x[1][1], 'Encaja. ' + x[1][2]]), ...S.filter(x => x[0] < 0.75).map(x => x[1])]; };
  // Tus samples, cada uno en su cajón. Los afinados se tocan por todo el teclado
  const MM = store.get('muestras') || [], CJ = Y.mochila.CAJON, idM = x => (x.c === 'nota' ? 'i:' : 'u:') + x.id, itM = x => [idM(x), x.n, x.p || 'tuyo'], misGrupos = () => Object.entries(CJ).map(([c, n]) => ({ n, h: 'Míos', row: 'KcshokrpqRC'.includes(c) ? c : null, items: MM.filter(x => x.c === c).map(itM) })).filter(g => g.items.length);
  const deMios = k => { const r = k === 'kick' ? 'K' : rowSel, G = 'KcshokrpqRC', L = drumK(cur) ? MM.filter(x => G.includes(x.c)).sort((a, b) => (b.c === r) - (a.c === r)) : k === 'vox' ? MM.filter(x => /voz|loop/.test(x.c)) : /bass|chords|lead/.test(k) ? MM.filter(x => x.c === 'nota') : []; return L.length ? [{ n: 'Mis samples', items: L.map(itM) }] : []; };
  async function mete(files) { // un pack entero, de una vez
    let L; try { L = await Y.mochila.abre(files); } catch { return toast('No puedo abrir ese .zip. Prueba a descomprimirlo y sube los archivos.'); } if (!L.length) return toast('Ahí no hay audio. Valen WAV, MP3, M4A, AIFF, FLAC y OGG, sueltos o en un .zip.'); const tot = L.length, muchos = tot > 400; if (muchos) L = L.slice(0, 400); const pack = [...files].find(f => /\.zip$/i.test(f.name))?.name.replace(/\.zip$/i, '').slice(0, 40), cu = {}; let ok = 0, mal = 0;
    for (const [i, f] of L.entries()) { if (i % 5 === 0) { $('toast').textContent = `Escuchando tus samples: ${i + 1} de ${L.length}`; $('toast').hidden = false; clearTimeout(tT); } try { const ab = await f.abre(), b = (await E.decodeOwn(ab.slice(0))).buf, c = Y.mochila.clase(f.name, b.getChannelData(0), b.sampleRate), id = D.uid(); await idb('readwrite', s => s.put(ab, id)); names[id] = Y.mochila.nombre(f.name); MM.push({ id, n: names[id], c, p: pack }); cu[c] = (cu[c] || 0) + 1; ok++; } catch { mal++; } }
    store.set('audio', names); store.set('muestras', MM); if (!ok) return toast('No he podido leer ninguno. Los que duran más de un minuto súbelos como remix.'); smpl = true; tab = 'Míos'; lc = 0; heard = null; $('lib').hidden = false; $('lib-q').value = ''; list(true); toast(`${ok} samples dentro: ${Object.entries(cu).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, n]) => n + ' ' + (n > 1 || c === 'h' || c === 'p' ? CJ[c] : CJ[c].replace(/^Voces/, 'Voz').replace(/^Charles abiertos/, 'charles abierto').replace(/^(Bombo|Palma|Caja|Shaker|Aro|Tom|Ride|Plato|Instrumento|Bucle)s/, '$1')).toLowerCase()).join(', ')}.${mal ? ` ${mal} no se deja${mal > 1 ? 'n' : ''} leer.` : ''}${muchos ? ' Solo he cogido los primeros 400.' : ''}`);
  }
  $('pk-f').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) mete(f); };
  const cat = () => (smpl && tab === 'Míos' ? (misGrupos().length ? misGrupos() : [{ n: 'Vacío', items: [] }]) : smpl ? LB.samples().filter(g => g.h === tab).map(g => (tab === 'Melodías' ? { ...g, items: suited(g.items) } : g)) : [...mios(K(cur)), ...deMios(K(cur)), ...LB.catalog(K(cur), K(cur) === 'rhythm' ? rowSel : isS(cur) ? phr : null)]);
  const usedId = () => { if (smpl) return heard; const T = P.tr[cur]; if (isS(cur)) return phr == null ? T.snd : smpOf(cur)?.[phr]; return K(cur) === 'rhythm' ? T.smp?.[rowSel] || T.snd : K(cur) === 'kick' ? T.smp?.K || T.snd : T.snd; };
  let want = 0, heard = null;
  async function use(id) { // suena en cuanto termina de cargar; si eliges otro antes, gana el último
    const t = cur, k = K(t) === 'kick' ? 'K' : rowSel, me = ++want, mio = id.startsWith('m:') && MIOS.find(x => 'm:' + x.id === id); if (mio) id = mio.snd; if (smpl) { heard = id; rows(); } if (!await LB.load(id)) return toast('No se ha podido cargar ese sonido. Comprueba la conexión.'); const raw = smpl && !!LB.tune(id) && !L.playing && !pitched(); if (LB.tune(id) && !raw) await LB.fit(id, P);
    if (me !== want) return; if (smpl) return E.preview(id, group(id)?.row, raw); if (!P.tr[t]) return;
    if (id.startsWith('s:')) { const r = phr; edit(() => (((vk(t) && W(t).smp) || (P.tr[t].smp ||= {}))[r] = id)); return E.preview(id); }
    if (id.startsWith('v:')) { edit(() => { const T = P.tr[t], was = isV(t); T.snd = id; T.smp = {}; if (!was) { delete T.arp; delete T.like; T.role ||= 'voz'; PR.write(P, t); } }); if (!L.playing) play(); return; }
    if (K(t) === 'vox' && (id[0] === 'S' || isS(t))) { const smp = LB.setRows(id); await Promise.all(Object.values(smp).map(LB.load)); if (me !== want || !P.tr[t]) return; edit(() => { const T = P.tr[t], had = T.notes.length, was = isS(t); if (isV(t)) delete T.b; delete T.alt; T.snd = id; T.smp = smp; if (had && (!was || id[0] !== 'S' || LB.partes(id))) D.idea(P, t); else if (had) for (const c of ['c', 'd']) delete T[c]; if (P.auto && had && id[0] === 'S') PR.develop(P, [t]); }); return demo(t, null, 0); }
    edit(() => { const T = P.tr[t]; if (drumK(t) && !/^k:[^:]+$/.test(id)) (T.smp ||= {})[k] = id; else { T.snd = id; T.smp = {}; } delete T.syn; if (mio) T.syn = { ...mio.syn, n: mio.n }; if (LB.tune(id)) D.follow(P, t); }); if (K(t) === 'loop') { if (LB.tune(id)) await LB.fit(id, P); E.join(t); }
    demo(t, k);
  }
  function step(d) { smpl = false; phr = null; const c = LB.catalog(K(cur)), id = K(cur) === 'rhythm' ? P.tr[cur].snd : usedId(), g = c.find(g => g.items.some(x => x[0] === id)) || c[0], i = g.items.findIndex(x => x[0] === id); use(g.items[(i + d + g.items.length) % g.items.length][0]); }
  let lc = 0, items = [];
  const RH = 50;
  function openLib(row) {
    if (isP(cur)) return closeLib();
    smpl = false; phr = isS(cur) && row != null ? +row : null; if (row && !isS(cur)) rowSel = row; $('lib').hidden = false; $('lib-q').value = ''; const c = cat(), id = usedId(); lc = Math.max(0, c.findIndex(g => g.items.some(x => x[0] === id))); list(true);
  }
  function openSamples() { smpl = true; heard = null; lc = 0; $('lib').hidden = false; $('lib-q').value = ''; list(true); }
  function closeLib() { $('lib').hidden = true; smpl = false; E.hush(); }
  async function drop(id) { // del explorador a la canción
    if (!await LB.load(id)) return toast('No se ha podido cargar ese sonido. Comprueba la conexión.'); const row = group(id)?.row, room = () => P.order.length < D.MAX || (toast('Ya hay 34 pistas. Borra alguna para añadir más.'), false), nm = LB.name(id); let msg = '', had = null;
    if (id[0] === 's') {
      const free = t => [0, 1, 2, 3, 4, 5, 6].find(r => !P.tr[t].smp?.[r]), mix = t => P.tr[t]?.snd === 'S:mix' && free(t) != null, t = mix(cur) ? cur : P.order.find(mix); if (!t && !room()) return;
      edit(() => { cur = t || D.add(P, 'vox', 'S:mix'); const T = P.tr[cur], r = free(cur), n = LB.steps(id, P); (T.smp ||= {})[r] = id; const busy = s => T.notes.some(x => s >= x.s && s < x.s + x.l), gap = s => { let l = 0; while (s + l < 32 && l < n && !busy(s + l)) l++; return l; }; const s = [0, 16, 8, 24, 4, 12, 20, 28].find(s => gap(s) >= Math.min(n, 4)); if (s != null) T.notes.push({ s, l: gap(s), r }); }); msg = `«${nm}», en la fila ${free(cur) == null ? 7 : free(cur)} de Tus samples.`;
    } else if (id[0] === 'i') {
      if (!room()) return; const m = LB.inst(id)?.[0].m ?? 60; edit(() => { cur = D.add(P, m < 47 ? 'bass' : 'lead', id); D.idea(P, cur); }); msg = `«${nm}» ya es un instrumento: tócalo con el teclado o ábrelo en Sinte.`;
    } else if (row) {
      const k = row === 'K' ? 'kick' : 'rhythm', t = K(cur) === k ? cur : P.order.find(t => K(t) === k); if (!t && !room()) return;
      edit(() => { cur = t || D.add(P, k, 'k:club'); (P.tr[cur].smp ||= {})[row] = id; }); msg = `«${nm}» ya es tu ${row === 'K' ? 'bombo' : 'sonido de ' + D.INFO.rhythm.rows.find(x => x[0] === row)[1].toLowerCase()}. ${t ? '' : 'Pon los golpes en la rejilla.'}`; LB.load(P.tr[cur].snd);
    } else {
      if (!room()) return; edit(() => { cur = D.add(P, id[0] === 'l' ? 'loop' : 'vox', id); if (id[0] !== 'l') P.tr[cur].notes = [0, 1, 2, 3].map(i => ({ s: i * 8, l: 8, r: i })); const m = LB.tune(id); if (m) { const M = PR.MIX[D.roleOf(P, cur)]; P.tr[cur].vol = m.r === 'bajo' ? 0.8 : Math.min(0.75, M.vol); P.tr[cur].space = m.r === 'bajo' ? 0 : 0.15; had = D.follow(P, cur); } });
      msg = `«${nm}», en pista nueva.` + (had ? ` La canción sigue ahora sus acordes${had === 'tono' ? ` y su tono, ${D.NOTES[P.key]} menor` : ''}.` : ''); if (LB.tune(id)) await LB.fit(id, P);
    }
    E.hush(); toast(msg); if (id[0] === 'l') E.join(cur); if (!L.playing && id[0] !== 'k') play();
  }
  function list(reset) {
    const c = cat(), s = $('lib-q').value.trim().toLowerCase(), norm = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); let h = '';
    $('lib').classList.toggle('smp', smpl); $('lib-t').textContent = smpl ? 'Samples' : NM(cur); $('lib-r').innerHTML = smpl ? TABS.map(n => `<button data-tab="${n}" aria-pressed="${!s && n === tab}">${n}</button>`).join('') : isS(cur) ? `<button data-row="" aria-pressed="${phr == null}">Todas</button>` + [0, 1, 2, 3, 4, 5, 6].map(r => `<button data-row="${r}" aria-pressed="${phr === r}">Fila ${r + 1}</button>`).join('') : K(cur) === 'rhythm' ? D.INFO.rhythm.rows.map(([k, n]) => `<button data-row="${k}" aria-pressed="${k === rowSel}">${n}</button>`).reverse().join('') : '';
    c.forEach((g, i) => { h += `<button data-c="${i}" aria-pressed="${!s && i === lc}">${g.n}<small>${g.items.length}</small></button>`; });
    const st = $('lib-c').scrollTop; $('lib-c').innerHTML = h + '<button data-pk class="pk">+ Meter mis samples</button>'; $('lib-c').scrollTop = st;
    items = s ? (smpl ? LB.samples().filter(g => !g.dup) : c).flatMap(g => g.items.filter(x => norm(`${x[1]} ${x[2]} ${g.n}`).includes(norm(s)))) : c[lc].items; const l = $('lib-l');
    if (reset) { const i = items.findIndex(x => x[0] === usedId()); l.scrollTop = 0; rows(); l.scrollTop = Math.max(0, i * RH - 120); q('#lib-c [aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); }
    rows();
  }
  function rows() { // solo dibuja lo visible: hay carpetas con miles
    const l = $('lib-l'), a = Math.max(0, Math.floor(l.scrollTop / RH) - 4), id = usedId();
    l.innerHTML = `<div style="height:${items.length * RH + 12}px">${items.slice(a, a + Math.ceil(l.clientHeight / RH) + 10).map((x, i) => `<button tabindex="-1" role="option" data-id="${x[0]}" style="top:${(a + i) * RH + 5}px" aria-selected="${x[0] === id}"><b>${esc(x[1])}</b>${x[2] ? `<small>${esc(x[2])}</small>` : ''}</button>${smpl ? `<button class="plus" data-plus="${x[0]}" style="top:${(a + i) * RH + 5}px" aria-label="Añadir ${esc(x[1])} a la canción" title="Añadir a la canción">+</button>` : ''}`).join('')}</div>`;
    if (!items.length) l.innerHTML = smpl && tab === 'Míos' && !$('lib-q').value ? '<div class="vac"><b>Trae tus packs</b><p>Sube un .zip o los archivos sueltos. Escucho cada uno, lo pongo en su cajón y los que tienen nota los puedes tocar con el teclado. No salen de tu dispositivo.</p><button class="txt go" data-pk>Elegir archivos</button></div>' : '<p style="padding:0 16px;color:var(--soft)">Nada con ese nombre.</p>';
  }
  $('lib-l').addEventListener('scroll', rows); $('lib-q').oninput = () => { $('lib-l').scrollTop = 0; list(false); }; $('lib-x').onclick = closeLib;
  $('lib-l').addEventListener('click', e => { if (e.target.closest('[data-pk]')) return $('pk-f').click(); const add = e.target.closest('[data-plus]')?.dataset.plus; if (add) return drop(add); const id = e.target.closest('[data-id]')?.dataset.id; if (id) use(id); });
  $('lib-l').addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const i = Math.max(0, Math.min(items.length - 1, items.findIndex(x => x[0] === usedId()) + d)); if (!items[i]) return; use(items[i][0]); const l = $('lib-l'); if (i * RH < l.scrollTop) l.scrollTop = i * RH; if (i * RH + RH > l.scrollTop + l.clientHeight) l.scrollTop = i * RH - l.clientHeight + RH * 1.5; });
  $('lib-c').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('pk' in b.dataset) return $('pk-f').click(); lc = +b.dataset.c; $('lib-q').value = ''; $('lib-l').scrollTop = 0; list(false); });
  $('lib-r').addEventListener('click', e => { const n = e.target.dataset.tab; if (n) { tab = n; lc = 0; $('lib-q').value = ''; return list(true); } const r = e.target.dataset.row; if (r != null) openLib(r === '' ? undefined : r); });

  $('panel').addEventListener('click', async e => {
    const r = e.target.closest('[data-row]'); if (r) return openLib(r.dataset.row);
    const b = e.target.closest('[data-a]'); if (!b) return; const t = cur, T = P.tr[t], a = b.dataset.a;
    if (a === 'lib') return $('lib').hidden ? openLib() : closeLib();
    if (a === 'chop') { mark(); const r = D.roleOf(P, t); Object.assign(T, { k: 'vox', snd: 'S:~' + T.snd.slice(2), role: r, space: 0.2 }); delete T.alt; T.smp = LB.setRows(T.snd); D.sing(P, T); changed(); LB.ensure(P); return toast('Cada fila es un trozo de medio compás. Muévelos, repítelos o pide otra idea.'); }
    if (a === 'whole') { mark(); Object.assign(T, { k: 'loop', snd: 'l:' + T.snd.slice(3), smp: {}, notes: [{ s: 0, l: 32, r: 0 }] }); delete T.b; delete T.alt; changed(); await LB.fit(T.snd, P); return E.join(t); }
    if (a === 'prev' || a === 'next') return step(a === 'next' ? 1 : -1);
    if (a === 'page') { page = +b.dataset.i; return panel(); } if (a === 'gz') { gz = Math.max(1, Math.min(5, gz * (b.dataset.i > 0 ? 1.4 : 1 / 1.4))); return panel(); }
    if (a === 'cel') { ns.clear(); side = +b.dataset.i; const B = W(t); if (side === 1 && !B.b && !B.c) { if (vk(t)) edit(() => V(t, true)); else edit(() => PR.vary(P, t)); } return panel(); }
    if (a === 'vista') { vista = b.dataset.i; guarda = false; if (vista === 'sinte' && !tec && !drumK(t) && !narrow.matches && innerHeight > 760) { toggleKeys(); } if (vista === 'sinte') LB.ensure(P).then(() => cur === t && !kd && !asa && panel()); return panel(); }
    if (a === 'toca') return oye(); if (a === 'guarda') { guarda = true; return panel(); }
    if (a === 'limpia') { edit(() => delete P.tr[t].syn); return oye(); }
    if (a === 'azar') { edit(() => { const L = SI.CARP[K(t) === 'vox' ? 'lead' : K(t)].flatMap(g => g.items); if (!puro(t)) { T.snd = L[Math.random() * L.length | 0][0]; T.smp = {}; } T.syn = { ...SI.azar(K(t) === 'vox' ? 'lead' : K(t)), de: T.snd, n: SI.nombre() }; }); return oye(); }
    if (a === 'solo') { P.solo = P.solo === t ? null : t; return render(); }
    if (a === 'upload') { fileFor = t; return $('file').click(); } if (a === 'more') return $('pop').hidden ? trackMenu(b) : ($('pop').hidden = true); if (a === 'auto') return edit(() => (P.auto = !P.auto)); if (a === 'nivel') { edit(() => { P.nivel = !P.nivel; if (P.nivel) for (const t of P.order) delete P.tr[t].mano; }); return nivelar(200); }
    edit(() => {
      if (a === 'lock') T.lock = !T.lock; if (a === 'mute') T.on = !T.on; if (a === 'arp') T.arp ? delete T.arp : (T.arp = 'sube'); if (a === 'idea') { ideaAt(t); T.on = true; if (K(t) === 'chords' && !P.auto && P.order.filter(x => K(x) === 'chords').length === 1) D.chords(P); }
      if (a === 'short' || a === 'long') T.long = a === 'long'; if (a === 'clear') { const Q = V(t, true); if (Q.pat) Q.pat = {}; else Q.notes = []; if (!side) for (const c of ['b', 'c', 'd']) delete Q[c]; }
      if (a === 'rich') P.rich = !P.rich; if (a === 'prog') D.chords(P);
    });
  });
  $('panel').addEventListener('change', e => { const i = e.target.dataset.ch; if (i != null) { edit(() => ((P.song[sel].ch || P.chords)[i] = +e.target.value)); const C = P.song[sel].ch || P.chords; if (!L.playing) E.audition({ t: cur, k: 'chords', midi: D.voicings({ ...P, chords: C })[i], root: root(C[i]), l: 6 }); } });

  // Rejilla: pintar golpes, poner y alargar notas
  let drag = null, ns = new Set(), nAt = null, gz = 1; // ns: notas elegidas · nAt: dónde pegar · gz: lupa de la rejilla
  const rowsOf = t => { const r = D.INFO[K(t)].rows; return Array.isArray(r) ? r.length : r; }, onAt = (Q, r, s) => Q.notes.find(n => n.r === r && s >= n.s && s < n.s + n.l);
  const fits = (T, s, r) => T.notes.find(n => s >= n.s && s < n.s + n.l && (r == null || n.r === r));
  // Poner notas donde ya hay otras: en la misma fila, la nueva manda
  function lay(Q, L) { const S = new Set(L); for (const n of L) { n.s = Math.max(0, Math.min(31, n.s)); n.l = Math.max(1, Math.min(32 - n.s, n.l)); } Q.notes = Q.notes.filter(x => S.has(x) || !L.some(n => n.r === x.r && x.s >= n.s && x.s < n.s + n.l)); for (const x of Q.notes) if (!S.has(x)) for (const n of L) if (n.r === x.r && x.s < n.s && x.s + x.l > n.s) x.l = n.s - x.s; for (const n of L) if (!Q.notes.includes(n)) Q.notes.push(n); }
  // Otra idea: si estás en una variante, solo cambia la variante
  function ideaAt(t) { const k = vk(t), T = P.tr[t]; if (!k || T.like) return PR.write(P, t); const F = ['notes', 'pat', 'b', 'c', 'd', 'smp'], base = Object.fromEntries(F.map(f => [f, T[f]])), alt = T.alt, y = T.y; if (alt[k].smp) T.smp = { ...alt[k].smp }; PR.write(P, t); alt[k] = Object.fromEntries(F.filter(f => T[f] && (f !== 'smp' || alt[k].smp)).map(f => [f, T[f]])); for (const f of F) if (base[f]) T[f] = base[f]; else delete T[f]; T.alt = alt; T.y = y; }
  function put(t, r, s) { const T = V(t, true), c = K(t) === 'lead' ? fits(T, s, r) : fits(T, s); if (c) { if (c.s === s) T.notes.splice(T.notes.indexOf(c), 1); else c.l = s - c.s; } let l = 1; if (isS(t)) { const w = LB.steps(smpOf(t)?.[r], P); while (l < w && s + l < 32 && !fits(T, s + l)) l++; } const n = { s, l, r }; T.notes.push(n); return n; }
  function cellDown(b, e) {
    const t = cur, s = +b.dataset.s; fo = 'nota'; nAt = s; if (isS(t) && !smpOf(t)?.[b.dataset.r]) { drag = null; return openLib(+b.dataset.r); }
    if (e?.shiftKey && !P.tr[t].pat) { const n = onAt(V(t), +b.dataset.r, s); drag = { t, mq: 1, r0: +b.dataset.r, s0: s, was: new Set(ns), n }; return; }
    if (!P.tr[t].pat && !P.tr[t].like && e) { const n = onAt(V(t), +b.dataset.r, s); if (n) { const q0 = b.getBoundingClientRect(), end = s === n.s + n.l - 1 && e.clientX > q0.left + q0.width * (n.l > 1 ? .35 : .6); drag = { t, mvn: 1, n, r0: +b.dataset.r, s0: s, end, copy: e.altKey, before: snap() }; if (K(t) !== 'loop') demo(t, null, n.r, 2); return; } } // una nota que ya está: se decide al soltar
    mark(); said = null; const T = V(t, true);
    if (T.pat) { const k = b.dataset.r, row = T.pat[k] ||= Array(32).fill(0), v = row[s] ? 0 : .85; row[s] = v; drag = { t, k, v }; if (v) demo(t, k); }
    else {
      const r = +b.dataset.r, n = onAt(T, r, s); ns.clear();
      if (n) { T.notes.splice(T.notes.indexOf(n), 1); drag = null; }
      else { drag = { t, n: put(t, r, s) }; if (K(t) !== 'loop') demo(t, null, r, 2); }
    }
    changed();
  }
  $('panel').addEventListener('pointerdown', e => { const b = e.target.closest('.grid .c'); if (!b || e.button) return; e.preventDefault(); cellDown(b, e); });
  $('panel').addEventListener('click', e => { const b = e.target.closest('.grid .c'); if (b && e.detail === 0) { const { r, s } = b.dataset; cellDown(b); drag = null; q(`#panel .c[data-r="${r}"][data-s="${s}"]`)?.focus(); } });
  $('panel').addEventListener('wheel', e => { if ((!e.ctrlKey && !e.metaKey) || !e.target.closest('.gw') || narrow.matches) return; e.preventDefault(); const G = q('.gw'), r = G.getBoundingClientRect(), x = e.clientX - r.left, at = (G.scrollLeft + x) / gz; gz = Math.max(1, Math.min(5, gz * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .008))); q('.grid').style.setProperty('--gz', gz); G.scrollLeft = at * gz - x; }, { passive: false });
  addEventListener('pointermove', e => {
    if (!drag) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.grid .c'); if (!b) return; const s = +b.dataset.s, d = drag;
    if (d.mq) { const Q = V(d.t), r = +b.dataset.r, [a, z] = [Math.min(d.s0, s), Math.max(d.s0, s)], [lo, hi] = [Math.min(d.r0, r), Math.max(d.r0, r)]; if (s === d.s0 && r === d.r0 && !d.moved) return; d.moved = 1; ns = new Set([...d.was, ...Q.notes.filter(n => n.r >= lo && n.r <= hi && n.s <= z && n.s + n.l > a)]); panel(); return bench(); }
    if (d.mvn) {
      const r = +b.dataset.r, ds = s - d.s0, dr = K(d.t) === 'chords' || K(d.t) === 'loop' ? 0 : r - d.r0; if (!d.moved) { if (!ds && !dr) return; undo.push(d.before); redo = []; dirty = true; said = null; d.moved = 1; const Q = V(d.t, true); if (!Q.notes.includes(d.n)) d.n = onAt(Q, d.r0, d.s0); if (!ns.has(d.n)) ns = new Set([d.n]); if (d.copy && !d.end) { const N = new Map([...ns].map(n => [n, { ...n }])); Q.notes.push(...N.values()); d.n = N.get(d.n); ns = new Set(N.values()); } d.o = [...ns].map(n => [n, n.s, n.r, n.l]); }
      const lo = Math.min(...d.o.map(x => x[1])), hi = Math.max(...d.o.map(x => x[1])), top = rowsOf(d.t) - 1; if (d.end) for (const [n, S, , l] of d.o) n.l = Math.max(1, Math.min(32 - S, l + ds)); else { const m = Math.max(-lo, Math.min(31 - hi, ds)), v = Math.max(-Math.min(...d.o.map(x => x[2])), Math.min(top - Math.max(...d.o.map(x => x[2])), dr)); for (const [n, S, r0] of d.o) { n.s = S + m; if (!isS(d.t) || smpOf(d.t)[r0 + v]) n.r = r0 + v; } if (d.v !== v && K(d.t) !== 'loop') { d.v = v; demo(d.t, null, d.n.r, 2); } } return panel();
    }
    const T = V(d.t, true); if (d.k) { if (b.dataset.r !== d.k || !!T.pat[d.k][s] === !!d.v) return; T.pat[d.k][s] = d.v; }
    else { const n = d.n, l = Math.max(1, s - n.s + 1); if (l === n.l || (s === n.s && !d.moved)) return; d.moved = true; n.l = l; T.notes = T.notes.filter(x => x === n || (K(d.t) === 'lead' && x.r !== n.r) || x.s < n.s || x.s >= n.s + l); }
    changed();
  });
  function dropNote(no) {
    const d = drag; drag = null; if (!d) return; if (d.mq) { if (!d.moved && d.n) ns.has(d.n) ? ns.delete(d.n) : ns.add(d.n); else if (!d.moved) ns.clear(); panel(); return bench(); } if (!d.mvn || no === 1 && !d.moved) return;
    if (!d.moved) { if (ns.size > 1) { ns.clear(); panel(); return bench(); } return edit(() => { const Q = V(d.t, true), n = onAt(Q, d.r0, d.s0); Q.notes = Q.notes.filter(x => x !== n); ns.clear(); }); }
    lay(V(d.t, true), [...ns]); if (ns.size === 1 && !d.end) nAt = [...ns][0].s; if (ns.size === 1) ns.clear(); changed();
  }
  addEventListener('pointerup', () => dropNote()); addEventListener('pointercancel', () => dropNote(1));

  // ---------- Teclado: toca la pista elegida con el teclado del ordenador o con el dedo ----------
  const WH = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'], WN = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17], BLK = { KeyW: 1, KeyE: 3, KeyT: 6, KeyY: 8, KeyU: 10, KeyO: 13, KeyP: 15 }, LT = { Semicolon: 'Ñ', Quote: '´' }, SCALE = [0, 2, 3, 5, 7, 8, 10];
  let tec = false, tOct = 0, chrom = false, gra = false, TK = []; const down = new Map();
  const isMel = t => ['bass', 'lead'].includes(K(t)) || (K(t) === 'vox' && !isS(t)), letra = c => LT[c] || c.slice(3), canPlay = t => P.tr[t] && !/^[ptuv]:/.test(P.tr[t].snd) && K(t) !== 'loop';
  function teclas() { // qué hace cada tecla en esta pista
    const t = cur, k = K(t); if (!canPlay(t)) return []; const low = k === 'bass' ? 36 : 60;
    if (drumK(t)) { const of = q => (k === q ? t : P.order.find(x => K(x) === q)), bk = of('kick'), br = of('rhythm'); return [...(bk ? [['K', 'Bombo', bk]] : []), ...(br ? D.INFO.rhythm.rows.map(([d, n]) => [d, n, br]) : [])].slice(0, WH.length).map(([d, n, t], i) => ({ c: WH[i], n, d, t, e: { d } })); } // la batería entera, aunque vaya en dos pistas
    if (isS(t)) return Array.from({ length: 7 }, (_, r) => ({ c: WH[r], r, n: smpOf(t)?.[r] ? LB.name(smpOf(t)[r]) : '', e: { r, q: smpOf(t)?.[r], midi: [60], l: 64 } })).filter(x => x.n);
    if (k === 'chords' && !chrom) return D.DEG.map((g, i) => ({ c: WH[i], g, n: D.chordName(P, g), e: { r: 0, midi: D.voicings({ ...P, chords: [g, g, g, g] })[0].map(m => m + 12 * tOct), root: root(g) } }));
    if (!chrom) { const b = low + ((P.key % 12) - (P.key > 6 ? 12 : 0)) + 12 * tOct; return WH.map((c, i) => { const m = b + SCALE[i % 7] + 12 * Math.floor(i / 7); return { c, m, n: D.noteName(P, m), e: { r: 0, midi: [m], root: root(P.chords[0]) } }; }); }
    return [...WH.map((c, i) => ({ c, m: low + WN[i] + 12 * tOct })), ...Object.entries(BLK).map(([c, x]) => ({ c, m: low + x + 12 * tOct, b: WN.indexOf(x - 1) }))].map(x => ({ ...x, n: D.noteName(P, x.m), e: { r: 0, midi: [x.m], root: root(P.chords[0]) } }));
  }
  function keysUI() {
    const el = $('tec'); el.hidden = !tec; $('tec-b').setAttribute('aria-pressed', tec); $('studio').classList.toggle('tecla', tec); if (!tec) return; TK = teclas(); const mel = canPlay(cur) && (isMel(cur) || K(cur) === 'chords'), wh = TK.filter(x => x.b == null), bl = TK.filter(x => x.b != null); el.style.setProperty('--c', `var(--${K(cur)})`);
    el.innerHTML = `<div class="tk"><b>${P.tr[cur] ? esc(NM(cur)) : 'Máster'}</b>${mel ? `<div class="seg"><button data-t="tono" aria-pressed="${!chrom}">En el tono</button><button data-t="todo" aria-pressed="${chrom}">Piano</button></div><div class="seg"><button data-t="oct-" aria-label="Octava abajo" title="Octava abajo (Z)">−</button><button tabindex="-1" class="oc">Octava ${tOct > 0 ? '+' : ''}${tOct}</button><button data-t="oct+" aria-label="Octava arriba" title="Octava arriba (X)">+</button></div>` : ''}<button class="txt rec" data-t="rec" aria-pressed="${gra}" title="Grabar (R)"><i></i>${gra ? 'Grabando' : 'Grabar'}</button></div>
      <div class="kys${wh.length > 7 || mel ? '' : ' pads'}">${wh.map(x => `<button data-c="${x.c}" class="wk"><b>${esc(x.n)}</b><kbd>${letra(x.c)}</kbd></button>`).join('')}${bl.map(x => `<button data-c="${x.c}" class="bk" style="left:${(x.b + 1) / wh.length * 100}%;width:${62 / wh.length}%"><kbd>${letra(x.c)}</kbd></button>`).join('')}${TK.length ? '' : '<p>Elige una pista con notas o golpes y tócala desde aquí.</p>'}</div>`;
  }
  const posNow = () => { const now = L.ctx.currentTime - (L.ctx.outputLatency || 0), i = seg.sec < 0 ? Math.min(sel, P.song.length - 1) : seg.sec; return { i, bar: seg.bar, st: seg.step + Math.min(1, Math.max(0, (now - seg.t) / seg.d)) }; };
  function press(c, id = c) {
    if (down.has(id)) return; const x = TK.find(x => x.c === c); if (!x) return; if (!x.d && !x.e.q && K(cur) !== 'chords') for (const [i, o] of down) if (K(cur) === 'bass') release(i); const t = x.t || cur, h = { x, t, off: null }; down.set(id, h); try { h.off = E.hold({ t, k: K(t), ...x.e }); } catch { /* aún cargando */ } q(`#tec [data-c="${c}"]`)?.classList.add('dn');
    if (gra) { if (!L.playing) play(); if (seg) h.rec = note(t, x); }
  }
  function release(id) { const h = down.get(id); if (!h) return; down.delete(id); if (!h.x.d && !(h.x.e.q && !h.rec)) h.off?.(); q(`#tec [data-c="${h.x.c}"]`)?.classList.remove('dn'); if (h.rec && P.tr[h.t]) { const p = posNow(), l = Math.round((p.bar - h.rec.p.bar) * 16 + p.st - h.rec.p.st); h.rec.n.l = Math.max(1, Math.min(32 - h.rec.n.s, l)); h.rec.n.r != null && lay(h.rec.Q, [h.rec.n]); changed(); } }
  function note(t, x) { // apunta lo que tocas, clavado a la rejilla
    const p = posNow(); let st = Math.round(p.st), bar = p.bar; if (st > 15) { st = 0; bar++; } if (gra === 1) { mark(); gra = 2; } if (p.i !== sel) { sel = p.i; point(); }
    const T0 = MS.own(P, t); side = E.cellIx(W(t), K(t), bar); const Q = V(t, true), s = (bar % 2) * 16 + st; if (x.d) { (Q.pat[x.d] ||= Array(32).fill(0))[s] = .9; changed(); return null; }
    let n = { s, l: 1, r: x.r || 0 }; if (K(t) === 'chords') { if (x.g != null) { const C = P.song[sel].ch || (P.chords = [...P.chords]); C[bar % 4] = x.g; } } else if (x.m != null) { const deg = (P.song[sel].ch || P.chords)[bar % 4], N = rowsOf(t), R = Array.from({ length: N }, (_, r) => (K(t) === 'bass' ? D.bassMidi(P, deg, r) : D.leadMidi(P, r)) + 12 * (T0.oct || 0)); let b = 0; R.forEach((m, r) => { if (Math.abs(m - x.m) < Math.abs(R[b] - x.m)) b = r; }); n.r = b; if (x.m !== R[b]) n.x = x.m - R[b]; }
    lay(Q, [n]); changed(); return { n, Q, p };
  }
  function toggleKeys() { tec = !tec; if (!tec) { for (const i of [...down.keys()]) release(i); gra = false; } else LB.ensure(P); keysUI(); relay(); }
  $('tec-b').onclick = toggleKeys;
  $('tec').addEventListener('click', e => { const a = e.target.closest('[data-t]')?.dataset.t; if (!a) return; if (a === 'tono' || a === 'todo') chrom = a === 'todo'; if (a === 'oct-' || a === 'oct+') tOct = Math.max(-2, Math.min(2, tOct + (a === 'oct+' ? 1 : -1))); if (a === 'rec') recOn(); keysUI(); });
  function recOn() { gra = gra ? false : 1; if (gra) { if (!canPlay(cur)) { gra = false; return toast('Elige una pista con notas o golpes.'); } if (!cycle) { cycle = true; L.want = 'loop'; } if (!L.playing) play(); toast('Toca encima. Cada vuelta suma lo que toques, clavado al ritmo.'); } keysUI(); }
  const slide = new Map(); $('tec').addEventListener('pointerdown', e => { const b = e.target.closest('[data-c]'); if (!b) return; e.preventDefault(); slide.set(e.pointerId, b.dataset.c); press(b.dataset.c, 'p' + e.pointerId); });
  addEventListener('pointermove', e => { if (!slide.has(e.pointerId)) return; const c = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#tec [data-c]')?.dataset.c; if (c && c !== slide.get(e.pointerId)) { release('p' + e.pointerId); slide.set(e.pointerId, c); press(c, 'p' + e.pointerId); } });
  for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => { if (slide.delete(e.pointerId)) release('p' + e.pointerId); });
  addEventListener('keyup', e => { if (down.has(e.code)) release(e.code); }); addEventListener('blur', () => { for (const i of [...down.keys()]) release(i); });

  // ---------- Transporte ----------
  $('key').innerHTML = D.NOTES.map((n, i) => `<option value="${i}">${n} menor</option>`).join('');
  $('name').oninput = e => { dirty = true; P.name = e.target.value || 'Sin título'; save(); };
  for (const id of ['name', 'bpm']) $(id).addEventListener('keydown', e => e.key === 'Enter' && e.target.blur());
  $('bpm').onchange = e => { const v = Math.max(70, Math.min(150, Math.round(+e.target.value) || P.bpm)); e.target.value = v; edit(() => (P.bpm = v)); };
  $('key').onchange = e => edit(() => (P.key = +e.target.value));
  $('undo').onclick = () => swap(undo, redo);
  // ---------- Tu gusto ----------
  const U = Y.gusto; { const g = store.get('songs')?._gusto; U.load(g); }
  U.setSave(() => { keep({ id: '_gusto', ...U.G }); if (!inStudio) doors(); });
  $('heart').onclick = () => { if (!P.order.length) return toast('Todavía no hay nada que me pueda gustar a mí también.'); const on = P.voto === 1; mark(); U.like(P, on ? -1 : 1); P.voto = on ? 0 : 1; changed(); toast(on ? 'Vale, lo olvido.' : 'Apuntado: las próximas tirarán hacia aquí.'); };
  const dU = $('d-gusto'), guV = v => { for (const x of ['main', 'work']) $('gu-' + x).hidden = x !== v; q('.close', dU).hidden = v === 'work'; }; let uCtl = null, mcp = null;
  function guMain(note) {
    const n = Object.values(U.G.votos).length; $('gu-sum').textContent = note || U.G.fuera?.frase || U.sum() || 'Aún no sé qué te gusta. Súbeme un par de canciones y todo lo que haga tirará hacia ahí.'; $('gu-on').checked = U.G.on; $('gu-go').hidden = !U.any();
    $('gu-list').innerHTML = (U.G.fuera ? `<div class="it"><span class="tx"><b>Tu Spotify</b><small>${U.G.fuera.n} canciones. ${Object.entries(U.G.fuera.estilos).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => esc(D.SCENES[k].n.split(',')[0])).join(', ')}</small></span><button class="txt" data-gx="_sp">Olvidar</button></div>` : '') + U.G.refs.map(r => `<div class="it"><span class="tx"><b>${esc(r.name)}</b><small>${r.bpm} BPM, ${D.NOTES[r.major ? (r.key + 3) % 12 : r.key]} ${r.major ? 'mayor' : 'menor'}. Se parece a ${esc(D.SCENES[r.est[0][0]]?.n.split(',')[0] || 'nada')}</small></span><button class="txt" data-gx="${esc(r.id)}" aria-label="Olvidar ${esc(r.name)}">Olvidar</button></div>`).join('') + (n ? `<div class="it"><span class="tx"><b>Lo que has marcado aquí</b><small>${n} ${n === 1 ? 'cosa apuntada' : 'cosas apuntadas'}</small></span><button class="txt" data-gx="_vo">Olvidar</button></div>` : ''); guV('main');
  }
  $('go-gus').onclick = () => { guMain(); if (!dU.open) dU.showModal(); }; q('.close', dU).onclick = () => dU.close(); dU.addEventListener('click', e => e.target === dU && !uCtl && dU.close()); dU.addEventListener('cancel', e => uCtl && e.preventDefault()); $('gu-stop').onclick = () => uCtl?.abort();
  $('gu-on').onchange = e => { U.G.on = e.target.checked; keep({ id: '_gusto', ...U.G }); }; $('gu-up').onclick = () => $('gu-f').click(); $('gu-f').onchange = e => { const L = [...e.target.files]; e.target.value = ''; if (L.length) guTake(L); };
  $('gu-list').onclick = e => { const x = e.target.closest('[data-gx]')?.dataset.gx; if (!x) return; if (x === '_sp') U.G.fuera = null; else if (x === '_vo') U.G.votos = {}; else U.G.refs = U.G.refs.filter(r => r.id !== x); keep({ id: '_gusto', ...U.G }); doors(); guMain(); };
  async function guTake(L) {
    if (uCtl) return; const c = (uCtl = new AbortController()); L = L.slice(0, 12); let ok = 0, bad = 0; guV('work'); if (!dU.open) dU.showModal();
    for (let i = 0; i < L.length && !c.signal.aborted; i++) { const nm = L[i].name.replace(/\.[^.]+$/, '').replace(/_+/g, ' '); $('gu-m').textContent = `Escucho «${nm.slice(0, 40)}»${L.length > 1 ? `, ${i + 1} de ${L.length}` : ''}`; $('gu-b').value = i / L.length; try { const b = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await L[i].arrayBuffer()), r = await U.hear(nm, b, { signal: c.signal, say: p => ($('gu-b').value = (i + p) / L.length) }); U.G.refs = [r, ...U.G.refs.filter(x => x.name !== r.name)].slice(0, 40); ok++; } catch (x) { if (x.name === 'AbortError') break; bad++; } }
    uCtl = null; if (ok) { U.G.fuera && (U.G.fuera.frase = U.G.fuera.frase); keep({ id: '_gusto', ...U.G }); doors(); } guMain(ok ? U.sum() : ''); if (bad) toast(`${bad === 1 ? 'Una no la he podido' : bad + ' no las he podido'} leer. Prueba con MP3, WAV o M4A.`);
  }
  $('gu-go').onclick = async () => { dU.close(); await open(D.create('vacio', { name: freeName('A tu gusto', songs()) }), $('go-gus'), true); produce(N => { const a = U.style(), b = Math.random() < 0.35 ? U.style() : a; PR.build(N, { a, b: b === a ? undefined : b, gusto: 1, auto: true, vary: 1 }); return { t: `${D.SCENES[a].n}${b !== a ? ' con ' + D.SCENES[b].n : ''}`, w: 'Elegido por lo que sé de tu gusto. Si acierto, dale al corazón y afino más.' }; }); };
  // ---------- Mi Spotify ----------
  // Por el conector llegan nombres y enlaces, nunca el audio. Con un nombre, Claude sabe a qué suena y el productor monta una original con ese rollo
  const SP = Y.spoti, dS = $('d-spot'); let spL = [], spC = null, spOn = -1, spX = null, spV = '';
  if (window.claude?.use) claude.use('mcp').then(m => { mcp = m; $('gu-sp').hidden = !m; }, () => {});
  const spShow = v => { $('sp-main').hidden = v !== 'main'; $('sp-get').hidden = v !== 'get'; if (v === 'main') $('sp-t').textContent = 'Mi Spotify'; }, tone = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  function spList() {
    qa('[data-sv]', dS).forEach(b => b.setAttribute('aria-pressed', b.dataset.sv === spV));
    $('sp-l').innerHTML = spL.map((x, i) => `<div class="song${i === spOn ? ' on' : ''}"><button data-si="${i}" aria-expanded="${i === spOn}"><i style="--h:${tone(x.name + x.by)}" aria-hidden="true">${esc([...x.name][0].toUpperCase())}</i><span><b>${esc(x.name)}</b><small>${esc(x.by || (x.kind === 'playlist' ? 'Lista' : ''))}</small></span></button>${i !== spOn ? '' : `<div class="btns">${x.kind === 'playlist' ? `<button class="txt go" data-sa="lista">Ver canciones</button>` : `<button class="txt go" data-sa="rollo">Una con este rollo</button><button class="txt" data-sa="meter">Meter la canción</button>`}${x.url ? `<a class="txt" href="${esc(x.url)}" target="_blank" rel="noopener">Abrir en Spotify</a>` : ''}</div>`}</div>`).join('');
    $('sp-learn').hidden = !sample || spL.filter(x => x.kind === 'track').length < 3;
  }
  async function spLook(q, name) {
    spC?.abort(); const c = (spC = new AbortController()); spV = q; spL = []; spOn = -1; spShow('main'); spList(); dS.classList.add('wait'); $('sp-m').textContent = name ? `Busco «${name}»…` : 'Miro tu Spotify…';
    try { if (!mcp) throw Object.assign(new Error(), { code: window.claude?.use ? 'server_not_connected' : 'x' }); const L = await SP.find(mcp, q, c.signal); if (c !== spC) return; spL = L; $('sp-m').textContent = L.length ? (L.length > 17 ? 'Spotify me da veinte cada vez. Si falta alguna, búscala.' : '') : q === 'ahora' ? 'Ahora mismo no suena nada en tu Spotify.' : 'No ha salido nada. Prueba con otras palabras.'; if (L.length === 1) spOn = 0; }
    catch (x) { if (c !== spC || x?.code === 'cancelled') return; $('sp-pg').open = true; $('sp-m').textContent = window.claude?.use ? SP.why(x) : 'Esto solo funciona dentro de claude.ai, con tu Spotify conectado.'; }
    dS.classList.remove('wait'); spList();
  }
  const spOpen = () => { dU.open && dU.close(); spShow('main'); if (!dS.open) dS.showModal(); if (!spL.length) spLook('gustan'); };
  $('go-spo').onclick = spOpen; $('gu-sp').onclick = spOpen; q('.close', dS).onclick = () => dS.close(); dS.addEventListener('click', e => e.target === dS && dS.close()); dS.addEventListener('close', () => { spC?.abort(); dS.classList.remove('wait'); });
  $('sp-v').onclick = e => { const v = e.target.closest('[data-sv]')?.dataset.sv; if (v) spLook(v); }; $('sp-q').onsubmit = e => { e.preventDefault(); const t = $('sp-i').value.trim(); if (t) spLook(t, t); };
  let spH = ''; $('sp-ta').addEventListener('paste', e => { spH = e.clipboardData?.getData('text/html') || ''; }); $('sp-ta').addEventListener('input', e => { if (!/paste/i.test(e.inputType || '')) spH = ''; });
  $('sp-pb').onclick = () => { const L = SP.paste($('sp-ta').value, spH); if (!L.length) { $('sp-m').textContent = 'No he encontrado canciones ahí. Prueba con una por línea: título - artista.'; return; } spC?.abort(); dS.classList.remove('wait'); spV = ''; spL = L; spOn = -1; $('sp-m').textContent = `${L.length} ${L.length === 1 ? 'canción' : 'canciones'} de tu lista. Toca una.`; $('sp-pg').open = false; spList(); $('sp-t').focus(); };
  $('sp-l').onclick = async e => {
    const i = e.target.closest('[data-si]')?.dataset.si, a = e.target.closest('[data-sa]')?.dataset.sa; if (i != null) { spOn = +i === spOn ? -1 : +i; spList(); return q(`[data-si="${i}"]`, dS)?.focus(); } if (!a) return; const x = spL[spOn];
    if (a === 'lista') return spLook(`las canciones de mi playlist "${x.name}"`, x.name);
    if (a === 'meter') { spX = x; $('sp-t').textContent = x.name; const w = encodeURIComponent(`${x.name} ${x.by}`.trim()); $('sp-bc').href = `https://bandcamp.com/search?q=${w}&item_type=t`; $('sp-bp').href = `https://www.beatport.com/search?q=${w}`; return spShow('get'); }
    dS.close(); await open(D.create('vacio', { name: freeName('Con otro rollo', songs()) }), $('go-spo'), true); ask(`Una canción original con el rollo de «${x.name}»${x.by ? `, de ${x.by}` : ''}: su tempo aproximado, su estilo, su humor y su tipo de sonidos. No copies su melodía ni su letra, y no la nombres ni en el título.`);
  };
  $('sp-back').onclick = () => { spShow('main'); spList(); }; $('sp-file').onclick = () => { zName = spX && [spX.name, spX.by].filter(Boolean).join(', '); $('pz-f').click(); };
  $('sp-learn').onclick = async () => {
    const L = spL.filter(x => x.kind === 'track').map(x => [x.name, x.by].filter(Boolean).join(', ')), c = (spC = new AbortController()); dS.classList.add('wait'); $('sp-m').textContent = 'Pienso a qué suena todo eso…';
    try { const r = U.outside(await sample.json(U.ask(L), { modelTier: 'default', cache: false, signal: c.signal }), L); if (c !== spC) return; doors(); $('sp-m').textContent = r?.frase || 'No he sacado nada claro de estas.'; } catch (x) { if (c === spC && !c.signal.aborted) $('sp-m').textContent = 'Ahora no puedo pensarlo. Prueba en un momento.'; } dS.classList.remove('wait');
  };
  // ---------- Productor ----------
  let picked = [], ctl = null, sample = null, asked = 0; if (window.claude?.use) claude.use('sample').then(s => (sample = s), () => {});
  const dlg = $('d-prod'), view = v => { for (const x of ['main', 'hum', 'work']) $('pr-' + x).hidden = x !== v; }, work = (m, p) => { view('work'); $('pr-m').textContent = m; if (p == null) $('pr-b').removeAttribute('value'); else $('pr-b').value = p; };
  const mine = () => P.order.some(t => !P.tr[t].y || P.tr[t].lock), missing = () => PR.ROLES.length - new Set(P.order.map(t => D.roleOf(P, t))).size;
  function prodUI() {
    const n = P.order.length, more = missing(); $('pr-q').placeholder = n ? 'Más oscuro, cambia el piano por un saxo, 128 bpm' : 'Garage de sótano, con góspel y un saxo a lo lejos'; $('pr-l').textContent = n ? 'O crúzala con otro sitio: el ritmo se queda, lo demás cambia de barrio' : 'O elige un sitio. Con dos, los cruza: ritmo de uno, armonía del otro';
    $('pr-p').innerHTML = Object.entries(D.SCENES).map(([k, s]) => `<button data-place="${k}" aria-pressed="${picked.includes(k)}">${s.n}</button>`).join('');
    $('pr-go').textContent = n ? (picked[0] ? 'Crúzala' : more > 2 ? 'Ponle todas las capas' : 'Otra versión') : picked.length > 1 ? 'Crúzalos y monta la canción' : 'Monta la canción'; view('main');
  }
  function openProd() { $('pop').hidden = true; closeLib(); picked = []; prodUI(); if (!dlg.open) dlg.showModal(); }
  $('prod-b').onclick = openProd; q('.close', dlg).onclick = () => dlg.close(); dlg.addEventListener('click', e => e.target === dlg && dlg.close()); dlg.addEventListener('close', () => ctl?.abort());
  $('pr-p').addEventListener('click', e => { const k = e.target.closest('[data-place]')?.dataset.place; if (!k) return; const max = P.order.length ? 1 : 2; picked = picked.includes(k) ? picked.filter(x => x !== k) : [...picked, k].slice(-max); const q = $('pr-q').value; prodUI(); $('pr-q').value = q; });
  $('pr-stop').onclick = () => { ctl?.abort(); dlg.close(); };
  // Monta, carga, escucha cada capa, mezcla y le da al play desde el principio. Todo es un solo paso de deshacer
  async function produce(fn, say) {
    const c = (ctl = new AbortController()), me = ++asked, before = snap(), id = P.id, gone = () => c.signal.aborted || me !== asked || P.id !== id; if (L.playing) stop(); if (!dlg.open) dlg.showModal(); work('Eligiendo y escribiendo…'); await new Promise(r => setTimeout(r, 40));
    const N = JSON.parse(before); const r = fn(N) || {}; work(`Cargando ${N.order.length} capas…`); await LB.ensure(N); if (gone()) return;
    let notes = []; try { const M = await PR.listen(N, p => { if (!gone()) work(`Escucho cada capa por separado, ${Math.round(p * N.order.length)} de ${N.order.length}`, p); }); if (gone()) return; notes = PR.mix(N, M); await X.tune(N); } catch { /* sin mezcla automática también suena */ }
    undo.push(before); redo = []; dirty = true; setP(N); cur = P.order.find(t => D.roleOf(P, t) === 'voz') || P.order[0] || 'master'; side = 0; sel = 0; ph = 0; cycle = false; point(); fit(); const s = secs(P); said = { t: r.t || say || `${P.order.length} capas, ${mmss(s)}`, w: r.w || (notes.length ? 'Mezclada capa a capa. ' : '') + 'Toca cualquiera para cambiarla, o pide lo que quieras en Productor.', a: ['Lo siguiente', next], b: ['Deshacer', () => swap(undo, redo)] };
    changed(); ctl = null; dlg.close(); $('scroll').scrollLeft = 0; play();
  }
  const fresh = N => { for (const t of [...N.order]) if (N.tr[t].y && !N.tr[t].lock) { N.order.splice(N.order.indexOf(t), 1); delete N.tr[t]; for (const s of N.song) delete s.on[t]; } };
  $('pr-go').onclick = () => { const [a, b] = picked, n = P.order.length, name = k => D.SCENES[k].n;
    if (!n) return produce(N => { PR.build(N, { a, b, gusto: !a }); return { t: a ? (b ? `${name(a)} con ${name(b)}` : name(a)) + `: ${N.order.length} capas` : null }; });
    if (a) return produce(N => { PR.cross(N, a); return { t: `Cruzada con ${name(a)}` }; }); if (missing() > 2) return produce(N => { const r = PR.build(N); return { t: `${r.made} capas nuevas alrededor de lo tuyo` }; }); produce(N => { const k = PR.again(N); return { t: k ? `Otra versión: ${k} capas reescritas` : 'Está todo fijado o es tuyo: solo he cambiado el orden' }; }); };
  async function ask(text) {
    text = text.trim(); if (!text) return; let o = null, note = ''; const c = (ctl = new AbortController()), id = P.id; if (!dlg.open) dlg.showModal();
    if (sample) { work('Pensando qué le pega…'); try { o = PR.check(await sample.json(PR.prompt(P, text), { modelTier: 'default', cache: false, signal: c.signal })); if (!o.a && !o.b && !Object.keys(o.snd).length && !o.bpm && !o.sin.length && o.bright == null && !o.chords && o.space == null && !o.mom.length && o.key == null) o = null; } catch (x) { if (x?.code === 'cancelled' || c.signal.aborted) return; if (/not_granted|sampling_disabled|not_declared|capability/.test(x?.code)) sample = null; note = x?.code === 'rate_limited' ? 'Claude está ocupado ahora, así que lo he hecho a mi manera.' : 'Sin Claude, lo he montado con lo que he entendido.'; } if (c.signal.aborted || P.id !== id) return; }
    if (!o) { o = PR.understand(text); o.edit = P.order.length > 0 && !/nueva|otra canci|haz(me)? una/i.test(text); if (o.edit && !o.a && !Object.keys(o.snd).length && !o.sin.length && !o.bpm && o.key == null && o.bright == null && o.space == null) { prodUI(); $('pr-q').value = text; return toast('No lo he pillado. Prueba con «más oscuro», «un saxo», «sin voz» o «128 bpm».'); } }
    const say = o.say ? { t: o.name && !o.edit ? o.name : 'Hecho', w: o.say } : note ? { w: note } : {};
    if (o.edit && P.order.length) return produce(N => { if (o.a && !Object.keys(o.snd).length && !o.sin.length && !o.bpm && o.key == null && o.bright == null) PR.cross(N, o.a); else PR.change(N, o); return { t: 'Hecho', ...say }; });
    return produce(N => { fresh(N); if (!N.order.length) N.name = 'Mi tema'; PR.build(N, { gusto: 1, ...o, key: o.key ?? undefined, mom: o.mom?.length ? o.mom : null, auto: true }); if (o.bright || o.space != null) PR.change(N, { bright: o.bright, space: o.space }); return { t: `${N.order.length} capas, ${mmss(secs(N))}`, ...say }; });
  }
  $('pr-ask').onsubmit = e => { e.preventDefault(); const t = $('pr-q').value; $('pr-q').value = ''; ask(t); };
  $('ask').onsubmit = async e => { e.preventDefault(); const t = $('ask-q').value.trim(); if (!t) return $('ask-q').focus(); $('ask-q').value = ''; document.activeElement?.blur(); await open(D.create('vacio', { name: freeName('Mi tema', store.get('songs') || {}) }), q('.blank'), true); ask(t); };

  // Lo siguiente: una sola cosa cada vez, con su porqué y un botón que la arregla
  let adv = null;
  function tip() {
    const has = P.order.length > 0; $('tip').hidden = !has; if (!has) return; adv = said ? null : PR.advice(P)[0]; const s = said || (adv ? { t: adv.t, w: adv.w, a: [adv.b || 'Arréglalo', fix], b: ['Otra cosa', () => { (P.no ||= []).push(adv.id); dirty = true; save(); tip(); }] } : { t: 'Suena a canción', w: `${P.order.length} capas, ${mmss(secs(P))}. Sácale el vídeo o expórtala.`, a: ['Exportar', () => $('export').click()], b: ['Otra versión', () => { picked = []; $('pr-go').click(); }] });
    $('tip-t').textContent = s.t; $('tip-w').textContent = s.w || ''; $('tip-go').textContent = s.a[0]; $('tip-go').onclick = s.a[1]; $('tip-no').textContent = s.b[0]; $('tip-no').onclick = s.b[1];
  }
  const next = () => { said = null; tip(); };
  // La luz del estudio sale de la portada de la canción
  function tint() { const [a, b] = A.C[P.style] && P.style !== 'vacio' ? A.C[P.style] : ['#d8452f', '#2f6f7a'], s = $('studio').style; s.setProperty('--a1', a); s.setProperty('--a2', b); }
  async function fix() {
    const a = adv; if (!a) return; if (!a.go) return hearIt(); mark(); const r = a.go(P), id = P.order.find(t => P.tr[t].role === a.id); if (id) { cur = id; sel = Math.max(0, P.song.findIndex(s => s.on[id])); const d = P.song.findIndex(s => s.t === 'drop' && s.on[id]); if (d >= 0) sel = d; } sel = Math.min(sel, P.song.length - 1); point(); fit(); said = { t: r, w: a.t + '. Arreglado.', a: ['Lo siguiente', next], b: ['Deshacer', () => swap(undo, redo)] };
    changed(); await LB.ensure(P); if (a.id === 'momento') { const i = P.song.findIndex(s => s.m); if (i >= 0) return hear(i); } if (L.playing) { if (cycle) L.jump = sel; } else play();
  }
  let hearing = false;
  async function hearIt() { // mide cada pista de verdad y ajusta
    if (hearing) return; hearing = true; const id = P.id, k = snap(); said = { t: 'Escuchando…', w: '', a: ['…', () => {}], b: ['Déjalo', () => { hearing = false; next(); }] }; tip(); try { await LB.ensure(P); const M = await PR.listen(P, p => { if (hearing && P.id === id) $('tip-w').textContent = `${Math.round(p * P.order.length)} de ${P.order.length} pistas`; }); if (!hearing || P.id !== id) return; mark(); const n = PR.mix(P, M); await X.tune(P); said = { t: n.length ? 'Mezcla ajustada' : 'La mezcla ya estaba bien', w: n.join(' '), a: ['Lo siguiente', next], b: ['Deshacer', () => swap(undo, redo)] }; changed(); if (!L.playing) play(); } catch { said = { t: 'No he podido escucharla', w: 'Falta algún sonido por cargar.', a: ['Otra vez', () => { hearing = false; hearIt(); }], b: ['Déjalo', next] }; tip(); } finally { hearing = false; }
  }

  // Tararea y boca
  let hum = 'mel', rec = null;
  const HUM = { voz: ['Canta tu parte', 'Cuatro golpes para entrar y cuatro compases para ti. Te llevo a la nota sin cambiarte la voz, y te pongo dobles.'], mel: ['Canta una frase', 'Cuatro golpes para entrar y cuatro compases para ti. «La la la» vale. Desafina tranquilo: yo lo llevo al tono.'], rit: ['Haz el ritmo', 'Cuatro golpes para entrar y cuatro compases para ti. «Pum» es bombo, «ka» es caja y «ts» es charles.'] };
  function humUI(m) { $('hum-n').textContent = HUM[hum][0]; $('hum-m').textContent = m || HUM[hum][1]; $('hum-go').textContent = 'Grabar'; $('hum-l').style.transform = 'scaleX(0)'; $('hum-v').classList.remove('rec'); $('hum-up').hidden = $('hum-x').hidden = false; $('hum-bed').hidden = hum !== 'voz' || !P.order.length; view('hum'); }
  function singNow() { if (P.order.length >= D.MAX) return toast('Ya hay 34 pistas. Borra alguna para añadir más.'); hum = 'voz'; openProd(); humUI(); }
  qa('[data-hum]').forEach(b => (b.onclick = () => { hum = b.dataset.hum; humUI(); })); $('hum-x').onclick = prodUI; $('hum-up').onclick = () => $('hum-f').click(); $('hum-f').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { E.wake(); const r = await Y.hum.file(f); await heardYou(r, true); } catch { humUI('No puedo leer ese archivo. Prueba con una nota de voz en M4A, MP3 o WAV.'); } };
  $('hum-go').onclick = async () => {
    if (rec) { rec.done = true; return; } if (L.playing) stop(); flush(); store.set('vuelve', { id: P.id, hum, ts: Date.now() }); const sg = (rec = { aborted: false }); ctl = { abort: () => (sg.aborted = true) }; $('hum-up').hidden = $('hum-x').hidden = $('hum-bed').hidden = true; $('hum-go').textContent = 'Ya está';
    try { let base = null; if (hum === 'voz' && $('hum-b').checked && P.order.length) { $('hum-m').textContent = 'Preparo la base…'; await LB.ensure(P); const s = P.song[sel], b = await E.render(P, { from: [{ t: 'loop', bars: 4, on: s.on, at: s.at, ch: s.ch }], tail: 0.2 }); base = new AudioBuffer({ length: b.chs[0].length, numberOfChannels: 2, sampleRate: b.sr }); b.chs.forEach((c, i) => base.copyToChannel(c, i)); if (sg.aborted) return; }
      const r = await Y.hum.record(P, { base, signal: sg, onstate: s => { $('hum-v').classList.toggle('rec', !s.count); $('hum-n').textContent = s.count || (hum === 'mel' ? 'Canta' : 'Dale'); $('hum-m').textContent = s.count ? 'Prepárate…' : 'Grabando'; $('hum-l').style.transform = `scaleX(${s.count ? 0 : Math.min(1, s.at)})`; $('hum-v').style.setProperty('--lv', Math.min(1, (s.level || 0) * 3)); } }); rec = null; await heardYou(r, false); }
    catch (x) { rec = null; if (x.name === 'AbortError') return; humUI(/NotAllowed|NotFound|Security|NotReadable/.test(x.name) ? 'Aquí no llego al micro. Graba una nota de voz con el móvil y súbela: sale igual.' : 'El micro ha fallado. Prueba otra vez o sube una nota de voz.'); } finally { store.set('vuelve', null); }
  };
  // Tus tomas: lo grabado y lo afinado se quedan en este dispositivo; de cada una se apunta en qué tono y tempo la cantaste
  const tomas = store.get('tomas') || {}, tk = id => 't:' + id; LB.setTakes(async id => { const v = await idb('readonly', s => s.get(tk(id))); if (!v?.l) throw new Error('falta'); return v; }, tomas);
  async function bakeTake(id, raw, sr) { const m = tomas[id], old = raw ? null : await idb('readonly', s => s.get(tk(id))); if (!raw) { raw = Float32Array.from(old.raw, v => v / 32767); sr = old.sr; } const r = Y.toma.bake(raw, sr, { key: m.key, bpm: m.bpm }, m); if (!r) return false; const I = x => Int16Array.from(x, v => Math.max(-1, Math.min(1, v)) * 32767); await idb('readwrite', s => s.put({ raw: old?.raw || I(raw), sr, l: I(r.l), r: I(r.r) }, tk(id))); store.set('tomas', tomas); return r; }
  async function heardTake(x, sr, free) {
    work('Te afino y te pongo los dobles…'); await new Promise(r => setTimeout(r, 40)); const id = D.uid(); tomas[id] = { n: 'Tu voz', key: P.key, bpm: P.bpm, ch: [...P.chords], r: 'voz', f: 'Voz', hard: 0.55, dob: true, arm: false };
    const lat = (L.ctx.outputLatency || L.ctx.baseLatency || 0.02) + 0.035, r = await bakeTake(id, free ? Y.toma.trim(x, sr) : Y.toma.align(x, sr, P, lat), sr); if (!r) { delete tomas[id]; return humUI('No he oído una voz clara. Acércate al micro, sin ruido alrededor, y prueba otra vez.'); }
    edit(() => { const old = P.order.find(t => isT(t) && !P.tr[t].lock && t === cur); cur = old || D.add(P, 'loop', 't:' + id); Object.assign(P.tr[cur], { snd: 't:' + id, role: 'voz', vol: 0.9, space: 0.35, hp: 110, ancho: 0.12, pan: 0, lock: true }); side = 0; }); await LB.load('t:' + id); await LB.fit('t:' + id, P);
    const mv = Math.round(Math.abs(r.move)); said = { t: 'Ya cantas en la canción', w: (mv ? `Cantabas ${mv} ${mv === 1 ? 'semitono' : 'semitonos'} ${r.move > 0 ? 'por debajo' : 'por encima'} de su tono y te he movido. ` : '') + 'En la pista eliges si suena natural, afinada o robot.', a: ['Bien', next], b: ['Deshacer', () => swap(undo, redo)] }; cycle = true; point(); dlg.close(); changed(); if (!L.playing) play(); else E.join(cur);
  }
  async function heardYou({ x, sr }, free) {
    if (hum === 'voz') return heardTake(x, sr, free); if (hum === 'rit') {
      const G = Y.hum.drums(Y.hum.beats(x, sr), P, free); if (!G) return humUI('No he oído golpes claros. Acércate al micro y márcalos más.');
      edit(() => { const find = k => { const t = P.order.find(t => K(t) === k && !P.tr[t].lock); if (t) return t; const n = D.add(P, k, 'k:club'); P.tr[n].role = k === 'kick' ? 'bombo' : 'bateria'; PR.place(P, n, true); return n; }, two = Object.keys(G.b).length; if (G.a.K || G.b.K) { const T = P.tr[find('kick')]; T.pat = { K: G.a.K || Array(32).fill(0) }; delete T.y; if (two) T.b = { pat: { K: G.b.K || Array(32).fill(0) } }; else delete T.b; } const t = find('rhythm'), T = P.tr[t], keep = Object.fromEntries(Object.entries(T.pat).filter(([k]) => !/[sch]/.test(k))), f = g => ({ ...keep, ...(g.s ? { s: g.s } : {}), ...(g.h ? { h: g.h } : {}) }); T.pat = f(G.a); delete T.y; if (two) T.b = { pat: f(G.b) }; else delete T.b; cur = t; }); said = { t: 'Tu boca ya es una batería', w: 'Cambia la caja de sonidos con las flechas de la pista.', a: ['Bien', next], b: ['Deshacer', () => swap(undo, redo)] };
    } else {
      const N = Y.hum.notes(x, sr); if (!N.length) return humUI('No he oído una melodía. Canta más cerca y con la boca abierta: «la», «na», «du».'); const M = Y.hum.melody(N, P, free), B = Y.hum.bassline(N, P, free), lay = (k, role, snd, G) => { let t = K(cur) === k && !P.tr[cur].lock ? cur : P.order.find(t => D.roleOf(P, t) === role && !P.tr[t].lock); if (!t) { t = D.add(P, k, snd); P.tr[t].role = role; PR.place(P, t, true); } const T = P.tr[t]; delete T.y; delete T.like; T.notes = G.a.length ? G.a : G.b; if (G.a.length && G.b.length) T.b = { notes: G.b }; else delete T.b; cur = t; side = 0; LB.load(T.snd); };
      edit(() => lay('lead', 'melodia', 'b:vibra', M)); const nm = soundOf(cur); said = { t: `${N.length} notas, y las toca ${nm}`, w: 'Cambia el instrumento con las flechas. ¿Mejor abajo?', a: ['Pásala al bajo', () => { swap(undo, redo); edit(() => lay('bass', 'bajo', 'b:se02', B)); said = { t: 'Tu voz lleva el bajo', w: soundOf(cur), a: ['Bien', next], b: ['Deshacer', () => swap(undo, redo)] }; tip(); }], b: ['Deshacer', () => swap(undo, redo)] };
    }
    const d = P.song.findIndex(s => s.t === 'drop' && s.on[cur]); sel = d >= 0 ? d : Math.max(0, P.song.findIndex(s => s.on[cur])); cycle = true; point(); dlg.close(); changed(); LB.ensure(P).then(() => !L.playing && play());
  }
  function play() { point(); L.want = cycle ? 'loop' : 'song'; const [i, b] = MS.secAt(P, ph); if (cycle || i !== sel) E.start(sel); else E.start(i, Math.floor(b)); follow = true; ui(); }
  function stop() { E.stop(); if (gra) { gra = false; keysUI(); } ui(); head(cycle ? startOf(sel) : ph); }
  function ui() { document.body.classList.toggle('playing', L.playing); $('play').setAttribute('aria-label', L.playing ? 'Parar' : 'Reproducir'); if (!L.playing) { seg = null; qa('.now').forEach(x => x.classList.remove('now')); } }
  L.onstop = ui;
  $('play').onclick = () => (L.playing ? stop() : play());
  $('rew').onclick = () => { sel = 0; ph = 0; point(); if (L.playing && !cycle) L.jump = 0; render(); $('scroll').scrollLeft = 0; if (!L.playing) head(0); };
  $('cycle').onclick = () => { cycle = !cycle; L.want = cycle ? 'loop' : 'song'; if (L.playing && !cycle) L.jump = sel; render(); };
  addEventListener('pointerup', e => { const b = e.target.closest?.('button'); if (b) setTimeout(() => document.activeElement === b && b.blur()); });
  addEventListener('keydown', e => {
    if (!entered) { if (!e.metaKey && !e.ctrlKey && e.key !== 'Tab') { e.preventDefault(); unlock(); } return; }
    if (!inStudio || q('dialog[open]') || /^(text|number|search)$/.test(e.target.type) || e.target.tagName === 'SELECT') { if (e.key === 'Escape' && inStudio) closeLib(); return; }
    const c = e.key.toLowerCase(), ar = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (e.metaKey || e.ctrlKey) {
      const a = { c: 'copy', v: 'paste', x: 'x', d: 'dup', a: 'all' }[c]; if (a) { if (c === 'c' && String(getSelection())) return; e.preventDefault(); return act(a); }
      if (c === 'z' || c === 'y') { e.preventDefault(); return e.shiftKey || c === 'y' ? swap(redo, undo) : swap(undo, redo); }
      if (ar) { e.preventDefault(); return /Left|Right/.test(e.key) ? zoomTo(zx * (ar > 0 ? 1.45 : 1 / 1.45)) : zoomTo(zx, zy * (ar > 0 ? 1.2 : 1 / 1.2)); } return;
    }
    if (tec && !e.altKey && !e.shiftKey) { if (TK.some(x => x.c === e.code)) { e.preventDefault(); if (!e.repeat) press(e.code); return; } if (c === 'z' || c === 'x') { if (!e.repeat) { tOct = Math.max(-2, Math.min(2, tOct + (c === 'x' ? 1 : -1))); keysUI(); } return; } if (c === 'r') return e.repeat || recOn(); if (e.key === 'Escape') return toggleKeys(); }
    if (c === 'k' && !e.repeat) return toggleKeys(); if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); return act('del'); }
    if (e.key === '+' || e.key === '=') return zoomTo(zx * 1.45); if (e.key === '-') return zoomTo(zx / 1.45); if (e.key === '0') { zoomTo(1, 1); return ($('scroll').scrollLeft = 0); } if (c === 't') return act('cut');
    if (e.key === 'Escape' && (rs.size || ns.size)) { if (mv) { letGo(null, true); } rs.clear(); ns.clear(); return render(); }
    if (ar && fo === 'nota' && ns.size) { e.preventDefault(); return edit(() => { const Q = V(cur, true), S = [...ns], side = /Left|Right/.test(e.key), top = rowsOf(cur) - 1; if (side ? S.every(n => n.s + ar >= 0 && n.s + ar < 32) : e.altKey || S.every(n => n.r + ar >= 0 && n.r + ar <= top)) for (const n of S) if (side) n.s += ar; else if (e.altKey) { n.x = (n.x || 0) + ar; if (!n.x) delete n.x; } else if (K(cur) !== 'chords') n.r += ar; lay(Q, S); }); }
    if (ar && /Left|Right/.test(e.key) && rs.size && fo === 'reg') { e.preventDefault(); return edit(() => { pick1(MS.move(P, chosen(), ar, t => t, e.altKey)); fit(); }); }
    if (ar && /Left|Right/.test(e.key)) { e.preventDefault(); const x = Math.max(0, Math.min(total() - 1, Math.floor(ph) + ar * (e.shiftKey ? 4 : 1))); ph = x; puesto = true; const [i, d] = MS.secAt(P, x); sel = i; point(); if (L.playing && !cycle) E.start(i, Math.floor(d)); render(); if (!L.playing) head(x); return; } if (e.altKey) return;
    if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('play').click(); }
    if (e.key === 'c') $('cycle').click(); if (e.key === 'Escape') { closeLib(); $('pop').hidden = true; }
    const t = P.order[+e.key - 1]; if (t) edit(() => (P.tr[t].on = !P.tr[t].on));
    const m = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (m) { e.preventDefault(); const l = [...P.order, 'master']; pickTrack(l[(l.indexOf(cur) + m + l.length) % l.length]); }
  });
  const relay = () => { if (inStudio) { fit(); render(); keysUI(); } }; addEventListener('resize', relay);

  // Cabezal continuo, siguiendo el reloj de audio
  let seg = null, lastPos = 0, lastSec = -1, follow = true;
  function head(b) { lastPos = b; const h = $('head'); if (h) h.style.transform = `translateX(${b * pb}px)`; }
  $('arr').addEventListener('scroll', () => $('arr').style.setProperty('--st', $('arr').scrollTop + 'px'), { passive: true });
  $('scroll').addEventListener('wheel', () => (follow = false), { passive: true }); $('scroll').addEventListener('pointerdown', () => (follow = false));
  let beat = 0, wave = null; const pulse = v => { beat = v; const p = $('pulse').style; p.opacity = (0.25 + v * 0.75).toFixed(3); p.transform = `scale(${(0.9 + v * 0.25).toFixed(3)})`; };
  function glow() { // la luz de detrás late con los graves
    if (calm.matches) return; if (!L.playing || !L.G?.an) return beat > 0.01 && pulse(beat * 0.9); wave ||= new Uint8Array(L.G.an.frequencyBinCount); L.G.an.getByteFrequencyData(wave); let e = 0; for (let i = 1; i < 4; i++) e += wave[i] / 765; const v = Math.max(0, (e - 0.55) / 0.45); pulse(Math.max(v, beat * 0.88));
  }
  function frame() {
    requestAnimationFrame(frame); if (inStudio) glow(); if (!L.playing || !L.ctx) return; const now = L.ctx.currentTime - (L.ctx.outputLatency || 0); let nu = false;
    while (L.vis.length && L.vis[0].t <= now) { seg = L.vis.shift(); nu = true; } if (!seg) return;
    const i = seg.sec < 0 ? Math.min(sel, P.song.length - 1) : seg.sec, S = P.song[i]; if (!S) return;
    const b = startOf(i) + seg.bar % S.bars + (seg.step + Math.min(1, (now - seg.t) / seg.d)) / 16; head(b);
    if (!nu) return; $('pos').textContent = `${Math.floor(b) + 1}.${(seg.step >> 2) + 1}`; if (i !== lastSec) { lastSec = i; $('where').textContent = D.secName(P, S.t, S); }
    const sc = $('scroll'), x = b * pb; if (follow && (x > sc.scrollLeft + sc.clientWidth - 30 || x < sc.scrollLeft)) sc.scrollLeft = Math.max(0, x - 40);
    const s = (seg.bar % 2) * 16 + seg.step; qa('#panel .now').forEach(x => x.classList.remove('now')); const ct = P.tr[cur]; if (ct && i === sel && E.cellIx(W(cur), ct.k, seg.bar) === side) qa(`#panel .c[data-s="${s}"].on`).forEach(x => x.classList.add('now')); q(`#ch-${seg.bar % 4}`)?.classList.add('now');
  }
  frame();

  // ---------- Tu propio audio ----------
  const idb = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open('yamvo', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onerror = no; r.onsuccess = () => { const q = fn(r.result.transaction('a', mode).objectStore('a')); q.onsuccess = () => ok(q.result); q.onerror = no; }; });
  let fileFor = null; const names = store.get('audio') || {};
  LB.setOwn(async id => { const ab = await idb('readonly', s => s.get(id)); if (!ab) throw new Error('falta'); return E.decodeOwn(ab); }, names);
  async function addAudio(f, t) {
    const id = D.uid();
    try { const ab = await f.arrayBuffer(); await E.decodeOwn(ab.slice(0)); await idb('readwrite', s => s.put(ab, id)); } catch (x) { return toast(x.message === 'long' ? 'Ese audio es muy largo. Sube un trozo de menos de un minuto.' : 'No puedo leer ese archivo. Prueba con WAV o MP3.'); }
    names[id] = f.name.replace(/\.[^.]+$/, '').slice(0, 40); store.set('audio', names); await LB.load('u:' + id);
    edit(() => { if (t && P.tr[t]) P.tr[t].snd = 'u:' + id; else { cur = D.add(P, 'vox', 'u:' + id); P.tr[cur].notes = [0, 1, 2, 3].map(i => ({ s: i * 8, l: 8, r: i })); } }); toast('Tu audio está troceado: cada fila es un trozo.');
  }
  $('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) addAudio(f, fileFor); };
  addEventListener('dragover', e => { if (!inStudio && entered && e.dataTransfer?.types.includes('Files')) return e.preventDefault(); if (inStudio && e.dataTransfer?.types.includes('Files')) { e.preventDefault(); $('studio').classList.add('drop'); } });
  addEventListener('dragleave', e => { if (!e.relatedTarget) $('studio').classList.remove('drop'); });
  addEventListener('drop', async e => { if (!inStudio && entered && e.dataTransfer?.files.length) { e.preventDefault(); return pzOpen().then(() => pzTake(e.dataTransfer.files[0])); } if (!inStudio || !e.dataTransfer?.files.length) return; e.preventDefault(); $('studio').classList.remove('drop'); if (e.dataTransfer.files.length > 1 || /\.zip$/i.test(e.dataTransfer.files[0].name)) return mete(e.dataTransfer.files); for (const f of [...e.dataTransfer.files].slice(0, 6)) await addAudio(f); });

  // ---------- Exportar ----------
  const inClaude = !!window.claude?.use; let busy = false, ready = null;
  $('export').onclick = () => { const d = $('d-export'); d.showModal(); q('.close', d).onclick = () => d.close(); d.onclick = e => e.target === d && d.close(); };
  async function deliver() {
    const [name, blob] = ready;
    if (inClaude) { const d = await claude.use('downloads'); if (!d) throw new Error('nodl'); await d.save({ filename: name, data: blob }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
    $('ex-m').textContent = 'Listo: ' + name + (ready.note ? '.' + ready.note : '');
  }
  const failed = x => { $('ex-m').textContent = x.code === 'declined' ? 'No se ha guardado.' : x.message === 'nodl' ? 'Aquí no se pueden guardar archivos. Abre la página en claude.ai desde un navegador.' : 'No se ha podido guardar. Inténtalo otra vez.'; };
  $('ex-s').onclick = () => deliver().catch(failed);
  const lame = () => (window.lamejs ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/lame.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); }));
  qa('[data-ex]').forEach(b => (b.onclick = async () => {
    if (busy) return; if (!P.order.length) return toast('No hay nada que exportar todavía.'); busy = true; if (L.playing) stop();
    const k = b.dataset.ex, bar = p => ($('ex-b').value = p), msg = m => ($('ex-m').textContent = m), Q = JSON.parse(snap()), no = k === 'pack' ? Y.artista.blockers(Q) : [], fn = (Q.name.replace(/[\\/:*?"<>|]/g, '').trim() || 'Yamvo') + ` ${Q.bpm} BPM`;
    if (no.length) { busy = false; $('ex-p').hidden = false; $('ex-s').hidden = true; bar(0); return msg(no.join(' ') + ' El resto de formatos sí funcionan.'); }
    qa('.opt').forEach(x => (x.disabled = true)); $('ex-p').hidden = false; $('ex-s').hidden = true; bar(0);
    try {
      if (!await LB.ensure(Q)) throw new Error('lib'); const film = k === 'clip' || k === 'pack'; $('ex-c').hidden = k !== 'clip'; $('d-export').classList.toggle('filming', film);
      if (k === 'clip') { msg('Buscando el mejor momento…'); const r = await Y.clip.make(Q, $('ex-c'), { onprogress: (w, p) => { bar(w === 'audio' ? p * .2 : .2 + p * .8); if (w === 'video') msg('Grabando. Tarda lo que dura; no cambies de pestaña.'); } }); ready = [`${fn}.${r.ext}`, r.blob]; if (!r.plain) ready.note = ' Si TikTok o Instagram no lo aceptan, grábalo desde Safari o el Chrome de un ordenador.'; }
      else if (k === 'pack') { const r = await Y.artista.pack(Q, Q.by || 'Yamvo', { lame, canvas: $('ex-c'), say: (m, p) => { msg(m + '…'); bar(p); $('ex-c').hidden = !/^Grabo el vídeo/.test(m); } }); ready = [r.name, r.blob]; ready.note = (r.film ? '' : ' Sin vídeo: este navegador no sabe grabarlo.') + ' Abre «Ficha y pasos» para saber qué hacer con cada archivo.'; }
      else if (k === 'stems') { msg('Grabando cada pista…'); ready = [fn + ' pistas.zip', await X.stems(Q, bar)]; }
      else {
        msg('Grabando la canción…'); const r = await X.master(Q, p => bar(p * (k === 'mp3' ? .5 : .95)));
        if (k === 'mp3') { msg('Convirtiendo a MP3…'); await lame(); ready = [fn + '.mp3', await X.mp3(r.chs, r.sr, p => bar(.5 + p / 2))]; }
        else { const w = X.wav(r.chs, r.sr); ready = inClaude ? [fn + '.zip', X.zip([[fn + '.wav', w]])] : [fn + '.wav', new Blob([w], { type: 'audio/wav' })]; }
      }
      bar(1); $('ex-s').hidden = false; await deliver();
    } catch (x) { if (ready && !$('ex-s').hidden) failed(x); else msg(x.message === 'novideo' ? 'Este navegador no sabe grabar vídeo. Prueba con Chrome, Edge o Safari al día.' : x.message === 'lib' ? 'Falta un sonido: no hay conexión, o es un audio tuyo que está en otro dispositivo.' : 'No se ha podido grabar. Cierra otras pestañas y prueba otra vez.'); }
    $('d-export').classList.remove('filming'); $('ex-c').hidden = true; busy = false; qa('.opt').forEach(x => (x.disabled = false));
  }));

  // ---------- Tu artista ----------
  // Se guarda junto a las canciones, así te sigue entre dispositivos
  const songs = () => store.get('songs') || {}, artist = () => songs()._artista || null, keep = o => { o.ts = Date.now(); const all = songs(); all[o.id] = o; store.set('songs', all); cloud?.put(o); };
  const NOMS = ['Don Persiana', 'Nadie Llama', 'Casete Rubio', 'Sótano 14', 'La Portera', 'Doble Turno', 'Luz de Gas', 'Vecino K', 'Marea Baja', 'Primo Segundo', 'Noche Entera', 'Tía Materia'], dA = $('d-art'), arV = v => { for (const x of ['form', 'main', 'work']) $('ar-' + x).hidden = x !== v; q('.close', dA).hidden = v === 'work'; };
  function doors() {
    const A0 = artist(), n = Object.values(songs()).filter(p => p.by && p.tr).length; $('go-art').innerHTML = `<span class="art" aria-hidden="true">${A.face(A0 ? A0.face : 18)}</span><span><b>${A0 ? esc(A0.name) : 'Tu artista'}</b><small>${A0 ? (n ? `${n} ${n === 1 ? 'tema' : 'temas'}. Pídele otro` : 'Listo para su primer tema') : 'Invéntate un personaje: compone solo y te deja cada tema listo para publicar'}</small></span>`;
    const gs = U.G.refs.length; $('go-gus').innerHTML = `<span class="art" aria-hidden="true"><svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#7a2236"/>${[34, 26, 18].map((r, i) => `<path d="M50 ${50 + r}C${50 - r * 1.5} ${50 + r * .1} ${50 - r * 1.1} ${50 - r} 50 ${50 - r * .35}C${50 + r * 1.1} ${50 - r} ${50 + r * 1.5} ${50 + r * .1} 50 ${50 + r}z" fill="${['#f2b8a0', '#e8604c', '#7a2236'][i]}"/>`).join('')}</svg></span><span><b>Tu gusto</b><small>${gs || U.G.fuera ? `${gs ? `${gs} ${gs === 1 ? 'canción escuchada' : 'canciones escuchadas'}` : 'Aprendido de tu Spotify'}. Pídeme una a tu medida` : 'Súbeme lo que te gusta y aprendo a tirar hacia ahí'}</small></span>`;
    const c = ['vox', 'rhythm', 'bass', 'chords']; q('#go-rmx svg').innerHTML = '<rect width="100" height="100" fill="#0d0e0f"/>' + c.map((k, r) => Array.from({ length: 17 }, (_, i) => { const h = 3 + 15 * Math.abs(Math.sin(i * (1.3 + r * 0.7) + r * 2)); return `<rect x="${7 + i * 5.1}" y="${17 + r * 22 - h / 2}" width="3.4" height="${h}" fill="var(--${k})"/>`; }).join('')).join('');
  }
  let ad = null, aCtl = null; // ad: lo que se está editando
  function arForm(first) { const S = Y.producer; ad = first ? { id: '_artista', name: NOMS[Math.random() * NOMS.length | 0], face: Math.random() * 480 | 0, styles: [], voice: '', hist: [] } : JSON.parse(JSON.stringify(artist())); $('ar-t').textContent = first ? 'Invéntate un artista' : 'Cambiar artista'; $('ar-n').value = ad.name; $('ar-ok').textContent = first ? 'Crear artista' : 'Guardar';
    $('ar-v').innerHTML = '<option value="">La que pida cada tema</option>' + LB.catalog('vox').flatMap(g => g.items).filter(x => /^[Sv]:/.test(x[0]) && !S.OLD.test(x[0])).map(x => `<option value="${x[0]}"${x[0] === ad.voice ? ' selected' : ''}>${esc(x[1])}</option>`).join(''); arS(); arV('form'); }
  function arS() { $('ar-face').innerHTML = A.face(ad.face); $('ar-s').innerHTML = Object.entries(D.SCENES).map(([k, s]) => `<button type="button" data-k="${k}" aria-pressed="${ad.styles.includes(k)}">${s.n}</button>`).join(''); }
  function arMain(note) {
    const a = artist(), L0 = Object.values(songs()).filter(p => p.by && p.tr && p.song).sort((x, y) => y.ts - x.ts).slice(0, 24); $('ar-t').textContent = 'Tu artista'; $('ar-pic').innerHTML = A.face(a.face); $('ar-name').textContent = a.name; $('ar-info').textContent = note || a.styles.map(k => D.SCENES[k].n.split(',')[0]).join(', ');
    $('ar-list').innerHTML = L0.map(p => `<div class="it"><button data-song="${esc(p.id)}"><span class="art">${A.cover(p)}</span><span><b>${esc(p.name)}</b><small>${mmss(secs(p))}, ${p.bpm} BPM${p.nota ? `. Gancho ${p.nota.gancho}, sonido ${p.nota.sonido}` : ''}</small></span></button><button class="txt" data-rel="${esc(p.id)}">Publicar</button></div>`).join(''); arV('main');
  }
  $('go-art').onclick = () => { artist() ? arMain() : arForm(true); if (!dA.open) dA.showModal(); };
  $('ar-edit').onclick = () => arForm(false); $('ar-face').onclick = $('ar-other').onclick = () => { ad.name = $('ar-n').value; ad.face = Math.random() * 480 | 0; arS(); };
  $('ar-s').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; ad.styles = ad.styles.includes(k) ? ad.styles.filter(x => x !== k) : [...ad.styles, k].slice(-4); arS(); };
  $('ar-form').onsubmit = e => { e.preventDefault(); ad.name = $('ar-n').value.trim() || ad.name; ad.voice = $('ar-v').value; if (!ad.styles.length) return toast('Elige al menos un sitio para que sepa qué hacer.'); keep(ad); doors(); arMain(); };
  q('.close', dA).onclick = () => dA.close(); dA.addEventListener('click', e => e.target === dA && !aCtl && dA.close()); dA.addEventListener('cancel', e => aCtl && e.preventDefault()); $('ar-stop').onclick = () => aCtl?.abort();
  $('ar-list').onclick = async e => { const s = e.target.closest('[data-song]')?.dataset.song, r = e.target.closest('[data-rel]')?.dataset.rel, id = s || r; if (!id) return; dA.close(); await open(songs()[id], q(`[data-open="${CSS.escape(id)}"]`)); r ? $('export').click() : play(); };
  // Claude, si está, le pone un título y un texto con más gracia. Si no, tira de los suyos
  async function baptize(p, sg) { if (!sample) return; try { const had = Object.values(songs()).map(x => x.name).filter(Boolean).slice(-30), r = await sample.json(`Pon título a una canción instrumental con frases sueltas. Estilo: ${D.SCENES[p.style]?.n || ''}, ${D.SCENES[p.style]?.d || ''}. ${p.bpm} BPM. El artista se llama «${p.by}». Título en español: de una a cuatro palabras, concreto, de la calle, nada cursi ni genérico; no uses nombres de artistas ni de canciones que existan. Ya usados: ${had.join('; ')}. Y un texto para TikTok de menos de 80 letras, en minúsculas, que dé ganas de usar el sonido, sin hashtags. Devuelve solo JSON: {"titulo":"","texto":""}`, { modelTier: 'quick', cache: false, signal: sg }); if (typeof r?.titulo === 'string' && r.titulo.trim()) p.name = freeName(r.titulo.trim().slice(0, 40), songs()); if (typeof r?.texto === 'string' && r.texto.trim()) p.lema = r.texto.trim().slice(0, 100); } catch { /* se queda con el suyo */ } }
  async function arMake(n) {
    if (aCtl) return; const c = (aCtl = new AbortController()), a = artist(), made = []; arV('work'); E.wake(); let lk = null; try { lk = await navigator.wakeLock?.request('screen'); } catch { /* no pasa nada */ }
    try { for (let i = 0; i < n; i++) { const p = await Y.artista.compose(a, { signal: c.signal, say: (m, x) => { $('ar-m').textContent = (n > 1 ? `Tema ${i + 1} de ${n}. ` : '') + m; $('ar-b').value = (i + x) / n; } }); await baptize(p, c.signal); if (c.signal.aborted) break; if (a.hist.length) a.hist.at(-1).n = p.name; keep(p); keep(a); made.push(p); home(); } }
    catch (x) { if (x.name !== 'AbortError') toast(x.message === 'lib' ? 'No he podido cargar los sonidos. Comprueba la conexión.' : 'No me ha salido. Prueba otra vez.'); }
    aCtl = null; lk?.release?.().catch(() => {}); if (made.length === 1 && n === 1) { const p = made[0]; dA.close(); await open(songs()[p.id], q(`[data-open="${CSS.escape(p.id)}"]`)); sel = 0; cycle = false; point(); said = { t: `«${p.name}», de ${a.name}`, w: `La mejor de ${p.nota.ideas} ideas. Gancho ${p.nota.gancho}, sonido ${p.nota.sonido}, pegada ${p.nota.pegada} y subidón ${p.nota.subidon} sobre 100, según mis medidas. Lo que manda es tu oído.`, a: ['Publicar', () => $('export').click()], b: ['Que haga otro', async () => { await leave(); $('go-art').click(); arMake(1); }] }; render(); return play(); }
    arMain(made.length ? `${made.length} ${made.length === 1 ? 'tema nuevo' : 'temas nuevos'} abajo` : '');
  }
  $('ar-one').onclick = () => arMake(1); $('ar-ep').onclick = () => arMake(4);

  // ---------- Remix: canciones de verdad ----------
  const Z = Y.pieza, dP = $('d-pieza'), zs = () => store.get('piezas') || [], pzV = v => { for (const x of ['main', 'work', 'one']) $('pz-' + x).hidden = x !== v; $('pz-back').hidden = v !== 'one'; q('.close', dP).hidden = v === 'work'; };
  Z.setDisk({ get: id => idb('readonly', s => s.get('p:' + id)), put: p => idb('readwrite', s => s.put(p, 'p:' + p.id)), del: id => idb('readwrite', s => s.delete('p:' + id)) });
  let pz = null, zCtl = null, zName = null, zst = null, deck = null, zOn = { v: 1, d: 1, b: 1, m: 1 };
  const zInfo = p => `${mmss(p.n / 44100)}, ${Math.round(p.bpm)} BPM, ${D.NOTES[p.major ? (p.key + 3) % 12 : p.key]} ${p.major ? 'mayor' : 'menor'}`, zSay = m => ($('pz-say').textContent = m);
  function pzList() { $('pz-t').textContent = 'Remix de una canción'; $('pz-list').innerHTML = zs().map(p => `<div class="it"><button data-z="${esc(p.id)}"><span><b>${esc(p.name)}</b><small>${esc(p.info)}</small></span></button><button class="txt" data-zx="${esc(p.id)}" aria-label="Borrar ${esc(p.name)}">Borrar</button></div>`).join(''); pzV('main'); }
  async function pzOpen() { hush(); pzList(); if (!dP.open) dP.showModal(); }
  $('go-rmx').onclick = pzOpen; $('pz-back').onclick = pzOpen; $('pz-up').onclick = () => { zName = null; $('pz-f').click(); }; $('pz-f').onchange = async e => { const L = [...e.target.files].slice(0, 12), nm = L.length === 1 && zName; e.target.value = ''; zName = null; if (!L.length) return; if (dS.open) dS.close(); if (!dP.open) { hush(); dP.showModal(); } for (const [i, f] of L.entries()) if (await pzTake(f, nm, L.length > 1 ? `Canción ${i + 1} de ${L.length}. ` : '') === false) break; };
  q('.close', dP).onclick = () => dP.close(); dP.addEventListener('click', e => e.target === dP && !zCtl && dP.close()); dP.addEventListener('cancel', e => zCtl && e.preventDefault()); dP.addEventListener('close', () => hush()); $('pz-stop').onclick = () => zCtl?.abort();
  const lasts = s => (s < 50 ? 'Queda menos de un minuto' : `Quedan unos ${Math.round(s / 60 + 0.2) || 1} min`);
  async function pzTake(f, as, nth = '') {
    if (zCtl) return; const c = (zCtl = new AbortController()), nm = as?.slice(0, 50) || f.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').slice(0, 50); pzV('work'); $('pz-t').textContent = nm; $('pz-m').textContent = nth + 'Abriendo la canción…'; $('pz-left').textContent = ''; $('pz-b').removeAttribute('value'); let lk = null; try { lk = await navigator.wakeLock?.request('screen'); } catch { /* sin bloqueo */ }
    try {
      let b; try { b = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await f.arrayBuffer()); } catch { throw new Error('formato'); } if (c.signal.aborted) throw new DOMException('', 'AbortError');
      const p = await Z.make(nm, b, { signal: c.signal, say: (k, x, s) => { $('pz-b').value = k === 'separa' ? x * 0.95 : 0.95 + x * 0.05; $('pz-m').textContent = nth + (k === 'separa' ? 'Separo la voz, la batería, el bajo y lo demás' : 'La escucho: tempo, tono, acordes y estribillo'); $('pz-left').textContent = k === 'separa' ? (s == null ? 'Calculando cuánto tarda…' : lasts(s) + '. Deja esta pestaña abierta.') : ''; } });
      store.set('piezas', [{ id: p.id, name: p.name, info: zInfo(p), ts: p.ts }, ...zs()].slice(0, 30)); if (!p.kept) toast('No cabe en este dispositivo: la tendrás hasta que cierres la página.'); zCtl = null; pzOne(p); if (b.duration > 331) zSay('Era larga: he usado los primeros cinco minutos y medio.');
    } catch (x) { zCtl = null; pzList(); if (x.name === 'AbortError') return false; if (x.name !== 'AbortError') toast(x.message === 'formato' ? 'No puedo leer ese archivo. Prueba con MP3, WAV o M4A.' : x.message === 'corta' ? 'Es muy corta. Sube al menos ocho segundos.' : 'No he podido separarla. Cierra otras pestañas y prueba otra vez.'); } finally { zCtl = null; lk?.release?.().catch(() => {}); }
  }
  $('pz-list').onclick = async e => { const id = e.target.closest('[data-z]')?.dataset.z, x = e.target.closest('[data-zx]')?.dataset.zx; if (x) { const b = e.target.closest('[data-zx]'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '¿Seguro?'; return; } store.set('piezas', zs().filter(p => p.id !== x)); Z.mem.delete(x); await idb('readwrite', s => s.delete('p:' + x)).catch(() => {}); return pzList(); } if (id) { try { pzOne(await Z.get(id)); } catch { toast('Esa canción ya no está en este dispositivo. Súbela otra vez.'); store.set('piezas', zs().filter(p => p.id !== id)); pzList(); } } };
  function pzOne(p) { pz = p; hush(); zOn = { v: 1, d: 1, b: 1, m: 1 }; $('pz-t').textContent = p.name; $('pz-info').textContent = zInfo(p); $('pz-pos').value = 0; zst ||= 'jersey'; zSay(''); zUI(); pzV('one'); }
  function zUI() {
    const col = { v: 'vox', d: 'rhythm', b: 'bass', m: 'chords' }; $('pz-st').innerHTML = ['v', 'd', 'b', 'm'].map(k => { const a = pz.act[k], n = 60, h = Array.from({ length: n }, (_, i) => a[Math.floor(i / n * a.length)] || 0); return `<button data-k="${k}" aria-pressed="${!!zOn[k]}" style="--c:var(--${col[k]})"><b>${Z.NAME[k]}</b><svg viewBox="0 0 ${n} 20" preserveAspectRatio="none" aria-hidden="true">${h.map((v, i) => { const y = 1 + 18 * Math.min(1, v); return `<rect x="${i + 0.15}" y="${10 - y / 2}" width=".7" height="${y}"/>`; }).join('')}</svg></button>`; }).join('');
    if (!$('pz-s').children.length) $('pz-s').innerHTML = Object.entries(D.SCENES).map(([k, s]) => `<button data-k="${k}"><span class="art">${A.cover({ style: k })}</span><small>${s.n}</small></button>`).join(''); qa('button', $('pz-s')).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === zst)); $('pz-play').textContent = deck ? 'Parar' : 'Escuchar';
  }
  $('pz-st').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; zOn[k] = zOn[k] ? 0 : 1; if (deck) deck.g[k].gain.setTargetAtTime(zOn[k], L.ctx.currentTime, 0.02); zUI(); }; $('pz-s').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { zst = k; zUI(); } };
  // Se toca a trozos de un segundo: una canción entera en cuatro partes no cabe en la memoria de un móvil
  function hush() { if (!deck) return; clearInterval(deck.iv); const t = L.ctx.currentTime; for (const g of Object.values(deck.g)) g.gain.setTargetAtTime(0, t, 0.015); const d = deck; setTimeout(() => { for (const s of d.src) try { s.stop(); } catch { /* ya acabó */ } for (const g of Object.values(d.g)) g.disconnect(); }, 120); deck = null; $('pz-play').textContent = 'Escuchar'; }
  function hearPiece(from = 0) {
    hush(); if (L.playing) stop(); E.wake(); const x = L.ctx, SR = 44100, d = (deck = { g: {}, src: new Set(), at: from, t: x.currentTime + 0.08, from, t0: x.currentTime + 0.08 }); for (const k of Z.KIND) { d.g[k] = x.createGain(); d.g[k].gain.value = zOn[k]; d.g[k].connect(x.destination); }
    const feed = () => { if (deck !== d) return; while (d.t < x.currentTime + 1.6 && d.at < pz.n) { const n = Math.min(SR, pz.n - d.at); for (const k of Z.KIND) { const b = x.createBuffer(2, n, SR); for (let c = 0; c < 2; c++) { const y = b.getChannelData(c), z = pz.st[k][c]; for (let i = 0; i < n; i++) y[i] = z[d.at + i] / 28000; } const s = x.createBufferSource(); s.buffer = b; s.connect(d.g[k]); s.onended = () => d.src.delete(s); d.src.add(s); s.start(d.t); } d.at += n; d.t += n / SR; } const pos = d.from + (x.currentTime - d.t0) * SR; if (!d.drag) $('pz-pos').value = Math.max(0, pos / pz.n * 1000); if (pos >= pz.n) hush(); };
    d.iv = setInterval(feed, 120); feed(); $('pz-play').textContent = 'Parar';
  }
  $('pz-play').onclick = () => (deck ? hush() : hearPiece(Math.floor(($('pz-pos').value >= 995 ? 0 : $('pz-pos').value) / 1000 * pz.n))); $('pz-pos').oninput = () => { if (deck) deck.drag = true; }; $('pz-pos').onchange = () => { if (deck) hearPiece(Math.floor($('pz-pos').value / 1000 * pz.n)); };
  async function give(name, blob) { ready = [name, blob]; await deliver(); }
  const zfn = s => s.replace(/[\\/:*?"<>|]/g, '').trim() || 'Canción';
  qa('[data-pz]').forEach(b => (b.onclick = async () => {
    if (busy) return; busy = true; hush(); const k = b.dataset.pz, p = pz, nm = zfn(p.name), all = qa('#pz-one button'); all.forEach(x => (x.disabled = true)); const wv = (n, ks) => [n + '.wav', X.wav(Z.stem(p, ks), 44100)]; zSay('Preparando el archivo…'); await new Promise(r => setTimeout(r, 40));
    try {
      if (k === 'inst' || k === 'voz') { const [n, w] = wv(`${nm} ${k === 'inst' ? 'instrumental' : 'voz'}`, k === 'inst' ? ['d', 'b', 'm'] : ['v']); await (inClaude ? give(n.replace('.wav', '.zip'), X.zip([[n, w]])) : give(n, new Blob([w], { type: 'audio/wav' }))); }
      else if (k === 'todo') await give(`${nm} en cuatro partes.zip`, X.zip(['v', 'd', 'b', 'm'].map((s, i) => wv(`${i + 1} ${Z.NAME[s]}`, [s])).concat([wv('5 Instrumental', ['d', 'b', 'm'])])));
      else { const r = await Z.speed(p, k, { corto: $('pz-c').checked }); await lame(); await give(`${nm} ${{ rapida: 'acelerada', lenta: 'lenta con eco', graves: 'reventada', cuarto: 'desde otra habitación' }[k]}${$('pz-c').checked ? ', estribillo' : ''}.mp3`, await X.mp3(r.chs, r.sr, x => zSay(`Convirtiendo a MP3, ${Math.round(x * 100)} %`))); }
      zSay('Guardado.');
    } catch (x) { zSay(x.code === 'declined' ? 'No se ha guardado.' : 'No se ha podido guardar. Inténtalo otra vez.'); } busy = false; all.forEach(x => (x.disabled = false));
  }));
  // Remixes: para un vídeo (un minuto que empieza por el estribillo) o canción entera, y la voz más grave o más aguda
  const zo = { corto: 1, tono: 0 }; for (const [id, k] of [['pz-len', 'corto'], ['pz-ton', 'tono']]) $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; zo[k] = +b.dataset.n; qa('button', $(id)).forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('pz-tres').onclick = async () => { // tres sitios que le pegan por tempo, montados, mezclados y guardados
    if (zCtl) return; hush(); const c = (zCtl = new AbortController()), p = pz, far = k => { const s = D.SCENES[k].bpm; return Math.abs(Math.log2(s / (p.bpm * Z.ratio(p, s) ** -1))); }, L = Object.keys(D.SCENES).sort((a, b) => far(a) + Math.random() * 0.05 - far(b)), hot = ['jersey', 'pirata', 'fundicion', 'baile', 'bloque', 'domingo', 'carta', 'chicago', 'filtro'], S = L.filter(k => hot.includes(k)).slice(0, 5).sort(() => Math.random() - 0.5).slice(0, 3); let n = 0; pzV('work'); $('pz-left').textContent = '';
    try { for (const st of S) { $('pz-m').textContent = `Remix ${n + 1} de 3: ${D.SCENES[st].n}`; $('pz-b').value = n / 3; await new Promise(r => setTimeout(r, 40)); const N = D.create('vacio', { name: p.name }); Z.remix(N, p, st, zo); N.name = freeName(N.name, songs()); await LB.ensure(N); if (c.signal.aborted) break; const M = await PR.listen(N, x => ($('pz-b').value = (n + x) / 3)); if (c.signal.aborted) break; PR.mix(N, M); await X.tune(N); N.ts = Date.now(); keep(N); n++; } } catch { /* se queda con los que hayan salido */ }
    zCtl = null; home(); if (!n) { pzV('one'); return zSay(c.signal.aborted ? '' : 'No me ha salido ninguno. Prueba otra vez.'); } dP.close(); toast(`${n} ${n === 1 ? 'remix nuevo' : 'remixes nuevos'} en Tus canciones.`); $('songs').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
  };
  $('pz-go').onclick = async () => { hush(); const p = pz, st = zst; dP.close(); await open(D.create('vacio', { name: p.name }), $('go-rmx'), true); produce(N => { Z.remix(N, p, st, zo); N.name = freeName(N.name, songs()); return { t: N.name, w: `El ritmo sale de esta canción: los golpes van donde ella empuja. Iba a ${Math.round(p.bpm)} BPM y ahora va a ${N.bpm}. ${N.rmx.good ? 'El tema nuevo sigue sus acordes. ' : 'Sus acordes no estaban claros, así que dejo su armonía y su bajo de verdad y le hago la batería nueva. '}Toca «${NMof(N, 'voz') || 'Canción original'}» para elegir qué trozo suena en cada sección.` }; }); };
  const NMof = (N, r) => (N.order.some(t => N.tr[t].role === r) ? D.ROLE[r] : '');

  { const old = store.get('cur'), all = store.get('songs') || {}; if (old?.tr && old.ts && !all[old.id]) { all[old.id] = old; store.set('songs', all); } }
  home();
}
