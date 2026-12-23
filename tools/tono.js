// Mide el tono de fábrica de cada sitio (SCENES[x].eq en js/data.js): node tools/tono.js [desde hasta] → JSON
const [a = 0, z = 99] = process.argv.slice(2);
(async () => {
  const { b, p } = await require('../test/page.js').open(), r = await p.evaluate(async ([a, z]) => {
    let s = 5; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; const D = Y.data, o = {};
    for (const k of Object.keys(D.SCENES).slice(a, z)) { delete D.SCENES[k].eq; const L = []; for (let i = 0; i < 3; i++) { const P = D.create(k); await Y.lib.ensure(P); await Y.export.tune(P); L.push(P.eq); } o[k] = L[0].map((_, i) => +(L.map(x => x[i]).sort((x, y) => x - y)[1] * 0.9).toFixed(1)); }
    return o;
  }, [+a, +z]);
  console.log(JSON.stringify(r)); await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
