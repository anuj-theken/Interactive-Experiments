// Chai cards: one reader's chai (or yours) as a 1080 × 1350 poster, drawn with the hand-made illustrations,
// ready to post. The same SVG shows on the page and is turned into a PNG for sharing.
(function () {
  const IL = window.ILLUS || {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mix = (a, b, t) => { const h = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)); const x = h(a), y = h(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  let uid = 0;

  // One palette per kind of chai person
  const THEME = {
    purist: { bg: '#1F3A2B', ink: '#F4EFE6', halo: '#2A4D39', acc: '#A9CF83' },
    doodh: { bg: '#F4E3A1', ink: '#241A11', halo: '#FBEFC0', acc: '#C8423A' },
    alchemist: { bg: '#C8423A', ink: '#FFF6EA', halo: '#D45A4A', acc: '#F6D58E' },
    kadak: { bg: '#3B190A', ink: '#F6E7D2', halo: '#53260F', acc: '#E9A93A' },
    adrak: { bg: '#E9A93A', ink: '#241A11', halo: '#F2C164', acc: '#7A2318' },
    classic: { bg: '#BFD7EA', ink: '#172433', halo: '#D5E5F1', acc: '#2E6A9E' }
  };

  // The hand-drawn vessel with the chai poured in, in its 200 × 230 box
  function vessel(v, hex, milky, floats = []) {
    v = IL['V_' + v] ? v : 'glass';
    const id = 'cv' + (++uid), froth = hex && milky ? mix(hex, '#FFF8EC', 0.45) : hex;
    let g = `<ellipse cx="100" cy="214" rx="78" ry="7" fill="#000" opacity=".12"/>`;
    const img = `<image href="${IL['V_' + v]}" x="0" y="0" width="200" height="230"/>`;
    if (v === 'glass') {
      const xl = y => 45 + (y - 35) * 0.145, xr = y => 154 - (y - 35) * 0.145, yL = 58, yB = 196;
      g += img;
      if (hex) {
        g += `<defs><clipPath id="${id}"><path d="M${xl(yL)} ${yL}L${xr(yL)} ${yL}L${xr(yB)} ${yB}L${xl(yB)} ${yB}Z"/></clipPath></defs><g clip-path="url(#${id})"><g class="liq">`;
        g += `<rect x="0" y="${yL}" width="200" height="${yB - yL}" fill="${hex}" style="mix-blend-mode:multiply"/>`;
        if (milky) g += `<rect x="0" y="${yL}" width="200" height="7" fill="${froth}" style="mix-blend-mode:multiply"/>`;
        g += `</g>`;
        floats.slice(0, 4).forEach((k, i) => { if (!IL[k]) return; const x = 76 + (i % 2) * 34 + (i > 1 ? 8 : 0), y = 100 + Math.floor(i / 2) * 40 + (i % 2) * 12; g += `<g class="flo" style="animation-delay:${1.1 + i * 0.12}s"><image href="${IL[k]}" x="${x - 12}" y="${y - 12}" width="24" height="24" opacity=".9" transform="rotate(${i * 37 - 30} ${x} ${y})"/></g>`; });
        g += `</g><ellipse class="liq-top" cx="${(xl(yL) + xr(yL)) / 2}" cy="${yL}" rx="${(xr(yL) - xl(yL)) / 2 - 1}" ry="4" fill="${mix(hex, '#FFFFFF', 0.18)}" opacity=".9"/>`;
      }
    } else {
      const t = { cup: [101, 108, 55, 5.6], mug: [122, 42, 51, 5.5], tumbler: [100, 39, 41, 4.2] }[v];
      g += img;
      if (hex) g += `<g class="liq-top"><ellipse cx="${t[0]}" cy="${t[1]}" rx="${t[2]}" ry="${t[3]}" fill="${milky ? froth : hex}"/><ellipse cx="${t[0]}" cy="${t[1] + 0.6}" rx="${t[2] * 0.82}" ry="${t[3] * 0.72}" fill="${hex}"/></g>`;
    }
    return g;
  }
  const rimY = v => ({ glass: 58, cup: 108, mug: 42, tumbler: 39 }[IL['V_' + v] ? v : 'glass']);

  function wrap(text, max, lines) {
    const out = []; let line = '';
    String(text).split(/\s+/).forEach(w => { if ((line + ' ' + w).trim().length > max) { if (line) out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
    if (line) out.push(line);
    if (out.length > lines) { out.length = lines; out[lines - 1] = out[lines - 1].replace(/[,.;:!?]?$/, '…'); }
    return out;
  }

  // c: { no, total, name, place, quote, vessel, hex, milky, shadeName, facts: [[label, value]], items: [illustration keys], labels: {}, arch, archName, you }
  function card(c) {
    const W = 1080, H = 1350, T = THEME[c.arch] || THEME.classic, ink = T.ink;
    const rk = "Reckless, Georgia, serif", ab = "Archivo, Arial, sans-serif";
    let g = `<rect width="${W}" height="${H}" fill="${T.bg}"/>`;
    // a soft sunburst behind the cup
    g += `<g opacity=".55">${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, b = (i + 0.5) / 24 * Math.PI * 2, R0 = 720; return `<path d="M540 640L${540 + R0 * Math.cos(a)} ${640 + R0 * Math.sin(a)}L${540 + R0 * Math.cos(b)} ${640 + R0 * Math.sin(b)}Z" fill="${T.halo}"/>`; }).join('')}</g>`;
    g += `<circle cx="540" cy="640" r="300" fill="${T.halo}"/><circle cx="540" cy="640" r="300" fill="none" stroke="${ink}" stroke-opacity=".18" stroke-width="2" stroke-dasharray="4 10"/>`;
    // head
    g += `<text x="64" y="104" font-family="${rk}" font-size="44" fill="${ink}">${c.you ? 'Your chai' : '№ ' + String(c.no).padStart(3, '0')}</text>`;
    g += `<text x="64" y="142" font-family="${ab}" font-size="24" fill="${ink}" opacity=".75">${c.you ? 'poured from your answers' : 'of ' + c.total + ' readers’ recipes'}</text>`;
    g += `<text x="${W - 64}" y="104" text-anchor="end" font-family="${ab}" font-size="22" letter-spacing="4" fill="${ink}" opacity=".85">THE KEN</text><text x="${W - 64}" y="138" text-anchor="end" font-family="${ab}" font-size="20" letter-spacing="3" fill="${ink}" opacity=".6">FIRST PRINCIPLES</text>`;
    const nm = '“' + (c.name || 'Chai').slice(0, 26) + '”', nfs = nm.length > 20 ? 64 : nm.length > 14 ? 78 : 96;
    g += `<text x="${W / 2}" y="252" text-anchor="middle" font-family="${rk}" font-size="${nfs}" fill="${ink}">${esc(nm)}</text>`;
    if (c.place) g += `<text x="${W / 2}" y="300" text-anchor="middle" font-family="${ab}" font-size="28" fill="${ink}" opacity=".8">${esc(c.place)}</text>`;
    // the cup, with steam
    const s = 2.2, vx = 540 - 100 * s, vy = 352;
    const sy = vy + (rimY(c.vessel) - 14) * s;
    if (c.hex) g += `<g fill="none" stroke="${ink}" stroke-opacity=".45" stroke-width="5" stroke-linecap="round">${[-34, 0, 34].map((dx, i) => `<path class="stm s${i + 1}" d="M${540 + dx} ${sy} q-14 -22 0 -44 t0 -44"/>`).join('')}</g>`;
    g += `<g transform="translate(${vx} ${vy}) scale(${s})">${vessel(c.vessel, c.hex, c.milky, c.floats || [])}</g>`;
    // what goes in, around the cup
    const items = (c.items || []).filter(k => IL[k]).slice(0, 8);
    // up to three a side; four a side, a little smaller, when there are more
    const many = items.length > 6, ys = many ? [450, 580, 710, 840] : [470, 640, 810], pr = many ? 52 : 62;
    items.forEach((k, i) => {
      const row = Math.floor(i / 2), side = i % 2, x = (side ? 890 : 190) + (row % 2 ? (side ? 22 : -22) : 0), y = ys[row];
      g += `<g class="ing" style="animation-delay:${0.15 + i * 0.08}s"><circle cx="${x}" cy="${y}" r="${pr}" fill="#FFFDF7"/><circle cx="${x}" cy="${y}" r="${pr}" fill="none" stroke="${ink}" stroke-opacity=".25" stroke-width="2"/>`;
      g += `<image href="${IL[k]}" x="${x - pr * 0.74}" y="${y - pr * 0.8}" width="${pr * 1.48}" height="${pr * 1.48}"/>`;
      g += `<text x="${x}" y="${y + pr + 26}" text-anchor="middle" font-family="${ab}" font-size="${many ? 21 : 23}" fill="${ink}">${esc((c.labels || {})[k] || k)}</text></g>`;
    });
    // their words
    const lines = wrap(c.quote || '', 40, many ? 2 : 3), qy = many ? 916 : 896;
    if (lines.length) {
      g += `<text x="${W / 2}" y="${qy - 6}" text-anchor="middle" font-family="${rk}" font-size="110" fill="${T.acc}" opacity=".9">“</text>`;
      lines.forEach((l, i) => { g += `<text x="${W / 2}" y="${qy + 44 + i * 48}" text-anchor="middle" font-family="${rk}" font-style="italic" font-size="38" fill="${ink}">${esc(l)}</text>`; });
    }
    // the recipe in four boxes
    const fy = 1124, fw = (W - 128) / 4;
    g += `<line x1="64" x2="${W - 64}" y1="${fy - 50}" y2="${fy - 50}" stroke="${ink}" stroke-opacity=".3" stroke-width="2"/>`;
    (c.facts || []).slice(0, 4).forEach(([l, v], i) => {
      const x = 64 + fw * i + fw / 2;
      g += `<text x="${x}" y="${fy - 8}" text-anchor="middle" font-family="${ab}" font-size="20" letter-spacing="3" fill="${ink}" opacity=".7">${esc(l.toUpperCase())}</text>`;
      const isShade = l === 'Shade';
      if (isShade && c.hex) g += `<circle cx="${x - 70}" cy="${fy + 30}" r="16" fill="${c.hex}" stroke="${ink}" stroke-width="2"/>`;
      g += `<text x="${isShade && c.hex ? x + 10 : x}" y="${fy + 42}" text-anchor="middle" font-family="${rk}" font-size="${String(v).length > 11 ? 28 : 34}" fill="${ink}">${esc(v)}</text>`;
    });
    // the kind of chai person
    const an = (c.archName || '').toUpperCase(), aw = an.length * 17 + 80;
    g += `<rect x="${W / 2 - aw / 2}" y="1198" width="${aw}" height="58" rx="29" fill="${T.acc}"/><text x="${W / 2}" y="1236" text-anchor="middle" font-family="${ab}" font-size="24" letter-spacing="3" fill="${T.bg}">${esc(an)}</text>`;
    g += `<text x="${W / 2}" y="1306" text-anchor="middle" font-family="${ab}" font-size="24" fill="${ink}" opacity=".75">What kind of chai person are you?  ·  How do you make your chai?</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="chai-card" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${g}</svg>`;
  }

  // ---- Export: SVG → PNG, with the fonts baked in so it looks the same everywhere ----
  let fontCSS = null;
  async function fonts() {
    if (fontCSS) return fontCSS;
    const get = async (url, fam, style) => {
      try { const b = await (await fetch(url)).blob(); const d = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); return `@font-face{font-family:${fam};src:url(${d});font-style:${style};}`; } catch (e) { return ''; }
    };
    fontCSS = (await Promise.all([get('assets/fonts/Reckless-Medium.woff2', 'Reckless', 'normal'), get('assets/fonts/Reckless-MediumItalic.woff2', 'Reckless', 'italic'), get('assets/fonts/Archivo-Regular.ttf', 'Archivo', 'normal')])).join('');
    return fontCSS;
  }
  async function png(svg) {
    const css = await fonts();
    const src = svg.replace(/class="(stm[^"]*|liq[^"]*|flo|ing)"/g, '').replace('>', `><style>${css}</style>`);
    const url = URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' }));
    const img = new Image(); img.decoding = 'sync';
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
    cv.getContext('2d').drawImage(img, 0, 0, 1080, 1350);
    URL.revokeObjectURL(url);
    return new Promise(r => cv.toBlob(r, 'image/png'));
  }
  async function share(svg, name, text, url) {
    const blob = await png(svg), file = new File([blob], name + '.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: text + ' ' + url }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.png'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return 'downloaded';
  }

  window.CARDS = { card, vessel, png, share, THEME };
})();
