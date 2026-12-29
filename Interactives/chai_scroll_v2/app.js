/* Make your chai: drag ingredients into a pan, turn the knob, pour it out — or boil it over, or burn it.
   The story panel only ever holds two things: the state and a voice, or what your choice means.
   Data: window.CHAI (from the survey, via ../chai/scripts/build_data.py). Temperature is simulated. */
(() => {
  /* ---------- the frame: lay out at a design size, scale to fit the window ---------- */
  // landscape windows get the desktop layout at >= 1280 x 900; portrait ones the phone layout at >= 390 x 870
  const FIT = { desk: [1280, 900], phone: [390, 870] };
  let isPhone = false;
  const PHONE = () => isPhone;
  function fitFrame() {
    const vw = innerWidth, vh = innerHeight;
    isPhone = vw < vh * 0.82;
    const [W, H] = FIT[isPhone ? 'phone' : 'desk'];
    const sc = Math.min(vw / W, vh / H, isPhone ? 2 : 1.25);
    const Wv = vw / sc, Hv = vh / sc;
    const root = document.documentElement;
    root.classList.toggle('m-phone', isPhone); root.classList.toggle('m-desk', !isPhone);
    root.style.setProperty('--vw', Wv / 100 + 'px'); root.style.setProperty('--vh', Hv / 100 + 'px');
    const fr = document.getElementById('frame');
    fr.style.width = Wv + 'px'; fr.style.height = Hv + 'px'; fr.style.transform = `scale(${sc})`;
  }
  fitFrame();
  addEventListener('resize', fitFrame);
  const D = window.CHAI || [];
  const N = D.length;
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pct = (n, d = N) => Math.round((100 * n) / d);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const count = (f) => D.filter(f).length;

  /* ---------- ingredients ---------- */
  const STAGES = ['before heating', 'while it heats', 'once it boils', 'after heat is off', 'in the cup'];
  const ING = {
    water:     { nm: 'water', img: 'water', kind: 'liquid', shelf: 'shLiquid', re: /\bwater\b/i },
    milk:      { nm: 'milk', img: 'milk', kind: 'liquid', shelf: 'shLiquid', re: /\bmilk\b/i },
    ginger:    { nm: 'ginger', img: 'ginger', kind: 'spice', shelf: 'shSpice', re: /ginger|adrak/i },
    cardamom:  { nm: 'cardamom', img: 'cardamom', kind: 'spice', shelf: 'shSpice', re: /cardamom|cardomom|elaichi/i },
    clove:     { nm: 'clove', img: 'clove', kind: 'spice', shelf: 'shSpice', re: /clove/i },
    cinnamon:  { nm: 'cinnamon', img: 'cinnamon', kind: 'spice', shelf: 'shSpice', re: /cinn?amon|cassia/i },
    pepper:    { nm: 'black pepper', img: 'pepper', kind: 'spice', shelf: 'shSpice', re: /pepper/i },
    tulsi:     { nm: 'tulsi', img: 'tulsi', kind: 'spice', shelf: 'shSpice', re: /tulsi/i },
    mint:      { nm: 'mint', img: 'mint', kind: 'spice', shelf: 'shSpice', re: /\bmint/i },
    masala:    { nm: 'chai masala', img: 'masala', kind: 'spice', shelf: 'shSpice', re: /masala/i },
    lemongrass:{ nm: 'lemongrass', img: 'lemongrass', kind: 'spice', shelf: 'shSpice', re: /lemon ?grass/i },
    saunf:     { nm: 'saunf', img: 'saunf', kind: 'spice', shelf: 'shSpice', re: /saunf|fennel|aniseed/i },
    saffron:   { nm: 'saffron', img: 'saffron', kind: 'spice', shelf: 'shSpice', re: /saffron|kesar/i },
    lemon:     { nm: 'lemon', img: 'lemon', kind: 'spice', shelf: 'shSpice', re: /lemon(?! ?grass)/i },
    ctc:       { nm: 'CTC', img: 'ctc', kind: 'tea', shelf: 'shTea', re: /\bctc\b|granul|tea powder/i },
    leaf:      { nm: 'loose leaf', img: 'leaf', kind: 'tea', shelf: 'shTea', re: /tea leaves|long leaf|leaf tea|darjeeling|orthodox/i },
    dust:      { nm: 'tea dust', img: 'ctc', kind: 'tea', shelf: 'shTea', re: /tea dust|tea powder/i },
    sugar:     { nm: 'sugar', img: 'sugar', kind: 'sweet', shelf: 'shTea', re: /sugar|khand/i },
    jaggery:   { nm: 'jaggery', img: 'jaggery', kind: 'sweet', shelf: 'shTea', re: /jaggery/i },
    honey:     { nm: 'honey', img: 'honey', kind: 'sweet', shelf: 'shTea', re: /honey/i },
  };
  const TEAS = ['ctc', 'leaf', 'dust'];
  const icon = (k, n) => `assets/ic/${k === 'sugar' && n > 1 ? 'sugar' + Math.min(n, 3) : ING[k].img}.png`;

  const uses = (d, k) => {
    const I = ING[k];
    if (k === 'water') return d.milk == null || d.milk < 5;
    if (k === 'milk') return d.milk > 0;
    if (I.kind === 'tea') return d.teas.includes(k);
    if (k === 'sugar') return /^sugar/.test(d.sweet || '');
    if (I.kind === 'sweet') return d.sweet === k;
    return d.extras.includes(k);
  };
  const stageOf = (d, k) => {
    const I = ING[k];
    if (k === 'milk') return d.milkIn;
    if (I.kind === 'tea') return d.teaIn;
    if (I.kind === 'sweet') return d.sweetIn;
    if (I.kind === 'spice') return d.spice[k] && d.spice[k].in != null ? d.spice[k].in : d.spiceIn;
    return null;
  };
  const COUNT = {};
  Object.keys(ING).forEach((k) => (COUNT[k] = count((d) => uses(d, k))));

  // facts the narrator uses
  const F = {
    spiceWhileHeats: count((d) => d.spiceIn === 1),
    teaAtBoil: count((d) => d.teaIn === 2),
    simmer: count((d) => d.boils === 4),
    shortBrew: count((d) => d.brew != null && d.brew <= 2),
    milkFirst: count((d) => d.milkIn === 0),
  };

  /* ---------- reader voices, by ingredient ---------- */
  const GEN = { m: 'Man', w: 'Woman' };
  const whoOf = (d) => [GEN[d.g] || 'Reader', d.age].filter(Boolean).join(', ');
  const short = (t) => (t.length > 26 ? t.slice(0, t.lastIndexOf(' ', 24) > 8 ? t.lastIndexOf(' ', 24) : 24) + '…' : t);
  const whereOf = (d) => short(whereFull(d));
  const whereFull = (d) => {
    const c = d.city && !/^(abroad|elsewhere|other)/i.test(d.city) ? d.city : '';
    return d.town && c && d.town !== c ? `${d.town}, ${c}` : d.town || c || (/^abroad/i.test(d.city || '') ? 'outside India' : 'somewhere in India');
  };
  // an RPG-style character for each reader, drawn from their gender and age (the face itself is made up, the person is not)
  const hashOf = (str) => { let h = 7; for (const ch of str || 'x') h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const SKIN = ['#F0CFA8', '#DDAE80', '#C18A5A', '#9A6540', '#7A4E30'];
  const SHIRT = ['#A8321F', '#3F5A6E', '#5E6B3A', '#C27A2C', '#7A4D6B', '#2F6F73', '#B5552E'];
  const BG = ['#F3D9B1', '#D9E3D0', '#E8D3E0', '#D4E0EA', '#F1DCC9'];
  function character(d, cls = 'char') {
    const h = hashOf(d.id), w = d.g === 'w';
    const old = /^(55|65)/.test(d.age || ''), mid = /^45/.test(d.age || '');
    const skin = SKIN[h % SKIN.length], shirt = SHIRT[(h >>> 3) % SHIRT.length], bg = BG[(h >>> 6) % BG.length];
    const hair = old ? '#C9C2B6' : mid ? '#5A514A' : ['#1E140D', '#2B1C12', '#3A2618'][(h >>> 9) % 3];
    const glasses = old ? (h >>> 11) % 3 !== 0 : (h >>> 11) % 4 === 0;
    const tache = !w && (h >>> 13) % 3 === 0;
    const bun = w && (h >>> 15) % 2 === 0;
    const bindi = w && (h >>> 17) % 3 === 0;
    const L = 'stroke="#241A11" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
    return `<svg class="${cls}" viewBox="0 0 120 140" aria-hidden="true">
      <rect width="120" height="140" fill="${bg}"/>
      ${w && !bun ? `<path d="M31 60C27 26 93 26 89 60L94 112C80 120 40 120 26 112Z" fill="${hair}" ${L}/>` : ''}
      <path d="M8 142C10 112 34 101 60 101S110 112 112 142Z" fill="${shirt}" ${L}/>
      <path d="M48 101Q60 116 72 101" fill="none" ${L}/>
      <rect x="51" y="82" width="18" height="21" fill="${skin}" ${L}/>
      <ellipse cx="36" cy="63" rx="5" ry="7" fill="${skin}" ${L}/><ellipse cx="84" cy="63" rx="5" ry="7" fill="${skin}" ${L}/>
      <ellipse cx="60" cy="60" rx="24" ry="28" fill="${skin}" ${L}/>
      ${bun ? `<circle cx="60" cy="27" r="10" fill="${hair}" ${L}/>` : ''}
      ${w ? `<path d="M36 60C34 30 86 30 84 60C78 46 64 40 52 45C45 48 39 53 36 60Z" fill="${hair}" ${L}/>`
          : old && (h >>> 19) % 2 ? `<path d="M36 58C35 46 40 40 44 38C42 46 40 52 38 60ZM84 58C85 46 80 40 76 38C78 46 80 52 82 60Z" fill="${hair}" ${L}/>`
          : `<path d="M36 56C33 30 87 28 84 56C80 46 70 41 58 42C48 43 41 48 36 56Z" fill="${hair}" ${L}/>`}
      <path d="M46 55Q51 52 56 55M64 55Q69 52 74 55" fill="none" ${L}/>
      <g class="eyes"><circle cx="51" cy="62" r="2.6" fill="#241A11"/><circle cx="69" cy="62" r="2.6" fill="#241A11"/></g>
      ${glasses ? `<g fill="none" ${L}><circle cx="51" cy="62" r="7.5"/><circle cx="69" cy="62" r="7.5"/><path d="M58.5 62H61.5"/></g>` : ''}
      ${bindi ? '<circle cx="60" cy="49" r="1.8" fill="#A8321F"/>' : ''}
      <path d="M60 64Q63 72 58 73" fill="none" ${L}/>
      <circle cx="45" cy="72" r="4" fill="#E8661C" opacity=".18"/><circle cx="75" cy="72" r="4" fill="#E8661C" opacity=".18"/>
      ${tache ? `<path d="M50 78Q60 72 70 78Q60 80 50 78Z" fill="${old ? '#C9C2B6' : hair}" ${L}/>` : ''}
      <path class="m-shut" d="M53 80Q60 86 67 80" fill="none" ${L}/>
      <path class="m-open" d="M53 79Q60 79 67 79Q65 88 60 88Q55 88 53 79Z" fill="#5A1E10" ${L}/>
    </svg>`;
  }
  const avatar = (d) => character(d, 'av');
  const PIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15s5-5.2 5-9A5 5 0 0 0 3 6c0 3.8 5 9 5 9z" fill="currentColor"/><circle cx="8" cy="6" r="1.8" fill="#FBF7EE"/></svg>';
  const personHTML = (d) => `<header class="c-person">${avatar(d)}<div class="c-id"><p class="c-who">${esc(whoOf(d))}</p><p class="c-where">${PIN}${esc(whereOf(d))}</p></div></header>`;
  const sentences = (t) => t.split(/(?<=[.!?…])\s+|\.\.+\s*/).map((s) => s.trim()).filter(Boolean);
  function excerpt(text, re) {
    const ss = sentences(text);
    const i = ss.findIndex((s) => re.test(s));
    if (i < 0) return null;
    let out = ss[i];
    if (out.length < 70 && ss[i + 1]) out += ' ' + ss[i + 1];
    if (out.length > 170) {
      let a = Math.max(0, out.search(re) - 60);
      if (a > 0) a = out.indexOf(' ', a) + 1;
      let cut = out.slice(a, a + 150);
      cut = cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\s]+$/, '');
      out = (a > 0 ? '…' : '') + cut + '…';
    }
    return out;
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const POOL = {};
  Object.keys(ING).forEach((k) => {
    const re = ING[k].re;
    POOL[k] = { quotes: [], facts: [] };
    D.forEach((d) => {
      const txt = [d.quote, d.other].filter(Boolean).join('. ');
      const ex = txt && re.test(txt) ? excerpt(txt, re) : null;
      if (ex && ex.length > 14) POOL[k].quotes.push({ d, text: ex });
      else if (uses(d, k)) POOL[k].facts.push(d);
    });
    shuffle(POOL[k].quotes); shuffle(POOL[k].facts);
  });

  const FORM = { whole: 'whole', crushed: 'crushed', grated: 'grated', sliced: 'sliced', powder: 'powdered', seeds: 'just the seeds', roasted: 'dry-roasted first', fresh: 'fresh', dried: 'dried', packaged: 'from a packet' };
  const MILKW = ['no milk at all', 'just a splash of {m}', 'about a quarter {m}', 'half water, half {m}', 'mostly {m}', 'all {m}, not a drop of water'];
  const MTYPE = { toned: 'toned milk', full: 'full-cream milk', skim: 'low-fat milk', plant: 'plant milk', condensed: 'condensed milk', powder: 'milk powder' };
  const BOILW = ["doesn't let it boil after the milk", 'boils it once after the milk', 'boils it twice after the milk', 'boils it three times or more', 'lets it simmer for a while'];
  const BREWW = ['under a minute', '1–2 minutes', '3–5 minutes', '5–10 minutes', 'more than 10 minutes', 'until the colour looks right'];
  function factLine(d, k) {
    const I = ING[k];
    const st = stageOf(d, k);
    const when = st != null ? ` It goes in ${STAGES[st]}.` : '';
    if (k === 'water' || k === 'milk') {
      const mw = (MILKW[d.milk] || 'some {m}').replace('{m}', MTYPE[d.milkType] || 'milk');
      return `Makes it with ${mw}${d.milk ? ', and ' + (BOILW[d.boils] || 'boils it till it looks right') : ''}.`;
    }
    if (I.kind === 'tea') return `Uses ${d.teas.filter((t) => ING[t]).map((t) => ING[t].nm).join(' and ') || 'tea'}, brewed ${BREWW[d.brew] || 'a while'}.${when}`;
    if (I.kind === 'sweet') return `Sweetens it with ${k === 'sugar' ? ({ sugar1: 'a little sugar', sugar2: '1 tsp of sugar', sugar3: '2 tsp of sugar or more' }[d.sweet]) : k}.${when}`;
    const f = d.spice[k] && d.spice[k].f.length ? d.spice[k].f.map((x) => FORM[x]).join(', ') : '';
    const others = d.extras.filter((x) => x !== k && ING[x]).map((x) => ING[x].nm);
    return `Adds ${I.nm}${f ? ' ' + f : ''}${others.length ? ', alongside ' + others.slice(0, 3).join(', ') : ''}.${when}`;
  }
  const SAT = ['before the flame', 'while it heats', 'at the boil', 'after the flame is off', 'in the cup'];
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // their first reaction, true to how they answered the survey
  function reaction(d, k, st) {
    const nm = ING[k].nm;
    if (k === 'water') return d.milk >= 5 ? "Water? Not in mine. I go all milk." : d.milk === 0 ? 'Water and tea, nothing else. Like me.' : 'Water first. Good start.';
    if (k === 'milk') return !d.milk ? 'Milk? I drink mine without.' : d.milk >= 4 ? 'More milk. That is how I like it.' : 'A little milk, yes.';
    if (uses(d, k)) {
      const rs = stageOf(d, k);
      if (rs == null || st == null) return `${cap(nm)}! I use it too.`;
      return rs === st ? `${cap(nm)} ${SAT[st]}? Same as me.` : `${cap(nm)} ${SAT[st]}? I add mine ${STAGES[rs]}.`;
    }
    return `Oh, ${nm}. Let me tell you something.`;
  }
  const firstPerson = (t) => t.replace(/^Makes/, 'I make').replace(/^Uses/, 'I use').replace(/^Sweetens/, 'I sweeten').replace(/^Adds/, 'I add')
    .replace(' boils it', ' boil it').replace("doesn't let it", "don't let it").replace(' lets it', ' let it');
  const seen = {};
  function pickVoice(k) {
    const P = POOL[k];
    const n = (seen[k] = (seen[k] || 0) + 1) - 1;
    if (P.quotes.length && (n % 3 !== 2 || !P.facts.length)) { const q = P.quotes[n % P.quotes.length]; return { d: q.d, text: q.text, quote: true, k }; }
    if (P.facts.length) { const d = P.facts[n % P.facts.length]; return { d, text: firstPerson(factLine(d, k)), quote: false, k }; }
    return null;
  }

  /* ---------- pacing ---------- */
  const PACE = 0.35;                                          // the pan runs at about a third of real speed
  const HOLD = { state: 7, voice: 11, data: 12, nudge: 6, end: 13 }; // seconds each card stays before the next may replace it
  let RT = 0;                                                 // real seconds since load (advanced by the frame loop)
  let queued = null;

  /* ---------- story: one card at a time, each a header and a body ---------- */
  const story = $('story');
  story.innerHTML = '<div class="st-head" id="stHead" aria-live="polite"></div><div class="st-stats" id="stStats" aria-live="polite"></div>';
  const stHead = $('stHead'), stStats = $('stStats');
  let cur = null, queue = [], lastStateKey = '';
  const SVGI = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
  const ICON = {
    hand: SVGI('<path d="M10 30c6-14 20-20 30-16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M33 8l8 6-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="36" r="6" fill="none" stroke="currentColor" stroke-width="3"/>'),
    leaf: SVGI('<path d="M10 38C10 18 24 8 40 8c0 18-12 30-30 30z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M10 38L30 18" stroke="currentColor" stroke-width="2.5"/>'),
    drop: SVGI('<path d="M24 6c8 12 13 19 13 25a13 13 0 0 1-26 0c0-6 5-13 13-25z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'),
    flame: SVGI('<path d="M24 5c3 9 12 13 12 25a12 12 0 0 1-24 0c0-7 4-10 6-14 1 5 3 7 5 8-1-8 0-13 1-19z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'),
    steam: SVGI('<path d="M14 40c-6-6 6-10 0-18s6-10 0-16M24 40c-6-6 6-10 0-18s6-10 0-16M34 40c-6-6 6-10 0-18s6-10 0-16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
    bubbles: SVGI('<circle cx="16" cy="30" r="7" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="20" r="5" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="33" cy="36" r="3" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="18" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="3"/>'),
    rise: SVGI('<path d="M6 36c6-5 12 5 18 0s12 5 18 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M24 28V6M15 14l9-9 9 9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
    dry: SVGI('<ellipse cx="24" cy="30" rx="18" ry="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 30l5-3 3 4 5-3" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M24 6v10M18 10l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
    smoke: SVGI('<path d="M12 34a8 8 0 0 1 2-15 10 10 0 0 1 19-2 8 8 0 0 1 3 17z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M18 42h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
    cup: SVGI('<path d="M8 16h26l-3 20a5 5 0 0 1-5 4H16a5 5 0 0 1-5-4z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M34 20c7 0 7 10-1 10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M17 11c-2-2 2-3 0-6M25 11c-2-2 2-3 0-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>'),
    off: SVGI('<path d="M24 5c3 9 12 13 12 25a12 12 0 0 1-24 0c0-7 4-10 6-14 1 5 3 7 5 8-1-8 0-13 1-19z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" opacity=".4"/><path d="M8 8l32 32" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
    spill: SVGI('<path d="M6 30c4-10 32-10 36 0" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 30c0 6 4 4 5 10M38 30c0 6-4 4-5 10M24 32v8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
  };
  function cardHTML(c) {
    if (c.kind === 'voice' || c.kind === 'end') {
      const d = c.d;
      let t = esc(c.text);
      if (c.quote && c.k) t = t.replace(new RegExp(`(${ING[c.k].re.source})`, 'i'), '<mark>$1</mark>');
      return `<article class="card c-voice rpg">
        <div class="rpg-who">${character(d)}<p class="rpg-tag">a reader, watching you cook</p></div>
        <div class="rpg-box">
          <p class="rpg-name">${esc(whoOf(d))} <span>${PIN}${esc(whereOf(d))}</span></p>
          <p class="rpg-text">${c.react ? `<b>${esc(c.react)}</b> ` : ''}${c.quote ? '“' + t + '”' : t}</p>
          <p class="rpg-foot"><span>calls it “${esc(d.name)}”</span>${c.k ? `<img src="${icon(c.k)}" alt="">` : ''}<i class="rpg-next">▼</i></p>
        </div></article>`;
    }
    if (c.kind === 'data') {
      return `<article class="stat">${c.type ? `<p class="st-k">${c.img ? `<img src="${c.img}" alt="">` : ''}<span>${esc(c.type)}</span></p>` : ''}
        <div class="st-row"><span class="st-num">${esc(c.num)}</span><h2 class="st-h">${esc(c.head)}</h2></div><p class="st-b">${c.body}</p>${c.bars || ''}</article>`;
    }
    return `<article class="card c-state ${c.cls || ''}${c.kind === 'nudge' ? ' c-nudge' : ''}">${ICON[c.icon] ? `<header class="c-top"><span class="c-ic">${ICON[c.icon]}</span></header>` : ''}
      <h1 class="c-h">${esc(c.head)}</h1>${c.body ? `<p class="c-b">${esc(c.body)}</p>` : ''}</article>`;
  }

  const typers = {};
  // the reader's words type out like a game's dialogue box; tap to finish the line
  function typeOut(el, art, slot = 'story') {
    clearInterval(typers[slot]);
    const nodes = [];
    const walk = (n) => n.childNodes.forEach((c) => (c.nodeType === 3 ? nodes.push([c, c.textContent]) : walk(c)));
    walk(el); nodes.forEach(([n]) => (n.textContent = ''));
    let i = 0, j = 0;
    art.classList.add('typing');
    const done = () => { clearInterval(typers[slot]); nodes.forEach(([n, t]) => (n.textContent = t)); art.classList.remove('typing'); art.classList.add('typed'); };
    art.addEventListener('click', done);
    typers[slot] = setInterval(() => {
      for (let k = 0; k < 2; k++) {
        if (i >= nodes.length) return done();
        const [n, t] = nodes[i];
        n.textContent = t.slice(0, ++j);
        if (j >= t.length) { i++; j = 0; }
      }
    }, 45);
  }
  function show(c) {
    if (c.kind === 'voice' || c.kind === 'end') return;          // no reader dialogue any more
    if (c.kind === 'data') {                                    // stats for what you just added: they stay until the next thing
      stStats.innerHTML = cardHTML(c);
      return;
    }
    stHead.innerHTML = cardHTML(c);                             // the header: always the state of things
    cur = { ...c, until: RT + (c.hold != null ? c.hold : c.cls === 'hot' || c.kind === 'nudge' ? HOLD[c.kind] || 6 : 0.8) };
    if (c.kind === 'state') lastStateKey = c.head;
  }
  function enqueue(c) {
    if (c.kind !== 'state') return show(c);
    queue = [c];                                               // only the newest state waits its turn
  }
  /* ---------- a reader's line, as a chat bubble over the pan: only the words ---------- */
  const sayEl = $('say');
  let sayUntil = 0;
  function bubble(v) {
    // a message from a reader: their face, then their words
    const t = esc(v.text);
    sayEl.classList.remove('out');
    sayEl.hidden = false;
    sayEl.innerHTML = `<div class="say-av">${character(v.d, 'say-face')}</div><div class="say-b"><p>${v.react ? esc(v.react) + ' ' : ''}${v.quote ? '“' + t + '”' : t}</p></div>`;
    const b = sayEl.querySelector('.say-b'), p = b.firstElementChild;
    const n = p.textContent.length;
    sayUntil = RT + 3.5 + n / 44 + n / 17;               // typing time, then time to read it
    typeOut(p, b, 'say');
  }
  function hideBubble(now) {
    if (sayEl.hidden) return;
    sayUntil = 0;
    clearInterval(typers.say);
    if (now) { sayEl.hidden = true; return; }
    sayEl.classList.add('out');
    setTimeout(() => { if (sayEl.classList.contains('out')) sayEl.hidden = true; }, 350);
  }
  sayEl.addEventListener('click', () => { if (sayEl.querySelector('.typed')) hideBubble(); });

  function storyTick() {
    if (sayUntil && RT > sayUntil) hideBubble();
    if (cur && RT < cur.until) return;
    if (queue.length) show(queue.shift());
  }
  const stateCard = () => { const [head, body, cls = '', ic = 'flame'] = headline(); return { kind: 'state', head, body, cls, icon: ic }; };
  function say(head, body, icon = 'hand') { show({ kind: 'nudge', head, body, icon }); }

  function barsHTML(rows, youIdx, total) {
    const max = Math.max(...rows.map((r) => r.n), 1);
    return `<div class="bars">${rows.map((r, i) => {
      const w = (100 * r.n) / max, you = i === youIdx;
      const tag = you ? `<span class="yt${w > 70 ? ' in' : ''}" style="${w > 70 ? `right:${100 - w}%` : `left:${w}%`}">${w > 70 ? 'you →' : '← you'}</span>` : '';
      return `<div class="bar${you ? ' you' : ''}"><span class="lb">${r.lb}</span><span class="tr"><span class="fi" style="width:${w}%"></span>${tag}</span><span class="n">${pct(r.n, total)}%</span></div>`;
    }).join('')}</div>`;
  }
  // what your choice means, as a header (a number and what it counts) and a body (where you sit)
  function ingData(k, st) {
    const I = ING[k];
    const img = icon(k, S.sugar);
    const TYPE = { liquid: k, tea: 'tea', spice: 'spice', sweet: 'sweetener' }[I.kind];
    const out = (o) => ({ ...o, type: TYPE });
    if (k === 'water') {
      const users = D.filter((d) => d.milk != null);
      const mf = milkFrac();
      const yIdx = mf === 0 ? 0 : mf === 1 ? 5 : clamp(Math.round(mf * 5), 1, 4);
      const LB = ['no milk', 'a splash', 'a quarter', 'half', 'mostly milk', 'all milk'];
      const rows = LB.map((lb, i) => ({ lb, n: users.filter((d) => d.milk === i).length }));
      return out({ kind: 'data', img, num: `${pct(COUNT.water)}%`, head: 'of readers put water in their chai',
        body: `Your pan is <b>${Math.round((1 - mf) * 100)}% water</b> so far. ${pct(rows[yIdx].n, users.length)}% of readers make theirs about this milky.`, bars: barsHTML(rows, yIdx, users.length) });
    }
    if (I.kind === 'sweet') {
      const order = [['none', 'nothing'], ['sugar1', '< 1 tsp sugar'], ['sugar2', '1 tsp sugar'], ['sugar3', '2+ tsp sugar'], ['jaggery', 'jaggery'], ['honey', 'honey'], ['free', 'sweetener']];
      const yours = k === 'sugar' ? (S.sugar === 1 ? 'sugar2' : 'sugar3') : k;
      const yi = order.findIndex((o) => o[0] === yours);
      const rows = order.map(([v, lb]) => ({ lb, n: count((d) => d.sweet === v) }));
      return out({ kind: 'data', img, num: `${pct(COUNT[k])}%`, head: `of readers sweeten with ${I.nm}`,
        body: `You're with the <b>${pct(rows[yi].n)}%</b> who use ${order[yi][1]}. Nearly a third take no sweetener at all.`, bars: barsHTML(rows, yi, N) });
    }
    const withSt = D.filter((d) => uses(d, k) && stageOf(d, k) != null);
    const rows = STAGES.map((lb, i) => ({ lb, n: withSt.filter((d) => stageOf(d, k) === i).length }));
    const enough = withSt.length >= 3;
    const top = rows.reduce((a, r, i) => (r.n > rows[a].n ? i : a), 0);
    const body = !enough
      ? `So few readers named it that there is no pattern yet. You're in rare company.`
      : st === top
        ? `You added it <b>${STAGES[st]}</b>, the most common moment. ${pct(rows[st].n, withSt.length)}% of them do the same.`
        : `You added it <b>${STAGES[st]}</b>, like ${pct(rows[st].n, withSt.length)}% of them. Most add it ${STAGES[top]}.`;
    const nm = k === 'ctc' ? 'CTC tea' : k === 'leaf' ? 'loose-leaf tea' : I.nm;
    return out({ kind: 'data', img, num: `${pct(COUNT[k])}%`, head: k === 'milk' ? 'of readers add milk' : `of readers put ${nm} in their chai`, body, bars: enough ? barsHTML(rows, st, withSt.length) : '' });
  }

  /* ---------- state ---------- */
  let S;
  function fresh() {
    return {
      phase: 'cook', T: 25, heat: false, water: 0, milk: 0, items: {}, sugar: 0, strength: 0, foam: 0, boils: 0, foamTop: false, topTime: 0,
      level: 1, flame: 0, burn: 0, spill: 0, fail: null, everHeated: false, boiled: false, simT: 0, started: false, now: 0,
      samples: [], marks: [], bands: [], log: [], heatAt: null, offAt: null, rv: {}, stagesUsed: {}, vessel: null, pourT: null,
    };
  }
  const vol = () => S.water + S.milk;
  const milkFrac = () => (vol() ? S.milk / vol() : 0);
  const teaIn = () => TEAS.some((k) => S.items[k]);
  const ready = () => S.phase === 'cook' && teaIn() && vol() && S.boiled && S.level > 0.05;
  function stageNow() {
    if (!S.everHeated) return 0;
    if (S.heat) return S.boiled ? 2 : 1;
    return S.boiled ? 3 : 1;
  }
  const closeBand = () => { const b = S.bands[S.bands.length - 1]; if (b && b[1] == null) b[1] = S.simT; };

  // the state of the pan, as [header, body, class, icon]
  function headline() {
    const v = vol();
    const n = S.boils;
    if (!v && !Object.keys(S.items).length && !S.sugar) return ['Do you make chai the Indian way?', `${N} readers told us how they make theirs. Cook yours the way you do at home, and they’ll lean over your shoulder with tips.`, '', ''];
    if (!v) return S.heat && S.T > 120
      ? ["Something's smoking!", 'Dry spices scorch fast. Add water or milk, quickly.', 'hot', 'smoke']
      : ['Spices first, then?', 'A few readers dry-roast them. Now add water or milk.', '', 'leaf'];
    if (!S.everHeated) return [S.milk && !S.water ? "The milk's in." : S.water && !S.milk ? "The water's in." : 'Water and milk, in.', 'Add anything else that goes in cold. Then pick a flame to light the stove.', '', 'drop'];
    if (S.heat) {
      if (S.level <= 0.05) return ["It's burning!", 'The pan is almost dry. Turn off the flame, now.', 'hot', 'smoke'];
      if (S.level < 0.45) return ["It's boiling down.", 'Half of it has steamed away. Turn it off before it scorches.', 'hot', 'dry'];
      if (S.milk && (S.foamTop || S.foam > 0.6)) return ['The milk is climbing!', 'It is rising to the rim. Turn off the flame before it spills.', 'hot', 'rise'];
      if (S.T >= 99 && S.flame === 1) return ['A gentle simmer.', S.milk ? `A slow flame keeps the milk from climbing. ${F.simmer} readers simmer theirs.` : 'A slow flame, small bubbles. Turn it up for a rolling boil.', '', 'bubbles'];
      if (S.T >= 99) return n
        ? [`Boiled ×${n}. Still bubbling.`, 'Turn it off to let it settle, or let it rise once more.', 'hot', 'bubbles']
        : ["It's at a rolling boil.", S.milk ? 'Big bubbles everywhere. Keep an eye on the milk.' : teaIn() ? 'The tea is giving up its colour.' : `${F.teaAtBoil} readers add their tea right about now.`, 'hot', 'bubbles'];
      if (S.T >= 80) return ['Bubbles at the edge.', "It's simmering. The boil is close.", '', 'bubbles'];
      if (S.T >= 45) return ["It's warming up.", `Wisps of steam. ${F.spiceWhileHeats} readers drop their spices in about now.`, '', 'steam'];
      return ['The flame is on.', 'A cold pan takes a while. Drop things in as you would at home.', '', 'flame'];
    }
    if (S.boiled && teaIn()) return [n ? `Boiled ×${n}. It's settling.` : 'Off the boil.', "That's chai. Pour it, or turn the flame up for one more boil.", '', 'cup'];
    if (S.boiled) return ['Off the boil.', 'No tea yet? Add some now and let it steep in the heat.', '', 'off'];
    return ['The flame is off.', "It's cooling down. Turn the flame back on to keep going.", '', 'off'];
  }
  // a changed state waits its turn behind what you're reading, unless it's urgent
  function syncStory() {
    if (S.phase !== 'cook') return;
    const c = stateCard();
    if (c.head === lastStateKey || queue.some((q) => q.kind === 'state' && q.head === c.head)) return;
    const urgent = c.cls === 'hot' && !(cur && cur.cls === 'hot');
    if (urgent) show(c); else enqueue(c);
  }

  /* ---------- larder ---------- */
  const HEAP = [[-22, -20, 1, -30], [44, -26, .95, 40], [-26, 38, 1.05, 70], [50, 34, 1, -60], [12, 4, 1.15, 10], [8, 52, .9, -15]];
  const shelves = { shLiquid: $('shLiquid'), shSpice: $('shSpice'), shTea: $('shTea') };
  const tiles = {};
  Object.keys(ING).forEach((k) => {
    const I = ING[k];
    const b = document.createElement('button');
    b.className = 'ing'; b.dataset.k = k;
    b.setAttribute('aria-label', `Add ${I.nm}`);
    if (I.kind === 'liquid') b.innerHTML = `<img src="${icon(k)}" alt=""><span class="nm">${I.nm}</span>`;
    else {
      const h = hashOf(k);
      b.innerHTML = `<span class="pile">${HEAP.map(([x, y, sc, r], i) => `<img src="${icon(k)}" alt="" style="left:${x}%;top:${y}%;width:${sc * 62}%;transform:rotate(${r + ((h >>> i) % 40) - 20}deg)">`).join('')}</span><span class="nm">${I.nm}</span>`;
    }
    if (k === 'dust') b.querySelectorAll('img').forEach((im) => { im.style.filter = 'brightness(.7) contrast(1.2)'; });
    b.style.setProperty('--i', shelves[I.shelf].querySelectorAll('.ing').length + (I.shelf === 'shTea' ? 12 : 0));
    shelves[I.shelf].appendChild(b);
    tiles[k] = b;
  });
  function refreshTile(k) {
    const t = tiles[k];
    const n = k === 'water' ? S.water : k === 'milk' ? S.milk : k === 'sugar' ? S.sugar : S.items[k] ? 1 : 0;
    t.classList.toggle('used', n > 0 && ING[k].kind !== 'liquid' && k !== 'sugar');
    let q = t.querySelector('.qty');
    if ((ING[k].kind === 'liquid' || k === 'sugar') && n > 0) {
      if (!q) { q = document.createElement('span'); q.className = 'qty'; t.appendChild(q); }
      q.textContent = k === 'sugar' ? `${n} tsp` : `×${n}`;
    } else if (q) q.remove();
    if (k === 'sugar') t.querySelectorAll('img').forEach((im) => (im.src = icon('sugar', Math.max(1, S.sugar + 1))));
  }

  /* ---------- drag & drop ---------- */
  const ghost = $('ghost'), stove = $('stove'), panSvg = $('pan');
  let drag = null;
  function toPan(x, y) {
    const p = panSvg.createSVGPoint(); p.x = x; p.y = y;
    return p.matrixTransform(panSvg.getScreenCTM().inverse());
  }
  const overPan = (x, y) => { const p = toPan(x, y); return Math.hypot(p.x - 210, p.y - 210) < 195; };
  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('.ing');
    if (!t || e.button > 0 || S.phase !== 'cook') return;
    drag = { k: t.dataset.k, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId };
    t.setPointerCapture?.(e.pointerId);
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) {
      drag.moved = true;
      ghost.innerHTML = `<img src="${icon(drag.k, S.sugar + 1)}" alt="">`;
      ghost.style.display = 'block';
      document.body.classList.add('dragging');
    }
    if (drag.moved) {
      ghost.style.transform = `translate(${e.clientX - 36}px, ${e.clientY - 36}px) rotate(${(e.clientX - drag.x0) * 0.05}deg)`;
      stove.classList.toggle('over', overPan(e.clientX, e.clientY));
    }
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    ghost.style.display = 'none'; document.body.classList.remove('dragging'); stove.classList.remove('over');
    if (e.type === 'pointercancel') return;
    if (!d.moved) add(d.k, null);
    else if (overPan(e.clientX, e.clientY)) add(d.k, [e.clientX, e.clientY]);
  };
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);
  document.addEventListener('keydown', (e) => {
    const t = e.target.closest && e.target.closest('.ing');
    if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); add(t.dataset.k, null); }
  });

  /* ---------- adding ---------- */
  const itemsG = $('items'), granG = $('granules');
  const floaters = [];
  function add(k, at) {
    if (S.phase !== 'cook') return;
    const I = ING[k];
    if (I.kind === 'liquid' && vol() >= 6) return say('The pan is full.', 'There is no room for more. Time to turn up the heat.', 'drop');
    if (k === 'sugar' && S.sugar >= 3) return say('That is a lot of sugar.', `Three spoons is where the survey stops counting. ${count((d) => d.sweet === 'sugar3')} readers go that far.`, 'cup');
    if (I.kind !== 'liquid' && k !== 'sugar' && S.items[k]) return say(`The ${I.nm} is already in.`, 'Try something else from the larder, or turn up the heat.', 'leaf');
    S.started = true;
    const st = stageNow();
    if (k === 'water') S.water++;
    else if (k === 'milk') S.milk++;
    else if (k === 'sugar') S.sugar++;
    if (I.kind !== 'liquid' && !S.items[k]) S.items[k] = { st, t: S.simT };
    if (S.stagesUsed[k] == null) S.stagesUsed[k] = st;
    if (I.kind === 'liquid') {
      // fresh liquid cools the pan and tops it up
      const v = vol();
      S.T = (S.T * (v - 1) + 22) / v;
      S.level = Math.min(1, (S.level * (v - 1) + 1) / v);
      if (S.level > 0.3) S.burn = Math.max(0, S.burn - 0.5);
      if (k === 'milk') { S.foam = 0; S.foamTop = false; }
    }
    S.marks.push({ t: S.simT, k, n: k === 'sugar' ? S.sugar : k === 'water' ? S.water : k === 'milk' ? S.milk : 1 });
    S.log.push({ type: 'add', k });
    placeItem(k, at);
    stoveEl.classList.remove('plop'); void stoveEl.offsetWidth; stoveEl.classList.add('plop');
    refreshTile(k);
    // a reader speaks first, then the numbers; anything older that was waiting is dropped
    const data = ingData(k, st);
    show(data);
    updateUI();
  }

  function placeItem(k, at) {
    const I = ING[k];
    if (I.kind === 'liquid') return ripple();
    let x, y;
    if (at) {
      const p = toPan(at[0], at[1]); x = p.x; y = p.y;
      const dx = x - 210, dy = y - 210, d = Math.hypot(dx, dy);
      if (d > 110) { x = 210 + (dx / d) * 110; y = 210 + (dy / d) * 110; }
    } else {
      const a = Math.random() * Math.PI * 2, rr = 30 + Math.random() * 80;
      x = 210 + Math.cos(a) * rr; y = 210 + Math.sin(a) * rr;
    }
    if (I.kind === 'tea') {
      const g = svgEl('g', {}, granG);
      const n = k === 'leaf' ? 46 : 80;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * 70;
        const p = { cx: x + Math.cos(a) * rr, cy: y + Math.sin(a) * rr };
        if (k === 'leaf') svgEl('ellipse', { ...p, rx: 2 + Math.random() * 3, ry: 1 + Math.random() * 1.5, transform: `rotate(${Math.random() * 180} ${p.cx} ${p.cy})`, fill: '#2b1a0e' }, g);
        else svgEl('circle', { ...p, r: k === 'dust' ? 0.8 + Math.random() : 1.3 + Math.random() * 1.6, fill: Math.random() < 0.5 ? '#1e120a' : '#4a2a14' }, g);
      }
      return;
    }
    const size = k === 'sugar' ? 34 : 44;
    const img = svgEl('image', { href: icon(k), width: size, height: size, x: -size / 2, y: -size / 2 }, itemsG);
    img._p = { x, y, r: Math.random() * 360, ph: Math.random() * 6.28, born: S.simT };
    floaters.push(img);
  }
  const ripples = [];
  function ripple() { ripples.push({ el: svgEl('circle', { cx: 210, cy: 210, r: 10, fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: 0.8 }, itemsG.parentNode), r: 10 }); }

  /* ---------- the flame: a regulator to turn, three flames to tap ---------- */
  const knob = $('heatBtn'), pourBtn = $('pourBtn');         // knob is now only "make it again"
  knob.addEventListener('click', () => { if (S.phase === 'fail' || S.phase === 'done') reset(); });
  const kitchenEl = $('kitchen');
  const heatEl = $('heat'), reg = $('reg'), lvlBtns = [...heatEl.querySelectorAll('.lvl')];
  const FLAME = ['off', 'slow', 'fast', 'faster'];
  const MULT = [0, 0.5, 1, 3];                                // how hard each flame heats the pan
  const ANG = [-90, -30, 30, 90];                             // where the regulator points for each
  function setFlame(l) {
    if (S.phase !== 'cook') return;
    l = clamp(l, 0, 3);
    if (l === S.flame) return;
    if (l > 0 && !vol() && !Object.keys(S.items).length && !S.sugar) {
      return say('An empty pan?', `Start with water or milk. ${F.milkFirst} readers put the milk in before anything else.`, 'drop');
    }
    const was = S.heat;
    S.started = true;
    S.flame = l; S.heat = l > 0;
    S.everHeated = true;
    if (S.heat !== was) {
      if (S.heat && S.heatAt == null) S.heatAt = RT;
      if (!S.heat && S.offAt == null) S.offAt = RT;
      if (S.heat) S.bands.push([S.simT, null]); else closeBand();
      S.log.push({ type: S.heat ? 'heat' : 'off' });
    }
    updateUI();
    syncStory();
  }
  lvlBtns.forEach((b) => b.addEventListener('click', () => { const l = +b.dataset.l; setFlame(S.flame === l ? 0 : l); }));
  // the regulator: tap to click it round a notch, or drag it to a setting
  let regDrag = null;
  const regAngle = (e) => { const r = reg.getBoundingClientRect(); return (Math.atan2(e.clientX - (r.left + r.width / 2), (r.top + r.height / 2) - e.clientY) * 180) / Math.PI; };
  reg.addEventListener('pointerdown', (e) => { regDrag = { x: e.clientX, y: e.clientY, moved: false }; reg.setPointerCapture?.(e.pointerId); });
  reg.addEventListener('pointermove', (e) => {
    if (!regDrag) return;
    if (!regDrag.moved && Math.hypot(e.clientX - regDrag.x, e.clientY - regDrag.y) < 6) return;
    regDrag.moved = true;
    const a = regAngle(e);
    let best = 0;
    ANG.forEach((g, i) => { if (Math.abs(g - a) < Math.abs(ANG[best] - a)) best = i; });
    setFlame(best);
  });
  reg.addEventListener('pointerup', () => { if (regDrag && !regDrag.moved) setFlame((S.flame + 1) % 4); regDrag = null; });
  reg.addEventListener('pointercancel', () => { regDrag = null; });
  reg.addEventListener('click', (e) => { if (e.detail === 0) setFlame((S.flame + 1) % 4); }); // keyboard Enter/Space
  reg.addEventListener('keydown', (e) => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); setFlame(S.flame + d); }
    if (e.key === 'Home') setFlame(0);
    if (e.key === 'End') setFlame(3);
  });

  /* ---------- simulation ---------- */
  const liquid = $('liquid'), foam = $('foam'), bubbleG = $('bubblesG'), flames = $('flames'), steam = $('steam');
  const stain = $('stain'), scorch = $('scorch'), overflowP = $('overflow'), puddle = $('puddle');
  const bubbles = [];
  for (let i = 0; i < 46; i++) bubbles.push({ el: svgEl('circle', { r: 0, 'stroke-width': 1.5 }, bubbleG), life: 0 });
  const tipsG = $('flameTips');
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, r = 184;
    const g0 = svgEl('g', { transform: `translate(${210 + Math.cos(a) * r} ${210 + Math.sin(a) * r}) rotate(${(a * 180) / Math.PI + 90})` }, tipsG);
    const g = svgEl('g', { class: 'tip-sc' }, g0);
    const p = svgEl('path', { d: 'M0 0c-6-6-5-14 0-22c5 8 6 16 0 22z', fill: i % 2 ? '#3d7bd9' : '#5b95ea', class: 'flame-tip' }, g);
    p.style.animationDelay = (Math.random() * 0.3).toFixed(2) + 's';
  }

  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const hex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const hexToArr = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const C = { water: [205, 225, 228], milk: [246, 238, 222], blackTea: [92, 42, 14], milkTea: [176, 118, 70], spice: [190, 150, 70], burnt: [28, 14, 6] };
  function liquidColor() {
    const mf = milkFrac();
    let c = mix(C.water, C.milk, mf);
    const spices = Object.keys(S.items).filter((k) => ING[k].kind === 'spice').length;
    if (spices) c = mix(c, C.spice, Math.min(0.25, spices * 0.05) * Math.min(1, S.T / 90));
    if (S.items.jaggery || S.items.honey) c = mix(c, [200, 150, 80], 0.1);
    c = mix(c, mix(C.blackTea, C.milkTea, Math.pow(mf, 0.7)), S.strength);
    return hex(mix(c, C.burnt, S.burn));
  }

  let last = performance.now(), sampleAcc = 0;
  function tick(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
    step(dt, now);
    requestAnimationFrame(tick);
  }
  let fake = 0; // test hook: advance by `sec` seconds
  window.__chaiStep = (sec) => { for (let i = 0; i < sec * 30; i++) { fake += 1000 / 30; step(1 / 30, fake); } };

  function step(dt, now) {
    RT += dt;
    storyTick();
    if (S.phase === 'done' && S.card && S.card.at != null && RT >= S.card.at) { S.card.at = null; setView('card'); }
    if (S.phase === 'cook') cook(dt);
    if (S.phase === 'fail') S.spill = Math.min(1, S.spill + dt * 0.3);
    if (S.phase === 'pour' && S.pourT != null) pourStep(dt * 1.6);
    if (S.phase === 'cook' || S.phase === 'fail') render(now, dt);
    sampleAcc += dt;
    if (S.phase === 'cook' && S.started && sampleAcc > 0.25) { sampleAcc = 0; S.samples.push([S.simT, S.T, S.heat ? 1 : S.everHeated ? 0 : -1]); drawChart(); updateUI(); syncStory(); }
    guideTick += dt;
    if (guideTick > 0.3) { guideTick = 0; guide(); }
  }

  function cook(rdt) {
    if (S.started) S.simT += rdt;
    const dt = rdt * PACE;
    const v = vol(), wet = v && S.level > 0;
    const M = MULT[S.flame];
    if (S.heat) {
      if (wet) S.T = Math.min(100, S.T + (11 / Math.sqrt(v)) * dt * M * (1 - (S.T - 25) / 140));
      else S.T = Math.min(230, S.T + 16 * dt * M);
    } else S.T = Math.max(25, S.T - (S.T - 24) * 0.077 * dt);
    if (v && S.T >= 99.5 && !S.boiled) { S.boiled = true; S.log.push({ type: 'boil' }); }
    // a rolling boil reduces the pan; let it go and it burns
    if (wet && S.heat && S.T >= 99.5) {
      S.level = Math.max(0, S.level - (dt * 0.05 * M) / Math.sqrt(v));
      S.strength = Math.min(1, S.strength + dt * 0.02);
    }
    if (v && S.level <= 0 && S.T > 100) S.burn = clamp((S.T - 100) / 50, 0, 1);
    if (S.T >= 150) return fail('burn');
    if (teaIn() && wet) {
      const amount = TEAS.filter((k) => S.items[k]).length;
      S.strength = Math.min(1, S.strength + dt * (0.012 + 0.07 * Math.pow(S.T / 100, 3)) * (0.8 + amount * 0.4));
    }
    // milk climbs at the boil; reaching the rim counts as a boil; staying there spills it
    if (S.milk && wet) {
      // a slow flame only simmers: the milk stirs but never climbs to the rim
      const hotBoil = S.heat && S.T >= 99, cap = S.flame === 1 ? 0.45 : 1;
      if (hotBoil && S.foam < cap) S.foam = Math.min(cap, S.foam + dt * 0.5 * M);
      else if (!hotBoil || S.foam > cap) S.foam = Math.max(hotBoil ? cap : 0, S.foam - dt * (S.heat ? 0.15 : 0.6));
      if (S.foam >= 1 && !S.foamTop) { S.foamTop = true; S.topTime = 0; S.boils++; S.log.push({ type: 'mboil', n: S.boils }); S.marks.push({ t: S.simT, ev: 'boil ×' + S.boils }); onMilkBoil(); }
      if (S.foamTop) {
        if (S.heat) S.topTime += rdt;
        if (S.topTime > 7) return fail('over');
        if (S.foam < 0.55) S.foamTop = false;
      }
    }
  }

  function onMilkBoil() {
    const n = Math.min(S.boils, 3);
    const W = ['', 'once', 'twice', 'three times or more'];
    show({ kind: 'state', head: `It boiled${S.boils > 1 ? ' again' : ''}! ×${S.boils}`, body: `The milk touched the rim. ${count((d) => d.boils === n)} readers boil it ${W[n]} after the milk. Turn it off now, or it spills.`, cls: 'hot', icon: 'rise', hold: 6 });
  }

  function fail(type) {
    S.phase = 'fail'; S.fail = type; S.heat = false; S.flame = 0; closeBand(); hideBubble();
    S.marks.push({ t: S.simT, ev: type === 'over' ? 'boiled over' : 'burnt' });
    S.samples.push([S.simT, S.T, 0]);
    stove.classList.add('failed');
    $('larder').classList.add('off');
    if (type === 'burn') { steam.classList.add('smoke'); S.burn = 1; }
    if (type === 'over') S.foam = 1;
    const dry = !vol();
    const line = type === 'over'
      ? `Milk all over the stove. ${F.simmer} readers turn it down to a simmer to dodge exactly this.`
      : dry ? 'The spices scorched in a dry pan. Add water before you light the stove.'
        : `The pan boiled dry and scorched. ${F.shortBrew} of ${N} readers brew for five minutes or less.`;
    queue = [];
    show({ kind: 'state', head: type === 'over' ? 'It boiled over.' : 'It burned.', body: line, cls: 'fail', icon: type === 'over' ? 'spill' : 'smoke', hold: 1e9 });
    drawChart();
    updateUI();
  }

  function render(now, dt) {
    const v = vol();
    const L = S.level;
    liquid.setAttribute('r', (108 + 42 * L).toFixed(1));
    liquid.setAttribute('opacity', v ? (Math.min(1, 0.55 + v * 0.15) * (L > 0 ? 1 : 0.85)).toFixed(2) : 0);
    liquid.setAttribute('fill', liquidColor());
    const sw = v ? 42 * (1 - L) : 0;
    stain.setAttribute('r', (150 - sw / 2).toFixed(1)); stain.setAttribute('stroke-width', sw.toFixed(1));
    scorch.setAttribute('opacity', (S.burn * 0.9).toFixed(2));
    granG.setAttribute('opacity', (1 - S.strength * 0.75).toFixed(2));
    const s = S.T > 80 && S.phase === 'cook' ? (Math.min(S.T, 100) - 80) / 20 : 0;
    [...granG.children].forEach((g, i) => g.setAttribute('transform', `translate(${Math.sin(now / 400 + i) * 4 * s} ${Math.cos(now / 500 + i) * 4 * s})`));
    const heatF = S.phase === 'cook' ? clamp((S.T - 60) / 40, 0, 1) : 0;
    floaters.forEach((img) => {
      const p = img._p;
      const drop = Math.max(0, 1 - (S.simT - p.born) * 3);
      const a = Math.atan2(p.y - 210, p.x - 210);
      p.x += (Math.cos(a + 1.4) * heatF * 22 + Math.sin(now / 900 + p.ph) * 3) * dt;
      p.y += (Math.sin(a + 1.4) * heatF * 22 + Math.cos(now / 800 + p.ph) * 3) * dt;
      const d = Math.hypot(p.x - 210, p.y - 210); if (d > 118) { p.x = 210 + ((p.x - 210) / d) * 118; p.y = 210 + ((p.y - 210) / d) * 118; }
      p.r += heatF * 20 * dt;
      const sc = (1 + drop * 0.8) * (v ? 0.92 + 0.05 * Math.sin(now / 500 + p.ph) : 1);
      img.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.r.toFixed(1)}) scale(${sc.toFixed(3)})`);
      img.setAttribute('opacity', v ? (0.95 - S.strength * 0.35).toFixed(2) : 1);
      img.style.filter = S.burn > 0.3 ? `brightness(${1 - S.burn * 0.7})` : '';
    });
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i]; r.r += dt * 260;
      r.el.setAttribute('r', r.r); r.el.setAttribute('opacity', Math.max(0, 0.8 - r.r / 180));
      if (r.r > 150) { r.el.remove(); ripples.splice(i, 1); }
    }
    const wet = v && L > 0 && S.phase === 'cook';
    const rate = !wet ? 0 : S.T < 65 ? 0 : S.T < 90 ? ((S.T - 65) / 25) * 12 : 12 + (S.T - 90) * 6;
    bubbles.forEach((b) => {
      if (b.life <= 0 && Math.random() < (rate * dt) / 6) {
        const a = Math.random() * Math.PI * 2, rr = S.T < 90 ? 100 + Math.random() * 40 * L : Math.sqrt(Math.random()) * (100 + 40 * L);
        b.x = 210 + Math.cos(a) * rr; b.y = 210 + Math.sin(a) * rr; b.max = S.T < 90 ? 2 + Math.random() * 3 : 4 + Math.random() * 10; b.life = 1; b.speed = 1.2 + Math.random();
      }
      if (b.life > 0) {
        b.life -= dt * b.speed;
        const r = b.max * Math.sin((1 - b.life) * Math.PI * 0.85);
        b.el.setAttribute('cx', b.x.toFixed(1)); b.el.setAttribute('cy', b.y.toFixed(1)); b.el.setAttribute('r', Math.max(0, r).toFixed(1));
        b.el.setAttribute('stroke', 'rgba(255,255,255,.85)');
        b.el.setAttribute('fill', S.milk ? 'rgba(255,250,240,.35)' : 'rgba(255,255,255,.12)');
        b.el.setAttribute('opacity', b.life.toFixed(2));
      } else b.el.setAttribute('r', 0);
    });
    const blob = (R, amp, n, ph) => {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2, wob = 1 + amp * Math.sin(a * 7 + ph) + amp * 0.7 * Math.sin(a * 13 - ph * 1.3) + amp * 0.9 * Math.sin(a * 3 + 1.7);
        pts.push(`${(210 + Math.cos(a) * R * wob).toFixed(1)},${(210 + Math.sin(a) * R * wob).toFixed(1)}`);
      }
      return 'M' + pts.join('L') + 'Z';
    };
    if (S.foam > 0.02 && S.burn < 0.5) {
      foam.setAttribute('d', blob(150 * Math.pow(S.foam, 0.8), 0.05, 48, now / 300));
      foam.setAttribute('fill', hex(mix([248, 241, 227], hexToArr(liquidColor()), 0.35)));
      foam.setAttribute('opacity', Math.min(0.95, S.foam * 1.4).toFixed(2));
    } else foam.setAttribute('opacity', 0);
    // boil-over: foam pours past the rim and pools on the stove
    if (S.fail === 'over') {
      const e = 1 - Math.pow(1 - S.spill, 3);
      overflowP.setAttribute('d', blob(150 + e * 30, 0.06, 60, 2 + now / 2000));
      overflowP.setAttribute('opacity', Math.min(1, e * 3).toFixed(2));
      overflowP.setAttribute('fill', hex(mix([246, 238, 222], hexToArr(liquidColor()), 0.3)));
      puddle.setAttribute('d', blob(175 + e * 50, 0.1, 60, 4));
      puddle.setAttribute('opacity', (e * 0.7).toFixed(2));
    } else { overflowP.setAttribute('opacity', 0); puddle.setAttribute('opacity', 0); }
    flames.setAttribute('opacity', S.heat ? [0, 0.55, 0.85, 1][S.flame] : 0);
    flames.dataset.l = S.flame;
    steam.style.opacity = S.fail === 'burn' ? 1 : v ? clamp((S.T - 55) / 40, 0, 1) : S.T > 120 ? 0.6 : 0;
    if (!v && S.T > 120) steam.classList.add('smoke');
  }

  /* ---------- onboarding: arrows that show where things go ---------- */
  const guideG = $('guideG');
  let guideKey = '', guideTick = 0;
  const rectOf = (el) => el.getBoundingClientRect();
  function panPoint() {
    const m = panSvg.getScreenCTM(); if (!m) return null;
    const p = panSvg.createSVGPoint(); p.x = 210; p.y = 210;
    const q = p.matrixTransform(m);
    const p2 = panSvg.createSVGPoint(); p2.x = 360; p2.y = 210;
    return { x: q.x, y: q.y, r: p2.matrixTransform(m).x - q.x };
  }
  // an arrow that drops onto the flame controls from above-left
  function heatGuide(k, label) {
    const narrow = PHONE();
    if (narrow) return { a: { x: k.left - 80, y: k.top - 20 }, c: { x: k.left - 30, y: k.top - 24 }, b: { x: k.left - 4, y: k.top + 18 }, label, lx: k.left - 80, ly: k.top - 32 };
    const t = { x: k.left + k.width * 0.3, y: k.top - 4 };
    return { a: { x: t.x - 130, y: t.y - 54 }, c: { x: t.x - 40, y: t.y - 64 }, b: t, label, lx: t.x - 150, ly: t.y - 66 };
  }
  function guide() {
    let g = null;
    const narrow = PHONE();
    if (S.phase === 'cook' && !S.started && !stove.hidden) {
      const t = rectOf(tiles.water), pc = panPoint();
      if (pc && t.width) {
        const sx = t.left + t.width / 2, sy = t.top + t.height / 2;
        const dx = pc.x - sx, dy = pc.y - sy, d = Math.hypot(dx, dy) || 1;
        const a = { x: sx + (dx / d) * t.width * 0.62, y: sy + (dy / d) * t.width * 0.62 };
        const b = { x: pc.x - (dx / d) * pc.r * 0.35, y: pc.y - (dy / d) * pc.r * 0.35 };
        const c = narrow ? { x: Math.max(a.x, b.x) + 70, y: (a.y + b.y) / 2 } : { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - d * 0.22 };
        g = narrow
          ? { a, b, c, img: icon('water'), label: 'drag it into the pan', lx: Math.min(innerWidth - 90, sx + 110), ly: t.top - 16 }
          : { a, b, c, img: icon('water'), label: 'drag it into the pan', lx: c.x, ly: c.y + d * 0.06 };
      }
    } else if (S.phase === 'cook' && vol() && !S.everHeated) {
      const k = rectOf(heatEl);
      g = heatGuide(k, 'pick a flame');
    } else if (S.phase === 'cook' && S.flame > 1 && S.offAt == null && S.T >= 85) {
      // it's nearly boiling: turn it down or off
      const k = rectOf(heatEl);
      g = heatGuide(k, 'turn it down, or off');
    } else if (S.phase === 'cook' && chartDot && ((S.heat && S.heatAt != null && S.offAt == null && RT - S.heatAt < 7) || (!S.heat && S.offAt != null && RT - S.offAt < 5))) {
      // first time the flame goes on, and first time it goes off: point at the line
      const r = rectOf(chart), d = { x: r.left + chartDot.x, y: r.top + chartDot.y };
      const up = !narrow;                                   // the chart is below the pan on desktop, above it on phones
      const a = { x: d.x + 110, y: d.y + (up ? -80 : 76) };
      g = { a, c: { x: d.x + 70, y: d.y + (up ? -60 : 56) }, b: { x: d.x + 10, y: d.y + (up ? -10 : 10) },
        label: S.heat ? 'red: heating up' : 'blue: cooling down', lx: a.x + 20, ly: a.y + (up ? -10 : 24), cls: S.heat ? 'g-up' : 'g-down' };
    } else if (S.phase === 'cook' && S.rv.larder && !Object.keys(S.items).length && !S.sugar && RT - S.rv.larderAt < 10) {
      // the last step of onboarding: the spice and tea boxes have just appeared
      const r = rectOf($('shSpice'));
      g = narrow
        ? { a: { x: r.left + r.width / 2 - 70, y: r.top - 58 }, c: { x: r.left + r.width / 2 - 10, y: r.top - 50 }, b: { x: r.left + r.width / 2, y: r.top - 4 }, label: 'add spices and tea', lx: r.left + r.width / 2 - 60, ly: r.top - 66 }
        : { a: { x: r.left - 150, y: r.top + r.height * 0.18 }, c: { x: r.left - 60, y: r.top + r.height * 0.12 }, b: { x: r.left - 8, y: r.top + r.height * 0.32 }, label: 'now add spices and tea', lx: r.left - 160, ly: r.top + r.height * 0.18 - 16 };
    } else if (ready() && !S.heat) {
      const k = rectOf(pourBtn);
      g = narrow
        ? { a: { x: k.left - 70, y: k.bottom + 30 }, c: { x: k.left - 30, y: k.bottom + 24 }, b: { x: k.left - 6, y: k.bottom - 6 }, label: 'pour it', lx: k.left - 70, ly: k.bottom + 52 }
        : { a: { x: k.right + 120, y: k.top + k.height / 2 + 40 }, c: { x: k.right + 60, y: k.top + k.height / 2 + 60 }, b: { x: k.right + 12, y: k.top + k.height / 2 + 6 }, label: 'pour it', lx: k.right + 140, ly: k.top + k.height / 2 + 72 };
    }
    tiles.water.classList.toggle('hint', !!(g && g.img));
    tiles.milk.classList.toggle('hint', !!(g && g.img));
    const key = g ? [g.a.x, g.a.y, g.b.x, g.b.y].map(Math.round).join() + g.label : '';
    if (key === guideKey) return;
    guideKey = key;
    if (!g) { guideG.innerHTML = ''; return; }
    const path = `M${g.a.x.toFixed(1)} ${g.a.y.toFixed(1)} Q${g.c.x.toFixed(1)} ${g.c.y.toFixed(1)} ${g.b.x.toFixed(1)} ${g.b.y.toFixed(1)}`;
    guideG.setAttribute('class', g.cls || '');
    guideG.innerHTML = `<path class="ga" d="${path}" marker-end="url(#ah${g.cls || ''})"/>
      <text x="${g.lx.toFixed(1)}" y="${g.ly.toFixed(1)}" text-anchor="middle">${g.label}</text>
      ${g.img ? `<g opacity="0"><image href="${g.img}" x="-30" y="-30" width="60" height="60"/>
        <animateMotion dur="2.8s" repeatCount="indefinite" path="${path}" keyPoints="0;0;1;1" keyTimes="0;.15;.75;1" calcMode="linear"/>
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.15;.7;.8;1" dur="2.8s" repeatCount="indefinite"/></g>` : ''}`;
  }
  addEventListener('scroll', () => guide(), { passive: true });
  addEventListener('resize', () => guide());

  /* ---------- controls ---------- */
  function updateUI() {
    knob.hidden = S.phase !== 'fail';
    heatEl.style.setProperty('--a', ANG[S.flame] + 'deg');
    heatEl.dataset.l = S.flame;
    heatEl.classList.toggle('want', S.phase === 'cook' && vol() > 0 && !S.everHeated);
    heatEl.classList.toggle('off', S.phase !== 'cook');
    heatEl.hidden = S.phase === 'pour' || S.phase === 'done';
    document.body.classList.toggle('done', S.phase === 'done');
    // the kitchen fills in as you go: pan and liquids first, then the flame, then the graph, spices and tea last
    const rv = S.rv;
    if (vol() > 0 || S.everHeated) rv.heat = true;
    if (S.everHeated) rv.chart = true;
    if (!rv.larder && (S.phase !== 'cook' || (S.heatAt != null && (RT - S.heatAt > 7 || S.T >= 60)))) { rv.larder = true; rv.larderAt = RT; }
    kitchenEl.classList.toggle('r-heat', !!rv.heat);
    kitchenEl.classList.toggle('r-chart', !!rv.chart);
    kitchenEl.classList.toggle('r-larder', !!rv.larder);
    viewTog.hidden = !(S.phase === 'done' && S.card && S.card.name != null) || document.body.classList.contains('end');

    reg.setAttribute('aria-valuenow', S.flame); reg.setAttribute('aria-valuetext', FLAME[S.flame]);
    lvlBtns.forEach((b) => { const l = +b.dataset.l; b.classList.toggle('lit', l <= S.flame); b.setAttribute('aria-pressed', l === S.flame); b.disabled = S.phase !== 'cook'; });
    pourBtn.hidden = !ready();
    alignStory();
    guide();
  }

  /* ---------- chart ---------- */
  const chart = $('chart');
  let chartDot = null;
  function drawChart() {
    const W = chart.clientWidth || 800, H = chart.clientHeight || 150;
    const narrowC = PHONE();
    const m = narrowC ? { l: 34, r: 10, t: 42, b: 6 } : { l: 40, r: 14, t: 40, b: 22 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    // time stretches smoothly so the line always visibly creeps right, flame on or off
    // five minutes of stove across the width; after that it steps out by a minute at a time
    const tMax = S.phase === 'cook' ? Math.max(300, Math.ceil((S.simT + 20) / 60) * 60) : Math.max(20, S.simT * 1.03);                    // once it's off the stove, the whole run fills the frame
    // from 0°C so a pan at room temperature sits clearly above the axis
    const top = narrowC ? 160 : 125;
    const x = (t) => m.l + (t / tMax) * iw, y = (T) => m.t + ih - (Math.min(T, top) / top) * ih;
    let s = '';
    // a closed plot: a panel, a left axis, minutes along the bottom
    if (!narrowC) {
      s += `<rect class="plot" x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" rx="4"/>`;
      const tick = tMax > 300 ? 60 : tMax > 120 ? 30 : 15;
      for (let t = tick; t < tMax; t += tick) s += `<line class="gl" x1="${x(t)}" x2="${x(t)}" y1="${m.t}" y2="${m.t + ih}"/>`;
      for (let t = 0; t <= tMax; t += tick) s += `<text class="xt" x="${x(t)}" y="${m.t + ih + 15}" text-anchor="${t === 0 ? 'start' : t === tMax ? 'end' : 'middle'}">${tick < 60 ? mmss(t) : t / 60 + (t === tMax ? ' min' : '')}</text>`;
    }
    S.bands.forEach(([a, b]) => { s += `<rect class="heatband" x="${x(a)}" y="${m.t}" width="${Math.max(1, x(b == null ? S.simT : b) - x(a))}" height="${ih}"/>`; });
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(25)}" y2="${y(25)}" stroke="#CDBFA6" stroke-dasharray="2 4"/><text x="${m.l - 6}" y="${y(25) + 3.5}" text-anchor="end">25°</text>`;
    s += `<line class="boil-l" x1="${m.l}" x2="${W - m.r}" y1="${y(100)}" y2="${y(100)}"/><text x="${m.l - 6}" y="${y(100) + 3.5}" text-anchor="end">100°</text>`;
    s += narrowC ? `<line x1="${m.l}" x2="${W - m.r}" y1="${m.t + ih}" y2="${m.t + ih}" stroke="#CDBFA6"/>` : `<rect class="frame" x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" rx="4"/>`;
    chartDot = null;
    if (S.samples.length > 1) {
      const P = (p) => `${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`;
      const pts = S.samples.map(P).join(' ');
      s += `<polygon class="tarea" points="${x(S.samples[0][0])},${m.t + ih} ${pts} ${x(S.samples[S.samples.length - 1][0])},${m.t + ih}"/>`;
      // one stroke per run of flame-on or flame-off, each starting where the last one ended
      let run = [S.samples[0]];
      const CL = { 1: 'up', 0: 'down', '-1': 'idle' };
      const flush = (f) => { if (run.length > 1) s += `<polyline class="tline ${CL[f]}" points="${run.map(P).join(' ')}"/>`; };
      for (let i = 1; i < S.samples.length; i++) {
        const p = S.samples[i];
        if (p[2] !== S.samples[i - 1][2]) { flush(S.samples[i - 1][2]); run = [S.samples[i - 1]]; }
        run.push(p);
      }
      flush(S.samples[S.samples.length - 1][2]);
      const lt = S.samples[S.samples.length - 1];
      chartDot = { x: x(lt[0]), y: y(lt[1]) };
      s += `<circle class="tdot ${CL[lt[2]]}" cx="${chartDot.x}" cy="${chartDot.y}" r="5"/>`;
    }
    if (S.everHeated) s += `<g class="legend" transform="translate(${W - m.r - 150} ${narrowC ? m.t + 6 : m.t - 12})"><line class="tline up" x1="0" x2="18" y1="0" y2="0"/><text x="24" y="3.5">heating</text><line class="tline down" x1="78" x2="96" y1="0" y2="0"/><text x="102" y="3.5">cooling</text></g>`;
    let right = -1e9, evRight = -1e9;
    S.marks.forEach((mk) => {
      const px = x(mk.t);
      if (mk.ev) {
        const tx = Math.max(px + 3, evRight + 4);
        evRight = tx + mk.ev.length * 6.2;
        s += `<line class="mk-l" x1="${px}" x2="${px}" y1="${y(100)}" y2="${m.t + ih}" stroke="#A8321F"/><text class="ev-t" x="${tx}" y="${y(100) - 5}">${mk.ev}</text>`;
        return;
      }
      const w = mk.n > 1 ? 36 : 26;
      const ix = Math.max(px - 12, right + 2);
      right = ix + w;
      s += `<path class="mk-l" d="M${ix + 12} 28 L${px} ${m.t - 2} L${px} ${y(sampleAt(mk.t))}"/>`;
      s += `<image href="${icon(mk.k, mk.n)}" x="${ix}" y="2" width="24" height="24"/>`;
      if (mk.n > 1) s += `<text class="mk-t" x="${ix + 23}" y="10">×${mk.n}</text>`;
    });
    chart.innerHTML = s;
  }
  function sampleAt(t) {
    let best = 25, bd = 1e9;
    for (const [st, T] of S.samples) { const d = Math.abs(st - t); if (d < bd) { bd = d; best = T; } }
    return best;
  }

  /* ---------- pour ---------- */
  const VES = {
    cup: { nm: 'cup', mouth: 380, rx: 62, ry: 12, opaque: true },
    mug: { nm: 'mug', mouth: 340, rx: 64, ry: 12, opaque: true },
    tumbler: { nm: 'steel tumbler', mouth: 318, rx: 50, ry: 10, opaque: true },
    glass: { nm: 'cutting glass', mouth: 384, rx: 46, ry: 9, opaque: false },
  };
  const pourEl = $('pour'), pourSvg = $('pourSvg'), vesselsEl = $('vessels'), cupSteam = $('cupSteam');
  Object.keys(VES).forEach((k) => {
    const b = document.createElement('button');
    b.className = 'vessel'; b.dataset.v = k; b.setAttribute('aria-label', 'Pour into a ' + VES[k].nm);
    b.innerHTML = `<img src="assets/ic/v_${k}.png" alt=""><span>${VES[k].nm}</span>`;
    b.addEventListener('click', () => pickVessel(k));
    vesselsEl.appendChild(b);
  });

  function vesselSVG(k) {
    const V = VES[k];
    const body = {
      cup: 'M188 380 L200 466 Q204 484 222 484 L278 484 Q296 484 300 466 L312 380 Z',
      mug: 'M186 340 L186 470 Q186 490 206 490 L294 490 Q314 490 314 470 L314 340 Z',
      tumbler: 'M200 318 L210 484 Q211 492 220 492 L280 492 Q289 492 290 484 L300 318 Z',
      glass: 'M204 384 L214 486 Q215 492 222 492 L278 492 Q285 492 286 486 L296 384 Z',
    }[k];
    let s = '';
    if (k === 'cup') s += '<ellipse cx="250" cy="488" rx="100" ry="14" fill="#f4efe6" stroke="#241A11" stroke-width="3"/><ellipse cx="250" cy="486" rx="56" ry="7" fill="none" stroke="#CDBFA6" stroke-width="2"/>';
    else s += '<ellipse cx="250" cy="496" rx="80" ry="8" fill="#241A11" opacity=".12"/>';
    if (k === 'cup') s += '<path d="M306 398 C342 394 344 448 298 450" fill="none" stroke="#241A11" stroke-width="7" stroke-linecap="round"/>';
    if (k === 'mug') s += '<path d="M312 368 h14 a28 28 0 0 1 0 70 h-14" fill="none" stroke="#241A11" stroke-width="16" stroke-linecap="round"/><path d="M312 368 h14 a28 28 0 0 1 0 70 h-14" fill="none" stroke="#b9472f" stroke-width="9" stroke-linecap="round"/>';
    const fill = { cup: '#f4efe6', mug: '#b9472f', tumbler: 'url(#steel)', glass: 'rgba(255,255,255,.35)' }[k];
    s += `<path d="${body}" fill="${fill}" stroke="#241A11" stroke-width="3" stroke-linejoin="round"/>`;
    if (k === 'cup') s += '<path d="M196 420 Q250 432 306 420" fill="none" stroke="#A8321F" stroke-width="3"/>';
    if (k === 'mug') s += '<path d="M200 360 v110" stroke="#fff" stroke-opacity=".25" stroke-width="8" stroke-linecap="round"/>';
    if (k === 'tumbler') s += '<path d="M202 336 Q250 346 298 336" fill="none" stroke="#6d6a66" stroke-width="2"/><path d="M216 350 L224 480" stroke="#fff" stroke-opacity=".55" stroke-width="6" stroke-linecap="round"/>';
    if (V.opaque) {
      s += `<ellipse cx="250" cy="${V.mouth}" rx="${V.rx}" ry="${V.ry}" fill="#3a2a1e"/>`;
      s += `<ellipse id="vSurf" cx="250" cy="${V.mouth + 8}" rx="${V.rx - 5}" ry="${V.ry - 2}" fill="#b07a4a" opacity="0"/>`;
      s += `<ellipse cx="250" cy="${V.mouth}" rx="${V.rx}" ry="${V.ry}" fill="none" stroke="#241A11" stroke-width="3"/>`;
    } else {
      s += `<clipPath id="gClip"><path d="${body}"/></clipPath>`;
      s += `<rect id="vFill" clip-path="url(#gClip)" x="196" width="108" y="492" height="0" fill="#b07a4a" opacity=".92"/>`;
      for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7; s += `<line x1="${204 + 92 * t}" y1="${V.mouth + 8}" x2="${214 + 72 * t}" y2="${486}" stroke="#241A11" stroke-opacity=".22" stroke-width="2"/>`; }
      s += `<ellipse id="vSurf" cx="250" cy="492" rx="30" ry="5" fill="#c99668" opacity="0"/>`;
      s += `<ellipse cx="250" cy="${V.mouth}" rx="${V.rx}" ry="${V.ry}" fill="none" stroke="#241A11" stroke-width="3"/>`;
    }
    return s;
  }
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  // the vessels, seen from above: each has a .vfill disc that the chai fills
  // beside the stove on wide screens; just below it on phones, where the right edge is the screen's
  const cupAt = () => (PHONE() ? { x: 400, y: 528, dx: 26, dy: 58 } : { x: 536, y: 372, dx: 64, dy: 30 });
  function vesselTop(k) {
    const sh = 'filter="url(#panShadow)"';
    if (k === 'cup') return `<g ${sh}><circle r="78" fill="#F6F1E8"/></g><circle r="78" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="2"/><circle r="60" fill="#E9E1D3" opacity=".7"/>
      <rect x="50" y="-10" width="34" height="20" rx="10" fill="#FFFDF9"/><g ${sh}><circle r="54" fill="#FFFDF9"/></g><circle r="46" fill="#EFE8DC"/><circle class="vfill" r="46" opacity="0"/>`;
    if (k === 'mug') return `<g ${sh}><rect x="40" y="-13" width="44" height="26" rx="13" fill="#B9402A"/><circle r="58" fill="#C4472F"/></g><circle r="58" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/><circle r="49" fill="#9E3523"/><circle class="vfill" r="49" opacity="0"/>`;
    if (k === 'tumbler') return `<defs><radialGradient id="tSteel" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#f4f4f2"/><stop offset=".5" stop-color="#b9b8b4"/><stop offset="1" stop-color="#7d7c78"/></radialGradient></defs>
      <g ${sh}><circle r="52" fill="url(#tSteel)"/></g><circle r="46" fill="#8b8a86"/><circle class="vfill" r="45" opacity="0"/><circle r="52" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>`;
    // cutting glass: clear, fluted
    let flutes = '';
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; flutes += `<line x1="${(Math.cos(a) * 30).toFixed(1)}" y1="${(Math.sin(a) * 30).toFixed(1)}" x2="${(Math.cos(a) * 46).toFixed(1)}" y2="${(Math.sin(a) * 46).toFixed(1)}" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>`; }
    return `<g ${sh}><circle r="48" fill="rgba(255,255,255,.28)"/></g><circle class="vfill" r="42" opacity="0"/>${flutes}<circle r="48" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.5"/><circle r="30" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>`;
  }
  const panBody = $('panBody'), panFill = $('panFill'), cupTop = $('cupTop'), cupSteamTop = $('cupSteamTop');
  function placeCup(k) {
    const c = cupAt();
    cupTop.innerHTML = k ? `<g transform="translate(${c.x} ${c.y})">${vesselTop(k)}</g>` : '';
    cupSteamTop.style.left = ((c.x + 40) / 5 - 14) + '%'; cupSteamTop.style.right = (100 - (c.x + 40) / 5 - 14) + '%';
    cupSteamTop.style.top = ((c.y + 40) / 5 - 34) + '%';
    cupTop.querySelectorAll('.vfill').forEach((f) => f.setAttribute('fill', liquidColor()));
  }
  // the pan lifts off the grate, tips toward the cup, empties into it, and goes back down
  function pourStep(dt) {
    S.pourT += dt;
    const t = S.pourT;
    const lift = t < 0.45 ? ease(t / 0.45) : t < 1.95 ? 1 : 1 - ease(Math.min(1, (t - 1.95) / 0.45));
    const sc = 1 + lift * 0.05;
    panBody.setAttribute('transform', `translate(${(lift * cupAt().dx).toFixed(1)} ${(lift * cupAt().dy).toFixed(1)}) translate(210 210) rotate(${(lift * -10).toFixed(2)}) scale(${sc.toFixed(3)}) translate(-210 -210)`);
    const p = ease(clamp((t - 0.45) / 1.4, 0, 1));
    panFill.setAttribute('opacity', (1 - p).toFixed(3));
    steam.style.opacity = (0.8 * (1 - p)).toFixed(2);
    cupTop.setAttribute('opacity', Math.min(1, t / 0.3).toFixed(2));
    cupTop.querySelectorAll('.vfill').forEach((f) => f.setAttribute('opacity', p.toFixed(3)));
    cupSteamTop.style.opacity = clamp((t - 1.3) / 0.8, 0, 1).toFixed(2);
    if (t > 2.45) { S.pourT = null; panBody.removeAttribute('transform'); finish(); }
  }

  pourBtn.addEventListener('click', () => {
    if (!ready()) return;
    S.phase = 'pour'; S.heat = false; S.flame = 0; closeBand(); hideBubble(true);
    S.log.push({ type: 'strain' });
    flames.setAttribute('opacity', 0); bubbles.forEach((b) => { b.life = 0; b.el.setAttribute('r', 0); });
    $('larder').hidden = true; vesselsEl.hidden = false; vesselsEl.classList.remove('chosen', 'gone');
    [...vesselsEl.children].forEach((b) => b.classList.remove('on'));
    placeCup(null);
    queue = [];
    show({ kind: 'state', head: 'Pour it into…', body: 'Pick what you drink it from. It goes through the strainer on the way.', icon: 'cup', hold: 1e9 });
    updateUI(); drawChart();
  });

  function pickVessel(k) {
    if (S.phase !== 'pour' || S.vessel) return;
    S.vessel = k;
    vesselsEl.classList.add('chosen', 'gone');
    vesselsEl.querySelector(`[data-v="${k}"]`).classList.add('on');
    setTimeout(() => { if (S.vessel === k) vesselsEl.hidden = true; }, 420);
    placeCup(k);
    S.pourT = 0;
    const order = ['cup', 'mug', 'tumbler', 'glass', 'other'];
    const rows = order.map((v) => ({ lb: v === 'other' ? 'something else' : VES[v].nm, n: count((d) => d.vessel === v) }));
    const n = rows[order.indexOf(k)].n;
    const most = rows.reduce((a, r) => (r.n > a.n ? r : a), rows[0]);
    show({ kind: 'data', type: 'vessel', img: `assets/ic/v_${k}.png`, num: `${pct(n)}%`, head: `of readers drink from a ${VES[k].nm}`,
      body: most.lb === VES[k].nm ? `You and <b>${n}</b> others: the most popular way to drink it.` : `You and <b>${n}</b> others. The ${most.lb} is the favourite, at ${pct(most.n)}%.`,
      bars: barsHTML(rows, order.indexOf(k), N), hold: 1e9 });
  }

  /* ---------- the end: your chai among everyone's ---------- */
  const featureSet = (d) => new Set(Object.keys(ING).filter((k) => uses(d, k)));
  function mySet() {
    const f = new Set();
    if (S.water) f.add('water'); if (S.milk) f.add('milk');
    Object.keys(S.items).forEach((k) => f.add(k));
    return f;
  }
  function finish() {
    S.phase = 'done';
    const me = mySet();
    const myBoils = Math.min(S.boils, 3);
    const myTeaIn = TEAS.map((k) => S.stagesUsed[k]).find((v) => v != null);
    let best = null, bestS = -1;
    const ranked = [];
    D.forEach((d) => {
      const f = featureSet(d);
      const inter = [...me].filter((k) => f.has(k)).length, uni = new Set([...me, ...f]).size;
      let sc = inter / uni;
      if (S.stagesUsed.milk != null && d.milkIn === S.stagesUsed.milk) sc += 0.12;
      if (myTeaIn != null && d.teaIn === myTeaIn) sc += 0.12;
      if (S.milk && d.boils === myBoils) sc += 0.1;
      if (d.vessel === S.vessel) sc += 0.05;
      if (d.quote && d.quote.length > 40) sc += 0.08;
      ranked.push([sc, d]);
      if (sc > bestS) { bestS = sc; best = d; }
    });
    ranked.sort((a, b) => b[0] - a[0]);
    const covers = count((d) => { const f = featureSet(d); return [...me].every((k) => f.has(k)); });
    const exact = count((d) => { const f = featureSet(d); return f.size === me.size && [...me].every((k) => f.has(k)); });

    // first: it's ready; a moment later, the recipe card
    const twinQ = !!(best.quote && best.quote.length > 25);
    const twinText = twinQ ? excerpt(best.quote, /./) || best.quote : factLine(best, S.milk ? 'milk' : 'water');
    show({ kind: 'state', head: 'Your chai is ready.', body: `Poured into a ${VES[S.vessel].nm}. Give it a name, and we’ll write it up as a recipe.`, icon: 'cup', hold: 4 });
    S.card = { best, twinText, twinQ, exact, covers, at: null, name: null, others: ranked.slice(0, 14).map((r) => r[1]), all: ranked.map((r) => r[1]) };
    namer.hidden = false; nameIn.value = '';
    showOthers();
    if (!PHONE()) setTimeout(() => nameIn.focus({ preventScroll: true }), 350);
    // then: where your cup sits
    const lead = exact > 1
      ? `<b>${exact - 1}</b> other readers use exactly what you used. <b>${covers}</b> use all of it, and more.`
      : covers ? `<b>${covers}</b> readers use everything you used, but nobody uses exactly this. Your chai is one of a kind.` : 'No reader makes it like this. Your chai is one of a kind.';
    const BW = ['never let it boil', 'boiled it once', 'boiled it twice', 'boiled it three times or more'];
    const bp = pct(count((d) => d.boils === myBoils), count((d) => d.boils != null));
    const tp = myTeaIn != null ? pct(count((d) => d.teaIn === myTeaIn)) : 0;
    const num = exact > 1 ? String(exact - 1) : String(covers);
    const head = exact > 1 ? 'readers make it exactly like you' : covers ? 'readers use all of this, and more' : 'readers make it like this';
    const body = (exact > 1 ? `${covers} use everything you used. ` : 'Nobody uses exactly this mix. Your chai is one of a kind. ')
      + (S.milk ? `You ${BW[myBoils]} after the milk, like <b>${bp}%</b> of readers.` : `Your tea went in <b>${STAGES[myTeaIn]}</b>, like <b>${tp}%</b> of readers.`);
    const bars = S.milk
      ? barsHTML(['no boil', 'once', 'twice', '3+', 'simmer'].map((lb, i) => ({ lb, n: count((d) => d.boils === i) })), myBoils, count((d) => d.boils != null))
      : barsHTML(STAGES.slice(0, 4).map((lb, i) => ({ lb, n: count((d) => d.teaIn === i) })), myTeaIn, N);
    show({ kind: 'data', type: 'your chai', num, head, body, bars });
    updateUI();
  }

  /* ---------- the recipe card (after chai_cards_v1) ---------- */
  const rcard = $('rcard'), rcardBody = $('rcardBody'), viewTog = $('viewTog');
  const SPOON = ['', 'a spoon of sugar', 'two spoons of sugar', 'three spoons of sugar'];
  const ingName = (k) => k === 'sugar' ? SPOON[S.sugar] || 'sugar' : k === 'ctc' ? 'CTC tea' : k === 'leaf' ? 'loose-leaf tea' : ING[k].nm;
  const kcls = (k) => ({ liquid: 'k-milk', tea: 'k-tea', spice: 'k-spice', sweet: 'k-sweet' }[ING[k].kind]);
  const joinL = (xs) => xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
  const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
  function myIngs() {
    const ks = []; S.log.forEach((e) => { if (e.type === 'add' && !ks.includes(e.k)) ks.push(e.k); });
    return ks.map((k) => ({ k, st: S.stagesUsed[k] ?? 0 }));
  }
  // the steps, in order; each ingredient is numbered by the step it goes in at
  function steps() {
    const ev = myIngs(), at = (st) => ev.filter((e) => e.st === st);
    const u = (e) => `<u class="${kcls(e.k)}">${esc(ingName(e.k))}</u>`;
    const firstT = (g) => Math.min(...g.map((e) => { const m = S.marks.find((mk) => mk.k === e.k); return m ? m.t : 0; }));
    const out = [];
    const push = (text, g) => { out.push({ text, t: g && g.length ? firstT(g) : null }); if (g) g.forEach((e) => (e.n = out.length)); };
    if (at(0).length) push(`Before the flame goes on, put ${joinL(at(0).map(u))} in the pan.`, at(0));
    if (at(1).length) push(`As it warms up, add ${joinL(at(1).map(u))}.`, at(1));
    const boilW = S.milk ? ' ' + ['Take it off before the milk can rise.', 'Let it boil up once.', 'Let it rise and fall twice.', 'Let it rise and fall three times, or more.'][Math.min(S.boils, 3)] : '';
    if (at(2).length) push(`When it comes to a boil, in go ${joinL(at(2).map(u))}.${boilW}`, at(2));
    else push(`Bring it to a boil.${boilW}`);
    if (at(3).length) push(`Turn off the flame and add ${joinL(at(3).map(u))}. Let it sit, then strain.`, at(3));
    else push('Turn off the flame, then strain.');
    push(`Pour it into a ${esc(VES[S.vessel].nm)} and drink it hot.`);
    return { list: out, ev };
  }
  function summary() {
    const mf = milkFrac();
    const milkW = mf === 0 ? 'no milk' : mf < 0.3 ? 'a splash of milk' : mf < 0.45 ? 'about a third milk' : mf < 0.6 ? 'about half milk' : mf < 0.99 ? 'mostly milk' : 'all milk';
    const str = S.strength > 0.62 ? 'strong' : S.strength < 0.35 ? 'light' : 'medium-strong';
    const sw = S.sugar ? ['', 'just a little sugar', 'properly sweet', 'very sweet'][S.sugar] : S.items.jaggery ? 'sweet with jaggery' : S.items.honey ? 'sweet with honey' : 'with no sugar at all';
    return `It comes out ${str}, ${milkW}, and ${sw}.`;
  }
  // how dark each reader's cup would be, from their answers (same recipe as chai_cards_v1)
  const lum = (h) => { const [r, g, b] = hexToArr(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const MILKSHARE = [0, 0.1, 0.25, 0.5, 0.75, 1], AMTN = [0.15, 0.3, 0.5, 0.7, 0.95, 0.6, 0.45], BREWMIN = [0.6, 1.5, 4, 7.5, 12, 4];
  const readerCup = (r) => {
    const st = Math.min(1, 0.45 * AMTN[r.amt ?? 2] + 0.3 * Math.min(1, BREWMIN[r.brew ?? 1] / 6) + 0.25 * (r.boils == null ? 0.3 : [0, 0.25, 0.5, 0.75, 0.9][r.boils]));
    return hex(mix(mix(hexToArr('#c98a3a'), hexToArr('#2b1206'), st), hexToArr('#f3e7d3'), MILKSHARE[r.milk ?? 0] * 0.82));
  };
  // a reader's chai as a schematic journey: heat to the boil, boil as often as they do, brew, take it off.
  // numbered dots mark when things go in: 1 before the flame, then while heating, at the boil, after it's off
  const STAGE_LB = ['before the flame', 'while it heats', 'at the boil', 'off the flame', 'in the cup'];
  function readerJourney(d) {
    const boils = d.boils == null ? 1 : d.boils;
    const brew = BREWMIN[d.brew ?? 1];
    const pts = [[0, 25]];
    for (let i = 1; i <= 10; i++) { const u = i / 10; pts.push([u * 4, 25 + 75 * (1 - Math.pow(1 - u, 1.8))]); }
    let t = 4;
    if (boils === 4) { t += Math.max(2, brew); pts.push([t, 97]); }              // a long simmer
    else {
      const n = Math.max(1, boils);
      const hold = Math.max(0.6, brew / n);
      for (let i = 0; i < n; i++) { t += hold; pts.push([t, 100]); if (i < n - 1 || boils > 0) { pts.push([t + 0.35, 92]); t += 0.7; pts.push([t, 100]); } }
    }
    const off = t;
    pts.push([t + 1.2, 86], [t + 2, 80]);
    const at = [0, 2.2, 4, off + 0.4, off + 2];
    const groups = {};
    Object.keys(ING).forEach((k) => {
      if (!uses(d, k)) return;
      const st = ING[k].kind === 'liquid' && k === 'water' ? 0 : stageOf(d, k);
      if (st == null) return;
      (groups[st] = groups[st] || []).push(k === 'ctc' ? 'CTC tea' : k === 'leaf' ? 'loose leaf' : k === 'dust' ? 'tea dust' : ING[k].nm);
    });
    const marks = Object.keys(groups).map(Number).sort((a, b) => a - b).map((st) => ({ st, t: at[st], items: groups[st] }));
    return { pts, end: t + 2, marks };
  }
  function readerChart(d) {
    const W = 300, H = 104, m = { l: 26, r: 10, t: 26, b: 14 };
    const { pts, end, marks } = readerJourney(d);
    const span = Math.ceil(end);
    const x = (t) => m.l + (t / span) * (W - m.l - m.r), y = (T) => m.t + (H - m.t - m.b) * (1 - Math.min(T, 110) / 110);
    const at = (t) => { let p = pts[0]; for (const q of pts) { if (q[0] > t) break; p = q; } return p[1]; };
    const line = pts.map(([t, T]) => `${x(t).toFixed(1)},${y(T).toFixed(1)}`).join(' ');
    const col = readerCup(d);
    let s = `<line class="bl" x1="${m.l}" x2="${W - m.r}" y1="${y(100)}" y2="${y(100)}"/><text x="${m.l - 4}" y="${y(100) + 3}" text-anchor="end">100°</text>`;
    s += `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}"/><text x="${m.l}" y="${H - 4}">0</text><text x="${W - m.r}" y="${H - 4}" text-anchor="end">${span} min</text>`;
    s += `<polygon points="${x(0)},${y(0)} ${line} ${x(end)},${y(0)}" fill="${col}" opacity=".55"/><polyline points="${line}" class="ln"/>`;
    let right = -1e9;
    marks.forEach((mk, i) => {
      const px = x(mk.t), py = y(at(mk.t)), cx = Math.max(px, right + 20); right = cx;
      s += `<path d="M${cx} ${m.t - 7} L${px} ${py}" class="stem"/><circle cx="${px}" cy="${py}" r="3" fill="#161310"/><circle cx="${cx}" cy="${m.t - 14}" r="8" class="num"/><text x="${cx}" y="${m.t - 10.5}" text-anchor="middle" class="nt">${i + 1}</text>`;
    });
    return { svg: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(d.name || 'Chai')}: temperature over time">${s}</svg>`, marks };
  }
  function readerCard(d, i = 0) {
    const { svg, marks } = readerChart(d);
    const ks = (st) => Object.keys(ING).filter((k) => uses(d, k) && (k === 'water' ? 0 : stageOf(d, k)) === st);
    return `<article class="rr" role="button" tabindex="0" data-i="${i}" aria-label="Read ${esc(d.name || 'Chai')}, ${esc(whoOf(d))}" style="--cup:${readerCup(d)};--i:${Math.min(i, 6)}"><header><b>${esc(d.name || 'Chai')}</b><span>${esc(whoOf(d))} · ${esc(whereOf(d))}</span></header>
      <div class="rr-fig">${svg}</div>
      <ol>${marks.map((mk, i) => `<li title="${STAGE_LB[mk.st]}: ${esc(joinL(mk.items))}"><em>${i + 1}</em>${ks(mk.st).map((k) => `<img src="${icon(k, 1)}" alt="${esc(ING[k].nm)}">`).join('')}</li>`).join('')}</ol></article>`;
  }
  const othersEl = $('others');
  /* ---------- the readers' deck: every reader's chai as a card you can flip through ---------- */
  const saidSomething = (t) => !!t && t.trim().length >= 12 && !/^(nothing|none|no|nil|na|n\/a|nope|not really|nothing special)[.!]*$/i.test(t.trim());
  const hasWords = (d) => saidSomething(d.quote);
  const L = {
    milk: ['No milk, black', 'A splash of milk', 'About a quarter milk', 'About half milk', 'Mostly milk', 'All milk, no water'],
    mtype: { toned: 'toned', full: 'full-cream', skim: 'skimmed', plant: 'plant', condensed: 'condensed', powder: 'powdered' },
    amt: ['under ½ tsp tea', '½ tsp tea', '1 tsp tea', '1½ tsp tea', '2+ tsp tea', 'tea by eye', 'one tea bag'],
    sweet: { none: 'No sugar', sugar1: 'A little sugar', sugar2: '1 tsp sugar', sugar3: '2+ tsp sugar', jaggery: 'Jaggery', free: 'Sweetener', honey: 'Honey' },
    boils: ['Never boils after the milk', 'Boils once', 'Boils twice', 'Boils 3+ times', 'Simmers a while'],
    brew: ['brews under a minute', 'brews 1–2 min', 'brews 3–5 min', 'brews 5–10 min', 'brews 10+ min', 'brews till the colour is right'],
    vessel: { mug: 'a mug', cup: 'a cup', tumbler: 'a steel tumbler', glass: 'a cutting glass' },
  };
  const deckEl = $('deck');
  const deck = { list: [], only: false, src: [] };
  function deckCard(d, pos) {
    const { svg, marks } = readerChart(d);
    const ks = (st) => Object.keys(ING).filter((k) => uses(d, k) && (k === 'water' ? 0 : stageOf(d, k)) === st);
    const q = saidSomething(d.quote) ? d.quote.trim() : '';
    const facts = [
      d.milk != null && L.milk[d.milk] + (d.milk > 0 && L.mtype[d.milkType] ? `, ${L.mtype[d.milkType]}` : ''),
      d.amt != null && L.amt[d.amt], L.sweet[d.sweet], d.boils != null && L.boils[d.boils], d.brew != null && L.brew[d.brew],
      d.cups && `${d.cups} cup${d.cups > 1 ? 's' : ''} at a time`, L.vessel[d.vessel] && `drinks from ${L.vessel[d.vessel]}`,
    ].filter(Boolean);
    return `<article class="dk-card" data-id="${esc(d.id)}" style="--cup:${readerCup(d)};--i:${Math.min(pos, 12)}">
      <header class="dk-top"><span class="dk-cup" aria-hidden="true"></span><div><h3>${esc(d.name || 'Chai')}</h3>
        <p class="dk-who">${esc(whoOf(d))}</p><p class="dk-where">${PIN}${esc(whereFull(d))}</p></div></header>
      ${q ? `<blockquote class="dk-q">${esc(q)}</blockquote>` : '<p class="dk-q dk-none">No comment from this reader, just their recipe.</p>'}
      ${d.mix && d.mix.length > 3 ? `<p class="dk-x"><b>Their tea:</b> ${esc(d.mix)}</p>` : ''}
      ${d.other && d.other.length > 3 ? `<p class="dk-x"><b>Also goes in:</b> ${esc(d.other)}</p>` : ''}
      <div class="dk-fig">${svg}</div>
      <ol class="dk-steps">${marks.map((mk, j) => `<li><em>${j + 1}</em><span>${STAGE_LB[mk.st]}</span><b>${ks(mk.st).map((k) => `<img src="${icon(k, 1)}" alt="">`).join('')} ${esc(joinL(mk.items))}</b></li>`).join('')}</ol>
      <ul class="dk-facts">${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
    </article>`;
  }
  // every reader at once, as a grid you scroll; the one you tapped is scrolled to and lit up
  function deckRender(focusId) {
    const grid = deckEl.querySelector('.dk-grid');
    grid.innerHTML = `<div class="dk-cols">${deck.list.map((d, i) => deckCard(d, i)).join('')}</div>`;
    deckEl.querySelector('.dk-n').textContent = `${deck.list.length} readers`;
    deckEl.querySelector('.dk-only').setAttribute('aria-pressed', deck.only);
    const el = focusId && grid.querySelector(`[data-id="${CSS.escape(focusId)}"]`);
    if (el) { grid.scrollTop = Math.max(0, el.getBoundingClientRect().top - grid.getBoundingClientRect().top - 16); el.classList.add('lit'); }
    else grid.scrollTop = 0;
  }
  function deckOpen(start) {
    deck.src = S.card.all; deck.only = false;
    deck.list = deck.src.slice();
    deckEl.hidden = false; document.body.classList.add('decked');
    deckRender(start === 'all' ? null : S.card.others[start].id);
    deckEl.querySelector('.dk-x-btn').focus({ preventScroll: true });
  }
  function deckClose() {
    deckEl.classList.add('out');
    setTimeout(() => { deckEl.hidden = true; deckEl.classList.remove('out'); document.body.classList.remove('decked'); }, 260);
  }
  deckEl.addEventListener('click', (e) => {
    if (e.target.closest('.dk-x-btn')) return deckClose();
    if (e.target.closest('.dk-only')) {
      deck.only = !deck.only;
      deck.list = deck.only ? deck.src.filter(hasWords) : deck.src.slice();
      return deckRender();
    }
    if (!e.target.closest('.dk-card, .dk-bar')) deckClose();     // tap outside a card: close
  });
  document.addEventListener('keydown', (e) => {
    if (deckEl.hidden || e.key !== 'Escape') return;
    e.preventDefault(); e.stopImmediatePropagation(); deckClose();
  }, true);
  othersEl.addEventListener('click', (e) => { const c = e.target.closest('[data-i]'); if (c) deckOpen(c.dataset.i === 'all' ? 'all' : +c.dataset.i); });
  othersEl.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.rr[data-i]')) { e.preventDefault(); deckOpen(e.target.dataset.i === 'all' ? 'all' : +e.target.dataset.i); } });
  const stoveEl = $('stove');
  function showOthers() {
    const said = S.card.all.filter(hasWords).length;
    othersEl.querySelector('.oth-strip').innerHTML = (S.card.others || []).map(readerCard).join('')
      + `<button class="rr rr-all" data-i="all" style="--i:6"><b>All ${N} readers</b><span>${said} of them left a comment. Flip through every one.</span><i aria-hidden="true">→</i></button>`;
    othersEl.querySelector('.oth-strip').scrollLeft = 0;
    othersEl.hidden = false;
    requestAnimationFrame(drawChart);
  }
  function cardChart(list) {
    const W = 640, H = 330, m = { l: 52, r: 26, t: 70, b: 40 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const end = S.samples.length ? S.samples[S.samples.length - 1][0] : 1;
    const span = Math.max(60, Math.ceil(end / 30) * 30);
    const x = (t) => m.l + (t / span) * iw, y = (T) => m.t + ih - (Math.min(T, 125) / 125) * ih;
    let s = `<defs><linearGradient id="rcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${liquidColor()}" stop-opacity=".75"/><stop offset="1" stop-color="${liquidColor()}" stop-opacity=".12"/></linearGradient></defs>`;
    [0, 25, 50, 75, 100].forEach((T) => { s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(T)}" y2="${y(T)}" class="${T === 100 ? 'bl' : T === 0 ? 'ax' : 'gl'}"/><text x="${m.l - 10}" y="${y(T) + 4}" text-anchor="end">${T}°</text>`; });
    s += `<text x="${m.l + 10}" y="${y(100) - 9}" class="lb">100° boil</text>`;
    const step = span > 240 ? 60 : 30;
    for (let t = 0; t <= span; t += step) s += `<text x="${x(t)}" y="${H - 12}" text-anchor="middle">${t % 60 ? `${Math.floor(t / 60)}:30` : t / 60}${t === span ? ' min' : ''}</text>`;
    if (S.samples.length > 1) {
      const pts = S.samples.map(([t, T]) => `${x(t).toFixed(1)},${y(T).toFixed(1)}`).join(' ');
      s += `<polygon points="${x(S.samples[0][0])},${y(0)} ${pts} ${x(end)},${y(0)}" fill="url(#rcg)"/><polyline points="${pts}" class="ln"/>`;
    }
    S.marks.filter((mk) => mk.ev).forEach((mk) => { s += `<path d="M${x(mk.t)} ${y(100) - 2}l-4.5 8h9z" fill="#241A11"/>`; });
    let right = -1e9;
    list.forEach((st, i) => {
      if (st.t == null) return;
      const px = x(st.t), py = y(sampleAt(st.t)), cx = Math.max(px, right + 30); right = cx;
      const cy = Math.max(22, py - 50);
      s += `<path d="M${cx} ${cy + 14} L${px} ${py}" class="stem"/><circle cx="${px}" cy="${py}" r="4.5" fill="#241A11"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="14" class="num"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" class="nt">${i + 1}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Temperature of your pan over time, numbered where each step adds something">${s}</svg>`;
  }
  // what kind of chai person are you? one line you'd want to post
  function archetype() {
    const ks = myIngs().map((e) => e.k);
    const sp = ks.filter((k) => ING[k].kind === 'spice');
    const mf = milkFrac(), sweet = S.sugar || S.items.jaggery || S.items.honey;
    if (sp.length >= 4) return ['The Masala Maximalist', 'Why pick one spice when the shelf has twelve?'];
    if (sp.length === 1 && sp[0] === 'ginger') return ['The Adrak Loyalist', 'Ginger first. Questions later.'];
    if (sp.length === 1 && sp[0] === 'cardamom') return ['The Elaichi Romantic', 'Soft, fragrant, and a little extra.'];
    if (S.boils >= 3) return ['The Boil Obsessive', 'Let it rise. Let it fall. Again. And again.'];
    if (!sp.length && mf >= 0.99) return ['The Doodh Patti Devotee', 'Water? Never heard of her.'];
    if (!sp.length && mf === 0) return ['The Purist', 'Leaves and water. Nothing to hide behind.'];
    if (S.strength > 0.62) return ['The Kadak Commander', 'If the spoon can’t stand in it, it isn’t chai.'];
    if (!sweet) return ['The Sugar-Free Stoic', 'Bitter is a flavour. Deal with it.'];
    if (sp.length >= 2) return ['The Spice Diplomat', 'A little of this, a little of that.'];
    if (S.sugar >= 3) return ['The Sweet Tooth', 'Three spoons, minimum. Don’t argue.'];
    return ['The Everyday Classic', 'The cup that runs the country.'];
  }
  const PW = 1080, PH = 1350;
  let measureCtx = null;
  function wrapText(text, font, size, maxW) {
    measureCtx = measureCtx || document.createElement('canvas').getContext('2d');
    measureCtx.font = `${font.w} ${size}px ${font.f}`;
    const words = text.split(/\s+/), lines = [];
    let line = '';
    words.forEach((w) => { const t = line ? line + ' ' + w : w; if (line && measureCtx.measureText(t).width > maxW) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    return lines;
  }
  const FD = { f: '"Jazmin Alt", Georgia, serif', w: 700 }, FBk = { f: '"GT America", Arial, sans-serif', w: 900 }, FBl = { f: '"GT America", Arial, sans-serif', w: 300 };
  const tx = (x, y, str, size, font, fill, extra = '') => `<text x="${x}" y="${y}" font-family='${font.f}' font-weight="${font.w}" font-size="${size}" fill="${fill}" ${extra}>${esc(str)}</text>`;
  function poster() {
    const c = S.card, name = c.name || 'chai';
    const { list } = steps();
    const ev = myIngs();
    const liq = liquidColor();
    const INK = '#1C140D', CREAM = '#F6EEDF', CHAI = '#8A4A1E', RED = '#C0392B';
    const [arch, quip] = archetype();
    let s = `<rect width="${PW}" height="${PH}" fill="${CREAM}"/>`;
    // a big ring of chai, bleeding off the corner: the poster's signature
    s += `<circle cx="${PW + 30}" cy="-30" r="250" fill="${liq}" opacity=".9"/><circle cx="${PW + 30}" cy="-30" r="250" fill="none" stroke="${INK}" stroke-width="3"/>`;
    // the title, with the name in chai brown
    let y = 156;
    s += tx(72, y, 'What’s in my', 80, FD, INK, 'letter-spacing="-1.5"');
    let size = 116, lines;
    for (; size >= 64; size -= 4) { lines = wrapText(name + '?', FD, size, PW - 144); if (lines.length <= 2) break; }
    lines.slice(0, 2).forEach((ln, i) => {
      y += size * (i ? 0.96 : 1.0);
      const q = ln.endsWith('?');
      s += `<text x="72" y="${y}" font-family='${FD.f}' font-weight="700" font-size="${size}" letter-spacing="-2" fill="${CHAI}">${esc(q ? ln.slice(0, -1) : ln)}${q ? `<tspan fill="${INK}">?</tspan>` : ''}</text>`;
    });
    // the type you are
    y += 40;
    const archW = (measureCtx.font = `900 30px ${FBk.f}`, measureCtx.measureText(arch.toUpperCase()).width) + arch.length * 2.2 + 56;
    s += `<rect x="72" y="${y}" width="${archW}" height="62" rx="31" fill="${INK}"/>` + tx(100, y + 41, arch.toUpperCase(), 30, FBk, CREAM, 'letter-spacing="2.2"');
    s += tx(72, y + 108, quip, 32, FBl, INK, 'font-style="italic"');
    // the cup, its ingredients around it, and how rare it is
    const top = y + 150, room = 1016 - top;                     // the graph's label starts below this
    const R = Math.max(86, Math.min(132, (room - 170) / 2)), cx = 72 + R + 120, cy = top + room / 2 + 6;
    s += `<circle cx="${cx + 6}" cy="${cy + 10}" r="${R + 44}" fill="${INK}" opacity=".08"/><circle cx="${cx}" cy="${cy}" r="${R + 44}" fill="#FFFDF8" stroke="${INK}" stroke-width="3"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R + 12}" fill="#EFE6D6" stroke="${INK}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="${liq}"/>`;
    s += `<ellipse cx="${cx - R * 0.32}" cy="${cy - R * 0.36}" rx="${R * 0.45}" ry="${R * 0.2}" fill="#fff" opacity=".18" transform="rotate(-28 ${cx - R * 0.32} ${cy - R * 0.36})"/>`;
    const ring = ev.filter((e) => e.k !== 'water' || ev.length < 9);
    ring.forEach((e, i) => {
      const a = (ring.length > 1 ? 150 + (i / (ring.length - 1)) * 240 : 270) * Math.PI / 180;   // over the top, never down into the graph
      const ix = cx + Math.cos(a) * (R + 82), iy = cy + Math.sin(a) * (R + 82);
      s += `<circle cx="${ix}" cy="${iy}" r="38" fill="${CREAM}" stroke="${INK}" stroke-width="2.5"/><image href="${icon(e.k, e.k === 'sugar' ? S.sugar : 1)}" x="${ix - 28}" y="${iy - 28}" width="56" height="56" preserveAspectRatio="xMidYMid meet"/>`;
    });
    // the method, short, numbered to match the graph
    const mx = cx + R + 140, mw = PW - mx - 72;
    let my = top + 26;
    s += tx(mx, my, 'HOW I MAKE IT', 22, FBk, INK, 'letter-spacing="3"');
    my += 22;
    let fs = 27;
    const plain = list.map((st) => st.text.replace(/<[^>]+>/g, ''));
    let wrapped = plain.map((t) => wrapText(t, FBl, fs, mw - 50));
    while (wrapped.flat().length * fs * 1.28 + plain.length * 16 + 40 > room - 30 && fs > 17) { fs -= 1; wrapped = plain.map((t) => wrapText(t, FBl, fs, mw - 50)); }
    wrapped.forEach((ls, i) => {
      my += 16 + fs * 1.1;
      s += `<circle cx="${mx + 15}" cy="${my - fs * 0.35}" r="15" fill="none" stroke="${INK}" stroke-width="2"/>` + tx(mx + 15, my - fs * 0.35 + 6, String(i + 1), 17, FBk, INK, 'text-anchor="middle"');
      ls.forEach((ln, j) => { s += tx(mx + 46, my + j * fs * 1.28, ln, fs, FBl, INK); });
      my += (ls.length - 1) * fs * 1.28;
    });
    // the temperature journey, full width
    const gy = 1100, gh = 140, gl = 72, gr = PW - 72;
    const end = S.samples.length ? S.samples[S.samples.length - 1][0] : 1;
    const gx = (t) => gl + (t / end) * (gr - gl), gyT = (T) => gy + gh - (Math.min(T, 110) / 110) * gh;
    s += `<line x1="${gl}" x2="${gr}" y1="${gyT(100)}" y2="${gyT(100)}" stroke="${RED}" stroke-width="2" stroke-dasharray="6 7"/>` + tx(gr, gyT(100) - 12, '100° BOIL', 16, FBk, RED, 'text-anchor="end" letter-spacing="2"');
    if (S.samples.length > 1) {
      const pts = S.samples.map(([t, T]) => `${gx(t).toFixed(1)},${gyT(T).toFixed(1)}`).join(' ');
      s += `<polygon points="${gl},${gy + gh} ${pts} ${gx(end)},${gy + gh}" fill="${liq}" opacity=".55"/><polyline points="${pts}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    s += `<line x1="${gl}" x2="${gr}" y1="${gy + gh}" y2="${gy + gh}" stroke="${INK}" stroke-width="3"/>`;
    let right = -1e9;
    list.forEach((st, i) => {
      if (st.t == null) return;
      const px = gx(st.t), py = gyT(sampleAt(st.t)), bx = Math.max(px, right + 44); right = bx;
      s += `<path d="M${bx} ${gy - 6} L${px} ${py}" stroke="${INK}" stroke-width="2"/><circle cx="${px}" cy="${py}" r="7" fill="${INK}"/><circle cx="${bx}" cy="${gy - 24}" r="19" fill="${CREAM}" stroke="${INK}" stroke-width="2.5"/>` + tx(bx, gy - 17, String(i + 1), 20, FBk, INK, 'text-anchor="middle"');
    });
    // the ask
    s += tx(gl, gy - 64, 'MY STOVE, MINUTE BY MINUTE', 18, FBk, INK, 'letter-spacing="3"');
    s += `<line x1="72" x2="${PW - 72}" y1="${PH - 74}" y2="${PH - 74}" stroke="${INK}" stroke-width="2"/>`;
    s += tx(72, PH - 34, 'What’s in yours? Make it, and find who makes it like you.', 24, FBk, INK);
    s += tx(PW - 72, PH - 34, `${mmss(end)} on the stove`, 22, FBl, INK, 'text-anchor="end"');
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}" role="img" aria-label="What’s in my ${esc(name)}? ${esc(arch)}. ${esc(plain.join(' '))}">${s}</svg>`;
  }
  // turn the poster into a PNG: fonts and pictures have to travel inside the SVG
  const toData = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.blob(); }).then((b) => new Promise((res) => { const f = new FileReader(); f.onload = () => res(f.result); f.readAsDataURL(b); }));
  let fontCSS = null;
  async function posterPNG() {
    let svg = poster();
    if (!fontCSS) {
      const [jz, gl, gb] = await Promise.all(['assets/fonts/JazminAlt-Bold.otf', 'assets/fonts/GT-America-Standard-Light.ttf', 'assets/fonts/GT-America-Standard-Black.ttf'].map(toData));
      fontCSS = `@font-face{font-family:"Jazmin Alt";font-weight:700;src:url(${jz})}@font-face{font-family:"GT America";font-weight:300;src:url(${gl})}@font-face{font-family:"GT America";font-weight:900;src:url(${gb})}`;
    }
    const urls = [...new Set([...svg.matchAll(/href="([^"]+\.png)"/g)].map((m) => m[1]))];
    const datas = await Promise.all(urls.map(toData));
    urls.forEach((u, i) => { svg = svg.split(`href="${u}"`).join(`href="${datas[i]}"`); });
    svg = svg.replace('>', `><style>${fontCSS}</style>`);
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    await new Promise((r) => setTimeout(r, 60));
    const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
    cv.getContext('2d').drawImage(img, 0, 0, PW, PH);
    return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), 'image/png'));
  }
  const slug = () => ((S.card && S.card.name) || 'chai').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'chai';
  async function sharePoster(btn, mode) {
    const label = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Making your image…';
    try {
      const blob = await posterPNG();
      const file = new File([blob], `whats-in-my-${slug()}.png`, { type: 'image/png' });
      const text = `What’s in my ${S.card.name || 'chai'}? I’m ${archetype()[0]}. What’s in yours?`;
      if (mode === 'share' && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text, url: /^https?:/.test(location.href) ? location.href.split('#')[0] : undefined }).catch(() => {});
      } else {
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }
      btn.textContent = mode === 'share' ? 'Shared ✓' : 'Saved ✓'; btn.classList.add('done');
      setTimeout(() => { btn.innerHTML = label; btn.classList.remove('done'); }, 1800);
    } catch (err) {
      btn.textContent = 'Could not make the image';
      setTimeout(() => { btn.innerHTML = label; }, 2400);
    }
    btn.disabled = false;
  }
  function plainRecipe(list) {
    const ev = myIngs();
    return `What’s in my ${S.card && S.card.name || 'chai'}?\n\nIngredients: ${ev.map((e) => ingName(e.k)).join(', ')}\n\n${list.map((st, i) => `${i + 1}. ${st.text.replace(/<[^>]+>/g, '')}`).join('\n')}\n\n${summary()}`;
  }
  function buildCard() {
    const c = S.card;
    const { list } = steps();
    const canShare = !!navigator.share;
    rcardBody.innerHTML = `
      <div class="sc-poster">${poster()}</div>
      <aside class="sc-side">
        <button class="rc-link rc-x" id="rcClose" aria-label="Close">Close ×</button>
        <div class="sc-acts">
          ${canShare ? '<button class="sc-btn main" id="scShare">Share image <span aria-hidden="true">↗</span></button>' : ''}
          <button class="sc-btn ${canShare ? '' : 'main'}" id="scSave">Download image <span aria-hidden="true">↓</span></button>
          <button class="sc-btn" id="rcCopy">Copy recipe as text</button>
          <button class="sc-btn ghost" id="rcAgain">Make another ↻</button>
        </div>
      </aside>`;
    c.built = true;
    $('rcAgain').onclick = () => setView('again');
    $('rcClose').onclick = () => setView('kitchen');
    if ($('scShare')) $('scShare').onclick = (e) => sharePoster(e.currentTarget, 'share');
    $('scSave').onclick = (e) => sharePoster(e.currentTarget, 'save');
    $('rcCopy').onclick = async () => { try { await navigator.clipboard.writeText(plainRecipe(list)); $('rcCopy').textContent = 'Copied ✓'; } catch { $('rcCopy').textContent = 'Could not copy'; } };
  }
  // once it's poured: the kitchen stays as it is; the recipe card slides in over it from the right, and back out
  let cardOut = null;
  function setView(v) {
    if (v === 'again') { reset(); return; }
    clearTimeout(cardOut);
    guideG.innerHTML = ''; guideKey = '';
    if (v === 'card') {
      if (S.card && !S.card.built) buildCard();
      rcard.classList.remove('out');
      rcard.hidden = false;
      document.body.classList.add('end');
    } else {
      document.body.classList.remove('end');
      rcard.classList.add('out');
      cardOut = setTimeout(() => { rcard.hidden = true; rcard.classList.remove('out'); }, 450);
    }
    updateUI();
  }
  viewTog.addEventListener('click', () => setView('card'));
  const namer = $('namer'), nameIn = $('chaiName');
  namer.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!S.card) return;
    S.card.name = nameIn.value.trim() || 'chai';
    document.body.classList.add('named');
    S.card.built = false;
    namer.hidden = true;
    nameIn.blur();
    setView('card');
  });
  // the card is a popup over the kitchen: click anywhere outside it (or press Escape) and it slides away
  document.addEventListener('click', (e) => {
    if (!document.body.classList.contains('end') || rcard.classList.contains('out')) return;
    if (e.target.closest('.rcard') || e.target.closest('#viewTog')) return;
    setView('kitchen');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('end')) setView('kitchen'); });

  function reset() {
    S = fresh();
    itemsG.innerHTML = ''; granG.innerHTML = ''; floaters.length = 0;
    ripples.forEach((r) => r.el.remove()); ripples.length = 0;
    stove.hidden = false; stove.classList.remove('failed'); steam.classList.remove('smoke');
    panBody.removeAttribute('transform'); panFill.setAttribute('opacity', 1); placeCup(null); cupSteamTop.style.opacity = 0;
    pourEl.hidden = true;
    clearTimeout(cardOut); othersEl.hidden = true; deckEl.hidden = true; document.body.classList.remove('decked'); document.body.classList.remove('named'); namer.hidden = true; nameIn.value = ''; vesselsEl.classList.remove('gone'); rcard.hidden = true; rcard.classList.remove('out'); document.body.classList.remove('end');
    $('larder').hidden = false; $('larder').classList.remove('off'); vesselsEl.hidden = true;
    Object.keys(ING).forEach(refreshTile);
    queue = []; cur = null; lastStateKey = ''; hideBubble(true); stStats.innerHTML = '';
    show(stateCard());
    guideKey = '-'; guide();
    updateUI(); drawChart();
  }

  const colStory = story.parentNode;
  function alignStory() {
    // the reader's message sits under the story; on phones it sits over the pan instead
    const host = PHONE() ? $('stage').parentNode : colStory;
    if (sayEl.parentNode !== host) host.appendChild(sayEl);
    const hHost = PHONE() ? $('stage').parentNode : chart.parentNode.parentNode;
    if (heatEl.parentNode !== hHost) hHost.appendChild(heatEl);
    if (PHONE()) { story.style.marginTop = ''; return; }
    const ref = $('larder').hidden ? vesselsEl : $('shLiquid');
    story.style.marginTop = Math.max(0, ref.getBoundingClientRect().top - colStory.getBoundingClientRect().top) + 'px';
  }

  S = fresh();
  reset();
  new ResizeObserver(() => { drawChart(); alignStory(); }).observe(chart);
  addEventListener('resize', alignStory);
  requestAnimationFrame((t) => { last = t; tick(t); });
})();
