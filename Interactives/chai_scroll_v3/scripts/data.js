/* Survey data helpers: every number on screen is computed here from data/chai.js. */
(function () {
  const D = window.CHAI;
  const N = D.length;
  const pct = (n, d = N) => Math.round((100 * n) / d);
  const count = (f, arr = D) => arr.filter(f).length;

  const MILK = ['No milk', 'A splash', 'A quarter', 'Half', 'Mostly milk', 'All milk'];
  const MILK_PHRASE = ['no milk at all', 'just a splash of milk', 'about a quarter milk', 'half milk, half water', 'mostly milk', 'all milk, no water'];

  const SPICES = [
    { k: 'ginger', nm: 'Ginger' }, { k: 'cardamom', nm: 'Cardamom' }, { k: 'clove', nm: 'Clove' },
    { k: 'cinnamon', nm: 'Cinnamon' }, { k: 'pepper', nm: 'Black pepper' }, { k: 'tulsi', nm: 'Tulsi' },
    { k: 'mint', nm: 'Mint' }, { k: 'masala', nm: 'Chai masala' }, { k: 'lemongrass', nm: 'Lemongrass' },
    { k: 'saunf', nm: 'Saunf' },
  ];
  const SPICE_KEYS = SPICES.map((s) => s.k);
  const spiceName = (k) => (SPICES.find((s) => s.k === k) || { nm: k }).nm;

  const TEAS = [
    { k: 'ctc', nm: 'CTC granules' }, { k: 'leaf', nm: 'Loose leaf' }, { k: 'assam', nm: 'Assam' },
    { k: 'darjeeling', nm: 'Darjeeling' }, { k: 'dust', nm: 'Tea dust' }, { k: 'bag', nm: 'Tea bags' },
    { k: 'green', nm: 'Green tea' }, { k: 'nilgiri', nm: 'Nilgiri' }, { k: 'unsure', nm: 'Not sure, whatever’s at home' },
  ];
  const teaName = (k) => (TEAS.find((t) => t.k === k) || { nm: k }).nm;

  const SWEETS = [
    { k: 'none', nm: 'Nothing', short: 'no sugar', img: null },
    { k: 'sugar1', nm: 'A little sugar', short: 'less than a spoon of sugar', img: 'sugar' },
    { k: 'sugar2', nm: '1 tsp sugar', short: 'a spoon of sugar', img: 'sugar2' },
    { k: 'sugar3', nm: '2+ tsp sugar', short: 'two spoons or more', img: 'sugar3' },
    { k: 'jaggery', nm: 'Jaggery', short: 'jaggery', img: 'jaggery' },
    { k: 'honey', nm: 'Honey', short: 'honey', img: 'honey' },
    { k: 'free', nm: 'Sugar-free', short: 'a sugar-free sweetener', img: null },
  ];
  const sweetOf = (k) => SWEETS.find((s) => s.k === k) || SWEETS[0];

  const BOILS = ['No boil', 'Once', 'Twice', 'Three times+', 'Simmers a while'];
  const BOIL_PHRASE = ['doesn’t let it boil', 'boils it once', 'boils it twice', 'boils it three times or more', 'lets it simmer'];

  const VESSELS = [
    { k: 'mug', nm: 'Mug', img: 'v_mug' }, { k: 'cup', nm: 'Cup & saucer', img: 'v_cup' },
    { k: 'glass', nm: 'Cutting glass', img: 'v_glass' }, { k: 'tumbler', nm: 'Steel tumbler', img: 'v_tumbler' },
  ];

  const AGE_GROUPS = [
    { nm: 'Under 35', ages: ['18–24', '25–34'] },
    { nm: '35 to 54', ages: ['35–44', '45–54'] },
    { nm: '55 and over', ages: ['55–64', '65+'] },
  ];
  const inGroup = (g) => (d) => g.ages.includes(d.age);

  const spicesOf = (d) => d.extras.filter((e) => SPICE_KEYS.includes(e)).sort();

  /* liquid colour from how milky it is (0..5) */
  const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const DARK = [112, 46, 14], LIGHT = [222, 190, 150];
  const cupColour = (milk) => hex(mix(DARK, LIGHT, Math.pow((milk || 0) / 5, 0.85)));

  /* ---------- stats used in the story ---------- */
  const byMilk = MILK.map((_, i) => count((d) => d.milk === i));
  const liquid = { water: count((d) => d.milk === 0), both: count((d) => d.milk > 0 && d.milk < 5), milk: count((d) => d.milk === 5) };

  const ageStats = AGE_GROUPS.map((g) => {
    const s = D.filter(inGroup(g));
    return {
      nm: g.nm, n: s.length,
      milky: pct(count((d) => d.milk >= 3, s), s.length),
      unsure: pct(count((d) => d.teas.includes('unsure'), s), s.length),
      noSugar: pct(count((d) => d.sweet === 'none', s), s.length),
    };
  });

  const spiceCount = Object.fromEntries(SPICE_KEYS.map((k) => [k, count((d) => d.extras.includes(k))]));
  const noSpice = count((d) => spicesOf(d).length === 0);
  const pairs = {};
  D.forEach((d) => {
    const s = spicesOf(d);
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
      const k = s[i] + '+' + s[j];
      pairs[k] = (pairs[k] || 0) + 1;
    }
  });

  const teaCount = Object.fromEntries(TEAS.map((t) => [t.k, count((d) => d.teas.includes(t.k))]));
  const sweetCount = Object.fromEntries(SWEETS.map((s) => [s.k, count((d) => d.sweet === s.k)]));
  const boilBase = D.filter((d) => d.boils != null);
  const boilCount = BOILS.map((_, i) => count((d) => d.boils === i, boilBase));

  /* ---------- the reader's own chai ---------- */
  const ME = {
    water: 0, milkPours: 0, spices: [], noSpice: false, tea: null, sweet: null, boils: 0, boilDone: false, vessel: null,
  };
  const milkLevel = () => {
    const t = ME.water + ME.milkPours;
    if (!t) return null;
    const f = ME.milkPours / t;
    if (f === 0) return 0;
    if (f === 1) return 5;
    if (f <= 0.2) return 1;
    if (f <= 0.4) return 2;
    if (f <= 0.6) return 3;
    return 4;
  };

  const meAsReader = () => ({
    id: 'you', you: true, milk: milkLevel(), teas: ME.tea ? [ME.tea] : [], sweet: ME.sweet,
    extras: ME.spices.slice(), boils: ME.boils, vessel: ME.vessel,
  });

  /* how alike two recipes are, 0..1, across the five things we asked */
  function likeness(a, b) {
    let s = 0;
    if (a.milk != null && b.milk != null) s += a.milk === b.milk ? 1 : Math.abs(a.milk - b.milk) === 1 ? 0.5 : 0;
    const sa = spicesOf(a), sb = spicesOf(b);
    const uni = new Set([...sa, ...sb]).size;
    s += uni ? sa.filter((x) => sb.includes(x)).length / uni : 1;
    if (a.teas[0] && b.teas.includes(a.teas[0])) s += 1;
    if (a.sweet && a.sweet === b.sweet) s += 1;
    if (a.boils != null && b.boils != null) s += a.boils === b.boils ? 1 : Math.abs(a.boils - b.boils) === 1 ? 0.4 : 0;
    return s / 5;
  }
  const sig = (d) => [d.milk, spicesOf(d).join(','), d.teas[0] || '', d.sweet || '', d.boils == null ? '' : d.boils].join('|');
  const twinsOf = (r) => D.filter((d) => d.id !== r.id && sig(d) === sig(r));
  const loners = count((d) => twinsOf(d).length === 0);

  function relatives(r) {
    return D.map((d) => ({ d, s: likeness(r, d) })).sort((a, b) => b.s - a.s);
  }

  /* what two recipes share, in words */
  function sharedTraits(a, b) {
    const out = [];
    const common = spicesOf(a).filter((x) => spicesOf(b).includes(x));
    if (common.length) out.push('adds ' + listJoin(common.map((k) => spiceName(k).toLowerCase())));
    else if (!spicesOf(a).length && !spicesOf(b).length) out.push('keeps it free of spices');
    if (a.milk === b.milk && a.milk != null) out.push('makes it ' + MILK_PHRASE[a.milk]);
    if (a.teas[0] && b.teas.includes(a.teas[0])) out.push(a.teas[0] === 'unsure' ? 'uses whatever tea is at home' : 'uses ' + teaName(a.teas[0]).replace(/^[A-Z](?=[a-z])/, (c) => (['Assam', 'Darjeeling', 'Nilgiri'].includes(teaName(a.teas[0])) ? c : c.toLowerCase())));
    if (a.sweet && a.sweet === b.sweet) out.push(a.sweet === 'none' ? 'skips the sugar' : 'sweetens it with ' + sweetOf(a.sweet).short);
    if (a.boils != null && a.boils === b.boils) out.push(BOIL_PHRASE[a.boils]);
    return out;
  }
  function listJoin(a) {
    if (a.length <= 1) return a.join('');
    return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }

  window.CHAIDATA = {
    D, N, pct, count, MILK, MILK_PHRASE, SPICES, SPICE_KEYS, spiceName, TEAS, teaName, SWEETS, sweetOf, BOILS, BOIL_PHRASE,
    VESSELS, AGE_GROUPS, spicesOf, cupColour, byMilk, liquid, ageStats, spiceCount, noSpice, pairs, teaCount, sweetCount,
    boilBase, boilCount, ME, milkLevel, meAsReader, likeness, twinsOf, loners, relatives, sharedTraits, listJoin, sig,
  };
})();
