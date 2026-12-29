// Drawings for the chai story: tiny vessel glyphs for every reader, chip icons, flat people, and your cup.
(function () {
  const INK = '#241A11';

  // One glyph per vessel, drawn in a unit box centred on 0,0 so a chart can place and scale it.
  const GLYPH = {
    glass: 'M-.4 -.5H.4L.3 .5H-.3Z',
    tumbler: 'M-.38 -.5H.38V-.4H.33L.28 .5H-.28L-.33 -.4H-.38Z',
    mug: 'M-.44 -.42H.22V.46H-.44Z M.22 -.24A.25 .25 0 0 1 .22 .26V.12A.11 .11 0 0 0 .22 -.1Z',
    cup: 'M-.44 -.26H.44Q.42 .26 0 .3Q-.42 .26 -.44 -.26Z M-.52 .34H.52V.46H-.52Z'
  };
  const glyphIcon = (v, fill = '#C98E55') => `<svg class="ic" viewBox="-.62 -.62 1.24 1.24" aria-hidden="true"><path d="${GLYPH[v]}" fill="${fill}" stroke="${INK}" stroke-width=".07" stroke-linejoin="round"/></svg>`;

  // ---- Small icons, 20 × 20 ----
  const ic = body => `<svg class="ic" viewBox="0 0 20 20" aria-hidden="true">${body}</svg>`;
  const flame = (x, s = 1, c = '#E4572E') => `<path transform="translate(${x} ${17 - 14 * s}) scale(${s})" d="M4 14C1 12.5 1.5 8.5 4 5.5c.2 2 1.6 2.6 2 2 1 1.6 2 4.2.3 6C5.6 14.2 4.8 14 4 14z" fill="${c}"/>`;
  const leaf = (c, v = '#2F4A22') => `<path d="M4 16C4 8 9 4 17 3c0 8-4 13-13 13z" fill="${c}"/><path d="M5 15 14 6" stroke="${v}" stroke-width="1.1" stroke-linecap="round"/>`;
  const ICON = {
    // spices
    ginger: ic('<path d="M2.5 13.5c0-2.6 2.4-3.6 4.2-2.7.2-2.6 3-3.4 4-1.6 1.7-1.8 5-.4 4 2.4 2 .7 1.8 4.4-1 4.4H5c-1.6 0-2.5-1-2.5-2.5z" fill="#E0AE62" stroke="#8C5E22" stroke-width=".9"/>'),
    cardamom: ic('<ellipse cx="10" cy="10" rx="4.2" ry="7.4" transform="rotate(32 10 10)" fill="#8DB360" stroke="#4F7A3A" stroke-width=".9"/><path d="M7 14.5 13 5.5" stroke="#4F7A3A" stroke-width=".8"/>'),
    clove: ic('<path d="M10 8v10" stroke="#5B3420" stroke-width="2.6" stroke-linecap="round"/><circle cx="10" cy="5.5" r="3.4" fill="#6E4127"/><path d="M6.5 7.5 10 9l3.5-1.5" stroke="#5B3420" stroke-width="1.6" fill="none" stroke-linecap="round"/>'),
    cinnamon: ic('<rect x="2" y="6.5" width="16" height="7" rx="3.5" fill="#B0652F"/><path d="M4.5 10h11" stroke="#6E3A1C" stroke-width="1"/><circle cx="16" cy="10" r="2.6" fill="none" stroke="#6E3A1C" stroke-width="1"/>'),
    pepper: ic('<circle cx="6.5" cy="7" r="3" fill="#2B2420"/><circle cx="13.5" cy="8" r="3" fill="#3B302A"/><circle cx="9.5" cy="13.5" r="3" fill="#2B2420"/>'),
    tulsi: ic('<path d="M10 3c5 3.5 5 10 0 14-5-4-5-10.5 0-14z" fill="#5E8C4A"/><path d="M10 5v11" stroke="#355A2A" stroke-width="1"/>'),
    masala: ic('<rect x="5" y="6" width="10" height="11" rx="2" fill="#C8423A"/><rect x="4.5" y="3" width="11" height="3.6" rx="1" fill="#6E3A1C"/><rect x="7" y="9.5" width="6" height="4" rx="1" fill="#F3D9A4"/>'),
    mint: ic('<path d="M10 17C4 15 3 9 6 5c3 2 5 6 4 12z" fill="#7FC29B"/><path d="M10 17c6-2 7-8 4-12-3 2-5 6-4 12z" fill="#5DAE80"/>'),
    lemongrass: ic('<path d="M7 18C7 11 5 6 3 2M10 18c0-7 0-11 1-16M13 18c0-6 2-10 5-14" stroke="#9DBE4A" stroke-width="2.2" fill="none" stroke-linecap="round"/>'),
    saunf: ic('<ellipse cx="6" cy="8" rx="1.6" ry="3.4" transform="rotate(-25 6 8)" fill="#9DAF6A"/><ellipse cx="12" cy="6" rx="1.6" ry="3.4" transform="rotate(20 12 6)" fill="#8AA05A"/><ellipse cx="10" cy="13.5" rx="1.6" ry="3.4" transform="rotate(-60 10 13.5)" fill="#9DAF6A"/><ellipse cx="15" cy="13" rx="1.6" ry="3.4" transform="rotate(10 15 13)" fill="#8AA05A"/>'),
    none: ic('<circle cx="10" cy="10" r="6.5" fill="none" stroke="#8A7A66" stroke-width="1.4" stroke-dasharray="2 2"/>'),
    // teas
    ctc: ic('<circle cx="6" cy="12" r="2.2" fill="#3B190A"/><circle cx="10.5" cy="9" r="2.2" fill="#592913"/><circle cx="14" cy="13" r="2.2" fill="#3B190A"/><circle cx="9" cy="14.5" r="2" fill="#592913"/><circle cx="12.5" cy="5.5" r="1.8" fill="#3B190A"/>'),
    leaf: ic(leaf('#3E5A2C', '#1E2E14')),
    assam: ic(leaf('#6A5A2A', '#33280E')),
    darjeeling: ic(leaf('#9DC47A', '#4F7A3A')),
    dust: ic([[5, 13], [8, 10], [11, 14], [14, 11], [9, 15.5], [12, 8], [6.5, 16], [15, 15]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#4A2412"/>`).join('')),
    bag: ic('<path d="M10 2v5" stroke="#8A7A66" stroke-width="1"/><rect x="5" y="7" width="10" height="11" rx="1.5" fill="#E9D8B4" stroke="#8C6A3A" stroke-width=".9"/><rect x="7" y="2" width="6" height="3.5" fill="#C8423A"/>'),
    unsure: ic('<circle cx="10" cy="10" r="7" fill="#F2D9A6"/><text x="10" y="14" text-anchor="middle" font-size="11" font-family="Georgia,serif" fill="#6E3A1C">?</text>'),
    // stages
    st0: ic('<path d="M10 3C7 8 5 10.5 5 13a5 5 0 0 0 10 0c0-2.5-2-5-5-10z" fill="#7EB6D9"/>'),
    st1: ic(flame(6, .7)),
    st2: ic('<circle cx="6" cy="5" r="1.6" fill="none" stroke="#7EB6D9" stroke-width="1"/><circle cx="12" cy="3.5" r="1.2" fill="none" stroke="#7EB6D9" stroke-width="1"/>' + flame(2, 1) + flame(9, 1)),
    st3: ic(flame(6, .9, '#C9B79B') + '<path d="M3 17 17 3" stroke="#8A7A66" stroke-width="1.4" stroke-linecap="round"/>'),
    st4: glyphIcon('cup', '#E3BC92'),
    // chapters
    drop: ic('<path d="M10 2.5C6.5 8 4.5 10.5 4.5 13.2a5.5 5.5 0 0 0 11 0C15.5 10.5 13.5 8 10 2.5z" fill="#B5651D"/><path d="M7.5 13a2.5 2.5 0 0 0 2.5 2.5" stroke="#F3D9A4" stroke-width="1.2" fill="none" stroke-linecap="round"/>'),
    milk: ic('<path d="M7 2h6v3l2 3v10H5V8l2-3z" fill="#fff" stroke="#4A7FB5" stroke-width="1.2" stroke-linejoin="round"/><rect x="5.6" y="10" width="8.8" height="4" fill="#BFD7EA"/>'),
    fire: ic(flame(1.5, 1.05) + flame(8.5, 1.05, '#F3A712')),
    people: ic('<circle cx="7" cy="6.5" r="3" fill="#7A4E8C"/><path d="M1.5 17c0-4 2.5-6 5.5-6s5.5 2 5.5 6z" fill="#7A4E8C"/><circle cx="14" cy="7.5" r="2.6" fill="#B58BC4"/><path d="M10 17c.5-3.5 2-5 4-5s4 1.5 4 5z" fill="#B58BC4"/>'),
    pin: ic('<path d="M10 18s-6-6.2-6-10.5a6 6 0 0 1 12 0C16 11.8 10 18 10 18z" fill="#2E7D78"/><circle cx="10" cy="7.5" r="2.3" fill="#fff"/>'),
    clock: ic('<circle cx="10" cy="10" r="7.5" fill="#fff" stroke="#8A5A35" stroke-width="1.4"/><path d="M10 5.5V10l3 2" stroke="#8A5A35" stroke-width="1.5" fill="none" stroke-linecap="round"/>'),
    star: ic('<path d="M10 2l2.3 5 5.4.6-4 3.7 1.1 5.4L10 14l-4.8 2.7 1.1-5.4-4-3.7 5.4-.6z" fill="#E4572E"/>')
  };
  // Milk: a little glass whose chai gets paler with more milk
  const milkIcon = hex => `<svg class="ic" viewBox="-.62 -.62 1.24 1.24" aria-hidden="true"><path d="M-.36 -.3H.36L.28 .5H-.28Z" fill="${hex}"/><path d="${GLYPH.glass}" fill="none" stroke="${INK}" stroke-width=".07" stroke-linejoin="round"/></svg>`;
  const flamesIcon = n => n === 0 ? ic('<path d="M3 13h14" stroke="#8A7A66" stroke-width="1.6" stroke-linecap="round"/>')
    : n === 4 ? ic('<path d="M2 8q2-2 4 0t4 0 4 0 4 0M2 13q2-2 4 0t4 0 4 0 4 0" stroke="#E4572E" stroke-width="1.6" fill="none" stroke-linecap="round"/>')
    : ic(Array.from({ length: n }, (_, i) => flame(6.2 + (i - (n - 1) / 2) * 6.4, .95)).join(''));
  const spoonIcon = n => ic(Array.from({ length: [1, 1, 2, 3, 4][n] }, (_, i) => `<circle cx="${10 + (i - ([1, 1, 2, 3, 4][n] - 1) / 2) * 4.6}" cy="12" r="${n === 0 ? 1.6 : n === 1 ? 2.2 : 2.3}" fill="#592913"/>`).join(''));

  // ---- Flat people ----
  const SKIN = ['#F2C9A0', '#D9A27A', '#B97A52', '#8D5A3B', '#6B4128'];
  const TOPS = ['#E4572E', '#2E86AB', '#F3A712', '#5B8E7D', '#A23B72', '#3D405B', '#F28482', '#7A4E8C'];
  const PANTS = ['#3D405B', '#264653', '#5C4033', '#2B2D42', '#6B705C'];
  const HAIR = ['#1B1B1B', '#3B2A20', '#5A3A22', '#2B2B2B', '#A7A29A'];
  function person(o) {
    const hair = o.hair, hs = o.hs || 0, sk = o.skin, top = o.top;
    const back = hs === 2 ? `<path d="M28 40Q28 19 45 19Q62 19 62 40V72H28Z" fill="${hair}"/>` : '';
    const front = [
      `<path d="M30 37Q30 21.5 45 21.5Q60 21.5 60 37Q54 28.5 45 29.5Q36 28.5 30 37Z" fill="${hair}"/>`,
      `<circle cx="45" cy="20" r="6.5" fill="${hair}"/><path d="M30 37Q30 21.5 45 21.5Q60 21.5 60 37Q54 29 45 30Q36 29 30 37Z" fill="${hair}"/>`,
      `<path d="M30 39Q29 21.5 45 21.5Q61 21.5 60 39Q57 29 47 28Q38 31 30 39Z" fill="${hair}"/>`,
      `<path d="M33 41Q33 56 45 56Q57 56 57 41Q52 47 45 47Q38 47 33 41Z" fill="${hair}"/><path d="M38 46Q45 43 52 46" stroke="${hair}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    ][hs];
    const specs = o.specs ? `<g fill="none" stroke="${INK}" stroke-width="1.3"><circle cx="39.5" cy="38" r="4"/><circle cx="50.5" cy="38" r="4"/><path d="M43.5 38h3"/></g>` : '';
    const cup = `<g transform="translate(53 80) scale(17)"><path d="${GLYPH[o.vessel || 'glass']}" fill="${o.hex || '#C98E55'}" stroke="${INK}" stroke-width=".07" stroke-linejoin="round"/></g>`;
    const steam = o.steam === false ? '' : `<g fill="none" stroke="#8A7A66" stroke-width="1.4" stroke-linecap="round"><path class="stm" d="M50 66q-3-4 0-8t0-8"/><path class="stm s2" d="M56 67q-3-4 0-8t0-8"/></g>`;
    const body = `${back}
      <rect x="31" y="110" width="12" height="48" rx="5" fill="${o.pants}"/><rect x="47" y="110" width="12" height="48" rx="5" fill="${o.pants}"/>
      <ellipse cx="36" cy="160" rx="8" ry="3.6" fill="${INK}"/><ellipse cx="54" cy="160" rx="8" ry="3.6" fill="${INK}"/>
      <path d="M24 76Q24 58 40 57H50Q66 58 66 76V118H24Z" fill="${top}"/>
      <rect x="40.5" y="47" width="9" height="12" fill="${sk}"/>
      <circle cx="45" cy="38" r="15" fill="${sk}"/>${front}
      <circle cx="40" cy="38.5" r="1.6" fill="${INK}"/><circle cx="50" cy="38.5" r="1.6" fill="${INK}"/>${specs}
      <path d="M41 44.5Q45 47.5 49 44.5" stroke="${INK}" fill="none" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M27 66Q20 88 24 107" stroke="${top}" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="24" cy="109" r="4.6" fill="${sk}"/>
      ${steam}${cup}
      <path d="M63 66Q72 86 60 90" stroke="${top}" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="58" cy="89" r="4.8" fill="${sk}"/>`;
    return o.flip ? `<g transform="translate(90 0) scale(-1 1)">${body}</g>` : body;
  }
  const personSVG = (o, cls = '') => `<svg class="person ${cls}" viewBox="0 0 90 166" aria-hidden="true">${person(o)}</svg>`;
  // A row of people, each with their own cup
  function crowd(list, h) {
    const w = 72;
    return `<svg class="crowd" viewBox="0 0 ${list.length * w + 18} 166" style="height:${h}px" aria-hidden="true">${list.map((o, i) => `<g transform="translate(${i * w} ${o.dy || 0})"><g class="sway" style="animation-delay:${-i * 0.7}s">${person(o)}</g></g>`).join('')}</svg>`;
  }

  // ---- Your cup, large ----
  // 120 × 150 box. Glass shows the chai through its side; the others show its surface at the rim.
  function bigVessel(o) {
    // With the hand-drawn vessels available, pour into those instead
    if (window.ILLUS && window.CARDS && window.ILLUS['V_glass']) {
      const v = window.ILLUS['V_' + o.vessel] ? o.vessel : 'glass', hex = o.hex, rim = { glass: 58, cup: 108, mug: 42, tumbler: 39 }[v];
      const steam = hex ? `<g fill="none" stroke="#8A7A66" stroke-width="3.4" stroke-linecap="round" opacity=".7">${[-16, 0, 16].map((dx, i) => `<path class="stm${i ? ' s' + (i + 1) : ''}" d="M${100 + dx} ${rim - 10}q-7-10 0-20t0-20"/>`).join('')}</g>` : '';
      const stream = hex ? `<path class="stream" d="M100 -120V${rim + 6}" stroke="${hex}" stroke-width="9" stroke-linecap="round"/>` : '';
      return `<svg class="bigcup-svg" viewBox="0 -30 200 260" aria-hidden="true">${stream}${steam}${window.CARDS.vessel(v, hex, o.milk >= 2, (o.spices || []).filter(k => window.ILLUS[k]))}</svg>`;
    }
    const v = o.vessel || 'glass', hex = o.hex, milky = o.milk >= 2, sp = (o.spices || []).slice(0, 5);
    const steam = hex ? `<g fill="none" stroke="#8A7A66" stroke-width="2.2" stroke-linecap="round" opacity=".7"><path class="stm" d="M48 20q-5-6 0-12t0-12"/><path class="stm s2" d="M60 22q-5-6 0-12t0-12"/><path class="stm s3" d="M72 20q-5-6 0-12t0-12"/></g>` : '';
    const floaters = (y0, xl, xr) => sp.map((s, i) => { const x = xl + (xr - xl) * (i + 0.5) / sp.length - 9, y = y0 + (i % 2) * 10; return `<g transform="translate(${x} ${y}) scale(.9)"><g class="flo" style="animation-delay:${1.1 + i * 0.12}s">${(ICON[s] || '').replace('<svg class="ic" viewBox="0 0 20 20" aria-hidden="true">', '').replace('</svg>', '')}</g></g>`; }).join('');
    let art;
    if (v === 'glass') {
      const ridges = [0, 1, 2, 3, 4].map(i => { const x = 34 + i * 13; return `<path d="M${x} 82L${x + (60 - x) * .12} 134" stroke="${INK}" stroke-opacity=".18" stroke-width="1.6"/>`; }).join('');
      art = `<defs><clipPath id="gl${o.id}"><path d="M24 40H96L86 140H34Z"/></clipPath></defs>
        <path d="M20 30H100L88 144H32Z" fill="#fff" fill-opacity=".55"/>
        ${hex ? `<g clip-path="url(#gl${o.id})"><g class="liq"><rect x="0" y="40" width="120" height="110" fill="${hex}"/>${milky ? `<rect x="0" y="40" width="120" height="7" fill="#FFF6E6" opacity=".55"/>` : ''}</g>${floaters(52, 34, 86)}</g>` : ''}
        ${ridges}<path d="M20 30H100L88 144H32Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    } else if (v === 'tumbler') {
      art = `<defs><linearGradient id="st${o.id}" x1="0" x2="1"><stop offset="0" stop-color="#9AA1A8"/><stop offset=".35" stop-color="#E9ECEF"/><stop offset=".7" stop-color="#B9BFC5"/><stop offset="1" stop-color="#8A9097"/></linearGradient></defs>
        <path d="M24 36H96V44H92L84 144H36L28 44H24Z" fill="url(#st${o.id})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        ${hex ? `<ellipse class="liq-top" cx="60" cy="40" rx="33" ry="6" fill="${hex}"/>${milky ? `<ellipse cx="60" cy="40" rx="24" ry="3.6" fill="#FFF6E6" opacity=".4"/>` : ''}${floaters(30, 34, 86)}` : ''}
        <ellipse cx="60" cy="40" rx="36" ry="7.5" fill="none" stroke="${INK}" stroke-width="3"/>`;
    } else if (v === 'mug') {
      art = `<path d="M86 60a20 20 0 0 1 0 50" stroke="${INK}" stroke-width="12" fill="none"/><path d="M86 60a20 20 0 0 1 0 50" stroke="#2E86AB" stroke-width="7" fill="none"/>
        <path d="M18 40H90V134Q90 144 80 144H28Q18 144 18 134Z" fill="#2E86AB" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        ${hex ? `<ellipse class="liq-top" cx="54" cy="42" rx="33" ry="6.5" fill="${hex}"/>${milky ? `<ellipse cx="54" cy="42" rx="22" ry="3.6" fill="#FFF6E6" opacity=".4"/>` : ''}${floaters(32, 26, 82)}` : ''}
        <ellipse cx="54" cy="40" rx="36" ry="8" fill="none" stroke="${INK}" stroke-width="3"/>`;
    } else {
      art = `<ellipse cx="60" cy="136" rx="56" ry="9" fill="#F7F1E6" stroke="${INK}" stroke-width="3"/>
        <path d="M100 74a14 14 0 0 1-4 26" stroke="${INK}" stroke-width="5" fill="none"/>
        <path d="M14 66H106Q104 128 60 130Q16 128 14 66Z" fill="#F7F1E6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M22 92Q60 104 98 92" stroke="#C8423A" stroke-width="3" fill="none"/>
        ${hex ? `<ellipse class="liq-top" cx="60" cy="67" rx="42" ry="7" fill="${hex}"/>${milky ? `<ellipse cx="60" cy="67" rx="28" ry="3.8" fill="#FFF6E6" opacity=".4"/>` : ''}${floaters(56, 26, 94)}` : ''}
        <ellipse cx="60" cy="66" rx="46" ry="9" fill="none" stroke="${INK}" stroke-width="3"/>`;
    }
    const top = { glass: 40, tumbler: 40, mug: 42, cup: 67 }[v];
    const stream = hex ? `<path class="stream" d="M60 -80V${top + 4}" stroke="${hex}" stroke-width="7" stroke-linecap="round"/>` : '';
    return `<svg class="bigcup-svg" viewBox="0 -12 120 162" aria-hidden="true">${stream}${steam}${art}</svg>`;
  }

  window.ART = { GLYPH, glyphIcon, ICON, milkIcon, flamesIcon, spoonIcon, person, personSVG, crowd, bigVessel, SKIN, TOPS, PANTS, HAIR };
})();
