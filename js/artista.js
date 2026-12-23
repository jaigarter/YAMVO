/* El artista: un personaje con su sonido y su voz. Escribe muchas ideas, se escucha a sí mismo, se queda con la mejor y la deja lista para publicar. */
window.Y = window.Y || {};
{
  const D = Y.data, dsp = Y.dsp, rnd = Math.random, pick = a => a[rnd() * a.length | 0], rest = () => new Promise(r => setTimeout(r));
  // Balance de 44 másteres profesionales de electrónica (test/mide.py): graves a agudos, en dB sobre el total
  const REF = [[25, -9.9], [45, -5.6], [70, -9.8], [110, -11.5], [180, -12.6], [300, -11], [500, -10.2], [900, -12.1], [1600, -13.4], [2800, -14.5], [5000, -15.9], [8500, -19.5], [14000, -30.9]];

  // ---------- Juzgar ----------
  // El gancho: pocas notas, que se repiten, que se pueden cantar, y con aire en medio
  function hookScore(P) {
    const L = P.order.filter(t => /melodia|voz/.test(D.roleOf(P, t)) && P.tr[t].notes?.length && P.tr[t].k !== 'loop'); let best = 0;
    for (const t of L) {
      const N = [...P.tr[t].notes].sort((a, b) => a.s - b.s), a = N.filter(n => n.s < 16), b = N.filter(n => n.s >= 16), rep = a.filter(x => b.some(y => y.s === x.s + 16)).length / Math.max(1, Math.max(a.length, b.length)), same = a.filter(x => b.some(y => y.s === x.s + 16 && y.r === x.r)).length / Math.max(1, a.length);
      const set = new Set(N.map(n => n.r)).size, span = Math.max(...N.map(n => n.r)) - Math.min(...N.map(n => n.r)), step = N.slice(1).filter((n, i) => Math.abs(n.r - N[i].r) <= 2).length / Math.max(1, N.length - 1), busy = N.reduce((s, n) => s + n.l, 0) / 32, sync = N.filter(n => n.s % 4).length / N.length, tri = (x, lo, hi, w) => (x < lo ? Math.max(0, 1 - (lo - x) / w) : x > hi ? Math.max(0, 1 - (x - hi) / w) : 1);
      const v = 0.26 * rep + 0.16 * same + 0.16 * tri(set, 3, 5, 3) + 0.1 * tri(span, 2, 5, 3) + 0.12 * step + 0.1 * tri(busy, 0.3, 0.65, 0.3) + 0.1 * tri(sync, 0.25, 0.65, 0.3); best = Math.max(best, D.roleOf(P, t) === 'voz' ? v * 0.96 : v);
    }
    return best;
  }
  function tone(chs, sr) { // reparto de energía por bandas, y cuánto pega
    const N = 8192, n = chs[0].length, S = new Float64Array(N / 2), re = new Float32Array(N), im = new Float32Array(N); for (let a = 0; a + N <= n; a += N) { for (let i = 0; i < N; i++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N); re[i] = chs[0][a + i] * w; im[i] = chs[1][a + i] * w; } dsp.fft(re, im); for (let i = 1; i < N / 2; i++) S[i] += re[i] ** 2 + im[i] ** 2 + re[N - i] ** 2 + im[N - i] ** 2; }
    const B = REF.map(([f], i) => { let e = 1e-12; const z = REF[i + 1]?.[0] || 19000; for (let k = Math.ceil(f * N / sr); k < z * N / sr; k++) e += S[k]; return e; }), tot = B.reduce((a, b) => a + b, 0); let pk = 0, e = 0; for (const c of chs) for (const v of c) { pk = Math.max(pk, Math.abs(v)); e += v * v; }
    return { bands: B.map(b => 10 * Math.log10(b / tot)), crest: 20 * Math.log10(pk / Math.sqrt(e / n / 2)) };
  }
  const balance = (T, P) => { let d = 0; const hop = P.hop, REF = Y.export.ref(P); T.bands.slice(1, 12).forEach((b, i) => { const x = Math.abs(b - REF[i + 1][1]); d += Math.max(0, x - (hop && i > 8 ? 5 : 1.5)); }); return Math.max(0, 1 - d / 11 / 6); };

  // ---------- Componer ----------
  const used = A => A.hist || (A.hist = []);
  function draft(A, i) {
    const last = used(A).slice(-4), pool = A.styles.filter(s => A.styles.length < 2 || s !== last.at(-1)?.st), a = Y.gusto.any() && i % 3 ? Y.gusto.style(pool) : pool[i % pool.length], rest = A.styles.filter(s => s !== a && !D.SCENES[s].hop === !D.SCENES[a].hop), b = rest.length && rnd() < 0.35 ? pick(rest) : a, P = D.create('vacio');
    let key; do key = rnd() * 12 | 0; while (last.some(x => x.key === key)); const voice = A.voice && rnd() < 0.75 ? { voz: A.voice } : {};
    Y.producer.build(P, { a, b, key, auto: true, vary: 1, form: 'viral', snd: voice, gusto: 1, letra: A.letra }); return P;
  }
  /* Doce ideas sobre el papel; las cuatro mejores se tocan y se miden; la ganadora se mezcla entera. say(texto, 0-1) */
  async function compose(A, { say = () => {}, signal, ideas = 12 } = {}) {
    const stop = () => { if (signal?.aborted) throw new DOMException('', 'AbortError'); }, C = []; for (let i = 0; i < ideas; i++) { say(`Escribo ideas, ${i + 1} de ${ideas}`, 0.12 * i / ideas); const P = draft(A, i); C.push({ P, h: hookScore(P) + rnd() * 0.03 }); if (i % 3 === 2) await rest(); stop(); }
    C.sort((a, b) => b.h - a.h); const F = C.slice(0, 4); for (let i = 0; i < F.length; i++) {
      const c = F[i]; say(`Toco la ${['primera', 'segunda', 'tercera', 'cuarta'][i]} de las cuatro finalistas`, 0.12 + 0.44 * i / 4); if (!await Y.lib.ensure(c.P)) { c.s = -1; continue; } stop();
      c.M = await Y.producer.listen(c.P); stop(); Y.producer.mix(c.P, c.M); const S = c.P.song, d = S.filter(s => s.t === 'drop').reduce((a, b) => (Object.values(b.on).filter(Boolean).length > Object.values(a.on).filter(Boolean).length ? b : a)), r = await Y.engine.render(c.P, { from: [{ ...d, bars: 4, m: 0 }], tail: 0.05 }), T = tone(r.chs, r.sr); stop();
      const l = dsp.lufs(r.chs, r.sr), bk = S.find(s => s.t === 'break'), rb = await Y.engine.render(c.P, { from: [{ ...bk, bars: 2, m: 0, t: 'loop' }], tail: 0.05 }), jump = l - dsp.lufs(rb.chs, rb.sr); c.nota = { gancho: Math.min(1, c.h), sonido: balance(T, c.P), pegada: Math.max(0, 1 - Math.abs(T.crest - 11) / 9), subidon: Math.max(0, Math.min(1, jump / 5)) }; c.s = c.nota.gancho * 0.45 + c.nota.sonido * 0.3 + c.nota.pegada * 0.1 + c.nota.subidon * 0.15;
    }
    const W = F.filter(c => c.s >= 0).sort((a, b) => b.s - a.s)[0]; if (!W) throw new Error('lib'); const P = W.P; say('Me quedo con esta. La mezclo entera', 0.6); const M = await Y.producer.listen(P, p => say('Me quedo con esta. La mezclo entera', 0.6 + 0.35 * p)); stop(); Y.producer.mix(P, M); await Y.export.tune(P);
    const names = new Set(used(A).map(x => x.n)), free = Y.producer.NAMES.filter(n => !names.has(n)); P.name = pick(free.length ? free : Y.producer.NAMES); P.by = A.name; P.face = A.face; P.nota = Object.fromEntries(Object.entries(W.nota).map(([k, v]) => [k, Math.round(v * 100)])); P.nota.total = Math.round(W.s * 100); P.nota.ideas = ideas;
    used(A).push({ n: P.name, st: P.style, key: P.key, id: P.id }); if (A.hist.length > 60) A.hist.shift(); say('Lista', 1); return P;
  }

  // ---------- Ficha para publicar ----------
  const SRC = [
    [/^l:gt-/, 'Guitarras: GuitarSet (Q. Xi, R. Bittner, J. Pauwels, X. Ye, J. P. Bello), CC BY 4.0, zenodo.org/records/3371780'], [/^l:(so|tr8|smb|rtro|jaz|t9|hq|hs|pm|lofi|bbap|hse|tr9|wrld|rok|te|sh|rg)-|^b:se\d|-(bSE|dFunk)$/, 'Bucles y bajos: WaivOps, de Patchbanks, CC BY 4.0, github.com/patchbanks'], [/^b:cuarto$|-(zGuitarra|dCarta)$/, 'Guitarra eléctrica: FluidR3 GM (Frank Wen), licencia MIT'], [/^v:lola$/, 'Voz «Lola»: corpus Sharvard en español (Universidad de Edimburgo), CC BY 3.0, con Piper'], [/^v:dani$/, 'Voz «Dani»: davefx, CC0, con Piper'], [/^l:br2-/, 'Percusión brasileña: BRID (L. Maia y otros), CC BY 4.0, zenodo.org/records/14051323'], [/^l:f[s2]-/, 'Bucles de Freesound (CC BY 3.0 y CC0): ver Créditos en Yamvo'],
    [/^b:pn(1[3-9]|2[0-4])$/, 'Piano Yamaha C3: Headroom Piano, de Bengt Nilsson, CC BY 4.0'], [/^b:el(09|1[0-3])$/, 'Rhodes Mark II: tim.kahn, CC BY 4.0, freesound.org/people/tim.kahn/packs/3957'], [/^b:vi0[3-5]$/, 'Saxo tenor: MTG Solo Saxophones, Universitat Pompeu Fabra, CC BY 4.0'], [/^k:z(02|03|05|22|24|25|28|30|31|33|34|35|51|59|60|72|73|76|77|78|79|82)\b/, 'Roland TR-909: grabada por Janne G:son Berg y editada por altemark, CC BY 4.0, freesound.org/people/altemark/packs/1643'],
    [/^b:rhodes|^b:el0[1-8]$|-(rHumo|rFase|rSeco|hRhodes|dBar|dJazz)$/, 'Rhodes Mark I: jRhodes3, de Jeff Learman, CC BY 4.0'], [/^b:(wurli|cp80|pianet)|^b:el(1[4-9]|2[0-5])$|-(wurli|cp80|pianet|hWurli|dFunk|dMetal)$/, 'Wurlitzer, CP-80 y Pianet: E-Pianos, de Greg Sullivan, CC BY 3.0'], [/^b:(coroah|corouh|solista|aliento|garganta|cantante)$|-(hCoro|hSoul|dBoda|zCoro|dCarta)$/, 'Voces cantadas sin letra: VocalSet (J. Wilkins y otros), CC BY 4.0, zenodo.org/records/1442513'], [/^b:(fliscorno|alto|baritono|tuba)$|-(hTrompeta|hAlto|hBaritono|hTuba|dComic|zTuba)$/, 'Vientos: ChoraleBricks (S. Balke, A. Berndt, M. Müller), CC BY 4.0, zenodo.org/records/20849469'],
  ];
  // Un riff tocado con un instrumento ajeno también lo cita: lo dice su descripción
  const riff = id => { const d = /^(l:|S:~)rf-/.test(id || '') ? Y.BANK.loop.find(x => x[0] === id.replace(/^(l:|S:~)/, ''))?.[2] : ''; return /Mark I/.test(d) ? ['b:rhodes'] : /EP200|gira/.test(d) ? ['b:wurli'] : /SE-1/.test(d) ? ['b:se02'] : []; };
  function credits(P) { const S = new Set(['Voces, frases y riffs: Producer Space, CC0', 'Instrumentos, sintes y baterías: Versilian Studios, Karoryfer Samples, Osiris Piano, OB-Xf, modularsamples y otros, CC0 (lista en Créditos)']); for (const t of P.order) for (const id of [P.tr[t].snd, ...Object.values(P.tr[t].smp || {})].flatMap(x => [x, ...riff(x)])) for (const [re, x] of SRC) if (id && (re.test(id) || re.test(id.replace(/^S:~/, 'l:')))) S.add(x); if (P.hop === 1) S.add('Ritmo de batería: Groove MIDI Dataset (Google Magenta), CC BY 4.0'); return [...S]; }
  // Lo que no se puede mandar a una plataforma, y por qué
  function blockers(P, soft) { const L = []; if (P.rmx) L.push(`Lleva trozos de «${P.rmx.name}». Sin permiso de quien la hizo, no se puede publicar.`); const ids = P.order.flatMap(t => [P.tr[t].snd, ...Object.values(P.tr[t].smp || {})]).filter(Boolean); if (ids.some(x => Y.producer.OLD.test(x.replace(/^s:/, 'S:')))) L.push('Lleva góspel antiguo, de discos de dominio público, y las distribuidoras no lo admiten. Cambia esa voz.'); if (soft && ids.some(x => x[0] === 'u')) L.push('Lleva audio que has subido tú. Publícala solo si es tuyo.'); return L; }
  const KIND = { bloque: 'drill', buhardilla: 'jazz', carta: 'triste', fundicion: 'hard', baile: 'funk' }, TAG = { drill: ['#drill', '#ukdrill', '#drillbeat'], jazz: ['#jazzrap', '#ukrap', '#jazzhop'], triste: ['#hopecore', '#sadsong', '#edit'], hard: ['#hardtechno', '#hardhouse', '#rave'], funk: ['#funkbrasileiro', '#phonk', '#edit'], hop: ['#boombap', '#hiphop90s', '#beats'], garage: ['#ukgarage', '#ukg', '#garage'], house: ['#housemusic', '#deephouse', '#house'] }, kind = P => (KIND[P.style] || (P.hop ? 'hop' : /pirata|domingo|niebla/.test(P.style) ? 'garage' : 'house')), GEN = { drill: ['Hip-Hop/Rap', 'Drill'], jazz: ['Hip-Hop/Rap', 'Jazz Rap'], triste: ['Alternative', 'Bedroom Pop'], hard: ['Electronic', 'Hard Techno'], funk: ['Electronic', 'Brazilian Funk'], hop: ['Hip-Hop/Rap', 'Boom Bap'], garage: ['Electronic', 'UK Garage'], house: ['Electronic', 'House'] };
  const CAP = ['pov: son las 6 y nadie se quiere ir', 'sube el volumen antes del segundo 8', 'la que suena cuando ya te ibas', 'dime que no has movido la cabeza', 'esta la haces tuya este finde', 'para el paseo con cascos de esta noche', 'mándasela a quien siempre pone la música'], caption = P => `${P.lema || CAP[[...P.id].reduce((h, c) => h + c.charCodeAt(0), 0) % CAP.length]} · «${P.name}» ${[...TAG[kind(P)], '#musicanueva', '#fyp'].join(' ')}`;
  const mm = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  function sheet(P, by, secs, hookAt) {
    const [g, sg] = GEN[kind(P)], note = D.NOTES[P.key]; return `${P.name}
${by}

PARA RELLENAR EN LA DISTRIBUIDORA
Título: ${P.name}
Artista: ${by}
Género: ${g}   Subgénero: ${sg}
Idioma: ${P.order.some(t => P.tr[t].snd === 'S:latina') ? 'español' : 'inglés (frases sueltas)'}   Explícito: no
Duración: ${mm(secs)}   Tempo: ${P.bpm} BPM   Tono: ${note} menor
Composición y producción: tu nombre real (la distribuidora lo pide)
Compuesta desde cero, no es una versión
¿Se ha usado IA?: sí, en la música (escrita y montada con un programa). Las voces son grabaciones de personas con licencia libre

CRÉDITOS (pégalos en la descripción o donde la distribuidora los pida)
${credits(P).map(x => '- ' + x).join('\n')}
- Grabaciones recortadas, afinadas y procesadas con Yamvo

PARA TIKTOK
Empieza el sonido en ${mm(hookAt)}: ahí entra el gancho.
Texto: ${caption(P)}
Si el vídeo o la música son de IA, activa «Contenido generado por IA» al publicar.

PASO A PASO
1. Entra en tu distribuidora (DistroKid, TuneCore, Amuse, CD Baby…) y crea un lanzamiento nuevo.
2. Sube el WAV y la portada. Copia los datos de arriba tal cual.
3. Marca TikTok e Instagram además de Spotify: así tu canción aparece como sonido.
4. Pon fecha con dos o tres semanas de margen y propónsela a las listas en Spotify for Artists.
5. No actives YouTube Content ID: lleva bucles de biblioteca que otros también usan.
6. Sube el vídeo y tres o cuatro versiones más con el mismo trozo. Lo que se repite, engancha.
7. Mejor una canción buena cada dos semanas que veinte de golpe: Spotify trata las subidas en masa como spam.
`;
  }
  const jpg = P => new Promise((ok, no) => { const N = 3000, i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').drawImage(i, 0, 0, N, N); c.toBlob(async b => (b ? ok(new Uint8Array(await b.arrayBuffer())) : no(new Error('jpg'))), 'image/jpeg', 0.94); }; i.onerror = no; i.src = 'data:image/svg+xml,' + encodeURIComponent(Y.art.cover(P).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" `)); });
  const clean = s => s.replace(/[\\/:*?"<>|]/g, '').trim() || 'Yamvo';
  // Todo lo que pide un lanzamiento, en un ZIP
  async function pack(P, by, { say = () => {}, canvas, lame, video = true, signal } = {}) {
    if (!await Y.lib.ensure(P)) throw new Error('lib'); const fn = clean(`${by} - ${P.name}`), files = [], sec = P.song.map((s, i) => P.song.slice(0, i).reduce((a, x) => a + x.bars, 0) * 240 / P.bpm); say('Grabo el máster', 0); const r = await Y.export.master(P, p => say('Grabo el máster', p * 0.35)); files.push([`${fn}.wav`, Y.export.wav(r.chs, r.sr)]);
    const d = Math.max(0, P.song.findIndex(s => s.t === 'drop')), at = Math.max(0, sec[d] - 2 * 240 / P.bpm), a = Math.round(at * r.sr), n = Math.min(r.chs[0].length - a, Math.round(22 * r.sr)), cut = r.chs.map(c => { const x = c.slice(a, a + n), f = Math.round(r.sr * 0.6); for (let i = 0; i < f; i++) x[n - 1 - i] *= i / f; for (let i = 0; i < 400; i++) x[i] *= i / 400; return x; });
    if (lame) { say('Preparo el MP3', 0.4); await lame(); files.push([`${fn}.mp3`, new Uint8Array(await (await Y.export.mp3(r.chs, r.sr, p => say('Preparo el MP3', 0.4 + p * 0.2))).arrayBuffer())]); files.push(['TikTok, 22 segundos.mp3', new Uint8Array(await (await Y.export.mp3(cut, r.sr)).arrayBuffer())]); }
    say('Pinto la portada', 0.62); files.push(['Portada 3000x3000.jpg', await jpg(P)]); files.push(['Ficha y pasos.txt', new TextEncoder().encode('\ufeff' + sheet(P, by, r.chs[0].length / r.sr, sec[d]).replace(/\n/g, '\r\n'))]); let film = false;
    if (video && canvas && Y.clip.type()) try { const v = await Y.clip.make(P, canvas, { signal, onprogress: (w, p) => say(w === 'video' ? 'Grabo el vídeo vertical. Tarda lo que dura; no cambies de pestaña' : 'Preparo el vídeo vertical', 0.65 + (w === 'video' ? 0.08 + p * 0.26 : p * 0.08)) }); files.push([`Vídeo vertical.${v.ext}`, new Uint8Array(await v.blob.arrayBuffer())]); film = true; } catch (x) { if (x.name === 'AbortError') throw x; }
    say('Lo meto todo en un ZIP', 0.99); return { name: `${fn}, lanzamiento.zip`, blob: Y.export.zip(files), film, files: files.map(f => f[0]) };
  }
  Y.artista = { compose, draft, hookScore, tone, balance, credits, blockers, sheet, pack, caption, jpg, REF };
}
