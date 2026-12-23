/* Portadas (se dibujan a partir de la canción) e iconos de pista. */
window.Y = window.Y || {};
(() => {
  const C = { vacio: ['#26272a', '#8d8e95'], jersey: ['#e0a21b', '#1b1511'], azotea: ['#0f5c63', '#f3e3c3'], chicago: ['#121212', '#e8e8e2'], detroit: ['#23303f', '#8fb0c9'], rimini: ['#f0b7a4', '#1c4f82'], pirata: ['#e4472b', '#f6efe0'], sheffield: ['#cfd3d1', '#17191a'], niebla: ['#3f4a45', '#c7cfc4'], domingo: ['#5b2a86', '#ffc93c'], filtro: ['#f4ecdc', '#d23c77'], escalera: ['#1d2b2f', '#b9c4bf'], tienda: ['#3a2418', '#7b4a2a'], mascara: ['#3b2f5c', '#b7bcc0'], parque: ['#f2c12e', '#2b4fb0'], deep: ['#14375e', '#f0a35c'], tech: ['#1c1c1c', '#e9e04a'], clasico: ['#c21f2f', '#f7ead2'], afro: ['#a94a17', '#f2d59c'], ukg: ['#0d6e50', '#f1efe6'], speed: ['#2a31c4', '#ff7357'], bassline: ['#5a1838', '#f3a7c3'], lofi: ['#8c8779', '#22211f'] };
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const D = { // un motivo por escena; la semilla mueve tamaño y posición
    vacio: (r, c) => `<circle cx="50" cy="50" r="17" fill="none" stroke="${c}" stroke-width="1.2"/><path d="M50 41v18M41 50h18" stroke="#ececee" stroke-width="2.6" stroke-linecap="round"/>`,
    jersey: (r, c) => range(9, i => `<rect x="${6 + i * 10}" y="${8 + r() * 22}" width="7" height="${30 + r() * 26}" rx="1" fill="${c}"/><rect x="${6 + i * 10}" y="66" width="7" height="26" fill="${[0, 2, 5, 7].includes(i) ? '#b5301f' : i % 3 ? c : '#f5ead3'}"/>`),
    azotea: (r, c) => `<circle cx="${68 + r() * 8}" cy="28" r="15" fill="#f08a3c"/>` + range(6, i => { const h = 24 + r() * 34; return `<rect x="${i * 17}" y="${100 - h}" width="17.5" height="${h}" fill="${i % 2 ? c : '#0a3b40'}"/>` + range(3, k => `<rect x="${4 + i * 17}" y="${106 - h + k * 9}" width="3.5" height="4.5" fill="${i % 2 ? '#0f5c63' : '#f08a3c'}"/><rect x="${10 + i * 17}" y="${106 - h + k * 9}" width="3.5" height="4.5" fill="${i % 2 ? '#0f5c63' : c}"/>`); }),
    chicago: (r, c, k) => range(16, i => `<rect x="${8 + (i % 4) * 21.5}" y="${8 + (i >> 2) * 21.5}" width="19" height="19" fill="${k[i] || (!k.length && i % 4 === 0) ? '#d8ff3d' : r() < .3 ? c : '#2b2b2b'}"/>`),
    detroit: (r, c) => range(26, i => { const x = r() * 110, y = r() * 90 - 10, l = 8 + r() * 22; return `<path d="M${x} ${y}l${-l * .28} ${l}" stroke="${c}" stroke-width="${.7 + r() * 1.4}" opacity="${.4 + r() * .6}"/>`; }) + `<path d="M0 100V78h14V60h12v18h10V44h16v34h8V54h13v24h27v22z" fill="#0f161e"/>`,
    rimini: (r, c) => `<circle cx="50" cy="${46 + r() * 6}" r="22" fill="#f7e27b"/><rect y="58" width="100" height="42" fill="${c}"/>` + range(6, i => `<path d="M${50 - 20 + i * 2.6} ${63 + i * 6}h${40 - i * 5.2}" stroke="#f7e27b" stroke-width="2.4"/>`),
    pirata: (r, c) => `<path d="M50 34L34 96M50 34l16 62M43 62h14M39 78h22" stroke="#151110" stroke-width="3" fill="none"/>` + range(4, i => `<path d="M${50 - 10 - i * 10} ${24 - i * 4 + r()}a${14 + i * 11} ${14 + i * 11} 0 0 0 0 ${20 + i * 8}M${60 + i * 10} ${24 - i * 4}a${14 + i * 11} ${14 + i * 11} 0 0 1 0 ${20 + i * 8}" stroke="${c}" stroke-width="3.4" fill="none"/>`) + `<circle cx="50" cy="34" r="5" fill="#151110"/>`,
    sheffield: (r, c) => range(5, i => `<circle cx="50" cy="50" r="${44 - i * 9}" fill="${i % 2 ? '#cfd3d1' : i === 2 ? '#ff5a1f' : c}"/>`) + `<rect x="${48 + r() * 4}" width="${8 + r() * 8}" height="100" fill="${c}"/>`,
    niebla: (r, c) => range(9, i => `<rect x="-5" y="${6 + i * 10.5}" width="110" height="${1 + i * .95}" fill="${c}" opacity="${.12 + i * .1}"/>`) + `<circle cx="${30 + r() * 40}" cy="${24 + r() * 10}" r="12" fill="${c}" opacity=".55"/>`,
    domingo: (r, c) => { const a = r() * 20; return range(14, i => { const p = w => `${50 + 90 * Math.cos(w)} ${60 + 90 * Math.sin(w)}`, w = (a + i * 25.7) * Math.PI / 180; return `<path d="M50 60L${p(w)}L${p(w + .22)}z" fill="${c}"/>`; }) + `<circle cx="50" cy="60" r="17" fill="#ff5f4a"/>`; },
    filtro: (r, c) => range(10, i => `<circle cx="${50 + (i % 2 ? 1 : -1) * r() * 2}" cy="50" r="${47 - i * 4.7}" fill="${['#d23c77', '#f4ecdc', '#2f58c9', '#f4ecdc'][i % 4]}"/>`) + `<path d="M50 50L100 ${8 + r() * 20}V0H0v100h30z" fill="#f4ecdc" opacity=".93"/>`,
    escalera: (r, c) => range(8, i => `<path d="M${8 + i * 11} ${96 - i * 11}v-11h11" fill="none" stroke="${c}" stroke-width="5"/>`) + `<rect x="${62 + r() * 8}" y="60" width="20" height="28" fill="#e0b04a"/><path d="M${14 + r() * 5} 12h22M18 18h14" stroke="${c}" stroke-width="2.5"/>`,
    tienda: (r, c) => range(13, i => `<rect x="${7 + i * 6.7}" y="${22 + r() * 9}" width="5.4" height="62" fill="${['#e8dcc0', '#c4472f', '#2f6d62', '#e3a63a', '#1c2430'][(i * 3 + (r() * 2 | 0)) % 5]}"/>`) + `<rect x="3" y="84" width="94" height="6" fill="${c}"/>`,
    mascara: (r, c) => `<path d="M22 30Q50 8 78 30L74 66Q50 96 26 66z" fill="${c}"/><path d="M31 44l15 4v7l-15-4zM69 44l-15 4v7l15-4z" fill="#15171a"/><path d="M50 22v34" stroke="#15171a" stroke-width="1.6"/>` + range(5, i => `<rect x="${37 + i * 5.6}" y="68" width="3" height="${9 + r() * 5}" fill="#15171a"/>`),
    parque: (r, c) => `<rect x="8" y="34" width="84" height="44" rx="3" fill="${c}"/>` + [28, 72].map(x => `<circle cx="${x}" cy="56" r="16" fill="#1a1a1c"/><circle cx="${x}" cy="56" r="${8 + r() * 3}" fill="${'#e8452c'}"/>`).join('') + `<rect x="46" y="42" width="8" height="10" fill="#1a1a1c"/><path d="M22 34V22h56v12" fill="none" stroke="${c}" stroke-width="4"/>`,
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
    const st = P.style === 'vacio' && P.id ? ['filtro', 'sheffield', 'jersey', 'domingo', 'niebla', 'chicago'][[...P.id].reduce((h, c) => h + c.charCodeAt(0), 0) % 6] : C[P.style] ? P.style : 'vacio', [a, b] = C[st], r = Y.dsp.rng([...String(P.id || st)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7));
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="100" fill="${a}"/>${D[st](r, b, Object.values(P.tr || {}).find(t => t.k === 'kick' || t.pat?.K)?.pat?.K || [])}</svg>`;
  }
  const ICON = {
    samples: '<path d="M4 8.5h16M4 12h10M4 15.5h7M17 12.5v7M13.5 16h7"/><rect x="2.5" y="4" width="19" height="1.2" rx=".6"/>',
    loop: '<circle cx="12" cy="12" r="8.5"/><path d="M7.5 10.5v3M10.5 8v8M13.5 9.5v5M16.5 11v2"/>', audio: '<path d="M12 15.5V4M7.5 8.5L12 4l4.5 4.5M4 15v5h16v-5"/>',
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
