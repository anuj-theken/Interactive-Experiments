// Story: data, the three charts and their steps, and the reader's own card.
(function () {
  const D = window.CHAI, TOT = D.length;

  window.SPICES = {
    ginger: { hi: 'Adrak', en: 'ginger' }, cardamom: { hi: 'Elaichi', en: 'cardamom' }, clove: { hi: 'Laung', en: 'clove' },
    cinnamon: { hi: 'Dalchini', en: 'cinnamon' }, pepper: { hi: 'Kali mirch', en: 'black pepper' }, tulsi: { hi: 'Tulsi', en: 'holy basil' },
    masala: { hi: 'Chai masala', en: 'ready-made' }, mint: { hi: 'Pudina', en: 'mint' }, lemongrass: { hi: 'Lemongrass', en: 'gavti chaha' },
    saunf: { hi: 'Saunf', en: 'fennel' }, lemon: { hi: 'Nimbu', en: 'lemon' }, saffron: { hi: 'Kesar', en: 'saffron' },
    none: { hi: 'Nothing', en: 'just tea' },
  };
  const SP = window.SPICES;
  const ORDER = ['ginger', 'cardamom', 'clove', 'cinnamon', 'pepper', 'tulsi', 'masala', 'mint', 'lemongrass', 'saunf', 'lemon', 'saffron'];
  const isDesk = matchMedia('(min-width: 900px)').matches;

  const has = (r, k) => (k === 'none' ? !r.extras.length : r.extras.includes(k));
  const count = (rows, k) => rows.filter(r => has(r, k)).length;
  const co = (a, b) => D.filter(r => r.extras.includes(a) && r.extras.includes(b)).length;
  const item = (k, n, of) => ({
    key: k, v: Math.max(n, 0.6), n, of,
    tip: `<b>${SP[k].hi}</b> <i>${SP[k].en}</i><br>${n} of ${of} people${of ? ` · ${Math.round(100 * n / of)}%` : ''}`,
  });
  const keys = (pre, ks) => new Set(ks.map(k => pre + k));

  // ---------- 1. the strainer ----------
  const allItems = [...ORDER, 'none'].map(k => item(k, count(D, k), TOT));
  const cup = focus => ({ strainer: 'all', clusters: [{ id: 'all', x: -0.11, y: -0.11, R: 0.78, items: allItems }], pct: true, focus: focus ? keys('all:', focus) : null });
  const CUP = { cup: cup(), ginger: cup(['ginger']), none: cup(['none']) };

  // ---------- 2. who travels with whom ----------
  const POS = {
    ginger: [-0.37, 0.02], cardamom: [0.37, -0.06], cinnamon: [0.6, -0.6], clove: [0.64, 0.52], pepper: [-0.62, -0.58], tulsi: [-0.62, 0.56],
    mint: [-0.25, -0.86], lemongrass: [0.12, -0.88], masala: [-0.9, 0.02], saunf: [0.9, 0.06], lemon: [0.88, -0.3], saffron: [0.2, 0.86],
  };
  const rad = n => Math.max(0.045, 0.31 * Math.sqrt(n / 132));
  const node = k => { const n = count(D, k); return { key: 'n:' + k, spice: k, x: POS[k][0] * 0.88, y: POS[k][1] * 0.86 + 0.03, r: rad(n), meta: item(k, n, TOT) }; };
  const link = (a, b, o = {}) => ({ a: 'n:' + a, b: 'n:' + b, n: co(a, b), ...o });
  const CORE = [['ginger', 'cardamom'], ['cinnamon', 'cardamom'], ['clove', 'cardamom'], ['pepper', 'ginger'], ['tulsi', 'ginger']];
  const ALL_LINKS = [];
  ORDER.forEach((a, i) => ORDER.slice(i + 1).forEach(b => { if (co(a, b) > 0) ALL_LINKS.push([a, b]); }));
  const subsCount = Object.fromEntries(ORDER.map(k => [k, count(D, k) + ' people']));
  const build = (nodes, i, focus) => ({
    outside: true, subs: subsCount,
    circles: nodes.map(node),
    links: CORE.slice(0, i + 1).map(([a, b], j) => link(a, b, { hot: j === i, label: true })),
    focus: keys('n:', focus), normal: keys('n:', nodes),
  });
  const explore = k => {
    const partners = ORDER.filter(o => o !== k && co(k, o) > 0);
    const subs = { [k]: count(D, k) + ' people' };
    partners.forEach(o => { subs[o] = isDesk ? `${co(k, o)} with ${SP[k].hi.toLowerCase()}` : String(co(k, o)); });
    return {
      outside: true, subs, circles: ORDER.map(node),
      links: ALL_LINKS.map(([a, b]) => (a === k || b === k ? link(a, b, { hot: true, label: co(a, b) >= 2 }) : link(a, b, { faint: true }))),
      focus: keys('n:', [k]), normal: keys('n:', partners),
    };
  };
  const NET = {
    pair: build(['ginger', 'cardamom'], 0, ['ginger', 'cardamom']),
    cinnamon: build(['ginger', 'cardamom', 'cinnamon'], 1, ['cinnamon', 'cardamom']),
    clove: build(['ginger', 'cardamom', 'cinnamon', 'clove'], 2, ['clove', 'cardamom']),
    pepper: build(['ginger', 'cardamom', 'cinnamon', 'clove', 'pepper'], 3, ['pepper', 'ginger']),
    tulsi: build(['ginger', 'cardamom', 'cinnamon', 'clove', 'pepper', 'tulsi'], 4, ['tulsi', 'ginger']),
    rest: {
      outside: true, subs: subsCount, circles: ORDER.map(node),
      links: ALL_LINKS.map(([a, b]) => link(a, b, { faint: true })),
      focus: keys('n:', ['mint', 'lemongrass', 'saunf', 'lemon', 'saffron', 'masala']), normal: keys('n:', ORDER),
    },
  };

  // ---------- 3. the map ----------
  const REG = [
    { id: 'Delhi NCR', ll: [77.1, 28.6], side: 'right', towns: ['delhi', 'new delhi', 'noida', 'gurugram', 'ncr'] },
    { id: 'Maharashtra', ll: [74.6, 19.2], side: 'right', towns: ['mumbai', 'bombay', 'pune', 'navi mumbai'] },
    { id: 'Karnataka', ll: [76.2, 14.2], side: 'right', towns: ['bengaluru', 'bangalore', 'hubli', 'udupi', 'mysuru', 'dharwad'] },
    { id: 'Tamil Nadu', ll: [78.6, 10.9], side: 'right', towns: ['chennai', 'madurai', 'coimbatore', 'tamil nadu'] },
  ];
  const CITY = { Bengaluru: 'Karnataka', Mumbai: 'Maharashtra', Pune: 'Maharashtra', 'Delhi NCR': 'Delhi NCR', Chennai: 'Tamil Nadu' };
  const regionOf = r => { const t = (r.town || '').toLowerCase(), g = REG.find(g => g.towns.some(x => t.startsWith(x))); return g ? g.id : CITY[r.city] || null; };
  const K = 0.064, proj = ([lon, lat]) => [(lon - 82.6) * 0.927 * K, -(lat - 22.4) * K];
  const mapPaths = [];
  (window.INDIA_GEO.features || []).forEach(f => {
    const g = f.geometry; (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).forEach(p => mapPaths.push(p[0].map(proj)));
  });
  const nat = k => count(D, k) / TOT;
  REG.forEach(g => {
    g.rows = D.filter(r => regionOf(r) === g.id); g.n = g.rows.length;
    [g.x, g.y] = proj(g.ll); g.R = 0.05 + 0.1 * Math.sqrt(g.n / 52);
    g.top = ORDER.slice().sort((a, b) => count(g.rows, b) - count(g.rows, a))[0];
    g.local = ORDER.filter(k => k !== 'ginger' && k !== 'cardamom')
      .sort((a, b) => count(g.rows, b) - count(g.rows, a) || count(g.rows, b) / nat(b) - count(g.rows, a) / nat(a))[0];
  });
  for (let it = 0; it < 300; it++) REG.forEach((a, i) => REG.forEach((b, j) => {
    if (j <= i) return;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, min = a.R + b.R + 0.05;
    if (d < min) { const m = (min - d) / 2; a.x -= dx / d * m; a.y -= dy / d * m; b.x += dx / d * m; b.y += dy / d * m; }
  }));
  const mapScene = pick => ({
    map: true, mapPaths,
    markers: REG.map(g => {
      const k = pick(g), n = count(g.rows, k);
      return { id: g.id, x: g.x, y: g.y, R: g.R, frac: n / g.n, side: g.side, title: `${g.id} · ${g.n} asked`, label: `${SP[k].hi} ${Math.round(100 * n / g.n)}%` };
    }),
  });
  const MAP = { top: mapScene(g => g.top), cardamom: mapScene(() => 'cardamom'), local: mapScene(g => g.local), none: mapScene(() => 'none') };

  // ---------- wiring ----------
  const cupViz = new window.Viz(document.getElementById('cupCanvas'), { tip: document.getElementById('cupTip') });
  let netManual = false, netExplore = false, cycle = null, cycleI = 0;
  const netChips = document.getElementById('netChips');
  const pickNet = k => {
    netViz.set(explore(k));
    netChips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  };
  const netViz = new window.Viz(document.getElementById('netCanvas'), {
    tip: document.getElementById('netTip'), scale: isDesk ? 1 : 0.85,
    canPick: () => netExplore,
    onPick: k => { if (!netExplore) return; netManual = true; stopCycle(); pickNet(k); },
  });
  ORDER.forEach(k => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.k = k; b.textContent = SP[k].hi; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => { netManual = true; stopCycle(); pickNet(k); });
    netChips.appendChild(b);
  });
  function stopCycle() { if (cycle) { clearInterval(cycle); cycle = null; } }
  const mapViz = new window.Viz(document.getElementById('mapCanvas'));

  const SECTIONS = {
    cup: { viz: cupViz, scenes: CUP },
    net: {
      viz: netViz, scenes: NET,
      enter(scene) {
        stopCycle();
        // the spice buttons only arrive once the story has been told
        netExplore = scene === 'explore';
        netChips.classList.toggle('show', netExplore);
        if (scene === 'explore') {
          if (netManual) return true;
          if (window.Viz.reduced) { pickNet('ginger'); return true; }
          const run = () => { pickNet(ORDER[cycleI % ORDER.length]); cycleI++; };
          run(); cycle = setInterval(run, 2600);
          return true;
        }
        netManual = false;
        netChips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
      },
    },
    map: { viz: mapViz, scenes: MAP },
  };
  const active = {};
  function go(step) {
    const sec = step.closest('[data-sec]').dataset.sec, s = SECTIONS[sec], scene = step.dataset.scene;
    if (active[sec] === step) return;
    active[sec] = step;
    step.closest('[data-sec]').querySelectorAll('.step').forEach(x => x.classList.toggle('is-active', x === step));
    if (s.enter && s.enter(scene)) return;
    s.viz.set(s.scenes[scene]);
  }
  Object.keys(SECTIONS).forEach(sec => go(document.querySelector(`[data-sec="${sec}"] .step`)));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) go(e.target); }), { rootMargin: '-80% 0px -19% 0px' });
  document.querySelectorAll('.step').forEach(s => io.observe(s));

  // ---------- your card ----------
  const picks = new Set();
  const youViz = new window.Viz(document.getElementById('youCanvas'), { tip: document.getElementById('youTip') });
  const chips = document.getElementById('chips');
  ORDER.forEach(k => {
    const b = document.createElement('button');
    b.className = 'chip'; b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<b>${SP[k].hi}</b><small>${SP[k].en}</small>`;
    b.addEventListener('click', () => { picks.has(k) ? picks.delete(k) : picks.add(k); b.setAttribute('aria-pressed', picks.has(k)); updateYou(); });
    chips.appendChild(b);
  });
  document.getElementById('clearBtn').addEventListener('click', () => { picks.clear(); chips.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', 'false')); updateYou(); });

  // an archetype for how many spices go in, and the ingredients underneath it
  const ARCHETYPES = ['The Purist', 'The Loyalist', 'The Classicist', 'The Tinkerer', 'The Alchemist', 'The Spice Merchant'];
  const archetype = n => (n >= 6 ? 'The Maximalist' : ARCHETYPES[n]);
  function ingredients(ks) {
    if (!ks.length) return 'Just tea, no spices';
    const n = ks.map(k => SP[k].hi);
    return n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
  }
  function stats(ks) {
    const k = ks.length, same = r => r.extras.length === k && ks.every(s => r.extras.includes(s));
    return { fewer: Math.round(100 * D.filter(r => r.extras.length < k).length / TOT), exact: D.filter(same).length };
  }
  const yT = document.getElementById('youTitle'), yS = document.getElementById('youSub'), yL = document.getElementById('youLines');
  let lines = [];
  function updateYou() {
    const ks = ORDER.filter(k => picks.has(k));
    const items = ks.length ? ks.map(k => ({ ...item(k, count(D, k), TOT), v: Math.sqrt(count(D, k)) })) : [item('none', count(D, 'none'), TOT)];
    youViz.set({ strainer: 'you', clusters: [{ id: 'you', x: -0.1, y: -0.1, R: 0.78, items }] });
    const s = stats(ks), n = ks.length;
    yT.textContent = archetype(n);
    yS.textContent = ingredients(ks);
    lines = [!n
      ? ['You keep it pure.', ` So do ${s.exact} of the ${TOT} people we asked.`]
      : [`You use ${n} spice${n > 1 ? 's' : ''}.`, s.fewer > 0 ? ` That's more than ${s.fewer}% of the people we asked.` : ' Most people we asked use at least as many.']];
    yL.innerHTML = lines.map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join('');
  }
  updateYou();

  // ---------- share image ----------
  async function makeImage() {
    await document.fonts.ready;
    const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#121212'; ctx.lineWidth = 3; ctx.strokeRect(36, 36, W - 72, H - 72);
    const ks = ORDER.filter(k => picks.has(k));
    ctx.textAlign = 'center'; ctx.fillStyle = '#121212'; ctx.font = "bold 72px 'Reckless', Georgia, serif";
    let y = 160;
    const tw = (t, maxW, lh) => { const ws = t.split(' '); let line = ''; ws.forEach(w => { const s = line ? line + ' ' + w : w; if (ctx.measureText(s).width > maxW && line) { ctx.fillText(line, W / 2, y); y += lh; line = w; } else line = s; }); ctx.fillText(line, W / 2, y); y += lh; };
    tw(archetype(ks.length), W - 200, 78);
    ctx.font = "italic 32px Georgia, serif"; ctx.fillStyle = '#333';
    y -= 18; tw(ingredients(ks), W - 220, 42);
    const size = Math.max(420, Math.min(780, H - 300 - y)), sc = size / (2 * youViz.S);
    ctx.save(); ctx.translate(W / 2 - (youViz.w / 2) * sc, y + size / 2 - (youViz.h / 2) * sc); ctx.scale(sc, sc);
    const hv = youViz.hover; youViz.hover = null; youViz.paint(ctx); youViz.hover = hv; ctx.restore();
    y += size + 40;
    ctx.font = "30px Georgia, serif"; ctx.fillStyle = '#121212';
    lines.forEach(([a, b]) => { tw(a + b, W - 220, 40); y += 6; });
    ctx.font = "italic 30px Georgia, serif"; ctx.fillStyle = '#121212';
    ctx.fillText('Is it enough? If you like it, it is.', W / 2, H - 92);
    return new Promise(res => cv.toBlob(res, 'image/png'));
  }
  document.getElementById('shareBtn').addEventListener('click', async () => {
    const blob = await makeImage(), file = new File([blob], 'my-chai.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'My chai', text: 'Does your chai have enough spices?' }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-chai.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  const t0 = performance.now();
  (function loop(now) { const t = (now - t0) / 1000; cupViz.tick(t); netViz.tick(t); mapViz.tick(t); youViz.tick(t); requestAnimationFrame(loop); })(t0);
})();
