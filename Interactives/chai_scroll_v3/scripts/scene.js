/* The kitchen: blurred wall (far), people (mid), counter (near), and the pan on its stove (the rig). */
(function () {
  const $ = (s) => document.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';
  const stage = $('#stage'), bg = $('#bg'), mid = $('#mid'), fg = $('#fg'), rigEl = $('#rig'), fx = $('#fx');

  const C = {
    wallTop: '#E7B47F', wallBot: '#D7925C', tile: '#F2E3C4', tileInk: '#2F6B66', tileInk2: '#B3361F',
    wood: '#7A3F1F', woodDark: '#552A13', woodLite: '#9A5A31', steel: '#C9CCCB', steelDark: '#8E9493', steelLite: '#EEF0EE',
    granite: '#3E2B22', graniteTop: '#5A4033', marigold: '#EF8A1E', marigold2: '#F6B42C', leaf: '#4E7A2E',
    red: '#B3361F', ink: '#2B1A10', paper: '#F4EAD6', teal: '#1F5C5A', brass: '#C8962E',
  };

  let M = {}; // layout metrics

  /* seeded random so the kitchen is the same on every visit */
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  function metrics(camMax) {
    const W = stage.clientWidth, H = stage.clientHeight;
    const portrait = H > W * 1.05;
    const counterY = Math.round(H * (portrait ? 0.74 : 0.7));
    const rigW = Math.round(Math.max(220, Math.min(portrait ? W * 0.66 : W * 0.27, 380, H * 0.46)));
    const rigH = Math.round(rigW * 0.75);
    M = { W, H, portrait, counterY, rigW, rigH, camMax, step: 0 };
    return M;
  }

  /* ================= far layer: the kitchen wall ================= */
  function buildBG() {
    const { W, H, counterY, camMax } = M;
    const BW = Math.ceil(camMax * 0.3 + W + 400);
    seed = 11;
    const tileTop = counterY - Math.round(H * 0.17);
    let s = `<svg width="${BW}" height="${H}" viewBox="0 0 ${BW} ${H}" xmlns="${NS}">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.wallTop}"/><stop offset="1" stop-color="${C.wallBot}"/></linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1C9"/><stop offset="1" stop-color="#FFD88F"/></linearGradient>
        <linearGradient id="stl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.steelDark}"/><stop offset=".35" stop-color="${C.steelLite}"/><stop offset="1" stop-color="${C.steelDark}"/></linearGradient>
        <pattern id="tiles" width="34" height="34" patternUnits="userSpaceOnUse">
          <rect width="34" height="34" fill="${C.tile}"/><rect width="34" height="34" fill="none" stroke="#D8C39C" stroke-width="2"/>
          <path d="M17 7 L27 17 L17 27 L7 17Z" fill="none" stroke="${C.tileInk}" stroke-width="2"/><circle cx="17" cy="17" r="3" fill="${C.tileInk2}"/>
        </pattern>
        <radialGradient id="glow"><stop offset="0" stop-color="#FFE08A" stop-opacity=".9"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="${BW}" height="${H}" fill="url(#wall)"/>
      <rect y="0" width="${BW}" height="${Math.round(H * 0.025)}" fill="${C.woodDark}" opacity=".5"/>
      <rect y="${tileTop}" width="${BW}" height="${counterY - tileTop + 10}" fill="url(#tiles)"/>
      <rect y="${tileTop - 6}" width="${BW}" height="8" fill="${C.woodDark}" opacity=".55"/>`;
    const top = Math.round(H * 0.08), avail = tileTop - top - 20;
    const kinds = ['window', 'shelf', 'calendar', 'rail', 'mandir', 'jars', 'nimbu'];
    let x = 40, i = 0;
    while (x < BW) {
      const k = kinds[i % kinds.length];
      const w = Math.min(Math.max(W * 0.32, 220), 380);
      s += bgItem(k, x, top, w, avail);
      x += w + 60 + rnd() * 80;
      i++;
    }
    s += `</svg>`;
    bg.innerHTML = s;
    bg.style.width = BW + 'px';
  }

  function bgItem(k, x, top, w, avail) {
    const toran = (x0, x1, y) => {
      let t = `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + 26} ${x1} ${y}" stroke="${C.woodDark}" stroke-width="2" fill="none"/>`;
      const n = Math.floor((x1 - x0) / 16);
      for (let j = 0; j <= n; j++) {
        const u = j / n, px = x0 + (x1 - x0) * u, py = y + 4 * 26 * u * (1 - u) * 0.5 * 2;
        t += j % 3 === 1
          ? `<path d="M${px} ${py} q-6 16 0 26 q6 -10 0 -26z" fill="${C.leaf}"/>`
          : `<circle cx="${px}" cy="${py + 6}" r="7" fill="${j % 2 ? C.marigold : C.marigold2}"/><circle cx="${px}" cy="${py + 17}" r="5.5" fill="${j % 2 ? C.marigold2 : C.marigold}"/>`;
      }
      return t;
    };
    if (k === 'window') {
      const h = Math.min(avail * 0.85, w * 1.0), ww = w * 0.8, x0 = x + (w - ww) / 2;
      let g = `<rect x="${x0 - 10}" y="${top - 10}" width="${ww + 20}" height="${h + 20}" rx="4" fill="${C.wood}"/>
        <rect x="${x0}" y="${top}" width="${ww}" height="${h}" fill="url(#sky)"/>
        <circle cx="${x0 + ww * 0.7}" cy="${top + h * 0.35}" r="${ww * 0.16}" fill="#FFF6DC" opacity=".9"/>
        <path d="M${x0} ${top + h * 0.75} q${ww * 0.25} -${h * 0.18} ${ww * 0.5} -${h * 0.05} t${ww * 0.5} -${h * 0.08} V${top + h} H${x0}Z" fill="#9DB27A" opacity=".7"/>`;
      for (let j = 1; j < 5; j++) g += `<rect x="${x0 + (ww * j) / 5 - 2}" y="${top}" width="4" height="${h}" fill="${C.woodDark}" opacity=".7"/>`;
      g += `<rect x="${x0}" y="${top + h / 2 - 3}" width="${ww}" height="6" fill="${C.wood}"/>`;
      g += `<rect x="${x0 - 18}" y="${top + h + 8}" width="${ww + 36}" height="10" fill="${C.woodDark}"/>`;
      g += `<path d="M${x0 + ww * 0.12} ${top + h + 8} l6 -26 h26 l6 26z" fill="${C.red}"/><path d="M${x0 + ww * 0.12 + 19} ${top + h - 18} q-16 -30 -4 -46 q8 18 4 46 q10 -26 24 -32 q-6 22 -24 32" fill="${C.leaf}"/>`;
      g += toran(x0 - 14, x0 + ww + 14, top - 8);
      return g;
    }
    if (k === 'shelf') {
      const y = top + avail * 0.55;
      let g = `<rect x="${x}" y="${y}" width="${w}" height="10" fill="${C.wood}"/><path d="M${x + 20} ${y + 10} l0 16 l18 -16z M${x + w - 20} ${y + 10} l0 16 l-18 -16z" fill="${C.woodDark}"/>`;
      let cx = x + 14;
      const sizes = [0.22, 0.17, 0.26, 0.15, 0.2];
      sizes.forEach((sz, j) => {
        const dw = w * sz * 0.85, dh = dw * (0.9 + (j % 2) * 0.35);
        if (cx + dw > x + w - 8) return;
        g += `<rect x="${cx}" y="${y - dh}" width="${dw}" height="${dh}" rx="3" fill="url(#stl)"/><ellipse cx="${cx + dw / 2}" cy="${y - dh}" rx="${dw / 2}" ry="${dw * 0.12}" fill="${C.steelLite}"/><rect x="${cx}" y="${y - dh * 0.55}" width="${dw}" height="3" fill="${C.steelDark}" opacity=".6"/>`;
        cx += dw + 8;
      });
      return g;
    }
    if (k === 'calendar') {
      const cw = w * 0.36, ch = cw * 1.35, cx = x + w * 0.1, cy = top + avail * 0.12;
      let g = `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="${C.paper}"/><rect x="${cx}" y="${cy}" width="${cw}" height="${ch * 0.45}" fill="${C.red}"/>
        <circle cx="${cx + cw / 2}" cy="${cy + ch * 0.23}" r="${cw * 0.2}" fill="${C.marigold2}"/><circle cx="${cx + cw / 2}" cy="${cy - 6}" r="4" fill="${C.ink}"/>`;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) g += `<rect x="${cx + 6 + c * (cw - 12) / 5}" y="${cy + ch * 0.52 + r * ch * 0.11}" width="${(cw - 12) / 5 - 4}" height="${ch * 0.08}" fill="${r === 1 && c === 3 ? C.red : '#CDBA98'}"/>`;
      const kx = x + w * 0.72, ky = top + avail * 0.3, kr = w * 0.14;
      g += `<circle cx="${kx}" cy="${ky}" r="${kr + 6}" fill="${C.woodDark}"/><circle cx="${kx}" cy="${ky}" r="${kr}" fill="${C.paper}"/><path d="M${kx} ${ky} V${ky - kr * 0.7} M${kx} ${ky} L${kx + kr * 0.45} ${ky + kr * 0.2}" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
      return g;
    }
    if (k === 'rail') {
      const y = top + avail * 0.15;
      let g = `<rect x="${x}" y="${y}" width="${w}" height="7" rx="3" fill="url(#stl)"/>`;
      const n = 5;
      for (let j = 0; j < n; j++) {
        const hx = x + 22 + (j * (w - 44)) / (n - 1), L = avail * (0.35 + 0.12 * (j % 3));
        g += `<path d="M${hx} ${y + 3} v${L}" stroke="${C.steelDark}" stroke-width="5" stroke-linecap="round"/>`;
        g += j === 2
          ? `<circle cx="${hx}" cy="${y + L + 22}" r="24" fill="none" stroke="${C.steelDark}" stroke-width="5"/><circle cx="${hx}" cy="${y + L + 22}" r="20" fill="${C.steel}" opacity=".5"/>`
          : `<ellipse cx="${hx}" cy="${y + L + 12}" rx="15" ry="12" fill="url(#stl)"/>`;
      }
      return g;
    }
    if (k === 'mandir') {
      const y = top + avail * 0.6, sw = w * 0.6, sx = x + w * 0.2;
      return `<circle cx="${sx + sw / 2}" cy="${y - 30}" r="${sw * 0.45}" fill="url(#glow)"/>
        <rect x="${sx}" y="${y}" width="${sw}" height="12" fill="${C.woodDark}"/><path d="M${sx + 6} ${y} V${y - sw * 0.7} Q${sx + sw / 2} ${y - sw * 1.05} ${sx + sw - 6} ${y - sw * 0.7} V${y}" fill="none" stroke="${C.wood}" stroke-width="7"/>
        <path d="M${sx + sw / 2 - 18} ${y} q18 -18 36 0z" fill="${C.brass}"/><path d="M${sx + sw / 2} ${y - 10} q-6 -10 0 -22 q6 12 0 22" fill="#FFB52E"/>
        <circle cx="${sx + sw * 0.2}" cy="${y - 8}" r="7" fill="${C.marigold}"/><circle cx="${sx + sw * 0.8}" cy="${y - 8}" r="7" fill="${C.marigold2}"/>
        ${toran(sx - 4, sx + sw + 4, y - sw * 0.92)}`;
    }
    if (k === 'jars') {
      const y = top + avail * 0.62;
      let g = `<rect x="${x}" y="${y}" width="${w}" height="10" fill="${C.wood}"/>`;
      const cols = ['#E2B33A', '#A3322A', '#7C9A3A', '#E9D9B0'];
      cols.forEach((c, j) => {
        const jw = w * 0.18, jh = jw * 1.3, jx = x + 12 + j * (jw + w * 0.06);
        g += `<rect x="${jx}" y="${y - jh}" width="${jw}" height="${jh}" rx="6" fill="#F6EBD6" opacity=".55"/><rect x="${jx + 3}" y="${y - jh * 0.7}" width="${jw - 6}" height="${jh * 0.68}" rx="4" fill="${c}"/><rect x="${jx - 2}" y="${y - jh - 8}" width="${jw + 4}" height="10" rx="3" fill="${C.red}"/>`;
      });
      return g;
    }
    // nimbu-mirchi charm and a hanging bunch of chillies
    const hx = x + w * 0.3, y = top;
    let g = `<path d="M${hx} ${y} v${avail * 0.25}" stroke="${C.ink}" stroke-width="2"/><circle cx="${hx}" cy="${y + avail * 0.25 + 14}" r="14" fill="#E8D23A"/>`;
    for (let j = 0; j < 5; j++) g += `<path d="M${hx} ${y + avail * 0.25 + 30 + j * 2} q${-8 + j * 4} 26 ${-4 + j * 2} 44" stroke="${j % 2 ? '#3E7A2A' : C.red}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
    const fx2 = x + w * 0.75;
    g += `<rect x="${fx2 - w * 0.17}" y="${top + avail * 0.2}" width="${w * 0.34}" height="${avail * 0.55}" rx="6" fill="${C.teal}"/><rect x="${fx2 - w * 0.14}" y="${top + avail * 0.24}" width="${w * 0.28}" height="${avail * 0.47}" rx="3" fill="#2E7470"/>
      <circle cx="${fx2}" cy="${top + avail * 0.47}" r="${w * 0.07}" fill="${C.marigold2}"/>`;
    return g;
  }

  /* ================= mid layer: the people ================= */
  const PEOPLE = [
    { id: 'p1', age: 23, skin: '#B8754A', hair: '#1E120B', top: '#3E6E8E', kind: 'hoodie', young: true },
    { id: 'p2', age: 31, skin: '#C98B5E', hair: '#24150D', top: '#D9822B', kind: 'kurta', young: true },
    { id: 'p3', age: 47, skin: '#A9693F', hair: '#2A1A10', top: '#B3361F', kind: 'saree' },
    { id: 'p4', age: 58, skin: '#9E6239', hair: '#6E6259', top: '#6E7B3A', kind: 'uncle', old: true },
    { id: 'p5', age: 72, skin: '#B27A55', hair: '#E9E3D8', top: '#F1E6CE', kind: 'dadi', old: true },
  ];

  /* any survey reader, drawn like the five characters: outfit by age and gender, cup filled with their own chai */
  const R_SKIN = ['#8E5632', '#A9693F', '#B8754A', '#C98B5E', '#9E6239', '#B27A55', '#7A4526'];
  const R_TOP = ['#B3361F', '#D9822B', '#2F6B66', '#3E6E8E', '#6E7B3A', '#B4567A', '#7A3F1F', '#5A3A6E', '#C9A227'];
  const R_HAIR = ['#1E120B', '#24150D', '#2A1A10', '#3A2414'];
  function readerLook(d) {
    let h = 2166136261; for (const c of String(d.id)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const r = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909); return (h >>> 0) / 4294967296; };
    const pick = (a) => a[Math.floor(r() * a.length)];
    const old = d.age === '55\u201364' || d.age === '65+';
    const young = d.age === '18\u201324' || d.age === '25\u201334';
    const woman = d.g === 'w' || (d.g !== 'm' && r() < 0.4);
    const kind = woman ? (young ? (r() < 0.5 ? 'kurta' : 'hoodie') : old ? 'dadi' : 'saree') : young ? (r() < 0.6 ? 'hoodie' : 'kurta') : 'uncle';
    const hair = old ? (r() < 0.6 ? '#E9E3D8' : '#9A9089') : pick(R_HAIR);
    return { id: d.id, skin: pick(R_SKIN), hair, top: kind === 'dadi' ? '#F1E6CE' : pick(R_TOP), kind, tea: window.CHAIDATA.cupColour(d.milk) };
  }
  function readerSVG(d) {
    return personSVG(readerLook(d)).replace('class="pcup" opacity="0"', 'class="pcup"');
  }

  function personSVG(p) {
    const sk = p.skin, hr = p.hair;
    let hair = '', extra = '', body = '';
    const torso = `M20 260 C20 190 45 160 90 158 C135 160 160 190 160 260Z`;
    if (p.kind === 'hoodie') {
      body = `<path d="${torso}" fill="${p.top}"/><path d="M58 164 Q90 200 122 164" fill="none" stroke="#2C5470" stroke-width="10"/><path d="M80 190 v30 M100 190 v30" stroke="#F4EAD6" stroke-width="3" stroke-linecap="round"/>`;
      hair = `<path d="M52 82 C46 40 80 30 92 34 C110 26 136 42 128 82 C124 64 112 56 92 58 C70 56 58 66 52 82Z" fill="${hr}"/>` +
        [58, 70, 84, 98, 112, 124].map((x, i) => `<circle cx="${x}" cy="${46 - (i % 2) * 6}" r="11" fill="${hr}"/>`).join('');
      extra = `<path d="M54 92 q-6 30 6 56" stroke="#F4EAD6" stroke-width="3" fill="none"/><circle cx="54" cy="92" r="5" fill="#F4EAD6"/>`;
    } else if (p.kind === 'kurta') {
      body = `<path d="${torso}" fill="${p.top}"/><path d="M90 160 v40" stroke="#8A4A1E" stroke-width="3"/><path d="M76 160 L90 182 L104 160" fill="none" stroke="#8A4A1E" stroke-width="3"/><path d="M28 230 Q90 210 152 230" stroke="#F6B42C" stroke-width="6" fill="none"/>`;
      hair = `<path d="M50 92 C42 40 80 28 92 30 C126 30 140 54 132 96 C128 70 112 54 90 56 C70 58 56 70 50 92Z" fill="${hr}"/><path d="M130 70 q28 20 16 70 q-4 -40 -20 -54z" fill="${hr}"/>`;
      extra = `<circle cx="90" cy="70" r="2.6" fill="${C.red}"/>`;
    } else if (p.kind === 'saree') {
      body = `<path d="${torso}" fill="${p.top}"/><path d="M40 260 C50 200 80 170 150 175 L160 200 C110 196 80 220 70 260Z" fill="${C.marigold2}"/><path d="M48 252 C60 205 90 182 152 186" stroke="${C.teal}" stroke-width="5" fill="none"/>`;
      hair = `<path d="M50 96 C40 40 84 26 92 28 C128 28 142 58 132 96 C130 70 116 56 92 56 C68 56 54 72 50 96Z" fill="${hr}"/><path d="M90 30 v18" stroke="${C.red}" stroke-width="3"/>`;
      extra = `<circle cx="90" cy="70" r="4" fill="${C.red}"/><circle cx="52" cy="104" r="4" fill="${C.brass}"/><circle cx="128" cy="104" r="4" fill="${C.brass}"/>`;
    } else if (p.kind === 'uncle') {
      body = `<path d="${torso}" fill="#E8DCC2"/><path d="M42 260 C44 200 60 176 76 166 L90 200 L104 166 C120 176 136 200 138 260Z" fill="${p.top}"/><path d="M76 166 L90 186 L104 166" fill="#E8DCC2" stroke="#BFAF8E" stroke-width="2"/>`;
      hair = `<path d="M50 96 C46 70 52 60 60 56 C58 74 60 80 62 92Z M130 96 C134 70 128 60 120 56 C122 74 120 80 118 92Z" fill="${hr}"/>`;
      extra = `<path d="M70 112 Q80 104 90 110 Q100 104 110 112 Q100 118 90 114 Q80 118 70 112Z" fill="${hr}"/>`;
    } else {
      body = `<path d="${torso}" fill="${p.top}"/><path d="M30 250 C40 200 70 172 120 168 L150 210 C110 200 80 220 60 260Z" fill="#E9DDC2"/><path d="M38 244 C50 204 78 182 126 178" stroke="${C.red}" stroke-width="6" fill="none"/>`;
      hair = `<path d="M50 100 C40 44 82 26 92 28 C128 28 144 58 132 100 C130 74 116 56 92 56 C68 56 54 72 50 100Z" fill="${hr}"/><circle cx="92" cy="26" r="16" fill="${hr}"/>`;
      extra = `<g fill="none" stroke="${C.ink}" stroke-width="2.6"><circle cx="76" cy="88" r="10"/><circle cx="104" cy="88" r="10"/><path d="M86 88 h8"/></g><circle cx="90" cy="70" r="3" fill="${C.red}"/>`;
    }
    const face = `<circle cx="76" cy="88" r="3.4" fill="${C.ink}"/><circle cx="104" cy="88" r="3.4" fill="${C.ink}"/>
      <path d="M78 116 Q90 126 102 116" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="68" cy="104" r="7" fill="#E07A5F" opacity=".35"/><circle cx="112" cy="104" r="7" fill="#E07A5F" opacity=".35"/>`;
    const cup = `<g class="pcup" opacity="0" transform="translate(0 -50)"><path d="M72 196 h36 l-4 34 q-2 6 -8 6 h-12 q-6 0 -8 -6z" fill="#F4EAD6" stroke="${C.ink}" stroke-width="2"/>
      <ellipse class="pcup-tea" cx="90" cy="198" rx="16" ry="3.5" fill="${p.tea || '#B88456'}"/><path d="M108 204 q12 2 8 14 q-3 6 -10 4" fill="none" stroke="${C.ink}" stroke-width="2.5"/>
      <circle cx="68" cy="214" r="10" fill="${sk}"/><circle cx="112" cy="220" r="9" fill="${sk}"/></g>`;
    return `<svg viewBox="0 0 180 260" xmlns="${NS}"><g class="pbody">${body}
      <rect x="78" y="128" width="24" height="34" rx="8" fill="${sk}"/>
      <ellipse cx="90" cy="88" rx="40" ry="46" fill="${sk}"/>${hair}
      <ellipse cx="50" cy="96" rx="7" ry="10" fill="${sk}"/><ellipse cx="130" cy="96" rx="7" ry="10" fill="${sk}"/>
      ${face}${extra}</g>${cup}</svg>`;
  }

  function buildMid(cx) {
    const { W, counterY, portrait } = M;
    mid.innerHTML = '';
    const pw = Math.round(Math.max(90, Math.min(portrait ? W * 0.27 : W * 0.12, 175)));
    const ph = pw * (260 / 180);
    const span = Math.min(portrait ? W * 0.92 : W * 0.62, 900);
    M.people = [];
    PEOPLE.forEach((p, i) => {
      const el = document.createElement('div');
      el.className = 'person';
      el.dataset.id = p.id;
      const x = cx - span / 2 + (i / (PEOPLE.length - 1)) * (span - pw);
      const lift = (i % 2 ? 0 : pw * 0.08) + ph * 0.08;
      const top = counterY - ph * 0.78 - lift;
      el.style.cssText = `left:${x}px;top:${top}px;width:${pw}px;height:${ph}px;`;
      el.innerHTML = personSVG(p) + `<span class="ptag">${p.age}</span>`;
      mid.appendChild(el);
      M.people.push({ el, p, worldX: x + pw / 2, top, w: pw, h: ph });
    });
  }

  /* ================= near layer: the counter ================= */
  function buildFG(props) {
    const { W, H, counterY, camMax } = M;
    const FW = Math.ceil(camMax + W * 2);
    const surf = Math.round(H * 0.035);
    let s = `<svg width="${FW}" height="${H}" viewBox="0 0 ${FW} ${H}" xmlns="${NS}">
      <defs>
        <pattern id="gran" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="${C.graniteTop}"/>
          <circle cx="8" cy="6" r="1.4" fill="#8C6D58"/><circle cx="31" cy="19" r="1.1" fill="#2A1C15"/><circle cx="47" cy="9" r="1.6" fill="#7A5B47"/><circle cx="18" cy="24" r="1" fill="#A88870"/><circle cx="54" cy="25" r="1.2" fill="#2A1C15"/></pattern>
        <linearGradient id="cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8C4A26"/><stop offset="1" stop-color="#6B3519"/></linearGradient>
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
      </defs>
      <rect x="0" y="${counterY - surf}" width="${FW}" height="${surf + 6}" fill="url(#gran)"/>
      <rect x="0" y="${counterY - surf}" width="${FW}" height="2" fill="#7B5A47"/>
      <rect x="0" y="${counterY + 6}" width="${FW}" height="16" fill="${C.granite}"/>
      <rect x="0" y="${counterY + 6}" width="${FW}" height="2" fill="#8C6D58" opacity=".6"/>
      <rect x="0" y="${counterY + 22}" width="${FW}" height="${H - counterY}" fill="url(#cab)"/>
      <rect x="0" y="${counterY + 22}" width="${FW}" height="18" fill="url(#shade)"/>`;
    const panelW = Math.max(220, W * 0.3);
    for (let x = 14; x < FW; x += panelW) {
      s += `<rect x="${x}" y="${counterY + 36}" width="${panelW - 28}" height="${H - counterY}" rx="6" fill="none" stroke="#5A2B13" stroke-width="3"/>
        <rect x="${x + panelW / 2 - 40}" y="${counterY + 52}" width="80" height="7" rx="3.5" fill="${C.brass}"/>`;
    }
    props.forEach((p) => (s += fgItem(p.kind, p.x, counterY - 3, p)));
    s += `</svg>`;
    fg.innerHTML = s;
    fg.style.width = FW + 'px';
  }

  function fgItem(k, x, y, o) {
    const u = Math.max(0.7, Math.min(M.rigW / 300, 1.25));
    const sc = (str) => `<g transform="translate(${x} ${y}) scale(${u})">${str}</g>`;
    if (k === 'stove') {
      // the same stove the pan sits on, drawn where the rig will stand when this step is centred
      const r = M.rigW / 400, tx = x - M.rigW * (191 / 400), ty = M.counterY + 4 - M.rigW * (288 / 400);
      return `<g transform="translate(${tx} ${ty}) scale(${r})">
        <ellipse cx="200" cy="290" rx="190" ry="8" fill="#000" opacity=".22"/>
        <rect x="30" y="236" width="340" height="52" rx="10" fill="#B4B9B7"/>
        <rect x="30" y="268" width="340" height="20" rx="6" fill="#2B2B2B"/>
        <circle cx="330" cy="278" r="9" fill="#111" stroke="#666" stroke-width="2"/><circle cx="300" cy="278" r="9" fill="#111" stroke="#666" stroke-width="2"/>
        <ellipse cx="191" cy="236" rx="62" ry="9" fill="#2A2A2A"/>
        <path d="M108 226 h40 M234 226 h40" stroke="#1D1D1D" stroke-width="7" stroke-linecap="round"/></g>`;
    }
    if (k === 'tin') return sc(`<rect x="-30" y="-84" width="60" height="84" rx="4" fill="${C.red}"/><rect x="-30" y="-84" width="60" height="12" fill="${C.marigold2}"/><rect x="-32" y="-92" width="64" height="10" rx="3" fill="#7E1F12"/>
      <circle cx="0" cy="-40" r="17" fill="${C.paper}"/><text x="0" y="-34" text-anchor="middle" font-family="Tiro Devanagari Hindi, serif" font-size="17" fill="${C.red}">चाय</text>`);
    if (k === 'dabba') return sc(`<ellipse cx="0" cy="-6" rx="58" ry="14" fill="#8E9493"/><rect x="-58" y="-30" width="116" height="24" fill="#B9BEBD"/><ellipse cx="0" cy="-30" rx="58" ry="14" fill="#E3E6E4"/>
      <circle cx="-26" cy="-31" r="9" fill="#E0B53A"/><circle cx="0" cy="-34" r="9" fill="${C.red}"/><circle cx="26" cy="-31" r="9" fill="#5A3A22"/><circle cx="-13" cy="-24" r="8" fill="#7C9A3A"/><circle cx="14" cy="-24" r="8" fill="#C9772E"/>`);
    if (k === 'glasses') return sc([0, 1, 2].map((i) => `<path d="M${-46 + i * 32} 0 l-4 -52 h30 l-4 52z" fill="#F4EAD6" opacity=".55" stroke="#8C7B62" stroke-width="2"/><path d="M${-48 + i * 32} -24 h26" stroke="#8C7B62" stroke-width="1.5"/><path d="M${-47 + i * 32} -2 l-2 -30 h26 l-2 30z" fill="#B07A4C" opacity="${i === 1 ? 0 : 0.85}"/>`).join(''));
    if (k === 'biscuits') return sc(`<ellipse cx="0" cy="-4" rx="54" ry="10" fill="#E9E1CF" stroke="#BFAF8E" stroke-width="2"/>` + [-30, -12, 6, 24].map((bx, i) => `<rect x="${bx}" y="${-30 - (i % 2) * 6}" width="22" height="26" rx="3" fill="#D99A43" stroke="#A86A24" stroke-width="2" transform="rotate(${-8 + i * 6} ${bx + 11} -16)"/>`).join(''));
    if (k === 'ginger') return sc(`<ellipse cx="0" cy="-3" rx="44" ry="8" fill="#D9CDB3"/><path d="M-30 -8 q8 -26 26 -14 q10 -16 22 -2 q14 -6 14 10 q-30 10 -62 6z" fill="#D7A65E" stroke="#9A6A2C" stroke-width="2"/>`);
    if (k === 'radio') return sc(`<rect x="-52" y="-62" width="104" height="62" rx="10" fill="${C.teal}"/><circle cx="-20" cy="-30" r="18" fill="#1A3F3D"/><circle cx="-20" cy="-30" r="12" fill="none" stroke="#5FA19C" stroke-width="2"/><rect x="8" y="-48" width="34" height="10" rx="3" fill="${C.paper}"/><circle cx="16" cy="-20" r="5" fill="${C.marigold2}"/><circle cx="34" cy="-20" r="5" fill="${C.marigold2}"/><path d="M40 -62 l18 -34" stroke="${C.ink}" stroke-width="3"/>`);
    if (k === 'cups') {
      // a row of cups in front of the people, each a reader's chai colour
      const n = o.n || 5;
      let g = '';
      for (let i = 0; i < n; i++) {
        const cx = (i - (n - 1) / 2) * (o.gap || 60);
        g += `<g class="fgcup"><path d="M${cx - 16} -40 h32 l-3 36 q-1 4 -6 4 h-14 q-5 0 -6 -4z" fill="#F4EAD6" stroke="${C.ink}" stroke-width="2"/><ellipse cx="${cx}" cy="-40" rx="16" ry="4" fill="${o.colours ? o.colours[i] : '#B88456'}"/><path d="M${cx + 16} -34 q12 2 8 14 q-3 6 -10 4" fill="none" stroke="${C.ink}" stroke-width="2.5"/></g>`;
      }
      return sc(g);
    }
    return '';
  }

  /* ================= the rig: stove + pan ================= */
  function buildRig() {
    rigEl.innerHTML = `<svg id="rigSvg" viewBox="0 0 400 300" xmlns="${NS}" overflow="visible">
      <defs>
        <linearGradient id="panG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A908F"/><stop offset=".28" stop-color="#F4F6F4"/><stop offset=".5" stop-color="#C9CDCB"/><stop offset=".85" stop-color="#9EA4A3"/><stop offset="1" stop-color="#7D8382"/></linearGradient>
        <linearGradient id="innerG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6F7574"/><stop offset="1" stop-color="#B9BEBC"/></linearGradient>
        <linearGradient id="stoveG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5D8D6"/><stop offset="1" stop-color="#8E9493"/></linearGradient>
        <radialGradient id="flameG" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="#3A6BFF"/><stop offset=".55" stop-color="#5D8BFF"/><stop offset="1" stop-color="#FFB13B"/></radialGradient>
        <radialGradient id="heatG"><stop offset="0" stop-color="#FF9A3C" stop-opacity=".55"/><stop offset="1" stop-color="#FF9A3C" stop-opacity="0"/></radialGradient>
        <clipPath id="mouth"><ellipse cx="191" cy="120" rx="96" ry="24"/></clipPath>
      </defs>
      <g id="stove">
        <ellipse cx="200" cy="290" rx="190" ry="8" fill="#000" opacity=".22"/>
        <rect x="30" y="236" width="340" height="52" rx="10" fill="url(#stoveG)"/>
        <rect x="30" y="268" width="340" height="20" rx="6" fill="#2B2B2B"/>
        <circle id="knob" cx="330" cy="278" r="9" fill="#111" stroke="#666" stroke-width="2"/><rect x="328" y="270" width="4" height="9" rx="2" fill="#ddd" id="knobMark"/>
        <circle cx="300" cy="278" r="9" fill="#111" stroke="#666" stroke-width="2"/>
        <ellipse id="heat" cx="191" cy="232" rx="120" ry="30" fill="url(#heatG)" opacity="0"/>
        <ellipse cx="191" cy="236" rx="62" ry="9" fill="#2A2A2A"/>
        <g id="flame" opacity="0">${Array.from({ length: 11 }, (_, i) => {
          const fx2 = 140 + i * 10.2, h = 16 + (i % 3) * 5;
          return `<path class="fl" d="M${fx2} 234 q-6 -${h * 0.55} 0 -${h} q6 ${h * 0.45} 0 ${h}z" fill="url(#flameG)"/>`;
        }).join('')}</g>
        <path d="M108 226 h40 M234 226 h40" stroke="#1D1D1D" stroke-width="7" stroke-linecap="round"/>
      </g>
      <g id="pan">
        <path d="M286 126 L388 104 q8 -2 9 6 q1 8 -7 10 L288 142Z" fill="#2C2622"/>
        <path d="M340 113 L388 104 q8 -2 9 6 q1 8 -7 10 L342 129Z" fill="#6B3A1E"/>
        <path d="M90 120 L104 212 Q106 224 122 224 L260 224 Q276 224 278 212 L292 120Z" fill="url(#panG)"/>
        <path d="M100 190 Q191 204 282 190" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none"/>
        <g clip-path="url(#mouth)">
          <rect x="80" y="90" width="230" height="70" fill="url(#innerG)"/>
          <ellipse id="liquid" cx="191" cy="150" rx="88" ry="20" fill="#d6e4e4" opacity="0"/>
          <g id="floaters"></g>
          <ellipse id="foam" cx="191" cy="150" rx="88" ry="20" fill="#F3E7D2" opacity="0"/>
          <g id="bubblesG"></g>
        </g>
        <ellipse cx="191" cy="120" rx="101" ry="26" fill="none" stroke="#E9ECEA" stroke-width="5"/>
        <ellipse cx="191" cy="120" rx="101" ry="26" fill="none" stroke="#7D8382" stroke-width="1.5"/>
        <g id="over" opacity="0"><path d="M120 128 q8 22 2 40 q-6 6 -8 -4 q-2 -20 6 -36z M250 130 q6 18 2 30 q-5 5 -7 -3 q0 -16 5 -27z" fill="#F3E7D2"/></g>
      </g>
      <g id="steam" opacity="0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round">
        <path class="st" d="M160 96 q-14 -20 0 -40 q14 -20 0 -40"/><path class="st" d="M195 92 q-14 -22 0 -44 q14 -22 0 -44"/><path class="st" d="M230 96 q-14 -20 0 -40 q14 -20 0 -40"/>
      </g>
    </svg>`;
    placeRig();
    // flicker forever; only visible when lit
    gsap.utils.toArray('#flame .fl').forEach((f, i) => gsap.to(f, { scaleY: 0.7 + (i % 3) * 0.1, scaleX: 1.15, transformOrigin: '50% 100%', duration: 0.18 + (i % 4) * 0.05, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    gsap.utils.toArray('#steam .st').forEach((p, i) => {
      gsap.timeline({ repeat: -1, delay: i * 0.7 })
        .fromTo(p, { y: 10, opacity: 0 }, { y: -10, opacity: 0.7, duration: 1.2, ease: 'sine.out' })
        .to(p, { y: -32, opacity: 0, duration: 1.2, ease: 'sine.in' });
    });
  }

  function placeRig() {
    const { W, counterY, rigW } = M;
    rigEl.style.width = rigW + 'px';
    rigEl.style.height = rigW * 0.75 + 'px';
    rigEl.style.left = W / 2 - rigW * (191 / 400) + 'px';
    rigEl.style.top = counterY + 4 - rigW * (288 / 400) + 'px';
  }

  /* screen point of a spot in rig coordinates */
  function rigPoint(x, y) {
    const svg = $('#rigSvg');
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = x; pt.y = y;
    const m = $('#pan').getScreenCTM();
    const p = pt.matrixTransform(m);
    const r = stage.getBoundingClientRect();
    return { x: p.x - r.left, y: p.y - r.top };
  }
  const mouth = () => rigPoint(191, 120);

  /* ================= pan state ================= */
  const PAN = { level: 0, colour: '#d6e4e4' };
  function setLiquid(level, colour, dur = 1) {
    PAN.level = level; PAN.colour = colour;
    const cy = 150 - 34 * Math.min(level, 1);
    gsap.to('#liquid', { attr: { cy }, fill: colour, opacity: level > 0 ? 1 : 0, duration: dur, ease: 'power2.out' });
    gsap.to('#foam', { attr: { cy }, duration: dur });
    gsap.to('#floaters', { y: cy - 150, duration: dur });
  }
  function addFloater(key) {
    const g = $('#floaters');
    if (g.querySelector(`[data-k="${key}"]`)) return;
    const n = g.children.length;
    const ang = n * 2.4, r = 20 + (n % 3) * 18;
    const x = 191 + Math.cos(ang) * r * 1.6 - 16, y = 150 + Math.sin(ang) * r * 0.35 - 16;
    const im = document.createElementNS(NS, 'image');
    im.setAttribute('href', `assets/ic/${key}.png`);
    im.setAttribute('width', 32); im.setAttribute('height', 32);
    im.setAttribute('x', x); im.setAttribute('y', y);
    im.dataset.k = key;
    g.appendChild(im);
    gsap.from(im, { scale: 0, svgOrigin: `${x + 16} ${y + 16}`, duration: 0.4, ease: 'back.out(3)' });
    gsap.to(im, { y: '+=3', rotation: 8, svgOrigin: `${x + 16} ${y + 16}`, duration: 1.4 + n * 0.1, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }
  function removeFloater(key) {
    const im = $(`#floaters [data-k="${key}"]`);
    if (im) gsap.to(im, { opacity: 0, duration: 0.3, onComplete: () => im.remove() });
  }
  function clearFloaters() { $('#floaters').innerHTML = ''; }

  let lit = false;
  function flame(on) {
    lit = on;
    gsap.to('#flame', { opacity: on ? 1 : 0, duration: 0.4 });
    gsap.to('#heat', { opacity: on ? 1 : 0, duration: 0.8 });
    gsap.to('#knobMark', { rotation: on ? -70 : 0, svgOrigin: '330 278', duration: 0.4 });
  }
  function steam(on) { gsap.to('#steam', { opacity: on ? 1 : 0, duration: 1 }); }

  let bubbleTween = null;
  function bubbles(on, rate = 1) {
    const g = $('#bubblesG');
    if (bubbleTween) { bubbleTween.kill(); bubbleTween = null; }
    if (!on) return;
    const spawn = () => {
      const cy = 150 - 34 * Math.min(PAN.level, 1);
      const c = document.createElementNS(NS, 'circle');
      const x = 191 + (Math.random() - 0.5) * 150, y = cy + (Math.random() - 0.5) * 22;
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 2 + Math.random() * 4);
      c.setAttribute('fill', 'none'); c.setAttribute('stroke', 'rgba(255,255,255,.75)'); c.setAttribute('stroke-width', 1.6);
      g.appendChild(c);
      gsap.fromTo(c, { scale: 0.2, svgOrigin: `${x} ${y}` }, { scale: 1.4, opacity: 0, duration: 0.7 + Math.random() * 0.4, ease: 'power1.out', onComplete: () => c.remove() });
    };
    bubbleTween = gsap.to({}, { duration: 0.09 / rate, repeat: -1, onRepeat: spawn });
  }

  /* one boil: foam climbs to the rim, spills a little, then falls back */
  function boilUp() {
    return new Promise((res) => {
      bubbles(true, 3);
      const cy = 150 - 34 * Math.min(PAN.level, 1);
      const tl = gsap.timeline({ onComplete: () => { bubbles(true, 0.6); res(); } });
      tl.set('#foam', { attr: { cy, ry: 20 }, opacity: 0 })
        .to('#foam', { opacity: 1, attr: { cy: 112, ry: 30, rx: 98 }, duration: 1.1, ease: 'power2.in' })
        .to('#over', { opacity: 1, duration: 0.2 }, '-=0.15')
        .to('#pan', { x: 1.5, duration: 0.05, repeat: 7, yoyo: true }, '<')
        .to('#knobMark', { rotation: -10, svgOrigin: '330 278', duration: 0.25 })
        .to('#flame', { scale: 0.5, svgOrigin: '191 234', duration: 0.25 }, '<')
        .to('#over', { opacity: 0, duration: 0.5 })
        .to('#foam', { attr: { cy, ry: 20, rx: 88 }, opacity: 0.0, duration: 0.9, ease: 'power2.out' }, '<')
        .to('#knobMark', { rotation: -70, svgOrigin: '330 278', duration: 0.25 })
        .to('#flame', { scale: 1, duration: 0.25 }, '<');
    });
  }
  function simmer() {
    return new Promise((res) => {
      bubbles(true, 1.2);
      const cy = 150 - 34 * Math.min(PAN.level, 1);
      gsap.timeline({ onComplete: res })
        .to('#knobMark', { rotation: -25, svgOrigin: '330 278', duration: 0.3 })
        .to('#flame', { scale: 0.6, svgOrigin: '191 234', duration: 0.3 }, '<')
        .to('#foam', { opacity: 0.85, attr: { cy: cy - 6 }, duration: 0.8, yoyo: true, repeat: 3, ease: 'sine.inOut' })
        .to('#foam', { opacity: 0, duration: 0.4 });
    });
  }

  /* ================= fx: pours, tosses, splashes ================= */
  function svgEl(tag, attrs, parent = fx) {
    const e = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    parent.appendChild(e);
    return e;
  }
  function splash(colour = '#fff', n = 8) {
    const m = mouth();
    const cy = m.y + (M.rigW / 400) * (30 - 34 * Math.min(PAN.level, 1));
    for (let i = 0; i < n; i++) {
      const d = svgEl('circle', { cx: m.x + (Math.random() - 0.5) * 40, cy, r: 2 + Math.random() * 3, fill: colour, opacity: 0.9 });
      gsap.to(d, { attr: { cx: `+=${(Math.random() - 0.5) * 90}` }, duration: 0.6, ease: 'power1.out' });
      gsap.to(d, { attr: { cy: cy - 20 - Math.random() * 40 }, duration: 0.28, ease: 'power2.out', yoyo: true, repeat: 1, onComplete: () => d.remove() });
    }
    // ripple
    const s = M.rigW / 400;
    const rp = svgEl('ellipse', { cx: m.x, cy, rx: 10, ry: 3, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: 0.8 });
    gsap.to(rp, { attr: { rx: 80 * s, ry: 18 * s }, opacity: 0, duration: 0.7, onComplete: () => rp.remove() });
  }

  /* pour: the bottle glides beside the pan, tips so its neck sits over the liquid, and pours straight down */
  function pour(el, colour) {
    return new Promise((res) => {
      const m = mouth(), sc = M.rigW / 400;
      const sr = stage.getBoundingClientRect();
      gsap.set(el, { x: 0, y: 0, rotation: 0 });
      const r = el.getBoundingClientRect();
      const cx0 = r.left - sr.left + r.width / 2, cy0 = r.top - sr.top + r.height / 2;
      const side = cx0 < m.x ? -1 : 1;            // which side of the pan the bottle comes from
      const h = r.height;
      const tilt = -side * 112;                    // tip towards the pan
      const rad = (tilt * Math.PI) / 180;
      const neckOff = { x: (h / 2) * Math.sin(rad), y: (-h / 2) * Math.cos(rad) };
      const neck = { x: m.x + side * M.rigW * 0.1, y: m.y - M.rigW * 0.2 };
      const tx = neck.x - neckOff.x - cx0, ty = neck.y - neckOff.y - cy0;
      const surfaceY = () => m.y + sc * (30 - 34 * Math.min(PAN.level, 1));
      const sw = Math.max(5, M.rigW * 0.028);
      let stream;
      const tl = gsap.timeline({ onComplete: res });
      tl.to(el, { x: tx, y: ty, rotation: -side * 40, duration: 0.4, ease: 'power2.inOut' })
        .to(el, { rotation: tilt, duration: 0.22, ease: 'power2.in' })
        .add(() => {
          const y1 = surfaceY();
          stream = svgEl('path', { d: `M${neck.x} ${neck.y} C${neck.x - side * 4} ${neck.y + 20} ${neck.x - side * 6} ${y1 - 20} ${neck.x - side * 6} ${y1}`, stroke: colour, 'stroke-width': sw, fill: 'none', 'stroke-linecap': 'round', opacity: 0.95 });
          const L = stream.getTotalLength();
          gsap.fromTo(stream, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 0.18, ease: 'none', onComplete: () => splash(colour, 6) });
          gsap.to(stream, { attr: { 'stroke-width': sw * 0.75 }, duration: 0.12, repeat: 7, yoyo: true, ease: 'sine.inOut' });
          gsap.to(el, { rotation: tilt - side * 6, duration: 0.2, repeat: 2, yoyo: true, ease: 'sine.inOut' });
        })
        .to({}, { duration: 0.6 })
        .add(() => {
          // the stream thins and breaks off as the bottle tips back
          const L = stream.getTotalLength();
          gsap.to(stream, { attr: { 'stroke-width': 1.5 }, strokeDashoffset: -L, duration: 0.35, ease: 'power1.in', onComplete: () => stream.remove() });
        })
        .to(el, { rotation: -side * 30, duration: 0.2, ease: 'power2.out' })
        .to(el, { x: 0, y: 0, rotation: 0, duration: 0.35, ease: 'power2.inOut' });
    });
  }

  /* toss an option image into the pan on an arc */
  function toss(el, imgSrc, colour = '#fff') {
    return new Promise((res) => {
      const m = mouth();
      const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      const size = Math.min(r.width, 70);
      const ghost = document.createElement('img');
      ghost.src = imgSrc;
      ghost.className = 'ghost';
      ghost.style.cssText = `left:${r.left - sr.left + r.width / 2 - size / 2}px;top:${r.top - sr.top + 4}px;width:${size}px;height:${size}px;`;
      stage.appendChild(ghost);
      const dx = m.x - (r.left - sr.left + r.width / 2) + (Math.random() - 0.5) * M.rigW * 0.2;
      const dy = m.y - (r.top - sr.top + 4 + size / 2) + M.rigW * 0.04;
      const peak = Math.min(dy, 0) - 90;
      const tl = gsap.timeline({ onComplete: () => { ghost.remove(); splash(colour, 7); res(); } });
      tl.to(ghost, { x: dx, duration: 0.7, ease: 'none' }, 0)
        .to(ghost, { y: peak, duration: 0.32, ease: 'power2.out' }, 0)
        .to(ghost, { y: dy, duration: 0.38, ease: 'power2.in' }, 0.32)
        .to(ghost, { rotation: 300, scale: 0.45, duration: 0.7, ease: 'none' }, 0);
    });
  }

  /* sprinkle granules from above (tea leaves, sugar) */
  function sprinkle(colour, n = 40, shape = 'dot') {
    return new Promise((res) => {
      const m = mouth();
      const s = M.rigW / 400;
      const endY = m.y + s * (30 - 34 * Math.min(PAN.level, 1));
      for (let i = 0; i < n; i++) {
        const x = m.x + (Math.random() - 0.5) * 60 * s;
        const y0 = m.y - 140 * s - Math.random() * 30;
        const d = shape === 'cube'
          ? svgEl('rect', { x, y: y0, width: 9, height: 9, rx: 1.5, fill: colour, stroke: '#a07a50', 'stroke-width': 1 })
          : svgEl('circle', { cx: x, cy: y0, r: 1.6 + Math.random() * 1.8, fill: colour });
        gsap.to(d, { attr: shape === 'cube' ? { y: endY, x: x + (Math.random() - 0.5) * 50 * s } : { cy: endY, cx: x + (Math.random() - 0.5) * 70 * s }, duration: 0.5 + Math.random() * 0.25, delay: i * (shape === 'cube' ? 0.12 : 0.012), ease: 'power2.in', onComplete: () => d.remove() });
      }
      gsap.delayedCall(shape === 'cube' ? n * 0.12 + 0.5 : 0.8, () => { splash(colour, 5); res(); });
    });
  }

  /* tip the pan and strain into a vessel standing on the counter */
  function strainInto(vesselEl) {
    return new Promise((res) => {
      const sr = stage.getBoundingClientRect();
      const v = vesselEl.getBoundingClientRect();
      const m = mouth();
      const tl = gsap.timeline({ onComplete: res });
      tl.to('#pan', { rotation: -24, svgOrigin: '388 112', x: -14, y: -26, duration: 0.7, ease: 'power2.inOut' })
        .add(() => {
          const lip = rigPoint(92, 122);
          const tx = v.left - sr.left + v.width / 2, ty = v.top - sr.top + v.height * 0.2;
          const path = svgEl('path', { d: `M${lip.x} ${lip.y} Q${lip.x - 20} ${lip.y + 10} ${tx} ${ty}`, stroke: PAN.colour, 'stroke-width': Math.max(6, M.rigW * 0.03), fill: 'none', 'stroke-linecap': 'round' });
          const L = path.getTotalLength();
          gsap.fromTo(path, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 0.3, ease: 'none' });
          gsap.to(path, { strokeDashoffset: -L, duration: 0.35, delay: 1.3, onComplete: () => path.remove() });
          setLiquid(0.15, PAN.colour, 1.4);
        })
        .to({}, { duration: 1.7 })
        .to('#pan', { rotation: 0, x: 0, y: 0, duration: 0.6, ease: 'power2.inOut' });
    });
  }

  function setCamera(cx, dur = 0) {
    if (!dur) { gsap.set(bg, { x: -cx * 0.3 }); gsap.set(mid, { x: -cx * 0.62 }); gsap.set(fg, { x: -cx }); return; }
    const o = { duration: dur, ease: 'power2.inOut', overwrite: 'auto' };
    gsap.to(bg, { x: -cx * 0.3, ...o });
    gsap.to(mid, { x: -cx * 0.62, ...o });
    gsap.to(fg, { x: -cx, ...o });
  }

  window.SCENE = {
    metrics, buildBG, readerSVG, buildMid, buildFG, buildRig, placeRig, setCamera, M: () => M, PEOPLE,
    setLiquid, addFloater, removeFloater, clearFloaters, flame, steam, bubbles, boilUp, simmer,
    pour, toss, sprinkle, splash, strainInto, mouth, rigPoint, PAN, isLit: () => lit,
  };
})();
