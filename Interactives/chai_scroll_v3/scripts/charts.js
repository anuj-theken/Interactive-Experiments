/* ECharts infographics. One mark = one reader wherever possible. Red = you / your group; sand = everyone else. */
(function () {
  const X = window.CHAIDATA;
  const INK = '#2B1A10', MUTED = '#6B5644', RED = '#B3361F', SAND = '#C4AE8A', GHOST = '#E7DBC3', PAPER = '#FBF5E9';
  const FONT = 'Archivo, Arial, sans-serif';
  const SYM = {
    cup: 'path://M0,0 H16 L14.5,15 Q14,17 12,17 H4 Q2,17 1.5,15 Z M16,3 Q22,3 21,8.5 Q20,12 15,12 L15.3,10 Q18.5,10 19,8 Q19.5,5 16,5 Z',
    flame: 'path://M6,0 C9,5 12,7 12,11 C12,15 9,18 6,18 C3,18 0,15 0,11 C0,8 3,7 4,3 C5,6 6,7 6,9 C7,7 7,3 6,0 Z',
    leaf: 'path://M1,15 C1,6 7,0 16,0 C16,9 10,15 1,15 Z',
    cube: 'path://M0,2 Q0,0 2,0 H10 Q12,0 12,2 V10 Q12,12 10,12 H2 Q0,12 0,10 Z',
    q: 'path://M0,2 Q0,0 2,0 H10 Q12,0 12,2 V10 Q12,12 10,12 H2 Q0,12 0,10 Z',
  };

  let chart = null;
  const narrow = () => document.getElementById('chart').clientWidth < 480;
  function ensure() {
    const el = document.getElementById('chart');
    if (!chart) {
      chart = echarts.init(el, null, { renderer: 'svg' });
      window.addEventListener('resize', () => chart && chart.resize());
    }
    return chart;
  }
  const tip = (fmt) => ({
    trigger: 'item', confine: true, backgroundColor: PAPER, borderColor: '#CFC9BC', borderWidth: 1,
    padding: [8, 10], textStyle: { color: INK, fontFamily: FONT, fontSize: 13 }, extraCssText: 'box-shadow:0 6px 20px rgba(60,30,10,.18);border-radius:6px;max-width:260px;white-space:normal;',
    formatter: fmt,
  });
  const base = () => ({ animationDuration: 900, animationEasing: 'cubicOut', textStyle: { fontFamily: FONT, color: INK } });

  /* rows of units; each row a category. rows: [{label, n, hl, sub}] */
  function unitRows(rows, { symbol = SYM.cube, size = 10, perRow = 40, colour = SAND, hlColour = RED, labelW = 110, unitLabel = 'reader', valueLabel, ghostTo, ghost = GHOST, colourOf } = {}) {
    const data = [], ends = [];
    let maxCols = 0;
    const box = document.getElementById('chart');
    const avail = Math.max(120, box.clientWidth - labelW - 60);
    if (!ghostTo) perRow = Math.max(8, Math.min(perRow, Math.floor(avail / 9)));
    size = Math.max(6, Math.min(size, (avail / perRow) * 0.8));
    const rowH = Math.max(40, box.clientHeight - 16) / rows.length;
    size = Math.min(size, rowH * 0.62);
    rows.forEach((r, ri) => {
      const total = ghostTo || r.n;
      const lines = Math.ceil(total / perRow) || 1;
      const gapL = Math.min(0.36, (size * 1.25) / rowH, lines > 1 ? 0.8 / (lines - 1) : 1);
      for (let i = 0; i < total; i++) {
        const line = Math.floor(i / perRow), col = i % perRow;
        const y = ri + (lines > 1 ? (line - (lines - 1) / 2) * gapL : 0);
        const filled = i < r.n;
        data.push({ value: [col, y], itemStyle: { color: filled ? (colourOf ? colourOf(r) : r.hl ? hlColour : colour) : ghost, opacity: filled || ghost === GHOST ? 1 : 0.85, borderColor: colourOf && filled ? (r.hl ? RED : '#B9A27E') : 'transparent', borderWidth: colourOf && filled ? (r.hl ? 1.6 : 0.7) : 0 }, row: r, filled });
        maxCols = Math.max(maxCols, col + 1);
      }
      ends.push({ value: [Math.min(total, perRow), ri], row: r });
    });
    return {
      ...base(),
      grid: { left: labelW, right: 56, top: 6, bottom: 6 },
      tooltip: tip((p) => p.data.row.tip || `<b>${p.data.row.label}</b><br>${p.data.row.n} ${unitLabel}${p.data.row.n === 1 ? '' : 's'}`),
      xAxis: { type: 'value', min: -0.6, max: maxCols, show: false },
      yAxis: { type: 'value', inverse: true, min: -0.6, max: rows.length - 0.4, show: false },
      series: [
        { type: 'scatter', symbol, symbolSize: size, data, animationDelay: (i) => i * 3, emphasis: { scale: 1.6 } },
        {
          type: 'scatter', symbolSize: 1, data: ends, silent: true, itemStyle: { color: 'rgba(0,0,0,0)' },
          label: { show: true, position: 'right', distance: 8, color: MUTED, fontSize: 12.5, fontFamily: FONT, formatter: (p) => (valueLabel ? valueLabel(p.data.row) : '') , rich: { b: { color: RED, fontWeight: 800, fontFamily: 'Archivo Bold, Archivo, Arial', fontSize: 13 } } },
        },
        {
          type: 'scatter', symbolSize: 1, silent: true, itemStyle: { color: 'rgba(0,0,0,0)' },
          data: rows.map((r, ri) => ({ value: [-0.6, ri], row: r })),
          label: { show: true, position: 'left', distance: 10, color: INK, fontSize: 12.5, fontFamily: FONT, width: labelW - 14, overflow: 'break', lineHeight: 15, align: 'right',
            formatter: (p) => (p.data.row.hl ? `{you|${p.data.row.label}}` : p.data.row.label),
            rich: { you: { color: RED, fontWeight: 800, fontFamily: 'Archivo Bold, Archivo, Arial', fontSize: 12.5 } } },
        },
      ],
    };
  }

  /* dot size that fits: never larger than one grid step, so dots can't overlap */
  function fitDot(cols, rows, max, padX = 16, padY = 66) {
    const box = document.getElementById('chart');
    const sx = (box.clientWidth - padX) / cols, sy = (box.clientHeight - padY) / rows;
    return Math.max(4, Math.min(max, sx * 0.82, sy * 0.82));
  }

  /* a glass showing the milk-to-water split (milk settles at the bottom, water above) */
  const MILK_FRAC = [0, 0.12, 0.25, 0.5, 0.78, 1];
  function glassURL(f) {
    const top = 14, bot = 62, fill = top + 6, h = bot - fill;
    const mTop = bot - h * f;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 66" width="96" height="132">
      <defs><linearGradient id="m" x1="0" x2="1"><stop offset="0" stop-color="#E9DFCB" stop-opacity=".9"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#E2D6BE" stop-opacity=".9"/></linearGradient><clipPath id="g"><path d="M7 ${top} L41 ${top} L37 ${bot} Q37 64 35 64 L13 64 Q11 64 11 ${bot} Z"/></clipPath></defs>
      <g clip-path="url(#g)">
        <rect x="0" y="${fill}" width="48" height="${mTop - fill}" fill="#A9D2DE"/>
        <rect x="0" y="${mTop}" width="48" height="${66 - mTop}" fill="#FFFFFF"/><rect x="0" y="${mTop}" width="48" height="${66 - mTop}" fill="url(#m)"/>
        ${f > 0 && f < 1 ? `<path d="M0 ${mTop} H48" stroke="#E6D9BE" stroke-width="1"/>` : ''}
      </g>
      <path d="M7 ${top} L41 ${top} L37 ${bot} Q37 64 35 64 L13 64 Q11 64 11 ${bot} Z" fill="none" stroke="#6B5644" stroke-width="1.6"/>
      <path d="M15 ${top + 4} L17 ${bot - 2}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* 1. milk: under each column, the glass that makes it; above, one cup per reader in the chai that glass makes */
  function milk(myLevel) {
    const per = 5, W = 7;
    const data = [];
    X.MILK.forEach((lb, i) => {
      const n = X.byMilk[i];
      for (let j = 0; j < n; j++) data.push({ value: [i * W + 1.5 + (j % per), Math.floor(j / per)], itemStyle: { color: X.cupColour(i) }, col: i });
    });
    const you = myLevel == null ? [] : [{ value: [myLevel * W + 1.5 + (X.byMilk[myLevel] % per), Math.floor(X.byMilk[myLevel] / per)], col: myLevel }];
    const tops = X.MILK.map((lb, i) => ({ value: [i * W + 3.5, Math.ceil(X.byMilk[i] / per) - 0.2 + (i === myLevel && X.byMilk[i] % per === 0 ? 1 : 0)], col: i }));
    const maxRow = Math.ceil(Math.max(...X.byMilk) / per) + 2;
    const gw = narrow() ? 30 : 44, gh = Math.round(gw * 66 / 48);
    const box = document.getElementById('chart');
    const bottom = gh + (narrow() ? 46 : 34);
    const dot = Math.max(5, Math.min(14, ((box.clientWidth - 16) / (X.MILK.length * W)) * 0.9, ((box.clientHeight - bottom - 30) / (maxRow + 0.8)) * 0.9));
    const rich = { you: { color: RED, fontWeight: 800, fontFamily: 'Archivo Bold, Archivo', fontSize: narrow() ? 10.5 : 12 } };
    rich.t = { color: INK, fontSize: narrow() ? 10.5 : 12, fontFamily: FONT };
    X.MILK.forEach((_, i) => (rich['g' + i] = { width: gw, height: gh, lineHeight: gh + 6, backgroundColor: { image: glassURL(MILK_FRAC[i]) } }));
    return {
      ...base(),
      grid: { left: 8, right: 8, top: 26, bottom },
      tooltip: tip((p) => { const i = p.data.col; return p.seriesIndex === 1 ? `<b>You</b><br>${X.MILK_PHRASE[i]}` : `<b>${X.MILK[i]}</b><br>${X.byMilk[i]} readers · ${X.pct(X.byMilk[i])}%`; }),
      xAxis: [
        { type: 'value', min: 0, max: X.MILK.length * W, show: false },
        { type: 'category', data: X.MILK, position: 'bottom', axisTick: { show: false }, axisLine: { lineStyle: { color: '#BFA984' } },
          axisLabel: { color: INK, fontSize: narrow() ? 10.5 : 12, lineHeight: 14, interval: 0, margin: 6, rich,
            formatter: (v, i) => `{g${i}| }\n` + (i === myLevel ? `{you|${v}}` : `{t|${v}}`) } },
      ],
      yAxis: { type: 'value', min: -0.8, max: maxRow, show: false },
      series: [
        { type: 'scatter', xAxisIndex: 0, symbol: SYM.cup, symbolSize: [dot * 1.15, dot], data, itemStyle: { borderColor: PAPER, borderWidth: 0.6 }, animationDelay: (i) => i * 3, emphasis: { scale: 1.4 } },
        { type: 'effectScatter', xAxisIndex: 0, symbol: SYM.cup, symbolSize: [dot * 1.5, dot * 1.3], data: you, itemStyle: { color: RED }, rippleEffect: { scale: 2.2, brushType: 'stroke' },
          label: { show: true, position: 'top', distance: 6, formatter: 'You', color: RED, fontWeight: 800, fontFamily: 'Archivo Bold, Archivo', fontSize: 13 }, animationDelay: 900 },
        { type: 'scatter', xAxisIndex: 0, symbolSize: 1, silent: true, itemStyle: { color: 'rgba(0,0,0,0)' }, data: tops,
          label: { show: true, position: 'top', distance: dot * 0.6 + (myLevel != null ? 0 : 0), color: MUTED, fontSize: 12, fontFamily: FONT,
            formatter: (p) => (p.data.col === myLevel ? '' : `${X.pct(X.byMilk[p.data.col])}%`) } },
      ],
    };
  }

  /* 2. age groups: 10 cups per row, each cup = 10% of the group */
  function ages(metric, { young = true } = {}) {
    const sym = metric === 'unsure' ? SYM.q : SYM.cup;
    const rows = X.ageStats.map((a, i) => ({ label: a.nm, n: Math.round(a[metric] / 10), pctv: a[metric], hl: i === 0, tip: `<b>${a.nm}</b> (${a.n} readers)<br>${a[metric]}% ${metric === 'milky' ? 'make it half milk or more' : metric === 'unsure' ? 'use “whatever’s at home”' : 'skip sugar'}` }));
    const milky = metric === 'milky';
    return unitRows(rows, { symbol: sym, size: 20, perRow: 10, ghostTo: 10, colour: milky ? X.cupColour(4) : SAND, hlColour: milky ? X.cupColour(4) : RED, ghost: milky ? X.cupColour(0) : GHOST, labelW: 96,
      valueLabel: (r) => (r.hl ? `{b|${r.pctv}%}` : `${r.pctv}%`) });
  }

  /* 3. spices: who goes with whom. Node size = how many add it; line = how often two go in together */
  function spices(mine) {
    const keys = X.SPICE_KEYS;
    const maxC = Math.max(...keys.map((k) => X.spiceCount[k]));
    const hasMine = mine.length > 0;
    const nodes = keys.map((k) => {
      const on = mine.includes(k);
      const s = (narrow() ? 18 : 26) + (narrow() ? 30 : 46) * Math.sqrt(X.spiceCount[k] / maxC);
      return {
        name: k, value: X.spiceCount[k], symbol: `image://assets/ic/${k}.png`, symbolSize: s,
        itemStyle: { opacity: !hasMine || on ? 1 : 0.35 },
        label: { show: true, position: 'bottom', distance: 2, formatter: narrow() ? `${X.spiceName(k).replace('Black pepper', 'Pepper').replace('Chai masala', 'Masala')}\n${X.pct(X.spiceCount[k])}%` : `${X.spiceName(k)} ${X.pct(X.spiceCount[k])}%`, color: on ? RED : INK, fontWeight: on ? 800 : 400, fontFamily: on ? 'Archivo Bold, Archivo' : FONT, fontSize: narrow() ? 10 : 11.5, lineHeight: 12, align: 'center', backgroundColor: on ? 'rgba(179,54,31,.08)' : 'transparent', padding: [2, 4], borderRadius: 3 },
      };
    });
    const maxP = Math.max(...Object.values(X.pairs));
    const links = Object.entries(X.pairs).filter(([, v]) => v >= 4).map(([k, v]) => {
      const [a, b] = k.split('+');
      const both = mine.includes(a) && mine.includes(b);
      return { source: a, target: b, value: v, lineStyle: { width: 1 + 9 * (v / maxP), color: both ? RED : SAND, opacity: both ? 0.85 : hasMine ? 0.3 : 0.55, curveness: 0.18 } };
    });
    return {
      ...base(),
      tooltip: tip((p) => p.dataType === 'edge'
        ? `<b>${X.spiceName(p.data.source)} + ${X.spiceName(p.data.target)}</b><br>${p.data.value} readers add both`
        : `<b>${X.spiceName(p.name)}</b><br>${p.value} readers · ${X.pct(p.value)}%`),
      series: [{
        type: 'graph', layout: 'circular', circular: { rotateLabel: false }, roam: false, top: 34, bottom: 44, left: narrow() ? 34 : 60, right: narrow() ? 34 : 60,
        data: nodes, links, emphasis: { focus: 'adjacency', lineStyle: { opacity: 0.9 } }, animationDuration: 1200,
      }],
    };
  }

  /* 4. tea: one leaf per reader (a reader can name more than one) */
  function teas(mine) {
    const rows = X.TEAS.map((t) => ({ label: t.k === 'unsure' ? 'Not sure' : t.nm, n: X.teaCount[t.k], hl: t.k === mine })).sort((a, b) => b.n - a.n);
    return unitRows(rows, { symbol: SYM.leaf, size: 9, perRow: 48, colour: '#7C8F4A', labelW: 96, valueLabel: (r) => (r.hl ? `{b|${X.pct(r.n)}%}` : `${X.pct(r.n)}%`) });
  }

  /* 5. sweetness: one cube per reader */
  function sweets(mine) {
    const rows = X.SWEETS.map((s) => ({ label: s.nm, k: s.k, n: X.sweetCount[s.k] || 0, hl: s.k === mine }));
    const SC = { none: '#D9CBB0', sugar1: '#F3EBDA', sugar2: '#ECDFC4', sugar3: '#E3D2AE', jaggery: '#A0602A', honey: '#E2A33A', free: '#9FB7C4' };
    return unitRows(rows, { symbol: SYM.cube, size: 9, perRow: 30, colour: SAND, colourOf: (r) => SC[r.k], labelW: 104, valueLabel: (r) => (r.hl ? `{b|${X.pct(r.n)}%}` : `${X.pct(r.n)}%`) });
  }

  /* 6. boils: one flame per reader, stacked in columns */
  function boils(mine) {
    const per = 8, W = 10;
    const data = [];
    X.BOILS.forEach((lb, i) => {
      const n = X.boilCount[i];
      for (let j = 0; j < n; j++) data.push({ value: [i * W + 1.5 + (j % per), Math.floor(j / per)], itemStyle: { color: i === mine ? RED : '#E0A044' }, col: i });
    });
    const maxRow = Math.ceil(Math.max(...X.boilCount) / per) + 1;
    const nB = X.boilBase.length;
    const dot = fitDot(X.BOILS.length * W, maxRow + 0.8, 13);
    return {
      ...base(),
      grid: { left: 8, right: 8, top: 22, bottom: 44 },
      tooltip: tip((p) => `<b>${X.BOILS[p.data.col]}</b><br>${X.boilCount[p.data.col]} readers · ${X.pct(X.boilCount[p.data.col], nB)}%`),
      xAxis: [
        { type: 'value', min: 0, max: X.BOILS.length * W, show: false },
        { type: 'category', data: X.BOILS, position: 'bottom', axisTick: { show: false }, axisLine: { lineStyle: { color: '#BFA984' } },
          axisLabel: { color: INK, fontSize: narrow() ? 10.5 : 12, interval: 0, width: narrow() ? 52 : 90, overflow: 'break', formatter: (v, i) => (i === mine ? `{you|${v}}` : v), rich: { you: { color: RED, fontWeight: 800, fontFamily: 'Archivo Bold, Archivo' } } } },
      ],
      yAxis: { type: 'value', min: -0.8, max: maxRow, show: false },
      series: [{ type: 'scatter', symbol: SYM.flame, symbolSize: [dot * 0.75, dot * 1.1], data, animationDelay: (i) => i * 4, emphasis: { scale: 1.5 } },
        { type: 'scatter', symbolSize: 1, silent: true, itemStyle: { color: 'rgba(0,0,0,0)' },
          data: X.BOILS.map((lb, i) => ({ value: [i * W + 1.5 + (per - 1) / 2, Math.ceil(X.boilCount[i] / per) - 0.3], col: i })),
          label: { show: true, position: 'top', distance: dot * 0.6, fontSize: 12, fontFamily: FONT, color: MUTED,
            formatter: (p) => (p.data.col === mine ? `{b|${X.pct(X.boilCount[p.data.col], nB)}%}` : `${X.pct(X.boilCount[p.data.col], nB)}%`),
            rich: { b: { color: RED, fontWeight: 800, fontFamily: 'Archivo Bold, Archivo', fontSize: 12.5 } } } }],
    };
  }

  /* 7. everyone's cup: 194 readers + you, closest first */
  function everyone(me, rel, { focus = null } = {}) {
    const box = document.getElementById('chart');
    const all = [{ d: me, s: 1 }, ...rel];
    const n = all.length;
    const ratio = box.clientWidth / Math.max(box.clientHeight, 1);
    const cols = Math.max(10, Math.round(Math.sqrt(n * ratio * 1.1)));
    const rows = Math.ceil(n / cols);
    const cell = Math.min(box.clientWidth / cols, box.clientHeight / rows);
    const data = all.map((o, i) => {
      const d = o.d, isMe = !!d.you, isFocus = focus && d.id === focus;
      return {
        value: [i % cols, Math.floor(i / cols)], d, s: o.s,
        symbolSize: Math.max(8, cell * (isMe || isFocus ? 0.95 : 0.66)),
        itemStyle: { color: X.cupColour(d.milk), opacity: isMe || isFocus ? 1 : 0.35 + 0.65 * Math.pow(o.s, 2), borderColor: isMe || isFocus ? RED : 'transparent', borderWidth: isMe || isFocus ? 2 : 0 },
        label: isMe || isFocus ? { show: true, position: isMe ? 'top' : 'bottom', formatter: isMe ? 'You' : 'Closest', color: RED, fontWeight: 800, fontFamily: 'Archivo Bold, Archivo', fontSize: 12 } : { show: false },
      };
    });
    const describe = (d) => {
      const sp = X.spicesOf(d).map(X.spiceName);
      return `${X.MILK[d.milk] || '?'} milk · ${sp.length ? sp.join(', ') : 'no spices'}<br>${d.teas[0] ? X.teaName(d.teas[0]) : ''}${d.sweet ? ' · ' + X.sweetOf(d.sweet).nm : ''}${d.boils != null ? ' · boils: ' + X.BOILS[d.boils].toLowerCase() : ''}`;
    };
    return {
      ...base(),
      grid: { left: 4, right: 4, top: 18, bottom: 4 },
      tooltip: tip((p) => {
        const d = p.data.d;
        if (d.you) return `<b>Your chai</b><br>${describe(d)}`;
        return `<b>“${d.name || 'Chai'}”</b> · ${d.age || ''} · ${d.town || d.city || ''}<br>${describe(d)}<br><span style="color:${MUTED}">${Math.round(p.data.s * 100)}% like yours</span>`;
      }),
      xAxis: { type: 'value', min: -0.6, max: cols - 0.4, show: false },
      yAxis: { type: 'value', min: -0.7, max: rows - 0.3, inverse: true, show: false },
      series: [{ type: 'scatter', symbol: SYM.cup, data, animationDelay: (i) => i * 6, emphasis: { scale: 1.4 } }],
    };
  }

  function show(opt) {
    const c = ensure();
    c.clear();
    c.resize();
    c.setOption(opt, true);
  }
  function resize() { if (chart) chart.resize(); }

  window.CHARTS = { show, resize, milk, ages, spices, teas, sweets, boils, everyone };
})();
