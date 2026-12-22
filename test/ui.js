// Recorre la app como un usuario y comprueba la exportación.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const OUT = process.env.OUT || fs.mkdtempSync(path.join(require('os').tmpdir(), 'yamvo-'));
(async () => {
  const srv = require('./page').serve();
  const url = 'http://localhost:' + srv.address().port, b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FALLA', m); if (!c) bad++; };
  const pg = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, acceptDownloads: true }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => ok(false, 'error JS: ' + e.message)); await p.goto(url); return p; };
  const wide = p => p.evaluate(() => [...document.querySelectorAll('#bar *, #panel *, #home *')].every(e => { const r = e.getBoundingClientRect(); return !r.width || (r.right <= innerWidth + 1 && r.left >= -1) || e.closest('svg'); })), cur = p => p.evaluate(() => JSON.parse(JSON.stringify(Y.engine.live.P))), shot = (p, n) => p.screenshot({ path: `${OUT}/${n}.png` });
  const level = p => p.evaluate(async () => { const a = Y.engine.live.G.an, d = new Float32Array(1024); let m = 0; for (let i = 0; i < 12; i++) { a.getFloatTimeDomainData(d); for (const v of d) m = Math.max(m, Math.abs(v)); await new Promise(r => setTimeout(r, 40)); } return m; });
  const jobs = [async () => {
    const p = await pg(1360, 840); await shot(p, 'lock'); await p.click('#lock'); await p.waitForTimeout(430); await shot(p, 'unlock'); await p.waitForTimeout(1100); ok(await p.locator('#lock').count() === 0, 'entrada con zoom'); await shot(p, 'home0');
    await p.click('[data-new=ukg]'); await p.waitForTimeout(170); await shot(p, 'zoom'); await p.waitForTimeout(1900); ok(await level(p) > .01, 'canción nueva suena'); await shot(p, 'studio'); ok(await wide(p), 'sin desborde');
    for (const t of ['kick', 'rhythm', 'chords', 'lead', 'vox', 'master']) { await p.click(`.hd[data-t=${t}] .ic`); await p.waitForTimeout(60); await shot(p, 't-' + t); }
    await p.click('.hd[data-t=bass] .ic'); await p.click('#panel [data-a=clear]');
    const c1 = await p.locator('#panel [data-r="2"][data-s="4"]').boundingBox(), c2 = await p.locator('#panel [data-r="2"][data-s="7"]').boundingBox(); await p.mouse.move(c1.x + 5, c1.y + 9); await p.mouse.down(); await p.mouse.move(c2.x + 5, c2.y + 9, { steps: 6 }); await p.mouse.up();
    ok(JSON.stringify((await cur(p)).tr.bass.notes) === '[{"s":4,"l":4,"r":2}]', 'nota arrastrada'); await p.click('#undo'); await p.click('#undo'); ok((await cur(p)).tr.bass.notes.length > 1, 'deshacer');
    const k = await p.locator('#k-tone').boundingBox(); await p.mouse.move(k.x + 20, k.y + 20); await p.mouse.down(); await p.mouse.move(k.x + 20, k.y + 90, { steps: 4 }); await p.mouse.up(); ok((await cur(p)).tr.bass.tone < .5, 'botón giratorio');
    await p.click('.hd[data-t=chords] .ic'); await p.click('#panel [data-a=lib]'); await p.click('#lib-c >> text=Teclas'); await p.click('#lib-l >> text=Rhodes real'); await p.waitForTimeout(500); ok((await cur(p)).tr.chords.snd === 'g:electric_piano_1', 'instrumento grabado'); await shot(p, 'lib');
    await p.click('.hd[data-t=lead] .ic'); await p.fill('#lib-q', 'violin 3'); await p.locator('#lib-l button').first().click(); await p.waitForTimeout(400); ok(/^[wg]:/.test((await cur(p)).tr.lead.snd), 'buscador sin acentos');
    await p.click('.hd[data-t=rhythm] .ic'); await p.click('#lib-r [data-row=s]'); await p.click('#lib-c >> text=Fábrica'); await p.locator('#lib-l button').nth(5).click(); await p.waitForTimeout(300); ok(/^f:s/.test((await cur(p)).tr.rhythm.smp.s), 'golpe propio en la caja'); await p.click('#lib-x');
    ok(await level(p) > .01, 'sigue sonando');
    await p.click('[data-sec="0"]'); await p.click('[data-sec="0"]'); await shot(p, 'pop'); await p.click('#pop [data-bars="4"]'); ok((await cur(p)).song[0].bars === 4, 'duración de sección'); await p.click('#pop [data-club]'); await p.waitForTimeout(200); await shot(p, 'club'); ok((await cur(p)).song.length === 10, 'versión club');
    await p.click('#cycle'); await p.waitForTimeout(2300); ok(await p.evaluate(() => Y.engine.live.mode) === 'song', 'canción completa');
    await p.click('#back'); await p.waitForTimeout(900); ok(await p.locator('[data-open]').count() === 1, 'canción guardada en inicio'); await shot(p, 'home'); await p.reload(); await p.click('#lock'); await p.waitForTimeout(1500); await p.click('[data-open]'); await p.waitForTimeout(700); ok((await cur(p)).tr.chords.snd === 'g:electric_piano_1', 'se vuelve a abrir igual');
  }, async () => {
    const p = await pg(1280, 800); await p.click('#lock'); await p.waitForTimeout(1400); await p.click('[data-new=deep]'); await p.waitForTimeout(800); await p.click('#play');
    await p.evaluate(() => { const P = Y.engine.live.P; P.song = [Y.data.section('subida', 4), Y.data.section('drop', 4)]; P.name = 'Prueba'; P.tr.chords.snd = 'g:electric_piano_1'; P.tr.lead.snd = 'w:900'; P.tr.kick.smp = { K: 'o:kick:3' }; });
    await p.click('#export'); for (const k of ['mp3', 'wav', 'stems']) { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 50000 }), p.click(`[data-ex=${k}]`)]); const f = OUT + '/ex-' + k; await d.saveAs(f); ok(fs.statSync(f).size > 1e5, d.suggestedFilename() + ' ' + (fs.statSync(f).size / 1e6).toFixed(1) + ' MB'); await p.waitForFunction(() => !document.querySelector('.opt').disabled); }
  }, async () => {
    const p = await pg(390, 800); await p.click('#lock'); await p.waitForTimeout(1400); await shot(p, 'm-home'); ok(await wide(p), 'inicio móvil'); await p.click('[data-new=clasico]'); await p.waitForTimeout(1300); ok(await wide(p), 'estudio móvil'); await shot(p, 'm-studio'); await p.click('.hd[data-t=chords] .ic'); await shot(p, 'm-chords'); ok(await wide(p), 'acordes móvil'); await p.click('#panel [data-a=lib]'); await p.waitForTimeout(300); await shot(p, 'm-lib'); await p.click('#lib-x');
    const sr = 22050, n = sr * 2, w = Buffer.alloc(44 + n * 2); w.write('RIFF', 0); w.writeUInt32LE(36 + n * 2, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(sr, 24); w.writeUInt32LE(sr * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) w.writeInt16LE((i % 5512 < 3000 ? Math.sin(i * .1) * 12000 : 0) | 0, 44 + i * 2);
    await p.setInputFiles('#file', { name: 'v.wav', mimeType: 'audio/wav', buffer: w }); await p.waitForTimeout(500); ok((await cur(p)).tr.vox.snd === 'mio', 'audio propio');
    const t = await pg(720, 900); await t.click('#lock'); await t.waitForTimeout(1400); await t.click('[data-new=afro]'); await t.waitForTimeout(1300); ok(await wide(t), 'sin desborde 720'); await shot(t, 'tab');
  }];
  await Promise.all(jobs.map(j => j().catch(e => ok(false, e.message.split('\n').slice(0, 3).join(' ')))));
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
