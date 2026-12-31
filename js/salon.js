/* El salón: oír tus canciones sin entrar a editarlas. Un botón en cada portada y una barra abajo con el mapa del tema; al acabar una, sigue la siguiente.
   Encima de las canciones, un buscador y los estilos que tengas. */
window.Y = window.Y || {};
(() => {
'use strict';
const N = Y.nucleo, A = Y.audio, M = Y.montador, SA = (Y.salon = { f: { est: '', q: '' } }), $ = (i) => document.getElementById(i), esc = Y.esc, plano = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const PL = '<svg class="pl" viewBox="0 0 24 24"><path class="f" d="M8 5v14l11.500-7z"/></svg><svg class="pa" viewBox="0 0 24 24"><path class="f" d="M7 5.500h3.600v13H7zM13.400 5.500H17v13h-3.600z"/></svg>', nom = (e) => (M.ESTILOS.find((x) => x.id === e) || { n: 'A tu aire' }).n, corto = { niebla: 'Niebla', house: 'House', hiphop: 'Hip hop', suave: 'Techno suave', duro: 'Hard techno', deep: 'Deep house', garage: 'Garage', disco: 'Disco', soul: 'Soul', jazz: 'Jazz', funk: 'Funk', afro: 'Afro' };
let id = null, P = null, tk = 0, donde = 0, orden = [];
SA.boton = (p) => `<button class="oye" data-oye="${p.id}" aria-label="Escuchar ${esc(p.name)}" aria-pressed="false">${PL}</button>`;
/** Las canciones que pasan el filtro. */
SA.pasan = (T) => { const q = plano(SA.f.q).trim(), L = T.filter((p) => (!SA.f.est || (p.est || '') === SA.f.est) && (!q || plano(p.name + ' ' + nom(p.est) + ' ' + (p.canta || '')).includes(q))); orden = (SA.antes || []).concat(L.map((p) => p.id)); return L; };
SA.filtros = (T) => { const C = {}; for (const p of T) C[p.est || ''] = (C[p.est || ''] || 0) + 1; const K = Object.keys(C).filter((k) => corto[k]).sort((a, b) => C[b] - C[a]); if (SA.f.est && !C[SA.f.est]) SA.f.est = ''; const h = $('filtra'); h.hidden = T.length < 5; h.querySelector('div').innerHTML = [['', 'Todas', T.length]].concat(K.map((k) => [k, corto[k], C[k]])).map(([k, n, c]) => `<button class="txt sm" data-est="${k}" aria-pressed="${k === SA.f.est}">${n} <i>${c}</i></button>`).join(''); };
$('filtra').addEventListener('click', (e) => { const b = e.target.closest('[data-est]'); if (!b) return; SA.f.est = b.dataset.est; Y.app.inicio(); }); $('fi-q').oninput = (e) => { SA.f.q = e.target.value; Y.app.inicio(); };

const barra = $('suena'), pinta = () => { const on = !!id && A.suena(); barra.classList.toggle('va', on); $('su-p').setAttribute('aria-label', on ? 'Parar' : 'Escuchar'); for (const b of document.querySelectorAll('[data-oye]')) { const yo = b.dataset.oye === id; b.setAttribute('aria-pressed', yo && on); b.closest('.tile').classList.toggle('suena', yo); } }; SA.pinta = pinta;
const seg = (b) => { const s = Math.max(0, b) * 60 / P.bpm; return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; };
const cabeza = () => { if (!id || !A.suena()) return pinta(); const p = A.pos(), f = N.fin(P); if (p !== null) { donde = p; barra.style.setProperty('--f', Math.min(1, p / f)); $('su-t').textContent = `${seg(p)} de ${seg(f)}`; if (p >= f - .1) { SA.salta(1); return; } } requestAnimationFrame(cabeza); };
/** Con voz o sin voz, sin parar: solo sube o baja su pista. */
const pistaVoz = () => P && P.tr.find((t) => t.id === 'v'), vb = $('su-v'), pintaVoz = () => { const v = pistaVoz(); if (vb) { vb.hidden = !v; barra.classList.toggle('con-voz', !!v); if (v) { vb.setAttribute('aria-pressed', !v.m); vb.lastElementChild.textContent = v.m ? 'Sin voz' : 'Con voz'; } } for (const b of document.querySelectorAll('[data-voz]')) b.setAttribute('aria-pressed', +b.dataset.v === (Y.obra.voz.va(b.dataset.voz) ? 1 : 0)); };
SA.voz = (k, si) => { Y.obra.voz.pon(k, si); if (id === 'o-' + k && P) { const v = pistaVoz(); if (v) { v.m = !si; if (A.suena()) A.cambia(P); } } pintaVoz(); };
if (vb) vb.onclick = () => { const v = pistaVoz(); if (v) SA.voz(id.slice(2), v.m); };
SA.toca = async (cual, at = 0) => {
  const p = Y.app.canciones().get(cual); if (!p) return; const otra = cual !== id; id = cual; P = N.cp(p); P.cyc = { on: 0, a: 0, b: 16 }; donde = at; const yo = ++tk; barra.hidden = false; document.body.classList.add('con-barra');
  if (otra) { $('su-a').innerHTML = Y.art.cover({ style: p.art || 'vacio', id: p.id }); barra.style.setProperty('--co', Y.art.color({ style: p.art, id: p.id })); $('su-n').textContent = p.name; $('su-e').textContent = `${nom(p.est)}, ${Math.round(p.bpm)} BPM${p.canta ? ', voz: ' + p.canta : ''}`; $('su-m').innerHTML = N.fin(P) ? Y.criba.mapa(P).map((m) => `<button data-at="${m.a}" style="flex-grow:${m.b - m.a};--h:${m.h}" title="${esc(m.n)}" aria-label="Ir a ${esc(m.n)}"></button>`).join('') : ''; barra.style.setProperty('--f', 0); }
  pintaVoz();
  barra.classList.add('carga'); let ok = false; try { ok = N.fin(P) > 0 && await A.toca(P, at); if (!N.fin(P)) Y.app.toast('Esa canción está vacía.'); } catch (e) { console.warn(e); Y.app.toast('No llega el sonido. Mira tu conexión.'); } if (yo !== tk) return; barra.classList.remove('carga'); if (ok) requestAnimationFrame(cabeza); pinta();
};
SA.cual = () => id;
SA.para = () => { tk++; if (id && A.suena()) A.para(); barra.classList.remove('carga'); pinta(); };
SA.cierra = () => { SA.para(); id = null; barra.hidden = true; document.body.classList.remove('con-barra'); pinta(); };
SA.salta = (d) => { const L = orden.length ? orden : [id], i = L.indexOf(id), q = L[i + d]; if (q) SA.toca(q); else SA.para(); };
const cambia = () => A.suena() ? SA.para() : SA.toca(id, donde >= N.fin(P) - 1 ? 0 : donde);
$('su-p').onclick = cambia; $('su-s').onclick = () => SA.salta(1); $('su-b').onclick = () => donde > 16 ? SA.toca(id, 0) : SA.salta(-1); $('su-x').onclick = SA.cierra; $('su-m').onclick = (e) => { const b = e.target.closest('button'); if (b) SA.toca(id, +b.dataset.at); }; $('su-i').onclick = () => { const p = Y.app.canciones().get(id); if (p) Y.app.abreP(N.cp(p), $('su-a')); };
SA.pulsa = (k) => { if (k === id) cambia(); else SA.toca(k); }; $('songs').addEventListener('click', (e) => { const b = e.target.closest('[data-oye]'); if (!b) return; e.stopPropagation(); SA.pulsa(b.dataset.oye); });
addEventListener('keydown', (e) => { if (e.key !== ' ' || !id || $('home').hidden || $('home').inert || e.target.closest('input,textarea,button,dialog')) return; e.preventDefault(); cambia(); });
})();
