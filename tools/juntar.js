/* Junta las tomas sueltas (tomas/x-*.mp3) de doce en doce, por carpetas, en bank/frases-NN.mp3, y escribe bank/frases.js
   con la lista y el sitio de cada una. La app pide solo el trozo que necesita. Uso: juntar.js (lo llama frases.js al acabar) */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), B = R + '/bank/', js = B + 'frases.js';
module.exports = L => {
  const old = {}; if (fs.existsSync(js)) { const Y = { BANK: { loop: [] } }; new Function('Y', fs.readFileSync(js, 'utf8'))(Y); Object.assign(old, Y.BANK.pack); L ||= Y.BANK.loop; }
  // Una toma que no esté suelta se saca de donde ya estaba junta
  const buf = id => { const f = `${R}/tomas/x-${id}.mp3`; if (fs.existsSync(f)) return fs.readFileSync(f); const [n, o, l] = old[id]; return fs.readFileSync(`${B}frases-${n}.mp3`).subarray(o, o + l); };
  const dirs = [...new Set(L.map(x => x[4]))], S = [], pack = {}; for (const d of dirs) { const G = L.filter(x => x[4] === d); for (let i = 0; i < G.length; i += 12) S.push(G.slice(i, i + 12).map(x => [x[0], buf(x[0])])); }
  for (const f of fs.readdirSync(B)) if (/^frases-\d+\.mp3$/.test(f)) fs.unlinkSync(B + f);
  S.forEach((g, i) => { let o = 0; for (const [id, b] of g) { pack[id] = [i + 1, o, b.length]; o += b.length; } fs.writeFileSync(`${B}frases-${i + 1}.mp3`, Buffer.concat(g.map(x => x[1]))); });
  fs.writeFileSync(js, '/* Generado por tools/frases.js */\nY.BANK.loop.push(\n' + L.map(x => JSON.stringify(x)).join(',\n') + ');\nY.BANK.pack = ' + JSON.stringify(pack) + ';\n'); return S.length;
};
if (require.main === module) console.log(module.exports(), 'archivos');
