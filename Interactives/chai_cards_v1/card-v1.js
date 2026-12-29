/* Chai recipe card: editable name, spice illustrations, a recipe paragraph (English / Hindi / Tamil)
   written from the answers with fixed templates, and the pot's journey with an illustration where each ingredient goes in.
   Data: window.CHAI (data/chai.js), window.ILLUS (data/illus.js, the hand-drawn ingredients from the main story). */
(() => {
  const D = window.CHAI, IL = window.ILLUS || {};
  const byId = Object.fromEntries(D.map(r => [r.id, r]));
  const el = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  D.forEach(r => { r.name = (r.name || '').trim() || 'Chai'; });

  /* ---------- shared numbers ---------- */
  const MILKSHARE = [0, 0.1, 0.25, 0.5, 0.75, 1];
  const AMTN = [0.15, 0.3, 0.5, 0.7, 0.95, 0.6, 0.45];
  const BREWMIN = [0.6, 1.5, 4, 7.5, 12, 4];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * t).toString(16).padStart(2, '0')).join(''); };
  const strength = r => Math.min(1, 0.45 * AMTN[r.amt ?? 2] + 0.3 * Math.min(1, BREWMIN[r.brew ?? 1] / 6) + 0.25 * (r.boils == null ? 0.3 : [0, 0.25, 0.5, 0.75, 0.9][r.boils]));
  const liquid = r => mix(mix('#c98a3a', '#2b1206', strength(r)), '#f3e7d3', MILKSHARE[r.milk ?? 0] * 0.82);
  const level = r => { const s = strength(r); return s > 0.62 ? 2 : s < 0.4 ? 0 : 1; };

  /* ---------- languages ---------- */
  const join = (and, sep = ', ') => xs => xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(sep) + ` ${and} ` + xs[xs.length - 1];
  const LANG = {
    en: {
      ui: { kicker: 'A reader’s chai', what: 'What goes in', how: 'How it’s made', journey: 'The pot’s journey', copy: 'Copy recipe', copied: 'Copied ✓', save: 'Save as image', saving: 'Making image…', nospice: 'No spices. Just tea.',
            axis: 'minutes (schematic)', boil: '100° boil', cupsAt: n => n === 1 ? 'one cup at a time' : `${n} cups at a time`, boils: n => n === 4 ? 'simmer' : n > 1 ? `${n} boils` : 'boil' },
      stages: ['Start', 'Heating', 'Boiling', 'Heat off', 'In the cup'],
      when: ['at the start', 'while heating', 'at the boil', 'after heat-off', 'in the cup'],
      spice: { ginger: 'ginger', cardamom: 'cardamom', clove: 'cloves', cinnamon: 'cinnamon', pepper: 'black pepper', tulsi: 'tulsi', mint: 'mint', masala: 'chai masala', lemongrass: 'lemongrass', saunf: 'fennel', saffron: 'saffron', lemon: 'lemon' },
      form: { crushed: 'crushed', grated: 'grated', whole: 'whole', sliced: 'sliced', powder: 'powdered', seeds: 'shelled', fresh: 'fresh', dried: 'dried', packaged: 'store-bought', roasted: 'roasted' },
      spiceP: (s, f) => (f ? f + ' ' : '') + s,
      water: 'water',
      milk: t => ({ toned: 'toned milk', full: 'full-cream milk', skim: 'skimmed milk', plant: 'plant milk', condensed: 'condensed milk', powder: 'milk powder' }[t] || 'milk'),
      tea: (amt, types) => amt === 6 ? 'a tea bag' : `${['a pinch of', 'half a teaspoon of', 'a teaspoon of', 'a teaspoon and a half of', 'two spoons of', 'a rough handful of'][amt ?? 2]} ${types} tea`,
      teaType: { ctc: 'CTC', leaf: 'loose-leaf', dust: 'dust', bag: '', darjeeling: 'Darjeeling', assam: 'Assam', nilgiri: 'Nilgiri', green: 'green', unsure: 'whatever’s-at-home' },
      sweet: { sugar1: 'a little sugar', sugar2: 'a teaspoon of sugar', sugar3: 'two spoons of sugar', jaggery: 'jaggery', free: 'sweetener', honey: 'honey' },
      join: join('and'),
      intro: (n, c) => c === 1 ? `${n}: one cup, just for you.` : `${n}, enough for ${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][c] || c}.`,
      s: [l => `Before the flame goes on, put ${l} in the pan.`, l => `As it warms up, add ${l}.`, l => `When it comes to a boil, in go ${l}.`, l => `Turn off the flame and add ${l}.`, l => `Stir ${l} into the cup.`],
      bring: 'Bring it to a boil.',
      boils: ['Once the milk is in, don’t let it boil again.', 'Let it boil up once.', 'Let it rise and fall twice.', 'Let it rise and fall three times, or more.', 'Then turn the flame down and let it simmer for a while.'],
      brew: b => b === 5 ? 'Leave it until the colour looks right, then strain.' : `Give it ${['under a minute', 'a minute or two', 'three to five minutes', 'five to ten minutes', 'more than ten minutes'][b]}, then strain.`,
      close: v => `Pour it into ${{ mug: 'a mug', cup: 'a cup and saucer', tumbler: 'a steel tumbler', glass: 'a cutting glass' }[v] || 'your favourite cup'} and drink it hot.`,
      taste: (s, m, w) => `It comes out ${['light', 'medium-strong', 'strong'][s]}, ${['black', 'with just a splash of milk', 'about a quarter milk', 'half milk, half water', 'mostly milk', 'all milk'][m]}, and ${w}.`,
      sweetD: { none: 'with no sugar at all', free: 'sugar-free', sugar1: 'barely sweet', sugar2: 'nicely sweet', sugar3: 'properly sweet', jaggery: 'sweetened with jaggery', honey: 'sweetened with honey' },
    },
    hi: {
      ui: { kicker: 'एक पाठक की चाय', what: 'क्या-क्या पड़ता है', how: 'कैसे बनती है', journey: 'पतीले का सफ़र', copy: 'रेसिपी कॉपी करें', copied: 'कॉपी हो गई ✓', save: 'तस्वीर सेव करें', saving: 'तस्वीर बन रही है…', nospice: 'कोई मसाला नहीं, बस चाय।',
            axis: 'मिनट (अनुमानित)', boil: '100° उबाल', cupsAt: n => `एक बार में ${n} कप`, boils: n => n === 4 ? 'धीमी आँच' : `${n} उबाल` },
      stages: ['शुरुआत', 'गरम होते हुए', 'उबाल पर', 'गैस बंद', 'कप में'],
      when: ['शुरू में', 'गरम होते हुए', 'उबाल पर', 'गैस बंद करके', 'कप में'],
      spice: { ginger: 'अदरक', cardamom: 'इलायची', clove: 'लौंग', cinnamon: 'दालचीनी', pepper: 'काली मिर्च', tulsi: 'तुलसी', mint: 'पुदीना', masala: 'चाय मसाला', lemongrass: 'लेमनग्रास', saunf: 'सौंफ', saffron: 'केसर', lemon: 'नींबू' },
      masc: { mint: 1, masala: 1, saffron: 1, lemon: 1 },
      form: { crushed: ['कुटी हुई', 'कुटा हुआ'], grated: ['कद्दूकस की हुई', 'कद्दूकस किया हुआ'], whole: ['साबुत', 'साबुत'], sliced: ['कटी हुई', 'कटा हुआ'], powder: ['पिसी हुई', 'पिसा हुआ'],
              seeds: ['छिली हुई', 'छिला हुआ'], fresh: ['ताज़ी', 'ताज़ा'], dried: ['सूखी', 'सूखा'], packaged: ['पैकेट वाली', 'पैकेट वाला'], roasted: ['भुनी हुई', 'भुना हुआ'] },
      spiceP: (s, f) => (f ? f + ' ' : '') + s,
      water: 'पानी',
      milk: t => ({ toned: 'टोंड दूध', full: 'फुल-क्रीम दूध', skim: 'स्किम्ड दूध', plant: 'प्लांट-बेस्ड दूध', condensed: 'कंडेंस्ड मिल्क', powder: 'मिल्क पाउडर' }[t] || 'दूध'),
      tea: (amt, types) => amt === 6 ? 'एक टी-बैग' : `${['चुटकी भर', 'आधा चम्मच', 'एक चम्मच', 'डेढ़ चम्मच', 'दो चम्मच', 'अंदाज़े से'][amt ?? 2]} ${types} चायपत्ती`,
      teaType: { ctc: 'CTC', leaf: 'खुली', dust: 'डस्ट', bag: '', darjeeling: 'दार्जिलिंग', assam: 'असम', nilgiri: 'नीलगिरि', green: 'ग्रीन', unsure: 'घर वाली' },
      sweet: { sugar1: 'थोड़ी सी चीनी', sugar2: 'एक चम्मच चीनी', sugar3: 'दो चम्मच चीनी', jaggery: 'गुड़', free: 'शुगर-फ्री', honey: 'शहद' },
      join: join('और'),
      intro: (n, c) => c === 1 ? `${n} — सिर्फ़ अपने लिए एक कप।` : `${n} — ${c} कप के लिए।`,
      s: [l => `गैस जलाने से पहले पतीले में ${l} डालो।`, l => `गरम होते-होते ${l} डाल दो।`, l => `उबाल आते ही ${l} डालो।`, l => `गैस बंद करो और ${l} डालो।`, l => `कप में ${l} मिलाओ।`],
      bring: 'अब उबाल आने दो।',
      boils: ['दूध डालने के बाद दोबारा उबालना नहीं है।', 'एक उबाल आने दो।', 'दो बार उबाल आने दो।', 'तीन या उससे ज़्यादा बार उबाल आने दो।', 'फिर आँच धीमी करके कुछ देर पकने दो।'],
      brew: b => b === 5 ? 'रंग सही आने तक रुको, फिर छान लो।' : `${['एक मिनट से कम', 'एक-दो मिनट', 'तीन-पाँच मिनट', 'पाँच-दस मिनट', 'दस मिनट से ज़्यादा'][b]} रुको, फिर छान लो।`,
      close: v => `${{ mug: 'मग', cup: 'कप-प्लेट', tumbler: 'स्टील के गिलास', glass: 'कटिंग ग्लास' }[v] || 'अपने पसंदीदा कप'} में डालो और गरम-गरम पियो।`,
      taste: (s, m, w) => `नतीजा: ${['हल्की', 'मीडियम', 'कड़क'][s]} चाय — ${['बिना दूध', 'बस ज़रा सा दूध', 'चौथाई दूध', 'आधा दूध, आधा पानी', 'ज़्यादातर दूध', 'सिर्फ़ दूध'][m]}, ${w}।`,
      sweetD: { none: 'बिना चीनी', free: 'शुगर-फ्री', sugar1: 'हल्की मीठी', sugar2: 'ठीक-ठाक मीठी', sugar3: 'खूब मीठी', jaggery: 'गुड़ वाली', honey: 'शहद वाली' },
    },
    ta: {
      ui: { kicker: 'ஒரு வாசகரின் டீ', what: 'என்னென்ன சேருது', how: 'எப்படி செய்வது', journey: 'பாத்திரத்தின் பயணம்', copy: 'ரெசிபியை காப்பி செய்', copied: 'காப்பி ஆனது ✓', save: 'படமாக சேமி', saving: 'படம் தயாராகிறது…', nospice: 'மசாலா இல்லை, வெறும் டீ.',
            axis: 'நிமிடங்கள் (தோராயமாக)', boil: '100° கொதி', cupsAt: n => `ஒரு முறைக்கு ${n} கப்`, boils: n => n === 4 ? 'சிறு தீ' : `${n} கொதி` },
      stages: ['தொடக்கம்', 'சூடாகும்போது', 'கொதிக்கும்போது', 'அடுப்பு அணைத்த பின்', 'கப்பில்'],
      when: ['தொடக்கத்தில்', 'சூடாகும்போது', 'கொதியில்', 'அணைத்த பின்', 'கப்பில்'],
      spice: { ginger: 'இஞ்சி', cardamom: 'ஏலக்காய்', clove: 'கிராம்பு', cinnamon: 'பட்டை', pepper: 'மிளகு', tulsi: 'துளசி', mint: 'புதினா', masala: 'டீ மசாலா', lemongrass: 'எலுமிச்சைப் புல்', saunf: 'சோம்பு', saffron: 'குங்குமப்பூ', lemon: 'எலுமிச்சை' },
      form: { crushed: 'நசுக்கிய', grated: 'துருவிய', whole: 'முழு', sliced: 'நறுக்கிய', powder: 'பொடித்த', seeds: 'உரித்த', fresh: 'ஃப்ரெஷ்', dried: 'காய்ந்த', packaged: 'கடை', roasted: 'வறுத்த' },
      spiceP: (s, f) => (f ? f + ' ' : '') + s,
      water: 'தண்ணீர்',
      milk: t => ({ toned: 'டோன்டு பால்', full: 'ஃபுல்-கிரீம் பால்', skim: 'ஸ்கிம்டு பால்', plant: 'தாவரப் பால்', condensed: 'கண்டென்ஸ்டு மில்க்', powder: 'பால் பவுடர்' }[t] || 'பால்'),
      tea: (amt, types) => amt === 6 ? 'ஒரு டீ பேக்' : `${['ஒரு சிட்டிகை', 'அரை ஸ்பூன்', 'ஒரு ஸ்பூன்', 'ஒன்றரை ஸ்பூன்', 'இரண்டு ஸ்பூன்', 'கண் அளவு'][amt ?? 2]} ${types} டீத்தூள்`,
      teaType: { ctc: 'CTC', leaf: 'இலை', dust: 'டஸ்ட்', bag: '', darjeeling: 'டார்ஜிலிங்', assam: 'அஸ்ஸாம்', nilgiri: 'நீலகிரி', green: 'கிரீன்', unsure: 'வீட்டில் இருக்கும்' },
      sweet: { sugar1: 'கொஞ்சம் சர்க்கரை', sugar2: 'ஒரு ஸ்பூன் சர்க்கரை', sugar3: 'இரண்டு ஸ்பூன் சர்க்கரை', jaggery: 'வெல்லம்', free: 'சுகர்-ஃப்ரீ', honey: 'தேன்' },
      join: join('மற்றும்'),
      intro: (n, c) => c === 1 ? `${n} — உங்களுக்கு மட்டும் ஒரு கப்.` : `${n} — ${c} கப்புக்கு.`,
      s: [l => `அடுப்பைப் பற்ற வைக்கும் முன், பாத்திரத்தில் ${l} போடுங்க.`, l => `சூடாகும்போது ${l} சேருங்க.`, l => `கொதி வந்ததும் ${l} போடுங்க.`, l => `அடுப்பை அணைத்துவிட்டு ${l} சேருங்க.`, l => `கப்பில் ${l} கலந்துக்கோங்க.`],
      bring: 'கொதிக்க விடுங்க.',
      boils: ['பால் சேர்த்த பிறகு மீண்டும் கொதிக்க விட வேண்டாம்.', 'ஒரு முறை பொங்கி வர விடுங்க.', 'இரண்டு முறை பொங்கி வர விடுங்க.', 'மூன்று முறை அல்லது அதற்கு மேல் பொங்கி வர விடுங்க.', 'பிறகு தீயைக் குறைத்து கொஞ்ச நேரம் கொதிக்க விடுங்க.'],
      brew: b => b === 5 ? 'நிறம் சரியா வரும் வரை விட்டு, பிறகு வடிகட்டுங்க.' : `${['ஒரு நிமிடத்துக்குள்', 'ஒன்றிரண்டு நிமிடம்', 'மூன்று முதல் ஐந்து நிமிடம்', 'ஐந்து முதல் பத்து நிமிடம்', 'பத்து நிமிடத்துக்கு மேல்'][b]} ஊற விட்டு, வடிகட்டுங்க.`,
      close: v => `${{ mug: 'மக்', cup: 'கப்-சாசர்', tumbler: 'எவர்சில்வர் டம்ளர்', glass: 'கட்டிங் கிளாஸ்' }[v] || 'உங்களுக்குப் பிடித்த கப்'}-ல ஊத்தி, சூடா குடிங்க.`,
      taste: (s, m, w) => `முடிவு: ${['லைட்டான', 'மிதமான', 'ஸ்ட்ராங்கான'][s]} டீ — ${['பால் இல்லாமல்', 'கொஞ்சம் பால்', 'கால் பங்கு பால்', 'பாதி பால், பாதி தண்ணீர்', 'பெரும்பாலும் பால்', 'முழுக்க பால்'][m]}, ${w}.`,
      sweetD: { none: 'சர்க்கரை இல்லாமல்', free: 'சுகர்-ஃப்ரீ', sugar1: 'லேசான இனிப்பு', sugar2: 'சரியான இனிப்பு', sugar3: 'நல்ல இனிப்பு', jaggery: 'வெல்ல இனிப்பு', honey: 'தேன் இனிப்பு' },
    },
  };

  /* ---------- one recipe → ingredient events, each with its illustration and localised name ---------- */
  const SUGARIC = { sugar1: 'sugar', sugar2: 'sugar2', sugar3: 'sugar3', jaggery: 'jaggery', honey: 'honey', free: 'sugar' };
  function model(r, L) {
    const ev = [];
    const formOf = (s, f) => { if (!f) return ''; const x = L.form[f]; return Array.isArray(x) ? x[L.masc && L.masc[s] ? 1 : 0] : x; };
    if ((r.milk ?? 0) < 5) ev.push({ k: 'water', ic: 'water', name: L.water, phrase: L.water, stage: 0 });
    if (r.milk > 0) ev.push({ k: 'milk', ic: 'milk', name: L.milk(r.milkType), phrase: L.milk(r.milkType), stage: r.milkIn ?? 2 });
    const types = (r.teas.length ? r.teas : ['unsure']).map(t => L.teaType[t] ?? t).filter(Boolean);
    ev.push({ k: 'tea', ic: 'ctc', name: L.tea(r.amt, L.join(types)), phrase: L.tea(r.amt, L.join(types)), stage: r.teaIn ?? 1 });
    if (r.sweet && r.sweet !== 'none') ev.push({ k: 'sweet', ic: SUGARIC[r.sweet] || 'sugar', name: L.sweet[r.sweet], phrase: L.sweet[r.sweet], stage: r.sweetIn ?? 2 });
    r.extras.forEach(s => {
      const sp = r.spice[s], f = sp?.f?.[0];
      ev.push({ k: 'spice', key: s, ic: s, name: L.spice[s] || s, form: formOf(s, f), phrase: L.spiceP(L.spice[s] || s, formOf(s, f)), stage: sp?.in ?? r.spiceIn ?? 1 });
    });
    return ev;
  }

  /* ---------- the paragraph ---------- */
  function paragraph(r, ev, L, name) {
    const ing = e => `<span class="ing k-${e.k}">${esc(e.phrase)}</span>`;
    const at = s => ev.filter(e => e.stage === s);
    const out = [esc(L.intro(name, r.cups))];
    [0, 1].forEach(s => at(s).length && out.push(L.s[s](L.join(at(s).map(ing)))));
    out.push(at(2).length ? L.s[2](L.join(at(2).map(ing))) : L.bring);
    if (r.milk > 0 && r.boils != null) out.push(L.boils[r.boils]);
    if (at(3).length) out.push(L.s[3](L.join(at(3).map(ing))));
    out.push(L.brew(r.brew ?? 1));
    if (at(4).length) out.push(L.s[4](L.join(at(4).map(ing))));
    out.push(L.close(r.vessel));
    out.push(L.taste(level(r), r.milk ?? 0, L.sweetD[r.sweet] || L.sweetD.none));
    return out.join(' ');
  }

  /* ---------- theme tokens ---------- */
  let T = {};
  const readTokens = () => {
    const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
    T = { s1: v('--surface-1'), rule: v('--rule'), grid: v('--grid'), ink: v('--text-primary'), ink2: v('--text-secondary'), accent: v('--accent-bg'),
          milk: v('--milk'), tea: v('--tea'), spice: v('--spice'), sweet: v('--sweet'), heat: v('--heat'),
          dark: document.documentElement.dataset.theme === 'dark' || (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches) };
  };
  const KC = k => ({ water: T.milk, milk: T.milk, tea: T.tea, sweet: T.sweet, spice: T.spice }[k]);

  /* ---------- the pot's journey ---------- */
  let chart;
  function journey(r, ev, L) {
    chart ||= echarts.init(el('chart'), null, { renderer: 'canvas' });
    const brew = BREWMIN[r.brew ?? 1];
    // heating gets 6 schematic minutes so the first three clusters of illustrations have room to breathe
    const pts = [[0, 26], [3, 63], [6, 100]];
    const at = { 0: [0, 26], 1: [3, 63], 2: [6, 100] };
    let t = 6;
    if (r.milk > 0 && (r.milkIn ?? 2) === 2) { pts.push([6.3, 76], [8, 100]); t = 8; }
    const tTea = { 0: 0, 1: 3, 2: 6 }[r.teaIn ?? 1];
    const boilMarks = [];
    if (r.boils === 4) { pts.push([t + 0.6, 96], [t + 4, 96]); boilMarks.push([t + 2.3, 96]); t += 4; }
    else for (let i = 0; i < (r.boils ?? 1); i++) { pts.push([t + 0.45, 89], [t + 0.9, 100]); boilMarks.push([t + 0.9, 100]); t += 0.9; }
    if ((r.teaIn ?? 1) < 3) { const hold = Math.max(0.3, brew - (t - (tTea ?? 6))); if (hold > 0.3) { pts.push([t + hold, 97]); t += hold; } }
    const tOff = t; at[3] = [tOff, 97];
    let tCup;
    if ((r.teaIn ?? 1) >= 3) { pts.push([tOff + brew, 97 - Math.min(25, brew * 2.4)]); tCup = tOff + brew; }
    else { pts.push([tOff + 0.5, 92]); tCup = tOff + 0.5; }
    const cupTemp = pts[pts.length - 1][1] - 6;
    pts.push([tCup + 0.6, cupTemp]); at[4] = [tCup + 0.6, cupTemp];
    const xMax = Math.ceil(tCup + 1.4);

    const W = el('chart').clientWidth, pxPerMin = (W - 60) / xMax;
    const fit = (a, b, name) => (b - a) * pxPerMin > name.length * 6.8 + 10 ? name : '';
    const band = (a, b, i) => [{ xAxis: a, name: fit(a, b, L.stages[i]), itemStyle: { color: i === 2 || i === 4 ? T.accent : 'transparent' } }, { xAxis: b }];
    const gx = s => 40 + at[s][0] * pxPerMin; // approximate pixel x of a stage, for deciding whether labels fit

    // one cluster of illustrations per stage, stacked away from the curve (down when the pot is hot, up when it's cool)
    const groups = [0, 1, 2, 3, 4].map(s => ev.filter(e => e.stage === s)).map((g, s) => ({ s, g, p: at[s] })).filter(x => x.g.length);
    const small = W < 460, IC = small ? 26 : 32, GAP = small ? 30 : 36;
    // a cluster shows names beside its icons only when the next cluster is far enough away; otherwise icons alone (hover for names)
    groups.forEach((x, i) => {
      const next = groups[i + 1], room = next ? gx(next.s) - gx(x.s) : W - gx(x.s);
      const longest = Math.max(...x.g.map(e => Math.max(e.name.length, (e.form || '').length))) * (small ? 5.6 : 6.3);
      x.labels = room > IC + longest + 14 || (!next && gx(x.s) - 40 > IC + longest + 14);
    });
    const custom = {
      type: 'custom', z: 5, clip: false,
      data: groups.map(x => [x.p[0], x.p[1], x.s]),
      renderItem: (params, api) => {
        const x = groups[params.dataIndex], p = api.coord([api.value(0), api.value(1)]);
        const down = api.value(1) > 70, dir = down ? 1 : -1, n = x.g.length;
        const rightSide = p[0] < api.getWidth() - (small ? 110 : 150);
        const dx = x.s === 0 ? IC * 0.7 : 0;
        const last = p[1] + dir * (IC * 0.6 + (n - 1) * GAP + 6);
        const kids = [{ type: 'line', shape: { x1: p[0], y1: p[1], x2: p[0] + dx, y2: last }, style: { stroke: T.ink2, lineWidth: 1, lineDash: [2, 3], opacity: 0.6 } }];
        x.g.forEach((e, i) => {
          const cy = p[1] + dir * (IC * 0.6 + 6 + i * GAP), cx = p[0] + dx;
          kids.push({ type: 'circle', shape: { cx, cy, r: IC / 2 + 2 }, style: { fill: T.s1, stroke: KC(e.k), lineWidth: 1.5 } });
          if (IL[e.ic]) kids.push({ type: 'image', style: { image: IL[e.ic], x: cx - IC / 2 + 2, y: cy - IC / 2 + 2, width: IC - 4, height: IC - 4 } });
          if (x.labels) kids.push({ type: 'text', style: { text: e.form ? `${e.name}\n{f|${e.form}}` : e.name, x: rightSide ? cx + IC / 2 + 6 : cx - IC / 2 - 6, y: cy, align: rightSide ? 'left' : 'right', verticalAlign: 'middle',
            fill: T.ink, font: `500 ${small ? 10.5 : 11.5}px Inter, 'Noto Sans Devanagari', 'Noto Sans Tamil', sans-serif`, lineHeight: 13,
            rich: { f: { fill: T.ink2, fontSize: small ? 9.5 : 10.5, lineHeight: 12 } }, backgroundColor: T.s1, padding: [1, 3], borderRadius: 3 } });
        });
        kids.push({ type: 'circle', shape: { cx: p[0], cy: p[1], r: 4.5 }, style: { fill: T.ink, stroke: T.s1, lineWidth: 2 } });
        return { type: 'group', children: kids };
      },
    };

    chart.setOption({
      backgroundColor: 'transparent', animationDuration: 700, animationDurationUpdate: 500,
      textStyle: { fontFamily: "Inter, 'Noto Sans Devanagari', 'Noto Sans Tamil', sans-serif" },
      grid: { left: 40, right: 12, top: 30, bottom: 40 },
      tooltip: { trigger: 'item', backgroundColor: T.s1, borderColor: T.rule, textStyle: { color: T.ink, fontSize: 12 }, extraCssText: 'border-radius:8px',
        formatter: p => p.seriesType === 'custom' ? `<b>${esc(L.stages[groups[p.dataIndex].s])}</b><br>` + groups[p.dataIndex].g.map(e => esc(e.form ? `${e.form} ${e.name}` : e.name)).join('<br>') : '' },
      xAxis: { type: 'value', min: 0, max: xMax, name: L.ui.axis, nameLocation: 'middle', nameGap: 26, nameTextStyle: { color: T.ink2, fontSize: 11 },
        axisLine: { lineStyle: { color: T.rule } }, axisTick: { show: false }, axisLabel: { color: T.ink2, fontSize: 10.5 }, splitLine: { show: false } },
      yAxis: { type: 'value', min: 0, max: 135, interval: 25, axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: T.ink2, fontSize: 10.5, formatter: v => v <= 100 ? v + '°' : '' }, splitLine: { lineStyle: { color: T.grid } } },
      series: [
        { type: 'line', data: pts, smooth: 0.35, symbol: 'none', lineStyle: { width: 2.5, color: T.heat }, z: 2,
          areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: liquid(r) + 'cc' }, { offset: 1, color: liquid(r) + '14' }] } },
          markArea: { silent: true, label: { color: T.ink2, fontSize: 10.5, position: 'insideTop', distance: 4 }, data: [band(0, 6, 1), band(6, tOff, 2), band(tOff, tCup, 3), band(tCup, xMax, 4)] },
          markLine: { silent: true, symbol: 'none', lineStyle: { color: T.rule, type: 'dashed' }, label: { color: T.ink2, fontSize: 10, formatter: L.ui.boil, position: 'insideEndBottom' }, data: [{ yAxis: 100 }] } },
        { type: 'scatter', silent: true, data: boilMarks, symbol: 'triangle', symbolSize: 8, itemStyle: { color: T.heat }, z: 3,
          label: { show: true, position: 'top', distance: 4, color: T.ink2, fontSize: 10, formatter: p => p.dataIndex === boilMarks.length - 1 ? L.ui.boils(r.boils === 4 ? 4 : boilMarks.length) : '' } },
        custom,
      ],
    }, true);
  }

  /* ---------- header, spice strip ---------- */
  const VART = { glass: 'glass', cup: 'cup', mug: 'mug', tumbler: 'tumbler' };
  const TOP = { cup: [101, 108, 55, 5.6], mug: [122, 42, 51, 5.5], tumbler: [100, 39, 41, 4.2] };
  function vessel(r) {
    const v = VART[r.vessel] || 'cup', img = IL['V_' + v] || IL['v_' + v];
    const col = liquid(r);
    let fill = '';
    if (v === 'glass') { const xl = y => 45 + (y - 35) * 0.145, xr = y => 154 - (y - 35) * 0.145; fill = `<polygon points="${xl(58)},58 ${xr(58)},58 ${xr(196)},196 ${xl(196)},196" fill="${col}" style="mix-blend-mode:multiply"/>`; }
    else { const t = TOP[v]; fill = `<ellipse cx="${t[0]}" cy="${t[1]}" rx="${t[2] * 0.9}" ry="${Math.max(2, t[3] * 0.8)}" fill="${col}"/>`; }
    el('vessel').innerHTML = `<svg viewBox="-12 -8 224 246" width="100%" height="100%" aria-hidden="true"><circle cx="100" cy="118" r="118" fill="#fbf2e4"/>${img ? `<image href="${img}" x="0" y="0" width="200" height="230"/>` : ''}${fill}</svg>`;
  }

  function strip(ev, L) {
    const sp = ev.filter(e => e.k === 'spice');
    el('spices').innerHTML = sp.length
      ? sp.map(e => `<div class="spice"><div class="ill">${IL[e.ic] ? `<img src="${IL[e.ic]}" alt="">` : ''}</div><b>${esc(e.name)}</b>${e.form ? `<span>${esc(e.form)}</span><br>` : ''}<em class="when">${esc(L.when[e.stage])}</em></div>`).join('')
      : `<p class="nospice">${esc(L.ui.nospice)}</p>`;
    el('base').innerHTML = ev.filter(e => e.k !== 'spice').map(e => `<span>${IL[e.ic] ? `<img src="${IL[e.ic]}" alt="">` : ''}${esc(e.name)}</span>`).join('');
  }

  function formula(r, ev) {
    const short = e => ({ water: 'W', milk: 'M', tea: 'T', sweet: 'S' }[e.k] || LANG.en.spice[e.key] || e.key);
    const at = s => ev.filter(e => e.stage === s).map(short).join(' + ');
    const p = [];
    if (at(0)) p.push(at(0)); p.push('HEAT'); if (at(1)) p.push(at(1)); p.push('BOIL'); if (at(2)) p.push(at(2));
    if (r.boils > 0) p.push(r.boils === 4 ? 'SIMMER' : 'BOIL×' + r.boils);
    if (at(3)) p.push('OFF', at(3));
    p.push('STRAIN'); if (at(4)) p.push('cup: ' + at(4));
    return p.join(' → ');
  }

  /* ---------- state ---------- */
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
  let cur = location.hash.slice(1) in byId ? location.hash.slice(1) : 'j0mha9ox';
  // ?lang=hi|ta in the link wins (so a shared link opens in the sender's language), then the last choice in this browser
  const LANGS = ['en', 'hi', 'ta'], qLang = new URLSearchParams(location.search).get('lang');
  let lang = LANGS.includes(qLang) ? qLang : LANGS.includes(store.get('chai-lang')) ? store.get('chai-lang') : 'en';
  const nameOf = r => store.get('chai-name-' + r.id) || r.name;

  function renderText() {
    const r = byId[cur], L = LANG[lang], ev = model(r, L);
    el('para').lang = lang;
    el('para').innerHTML = paragraph(r, ev, L, el('name').textContent.trim() || r.name);
    return { r, L, ev };
  }
  function render() {
    readTokens();
    const r = byId[cur], L = LANG[lang], ev = model(r, L);
    document.documentElement.lang = lang;
    el('name').textContent = nameOf(r);
    el('kicker').textContent = L.ui.kicker;
    el('who').textContent = [r.town || r.city, r.age, L.ui.cupsAt(r.cups)].filter(Boolean).join(' · ');
    document.querySelector('.strip h3').textContent = L.ui.what;
    el('howto').textContent = L.ui.how;
    el('journeyH').textContent = L.ui.journey;
    el('copy').textContent = L.ui.copy;
    el('save').textContent = L.ui.save;
    el('note').textContent = '';
    document.querySelectorAll('.langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    vessel(r); strip(ev, L); renderText(); journey(r, ev, L);
    el('formula').textContent = formula(r, model(r, LANG.en));
  }

  /* ---------- wiring ---------- */
  const order = [...D].sort((a, b) => (a.city || 'zz').localeCompare(b.city || 'zz') || a.name.localeCompare(b.name));
  const pick = el('pick');
  pick.innerHTML = order.map(r => `<option value="${r.id}">${esc(r.name)} — ${esc(r.town || r.city || 'unknown')}${r.age ? ', ' + r.age : ''} (${r.extras.length} spice${r.extras.length === 1 ? '' : 's'})</option>`).join('');
  function select(id) { cur = id; pick.value = id; history.replaceState(null, '', '#' + id); render(); }
  pick.onchange = () => select(pick.value);
  const step = d => { const i = order.findIndex(r => r.id === cur); select(order[(i + d + order.length) % order.length].id); };
  el('prev').onclick = () => step(-1);
  el('next').onclick = () => step(1);
  el('rand').onclick = () => select(D[Math.floor(Math.random() * D.length)].id);
  document.querySelectorAll('.preset').forEach(b => b.onclick = () => select(b.dataset.id));
  document.querySelectorAll('.langs button').forEach(b => b.onclick = () => { lang = b.dataset.lang; store.set('chai-lang', lang); render(); });
  el('theme').onclick = () => { document.documentElement.dataset.theme = T.dark ? 'light' : 'dark'; render(); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);

  // the editable name: Enter commits, an empty name falls back to the reader's own, and it feeds the paragraph live
  const nm = el('name');
  nm.addEventListener('input', () => { renderText(); });
  nm.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); nm.blur(); } });
  nm.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData.getData('text') || '').replace(/\s+/g, ' ').slice(0, 40)); });
  nm.addEventListener('blur', () => {
    const r = byId[cur], v = nm.textContent.replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!v || v === r.name) { store.set('chai-name-' + r.id, null); nm.textContent = r.name; } else { store.set('chai-name-' + r.id, v); nm.textContent = v; }
    renderText();
  });
  el('pen').onclick = () => { nm.focus(); const s = getSelection(), rg = document.createRange(); rg.selectNodeContents(nm); s.removeAllRanges(); s.addRange(rg); };

  el('copy').onclick = async () => {
    const text = `${nm.textContent.trim()}\n\n${el('para').textContent}\n\n— ${location.href}`;
    try { await navigator.clipboard.writeText(text); el('note').textContent = LANG[lang].ui.copied; } catch { el('note').textContent = ''; }
  };
  // save the card as a PNG: html2canvas is loaded only when asked for. On phones that can share files
  // (WhatsApp etc.) it opens the share sheet; everywhere else it downloads.
  let h2c;
  const loadH2C = () => h2c ||= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    s.onload = () => ok(window.html2canvas); s.onerror = () => { h2c = null; no(new Error('html2canvas failed to load')); };
    document.head.appendChild(s);
  });
  el('save').onclick = async () => {
    const L = LANG[lang], btn = el('save');
    nm.blur(); btn.disabled = true; btn.textContent = L.ui.saving; el('note').textContent = '';
    try {
      const html2canvas = await loadH2C();
      await document.fonts.ready;
      const card = el('card');
      const canvas = await html2canvas(card, {
        scale: Math.max(2, devicePixelRatio || 1), useCORS: true, logging: false,
        backgroundColor: null, // transparent corners around the rounded card
        onclone: doc => { const c = doc.getElementById('card'); c.style.boxShadow = 'none'; }, // html2canvas paints the shadow inside the card
        ignoreElements: n => n.classList && (n.classList.contains('langs') || n.classList.contains('tools') || n.classList.contains('pen')),
      });
      const blob = await new Promise(ok => canvas.toBlob(ok, 'image/png'));
      const slug = (nm.textContent.trim() || 'chai').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'chai';
      const file = new File([blob], `${slug}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
        try { await navigator.share({ files: [file], title: nm.textContent.trim() }); } catch (e) { if (e.name !== 'AbortError') throw e; }
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = file.name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }
    } catch (e) {
      console.error(e); el('note').textContent = '⚠ ' + e.message;
    } finally { btn.disabled = false; btn.textContent = L.ui.save; }
  };
  document.addEventListener('keydown', e => { if (e.target === nm || e.target.tagName === 'SELECT') return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (chart) { chart.resize(); const r = byId[cur], L = LANG[lang]; journey(r, model(r, L), L); } }, 120); }).observe(el('chart'));

  select(cur);
})();
