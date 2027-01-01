// En telefonos y tabletas el navegador cierra la pagina si gasta mucha memoria: aqui se reducen las texturas y se suelta lo que ya esta en la grafica.
if (matchMedia('(pointer:coarse)').matches) {
  const PEQ = /^(?:gente\/(?!manos)([a-z]+)|plantas\/(roble|pino|hierba)|datos\/(plano))\.webp$/, SIN_TOCAR = /casa_|sierra|ventanas|plantas\/|gente\/|manos/;
  const encoge = (i, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); return c; };
  const suelta = (t, c) => { t.onUpdate = () => { t.onUpdate = null; c.width = c.height = 1; }; };
  const L = THREE.TextureLoader.prototype, carga = L.load;
  L.load = function (u, ok, pr, no) { const m = u.match(PEQ), n = m && (m[1] || m[2] || m[3]), tope = /^fotos|^muebles/.test(u) ? 512 : 1024;
    return carga.call(this, n ? `movil/${n}.webp` : u, t => { const i = t.image, k = tope / Math.max(i.width, i.height); if (k < 1 && !n && !SIN_TOCAR.test(u)) { t.image = encoge(i, Math.round(i.width * k), Math.round(i.height * k)); t.needsUpdate = true; } ok?.(t); }, pr, no); };
  const CT = THREE.CanvasTexture; THREE.CanvasTexture = class extends CT { constructor(c, ...r) { const g = c.width >= 2048; if (g) { const o = c; c = encoge(o, o.width / 2, o.height / 2); } super(c, ...r); if (g) suelta(this, c); } };
  const DT = THREE.DataTexture; THREE.DataTexture = class extends DT { constructor(d, w, h, ...r) { super(d, w, h, ...r); if (w >= 512 && d instanceof Uint8Array) this.onUpdate = () => { this.onUpdate = null; this.image.data = null; }; } };
  // la geometria fija de la ciudad ya no hace falta en la memoria normal una vez subida a la grafica
  window.Z_suelta = E => E.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.matrixAutoUpdate || !o.geometry.boundingSphere) return; const g = o.geometry; for (const a of [...Object.values(g.attributes), g.index]) if (a && !a.isInterleavedBufferAttribute && a.array.length > 6000) a.onUpload(function () { this.array = new this.array.constructor(0); }); });
}
