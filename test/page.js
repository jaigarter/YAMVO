// Carga el motor en Chromium para medirlo (node test/<archivo>.js)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
exports.open = async (extra = {}) => {
  const b = await chromium.launch(), p = await b.newPage();
  p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log('ERR', m.text()));
  for (const f of ['dsp', 'data', 'engine', 'export']) { const q = path.join(__dirname, '../js', f + '.js'); if (fs.existsSync(q)) await p.addScriptTag({ path: q }); }
  return { b, p };
};
