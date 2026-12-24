/* Tus samples: abre packs (.zip o archivos sueltos), adivina qué es cada uno y lo deja en su cajón. Nada sale de tu dispositivo */
(() => {
  const CAJON = { K: 'Bombos', c: 'Palmas', s: 'Cajas', h: 'Charles', o: 'Charles abiertos', k: 'Shakers', r: 'Aros', p: 'Percusión', q: 'Toms y graves', R: 'Rides', C: 'Platos', nota: 'Instrumentos', loop: 'Bucles', voz: 'Voces' };
  const RE = [['loop', /loop|bucle|\d\s*bpm|breakbeat|\bbreak/], ['K', /kick|kik|bombo|\bbd\d*\b|bassdrum|bass drum/], ['c', /clap|palma|\bcp\d*\b|snap/], ['s', /snare|\bcaja|\bsd\d*\b|\bsnr/], ['o', /open|\bohh?\d*\b|abierto/], ['R', /ride|\brd\d*\b/], ['C', /crash|cymbal|splash|\bcy\d*\b|plato/], ['h', /hat|\bh{1,2}\d*\b|\bchh?\d*\b|charles/], ['k', /shak|marac|cabas|tambour|pander/], ['r', /rim|\baro\b|\brs\d*\b|stick|clave|wood/], ['q', /\btom|\b[lmh]t\d*\b|timbal/], ['p', /perc|conga|bongo|cowbell|\bcb\d*\b|agogo|triang|djemb/],
    ['voz', /vox|vocal|voice|\bvoz|acap|adlib|chant|phrase|speech/], ['nota', /808|bass|bajo|\bsub\b|piano|keys?\b|chord|acorde|stab|pluck|synth|\bpad|lead|guitar|organ|string|flute|bell|rhodes|sax|horn|brass|one.?shot|\b[a-g][#b]?-?\d\b/]];
  const nombre = f => f.split('/').pop().replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Sin nombre';

  // La nota de un sample, para poder tocarlo por todo el teclado: en qué retraso se parece más a sí mismo
  function nota(x, sr) {
    const paso = Math.max(1, Math.round(sr / 11025)), r = sr / paso, n = Math.floor(x.length / paso), d = new Float32Array(Math.min(n, r * 1.2 | 0)); let ini = 0, pk = 0; for (let i = 0; i < d.length; i++) { let s = 0; for (let j = 0; j < paso; j++) s += x[i * paso + j]; d[i] = s / paso; pk = Math.max(pk, Math.abs(d[i])); } while (ini < d.length && Math.abs(d[ini]) < pk * 0.2) ini++; ini += r * 0.05 | 0;
    const W = Math.min(2048, (d.length - ini) >> 1); if (W < 300) return null; const max = Math.min(W, r / 28 | 0), min = r / 1500 | 0, D = new Float32Array(max + 2); let sum = 0, tau = 0; D[0] = 1; for (let t = 1; t <= max + 1; t++) { let s = 0; for (let i = 0; i < W; i++) { const q = d[ini + i] - (d[ini + i + t] || 0); s += q * q; } sum += s; D[t] = s * t / (sum || 1); }
    for (let t = Math.max(2, min); t < max; t++) if (D[t] < 0.16) { while (t < max && D[t + 1] < D[t]) t++; tau = t; break; } if (!tau) return null; const a = D[tau - 1], b = D[tau], c = D[tau + 1], fino = tau + (a - c) / (2 * (a - 2 * b + c) || 1); return 69 + 12 * Math.log2(r / fino / 440);
  }
  function brillo(x, sr) { let z = 0, e = 0; const n = Math.min(x.length, sr * 0.3 | 0); for (let i = 1; i < n; i++) { const d = x[i] - x[i - 1]; z += d * d; e += x[i] * x[i]; } return Math.sqrt(z / (e + 1e-9)) * sr / (2 * Math.PI); } // por dónde anda su centro, en hercios
  function clase(file, x, sr) {
    const f = ' ' + file.toLowerCase().replace(/[_\-.()\[\]]+/g, ' ') + ' ', solo = ' ' + f.split('/').pop(), dur = x.length / sr, by = (RE.find(([, re]) => re.test(solo)) || RE.find(([, re]) => re.test(f)) || [])[0]; if (by && !(by === 'loop' && dur < 0.7)) return by;
    const b = brillo(x, sr); if (dur > 2.6) { const a = nota(x, sr), c = nota(x.slice(sr * 1.2 | 0), sr); return a != null && c != null && Math.abs(a - c) < 0.8 ? 'nota' : 'loop'; } /* si a mitad sigue en la misma nota, no es un bucle */ if (dur < 1.2) { if (b < 420) return 'K'; if (b > 6500) return dur > 0.3 ? 'o' : 'h'; } return nota(x, sr) != null ? 'nota' : b > 1800 ? 's' : 'p';
  }

  // Un .zip por dentro: el índice está al final; cada archivo va tal cual o con deflate
  async function zip(file) {
    const u = new Uint8Array(await file.arrayBuffer()), v = new DataView(u.buffer), out = []; let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('zip'); let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true);
    for (let i = 0; i < n && p + 46 <= u.length && v.getUint32(p, true) === 0x02014b50; i++) {
      const met = v.getUint16(p + 10, true), len = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)), at = v.getUint32(p + 42, true); p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
      if (!/\.(wav|mp3|m4a|aiff?|flac|ogg)$/i.test(name) || /__MACOSX|\/\._/.test(name) || (met && met !== 8)) continue;
      out.push({ name, abre: async () => { const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), d = u.slice(s, s + len); return met ? new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : d.buffer; } });
    }
    return out;
  }
  const abre = async files => (await Promise.all([...files].map(async f => (/\.zip$/i.test(f.name) ? zip(f) : [{ name: f.name, abre: () => f.arrayBuffer() }])))).flat();
  Y.mochila = { CAJON, abre, clase, nota, nombre, zip };
})();
