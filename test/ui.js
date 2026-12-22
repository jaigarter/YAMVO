// Recorre la app como un usuario y comprueba la exportación.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const OUT = process.env.OUT || require('os').tmpdir(), T = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); fs.createReadStream(f).pipe(r); }).listen(0);
  const url = 'http://localhost:' + srv.address().port, b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FALLA', m); if (!c) bad++; };
  const pg = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, acceptDownloads: true }), p = await c.newPage(); p.on('pageerror', e => ok(false, 'error JS: ' + e.message)); await p.goto(url, { waitUntil: 'domcontentloaded' }); return p; };
  const wide = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), cur = p => p.evaluate(() => JSON.stringify(Y.engine.live.P));
  await Promise.all([(async () => {
    const p = await pg(1280, 800); await p.click('#play'); await p.waitForTimeout(1500);
    const lv = await p.evaluate(() => { const a = Y.engine.live.G.an, d = new Float32Array(1024); let m = 0; a.getFloatTimeDomainData(d); for (const v of d) m = Math.max(m, Math.abs(v)); return m; });
    ok(lv > 0.01, 'suena en vivo'); await p.screenshot({ path: OUT + '/desk.png' });
    for (const k of await p.$$eval('#styles button', x => x.map(y => y.dataset.k))) await p.click(`#styles [data-k=${k}]`);
    await p.click('#styles [data-k=deep]');
    const a = await cur(p); await p.click('#surprise'); const c = await cur(p); ok(a !== c, 'Sorpréndeme cambia'); await p.click('#undo'); ok(JSON.parse(a).chords + '' === JSON.parse(await cur(p)).chords + '', 'deshacer');
    await p.click('#b-bass [data-a=open]'); await p.click('#b-bass [data-a=clear]');
    const c1 = await p.locator('#b-bass [data-r="2"][data-s="4"]').boundingBox(), c2 = await p.locator('#b-bass [data-r="2"][data-s="7"]').boundingBox();
    await p.mouse.move(c1.x + 5, c1.y + 9); await p.mouse.down(); await p.mouse.move(c2.x + 5, c2.y + 9, { steps: 6 }); await p.mouse.up();
    ok(JSON.stringify(JSON.parse(await cur(p)).tr.bass.notes) === '[{"s":4,"l":4,"r":2}]', 'nota arrastrada de 4 pasos');
    await p.click('#undo'); await p.click('#undo'); await p.click('#b-chords [data-a=open]'); await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/edit.png' }); ok(await wide(p), 'sin desborde escritorio');
    await p.click('#t-cancion'); await p.waitForTimeout(2600); ok(await p.evaluate(() => Y.engine.live.mode) === 'song', 'pasa a modo canción'); await p.screenshot({ path: OUT + '/song.png' });
    // canción mínima para exportar rápido
    await p.evaluate(() => { const P = Y.engine.live.P; P.song = [Y.data.section('subida', 4), Y.data.section('drop', 4)]; P.name = 'Prueba'; });
    await p.click('#export');
    for (const k of ['mp3', 'wav', 'stems']) { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 50000 }), p.click(`[data-ex=${k}]`)]); const f = OUT + '/ex-' + k; await d.saveAs(f); ok(fs.statSync(f).size > 1e5, d.suggestedFilename() + ' ' + (fs.statSync(f).size / 1e6).toFixed(1) + ' MB'); await p.waitForFunction(() => !document.querySelector('.opt').disabled); }
    await p.click('#d-export .close'); await p.waitForTimeout(900); await p.click('#songs'); ok(await p.locator('#list .open').count() === 1, 'tema guardado'); await p.keyboard.press('Escape');
    await p.reload(); ok(JSON.parse(await cur(p)).name === 'Prueba', 'sigue ahí al recargar');
  })(), (async () => {
    const p = await pg(380, 780); await p.screenshot({ path: OUT + '/mob.png' }); ok(await wide(p), 'sin desborde móvil');
    await p.click('#b-lead [data-a=open]'); await p.waitForTimeout(100); ok(await wide(p), 'editor móvil'); await p.locator('#b-lead').scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + '/mob2.png' }); await p.click('#t-cancion'); ok(await wide(p), 'canción móvil'); await p.screenshot({ path: OUT + '/mob3.png' });
    // audio propio: tres tonos con silencios
    await p.click('#t-idea'); const sr = 22050, n = sr * 2, w = Buffer.alloc(44 + n * 2); w.write('RIFF', 0); w.writeUInt32LE(36 + n * 2, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(sr, 24); w.writeUInt32LE(sr * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(n * 2, 40);
    for (let i = 0; i < n; i++) w.writeInt16LE((i % 5512 < 3000 ? Math.sin(i * .1) * 12000 : 0) | 0, 44 + i * 2);
    await p.setInputFiles('#file', { name: 'v.wav', mimeType: 'audio/wav', buffer: w }); await p.waitForTimeout(500); ok(JSON.parse(await cur(p)).tr.vox.snd === 'mio', 'audio propio cargado');
    const q = await pg(720, 820); ok(await wide(q), 'sin desborde 720'); await q.screenshot({ path: OUT + '/tab.png' });
  })()]);
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
