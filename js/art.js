/* Portadas (se dibujan a partir de la canción) e iconos de pista. */
window.Y = window.Y || {};
(() => {
  const C = { deep: ['#14375e', '#f0a35c'], tech: ['#1c1c1c', '#e9e04a'], clasico: ['#c21f2f', '#f7ead2'], afro: ['#a94a17', '#f2d59c'], ukg: ['#0d6e50', '#f1efe6'], speed: ['#2a31c4', '#ff7357'], bassline: ['#5a1838', '#f3a7c3'], lofi: ['#8c8779', '#22211f'] };
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const D = { // un motivo por estilo, con la semilla mueve tamaño y posición
    deep: (r, c) => range(9, i => `<circle cx="${20 + r() * 6}" cy="${88}" r="${12 + i * 11}" fill="none" stroke="${c}" stroke-width="${6.5 - i * .5}"/>`),
    tech: (r, c, k) => range(64, i => { const v = k[i % 32] || (r() < .22 ? .5 : 0); return `<circle cx="${10 + (i % 8) * 11.4}" cy="${10 + (i >> 3) * 11.4}" r="${v ? 4.8 : 1.3}" fill="${c}"/>`; }),
    clasico: (r, c) => { const x = 14 + r() * 12; return `<g transform="rotate(${-14 + r() * 8} 50 50)">` + range(9, i => `<rect x="${-20 + i * 16}" y="${x}" width="14.5" height="100" fill="${c}"/>`) + range(9, i => ([2, 6].includes(i % 7) ? '' : `<rect x="${-9 + i * 16}" y="${x}" width="9" height="46" fill="#1d0f10"/>`)) + '</g>'; },
    afro: (r, c) => range(6, y => { const h = 6 + r() * 8; return `<path d="M0 ${10 + y * 17}${range(9, i => `L${i * 12.5} ${10 + y * 17 + (i % 2 ? h : -h)}`)}" fill="none" stroke="${c}" stroke-width="${3 + (y % 3) * 2.4}"/>`; }),
    ukg: (r, c, k) => range(8, i => { const h = 16 + i * 10; return `<rect x="${i * 12.5}" y="${100 - h}" width="12.6" height="${h}" fill="${c}" opacity="${i % 2 ? 1 : .82}"/>`; }) + `<circle cx="${22 + r() * 14}" cy="${24 + r() * 8}" r="13" fill="#e8483c"/>`,
    speed: (r, c) => range(8, i => `<path d="M${-30 + i * 19} 110L${20 + i * 19} -10h${4 + r() * 9}L${-22 + i * 19 + r() * 6} 110z" fill="${c}"/>`),
    bassline: (r, c) => range(5, y => `<path d="M-5 ${18 + y * 17}C15 ${-12 + y * 17 - r() * 14} 30 ${48 + y * 17} 50 ${18 + y * 17}S85 ${-10 + y * 17} 105 ${18 + y * 17}" fill="none" stroke="${c}" stroke-width="${9 - y * 1.4}"/>`),
    lofi: (r, c) => `<rect x="8" y="24" width="84" height="54" rx="5" fill="${c}"/><rect x="15" y="31" width="70" height="26" fill="#ece5d2"/>` + [34, 66].map(x => `<circle cx="${x}" cy="44" r="8.5" fill="${c}"/>` + range(6, i => `<rect x="${x - 1}" y="37" width="2" height="4" fill="#ece5d2" transform="rotate(${i * 60 + r() * 60} ${x} 44)"/>`)).join('') + `<path d="M24 78l5-13h42l5 13z" fill="#4a4740"/>`,
  };
  function cover(P) {
    const st = C[P.style] ? P.style : 'deep', [a, b] = C[st], r = Y.dsp.rng([...String(P.id || st)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7));
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="100" fill="${a}"/>${D[st](r, b, P.tr?.kick?.pat?.K || [])}</svg>`;
  }
  const ICON = {
    kick: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5V6M12 18v2.5M3.5 12H6M18 12h2.5"/>',
    rhythm: '<path d="M3 9.5c0-1.2 4-2 9-2s9 .8 9 2-4 2-9 2-9-.8-9-2zM3 12.5c0 1.2 4 2 9 2s9-.8 9-2M12 7.5V4M12 14.5V21"/>',
    bass: '<path d="M4 9.5c0-3 2-5 4.5-5S13 6.5 13 9c0 4.5-3 8.5-8 10.5M16.5 7.5v.01M16.5 12.5v.01"/>',
    chords: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M9 11.5V19M15 11.5V19"/><path class="f" d="M7.5 5h3v7h-3zM13.5 5h3v7h-3z"/>',
    lead: '<path d="M9 17.5V5.5l10-2v12"/><ellipse class="f" cx="6.5" cy="17.5" rx="3" ry="2.4"/><ellipse class="f" cx="16.5" cy="15.5" rx="3" ry="2.4"/>',
    vox: '<rect x="8.5" y="3" width="7" height="11" rx="3.5"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V21.5"/>',
    master: '<path d="M6 4v16M12 4v16M18 4v16"/><path class="f" d="M3.5 13h5v3h-5zM9.5 7h5v3h-5zM15.5 11h5v3h-5z"/>',
  };
  Y.art = { cover, C, icon: k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>` };
})();
