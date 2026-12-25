// Servidor y página de pruebas compartidos
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', mp3: 'audio/mpeg', wav: 'audio/wav', flac: 'audio/flac' };
exports.serve = () => http.createServer((q, r) => {
  const f = path.join(root, q.url === '/' ? 'index.html' : q.url), m = /bytes=(\d+)-(\d+)/.exec(q.headers.range || '');
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(m ? 206 : 200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f, m ? { start: +m[1], end: +m[2] } : {}).pipe(r);
}).listen(0);
exports.open = async () => {
  const s = exports.serve(), b = await chromium.launch(), p = await b.newPage();
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('http://localhost:' + s.address().port);
  return { b: { close: async () => { await b.close(); s.close(); } }, p };
};
