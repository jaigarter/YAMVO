/* Obrero: separa once segundos de canción en batería, bajo, resto y voz. La red (SCNet, MIT) está escrita en C y compilada a WebAssembly.
   Entra { L, R } y salen cuatro pistas estéreo en Int16, ya con el fundido puesto para sumarlas con las vecinas */
importScripts('separa-wasm.js');
const LEN = 486400; let e = null;
const start = async w => {
  w = abre(w);
  const pick = WebAssembly.validate(un(SEPARA.fma)) ? SEPARA.fma : SEPARA.simd, { instance } = await WebAssembly.instantiate(un(pick), { m: { sin: Math.sin } });
  e = instance.exports; const p = e.pesos(w.byteLength); new Uint8Array(e.memory.buffer, p, w.byteLength).set(new Uint8Array(w)); e.prepara();
};
// Los pesos viajan en 8 bits, con una escala para cada 32 (pesan la mitad), y aquí se abren a los 16 en coma flotante que lee la red
const abre = ab => {
  const n = new DataView(ab).getUint32(2, true), K = Math.ceil(n / 32), S = new Uint16Array(ab.slice(6, 6 + K * 2)), Q = new Int8Array(ab, 6 + K * 2), o = new Uint16Array(n), f = new Float32Array(1), u = new Uint32Array(f.buffer);
  for (let k = 0; k < K; k++) {
    const h = S[k], ex = h >> 10, s = ex ? 2 ** (ex - 15) * (1 + (h & 1023) / 1024) : (h & 1023) * 2 ** -24;
    for (let i = k * 32, e = Math.min(n, i + 32); i < e; i++) { const v = Q[i] * s, a = Math.abs(v); if (a < 6.1035e-5) { o[i] = (v < 0 ? 32768 : 0) | Math.round(a * 2 ** 24); continue; } f[0] = a; o[i] = (v < 0 ? 32768 : 0) | ((u[0] - 0x38000000 + 0x1000) >> 13); }
  }
  return o.buffer;
};
const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
onmessage = async ({ data }) => {
  try {
    if (data.w) { await start(data.w); return postMessage({ ok: true }); }
    const { i, L, R, a, b, g: G } = data, x = new Float32Array(e.memory.buffer, e.entrada(), LEN * 2); x.fill(0); for (let j = 0; j < L.length; j++) { x[j] = L[j] / G; x[LEN + j] = R[j] / G; }
    for (let k = 0; k < 13; k++) { e.separa(k); postMessage({ i, k: (k + 1) / 13 }); }
    const o = new Float32Array(e.memory.buffer, e.salida(), LEN * 8), y = new Int16Array(L.length * 8), n = L.length;
    for (let c = 0; c < 8; c++) for (let j = 0; j < n; j++) { const g = Math.min(1, a ? (j + 0.5) / a : 1, b ? (n - j - 0.5) / b : 1), v = o[c * LEN + j] * g * G * 28000; y[c * n + j] = v > 32767 ? 32767 : v < -32768 ? -32768 : Math.round(v); }
    postMessage({ i, y }, [y.buffer]);
  } catch (x) { postMessage({ err: String(x?.message || x), i: data.i }); }
};
