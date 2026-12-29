// What kind of chai person are you?
// One chart stays pinned while the story scrolls past it. Every reader is one dot; each step rearranges the same
// 194 dots into a new chart, and your answers add a dot of your own that the story builds up into an archetype.
(function () {
  const $ = id => document.getElementById(id);
  const IL = window.ILLUS || {};
  Object.keys(IL).forEach(k => { if (!k.startsWith('V_') && !k.startsWith('v_')) ART.ICON[k] = `<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><image href="${IL[k]}" x="0" y="0" width="20" height="20"/></svg>`; });
  ['glass', 'cup', 'mug', 'tumbler'].forEach(v => { if (IL['v_' + v]) ART.ICON['v_' + v] = `<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><image href="${IL['v_' + v]}" x="0" y="0" width="20" height="20"/></svg>`; });
  const RAW = window.CHAI || [];
  const N = RAW.length;

  // ---------- Colour: from cream to near-black ----------
  const RAMP = ['#F5EBDC', '#EED8BB', '#E3BC92', '#D29C6A', '#BB7A47', '#9C5A30', '#7A3E1F', '#592913', '#3B190A', '#24100A'];
  const hexRgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16));
  function rampAt(t) {
    t = Math.max(0, Math.min(1, t)) * (RAMP.length - 1);
    const i = Math.min(RAMP.length - 2, Math.floor(t)), f = t - i, a = hexRgb(RAMP[i]), b = hexRgb(RAMP[i + 1]);
    return '#' + a.map((v, k) => Math.round(v + (b[k] - v) * f).toString(16).padStart(2, '0')).join('');
  }
  // How dark a cup is: milk lightens it; more leaf, a stronger tea, a longer brew and more boils darken it.
  const AMTV = [0.35, 0.5, 1, 1.5, 2, 1, 0.9];
  const TEAF = { ctc: 1.2, dust: 1.25, assam: 1.1, leaf: 1, unsure: 1, nilgiri: 0.95, bag: 0.85, darjeeling: 0.7, green: 0.5 };
  const BOILF = [0.85, 1, 1.15, 1.3, 1.35], BREWF = [0.8, 0.9, 1, 1.15, 1.3, 1];
  function shadeT(o) {
    const s = (o.amt == null ? 1 : AMTV[o.amt]) * (TEAF[o.tea] || 1) * (o.boils == null ? 1 : BOILF[o.boils]) * (o.brew == null ? 1 : BREWF[o.brew]);
    // The leaf sets how deep the liquor is; milk then pales it towards cream.
    const k = Math.max(0, Math.min(1, (s - 0.2) / 2.2));
    const m = o.milk == null ? 3 : o.milk;
    return Math.max(0, Math.min(1, 0.12 + 0.88 * k * (1 - 0.11 * m)));
  }

  // ---------- Archetypes ----------
  const ARCH = {
    purist: { name: 'The Purist', blurb: 'Leaf, water and a little patience. You let the tea do the talking, and milk barely gets a word in.' },
    doodh: { name: 'The Doodh Lover', blurb: 'Mostly milk, barely any water. Thick, comforting and sweet-smelling, the way the tapri makes it.' },
    alchemist: { name: 'The Spice Alchemist', blurb: 'Three spices or more. Your pan smells like the kitchen cupboard, and no two cups come out quite the same.' },
    kadak: { name: 'The Kadak Loyalist', blurb: 'You let it rise, and rise again. Strong, dark and built to wake you up.' },
    adrak: { name: 'The Adrak Devotee', blurb: 'Ginger first, ginger always. A cup with a bite, and maybe one friend along for the ride.' },
    classic: { name: 'The Comfort Classic', blurb: 'Water, milk, leaf, boil. The cup most of us grew up on, and the one we keep coming back to.' }
  };
  const ARCH_KEYS = ['purist', 'classic', 'adrak', 'alchemist', 'kadak', 'doodh'];
  function archOf(o) {
    const ex = o.extras || [];
    if (o.milk != null && o.milk <= 1) return 'purist';
    if (o.milk >= 4) return 'doodh';
    if (ex.length >= 3) return 'alchemist';
    if (o.boils >= 3) return 'kadak';
    if (ex.includes('ginger')) return 'adrak';
    return 'classic';
  }

  // ---------- Readers ----------
  const R = RAW.map((r, i) => {
    const o = { i, milk: r.milk, milkIn: !r.milk || r.milkIn == null ? 'none' : r.milkIn, teaIn: r.teaIn, tea: (r.teas || [])[0] || 'unsure',
      amt: r.amt, boils: r.boils, brew: r.brew, cups: r.cups, extras: r.extras || [], city: r.city || '', vessel: r.vessel === 'other' ? 'cup' : r.vessel };
    o.t = shadeT(o); o.hex = rampAt(o.t); o.arch = archOf(o);
    return o;
  });
  window.CHAI_SHADES = R.map(r => r.hex);
  const count = f => R.filter(f).length;
  const pct = n => Math.round(100 * n / N);
  const STAT = {
    n: N, milkHalf: count(r => r.milk === 3), milkNone: count(r => r.milk === 0), milkAtBoil: count(r => r.milkIn === 2),
    teaAtBoil: pct(count(r => r.teaIn === 2)) + '%'
  };
  document.querySelectorAll('[data-n]').forEach(el => { if (STAT[el.dataset.n] != null) el.textContent = STAT[el.dataset.n]; });

  // ---------- You ----------
  const U = { milk: null, teaIn: null, tea: null, amt: null, boils: null, spices: null, vessel: null };
  const you = () => ({ milk: U.milk, teaIn: U.teaIn, tea: U.tea || 'ctc', amt: U.amt, boils: U.boils, brew: null, extras: U.spices || [], vessel: U.vessel });
  const youT = (pre) => { const o = you(); if (pre) o.boils = null; return shadeT(o); };
  const youHas = k => k === 'tea' ? U.tea != null || U.amt != null : U[k] != null;

  // ---------- Labels ----------
  const LBL = {
    milk: ['None', 'A splash', 'A quarter', 'Half', 'Mostly', 'All milk'],
    milkIn: { none: 'No milk', 0: 'Cold pan', 1: 'Heating', 2: 'Boiling', 3: 'Heat off', 4: 'In the cup' },
    teaIn: ['Cold water', 'Heating', 'Boiling', 'Heat off', 'In the cup'],
    tea: { ctc: 'CTC', leaf: 'loose leaf', assam: 'Assam', darjeeling: 'Darjeeling', dust: 'tea dust', bag: 'a tea bag', unsure: 'whatever’s at home', other: 'Other' },
    amt: ['under ½ tsp', '½ tsp', '1 tsp', '1½ tsp', '2+ tsp'],
    boils: ['no boil', 'boils once', 'boils twice', 'boils 3+ times', 'simmered'],
    boilCol: ['None', 'Once', 'Twice', '3+', 'Simmer'],
    brew: ['<1 min', '1–2', '3–5', '5–10', '10+', 'By eye'],
    spice: { ginger: 'ginger', cardamom: 'cardamom', clove: 'clove', cinnamon: 'cinnamon', pepper: 'black pepper', tulsi: 'tulsi', masala: 'chai masala', mint: 'mint', lemongrass: 'lemongrass', saunf: 'saunf', saffron: 'saffron', lemon: 'lemon' },
    vessel: { mug: 'mug', cup: 'cup and saucer', tumbler: 'steel tumbler', glass: 'cutting glass' },
    vesselCol: { mug: 'Mug', cup: 'Cup', tumbler: 'Tumbler', glass: 'Glass' }
  };
  const list = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  // ---------- Text that answers you ----------
  const PICK = '<span class="pick">Pick an answer above to see where you land.</span>';
  const share = f => count(f) / N;
  const TXT = {
    milkRes: () => U.milk == null ? PICK : share(r => r.milk === U.milk) >= 0.25 ? 'Turns out most people agree with you.' : 'Turns out you’re doing your own thing.',
    teaRes: () => U.teaIn == null ? 'Most people wait.' : share(r => r.teaIn === U.teaIn) >= 0.25 ? 'Most people agree with you.' : 'You’re in the minority.',
    shadeRes: () => {
      if (!youHas('tea') && U.milk == null) return PICK;
      const t = youT(true), lighter = share(r => r.t < t), near = share(r => Math.abs(r.t - t) <= 0.06);
      return `You sit with the ${near >= 0.2 ? 'majority' : 'minority'}. Most people’s cups are ${lighter >= 0.5 ? 'lighter' : 'darker'} than yours.`;
    },
    boilRes: () => {
      if (U.boils == null) return PICK;
      const d = youT(false) - youT(true);
      if (d > 0.005) return 'Look at that, your cup just got darker.';
      if (d < -0.005) return 'No boil, so your cup stays a little lighter.';
      return 'Once is enough. Your cup holds its colour.';
    },
    spiceRes: () => {
      if (U.spices == null) return PICK;
      const mine = U.spices;
      const n = mine.length ? count(r => mine.every(s => r.extras.includes(s))) : count(r => !r.extras.length);
      const p = pct(n);
      if (!n) return 'Nobody else drops in exactly that. Your taste is all yours.';
      if (!mine.length) return `Plain and simple. You share that with <span class="hl">${p}%</span> of people.`;
      return p >= 15 ? `Wow, you’re not off. You share your taste with <span class="hl">${p}%</span> of people.` : `You’re onto something. Only <span class="hl">${p}%</span> of people share your taste.`;
    },
    vesselRes: () => {
      if (U.vessel == null) return PICK;
      const p = pct(count(r => r.vessel === U.vessel)), cl = clan();
      const top = d3.greatest(d3.rollups(cl, v => v.length, r => r.vessel), d => d[1])[0];
      return `Oh wow, you’re like <span class="hl">${p}%</span> of people. ` + (top === U.vessel ? `And your clan, the people whose chai is your colour, goes for the ${LBL.vessel[top]} too.` : `But your clan, the people whose chai is your colour, mostly goes for the ${LBL.vessel[top]}.`);
    },
    shadeName: () => (youHas('tea') || U.milk != null) ? `A ${shadeName(youT(true)).toLowerCase()} cup. ${U.boils == null ? 'For now.' : ''}` : 'Tell us your tea and milk, and your cup fills in.',
    match: () => { const m = closest(); return `Your closest match: “${esc(m.raw.name || 'Chai')}”, made by a reader in ${esc(placeOf(m.raw) || 'India')}.`; },
    archName: () => ARCH[archOf(you())].name,
    archBlurb: () => ARCH[archOf(you())].blurb
  };
  const shadeName = t => t < 0.2 ? 'Pale gold' : t < 0.28 ? 'Honey' : t < 0.36 ? 'Caramel' : t < 0.44 ? 'Toffee' : t < 0.52 ? 'Amber brown' : t < 0.62 ? 'Deep mahogany' : 'Kadak dark';
  // Readers whose chai is about your colour: the closest fifth or so.
  function clan() {
    const t = youT(false);
    let w = 0.05, c;
    do { c = R.filter(r => Math.abs(r.t - t) <= w); w += 0.02; } while (c.length < 30 && w < 1);
    return c;
  }
  function refreshText() {
    document.querySelectorAll('[data-t]').forEach(el => { el.innerHTML = TXT[el.dataset.t](); });
    // Running summary of your cup
    const bits = [];
    if (U.milk != null) bits.push(U.milk === 0 ? 'no milk' : LBL.milk[U.milk].toLowerCase() + ' milk');
    if (U.teaIn != null) bits.push('tea in ' + ['cold', 'while heating', 'at the boil', 'off the heat', 'the cup'][U.teaIn]);
    if (U.tea || U.amt != null) bits.push([U.amt != null ? LBL.amt[U.amt] : '', U.tea ? LBL.tea[U.tea] : ''].filter(Boolean).join(' '));
    if (U.boils != null) bits.push(LBL.boils[U.boils]);
    if (U.spices) bits.push(U.spices.length ? U.spices.map(s => LBL.spice[s]).join(', ') : 'no spice');
    if (U.vessel) bits.push(LBL.vessel[U.vessel]);
    recipe = bits;
    // Your cup, which sits in the corner once it has been poured
    const hasCol = youHas('tea') || U.milk != null;
    $('mineCup').innerHTML = ART.bigVessel({ id: 'm', vessel: U.vessel || 'glass', hex: hasCol ? rampAt(youT(false)) : null, milk: U.milk, spices: U.spices });
    $('mineName').textContent = hasCol ? shadeName(youT(false)) : 'Still empty';
    $('mineList').innerHTML = bits.map(b => `<span>${b}</span>`).join('');
    shareLinks();
  }

  let recipe = [];
  // ---------- Chapters: each gets its own colour and icon ----------
  const CH = {
    intro: { bg: '#F1EADB', c: '#A8321F', ic: 'star', name: 'The survey' },
    milk: { bg: '#E8EEF1', c: '#2E6A9E', ic: 'milk', name: 'Milk' },
    tea: { bg: '#E5ECD9', c: '#4F7A3A', ic: 'leaf', name: 'The leaves' },
    colour: { bg: '#F5E3C8', c: '#B5651D', ic: 'drop', name: 'Colour' },
    boil: { bg: '#F6DCD0', c: '#C8423A', ic: 'fire', name: 'The boil' },
    company: { bg: '#EBE1EE', c: '#7A4E8C', ic: 'people', name: 'Company' },
    place: { bg: '#DAEAE7', c: '#2E7D78', ic: 'pin', name: 'Place' },
    spice: { bg: '#F4E6C2', c: '#B07A0E', ic: 'ginger', name: 'Spices' },
    brew: { bg: '#EFE5D6', c: '#8A5A35', ic: 'clock', name: 'Brewing' },
    pour: { bg: '#E6E4EE', c: '#3D405B', ic: 'glass', name: 'Pouring' },
    you: { bg: '#F7DCC6', c: '#A8321F', ic: 'star', name: 'You' }
  };
  const chIcon = k => k === 'glass' ? (ART.ICON.v_glass || ART.glyphIcon('glass')) : ART.ICON[k] || '';
  let lastCh = null;
  document.querySelectorAll('.step').forEach(st => {
    const k = st.dataset.ch, c = CH[k], card = st.querySelector('.card');
    card.style.setProperty('--c', c.c);
    if (k !== lastCh) card.insertAdjacentHTML('afterbegin', `<div class="kick">${chIcon(c.ic)}<span>${c.name}</span></div>`);
    lastCh = k;
  });
  // Icons on the answer chips
  const CHIP_IC = {
    milk: v => ART.milkIcon(rampAt(shadeT({ milk: +v, amt: 2, tea: 'ctc', boils: 1, brew: 2 }))),
    teaIn: v => ART.ICON['st' + v], tea: v => ART.ICON[v], amt: v => ART.spoonIcon(+v),
    boils: v => ART.flamesIcon(+v), spices: v => ART.ICON[v], vessel: v => ART.ICON['v_' + v] || ART.glyphIcon(v)
  };
  document.querySelectorAll('.chips').forEach(b => b.querySelectorAll('button').forEach(x => { const f = CHIP_IC[b.dataset.k]; if (f) x.insertAdjacentHTML('afterbegin', f(x.dataset.v) || ''); }));
  // People
  const P = (i, vessel, t, extra = {}) => ({ skin: ART.SKIN[i % 5], top: ART.TOPS[(i * 3) % 8], pants: ART.PANTS[i % 5], hair: ART.HAIR[(i * 2) % 5], hs: i % 4, vessel, hex: rampAt(t), specs: i % 3 === 1, ...extra });
  $('heroCrowd').innerHTML = ART.crowd([P(0, 'glass', .55), P(1, 'mug', .3, { flip: true }), P(2, 'cup', .42), P(3, 'tumbler', .6, { flip: true }), P(4, 'mug', .22), P(5, 'glass', .7, { flip: true }), P(6, 'cup', .36)], innerWidth <= 860 ? 120 : 170);
  const ARTS = {
    trio: () => ART.crowd([P(7, 'cup', .3), P(2, 'glass', .62, { flip: true }), P(5, 'mug', .45)], 96),
    chat: () => ART.crowd([P(1, 'glass', .5), P(6, 'tumbler', .4, { flip: true })], 96)
  };
  document.querySelectorAll('[data-art]').forEach(el => { el.innerHTML = ARTS[el.dataset.art](); });

  // ---------- Interludes: short reads with a still chart, between the scrolling parts ----------
  document.querySelectorAll('.interlude').forEach(il => {
    const c = CH[il.dataset.ch];
    il.style.setProperty('--c', c.c); il.style.setProperty('--ilbg', c.bg);
    il.querySelector('.il-inner').insertAdjacentHTML('afterbegin', `<div class="kick">${chIcon(c.ic)}<span>${c.name}</span></div>`);
  });
  const cnt = f => R.filter(f).length;
  const FIGS = {
    age: () => columnsFig(['18–24', '25–34', '35–44', '45–54', '55–64', '65+'].map(k => [k, RAW.filter(r => r.age === k).length]), CH.intro.c),
    spiceN: () => columnsFig([0, 1, 2, 3, 4, 5].map(k => [k === 5 ? '5+' : String(k), cnt(r => k === 5 ? r.extras.length >= 5 : r.extras.length === k)]), CH.spice.c),
    milkType: w => isoFig([['Toned', 'toned'], ['Full-cream', 'full'], ['Double-toned', 'skim'], ['Plant', 'plant'], ['Condensed', 'condensed'], ['Powdered', 'powder']]
      .map(([l, k], i) => [l, RAW.filter(r => r.milkType === k).length, rampAt(0.12 + i * 0.03)]), w, 'glass'),
    sweet: w => isoFig([['No sugar', 'none'], ['A little', 'sugar1'], ['1 tsp', 'sugar2'], ['2+ tsp', 'sugar3'], ['Jaggery', 'jaggery'], ['Sugar-free', 'free'], ['Honey', 'honey']]
      .map(([l, k]) => [l, RAW.filter(r => r.sweet === k).length, { none: '#E8E1D4', jaggery: '#B8763A', honey: '#E9A93A', free: '#CFE3E8' }[k] || '#FFFFFF']), w, 'cube')
  };
  // Rows of little glasses (or sugar cubes), each standing for two readers
  function isoFig(rows, w, kind) {
    const lab = w < 480 ? 86 : 110, gap = w < 480 ? 1.5 : 2.5, maxK = d3.max(rows, r => Math.round(r[1] / 2));
    const g = Math.min(13, (w - lab - 34) / maxK - gap), rh = Math.max(g, 9) + 12, H = rows.length * rh + 6;
    const shape = (x, y, fill) => kind === 'cube'
      ? `<rect x="${x}" y="${y}" width="${g - 1}" height="${g - 1}" rx="1.5" fill="${fill}" stroke="#241A11" stroke-width=".8"/>`
      : `<path transform="translate(${x + g / 2} ${y + g / 2}) scale(${g})" d="${ART.GLYPH.glass}" fill="${fill}" stroke="#241A11" stroke-width="${0.8 / g}" stroke-linejoin="round"/>`;
    const out = rows.map(([l, n, fill], i) => {
      const y = i * rh + 4, k = Math.max(1, Math.round(n / 2));
      const glyphs = d3.range(k).map(j => `<g class="pop" style="animation-delay:${i * 90 + j * 14}ms">${shape(lab + j * (g + gap), y, fill)}</g>`).join('');
      return `<text class="lab" x="${lab - 10}" y="${y + g - 1}" text-anchor="end">${l}</text>${glyphs}<text class="lab n cu" data-v="${n}" x="${lab + k * (g + gap) + 6}" y="${y + g - 1}">${n}</text>`;
    }).join('');
    return `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}">${out}</svg>`;
  }
  // Simple columns, with an icon on top when there is one
  function columnsFig(rows, colour, icon) {
    const w = 520, h = 210, max = d3.max(rows, r => r[1]), bw = w / rows.length;
    const out = rows.map(([l, n], i) => {
      const bh = n / max * (h - 70), x = i * bw + bw * 0.2, y = h - 28 - bh;
      return `<rect class="grow" style="animation-delay:${i * 110}ms" x="${x}" y="${y}" width="${bw * 0.6}" height="${bh}" rx="4" fill="${colour}" opacity="${n === max ? 1 : 0.55}"/>` +
        `<text class="lab hi cu" data-v="${n}" x="${x + bw * 0.3}" y="${y - 8}" text-anchor="middle">${n}</text>` +
        `<text class="lab" x="${x + bw * 0.3}" y="${h - 8}" text-anchor="middle">${l}</text>` +
        (icon && i ? d3.range(Math.min(i, 5)).map(j => `<g transform="translate(${x + bw * 0.3 - 7} ${y + 6 + j * 15}) scale(.7)">${icon.replace(/<\/?svg[^>]*>/g, '')}</g>`).join('') : '');
    }).join('');
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w}px;height:auto">${out}</svg>`;
  }
  function drawFigs() { document.querySelectorAll('[data-fig]').forEach(f => { const w = Math.min(640, f.clientWidth || 640); f.innerHTML = FIGS[f.dataset.fig](w); }); }
  drawFigs();
  // Numbers count up and charts build when an interlude scrolls into view
  function countUp(el, dur = 1100) {
    const to = +el.dataset.v; if (isNaN(to)) return;
    const t0 = performance.now(), f = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || e.target.classList.contains('in')) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('.cu, [data-count]').forEach(el => { if (el.dataset.count) el.dataset.v = el.dataset.count; countUp(el); });
  }), { threshold: 0.35 });
  document.querySelectorAll('.interlude').forEach(il => io.observe(il));
  let rzf; addEventListener('resize', () => { clearTimeout(rzf); rzf = setTimeout(drawFigs, 150); });

  // Every card waits in the dock under the chart; scrolling swaps which one shows
  const steps = [...document.querySelectorAll('.step')];
  const cards = steps.map((st, i) => { const c = st.querySelector('.card'); c.dataset.i = i; $('dock').appendChild(c); return c; });

  // ---------- Picks ----------
  document.querySelectorAll('.chips').forEach(box => {
    const k = box.dataset.k, multi = box.hasAttribute('data-multi');
    box.querySelectorAll('button').forEach(b => { b.type = 'button'; b.setAttribute('aria-pressed', 'false'); });
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const raw = b.dataset.v, v = /^\d+$/.test(raw) ? +raw : raw;
      if (multi) {
        let cur = U[k] || [];
        if (v === 'none') cur = [];
        else cur = cur.includes(v) ? cur.filter(x => x !== v) : cur.concat(v);
        U[k] = cur;
        box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === 'none' ? !cur.length : cur.includes(x.dataset.v))));
      } else {
        U[k] = v;
        box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      }
      refreshText(); render(true);
    });
  });

  // ---------- The chart ----------
  const svg = d3.select('#svg');
  const gBack = svg.append('g'), gLab = svg.append('g'), gDots = svg.append('g'), gYou = svg.append('g'), gFront = svg.append('g');
  const NEUTRAL = '#B8A68C';
  let W = 0, H = 0, mobile = false, scene = 'scatter', colourOn = false, prevYou = null;

  function size() {
    const r = $('chart').getBoundingClientRect();
    W = r.width; H = r.height; mobile = innerWidth <= 860;
  }
  // The box the dots live in
  const box = () => {
    const top = mobile ? 86 : innerWidth <= 1180 ? 96 : 62, bottom = H - (mobile ? 30 : 46);
    const padX = mobile ? 18 : Math.max(24, W * 0.05);
    return { l: padX, r: W - padX, t: top, b: bottom, w: W - 2 * padX, h: bottom - top };
  };
  const rng = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const SCAT = R.map(() => [rng(), rng()]);

  // Unit columns: one stack of dots per answer, lightest at the bottom once colour is on.
  function columns(keys, labelOf, keyOf, opt = {}) {
    const B = box(), n = keys.length, cw = B.w / n;
    const groups = keys.map(k => ({ k, items: R.filter(r => keyOf(r) === k) }));
    groups.forEach(g => g.items.sort((a, b) => colourOn ? a.t - b.t : a.i - b.i));
    const max = d3.max(groups, g => g.items.length) || 1;
    const avail = B.h - 60;
    let r = mobile ? 7 : 12, s, per;
    for (; r > 1.6; r -= 0.1) { s = 2 * r + 1.2; per = Math.max(1, Math.floor(cw * 0.86 / s)); if (Math.ceil(max / per) * s <= avail) break; }
    s = 2 * r + 1.2; per = Math.max(1, Math.floor(cw * 0.86 / s));
    // Readers who didn't answer this question sink out of sight
    const pos = {}, labels = [];
    R.forEach(d => { pos[d.i] = { x: B.l + B.w / 2, y: B.b, r: 0 }; });
    const yk = opt.youKey;
    groups.forEach((g, gi) => {
      const cx = B.l + cw * (gi + 0.5), w = Math.min(per, Math.max(1, g.items.length)) * s;
      g.items.forEach((it, j) => { const row = Math.floor(j / per), col = j % per; pos[it.i] = { x: cx - (per * s) / 2 + s / 2 + col * s, y: B.b - s / 2 - row * s, r }; });
      const top = B.b - Math.ceil(g.items.length / per) * s;
      const hi = !opt.hi || opt.hi.includes(g.k);
      const lab = labelOf(g.k);
      if (lab) labels.push({ id: 'c' + gi + lab, x: cx, y: B.b + (mobile ? 16 : 20), text: lab, cls: 'lab' + (hi ? ' hi' : ' dim'), anchor: 'middle' });
      if (!opt.noCount) labels.push({ id: 'n' + gi, x: cx, y: top - 8, text: g.items.length, cls: 'lab n', anchor: 'middle' });
      g.cx = cx; g.top = top; g.w = w;
    });
    let youPos = null;
    if (yk != null) {
      const g = groups.find(g => g.k === yk);
      if (g) youPos = { x: g.cx, y: g.top - (opt.noCount ? 14 : 30) - Math.max(r * 1.4, 6), r: Math.max(r * 1.4, 6) };
    }
    const dotO = r => opt.dotO ? opt.dotO(r) : (!opt.hi || opt.hi.includes(keyOf(r)) ? 1 : 0.28);
    return { pos, labels, youPos, dotO, r, cols: groups.map(g => ({ k: g.k, x: g.cx, top: g.top, w: per * s, n: g.items.length })) };
  }

  // A sunflower of dots around a point
  const sunflower = (cx, cy, n, s) => d3.range(n).map(j => { const rad = s * 0.56 * Math.sqrt(j + 0.5) * 1.02, a = j * 2.39996; return { x: cx + rad * Math.cos(a), y: cy + rad * Math.sin(a) }; });

  const CITY = { 'Delhi NCR': [77.21, 28.61], Mumbai: [72.88, 19.08], Pune: [73.86, 18.52], Bengaluru: [77.59, 12.97], Chennai: [80.27, 13.08], Hyderabad: [78.49, 17.39], Kolkata: [88.36, 22.57] };
  function mapProj(narrow) {
    const B = box(), side = mobile ? 0 : Math.min(150, B.w * 0.22);
    const right = mobile && narrow ? B.l + B.w * 0.5 : B.r - side, bottom = mobile && !narrow ? B.b - 40 : B.b;
    const pr = d3.geoMercator().fitExtent([[B.l, B.t], [right, bottom]], window.INDIA_GEO);
    return { pr, B, side };
  }

  // ---------- Scenes ----------
  // Each returns where every dot goes, where your dot goes, the labels, and what the caption says.
  const SCENES = {
    scatter() {
      const B = box(), r = mobile ? 3.4 : 4.6;
      const pos = {}; R.forEach(d => { pos[d.i] = { x: B.l + SCAT[d.i][0] * B.w, y: B.t + SCAT[d.i][1] * B.h, r }; });
      return { pos, cap: 'Each dot is one reader’s chai', float: true, stagger: 'random' };
    },
    grid() {
      const B = box(), cols = mobile ? 14 : 18, rows = Math.ceil(N / cols);
      const s = Math.min(B.w / cols, (B.h - 50) / rows), r = s * 0.36;
      const x0 = B.l + (B.w - cols * s) / 2 + s / 2, y0 = B.t + 50 + (B.h - 50 - rows * s) / 2 + s / 2;
      const order = colourOn ? R.slice().sort((a, b) => a.t - b.t) : R;
      const pos = {}; order.forEach((d, j) => { pos[d.i] = { x: x0 + (j % cols) * s, y: y0 + Math.floor(j / cols) * s, r }; });
      const anyYou = Object.values(U).some(v => v != null);
      return { pos, youPos: anyYou ? { x: B.l + B.w / 2, y: y0 - s * 1.6, r: Math.max(r * 1.5, 6) } : null, cap: `${N} readers, one dot each`, float: true, stagger: 'rows' };
    },
    milk() {
      const c = columns([0, 1, 2, 3, 4, 5], k => LBL.milk[k], r => r.milk, { youKey: U.milk, hi: [3] });
      return { ...c, cap: 'How much of the cup is milk' };
    },
    milkIn() {
      const c = columns(['none', 0, 1, 2, 3, 4], k => LBL.milkIn[k], r => r.milkIn, { hi: [2, 4] });
      return { ...c, cap: 'When the milk goes in' };
    },
    teaIn() {
      const c = columns([0, 1, 2, 3, 4], k => LBL.teaIn[k], r => r.teaIn, { youKey: U.teaIn, hi: [2] });
      return { ...c, cap: 'When the tea goes in' };
    },
    teaType() {
      const tk = t => ['ctc', 'assam', 'leaf', 'darjeeling'].includes(t) ? t : 'other';
      const c = columns(['ctc', 'assam', 'leaf', 'darjeeling', 'other'], k => ({ ctc: 'CTC', assam: 'Assam', leaf: 'Loose leaf', darjeeling: 'Darjeeling', other: 'Other' })[k], r => tk(r.tea),
        { youKey: youHas('tea') ? tk(U.tea || 'ctc') : null, hi: ['ctc', 'darjeeling'] });
      return { ...c, stagger: 'sweep', cap: 'Each reader’s tea, coloured by the cup it makes' };
    },
    shade(ghost) {
      const NB = 22, bin = t => Math.min(NB - 1, Math.floor(t * NB));
      const yt = youT(!ghost);
      const has = youHas('tea') || U.milk != null;
      const c = columns(d3.range(NB), () => '', r => bin(r.t), { youKey: has ? bin(yt) : null, noCount: true });
      const B = box();
      c.back = [{ type: 'grad', x: B.l, y: B.b + 8, w: B.w, h: 8 }];
      c.labels.push({ id: 'l0', x: B.l, y: B.b + 34, text: 'Lighter', cls: 'lab', anchor: 'start' }, { id: 'l1', x: B.r, y: B.b + 34, text: 'Darker', cls: 'lab', anchor: 'end' });
      if (ghost && prevYou && U.boils != null && c.youPos && Math.abs(prevYou.x - c.youPos.x) > 2) c.ghost = prevYou;
      if (c.youPos) c.youPos.fill = rampAt(yt);
      return { ...c, stagger: 'sweep', bubbles: ghost && U.boils > 0, cap: 'Every reader’s cup, from lightest to darkest' };
    },
    shadeBoil() { return SCENES.shade(true); },
    yourcup() {
      // Everyone steps back to the edges while your cup is poured
      const B = box(), cx = B.l + B.w / 2, cy = B.t + B.h / 2, r = mobile ? 3.4 : 5;
      const order = R.slice().sort((a, b) => a.t - b.t), pos = {};
      order.forEach((d, j) => { const a = j / N * Math.PI * 2 - Math.PI / 2, rr = Math.min(B.w, B.h) / 2 + (j % 2) * r * 2.6; pos[d.i] = { x: cx + rr * Math.cos(a) * (B.w > B.h ? 1.25 : 1), y: cy + rr * Math.sin(a), r }; });
      return { pos, dotO: () => 0.55, bigcup: true, spin: [cx, cy], stagger: 'order', order: Object.fromEntries(order.map((d, j) => [d.i, j])), cap: 'Every reader’s cup, lightest to darkest, around yours' };
    },
    boils() {
      const c = columns([0, 1, 2, 3, 4], k => LBL.boilCol[k], r => r.boils, { youKey: U.boils });
      return { ...c, bubbles: true, cap: 'How many times it boils, and the colour it ends up' };
    },
    cups() {
      const ck = n => n >= 4 ? 4 : n;
      const c = columns([1, 2, 3, 4], k => k === 4 ? '4 or more' : k === 1 ? '1 cup' : k + ' cups', r => ck(r.cups), { hi: [1, 2] });
      return { ...c, cap: 'How many cups each reader makes at a time' };
    },
    where(narrow) {
      const { pr, B, side } = mapProj(narrow), r = mobile ? (narrow ? 1.8 : 2.4) : 3.4, s = 2 * r + 1;
      const groups = d3.group(R, d => CITY[d.city] ? d.city : d.city === 'Abroad' ? 'Abroad' : d.city === 'Elsewhere in India' ? 'Elsewhere in India' : 'Didn’t say');
      const pos = {}, labels = [];
      const extra = ['Elsewhere in India', 'Abroad', 'Didn’t say'];
      groups.forEach((items, k) => {
        let cx, cy;
        if (CITY[k]) [cx, cy] = pr(CITY[k]);
        else { const j = extra.indexOf(k); cx = mobile ? B.l + 10 + B.w * j * 0.34 : B.r - side / 2; cy = mobile ? B.b - 14 : B.t + B.h * (0.3 + j * 0.22); }
        items.sort((a, b) => a.t - b.t);
        const pts = sunflower(cx, cy, items.length, s);
        items.forEach((d, j) => { pos[d.i] = { x: pts[j].x, y: pts[j].y, r }; });
        const rad = s * 0.58 * Math.sqrt(items.length);
        if (!CITY[k]) labels.push({ id: 'w' + k, x: mobile ? cx + rad + 4 : cx, y: mobile ? cy + 4 : cy + rad + 14, text: k === 'Elsewhere in India' ? 'Rest of India' : k, cls: 'lab n', anchor: mobile ? 'start' : 'middle' });
        else if (items.length >= 7) {
          const left = k === 'Mumbai' || k === 'Bengaluru';
          labels.push({ id: 'w' + k, x: cx + (left ? -rad - 6 : rad + 6), y: cy + 4, text: k === 'Delhi NCR' ? 'Delhi' : k, cls: 'lab hi', anchor: left ? 'end' : 'start' });
        }
      });
      return { pos, labels, back: [{ type: 'map' }, { type: 'pulses' }], stagger: 'order', order: Object.fromEntries(R.map(d => [d.i, (pos[d.i].y / 3) % N])), cap: 'Where our readers live' };
    },
    spiceShare() {
      const mine = U.spices;
      const sharer = r => mine == null ? true : mine.length ? mine.every(s => r.extras.includes(s)) : !r.extras.length;
      const B = box(), cols = mobile ? 14 : 18, rows = Math.ceil(N / cols);
      const s = Math.min(B.w / cols, (B.h - 50) / rows), r = s * 0.36;
      const x0 = B.l + (B.w - cols * s) / 2 + s / 2, y0 = B.t + 50 + (B.h - 50 - rows * s) / 2 + s / 2;
      const order = R.slice().sort((a, b) => (sharer(b) - sharer(a)) || a.t - b.t);
      const pos = {}; order.forEach((d, j) => { pos[d.i] = { x: x0 + (j % cols) * s, y: y0 + Math.floor(j / cols) * s, r }; });
      return { pos, stagger: 'order', order: Object.fromEntries(order.map((d, j) => [d.i, j])), dotO: d => sharer(d) ? 1 : 0.2, youPos: mine ? { x: B.l + B.w / 2, y: y0 - s * 1.6, r: Math.max(r * 1.5, 6) } : null,
        cap: mine == null ? 'Readers and their spices' : mine.length ? 'Lit up: readers who put in everything you do' : 'Lit up: readers who skip spices too' };
    },
    matrix() { return { pos: hideDots(), back: [{ type: 'matrix' }], cap: 'How often two spices share a pan' }; },
    map() {
      const w = SCENES.where(true);
      return { pos: w.pos, labels: [], dotO: () => 0.18, back: [{ type: 'map', narrow: true }, { type: 'cityspice' }], cap: 'Share of readers in each city who use each spice' };
    },
    brew() {
      const c = columns([0, 1, 2, 3, 4, 5], k => LBL.brew[k], r => r.brew, { hi: [0, 1, 2] });
      c.labels.push({ id: 'bm', x: box().l, y: box().b + (mobile ? 32 : 40), text: 'minutes', cls: 'lab n', anchor: 'start' });
      c.back = [{ type: 'dial' }];
      return { ...c, cap: 'How long the tea brews' };
    },
    vessel() {
      const cl = U.vessel ? new Set(clan().map(r => r.i)) : null;
      const c = columns(['mug', 'cup', 'tumbler', 'glass'], k => LBL.vesselCol[k], r => r.vessel, { youKey: U.vessel, dotO: r => !cl || cl.has(r.i) ? 1 : 0.22 });
      return { ...c, cap: cl ? 'What readers drink from. Lit up: your clan, whose chai is your colour' : 'What readers drink from, and the colour of their chai' };
    },
    arch() {
      const B = box(), mine = archOf(you());
      const cols = mobile ? 2 : 3, rows = Math.ceil(ARCH_KEYS.length / cols), cw = B.w / cols, ch = (B.h - 10) / rows;
      const big = d3.max(ARCH_KEYS, k => count(r => r.arch === k)) + 1;
      let r = mobile ? 7 : 10; for (; r > 1.6; r -= 0.1) { const s = 2 * r + 1; if (s * 0.58 * Math.sqrt(big) <= Math.min(cw, ch - 40) * 0.42) break; }
      const s = 2 * r + 1, pos = {}, labels = [];
      let youPos = null;
      ARCH_KEYS.forEach((k, j) => {
        const cx = B.l + cw * (j % cols + 0.5), cy = B.t + ch * (Math.floor(j / cols) + 0.5) - 12;
        const items = R.filter(d => d.arch === k).sort((a, b) => a.t - b.t), off = k === mine ? 1 : 0;
        const pts = sunflower(cx, cy, items.length + off, s);
        items.forEach((d, q) => { pos[d.i] = { x: pts[q + off].x, y: pts[q + off].y, r }; });
        if (off) youPos = { x: cx, y: cy, r: Math.max(r * 1.5, 6), noLab: true };
        const rad = s * 0.58 * Math.sqrt(items.length + 1);
        labels.push({ id: 'a' + k, x: cx, y: cy + rad + 18, text: ARCH[k].name.replace('The ', ''), cls: 'lab ' + (k === mine ? 'big' : 'dim'), anchor: 'middle' });
        labels.push({ id: 'an' + k, x: cx, y: cy + rad + 34, text: `${items.length} readers`, cls: 'lab n', anchor: 'middle' });
      });
      return { pos, labels, youPos, dotO: d => d.arch === mine ? 1 : 0.35, stagger: 'spiral', cap: 'The six kinds of chai people' };
    },
    final() {
      const B = box(), mine = archOf(you()), cx = B.l + B.w / 2, cy = B.t + B.h / 2;
      const R0 = Math.min(B.w, B.h) / 2 - 4, r = mobile ? 2.6 : 4;
      const order = R.slice().sort((a, b) => (a.arch === mine) - (b.arch === mine) || a.t - b.t);
      const pos = {};
      order.forEach((d, j) => {
        const a = j / N * Math.PI * 2 - Math.PI / 2, ring = j % 3;
        pos[d.i] = { x: cx + (R0 - ring * (r * 2.4)) * Math.cos(a), y: cy + (R0 - ring * (r * 2.4)) * Math.sin(a), r };
      });
      return { pos, dotO: d => d.arch === mine ? 1 : 0.3, final: true, spin: [cx, cy], stagger: 'order', order: Object.fromEntries(order.map((d, j) => [d.i, j])), cap: '' };
    }
  };
  function hideDots() { const B = box(), pos = {}; R.forEach(d => { pos[d.i] = { x: B.l + B.w / 2, y: B.t + B.h / 2, r: 0 }; }); return pos; }

  // ---------- Drawing ----------
  const defs = svg.append('defs');
  const grad = defs.append('linearGradient').attr('id', 'gShade');
  RAMP.forEach((c, i) => grad.append('stop').attr('offset', i / (RAMP.length - 1)).attr('stop-color', c));

  // Every reader is drawn as the vessel they drink from
  const dots = gDots.selectAll('g.dot').data(R, d => d.i).join('g').attr('class', 'dot').attr('transform', 'translate(0,0) scale(0.001)');
  const glyphs = dots.append('path').attr('class', 'bob').style('animation-delay', d => (-(d.i * 37) % 3000) + 'ms').attr('d', d => ART.GLYPH[d.vessel])
    .attr('vector-effect', 'non-scaling-stroke').attr('stroke-width', 0.7).attr('stroke-linejoin', 'round').attr('fill', NEUTRAL);
  const youRing = gYou.append('circle').attr('class', 'pulse').attr('fill', 'none').attr('stroke', 'var(--red)').attr('stroke-width', 1.5).attr('opacity', 0);
  const gFx = svg.append('g').attr('class', 'fx');
  const youDot = gYou.append('path').attr('vector-effect', 'non-scaling-stroke').attr('stroke', 'var(--red)').attr('stroke-width', 2.4).attr('stroke-linejoin', 'round').attr('fill', '#fff').attr('transform', 'translate(0,0) scale(0.001)');
  const tf = (x, y, r) => `translate(${x},${y}) scale(${Math.max(0.001, r * 2.15)})`;
  const youLab = gYou.append('text').attr('class', 'lab you').attr('text-anchor', 'start').attr('opacity', 0).text('YOU');
  const ghost = gYou.append('circle').attr('fill', 'none').attr('stroke', 'var(--red)').attr('stroke-dasharray', '2 2').attr('opacity', 0);
  const ghostArrow = gYou.append('path').attr('fill', 'none').attr('stroke', 'var(--red)').attr('stroke-width', 1.2).attr('opacity', 0).attr('marker-end', 'url(#arr)');
  defs.append('marker').attr('id', 'arr').attr('viewBox', '0 0 8 8').attr('refX', 6).attr('refY', 4).attr('markerWidth', 7).attr('markerHeight', 7).attr('orient', 'auto')
    .append('path').attr('d', 'M0 0 L8 4 L0 8 z').attr('fill', 'var(--red)');

  const COLOUR_FROM = ['yourcup', 'teaType', 'shade', 'shadeBoil', 'boils', 'cups', 'where', 'spiceShare', 'matrix', 'map', 'brew', 'vessel', 'arch', 'final'];
  let stepIdx = 0;
  const ORDER = [...document.querySelectorAll('.step')].map(s => s.dataset.scene);

  // The chart takes whatever room the current card leaves above it
  function fitChart() {
    const card = cards[stepIdx], st = $('stage');
    const ch = card ? card.offsetHeight : 0, gap = innerWidth <= 860 ? 18 : 28, bottom = innerHeight * (innerWidth <= 860 ? 0.02 : 0.035);
    $('chart').style.height = Math.max(innerHeight * 0.42, st.clientHeight - ch - gap - bottom) + 'px';
  }
  const RND = R.map(() => Math.random());
  let prevHadYou = false;
  function render(animate) {
    fitChart(); size();
    const reached = stepIdx >= ORDER.indexOf('teaType');
    colourOn = COLOUR_FROM.includes(scene) || reached;
    const sc = SCENES[scene]();
    const dur = animate ? 1000 : 0;
    const T = () => d3.transition().duration(dur).ease(d3.easeCubicInOut);
    const B = box();
    // Each scene moves its cups in its own rhythm: pouring up from the bottom, sweeping across, or spiralling in order
    const stg = sc.stagger || 'fill';
    const delayOf = d => {
      if (!animate) return 0;
      const p = sc.pos[d.i];
      switch (stg) {
        case 'sweep': return (p.x - B.l) / B.w * 650 + RND[d.i] * 80;
        case 'order': case 'spiral': return ((sc.order ? sc.order[d.i] : d.i) / N) * 800;
        case 'rows': return (p.y - B.t) / B.h * 500 + (p.x - B.l) / B.w * 150;
        case 'random': return RND[d.i] * 700;
        default: return (B.b - p.y) / B.h * 650 + RND[d.i] * 120;
      }
    };
    const ease = stg === 'fill' || stg === 'spiral' ? d3.easeBackOut.overshoot(1.3) : d3.easeCubicInOut;

    $('cap').textContent = sc.cap || '';
    svg.classed('float', !!sc.float);
    dots.transition().duration(dur).ease(ease).delay(delayOf)
      .attr('transform', d => { const p = sc.pos[d.i]; return tf(p.x, p.y, p.r); })
      .attr('opacity', d => sc.dotO ? sc.dotO(d) : 1);
    glyphs.transition().duration(dur).delay(d => animate ? delayOf(d) + 150 : 0)
      .attr('fill', d => colourOn ? d.hex : NEUTRAL).attr('stroke', d => d3.color(colourOn ? d.hex : NEUTRAL).darker(1.1));
    // The ring of cups turns slowly around your cup, and around your card at the end
    gDots.classed('spin', !!sc.spin).style('transform-origin', sc.spin ? `${sc.spin[0]}px ${sc.spin[1]}px` : null);
    ambient(sc, animate);

    // Your dot
    const yp = sc.youPos;
    const yFill = colourOn && (youHas('tea') || U.milk != null) ? (yp && yp.fill) || rampAt(youT(false)) : '#fff';
    if (yp) {
      // Your cup drops in from above the first time it appears in a chart, then pulses so you can find it
      if (!prevHadYou && animate) youDot.attr('transform', tf(yp.x, yp.y - 90, yp.r)).attr('opacity', 0);
      youDot.attr('d', ART.GLYPH[U.vessel || 'glass']).transition().duration(animate ? 1100 : 0).delay(animate ? 450 : 0).ease(prevHadYou ? d3.easeCubicInOut : d3.easeBounceOut)
        .attr('transform', tf(yp.x, yp.y, yp.r)).attr('fill', yFill).attr('opacity', 1);
      youRing.attr('cx', yp.x).attr('cy', yp.y).attr('r', yp.r * 1.5).transition(T()).delay(animate ? 900 : 0).attr('opacity', yp.noLab ? 0 : 1);
      youLab.transition(T()).attr('x', yp.x + yp.r + 5).attr('y', yp.y + 4).attr('opacity', yp.noLab ? 0 : 1);
    } else {
      youDot.transition(T()).attr('opacity', 0);
      youLab.transition(T()).attr('opacity', 0);
      youRing.transition(T()).attr('opacity', 0);
    }
    if (sc.ghost && yp) {
      ghost.attr('cx', sc.ghost.x).attr('cy', sc.ghost.y).attr('r', sc.ghost.r).transition(T()).attr('opacity', 0.8);
      const dx = yp.x - sc.ghost.x, mx = (sc.ghost.x + yp.x) / 2, my = Math.min(sc.ghost.y, yp.y) - 30;
      ghostArrow.attr('d', `M${sc.ghost.x + Math.sign(dx) * (sc.ghost.r + 2)} ${sc.ghost.y - sc.ghost.r - 2} Q${mx} ${my} ${yp.x - Math.sign(dx) * 2} ${yp.y - yp.r - 3}`).transition(T()).attr('opacity', 0.9);
    } else { ghost.transition(T()).attr('opacity', 0); ghostArrow.transition(T()).attr('opacity', 0); }
    prevHadYou = !!yp;
    // Remember where your dot sat before you said how you boil it
    if (scene === 'shade' && yp) prevYou = { x: yp.x, y: yp.y, r: yp.r };

    // Labels
    gLab.selectAll('text').data(sc.labels || [], d => d.id).join(
      e => e.append('text').attr('opacity', 0).attr('x', d => d.x).attr('y', d => d.y),
      u => u, x => x.transition(T()).attr('opacity', 0).remove()
    ).attr('class', d => d.cls).attr('text-anchor', d => d.anchor).each(function (d) { if (typeof d.text !== 'number') this.textContent = d.text; })
      .transition(T()).delay(animate ? 300 : 0).attr('x', d => d.x).attr('y', d => d.y).attr('opacity', 1)
      .textTween(function (d) { if (typeof d.text !== 'number') return null; const i = d3.interpolateRound(+this.textContent || 0, d.text); return t => i(t); });

    drawBack(sc.back || [], T);
    showFinal(!!sc.final);
    // Your cup: poured big in the middle once, then kept in the corner
    const bc = $('bigcup');
    if (sc.bigcup) { const hasCol = youHas('tea') || U.milk != null; bc.innerHTML = ART.bigVessel({ id: 'b', vessel: U.vessel || 'glass', hex: hasCol ? rampAt(youT(true)) : null, milk: U.milk, spices: U.spices }); }
    bc.classList.toggle('on', !!sc.bigcup);
    $('mine').classList.toggle('on', stepIdx > ORDER.indexOf('yourcup') && !sc.final);
  }

  // Things that keep moving while a scene is on screen
  let fxTimer = null;
  function ambient(sc, animate) {
    if (fxTimer) { fxTimer.stop(); fxTimer = null; }
    gFx.selectAll('*').remove();
    const B = box();
    if (sc.bubbles && sc.cols) {
      // Bubbles rise off every stack; the more boils, the more they bubble
      const rate = { 0: 0, 1: 0.05, 2: 0.09, 3: 0.14, 4: 0.2 };
      let bub = [], id = 0;
      fxTimer = d3.timer(() => {
        sc.cols.forEach(c => {
          const k = scene === 'boils' ? rate[c.k] : (sc.youPos && Math.abs(c.x - sc.youPos.x) < 2 ? 0.25 : 0);
          if (Math.random() < k) bub.push({ id: id++, x: c.x + (Math.random() - 0.5) * c.w * 0.8, y: c.top - 4, r: 1.5 + Math.random() * 3, v: 0.4 + Math.random() * 0.6, life: 60 + Math.random() * 50 });
        });
        bub.forEach(b => { b.y -= b.v; b.x += Math.sin(b.y / 6) * 0.25; b.life--; });
        bub = bub.filter(b => b.life > 0 && b.y > B.t - 20);
        gFx.selectAll('circle').data(bub, b => b.id).join(e => e.append('circle').attr('fill', 'none').attr('stroke', '#C8423A').attr('stroke-width', 1.1))
          .attr('cx', b => b.x).attr('cy', b => b.y).attr('r', b => b.r).attr('opacity', b => Math.min(1, b.life / 30) * 0.7);
      });
    }
  }
  // A shower of little cups when your archetype is revealed
  function confetti() {
    const el = $('final'), cr = $('chart').getBoundingClientRect(), fr = el.getBoundingClientRect();
    const cx = fr.left - cr.left + fr.width / 2, cy = fr.top - cr.top + 30;
    const cols = [CH.you.c, '#F3A712', '#2E86AB', '#5B8E7D', rampAt(0.3), rampAt(0.55), '#E4572E'], kinds = Object.keys(ART.GLYPH);
    let parts = d3.range(46).map(i => ({ i, x: cx, y: cy, vx: (Math.random() - 0.5) * 9, vy: -4 - Math.random() * 7, r: Math.random() * 6, s: 6 + Math.random() * 7, k: kinds[i % 4], c: cols[i % cols.length], life: 120 }));
    const g = svg.append('g').attr('class', 'confetti');
    const t = d3.timer(() => {
      parts.forEach(p => { p.vy += 0.22; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += p.vx * 0.04; p.life--; });
      g.selectAll('path').data(parts, p => p.i).join(e => e.append('path').attr('d', p => ART.GLYPH[p.k]).attr('fill', p => p.c).attr('stroke', '#241A11').attr('stroke-width', 0.6).attr('vector-effect', 'non-scaling-stroke'))
        .attr('transform', p => `translate(${p.x},${p.y}) rotate(${p.r * 40}) scale(${p.s})`).attr('opacity', p => Math.min(1, p.life / 40));
      if (parts.every(p => p.life <= 0)) { t.stop(); g.remove(); }
    });
  }

  function drawBack(items, T) {
    const want = new Set(items.map(b => b.type));
    gBack.selectAll('g.bk').filter(function () { return !want.has(this.dataset.type); }).transition(T()).attr('opacity', 0).remove();
    gFront.selectAll('g.bk').filter(function () { return !want.has(this.dataset.type); }).transition(T()).attr('opacity', 0).remove();
    items.forEach(b => {
      const layer = b.type === 'cityspice' || b.type === 'matrix' || b.type === 'dial' ? gFront : gBack;
      let g = layer.select(`g.bk[data-type="${b.type}"]`);
      const fresh = g.empty();
      if (fresh) g = layer.append('g').attr('class', 'bk').attr('data-type', b.type).attr('opacity', 0);
      g.selectAll('*').remove();
      DRAW[b.type](g, b, fresh);
      g.transition(T()).delay(fresh && b.type !== 'grad' ? 300 : 0).attr('opacity', 1);
    });
  }

  const DRAW = {
    pulses(g) {
      const { pr } = mapProj(false);
      Object.entries(CITY).forEach(([c, ll]) => {
        const n = count(r => r.city === c); if (n < 7) return;
        const [x, y] = pr(ll);
        [0, 1].forEach(k => g.append('circle').attr('class', 'citypulse').style('animation-delay', `${k * 1.2 + Object.keys(CITY).indexOf(c) * 0.3}s`)
          .attr('cx', x).attr('cy', y).attr('r', 6 + Math.sqrt(n) * 2.2).attr('fill', 'none').attr('stroke', CH.place.c).attr('stroke-width', 1.5));
      });
    },
    dial(g) {
      // A kitchen timer winds round to five minutes, where most people stop
      const B = box(), R0 = mobile ? 26 : 38, cx = B.r - R0 - 6, cy = B.t + R0 + 4;
      g.append('circle').attr('cx', cx).attr('cy', cy).attr('r', R0).attr('fill', '#fff').attr('stroke', '#241A11').attr('stroke-width', 2);
      d3.range(10).forEach(k => { const a = k / 10 * Math.PI * 2 - Math.PI / 2; g.append('line').attr('x1', cx + Math.cos(a) * R0 * 0.8).attr('y1', cy + Math.sin(a) * R0 * 0.8).attr('x2', cx + Math.cos(a) * R0 * 0.92).attr('y2', cy + Math.sin(a) * R0 * 0.92).attr('stroke', '#8A7A66'); });
      const arc = d3.arc().innerRadius(0).outerRadius(R0 * 0.74).startAngle(0);
      g.append('path').attr('transform', `translate(${cx},${cy})`).attr('fill', CH.brew.c).attr('opacity', 0.8)
        .transition().delay(500).duration(1800).ease(d3.easeCubicInOut).attrTween('d', () => t => arc({ endAngle: t * Math.PI }));
      const hand = g.append('line').attr('x1', cx).attr('y1', cy).attr('x2', cx).attr('y2', cy - R0 * 0.8).attr('stroke', '#241A11').attr('stroke-width', 2).attr('stroke-linecap', 'round');
      hand.transition().delay(500).duration(1800).ease(d3.easeCubicInOut).attrTween('transform', () => t => `rotate(${t * 180} ${cx} ${cy})`);
      g.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 3).attr('fill', '#241A11');
      g.append('text').attr('class', 'lab hi').attr('x', cx).attr('y', cy + R0 + 16).attr('text-anchor', 'middle').text('5 minutes');
    },
    grad(g, b) { g.append('rect').attr('x', b.x).attr('y', b.y).attr('width', b.w).attr('height', b.h).attr('rx', 4).attr('fill', 'url(#gShade)'); },
    map(g, b) { const { pr } = mapProj(b.narrow); g.append('path').attr('class', 'india').attr('d', d3.geoPath(pr)(window.INDIA_GEO)); },
    cityspice(g) {
      const { pr, B } = mapProj(true);
      const SP = ['ginger', 'cardamom', 'tulsi', 'lemongrass'], CITIES = ['Delhi NCR', 'Mumbai', 'Hyderabad', 'Bengaluru', 'Chennai'];
      // Where each city's little table sits relative to the city
      const OFF = mobile ? { 'Delhi NCR': [8, -40], Mumbai: [-112, -20], Hyderabad: [10, -46], Bengaluru: [-112, 4], Chennai: [12, 0] }
        : { 'Delhi NCR': [14, -50], Mumbai: [-150, -30], Hyderabad: [16, -56], Bengaluru: [-150, 6], Chennai: [18, 4] };
      const bw = mobile ? 34 : 56, lw = mobile ? 66 : 72, rh = mobile ? 11.5 : 14, fs = mobile ? 10 : 11.5;
      CITIES.forEach(c => {
        const rs = R.filter(r => r.city === c), n = rs.length, [px, py] = pr(CITY[c]), [ox, oy] = OFF[c];
        // On a phone the tables stack in a column beside the map, north to south
        const x = mobile ? B.r - (lw + bw + 34) : px + ox, y = mobile ? B.t + 10 + CITIES.indexOf(c) * (rh * 5 + 14) : py + oy;
        const t = g.append('g').attr('transform', `translate(${x},${y})`);
        t.append('rect').attr('x', -6).attr('y', -rh - 2).attr('width', lw + bw + 40).attr('height', rh * (SP.length + 1) + 10).attr('rx', 4).attr('fill', 'var(--card)').attr('stroke', 'var(--line)');
        t.append('text').attr('class', 'lab hi').style('font-size', (fs + 1) + 'px').attr('y', 0).text(`${c === 'Delhi NCR' ? 'Delhi' : c}`).append('tspan').attr('class', 'lab n').style('font-size', (fs) + 'px').text(`  ${n} readers`);
        const lead = { 'Delhi NCR': ['cardamom', 'tulsi'], Mumbai: ['lemongrass'] }[c] || [];
        SP.forEach((s, k) => {
          const p = rs.filter(r => r.extras.includes(s)).length / n, yy = rh * (k + 1) + 2;
          const on = s === 'ginger' || lead.includes(s);
          t.append('text').attr('class', 'lab').style('font-size', (fs) + 'px').attr('y', yy).style('fill', on ? 'var(--ink)' : 'var(--muted)').text(s);
          t.append('rect').attr('x', lw).attr('y', yy - rh * 0.62).attr('height', rh * 0.6).attr('width', 0).attr('fill', on ? 'var(--red)' : '#C9B79B')
            .transition().delay(400 + CITIES.indexOf(c) * 120 + k * 60).duration(800).ease(d3.easeCubicOut).attr('width', Math.max(1, p * bw));
          t.append('text').attr('class', 'lab n').style('font-size', (fs - 0.5) + 'px').attr('x', lw + p * bw + 4).attr('y', yy).text(Math.round(p * 100) + '%');
        });
      });
    },
    matrix(g) {
      const B = box(), SP = ['ginger', 'cardamom', 'clove', 'cinnamon', 'pepper', 'tulsi', 'masala', 'mint'];
      const n = SP.length, lab = mobile ? 66 : 96;
      const cell = Math.min((B.w - lab) / n, (B.h - (mobile ? 118 : 120)) / n), x0 = B.l + (B.w - lab - cell * n) / 2 + lab, y0 = B.t + 10;
      const c = (a, b) => count(r => r.extras.includes(a) && r.extras.includes(b));
      const maxPair = c('ginger', 'cardamom'), mine = new Set(U.spices || []);
      const rr = v => Math.sqrt(v / count(r => r.extras.includes('ginger'))) * cell * 0.48;
      SP.forEach((a, i) => {
        g.append('text').attr('class', 'lab' + (a === 'ginger' ? ' hi' : '')).attr('x', x0 - 10).attr('y', y0 + cell * (i + 0.5) + 4).attr('text-anchor', 'end').style('font-size', (mobile ? 11 : 13) + 'px')
          .attr('fill', mine.has(a) ? 'var(--red)' : null).text(LBL.spice[a] === 'chai masala' ? 'masala' : LBL.spice[a] === 'black pepper' ? 'pepper' : LBL.spice[a]);
        for (let j = 0; j <= i; j++) {
          const b = SP[j], v = c(a, b), cx = x0 + cell * (j + 0.5), cy = y0 + cell * (i + 0.5);
          const key = (a === 'cardamom' && b === 'ginger') || (i === j && a === 'ginger');
          const yours = mine.has(a) && mine.has(b);
          g.append('rect').attr('x', cx - cell / 2 + 1).attr('y', cy - cell / 2 + 1).attr('width', cell - 2).attr('height', cell - 2).attr('fill', 'none').attr('stroke', yours ? 'var(--red)' : 'var(--line)').attr('stroke-width', yours ? 1.4 : 0.6).attr('stroke-dasharray', yours ? null : '2 2');
          g.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 0).transition().delay(300 + (i + j) * 70).duration(700).ease(d3.easeBackOut.overshoot(1.6)).attr('r', Math.max(1.2, rr(v))).selection()
            .attr('fill', i === j ? 'none' : key ? 'var(--red)' : '#8A5A35').attr('fill-opacity', i === j ? null : key ? 0.9 : 0.55 + 0.4 * v / maxPair)
            .attr('stroke', i === j ? (a === 'ginger' ? 'var(--red)' : '#8A5A35') : null).attr('stroke-width', i === j ? 1.5 : null);
          if (rr(v) > (mobile ? 9 : 12) || (key && i !== j)) g.append('text').attr('class', 'lab').attr('x', cx).attr('y', cy + 4).attr('text-anchor', 'middle').style('font-size', (mobile ? 10 : 12) + 'px')
            .style('fill', i === j ? 'var(--ink)' : '#fff').text(v);
        }
      });
      // Column labels along the bottom, so each pair can be read off both ways
      const short = a => LBL.spice[a] === 'chai masala' ? 'masala' : LBL.spice[a] === 'black pepper' ? 'pepper' : LBL.spice[a];
      SP.forEach((a, j) => {
        const cx = x0 + cell * (j + 0.5), y = y0 + cell * n + 12;
        g.append('text').attr('class', 'lab' + (a === 'ginger' ? ' hi' : '')).attr('text-anchor', 'end').style('font-size', (mobile ? 11 : 13) + 'px')
          .style('fill', mine.has(a) ? 'var(--red)' : null).attr('transform', `translate(${cx + 4},${y}) rotate(-40)`).text(short(a));
      });
      const ly = y0 + cell * n + (mobile ? 64 : 74);
      const lx = x0 - (mobile ? 60 : 90);
      g.append('text').attr('class', 'lab n').attr('x', lx).attr('y', ly).text('Ring: readers who use that spice.');
      g.append('text').attr('class', 'lab n').attr('x', lx).attr('y', ly + 15).text('Filled: readers who use both.');
      if (mine.size) g.append('text').attr('class', 'lab n').attr('x', lx).attr('y', ly + 30).style('fill', 'var(--red)').text('Red boxes: pairs in your pan.');
    }
  };

  // ---------- The final card ----------
  function showFinal(on) {
    const el = $('final');
    if (on) {
      const o = you(), k = archOf(o), A = ARCH[k], n = count(r => r.arch === k), t = youT(false);
      const guessed = Object.keys(U).filter(x => U[x] == null && x !== 'tea' && x !== 'amt').length + (youHas('tea') ? 0 : 1);
      // Your own card, in the same design as the readers' cards at the top
      const h = Math.min($('chart').clientHeight * 0.9, (W - 24) * 1.25);
      el.classList.add('poster');
      el.innerHTML = `<div class="rcard on" style="height:${h}px;width:${h * 0.8}px">${myCard()}</div>`;
      const was = el.classList.contains('on');
      el.hidden = false; requestAnimationFrame(() => el.classList.add('on'));
      if (!was) setTimeout(confetti, 450);
    } else {
      el.classList.remove('on');
      clearTimeout(el._t); el._t = setTimeout(() => { if (!el.classList.contains('on')) el.hidden = true; }, 600);
    }
  }

  // ---------- Scroll ----------
  const sections = [...document.querySelectorAll('.scrolly')];
  function showCard(i) { cards.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('past', k < i); c.inert = k !== i; }); }
  function onScroll() {
    // Which part of the story is on screen, and which step of it
    let si = 0;
    sections.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * 0.7) si = k; });
    const g = sections[si].querySelector('.graphic');
    if ($('stage').parentNode !== g) g.appendChild($('stage'));
    let i = 0;
    steps.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * 0.55) i = k; });
    const own = steps.filter(s => s.closest('.scrolly') === sections[si]);
    if (!own.includes(steps[i])) i = steps.indexOf(own[0]);
    const sc = steps[i].dataset.scene;
    if (sc !== scene || i !== stepIdx) {
      const was = scene; stepIdx = i; scene = sc;
      showCard(i);
      document.body.style.setProperty('--bg', CH[steps[i].dataset.ch].bg);
      if (sc !== was) { render(true); refreshText(); }
      else { const h = $('chart').offsetHeight; fitChart(); if (Math.abs($('chart').offsetHeight - h) > 12) render(true); $('mine').classList.toggle('on', stepIdx > ORDER.indexOf('yourcup') && sc !== 'final'); }
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { render(false); }, 120); });

  // ---------- Cards ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const placeOf = r => { const t = (r.town || '').trim(); return t && !/^(usa|up)$/i.test(t) ? t.charAt(0).toUpperCase() + t.slice(1) : r.city && r.city !== 'Elsewhere in India' ? r.city : ''; };
  const MILKF = ['No milk', 'A splash', 'A quarter', 'Half', 'Mostly milk', 'All milk'];
  const BOILF_L = ['No boil', 'Once', 'Twice', '3+ times', 'Simmer'];
  const TEA_L = { ctc: 'CTC', leaf: 'loose leaf', assam: 'Assam', darjeeling: 'Darjeeling', dust: 'tea dust', bag: 'tea bag', green: 'green tea', nilgiri: 'Nilgiri', unsure: 'tea' };
  const SWEET_K = { sugar1: 'sugar', sugar2: 'sugar2', sugar3: 'sugar3', jaggery: 'jaggery', honey: 'honey' };
  const SWEET_L = { sugar: 'a little sugar', sugar2: '1 tsp sugar', sugar3: '2+ tsp sugar', jaggery: 'jaggery', honey: 'honey' };
  function cardFrom(o) {
    // o: { milk, tea, amt, boils, sweet, extras, vessel, t, arch }
    const items = [], labels = { milk: 'milk', water: 'water' };
    if (o.milk == null || o.milk < 4) items.push('water');
    if (o.milk > 0) items.push('milk');
    items.push('ctc'); labels.ctc = (o.amt != null && o.amt <= 4 ? ['<½', '½', '1', '1½', '2+'][o.amt] + ' tsp ' : '') + (TEA_L[o.tea] || 'tea');
    const sk = SWEET_K[o.sweet]; if (sk) { items.push(sk); labels[sk] = SWEET_L[sk]; }
    (o.extras || []).forEach(k => { items.push(k); labels[k] = LBL.spice[k] || k; });
    if (items.length > 8 && items[0] === 'water') items.shift();
    return {
      vessel: o.vessel || 'glass', hex: rampAt(o.t), milky: o.milk >= 2, floats: o.extras || [], items, labels, arch: o.arch, archName: ARCH[o.arch].name,
      facts: [['Milk', o.milk == null ? '—' : MILKF[o.milk]], ['Tea', TEA_L[o.tea] || 'Tea'], ['Boils', o.boils == null ? '—' : BOILF_L[o.boils]], ['Shade', shadeName(o.t)]]
    };
  }
  function readerCard(r, quote, no) {
    const raw = RAW[r.i];
    return CARDS.card({ ...cardFrom({ ...r, sweet: raw.sweet }), no, total: N, name: raw.name || 'Chai', place: [placeOf(raw), raw.age].filter(Boolean).join(' · '), quote: quote != null ? quote : (raw.quote || '') });
  }
  // A name for your chai, from what you put in it
  function myName() {
    const ex = U.spices || [];
    return U.milk === 0 ? 'Kaali chai' : U.milk >= 4 ? 'Doodh patti' : ex.length >= 3 ? 'Masala chai' : U.boils >= 3 ? 'Kadak chai' : ex.includes('ginger') ? 'Adrak chai' : U.vessel === 'glass' ? 'Cutting chai' : 'Chai';
  }
  function myCard() {
    const o = { ...you(), t: youT(false), arch: archOf(you()), sweet: null }, k = o.arch;
    return CARDS.card({ ...cardFrom(o), you: true, name: myName(), place: `${count(r => r.arch === k)} of our ${N} readers are ${ARCH[k].name.replace('The ', '')}s too`, quote: ARCH[k].blurb });
  }
  function closest() {
    const o = you(), t = youT(false), ex = new Set(o.extras);
    const d = r => Math.abs((r.milk == null ? 3 : r.milk) - (o.milk == null ? 3 : o.milk)) * 1.2 + Math.abs(r.t - t) * 6 + Math.abs((r.boils == null ? 1 : r.boils) - (o.boils == null ? 1 : o.boils)) * 0.6
      + (r.vessel === (o.vessel || r.vessel) ? 0 : 0.5) + (() => { const u = new Set([...r.extras, ...ex]); return u.size ? 2 * (1 - r.extras.filter(x => ex.has(x)).length / u.size) : 0; })();
    const best = R.slice().sort((a, b) => d(a) - d(b))[0];
    return { r: best, raw: RAW[best.i] };
  }

  // The readers we open with, in their own words (lightly trimmed)
  const DECK = [
    ['d93psp85', 'Chai is just chai!!!'],
    ['2xzrgbe4', 'A cup-saucer is a ritual. Tea in a mug is for bodybuilders.'],
    ['j0mha9ox', 'Let the ginger simmer the longest with the water and sugar so it candies a little bit. Makes the ginger pop.'],
    ['odmp7b66', 'Until the boiling water becomes dark, do not add milk.'],
    ['jzpwu3df', 'Always fresh orthodox Assam, as I am placed in a tea garden where we produce orthodox teas.'],
    ['iu90rrah', 'When I have extra time, I let tea simmer 10 mins or more. Tastes like dessert.'],
    ['yp3fv4jn', 'Add some more fresh tea powder to add the flavour, then strain and have it hot.'],
    ['a444tojo', 'Cardamom goes only at the end, after turning the fire off. That way it leaves a stronger fragrance.'],
    ['cqgqr0kx', 'The chai boils a bit more when it’s with friends or guests. Has to be had in a nice tea cup.'],
    ['8urwlb9p', 'Everybody’s hands, mood and experience have that magic that creates a very specific tea.']
  ].map(([id, q]) => ({ r: R[RAW.findIndex(x => x.id === id)], q })).filter(d => d.r);
  const pile = $('pile'), deckCards = [];
  DECK.forEach((d, k) => {
    const el = document.createElement('div');
    el.className = 'rcard below';
    el.style.setProperty('--r', ((k * 47) % 11 - 5) * 0.9 + 'deg'); el.style.setProperty('--r2', ((k * 31) % 17 - 8) * 2 + 'deg');
    el.innerHTML = readerCard(d.r, d.q, d.r.i + 1);
    el._svg = el.innerHTML; el._r = d.r;
    pile.appendChild(el); deckCards.push(el);
    $('deckSteps').insertAdjacentHTML('beforeend', '<div class="deck-step"></div>');
  });
  let deckTop = -1;
  function deckScroll() {
    const st = [...document.querySelectorAll('.deck-step')];
    let k = 0; st.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.55) k = i; });
    if (k === deckTop) return;
    deckTop = k;
    // Cards already seen lie in a loose pile; the newest sits on top, straight; the rest wait below the screen
    deckCards.forEach((c, i) => {
      const depth = k - i;
      c.classList.toggle('below', i > k); c.classList.toggle('on', i === k); c.classList.toggle('under', depth > 0); c.classList.toggle('gone', depth > 3);
      c.style.zIndex = i;
      c.style.transform = i > k ? '' : depth === 0 ? 'rotate(0deg)' : `translate(${(i % 2 ? 1 : -1) * depth * 14}px, ${-depth * 10}px) rotate(var(--r)) scale(${1 - depth * 0.03})`;
    });
    $('deckN').textContent = `${k + 1} of ${deckCards.length}`;
  }
  addEventListener('scroll', deckScroll, { passive: true });
  $('deckShare').addEventListener('click', async () => {
    const c = deckCards[deckTop] || deckCards[0], raw = RAW[c._r.i], b = $('deckShare');
    b.disabled = true; b.textContent = 'Pouring…';
    const res = await CARDS.share(c._svg, 'chai-card-' + raw.id, `“${raw.name || 'Chai'}”, one of ${N} ways our readers make chai. How do you make yours?`, pageURL()).catch(() => 'failed');
    b.disabled = false; b.textContent = 'Share this card';
    if (res === 'downloaded') toast('Card saved. Share it anywhere.');
  });
  // Swap the top card for any of the 194
  $('deckMore').addEventListener('click', () => {
    const c = deckCards[Math.max(0, deckTop)], used = new Set(deckCards.map(x => x._r.i));
    let r; do { r = R[Math.floor(Math.random() * N)]; } while (used.has(r.i) && used.size < N);
    const raw = RAW[r.i], q = (raw.quote || '').length > 20 && (raw.quote || '').length < 170 ? raw.quote.charAt(0).toUpperCase() + raw.quote.slice(1) : '';
    c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip');
    setTimeout(() => { c.innerHTML = readerCard(r, q, r.i + 1); c._svg = c.innerHTML; c._r = r; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }, 300);
  });

  // ---------- Sharing ----------
  const pageURL = () => location.origin + location.pathname;
  function shareText() { const A = ARCH[archOf(you())]; return `I’m ${A.name}. What kind of chai person are you?`; }
  function shareURL() { return pageURL() + '?a=' + archOf(you()); }
  function shareLinks() {
    $('shWa').href = 'https://wa.me/?text=' + encodeURIComponent(shareText() + ' ' + shareURL());
    $('shX').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText()) + '&url=' + encodeURIComponent(shareURL());
  }
  $('shNative').addEventListener('click', async () => {
    const b = $('shNative'); b.disabled = true; b.textContent = 'Pouring…';
    const r = await CARDS.share(myCard(), 'my-chai-card', shareText(), shareURL()).catch(() => 'failed');
    b.disabled = false; b.textContent = 'Share my card';
    if (r === 'downloaded') toast('Card saved. Post it and tag a friend.');
  });
  let tt;
  function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }
  $('shCopy').addEventListener('click', () => {
    const done = () => { const t = $('toast'); t.textContent = 'Link copied'; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800); };
    (navigator.clipboard ? navigator.clipboard.writeText(shareURL()) : Promise.reject()).then(done, () => { prompt('Copy this link', shareURL()); });
  });
  // Arrived from a friend's link
  const fa = new URLSearchParams(location.search).get('a');
  if (ARCH[fa]) { $('friend').hidden = false; $('friend').textContent = `Your friend is ${ARCH[fa].name}. Scroll to find out what kind of chai person you are.`; }

  showCard(0); size(); refreshText(); render(false); onScroll(); deckScroll();
  window.__chai = { U, R, render: () => render(false), go: s => { scene = s; render(false); refreshText(); } };
})();
