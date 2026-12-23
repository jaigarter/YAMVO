/* Tu Spotify, por el conector de claude.ai. Da nombres y enlaces; el audio no sale nunca de Spotify (va cifrado).
   La respuesta puede venir como datos o como texto con enlaces, según el día: aquí se entienden las dos */
(() => {
  const VER = { gustan: 'mis canciones que me gustan', top: 'las canciones que más he escuchado', nuevas: 'lo último que he escuchado', listas: 'mis playlists' };
  const str = (x, n = 120) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : ''), LINK = /https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|playlist)\/([A-Za-z0-9]{10,40})/, URI = /spotify:(track|playlist):([A-Za-z0-9]{10,40})/;
  const seek = s => { const m = LINK.exec(s) || URI.exec(s); return m && { kind: m[1], id: m[2], url: `https://open.spotify.com/${m[1]}/${m[2]}` }; };
  const people = a => (Array.isArray(a) ? a.map(y => str(y?.name || y, 60)).filter(Boolean).slice(0, 4).join(', ') : str(a?.name || a, 90));
  function read(r) { // → [{ kind, name, by, url }]
    const out = new Map(), put = (l, name, by) => { name = str(name); by = str(by, 90); if (!name) return; const kind = l?.kind || 'track', k = l?.id || kind + name + by; const had = out.get(k); if (!had || (!had.by && by)) out.set(k, { kind, name, by, url: l?.url || '' }); };
    const text = s => {
      let prev = ''; for (const line of s.split('\n')) {
        const l = seek(line), alone = l && !line.replace(/https?:\S+|spotify:\S+|[\[\]()*:\s-]|abrir|escuchar|open|listen|play|link|url|uri|spotify|en|on|in/gi, ''), from = alone ? prev : line; if (!l && line.trim()) prev = line; let t = from.replace(/^\s*(?:[-*•|]|\d+[.)])\s*/, ''), name = '', by = ''; const md = /\[([^\]]+)\]\([^)]*\)/.exec(t);
        if (!l) continue; if (md) { name = md[1]; by = t.slice(md.index + md[0].length); if (!by.replace(/[\s*|·–—-]/g, '')) by = t.slice(0, md.index); } else { t = t.replace(LINK, '').replace(URI, '').replace(/\?\S+/g, ''); const p = t.split(/\s+(?:-|–|—|·|\||by|de)\s+/); name = p[0]; by = p[1] || ''; }
        const wipe = x => x.replace(/\*\*|[*_`]/g, '').replace(/^[\s|·:,–—-]*(?:(?:by|de|por)\s+)?/i, '').replace(/[\s|·:,–—(-]+$/, ''); put(l, wipe(name), wipe(by).split(/\s[·|–—-]\s|\s\|/)[0]);
      }
    };
    const go = (v, d) => {
      if (!v || d > 9 || out.size > 200) return; if (Array.isArray(v)) return v.forEach(y => go(y, d + 1));
      if (typeof v === 'string') { if (/^\s*[[{]/.test(v)) try { return go(JSON.parse(v), d + 1); } catch { /* era texto */ } return text(v); } if (typeof v !== 'object') return;
      const name = v.name || v.title || v.track_name, l = seek([v.uri, v.url, v.link, v.external_url, v.external_urls?.spotify, v.deeplink, v.deep_link, v.id].filter(x => typeof x === 'string').join(' ')), a = v.artists || v.artist || v.artist_name || v.creator || v.owner || v.subtitle, ty = str(v.type || v.entity_type || v.kind).toLowerCase();
      if (typeof name === 'string' && (l || /track|song|playlist/.test(ty) || (a && !/album|artist|show|episode|audiobook/.test(ty) && !URI.test(str(v.uri)) && !/spotify:/.test(str(v.uri))))) put(l || (/playlist/.test(ty) ? { kind: 'playlist' } : null), name, people(a));
      for (const [k, y] of Object.entries(v)) if (y && (typeof y === 'object' || (typeof y === 'string' && (/^\s*[[{]/.test(y) || (y.includes('\n') && !/desc/.test(k)))))) { if (!(name && /^(artists?|owner|album|images?)$/.test(k))) go(y, d + 1); }
    };
    const blocks = (r?.content || []).map(c => c?.text).filter(t => typeof t === 'string'); if (r?.payload != null && typeof r.payload !== 'string') go(r.payload, 0); blocks.forEach(b => go(b, 0)); if (typeof r?.payload === 'string') go(r.payload, 0); if (r?.structuredContent) go(r.structuredContent, 0);
    return [...out.values()];
  }
  // Una lista pegada a mano: enlaces copiados de la web, el código de la página o líneas «título - artista»
  function paste(text, html) {
    const out = [], seen = new Set(), put = (name, by, url = '') => { name = str(name); by = str(by, 90); const k = (name + '|' + by).toLowerCase(); if (name && !seen.has(k) && out.length < 200) { seen.add(k); out.push({ kind: 'track', name, by, url }); } }, code = html || (/<a\s/i.test(text) ? text : '');
    if (code) { let me = null; const done = () => { if (me) put(me.name, me.by.join(', '), me.url); me = null; }; for (const a of new DOMParser().parseFromString(code, 'text/html').querySelectorAll('a[href]')) { const h = a.getAttribute('href'), t = a.textContent.trim(), m = /\/track\/([A-Za-z0-9]{10,40})/.exec(h); if (!t) continue; if (m) { done(); me = { name: t, by: [], url: 'https://open.spotify.com/track/' + m[1] }; } else if (me && /\/artist\//.test(h)) me.by.push(t); } done(); if (out.length) return out; }
    for (const l of text.replace(/<[^>]+>/g, ' ').split('\n')) { const t = l.replace(/^\s*\d+[.)\t ]+(?=\D)/, '').trim(); if (!t || /^https?:/.test(t)) continue; const p = t.split(/\s+[-–—|]\s+|\t+/); if (p.length > 1) put(p[0], p[1]); else if (!/^\d*:?\d+$/.test(t) && t.length < 90) put(t, ''); } return out;
  }
  async function find(mcp, q, signal) {
    const now = q === 'ahora', r = now ? await mcp.callTool('Spotify', 'get_currently_playing', {}, { signal }) : await mcp.callTool('Spotify', 'search', { prompt: (VER[q] || q).slice(0, 300), language: 'es-ES', limit: 20 }, { signal }); return read(r);
  }
  const why = x => (/needs_reauth|unauth/.test(x?.code) || /sign in|re-?auth|401/i.test(x?.message || '') ? 'Spotify pide que vuelvas a entrar. En claude.ai, abre Conectores, elige Spotify y dale a conectar. Luego vuelve aquí.'
    : /not_connected|not_found|unknown_server|selection_required/.test(x?.code) ? 'Aún no tienes Spotify conectado. En claude.ai, abre Conectores, busca Spotify y conéctalo. Luego vuelve aquí.'
      : /denied|declined|not_granted|consent|approval|blocked/.test(x?.code) ? 'Sin tu permiso no puedo mirar tu Spotify. Vuelve a tocar y acepta.' : 'Spotify no me contesta ahora mismo. Prueba en un momento.');
  Y.spoti = { read, paste, find, why, VER };
})();
