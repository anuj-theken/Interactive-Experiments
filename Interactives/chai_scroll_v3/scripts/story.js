/* The story: beats, navigation, questions. Words sit on the scene; only charts get a card. */
(function () {
  const X = window.CHAIDATA, S = window.SCENE, CH = window.CHARTS, ME = X.ME;
  const $ = (s) => document.querySelector(s);
  const stage = $('#stage'), props = $('#props'), panel = $('#panel'), viz = $('#viz'), fgEl = $('#fg'), nextBtn = $('#next'), hint = $('#hint');
  const touch = matchMedia('(pointer: coarse)').matches;
  const em = (s) => `<em>${s}</em>`;
  const pct = X.pct;

  /* ---------------- the pan's colour, from what's in it ---------------- */
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  function panState() {
    const tot = ME.water + ME.milkPours;
    const mf = tot ? ME.milkPours / tot : 0;
    let c = mixc([206, 224, 226], [247, 240, 226], mf);
    const nSp = ME.spices.length;
    if (nSp) c = mixc(c, [214, 186, 128], Math.min(0.12 * nSp, 0.35));
    if (ME.tea) {
      const tea = mixc([104, 42, 12], [196, 140, 92], Math.pow(mf, 0.8));
      c = mixc(c, tea, 0.92);
      c = mixc(c, [70, 28, 8], Math.min(ME.boils, 4) * 0.05);
    }
    if (ME.sweet === 'jaggery') c = mixc(c, [150, 80, 30], 0.12);
    return { level: tot ? 0.25 + 0.75 * Math.min(tot / 6, 1) : 0, colour: hex(c) };
  }
  const refreshPan = (dur = 1) => { const p = panState(); S.setLiquid(p.level, p.colour, dur); tint(); };

  /* the kitchen gains its colour one step at a time: grey at the start, full colour with your cup */
  function tint() {
    const steps = [ME.water + ME.milkPours > 0, ME.spices.length > 0 || ME.noSpice, !!ME.tea, !!ME.sweet, ME.boils > 0 || ME.boilDone, !!ME.vessel];
    const b = BEATS[STATE.i];
    const g = b && b.final ? 0 : 1 - steps.filter(Boolean).length / steps.length;
    stage.style.setProperty('--g', g.toFixed(3));
  }

  /* ---------------- beats ---------------- */
  const LIQ = X.liquid;
  const A = X.ageStats;
  const topSpice = X.SPICE_KEYS.slice().sort((a, b) => X.spiceCount[b] - X.spiceCount[a])[0];
  const boilN = X.boilBase.length;
  const oncePct = pct(X.boilCount[1], boilN), simmerPct = pct(X.boilCount[4], boilN);
  let REL = null; // relatives, computed at the end

  const modeL = X.byMilk.indexOf(Math.max(...X.byMilk));
  const spiceRank = X.SPICE_KEYS.slice().sort((a, b) => X.spiceCount[b] - X.spiceCount[a]);
  const BEATS = [
    { cam: 0, big: true, kicker: '194 readers · one pan', head: 'How does India make its chai?',
      body: () => `We asked ${X.N} readers how they make theirs, step by step. Make yours as we go: everything you pick goes into the pan, and at the end you’ll see whose cup comes closest to yours.` },
    { cam: 1.0, q: 'liquid', kicker: 'Your turn · Step 1 of 6', head: 'Milk, water, or both?',
      body: () => `Every chai starts with a pan on the flame. Tap a bottle to pour, and tap again for more.` },
    { cam: 2.1, chart: () => CH.milk(X.milkLevel()), cardTitle: 'How milky readers make it', cardNote: 'Each cup is one reader, in the colour their mix makes. The glass shows the mix: milk is white, water is blue.',
      kicker: 'The base', head: () => { const l = X.milkLevel(); return l === 0 ? 'You’re in the minority.' : l === 5 ? 'You’re a rare one.' : 'Turns out, you’re in the majority.'; },
      body: () => { const l = X.milkLevel(), same = X.byMilk[l], mode = X.MILK_PHRASE[modeL];
        return l === 0 ? `Only ${em(pct(LIQ.water) + '%')} of readers skip milk entirely, so you’re in a small club: ${same} of them make it just like you. Most of the country meets in the middle. ${pct(LIQ.both)}% use both milk and water, and ${mode} is the single most common mix.`
          : l === 5 ? `Only ${em(LIQ.milk + ' readers')} use no water at all. You make it ${LIQ.milk + 1}. Everyone else waters it down: ${pct(LIQ.both)}% use both, and ${mode} is the most common mix.`
          : `${em(pct(LIQ.both) + '%')} of readers use both milk and water, and yours is ${X.MILK_PHRASE[l]}, like ${same} others. The most common mix is ${mode}. At the edges, ${pct(LIQ.water)}% skip milk entirely and just ${LIQ.milk} readers use no water at all.`; } },
    { cam: 3.6, people: 'talk', kicker: 'Who makes it', head: 'Age shows up in the pan.',
      body: () => `Our readers range from their twenties to well past 65, and the young like it milkier: ${em(A[0].milky + '%')} of under-35s make it half milk or more, against ${A[2].milky}% of over-55s. They’re also less fussy about the tea. ${em(A[0].unsure + '%')} of under-35s just use “whatever’s at home”; among over-55s, only ${A[2].unsure}% would say that.` },
    { cam: 5.1, heat: true, q: 'spices', kicker: 'Your turn · Step 2 of 6', head: 'What goes into yours?',
      body: () => `This is the part every family guards. Tap every spice you add, and tap again to fish it out.` },
    { cam: 6.2, heat: true, chart: () => CH.spices(ME.spices), cardTitle: 'Which spices go in together', cardNote: 'Bigger = more readers add it. Thicker line = more often added together. Tap to explore.',
      kicker: 'The spices', head: () => (ME.spices.length === 0 ? 'A purist. Respect.' : ME.spices.includes(topSpice) ? 'Well, that matches: most people add ginger.' : 'Most people add ginger. You don’t.'),
      body: () => {
        const mine = ME.spices.slice().sort().join(',');
        const same = X.D.filter((d) => X.spicesOf(d).join(',') === mine).length;
        const g = pct(X.spiceCount[topSpice]), second = spiceRank[1];
        if (!ME.spices.length) return `${em(pct(X.noSpice) + '%')} of readers add no spices either. Everyone else reaches for ginger first: it’s in ${g}% of pans, usually alongside ${X.spiceName(second).toLowerCase()}.`;
        const mix = same === 0 ? `But no reader adds exactly your mix. ${em('Yours is different.')}` : same === 1 ? `But only ${em('one reader')} adds exactly your mix.` : `${em(same + ' readers')} add exactly your mix.`;
        return `Ginger is in ${em(g + '%')} of pans, and ${X.spiceName(second).toLowerCase()} (${pct(X.spiceCount[second])}%) is its usual partner. ${mix} Only ${pct(X.noSpice)}% of readers add no spices at all.`;
      } },
    { cam: 7.3, heat: true, q: 'tea', kicker: 'Your turn · Step 3 of 6', head: 'Which tea goes in?',
      body: () => `Pick the one you use most.` },
    { cam: 8.4, heat: true, chart: () => CH.teas(ME.tea), cardTitle: 'The tea readers use', cardNote: 'Each leaf is one reader. Some named more than one.',
      kicker: 'The tea', head: () => (ME.tea === 'ctc' ? 'You and half the country: CTC.' : 'CTC is the default.'),
      body: () => (ME.tea === 'unsure'
        ? `${em(pct(X.teaCount.ctc) + '%')} use CTC. You’re with the ${em(pct(X.teaCount.unsure) + '%')} who aren’t sure, and most of them are under 35.`
        : ME.tea === 'ctc' ? `${em(pct(X.teaCount.ctc) + '%')} of readers use those little round granules.`
        : `${em(pct(X.teaCount.ctc) + '%')} use CTC. You’re with the ${em(pct(X.teaCount[ME.tea]) + '%')} who use ${X.teaName(ME.tea).replace(/^(Loose|Tea|Green)/, (m) => m.toLowerCase())}.`)
        + ` Loose leaf comes a distant second at ${pct(X.teaCount.leaf)}%, and named teas like Assam and Darjeeling trail behind.` },
    { cam: 9.5, heat: true, q: 'sweet', kicker: 'Your turn · Step 4 of 6', head: 'How sweet do you take it?',
      body: () => `Pick your spoon.` },
    { cam: 10.6, heat: true, chart: () => CH.sweets(ME.sweet), cardTitle: 'How readers sweeten it', cardNote: 'Each cube is one reader, coloured by what they sweeten with.',
      kicker: 'The sugar', head: () => (ME.sweet === 'none' ? 'You’re with the sugar skippers.' : 'Nearly a third skip the sugar.'),
      body: () => `${ME.sweet === 'none' ? em(pct(X.sweetCount.none) + '%') + ' of readers add nothing.' : `You’re with the ${em(pct(X.sweetCount[ME.sweet]) + '%')} who add ${X.sweetOf(ME.sweet).short}.`} Over-55s skip sugar twice as often as under-35s. Jaggery (${pct(X.sweetCount.jaggery)}%) and honey (${pct(X.sweetCount.honey)}%) are much less common.` },
    { cam: 11.7, heat: true, q: 'boil', kicker: 'Your turn · Step 5 of 6', head: 'How many times do you let it rise?',
      body: () => (ME.boils ? `Boiled ${em(ME.boils + '×')}. Again, or done?` : `Tap “Boil it up” each time. Every household has a view on this.`) },
    { cam: 12.8, heat: true, chart: () => CH.boils(ME.boils), cardTitle: 'How many times readers let it boil up after the milk', cardNote: 'Each flame is one reader.',
      kicker: 'The boil', head: () => (ME.boils === 1 ? 'Once is plenty, for most of us.' : ME.boils === 4 ? 'You’re a simmerer.' : 'Most stop at one.'),
      body: () => `${em(oncePct + '%')} boil it once after the milk. But ${em('1 in ' + Math.round(100 / simmerPct))} let it simmer and simmer, and only ${pct(X.boilCount[0], boilN)}% don’t let it boil at all.${ME.boils !== 1 ? ` You’re with the ${em(pct(X.boilCount[ME.boils], boilN) + '%')} who ${X.BOIL_PHRASE[ME.boils].replace(/^boils it|^lets it|^doesn’t let it/, (m) => ({ 'boils it': 'boil it', 'lets it': 'let it', 'doesn’t let it': 'don’t let it' }[m]))}.` : ''}` },
    { cam: 13.9, q: 'vessel', kicker: 'Your turn · Step 6 of 6', head: 'Strain it into your…',
      body: () => `Pick your vessel.` },
    { cam: 15.1, final: true, big: true, kicker: 'Your chai', head: '', body: '' },
  ];
  const find = (f) => BEATS.findIndex(f);
  const IDX = { people: find((b) => b.people), firstChart: find((b) => b.chart), spices: find((b) => b.q === 'spices'), boil: find((b) => b.q === 'boil'),
    vessel: find((b) => b.q === 'vessel'), fin: BEATS.length - 1, last: -1 };
  const twins = () => X.twinsOf(X.meAsReader());

  /* ---------------- answered? ---------------- */
  const answered = {
    liquid: () => ME.water + ME.milkPours > 0 && STATE.locked.liquid,
    spices: () => STATE.locked.spices,
    tea: () => !!ME.tea, sweet: () => !!ME.sweet, boil: () => ME.boilDone, vessel: () => !!ME.vessel,
  };

  /* ---------------- layout ---------------- */
  const STATE = { i: 0, busy: false, rigState: null, peopleState: null, locked: {}, step: 0, built: false };
  const camPx = (u) => u * STATE.step;

  /* the cups at the end stand on the counter, starting just right of the pan */
  const END = { off: 0, max: 0, geo: null };
  function cupGeo(M) {
    const w = Math.round(Math.max(38, Math.min(M.rigW * 0.17, 58)));
    const gap = Math.round(w * 0.9), rows = 3;
    const W = M.W;
    const x0s = M.portrait ? 24 : PAD() + colW() + 60 + 48;
    const cols = Math.ceil((X.N + 1) / rows);
    return { w, gap, rows, x0s, floorY: M.counterY - Math.round(M.H * 0.035) * 0.2, len: x0s + cols * gap + gap + 40 - W };
  }

  function build() {
    const W = stage.clientWidth;
    STATE.step = Math.max(W * 0.6, 300);
    const camEnd = camPx(BEATS[BEATS.length - 1].cam);
    const M = S.metrics(camEnd);
    END.geo = cupGeo(M);
    END.max = Math.max(0, END.geo.len);
    M.camMax = camEnd + END.max + 40;          // the wall and counter run on past the last cup
    S.buildBG();
    S.buildMid(camPx(BEATS[IDX.people].cam) * 0.62 + W / 2);
    // one stove per step; each sits still on the counter
    S.buildFG([
      { kind: 'tin', x: W / 2 - Math.min(W * 0.2, 260) },
      { kind: 'ginger', x: W / 2 + Math.min(W * 0.16, 220) },
      { kind: 'glasses', x: camPx(BEATS[IDX.firstChart].cam) + W * 1.02 },
      { kind: 'dabba', x: camPx(BEATS[IDX.spices].cam) + W / 2 + Math.min(W * 0.42, 460) },
    ].concat(STATIONS.map((k) => ({ kind: 'stove', x: camPx(BEATS[k].cam) + W / 2 }))));
    if (!STATE.built) S.buildRig(); else S.placeRig();
    STATE.built = true;
    crowdFor = null;
  }

  /* ---------------- caption text (top of the one card) ---------------- */
  function setCaption(b, animate = true, onApply) {
    const val = (v) => (typeof v === 'function' ? v() : v);
    const k = $('#capKicker'), h = $('#capHead'), p = $('#capBody');
    const apply = () => { k.textContent = val(b.kicker); h.innerHTML = val(b.head); p.innerHTML = val(b.body); panel.classList.toggle('plain', !b.big); placePanel(b); onApply && onApply(); };
    gsap.killTweensOf([k, h, p]);
    if (!animate) { apply(); gsap.set([k, h, p], { opacity: 1 }); return Promise.resolve(); }
    return new Promise((res) => {
      gsap.timeline()
        .to([k, h, p], { opacity: 0, duration: 0.12, ease: 'none' })
        .add(() => { apply(); res(); })
        .to([k, h, p], { opacity: 1, duration: 0.35, stagger: 0.05, ease: 'none' });
    });
  }
  const refreshBody = () => { $('#capBody').innerHTML = BEATS[STATE.i].body(); };

  /* ---------------- words + the chart card ---------------- */
  const PAD = () => (S.M().W < 640 ? 18 : 40);
  const isLeft = () => !S.M().portrait;
  const colW = () => Math.min(420, Math.max(300, S.M().W * 0.3));

  /* wide screens: chart beats put the words in a left column and the chart card beside them */
  const isSplit = (b) => !!b.chart && !S.M().portrait && S.M().W >= 1000;
  const splitBox = () => { const W = S.M().W, tw = Math.min(1140, W - 300); return { x: (W - tw) / 2, tw, tc: Math.round(tw * 0.3) }; };

  function placePanel(b) {
    const M = S.M();
    const split = isSplit(b);
    panel.classList.toggle('is-left', !!b.final && isLeft());
    panel.classList.toggle('paper', !!b.final);
    panel.classList.toggle('is-split', split);
    let w, left;
    if (b.final && isLeft()) { w = colW() + 60; left = PAD(); }
    else if (split) { const sb = splitBox(); w = sb.tc; left = sb.x; }
    else { w = Math.min(b.big ? 760 : 620, M.W - 2 * PAD()); left = (M.W - w) / 2; }
    Object.assign(panel.style, { left: left + 'px', width: w + 'px' });
  }

  /* where the chart card goes: beside the words (wide) or under them, down to the pan rim or the people */
  function vizBox(b) {
    const M = S.M(), sr = stage.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    const split = isSplit(b);
    let left, width, top;
    if (split) { const sb = splitBox(); left = sb.x + sb.tc + 36; width = sb.tw - sb.tc - 36; top = pr.top - sr.top; }
    else { width = Math.min(720, M.W - 2 * (M.W < 640 ? 12 : M.portrait ? PAD() : 150)); left = (M.W - width) / 2; top = pr.bottom - sr.top + 16; }
    let bottom = b.people
      ? Math.min(...M.people.map((p) => p.top)) - (b.people === 'talk' ? 70 : 12)
      : M.counterY - Math.round(M.H * 0.035) - 18;
    const minH = M.portrait ? 240 : 270;
    if (bottom - top < minH) bottom = Math.min(M.counterY - 6, top + minH);
    return { left, width, top, height: Math.max(190, bottom - top) };
  }

  function showViz(b) {
    if (!b.chart) return;
    $('#cardTitle').textContent = b.cardTitle || '';
    $('#cardNote').innerHTML = b.cardNote || '';
    gsap.killTweensOf(viz);
    const box = vizBox(b);
    Object.assign(viz.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px', display: 'flex' });
    const chrome = $('#cardTitle').offsetHeight + $('#cardNote').offsetHeight + 40;
    $('#chart').style.height = Math.max(120, box.height - chrome) + 'px';
    CH.show(b.chart());
    STATE.vizAnchor = STATE.anchor; offsets();
    gsap.fromTo(viz, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' });
  }
  function hideViz(instant) {
    gsap.killTweensOf(viz);
    if (instant) { gsap.set(viz, { opacity: 0, display: 'none' }); return; }
    gsap.to(viz, { opacity: 0, duration: 0.12, ease: 'none', onComplete: () => gsap.set(viz, { display: 'none' }) });
  }

  /* a name for your chai, from what went into it: "Kadak Adrak-Elaichi Chai" */
  const SPICE_HI = { ginger: 'Adrak', cardamom: 'Elaichi', clove: 'Laung', cinnamon: 'Dalchini', pepper: 'Kali Mirch', tulsi: 'Tulsi', mint: 'Pudina', masala: 'Masala', lemongrass: 'Lemongrass', saunf: 'Saunf' };
  function chaiName() {
    const l = X.milkLevel();
    const sp = ME.spices.length >= 3 || ME.spices.includes('masala') ? 'Masala' : ME.spices.map((k) => SPICE_HI[k]).join('-');
    const strength = { 2: 'Kadak', 3: 'Extra Kadak', 4: 'Dum' }[ME.boils] || '';
    const sweet = ME.sweet === 'none' ? 'Pheeki' : ME.sweet === 'sugar3' ? 'Meethi' : ME.sweet === 'jaggery' ? 'Gud wali' : '';
    const noun = l === 5 ? 'Doodh Patti' : l === 0 ? 'Kaali Chai' : 'Chai';
    return [strength, sweet, sp, noun].filter(Boolean).join(' ');
  }
  const vesselOf = () => X.VESSELS.find((v) => v.k === ME.vessel) || X.VESSELS[0];
  function twinLine() {
    const r = REL[0].d, t = twins().length;
    return (t ? `${em(t === 1 ? 'One reader makes' : t + ' readers make')} it exactly like you.` : `No one among ${X.N} readers makes it exactly like you.`) +
      ` Your closest is a reader aged ${r.age || 'unknown'}${r.town ? ' in ' + r.town : ''}. Every cup on the counter is a reader’s, nearest to yours first.`;
  }
  function recipeRows() {
    const me = X.meAsReader();
    return [['Base', X.MILK_PHRASE[me.milk] || '—'], ['Tea', ME.tea ? X.teaName(ME.tea) : '—'],
      ['Spices', ME.spices.length ? ME.spices.map(X.spiceName).join(', ') : 'None'], ['Sweet', X.sweetOf(ME.sweet).nm], ['Boil', X.BOILS[ME.boils]]];
  }
  function renderRecipe() {
    const me = X.meAsReader();
    const box = $('#recipe');
    const sp = ME.spices.map((k) => `<span class="rc-chip"><img src="assets/ic/${k}.png" alt="">${X.spiceName(k)}</span>`).join('') || '<span class="rc-chip">None</span>';
    box.innerHTML = `
      <div class="rc-hero">
        <div class="rc-big" aria-hidden="true">${CROWD.cupSVG(ME.vessel, X.cupColour(me.milk), 'you')}</div>
        <div class="rc-id">
          <label class="rc-namebox"><h2 class="rc-name suggested" id="chaiName" contenteditable="true" spellcheck="false" role="textbox" aria-label="Name your chai">${chaiName()}</h2><span class="rc-pen" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg></span></label>
          <p class="rc-edit">Our suggestion. Tap it to give your chai its own name.</p>
        </div>
      </div>
      <div class="rc-lines">
        <p><b>Base</b> ${X.MILK_PHRASE[me.milk] || '—'}</p>
        <p><b>Tea</b> ${ME.tea ? X.teaName(ME.tea) : '—'}</p>
        <p class="rc-sp"><b>Spices</b> ${sp}</p>
        <p><b>Sweet</b> ${X.sweetOf(ME.sweet).nm}</p>
        <p><b>Boil</b> ${X.BOILS[ME.boils]}</p>
      </div>
      <p class="rc-twin">${twinLine()}</p>
      <div class="rc-actions">
        <button type="button" id="share">Share</button>
        <button type="button" id="download" class="line-btn">Download</button>
        <button type="button" id="again" class="ghost-btn">Make another cup</button>
      </div>`;
    const nm = $('#chaiName');
    // the suggested name sits greyed out like a placeholder; it turns to ink once it's yours
    nm.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); nm.blur(); } e.stopPropagation(); });
    nm.addEventListener('focus', () => { if (nm.classList.contains('suggested')) requestAnimationFrame(() => { const r = document.createRange(); r.selectNodeContents(nm); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }); });
    nm.addEventListener('input', () => { nm.classList.remove('suggested'); $('.rc-edit').textContent = 'Press Enter when you\u2019re done.'; });
    nm.addEventListener('blur', () => {
      if (!nm.textContent.trim()) { nm.textContent = chaiName(); nm.classList.add('suggested'); $('.rc-edit').textContent = 'Our suggestion. Tap it to give your chai its own name.'; }
      else if (!nm.classList.contains('suggested')) $('.rc-edit').textContent = 'Tap to rename it.';
    });
    $('.rc-pen').onclick = () => nm.focus();
    $('#share').onclick = share;
    $('#download').onclick = download;
    $('#again').onclick = restart;
  }

  /* your chai as a picture: a paper card with the cup, its name and the recipe */
  async function cardImage() {
    const Wc = 1080, Hc = 1350, c = document.createElement('canvas');
    c.width = Wc; c.height = Hc;
    const g = c.getContext('2d');
    g.fillStyle = '#F8F6F0'; g.fillRect(0, 0, Wc, Hc);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(90,80,70,${Math.random() * 0.05})`; g.fillRect(Math.random() * Wc, Math.random() * Hc, 1.5, 1.5); }
    const me = X.meAsReader();
    const svg = CROWD.cupSVG(ME.vessel, X.cupColour(me.milk), 'you').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="700" ');
    const img = new Image();
    await new Promise((r) => { img.onload = r; img.onerror = r; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    g.fillStyle = 'rgba(60,30,10,.10)'; g.beginPath(); g.ellipse(Wc / 2, 520, 190, 24, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(img, Wc / 2 - 210, 40, 420, 490);
    g.textAlign = 'center';
    g.fillStyle = '#B3361F'; g.font = '800 26px "Archivo Bold", Archivo, Arial'; g.fillText('MY CHAI', Wc / 2, 610);
    g.fillStyle = '#2B1A10'; g.font = 'bold 84px Reckless, Georgia, serif';
    const words = ($('#chaiName') ? $('#chaiName').textContent.trim() : chaiName()).split(/\s+/), lines = [];
    let ln = '';
    words.forEach((w) => { const t = ln ? ln + ' ' + w : w; if (g.measureText(t).width > Wc - 160 && ln) { lines.push(ln); ln = w; } else ln = t; });
    lines.push(ln);
    let y = 700;
    lines.slice(0, 3).forEach((l) => { g.fillText(l, Wc / 2, y); y += 92; });
    y += 20;
    g.strokeStyle = 'rgba(43,26,16,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(140, y); g.lineTo(Wc - 140, y); g.stroke();
    y += 66;
    recipeRows().forEach(([k, v]) => {
      g.textAlign = 'right'; g.fillStyle = '#6B5644'; g.font = '800 24px "Archivo Bold", Archivo, Arial'; g.fillText(k.toUpperCase(), 400, y);
      g.textAlign = 'left'; g.fillStyle = '#2B1A10'; g.font = '34px Archivo, Arial'; g.fillText(v.length > 34 ? v.slice(0, 33) + '…' : v, 430, y);
      y += 56;
    });
    g.textAlign = 'center'; g.fillStyle = '#6B5644'; g.font = 'italic 28px Archivo, Arial';
    g.fillText(twins().length ? `${twins().length} of ${X.N} readers make it like me.` : `None of ${X.N} readers make it like me.`, Wc / 2, Hc - 96);
    g.font = '800 22px "Archivo Bold", Archivo, Arial'; g.fillStyle = '#2B1A10'; g.fillText('HOW DOES INDIA MAKE ITS CHAI?', Wc / 2, Hc - 52);
    return new Promise((r) => c.toBlob(r, 'image/png'));
  }
  const fileName = () => (($('#chaiName') && $('#chaiName').textContent.trim()) || 'my-chai').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';
  async function download() {
    const blob = await cardImage();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = fileName();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* the end: every reader's cup on the counter. Scrolling moves the whole kitchen past them. */
  let crowdFor = null;
  function showCrowd() {
    const M = S.M(), g = END.geo;
    const me = X.meAsReader();
    const key = X.sig(me) + '|' + ME.vessel;
    if (crowdFor !== key) {
      CROWD.build(fgEl, me, REL, { x0: camPx(BEATS[BEATS.length - 1].cam) + g.x0s, gap: g.gap, w: g.w, rows: g.rows, floorY: g.floorY });
      crowdFor = key;
    }
  }
  function hideCrowd() { CROWD.clear(fgEl); crowdFor = null; }


  async function share() {
    const me = X.meAsReader();
    const name = ($('#chaiName') && $('#chaiName').textContent.trim()) || chaiName();
    const text = `My chai is a ${name}: ${X.MILK_PHRASE[me.milk]}, ${ME.tea ? X.teaName(ME.tea) : 'tea'}, ${ME.spices.length ? ME.spices.map(X.spiceName).join(', ').toLowerCase() : 'no spices'}, ${X.sweetOf(ME.sweet).nm.toLowerCase()}, boiled ${X.BOILS[ME.boils].toLowerCase()}. ${twins().length ? `${twins().length} of ${X.N} readers make it like me.` : `None of ${X.N} readers make it like me.`} How do you make yours?`;
    try {
      const file = new File([await cardImage()], fileName(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text, url: location.href });
      else if (navigator.share) await navigator.share({ text, url: location.href });
      else { await navigator.clipboard.writeText(text + ' ' + location.href); $('#share').textContent = 'Copied!'; }
    } catch (e) { /* user cancelled */ }
  }

  /* ---------------- the pan: one stove per step, fixed on the counter ----------------
     Each question has its own stove. The pan sits on the nearest one; it only changes stove while both are off screen. */
  const STATIONS = BEATS.map((b, i) => (b.q ? i : -1)).filter((i) => i >= 0);
  function rigAt(x) {
    const st = STATIONS.map((k) => camPx(BEATS[k].cam));
    let k = 0;
    while (k < st.length - 1 && x > (st[k] + st[k + 1]) / 2) k++;
    return { x: st[k] - x, stove: 0, pan: 0 };
  }
  let lastPanY = null;
  function placeRigAt(x) {
    const r = rigAt(x);
    gsap.set('#rig', { x: r.x });
    if (r.pan !== lastPanY) { gsap.set('#stove', { x: r.stove }); gsap.set('#pan', { y: r.pan }); lastPanY = r.pan; }
  }

  /* the five people always stand there; cups and bubbles fade in on their beats */
  function peopleFor(state) {
    const M = S.M();
    M.people.forEach(({ el, p }) => {
      const cup = el.querySelector('.pcup');
      cup.querySelector('.pcup-tea').setAttribute('fill', p.young ? X.cupColour(4) : p.old ? X.cupColour(1) : X.cupColour(3));
      gsap.to(cup, { opacity: state === 'cups' || state === 'talk' ? 1 : 0, duration: 0.3, ease: 'none' });
      el.classList.toggle('dim', state === 'cups' && !p.young && !p.old);
      gsap.to(el, { opacity: state === 'none' ? 0 : 1, duration: 0.4, ease: 'none' });   // they only come in for their scene
    });
    talk(state);
  }

  /* who says what: index into the five people */
  const LINES = {

  };
  function talk(state) {
    const box = $('#bubbles');
    box.innerHTML = '';
    if (!LINES[state]) return;
    const M = S.M(), cam = camPx(BEATS[STATE.i].cam) * 0.62;
    const lines = M.W < 640 ? LINES[state].slice(-1) : LINES[state]; // one bubble on phones, so they never collide
    lines.forEach(([txt, idx], j) => {
      if (lines.length === 1) j = 1;
      const p = M.people[idx];
      const sx = p.worldX - cam;
      const b = document.createElement('div');
      b.className = 'bubble ' + (j ? 'right' : 'left');
      b.textContent = txt;
      box.appendChild(b);
      const bw = b.offsetWidth;
      let x = j ? sx + p.w * 0.25 - bw : sx - p.w * 0.25;
      x = Math.max(8, Math.min(M.W - bw - 8, x));
      b.style.left = x + 'px';
      b.style.top = p.top + p.h * 0.02 + 'px';
      gsap.from(b, { opacity: 0, duration: 0.3, delay: 0.3 + j * 0.2, ease: 'none' });
    });
  }

  /* ---------------- questions ---------------- */
  function clearProps() { props.innerHTML = ''; STATE.done = null; }

  const rnd = (k) => { const v = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
  function optButton({ img, label, cls = '', html }) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt ' + cls;
    if (!/opt-link|opt-chip/.test(cls)) {
      // each option drifts on its own slow beat, so the set never moves in lockstep
      const k = props.children.length;
      b.classList.add('float');
      b.style.setProperty('--d', (2.6 + rnd(k + 1) * 1.6).toFixed(2) + 's');
      b.style.setProperty('--dl', (-rnd(k + 9) * 3).toFixed(2) + 's');
      b.style.rotate = ((rnd(k * 5 + 2) - 0.5) * 6).toFixed(1) + 'deg';
    }
    b.innerHTML = html || `${img ? `<img src="${img}" alt="">` : ''}<span>${label}</span>`;
    props.appendChild(b);
    return b;
  }

  /* lay options in a tidy grid between the card and the pan: even gaps, nothing overlapping */
  function gridLayout(btns) {
    const M = S.M(), m = S.mouth();
    const sr = stage.getBoundingClientRect();
    const zoneTop = panel.getBoundingClientRect().bottom - sr.top + 14;
    const zoneBot = m.y - M.rigW * 0.14;
    const n = btns.length;
    const bw = btns[0].offsetWidth || 90, bh = btns[0].offsetHeight || 90;
    const gapX = M.W < 640 ? 8 : 18, gapY = M.W < 640 ? 10 : 16;
    const fit = Math.max(2, Math.floor((M.W - 16 + gapX) / (bw + gapX)));
    let cols = Math.min(n, fit, n > 6 ? Math.ceil(n / 2) : n);
    let rows = Math.ceil(n / cols);
    while (rows > 1 && zoneTop + rows * (bh + gapY) > zoneBot && cols < Math.min(fit, n)) { cols++; rows = Math.ceil(n / cols); }
    const pitchY = Math.min(bh + gapY, Math.max(bh + 4, (zoneBot - zoneTop) / rows));
    const y0 = zoneTop + Math.max(0, (zoneBot - zoneTop - pitchY * rows) / 2);
    btns.forEach((b, i) => {
      const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), c = i % cols;
      const t = inRow > 1 ? c / (inRow - 1) : 0.5;                 // 0..1 across the row
      const arc = Math.sin(Math.PI * t) * Math.min(26, pitchY * 0.3); // the middle floats higher
      const jx = (rnd(i * 7 + r) - 0.5) * gapX * 0.6, jy = (rnd(i * 13 + 3) - 0.5) * 12;
      const x = M.W / 2 + (c - (inRow - 1) / 2) * (bw + gapX) - bw / 2 + jx + (r % 2 ? (bw + gapX) * 0.18 : 0);
      b.style.left = x + 'px';
      b.style.top = y0 + r * pitchY - arc + jy + 'px';
      b.style.rotate = ((rnd(i * 31 + 5) - 0.5) * 8).toFixed(1) + 'deg';
    });
    gsap.from(btns, { opacity: 0, duration: 0.3, ease: 'none' });
  }

  /* the answer button is the Next button: its label says what you're confirming */
  function setDone(label, enabled = true, action) {
    STATE.done = { label, enabled, action: action || (STATE.done && STATE.done.action) };
    updateNav();
  }

  const TIN = { ctc: 'CTC', leaf: 'LEAF', assam: 'ASSAM', darjeeling: 'DARJ.', dust: 'DUST', bag: 'BAGS', green: 'GREEN', nilgiri: 'NILGIRI', unsure: '?' };
  const Q = {
    liquid() {
      const M = S.M(), m = S.mouth();
      const make = (kind) => {
        const b = optButton({ img: `assets/ic/${kind}.png`, label: kind === 'milk' ? 'Milk' : 'Water', cls: 'opt-big opt-' + kind });
        b.insertAdjacentHTML('beforeend', `<i class="tally"></i>`);
        return b;
      };
      const w = make('water'), mk = make('milk');
      const bw = w.offsetWidth, bh = w.offsetHeight;
      const gap = Math.min(M.rigW * 0.62 + bw / 2 + 10, M.W / 2 - bw / 2 - 8);
      const y = Math.max(m.y - bh * 0.8, panel.getBoundingClientRect().bottom + 14);
      w.style.left = M.W / 2 - gap - bw / 2 + 'px'; w.style.top = y + 'px';
      mk.style.left = M.W / 2 + gap - bw / 2 + 'px'; mk.style.top = y + 'px';
      gsap.from([w, mk], { opacity: 0, duration: 0.3, ease: 'none' });
      const tally = () => {
        w.querySelector('.tally').textContent = ME.water ? '×' + ME.water : '';
        mk.querySelector('.tally').textContent = ME.milkPours ? '×' + ME.milkPours : '';
        const l = X.milkLevel();
        setDone(l == null ? 'Pour something first' : `That’s my base: ${X.MILK[l].toLowerCase()}`, l != null);
        if (l != null) $('#capBody').innerHTML = `${em(X.MILK_PHRASE[l][0].toUpperCase() + X.MILK_PHRASE[l].slice(1))}. Tap again for more, or carry on.`;
      };
      let pouring = false;
      const go = async (kind, el) => {
        if (pouring) return;
        if (ME.water + ME.milkPours >= 6) { nudge('The pan is full!'); return; }
        pouring = true;
        STATE.locked.liquid = false;
        if (kind === 'milk') ME.milkPours++; else ME.water++;
        tally();
        const p = S.pour(el.querySelector('img'), kind === 'milk' ? '#F7F1E4' : '#CFE4EA');
        gsap.delayedCall(0.7, () => refreshPan(0.6));
        await p;
        pouring = false;
      };
      w.onclick = () => go('water', w);
      mk.onclick = () => go('milk', mk);
      const reset = optButton({ label: '↺ Empty the pan', cls: 'opt-link' });
      reset.style.left = M.W / 2 - reset.offsetWidth / 2 + 'px';
      reset.style.top = Math.max(y - 34, panel.getBoundingClientRect().bottom + 6) + 'px';
      reset.onclick = () => { ME.water = 0; ME.milkPours = 0; STATE.locked.liquid = false; refreshPan(0.6); tally(); $('#capBody').innerHTML = BEATS[STATE.i].body(); };
      tally();
      STATE.done.action = () => { STATE.locked.liquid = true; go1(1); };
    },

    spices() {
      const btns = X.SPICES.map((s) => {
        const b = optButton({ img: `assets/ic/${s.k}.png`, label: s.nm });
        b.dataset.k = s.k;
        if (ME.spices.includes(s.k)) b.classList.add('on');
        return b;
      });
      const none = optButton({ label: 'No spices for me', cls: 'opt-chip' });
      if (ME.noSpice) none.classList.add('on');
      gridLayout(btns);
      const M = S.M();
      none.style.left = M.W / 2 - none.offsetWidth / 2 + 'px';
      none.style.top = M.counterY + 34 + 'px';
      const upd = () => {
        const n = ME.spices.length;
        setDone(n ? `That’s my mix (${n})` : ME.noSpice ? 'Plain it is' : 'Pick at least one', n > 0 || ME.noSpice);
        none.classList.toggle('on', ME.noSpice);
        tint();
      };
      btns.forEach((b) => (b.onclick = async () => {
        const k = b.dataset.k;
        STATE.locked.spices = false;
        if (ME.spices.includes(k)) {
          ME.spices = ME.spices.filter((x) => x !== k); b.classList.remove('on'); S.removeFloater(k);
        } else {
          ME.spices.push(k); ME.noSpice = false; b.classList.add('on');
          S.toss(b, `assets/ic/${k}.png`).then(() => { S.addFloater(k); refreshPan(0.6); });
        }
        upd();
      }));
      none.onclick = () => {
        ME.noSpice = !ME.noSpice;
        if (ME.noSpice) { ME.spices.forEach((k) => S.removeFloater(k)); ME.spices = []; btns.forEach((b) => b.classList.remove('on')); refreshPan(0.6); }
        upd();
      };
      upd();
      STATE.done.action = () => { STATE.locked.spices = true; go1(1); };
    },

    tea() {
      const btns = X.TEAS.map((t, i) => {
        const b = optButton({ cls: 'opt-tin', html: `<i class="tin tin-${i % 4}"><b>${TIN[t.k]}</b></i><span>${t.k === 'unsure' ? 'Not sure' : t.nm}</span>` });
        b.dataset.k = t.k;
        if (ME.tea === t.k) b.classList.add('on');
        return b;
      });
      gridLayout(btns);
      btns.forEach((b) => (b.onclick = async () => {
        if (STATE.busy) return;
        const first = !ME.tea;
        ME.tea = b.dataset.k;
        btns.forEach((x) => x.classList.toggle('on', x === b));
        STATE.busy = true;
        await S.sprinkle('#4A2410', first ? 50 : 24);
        refreshPan(1);
        await wait(first ? 500 : 250);
        STATE.busy = false;
        go1(1);
      }));
      setDone(ME.tea ? 'Keep this tea' : 'Pick a tea', !!ME.tea, () => go1(1));
    },

    sweet() {
      const btns = X.SWEETS.map((s) => {
        const b = optButton({ img: s.img ? `assets/ic/${s.img}.png` : null, label: s.nm, cls: s.img ? '' : 'opt-noimg' });
        if (!s.img) b.insertAdjacentHTML('afterbegin', `<i class="noimg">${s.k === 'none' ? '∅' : '0'}</i>`);
        b.dataset.k = s.k;
        if (ME.sweet === s.k) b.classList.add('on');
        return b;
      });
      gridLayout(btns);
      btns.forEach((b) => (b.onclick = async () => {
        if (STATE.busy) return;
        ME.sweet = b.dataset.k;
        btns.forEach((x) => x.classList.toggle('on', x === b));
        STATE.busy = true;
        const k = ME.sweet;
        if (k === 'none') S.splash('#fff', 2);
        else if (k === 'honey') await S.sprinkle('#E2A33A', 22);
        else if (k === 'jaggery') await S.sprinkle('#C07A2E', 3, 'cube');
        else await S.sprinkle('#FFFFFF', { sugar1: 1, sugar2: 2, sugar3: 3, free: 1 }[k] || 1, 'cube');
        refreshPan(0.6);
        await wait(350);
        STATE.busy = false;
        go1(1);
      }));
      setDone(ME.sweet ? 'Keep it' : 'Pick a spoon', !!ME.sweet, () => go1(1));
    },

    boil() {
      const M = S.M(), m = S.mouth();
      const up = optButton({ label: 'Boil it up', cls: 'opt-action', html: `<i class="act">🔥</i><span>Boil it up</span>` });
      const sim = optButton({ label: 'Let it simmer', cls: 'opt-action', html: `<i class="act">∿</i><span>Let it simmer</span>` });
      const gap = Math.min(M.W * (M.portrait ? 0.3 : 0.25), 330);
      const y = Math.max(m.y - M.rigW * 0.5 - up.offsetHeight, panel.getBoundingClientRect().bottom + 14);
      up.style.left = M.W / 2 - gap - up.offsetWidth / 2 + 'px'; up.style.top = y + 'px';
      sim.style.left = M.W / 2 + gap - sim.offsetWidth / 2 + 'px'; sim.style.top = y + 'px';
      gsap.from([up, sim], { opacity: 0, duration: 0.3, ease: 'none' });
      S.bubbles(true, 0.6);
      const upd = () => {
        setDone(ME.boils === 0 ? 'No boiling for me' : `Done: ${X.BOILS[ME.boils].toLowerCase()}`, true, () => { ME.boilDone = true; go1(1); });
        up.disabled = ME.boils >= 3;
        if (ME.boils >= 3) up.querySelector('span').textContent = 'That’s plenty!';
        refreshBody();
      };
      let boiling = false;
      up.onclick = async () => {
        if (boiling || ME.boils >= 3) return;
        boiling = true; ME.boilDone = false;
        if (ME.boils === 4) ME.boils = 0;
        ME.boils++;
        gsap.fromTo(up, { scale: 0.95 }, { scale: 1, duration: 0.25, ease: 'power2.out' });
        await S.boilUp();
        refreshPan(0.6);
        boiling = false;
        upd();
      };
      sim.onclick = async () => {
        if (boiling) return;
        boiling = true;
        ME.boils = 4;
        upd();
        await S.simmer();
        refreshPan(0.6);
        boiling = false;
        ME.boilDone = true;
        go1(1);
      };
      upd();
      STATE.done.action = () => { ME.boilDone = true; go1(1); };
    },

    vessel() {
      const btns = X.VESSELS.map((v) => {
        const b = optButton({ img: `assets/ic/${v.img}.png`, label: v.nm, cls: 'opt-vessel' });
        b.dataset.k = v.k;
        if (ME.vessel === v.k) b.classList.add('on');
        return b;
      });
      gridLayout(btns);
      setDone(ME.vessel ? 'Keep this one' : 'Pick a vessel', !!ME.vessel, () => go1(1));
      btns.forEach((b) => (b.onclick = async () => {
        if (STATE.busy) return;
        ME.vessel = b.dataset.k;
        STATE.busy = true;
        btns.forEach((x) => { if (x !== b) gsap.to(x, { opacity: 0, duration: 0.15 }); });
        const cup = placeMyCup();
        const r = b.getBoundingClientRect(), c = cup.getBoundingClientRect();
        gsap.killTweensOf(b);
        await gsap.to(b, { x: c.left - r.left + (c.width - r.width) / 2, y: c.bottom - r.bottom, duration: 0.45, ease: 'power2.inOut' });
        b.style.visibility = 'hidden';
        cup.style.visibility = 'visible';
        await S.strainInto(cup.querySelector('img'));
        S.flame(false);
        await wait(120);
        STATE.busy = false;
        go1(1);
      }));
    },
  };

  /* your vessel stands beside the pan from here to the end (inside the rig, so it moves with it) */
  function placeMyCup() {
    let cup = $('#mycup');
    const M = S.M();
    const v = X.VESSELS.find((x) => x.k === ME.vessel);
    if (!cup) {
      cup = document.createElement('div');
      cup.id = 'mycup';
      cup.className = 'mycup';
      $('#rig').appendChild(cup);
    }
    cup.innerHTML = `<img src="assets/ic/${v.img}.png" alt="Your ${v.nm}">`;
    const size = Math.max(54, M.rigW * 0.3);
    Object.assign(cup.style, { width: size + 'px', height: size + 'px', left: -M.rigW * 0.08 - size * 0.9 + 'px', top: M.rigW * 0.72 - size + 2 + 'px', visibility: 'hidden' });
    return cup;
  }

  /* ---------------- navigation: one continuous scroll ----------------
     The wheel (or a swipe) moves the kitchen directly. Each beat's words fade in once you pass the point
     halfway from the previous scene. You can't scroll past a question until it's answered. Only the
     buttons animate the scroll. */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const POS = { x: 0 };
  const REACH = { end: false, last: false };
  let tween = null, lastNudge = 0, push = 0;

  const F1 = () => camPx(BEATS[IDX.fin].cam);
  const endMax = () => F1() + END.max;
  const trigLast = () => F1() + Math.max(240, END.max * 0.45);
  const posOf = (i) => (i === IDX.last ? trigLast() + 2 : camPx(BEATS[i].cam));
  // a beat triggers a little before its stop: halfway from the last one, but never more than a third of a step early
  const trigOf = (i) => (i === IDX.last ? trigLast() : camPx(BEATS[i].cam) - Math.min((camPx(BEATS[i].cam) - camPx(BEATS[i - 1].cam)) / 2, STATE.step * 0.33));
  function beatAt(x) {
    if (REACH.last) return IDX.last;
    let i = 0;
    for (let k = 1; k < BEATS.length; k++) if (x >= trigOf(k)) i = k;
    return i;
  }
  /* you may scroll up to the first unanswered question; once at the end, not back into the story */
  function limits() {
    let max = endMax();
    for (let k = 0; k < BEATS.length; k++) if (BEATS[k].q && !answered[BEATS[k].q]()) { max = camPx(BEATS[k].cam); break; }
    const min = REACH.end ? F1() : 0;
    return { min, max: Math.max(min, max) };
  }

  /* words, chart, options and bubbles are laid out for their beat's camera, then ride along with the scroll */
  function offsets() {
    const x = POS.x, fin = !!(BEATS[STATE.i] && BEATS[STATE.i].final);
    // near its stop a beat's content scrolls with the kitchen; further off it holds still (sticky) until the next beat
    // and never pushes a block past the screen edge
    const lim = STATE.step * 0.33, W = S.M().W;
    // words and chart move together as one block
    const els = [panel].concat(viz.style.display === 'flex' && STATE.vizAnchor === STATE.panelAnchor ? [viz] : []);
    const l = Math.min(...els.map((e) => parseFloat(e.style.left) || 0)), r = Math.max(...els.map((e) => (parseFloat(e.style.left) || 0) + e.offsetWidth));
    const lo = -Math.min(lim, Math.max(0, l - 12)), hi = Math.min(lim, Math.max(0, W - r - 12));
    const off = (a, bound) => (bound ? Math.max(lo, Math.min(hi, (a || 0) - x)) : Math.max(-lim, Math.min(lim, (a || 0) - x)));
    gsap.set(panel, { x: fin ? 0 : off(STATE.panelAnchor, true) });
    gsap.set(viz, { x: fin ? 0 : off(STATE.vizAnchor, true) });
    gsap.set(props, { x: (STATE.anchor || 0) - x });
    gsap.set('#bubbles', { x: ((STATE.anchor || 0) - x) * 0.62 });
  }
  function render() {
    const x = POS.x;
    S.setCamera(x, 0);
    placeRigAt(x);
    const i = beatAt(x);
    if (i !== STATE.i) enter(i);
    offsets();
    gsap.set('#progressFill', { scaleX: Math.min(1, x / Math.max(1, endMax())) });
  }

  function scrollBy(d) {
    if (!d) return;
    if (tween) { tween.kill(); tween = null; }
    const L = limits();
    let x = POS.x + d;
    if (x > L.max) {
      x = L.max;
      const b = BEATS[STATE.i];
      if (b.q && POS.x >= L.max - 1) {
        push += d;
        // pushing on past a question with an answer ready confirms it
        if (push > 220 && STATE.done && STATE.done.enabled && STATE.done.action) { push = 0; STATE.done.action(); return; }
        if (Date.now() - lastNudge > 1500) { lastNudge = Date.now(); nudge(STATE.done && STATE.done.enabled ? 'Keep scrolling, or press the red button' : 'Answer to keep going'); }
      }
    } else push = 0;
    x = Math.max(L.min, x);
    x = dwell(POS.x, x, d);
    if (x === POS.x) return;
    POS.x = x;
    render();
    if (BEATS[STATE.i] && BEATS[STATE.i].final) CROWD.hoverAt();
  }
  /* the kitchen pauses at every scene: crossing a stop, the scroll holds there until you've kept scrolling
     for a moment (longer at a chart), so words and charts sit still while you read them */
  const HOLD = { at: null, dir: 0, acc: 0, t0: 0 };
  const stops = () => BEATS.map((b, i) => posOf(i)).filter((v, i, a) => i > 0 && a.indexOf(v) === i);
  function dwell(from, to, d) {
    const dir = Math.sign(d);
    if (HOLD.at != null) {
      if (dir !== HOLD.dir) { HOLD.at = null; return to; }      // turning back is free
      HOLD.acc += Math.abs(d);
      const b = BEATS[beatAt(HOLD.at)] || {};
      const long = !!b.chart || !!b.final || !!b.people;   // a chart or a paragraph: hold longer
      if (HOLD.acc < (long ? 700 : 320) || Date.now() - HOLD.t0 < (long ? 1100 : 550)) return HOLD.at;
      const x = HOLD.at + dir * Math.min(60, HOLD.acc - (long ? 700 : 320));
      HOLD.at = null;
      return x;
    }
    const s = stops().find((v) => (dir > 0 ? from < v && to >= v : from > v && to <= v));
    if (s == null) return to;
    Object.assign(HOLD, { at: s, dir, acc: 0, t0: Date.now() });
    return s;
  }
  function tweenTo(x) {
    HOLD.at = null;
    if (tween) tween.kill();
    const L = limits();
    x = Math.max(L.min, Math.min(L.max, x));
    tween = gsap.to(POS, { x, duration: 0.7, ease: 'power2.inOut', onUpdate: render, onComplete: () => (tween = null) });
  }

  function nudge(msg) {
    hint.querySelector('.hint-txt').textContent = msg;
    gsap.fromTo(hint, { opacity: 0.3 }, { opacity: 1, duration: 0.4, ease: 'none' });
  }

  function canLeave(dir) {
    const b = BEATS[STATE.i];
    if (dir < 0 || !b.q) return true;
    return answered[b.q]();
  }

  /* the Next / Back buttons (and answers that move you on) */
  function go1(dir) {
    if (STATE.busy) return;
    const b = BEATS[STATE.i];
    if (dir < 0 && b.final) return;   // the ending is one-way
    const n = STATE.i + dir;
    if (n < 0 || n >= BEATS.length) return;
    if (!canLeave(dir)) {
      if (STATE.done && STATE.done.enabled && STATE.done.action) { STATE.done.action(); return; }
      nudge('Answer above to keep going'); return;
    }
    tweenTo(posOf(n));
  }

  /* a beat is triggered: swap the words, set up its question or chart */
  function enter(n) {
    const b = BEATS[n];
    STATE.i = n;
    if (b.final) REACH.end = true;
    if (n === IDX.last) REACH.last = true;
    clearProps();
    hideViz();
    STATE.anchor = posOf(n);
    if (!b.final) { $('#recipe').innerHTML = ''; hideCrowd(); }
    else if (!REL) REL = X.relatives(X.meAsReader());
    peopleFor(b.people || 'none');
    tint();
    S.steam(!!b.heat || n > IDX.boil);
    if (b.q !== 'boil') S.bubbles(!!b.heat && n >= IDX.boil && n <= IDX.boil + 1, 0.5);
    S.flame(n >= 1 && (n < IDX.vessel || (n === IDX.vessel && !ME.vessel)));
    if ($('#mycup')) $('#mycup').style.visibility = n === IDX.vessel ? 'visible' : 'hidden';
    updateNav();
    if (b.final) { if (!$('#recipe').innerHTML || n === IDX.fin) renderRecipe(); showCrowd(); }
    const token = (STATE.token = (STATE.token || 0) + 1);
    setCaption(b, true, () => { STATE.panelAnchor = posOf(n); offsets(); }).then(() => {
      if (STATE.token !== token) return;
      if (b.q) { placeRigAt(STATE.anchor); Q[b.q](); placeRigAt(POS.x); }
      showViz(b);
      offsets();
    });
  }

  function updateNav() {
    const b = BEATS[STATE.i], last = STATE.i === BEATS.length - 1;
    const answeredNow = !b.q || answered[b.q]();
    const d = b.q ? STATE.done : null;
    const canGo = answeredNow || (d && d.enabled);
    const prev = $('#prev');
    prev.classList.toggle('hidden', STATE.i === 0 || !!b.final);
    nextBtn.classList.toggle('hidden', last);
    nextBtn.classList.toggle('locked', !canGo);
    nextBtn.classList.toggle('ready', !!canGo && !last);
    nextBtn.classList.toggle('has-label', !!b.q);
    nextBtn.querySelector('span').textContent = b.q ? (d ? d.label : answeredNow ? 'Next' : 'Answer first') : STATE.i === 0 ? 'Start' : 'Next';
    const t = hint.querySelector('.hint-txt');
    hint.className = 'hint' + (b.q && !canGo ? ' q' : '') + (touch ? ' touch' : '');
    if (b.final) t.textContent = touch ? 'Swipe along the counter \u00B7 tap any cup' : 'Scroll along the counter \u00B7 hover any cup';
    else if (b.q && !canGo) t.textContent = 'Answer above to keep going';
    else if (b.q) t.textContent = touch ? 'Tap the red button when you\u2019re done' : 'Red button, or keep scrolling, when you\u2019re done';
    else t.textContent = touch ? 'Swipe to scroll' : STATE.i === 0 ? 'Scroll to begin' : 'Scroll';
  }

  function restart() {
    Object.assign(ME, { water: 0, milkPours: 0, spices: [], noSpice: false, tea: null, sweet: null, boils: 0, boilDone: false, vessel: null });
    STATE.locked = {};
    REL = null;
    REACH.end = REACH.last = false;
    hideCrowd();
    S.clearFloaters();
    refreshPan(0.4);
    $('#mycup') && $('#mycup').remove();
    if (tween) tween.kill();
    POS.x = posOf(2);
    render();
  }

  /* ---------------- input ---------------- */
  window.addEventListener('wheel', (e) => {
    e.preventDefault();
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    scrollBy((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * k);
  }, { passive: false });
  let tx = null, ty = null;
  window.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (tx == null) return;
    const x = e.touches[0].clientX, y = e.touches[0].clientY;
    const dx = tx - x, dy = ty - y;
    scrollBy(Math.abs(dx) > Math.abs(dy) ? dx : dy);
    tx = x; ty = y;
    e.preventDefault();
  }, { passive: false });
  window.addEventListener('touchend', () => { tx = null; });
  window.addEventListener('keydown', (e) => {
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go1(1); }
    if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go1(-1); }
  });
  nextBtn.onclick = () => go1(1);
  $('#prev').onclick = () => go1(-1);

  let rt;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const i = STATE.i;
      build();
      refreshPan(0);
      lastPanY = null;
      POS.x = posOf(i);
      STATE.i = -1;
      render();
    }, 200);
  });

  /* ---------------- start ---------------- */
  function start() {
    build();
    hideViz(true);
    STATE.i = -1;
    POS.x = 0;
    render();
    // let ?beat=n jump ahead for review
    const jump = +new URLSearchParams(location.search).get('beat');
    if (jump) demo(jump);
  }

  /* fill in a sample reader so later beats can be previewed directly */
  function demo(n) {
    Object.assign(ME, { water: 1, milkPours: 1, spices: ['ginger', 'cardamom', 'tulsi'], tea: 'ctc', sweet: 'sugar1', boils: 2, boilDone: true, vessel: 'glass' });
    STATE.locked = { liquid: true, spices: true };
    ME.spices.forEach((k) => S.addFloater(k));
    refreshPan(0);
    n = Math.min(n, BEATS.length - 1);
    if (n >= IDX.vessel) placeMyCup();
    REACH.end = n >= IDX.fin; REACH.last = n === IDX.last;
    POS.x = posOf(n);
    STATE.i = -1;
    render();
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  window.STORY = { BEATS, STATE, POS, scrollBy };
})();
