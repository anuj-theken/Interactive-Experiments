/* Chai recipe studies — eight ECharts views of one survey response. Data: window.CHAI (data/chai.js). */
(() => {
  const D = window.CHAI;
  const byId = Object.fromEntries(D.map(r => [r.id, r]));

  /* ---------- codebook ---------- */
  const STAGES = ['Start', 'Heating', 'Boiling', 'Heat off', 'In the cup'];
  const MILK = ['No milk', 'A splash', 'A quarter', 'Half', 'Mostly milk', 'All milk'];
  const MILKSHARE = [0, 0.1, 0.25, 0.5, 0.75, 1];
  const MILKTYPE = { toned: 'toned', full: 'full-cream', skim: 'skimmed', plant: 'plant', condensed: 'condensed', powder: 'powder' };
  const AMT = ['<½ tsp', '½ tsp', '1 tsp', '1½ tsp', '2+ tsp', 'eyeballed', '1 tea bag'];
  const AMTN = [0.15, 0.3, 0.5, 0.7, 0.95, 0.6, 0.45];
  const SWEET = { none: 'no sugar', sugar1: '<1 tsp sugar', sugar2: '1 tsp sugar', sugar3: '2+ tsp sugar', jaggery: 'jaggery', free: 'sweetener', honey: 'honey' };
  const SWEETN = { none: 0, free: 0.35, sugar1: 0.35, sugar2: 0.65, sugar3: 1, jaggery: 0.65, honey: 0.6 };
  const CUBES = { none: 0, free: 1, sugar1: 1, sugar2: 2, sugar3: 3, jaggery: 2, honey: 2 };
  const BOILS = ["doesn't boil", 'boils once', 'boils twice', 'boils 3+ times', 'simmers'];
  const BREW = ['<1 min', '1–2 min', '3–5 min', '5–10 min', '10+ min', 'till colour is right'];
  const BREWMIN = [0.6, 1.5, 4, 7.5, 12, 4];
  const TEAS = { ctc: 'CTC', leaf: 'loose leaf', dust: 'dust', bag: 'bag', darjeeling: 'Darjeeling', assam: 'Assam', nilgiri: 'Nilgiri', green: 'green', unsure: 'whatever’s home' };
  const VESSEL = { mug: 'mug', cup: 'cup & saucer', tumbler: 'steel tumbler', glass: 'cutting glass', other: 'something else' };
  const NICE = { masala: 'chai masala', pepper: 'black pepper', saunf: 'fennel', cinnamon: 'cinnamon' };
  const spName = s => NICE[s] || s;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  D.forEach(r => { r.name = (r.name || '').trim() || 'Chai'; });

  /* ---------- theme tokens ---------- */
  let T = {};
  const readTokens = () => {
    const cs = getComputedStyle(document.documentElement);
    const v = n => cs.getPropertyValue(n).trim();
    T = { s1: v('--surface-1'), s0: v('--surface-0'), rule: v('--rule'), grid: v('--grid'), ink: v('--text-primary'), ink2: v('--text-secondary'),
          milk: v('--milk'), tea: v('--tea'), spice: v('--spice'), sweet: v('--sweet'), heat: v('--heat'), accent: v('--accent-bg'),
          dark: matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark' };
  };
  const KC = k => ({ water: T.milk, milk: T.milk, tea: T.tea, sweet: T.sweet, spice: T.spice }[k]);
  const KSYM = k => (k === 'sweet' ? 'rect' : k === 'water' ? 'emptyCircle' : 'circle');

  /* ---------- colour of the liquid (computed, never chosen) ---------- */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * t).toString(16).padStart(2, '0')).join(''); };
  function strength(r) {
    const a = AMTN[r.amt ?? 2];
    const b = Math.min(1, BREWMIN[r.brew ?? 1] / 6);
    const bo = r.boils == null ? 0.3 : [0, 0.25, 0.5, 0.75, 0.9][r.boils];
    return Math.min(1, 0.45 * a + 0.3 * b + 0.25 * bo);
  }
  function liquid(r) {
    const base = mix('#c98a3a', '#2b1206', strength(r));
    return mix(base, '#f3e7d3', MILKSHARE[r.milk ?? 0] * 0.82);
  }

  /* ---------- one recipe → ordered ingredient events ---------- */
  function model(r) {
    const ev = [];
    if ((r.milk ?? 0) < 5) ev.push({ k: 'water', label: 'Water', stage: 0 });
    if (r.milk > 0) ev.push({ k: 'milk', label: cap((MILKTYPE[r.milkType] ? MILKTYPE[r.milkType] + ' ' : '') + 'milk'), stage: r.milkIn ?? 2, guessed: r.milkIn == null });
    ev.push({ k: 'tea', label: 'Tea · ' + AMT[r.amt ?? 2], stage: r.teaIn ?? 1 });
    if (r.sweet && r.sweet !== 'none') ev.push({ k: 'sweet', label: cap(SWEET[r.sweet]), stage: r.sweetIn ?? 2, guessed: r.sweetIn == null });
    r.extras.forEach(s => {
      const sp = r.spice[s];
      ev.push({ k: 'spice', key: s, label: cap(spName(s)), stage: sp?.in ?? r.spiceIn ?? 1, forms: sp?.f || [], guessed: sp?.in == null && r.spiceIn == null });
    });
    return ev;
  }

  /* ---------- text: the formula line ---------- */
  function formula(r, ev) {
    const short = e => e.k === 'water' ? 'W' : e.k === 'milk' ? 'M' : e.k === 'tea' ? 'T' : e.k === 'sweet' ? 'S' : spName(e.key);
    const at = s => ev.filter(e => e.stage === s).map(short).join(' + ');
    const parts = [];
    const push = x => x && parts.push(x);
    push(at(0)); parts.push('HEAT'); push(at(1)); parts.push('BOIL'); push(at(2));
    if (r.boils != null && r.boils > 0) parts.push(r.boils === 4 ? 'SIMMER' : 'BOIL×' + r.boils);
    if (at(3)) { parts.push('OFF'); push(at(3)); }
    parts.push(`BREW(${BREW[r.brew ?? 1]})`); parts.push('STRAIN');
    if (at(4)) parts.push('cup: ' + at(4));
    return parts.join(' → ');
  }
  function specline(r) {
    const m = r.milk ? `m=${MILKSHARE[r.milk]} ${MILKTYPE[r.milkType] || ''}` : 'm=0 (black)';
    const t = `T=${AMT[r.amt ?? 2]} {${r.teas.map(x => TEAS[x] || x).join(', ') || '—'}}`;
    const s = `S=${SWEET[r.sweet] || '—'}`;
    const a = r.extras.length ? ` | A={${r.extras.map(x => { const f = r.spice[x]?.f; return spName(x) + (f && f.length ? ': ' + f.join('/') : ''); }).join(', ')}}` : '';
    return `${m} | ${t} | ${s}${a}`;
  }

  /* ---------- similarity ---------- */
  const STG = v => (v == null ? 0.5 : v / 4);
  const vec = r => [MILKSHARE[r.milk ?? 0], AMTN[r.amt ?? 2], SWEETN[r.sweet] ?? 0, r.boils == null ? 0.4 : r.boils / 4, Math.min(1, BREWMIN[r.brew ?? 1] / 8), STG(r.milkIn), STG(r.teaIn), STG(r.sweetIn)];
  const VEC = Object.fromEntries(D.map(r => [r.id, vec(r)]));
  function sim(a, b) {
    const A = VEC[a.id], B = VEC[b.id];
    const d = Math.sqrt(A.reduce((s, x, i) => s + (x - B[i]) ** 2, 0) / A.length);
    const ea = new Set(a.extras), eb = new Set(b.extras);
    const inter = [...ea].filter(x => eb.has(x)).length, uni = new Set([...ea, ...eb]).size;
    const j = uni ? inter / uni : 1;
    return 1 - (0.6 * d + 0.4 * (1 - j));
  }
  const intensity = r => 0.35 * Math.min(1, r.extras.length / 5) + 0.35 * strength(r) + 0.3 * (SWEETN[r.sweet] ?? 0);
  const jit = (id, k) => { let h = 0; for (const c of id + k) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000 - 0.5; };

  /* ---------- crowd medians for the radar ---------- */
  const dials = r => [MILKSHARE[r.milk ?? 0], strength(r), SWEETN[r.sweet] ?? 0, Math.min(1, r.extras.length / 5), r.boils == null ? 0 : r.boils / 4, Math.min(1, BREWMIN[r.brew ?? 1] / 8)];
  const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const CROWD = [0, 1, 2, 3, 4, 5].map(i => median(D.map(r => dials(r)[i])));

  /* ---------- charts ---------- */
  const charts = {};
  const el = id => document.getElementById(id);
  const chart = id => (charts[id] ||= echarts.init(el(id), null, { renderer: 'svg' }));
  const base = () => ({ backgroundColor: 'transparent', textStyle: { fontFamily: 'Inter, system-ui, sans-serif', color: T.ink }, animationDuration: 600, animationDurationUpdate: 500 });
  const tip = extra => ({ trigger: 'item', backgroundColor: T.s1, borderColor: T.rule, textStyle: { color: T.ink, fontSize: 12 }, extraCssText: 'box-shadow:0 4px 14px rgba(0,0,0,.12);border-radius:8px', ...extra });
  const axisCommon = () => ({ axisLine: { lineStyle: { color: T.rule } }, axisTick: { show: false }, axisLabel: { color: T.ink2, fontSize: 11 }, splitLine: { lineStyle: { color: T.grid } } });

  /* 01 — heat curve */
  function heat(r, ev) {
    const brew = BREWMIN[r.brew ?? 1];
    const pts = [[0, 26]];
    const at = {}; // stage -> [t, temp]
    at[0] = [0, 26];
    at[1] = [2, 63];
    pts.push([2, 63], [4, 100]);
    at[2] = [4, 100];
    let t = 4;
    const milkLate = r.milk > 0 && (r.milkIn ?? 2) === 2;
    if (milkLate) { pts.push([4.3, 76], [6, 100]); t = 6; }
    const tTea = { 0: 0, 1: 2, 2: 4 }[r.teaIn ?? 1];
    const boilMarks = [];
    if (r.boils === 4) { pts.push([t + 0.6, 96], [t + 4, 96]); boilMarks.push([t + 2.3, 96, 'simmer']); t += 4; }
    else for (let i = 0; i < (r.boils ?? 1); i++) { pts.push([t + 0.45, 89], [t + 0.9, 100]); boilMarks.push([t + 0.9, 100, 'boil ' + (i + 1)]); t += 0.9; }
    if ((r.teaIn ?? 1) < 3) { const hold = Math.max(0.3, brew - (t - (tTea ?? 4))); if (hold > 0.3) { pts.push([t + hold, 97]); t += hold; } }
    const tOff = t; at[3] = [tOff, 97];
    let tCup;
    if ((r.teaIn ?? 1) >= 3) { pts.push([tOff + brew, 97 - Math.min(25, brew * 2.4)]); tCup = tOff + brew; }
    else { pts.push([tOff + 0.5, 92]); tCup = tOff + 0.5; }
    const cupTemp = pts[pts.length - 1][1] - 6;
    pts.push([tCup + 0.6, cupTemp]); at[4] = [tCup + 0.6, cupTemp];
    const xMax = Math.ceil(tCup + 1.2);

    // ingredients that go in together share one marker position, so they share one stacked label
    const byStage = {};
    ev.forEach(e => (byStage[e.stage] ||= []).push(e));
    const marks = ev.map(e => {
      const p = at[e.stage], group = byStage[e.stage], first = group[0] === e;
      const lbl = { show: first, formatter: group.map(x => x.label).join('\n'), color: T.ink, fontSize: 11, lineHeight: 14, backgroundColor: T.s1, padding: [2, 4], borderRadius: 3 };
      return { value: [p[0], p[1]], name: e.label, k: e.k, stage: e.stage,
        symbol: KSYM(e.k), symbolSize: 11, z: first ? 2 : 1, itemStyle: { color: e.k === 'water' ? T.s1 : KC(e.k), borderColor: e.k === 'water' ? T.milk : T.s1, borderWidth: 2 },
        label: e.stage === 0 ? { ...lbl, position: 'right', distance: 10, verticalAlign: 'bottom' } : { ...lbl, position: 'top', distance: 10 } };
    });
    const pxPerMin = (el('c-heat').clientWidth - 62) / xMax;
    const SHORT = { Heating: 'Heat', Boiling: 'Boil', 'Heat off': 'Off', 'In the cup': 'Cup' };
    const band = (a, b, name) => [{ xAxis: a, name: (b - a) * pxPerMin > name.length * 6.5 + 8 ? name : (b - a) * pxPerMin > 30 ? SHORT[name] : '', itemStyle: { color: name === 'Boiling' || name === 'In the cup' ? T.accent : 'transparent' } }, { xAxis: b }];
    // resize re-runs this so band labels re-fit the new width
    chart('c-heat').setOption({
      ...base(),
      grid: { left: 44, right: 18, top: 34, bottom: 38 },
      tooltip: tip({ formatter: p => p.seriesType === 'scatter' ? `<b>${p.name}</b><br>${STAGES[p.data.stage]}` : `${p.value[1].toFixed(0)}°C` }),
      xAxis: { type: 'value', min: 0, max: xMax, name: 'minutes (schematic)', nameLocation: 'middle', nameGap: 24, nameTextStyle: { color: T.ink2, fontSize: 11 }, ...axisCommon(), splitLine: { show: false } },
      yAxis: { type: 'value', min: 0, max: 130, interval: 25, ...axisCommon(), axisLabel: { color: T.ink2, fontSize: 11, formatter: v => v <= 100 ? v + '°' : '' } },
      series: [
        { type: 'line', data: pts, smooth: 0.35, symbol: 'none', lineStyle: { width: 2, color: T.heat }, z: 2,
          areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: liquid(r) + 'aa' }, { offset: 1, color: liquid(r) + '10' }] } },
          markArea: { silent: true, label: { color: T.ink2, fontSize: 11, position: 'insideTop', distance: 4 }, data: [band(0, 4, 'Heating'), band(4, tOff, 'Boiling'), band(tOff, tCup, 'Heat off'), band(tCup, xMax, 'In the cup')] },
          markLine: { silent: true, symbol: 'none', lineStyle: { color: T.rule, type: 'dashed' }, label: { color: T.ink2, fontSize: 10, formatter: '100° boil', position: 'insideEndBottom' }, data: [{ yAxis: 100 }] } },
        { type: 'scatter', data: boilMarks.map(b => ({ value: [b[0], b[1]], name: b[2] })), symbol: 'triangle', symbolSize: 9, symbolRotate: 0, itemStyle: { color: T.heat }, z: 3,
          label: { show: true, formatter: p => p.dataIndex === boilMarks.length - 1 ? (r.boils === 4 ? 'simmer' : boilMarks.length > 1 ? `${boilMarks.length} boils` : 'boil') : '', position: 'bottom', color: T.ink2, fontSize: 10 } },
        { type: 'scatter', data: marks, z: 4, labelLayout: { hideOverlap: false } },
      ],
    }, true);
  }

  /* 02 — time-in-pot lanes */
  function lanes(r, ev) {
    const cats = ev.map(e => e.label);
    chart('c-lanes').setOption({
      ...base(),
      grid: { left: 8, right: 16, top: 8, bottom: 28, containLabel: true },
      tooltip: tip({ formatter: p => `<b>${ev[p.dataIndex].label}</b><br>goes in: ${STAGES[ev[p.dataIndex].stage]}${ev[p.dataIndex].guessed ? ' (assumed)' : ''}${ev[p.dataIndex].forms?.length ? '<br>' + ev[p.dataIndex].forms.join(', ') : ''}` }),
      xAxis: { type: 'value', min: 0, max: 4.5, interval: 1, ...axisCommon(), axisLabel: { color: T.ink2, fontSize: 10.5, formatter: v => (STAGES[v] || '').replace(' ', '\n') } },
      yAxis: { type: 'category', data: cats, inverse: true, ...axisCommon(), splitLine: { show: false }, axisLabel: { color: T.ink, fontSize: 11.5 } },
      series: [{
        type: 'custom', data: ev.map((e, i) => [e.stage, i]),
        renderItem: (params, api) => {
          const e = ev[params.dataIndex];
          const a = api.coord([api.value(0), api.value(1)]), b = api.coord([4.5, api.value(1)]);
          const h = Math.min(14, api.size([0, 1])[1] * 0.5);
          const c = KC(e.k);
          return { type: 'group', children: [
            { type: 'rect', shape: { x: a[0], y: a[1] - h / 2, width: Math.max(2, b[0] - a[0]), height: h, r: [4, 4, 4, 4] }, style: { fill: e.k === 'water' ? 'transparent' : c, stroke: e.k === 'water' ? c : null, lineWidth: 1.5, opacity: e.guessed ? 0.45 : 0.9 } },
            e.k === 'sweet'
              ? { type: 'rect', shape: { x: a[0] - 6, y: a[1] - 6, width: 12, height: 12, r: 2 }, style: { fill: c, stroke: T.s1, lineWidth: 2 } }
              : { type: 'circle', shape: { cx: a[0], cy: a[1], r: 6.5 }, style: { fill: e.k === 'water' ? T.s1 : c, stroke: e.k === 'water' ? c : T.s1, lineWidth: 2 } },
          ] };
        },
      }],
    }, true);
  }

  /* 03 — saucer clock (polar) */
  function clock(r, ev) {
    const RING = { water: 1, milk: 1, tea: 2, sweet: 3, spice: 4 };
    const per = {};
    ev.forEach(e => (per[e.stage] ||= []).push(e));
    const data = [];
    Object.entries(per).forEach(([s, list]) => {
      const rings = {};
      list.forEach(e => { const k = RING[e.k]; (rings[k] ||= []).push(e); });
      Object.entries(rings).forEach(([k, es]) => es.forEach((e, i) => data.push({ value: [+k, +s + (i + 1) / (es.length + 1)], name: e.label, e,
        symbol: KSYM(e.k), symbolSize: 13, itemStyle: { color: e.k === 'water' ? T.s1 : KC(e.k), borderColor: e.k === 'water' ? T.milk : T.s1, borderWidth: 2 } })));
    });
    const boils = r.boils === 4 ? 6 : (r.boils ?? 0);
    const flames = Array.from({ length: boils }, (_, i) => ({ value: [5, 2 + (i + 1) / (boils + 1)], name: r.boils === 4 ? 'simmer' : 'boil ' + (i + 1) }));
    chart('c-clock').setOption({
      ...base(),
      polar: { radius: ['22%', '80%'], center: ['50%', '52%'] },
      angleAxis: { type: 'value', min: 0, max: 5, startAngle: 90, clockwise: true, interval: 1, axisLine: { lineStyle: { color: T.rule } }, axisTick: { show: false },
        axisLabel: { show: false }, splitLine: { show: true, lineStyle: { color: T.rule } } },
      radiusAxis: { type: 'value', min: 0, max: 5.6, interval: 1, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { show: false }, splitLine: { lineStyle: { color: T.grid, type: 'dotted' } } },
      tooltip: tip({ formatter: p => p.seriesName === 'flame' ? p.name : `<b>${p.name}</b><br>${STAGES[p.data.e.stage]}` }),
      graphic: (() => {
        const w = el('c-clock').clientWidth, h = el('c-clock').clientHeight, R = Math.min(w, h) / 2 * 0.8 + 16;
        return STAGES.map((s, i) => { const a = (90 - (i + 0.5) * 72) * Math.PI / 180;
          return { type: 'text', x: w / 2 + R * Math.cos(a), y: h * 0.52 - R * Math.sin(a), style: { text: s, fill: T.ink2, font: '500 11px Inter', align: 'center', verticalAlign: 'middle' }, silent: true }; });
      })(),
      series: [
        { type: 'pie', radius: [0, '20%'], center: ['50%', '52%'], silent: true, label: { show: true, position: 'center', formatter: r.name, color: MILKSHARE[r.milk ?? 0] > 0.4 ? '#2a211a' : '#f6ecdf', fontSize: 12, fontWeight: 600, fontFamily: 'Fraunces, serif' },
          data: [{ value: 1, itemStyle: { color: liquid(r), borderColor: T.rule, borderWidth: 1 } }], animation: false },
        { type: 'scatter', coordinateSystem: 'polar', data, label: { show: true, formatter: p => p.name.replace(/ · .*/, ''), position: 'right', color: T.ink, fontSize: 10.5 }, labelLayout: { hideOverlap: true } },
        { type: 'scatter', name: 'flame', coordinateSystem: 'polar', data: flames, symbol: 'path://M5 0C6 3 10 5 10 9a5 5 0 0 1-10 0C0 6 3 5 5 0z', symbolSize: [9, 12], itemStyle: { color: T.heat } },
      ],
    }, true);
  }

  /* 04 — the cup (pure graphic) */
  function cup(r, ev) {
    const c = chart('c-cup');
    const W = el('c-cup').clientWidth, H = el('c-cup').clientHeight;
    const cx = W / 2, by = H * 0.78;
    const v = r.vessel;
    const g = [];
    const col = liquid(r);
    const body = { glass: { top: 54, bot: 40, h: 150 }, tumbler: { top: 62, bot: 52, h: 130 }, mug: { top: 70, bot: 70, h: 125 }, cup: { top: 82, bot: 52, h: 92 }, other: { top: 70, bot: 60, h: 110 } }[v] || { top: 70, bot: 60, h: 110 };
    const ty = by - body.h;
    const fill = 0.82;
    const ly = by - body.h * fill;
    const wAt = y => body.bot + (body.top - body.bot) * ((by - y) / body.h);
    // saucer
    if (v === 'cup' || v === 'other') g.push({ type: 'ellipse', shape: { cx, cy: by + 6, rx: 125, ry: 16 }, style: { fill: T.accent, stroke: T.rule, lineWidth: 1.5 } });
    else g.push({ type: 'ellipse', shape: { cx, cy: by + 4, rx: body.bot + 30, ry: 7 }, style: { fill: T.grid } });
    // handle
    if (v === 'mug' || v === 'cup') g.push({ type: 'ring', shape: { cx: cx + wAt(ty + body.h * 0.45) + 6, cy: ty + body.h * 0.45, r: v === 'mug' ? 30 : 20, r0: v === 'mug' ? 20 : 13 }, style: { fill: T.rule } });
    // liquid
    g.push({ type: 'polygon', shape: { points: [[cx - wAt(ly), ly], [cx + wAt(ly), ly], [cx + body.bot, by], [cx - body.bot, by]] }, style: { fill: col } });
    // froth band = boils
    const froth = r.boils == null ? 0 : [0, 4, 7, 10, 13][r.boils];
    if (froth) g.push({ type: 'polygon', shape: { points: [[cx - wAt(ly), ly], [cx + wAt(ly), ly], [cx + wAt(ly + froth), ly + froth], [cx - wAt(ly + froth), ly + froth]] }, style: { fill: mix(col, '#fff7ea', 0.45) } });
    // vessel outline
    const glassy = v === 'glass';
    g.push({ type: 'polygon', shape: { points: [[cx - body.top, ty], [cx + body.top, ty], [cx + body.bot, by], [cx - body.bot, by]] },
      style: { fill: glassy ? 'rgba(255,255,255,0.08)' : 'transparent', stroke: v === 'tumbler' ? '#9aa3ab' : T.ink, lineWidth: v === 'tumbler' ? 4 : 2.5, lineJoin: 'round' } });
    if (glassy) for (let i = 1; i < 8; i++) { const x = -body.top + (2 * body.top * i) / 8; g.push({ type: 'line', shape: { x1: cx + x, y1: ty + 4, x2: cx + x * (body.bot / body.top), y2: by - 4 }, style: { stroke: T.ink, opacity: 0.12, lineWidth: 1 } }); }
    // steam: one wisp per boil (simmer = 4)
    const wisps = r.boils == null ? 1 : Math.max(1, r.boils === 4 ? 4 : r.boils);
    for (let i = 0; i < wisps; i++) {
      const x = cx + (i - (wisps - 1) / 2) * 22, y0 = ty - 10;
      g.push({ type: 'bezierCurve', shape: { x1: x, y1: y0, x2: x, y2: y0 - 48, cpx1: x + 14, cpy1: y0 - 16, cpx2: x - 14, cpy2: y0 - 32 }, style: { stroke: T.ink2, lineWidth: 2, opacity: 0.55, lineCap: 'round' },
        keyframeAnimation: { duration: 2400 + i * 300, loop: true, keyframes: [{ percent: 0.5, style: { opacity: 0.15 } }, { percent: 1, style: { opacity: 0.55 } }] } });
    }
    // sugar cubes
    const cubes = CUBES[r.sweet] ?? 0;
    const sx = cx + (v === 'cup' ? 78 : body.bot + 26);
    if (cubes === 0) { g.push({ type: 'rect', shape: { x: sx, y: by - 14, width: 14, height: 14, r: 2 }, style: { fill: 'transparent', stroke: T.ink2, lineWidth: 1.5 } }); g.push({ type: 'line', shape: { x1: sx - 3, y1: by + 2, x2: sx + 17, y2: by - 17 }, style: { stroke: T.ink2, lineWidth: 1.5 } }); }
    for (let i = 0; i < cubes; i++) g.push({ type: 'rect', shape: { x: sx + (i % 2) * 16, y: by - 14 - Math.floor(i / 2) * 15, width: 14, height: 14, r: 2 }, style: { fill: r.sweet === 'jaggery' ? '#a8692a' : r.sweet === 'honey' ? '#e3a72f' : T.s1, stroke: T.ink, lineWidth: 1.5 } });
    g.push({ type: 'text', x: sx - 4, y: by + 18, style: { text: SWEET[r.sweet] || '', fill: T.ink2, font: '11px Inter' } });
    // spice tags around the rim
    const sp = ev.filter(e => e.k === 'spice');
    // tags sit in two columns pinned to the card edges, with leader lines to the rim, so they never clip
    sp.forEach((e, i) => {
      const left = i % 2 === 0, row = Math.floor(i / 2);
      const x = left ? 6 : W - 6, y = Math.max(18, ty - 40) + row * 38;
      const rimX = left ? cx - body.top : cx + body.top;
      g.push({ type: 'polyline', shape: { points: [[rimX, ty], [left ? x + 62 : x - 62, y]] }, style: { stroke: T.spice, lineWidth: 1, opacity: 0.7 } });
      g.push({ type: 'text', x, y, style: { text: `{n|${e.label}}` + (e.forms?.length ? `\n{f|${e.forms.join(', ')}}` : ''), align: left ? 'left' : 'right', verticalAlign: 'middle',
        rich: { n: { fill: T.ink, font: '600 11px Inter', lineHeight: 14 }, f: { fill: T.ink2, font: '10.5px Inter', lineHeight: 13 } },
        backgroundColor: T.s1, borderColor: T.spice, borderWidth: 1.5, borderRadius: 7, padding: [3, 7] } });
    });
    g.push({ type: 'text', x: cx, y: H - 10, style: { text: `${VESSEL[v] || v} · ${MILK[r.milk ?? 0].toLowerCase()} · ${BOILS[r.boils ?? 1]}`, fill: T.ink2, font: '11px Inter', align: 'center' } });
    c.setOption({ ...base(), graphic: { elements: g } }, true);
  }

  /* 05 — radar */
  function radar(r) {
    const names = ['Milk', 'Strength', 'Sweetness', 'Spices', 'Boils', 'Brew time'];
    const mine = dials(r);
    chart('c-radar').setOption({
      ...base(),
      tooltip: tip({ formatter: p => `<b>${p.name}</b><br>` + names.map((n, i) => `${n}: ${p.value[i].toFixed(2)}`).join('<br>') }),
      legend: { bottom: 0, itemWidth: 12, itemHeight: 8, textStyle: { color: T.ink2, fontSize: 11 }, data: ['This cup', 'Median of 194'] },
      radar: { radius: '62%', center: ['50%', '48%'], indicator: names.map(n => ({ name: n, max: 1 })), shape: 'polygon', splitNumber: 4,
        axisName: { color: T.ink, fontSize: 11.5 }, splitLine: { lineStyle: { color: T.grid } }, splitArea: { show: false }, axisLine: { lineStyle: { color: T.rule } } },
      series: [{ type: 'radar', symbolSize: 7, data: [
        { name: 'Median of 194', value: CROWD, lineStyle: { color: T.ink2, width: 1.5, type: 'dashed' }, itemStyle: { color: T.ink2 }, areaStyle: { opacity: 0 } },
        { name: 'This cup', value: mine, lineStyle: { color: T.tea, width: 2 }, itemStyle: { color: T.tea, borderColor: T.s1, borderWidth: 2 }, areaStyle: { color: liquid(r), opacity: 0.55 } },
      ] }],
    }, true);
  }

  /* 06 — sankey */
  function sankey(r, ev) {
    const used = [...new Set(ev.map(e => e.stage))].sort();
    const cupNode = '☕ ' + (r.name || 'The cup');
    const nodes = [
      ...ev.map(e => ({ name: e.label, itemStyle: { color: KC(e.k), borderColor: T.s1 }, depth: 0 })),
      ...used.map(s => ({ name: STAGES[s], itemStyle: { color: T.ink2 }, depth: 1 })),
      { name: cupNode, itemStyle: { color: liquid(r), borderColor: T.rule, borderWidth: 1 }, depth: 2 },
    ];
    const links = [
      ...ev.map(e => ({ source: e.label, target: STAGES[e.stage], value: 1, lineStyle: { color: KC(e.k), opacity: 0.35 } })),
      ...used.map(s => ({ source: STAGES[s], target: cupNode, value: ev.filter(e => e.stage === s).length, lineStyle: { color: T.ink2, opacity: 0.2 } })),
    ];
    chart('c-sankey').setOption({
      ...base(),
      tooltip: tip({ formatter: p => p.dataType === 'edge' ? `${p.data.source} → ${p.data.target}` : p.name }),
      series: [{ type: 'sankey', left: 4, right: 86, top: 10, bottom: 10, nodeWidth: 10, nodeGap: 7, layoutIterations: 0, draggable: false, emphasis: { focus: 'adjacency' },
        data: nodes, links, label: { color: T.ink, fontSize: 11 }, levels: [{ depth: 0, label: { position: 'right' } }, { depth: 1, label: { position: 'right' } }, { depth: 2, label: { position: 'right', fontWeight: 600 } }] }],
    }, true);
  }

  /* 07 — sunburst larder */
  function sun(r, ev) {
    const leaf = (name, color) => ({ name, value: 1, itemStyle: { color } });
    const liquidKids = ev.filter(e => e.k === 'water' || e.k === 'milk').map(e => ({ name: e.k === 'water' ? 'Water' : e.label, value: e.k === 'milk' ? 1 + MILKSHARE[r.milk] : 1 - MILKSHARE[r.milk] * 0.8, itemStyle: { color: e.k === 'water' ? mix(T.milk, T.s1, 0.55) : T.milk } }));
    const data = [
      { name: 'Liquid', itemStyle: { color: T.milk }, children: liquidKids },
      { name: 'Tea', itemStyle: { color: T.tea }, children: (r.teas.length ? r.teas : ['unsure']).map(x => leaf(cap(TEAS[x] || x), mix(T.tea, T.s1, 0.25))) },
    ];
    if (r.sweet && r.sweet !== 'none') data.push({ name: 'Sweet', itemStyle: { color: T.ink2 }, children: [leaf(cap(SWEET[r.sweet]), mix(T.ink2, T.s1, 0.3))] });
    const sp = ev.filter(e => e.k === 'spice');
    if (sp.length) data.push({ name: 'Spices', itemStyle: { color: T.spice }, children: sp.map(e => ({ name: e.label, itemStyle: { color: mix(T.spice, T.s1, 0.2) },
      ...(e.forms?.length ? { children: e.forms.map(f => leaf(f, mix(T.spice, T.s1, 0.5))) } : { value: 1 }) })) });
    chart('c-sun').setOption({
      ...base(),
      tooltip: tip({ formatter: p => p.treePathInfo.slice(1).map(x => x.name).join(' › ') }),
      series: [{ type: 'sunburst', data, radius: ['14%', '92%'], sort: null, nodeClick: false,
        itemStyle: { borderColor: T.s1, borderWidth: 2 },
        label: { color: T.ink, fontSize: 10.5, minAngle: 14 },
        levels: [{}, { r0: '14%', r: '40%', label: { rotate: 0, color: T.dark ? '#15110e' : '#fff', fontWeight: 600 } }, { r0: '40%', r: '72%', label: { rotate: 'tangential' } }, { r0: '72%', r: '92%', label: { rotate: 'tangential', fontSize: 10, color: T.ink } }] }],
    }, true);
  }

  /* 08 — relatives */
  function relatives(r) {
    const near = D.filter(x => x.id !== r.id).map(x => ({ x, s: sim(r, x) })).sort((a, b) => b.s - a.s).slice(0, 5);
    const pos = x => [MILKSHARE[x.milk ?? 0] + jit(x.id, 'x') * 0.16, intensity(x) + jit(x.id, 'y') * 0.04];
    const nearIds = new Set(near.map(n => n.x.id));
    const all = D.map(x => ({ value: pos(x), id: x.id, name: x.name, r: x,
      symbolSize: x.id === r.id ? 22 : nearIds.has(x.id) ? 14 : 9,
      itemStyle: { color: liquid(x), borderColor: x.id === r.id ? T.ink : nearIds.has(x.id) ? T.ink : T.s1, borderWidth: x.id === r.id ? 3 : nearIds.has(x.id) ? 1.5 : 1, opacity: x.id === r.id || nearIds.has(x.id) ? 1 : 0.85 },
      z: x.id === r.id ? 10 : nearIds.has(x.id) ? 5 : 1 }));
    const me = pos(r);
    const c = chart('c-rel');
    c.setOption({
      ...base(),
      grid: { left: 24, right: 18, top: 34, bottom: 44 },
      tooltip: tip({ formatter: p => { if (!p.data.r) return ''; const x = p.data.r; return `<b>${x.name}</b> · ${x.town || x.city || '—'}<br>${MILK[x.milk ?? 0]}, ${SWEET[x.sweet] || ''}<br>${x.extras.map(spName).join(', ') || 'no spices'}${x.id !== r.id ? `<br><span style="color:${T.ink2}">${Math.round(sim(r, x) * 100)}% similar</span>` : ''}`; } }),
      xAxis: { type: 'value', min: -0.12, max: 1.12, name: 'more milk →', nameLocation: 'middle', nameGap: 26, nameTextStyle: { color: T.ink2, fontSize: 11 }, ...axisCommon(),
        axisLabel: { color: T.ink2, fontSize: 10.5, formatter: v => ({ 0: 'black', 0.25: 'quarter', 0.5: 'half', 0.75: 'mostly', 1: 'all milk' }[v] ?? '') }, interval: 0.25, splitLine: { show: false } },
      yAxis: { type: 'value', name: 'intensity ↑', nameTextStyle: { color: T.ink2, fontSize: 11, align: 'left' }, ...axisCommon(), axisLabel: { show: false } },
      series: [
        { type: 'lines', coordinateSystem: 'cartesian2d', silent: true, z: 2, lineStyle: { color: T.ink, width: 1.2, opacity: 0.5, type: 'dashed' }, data: near.map(n => ({ coords: [me, pos(n.x)] })) },
        { type: 'scatter', data: all, z: 3, cursor: 'pointer', emphasis: { scale: 1.4 } },
      ],
    }, true);
    c.off('click'); c.on('click', p => p.data?.id && select(p.data.id));
    el('rel-list').innerHTML = near.map(n => `<button data-id="${n.x.id}"><i style="background:${liquid(n.x)}"></i>${esc(n.x.name)} · ${esc(n.x.town || n.x.city || '—')} · ${Math.round(n.s * 100)}%</button>`).join('');
  }

  /* ---------- header ---------- */
  function header(r, ev) {
    const where = [r.town || r.city, r.age, { m: 'man', w: 'woman' }[r.g]].filter(Boolean).join(' · ');
    const q = esc([r.quote, r.special].filter(Boolean).join(' '));
    el('recipe').innerHTML = `
      <div>
        <div class="who"><span class="swatch" style="background:${liquid(r)}"></span>“${esc(r.name)}”<span class="meta">${esc(where) || 'anonymous'} · ${r.cups} cup${r.cups > 1 ? 's' : ''} at a time · in a ${VESSEL[r.vessel] || r.vessel}</span></div>
        ${q ? `<blockquote>${q.length > 340 ? q.slice(0, 340) + '…' : q}</blockquote>` : ''}
      </div>
      <div><code>${esc(specline(r))}</code><code class="formula">${esc(formula(r, ev))}</code></div>
      <div class="legend wide"><span><i style="background:var(--milk)"></i>milk &amp; water</span><span><i style="background:var(--tea)"></i>tea</span><span><i class="sq" style="background:var(--sweet)"></i>sweetener</span><span><i style="background:var(--spice)"></i>spices</span><span style="opacity:.8">faded = timing assumed</span></div>`;
  }

  /* ---------- wiring ---------- */
  const order = [...D].sort((a, b) => (a.city || 'zz').localeCompare(b.city || 'zz') || a.name.localeCompare(b.name));
  const pick = el('pick');
  pick.innerHTML = order.map(r => `<option value="${r.id}">${esc(r.name)} — ${esc(r.town || r.city || 'unknown')}${r.age ? ', ' + r.age : ''} (${r.extras.length} spice${r.extras.length === 1 ? '' : 's'})</option>`).join('');
  let cur = location.hash.slice(1) in byId ? location.hash.slice(1) : 'khi044lm';

  function render() {
    readTokens();
    const r = byId[cur], ev = model(r);
    header(r, ev); heat(r, ev); lanes(r, ev); clock(r, ev); cup(r, ev); radar(r); sankey(r, ev); sun(r, ev); relatives(r);
  }
  function select(id) {
    cur = id; pick.value = id;
    history.replaceState(null, '', '#' + id);
    render();
  }
  pick.onchange = () => select(pick.value);
  const step = d => { const i = order.findIndex(r => r.id === cur); select(order[(i + d + order.length) % order.length].id); };
  el('prev').onclick = () => step(-1);
  el('next').onclick = () => step(1);
  el('rand').onclick = () => select(D[Math.floor(Math.random() * D.length)].id);
  document.querySelectorAll('[data-id]').forEach(b => b.onclick = () => select(b.dataset.id));
  el('rel-list').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) select(b.dataset.id); });
  el('theme').onclick = () => { const root = document.documentElement; root.dataset.theme = T.dark ? 'light' : 'dark'; render(); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
  document.addEventListener('keydown', e => { if (e.target.tagName === 'SELECT') return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { Object.values(charts).forEach(c => c.resize()); readTokens(); const r = byId[cur], ev = model(r); cup(r, ev); clock(r, ev); heat(r, ev); }, 120); }).observe(document.body);

  select(cur);
})();
