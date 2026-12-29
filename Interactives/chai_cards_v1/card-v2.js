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
      ui: { kicker: 'A reader’s chai', what: 'What goes in', how: 'How it’s made', journey: 'The pot’s journey', copy: 'Copy recipe', copied: 'Copied ✓', save: 'Save as image', saving: 'Making image…', start: 'start here', shade: 'The shade', paler: '← paler', darker: 'darker →', you: 'this cup', shadeN: (k, N) => `Darker than ${k} of the ${N} cups readers sent in.`, brush: 'चाय', nospice: 'No spices. Just tea.',
            axis: 'minutes (schematic)', boil: '100° boil', cupsAt: n => n === 1 ? 'one cup at a time' : `${n} cups at a time`, boils: n => n === 4 ? 'simmer' : n > 1 ? `${n} boils` : 'boil' },
      stages: ['Start', 'Heating', 'Boiling', 'Heat off', 'In the cup'],
      when: ['at the start', 'while heating', 'at the boil', 'after heat-off', 'in the cup'],
      spice: { ginger: 'ginger', cardamom: 'cardamom', clove: 'cloves', cinnamon: 'cinnamon', pepper: 'black pepper', tulsi: 'tulsi', mint: 'mint', masala: 'chai masala', lemongrass: 'lemongrass', saunf: 'fennel', saffron: 'saffron', lemon: 'lemon' },
      form: { crushed: 'crushed', grated: 'grated', whole: 'whole', sliced: 'sliced', powder: 'powdered', seeds: 'shelled', fresh: 'fresh', dried: 'dried', packaged: 'store-bought', roasted: 'roasted' },
      spiceP: (s, f) => (f ? f + ' ' : '') + s,
      water: 'water',
      milk: t => ({ toned: 'toned milk', full: 'full-cream milk', skim: 'skimmed milk', plant: 'plant milk', condensed: 'condensed milk', powder: 'milk powder' }[t] || 'milk'),
      tea: (amt, types) => amt === 6 ? 'a tea bag' : `${['a pinch of', 'half a teaspoon of', 'a teaspoon of', 'a teaspoon and a half of', 'two spoons of', 'a rough handful of'][amt ?? 2]} ${types} tea`,
      teaS: t => t ? `${t} tea` : 'a tea bag',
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
      ui: { kicker: 'एक पाठक की चाय', what: 'क्या-क्या पड़ता है', how: 'कैसे बनती है', journey: 'पतीले का सफ़र', copy: 'रेसिपी कॉपी करें', copied: 'कॉपी हो गई ✓', save: 'तस्वीर सेव करें', saving: 'तस्वीर बन रही है…', start: 'यहाँ से', shade: 'रंगत', paler: '← हल्की', darker: 'गहरी →', you: 'यह कप', shadeN: (k, N) => `पाठकों के ${N} कपों में से ${k} से गहरी।`, brush: 'चाय', nospice: 'कोई मसाला नहीं, बस चाय।',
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
      teaS: t => t ? `${t} चायपत्ती` : 'टी-बैग',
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
      ui: { kicker: 'ஒரு வாசகரின் டீ', what: 'என்னென்ன சேருது', how: 'எப்படி செய்வது', journey: 'பாத்திரத்தின் பயணம்', copy: 'ரெசிபியை காப்பி செய்', copied: 'காப்பி ஆனது ✓', save: 'படமாக சேமி', saving: 'படம் தயாராகிறது…', start: 'இங்கிருந்து', shade: 'நிறம்', paler: '← வெளிர்', darker: 'அடர் →', you: 'இந்த கப்', shadeN: (k, N) => `வாசகர்கள் அனுப்பிய ${N} கப்புகளில் ${k}-ஐ விட அடர் நிறம்.`, brush: 'டீ', nospice: 'மசாலா இல்லை, வெறும் டீ.',
            axis: 'நிமிடங்கள் (தோராயமாக)', boil: '100° கொதி', cupsAt: n => `ஒரு முறைக்கு ${n} கப்`, boils: n => n === 4 ? 'சிறு தீ' : `${n} கொதி` },
      stages: ['தொடக்கம்', 'சூடாகும்போது', 'கொதிக்கும்போது', 'அடுப்பு அணைத்த பின்', 'கப்பில்'],
      when: ['தொடக்கத்தில்', 'சூடாகும்போது', 'கொதியில்', 'அணைத்த பின்', 'கப்பில்'],
      spice: { ginger: 'இஞ்சி', cardamom: 'ஏலக்காய்', clove: 'கிராம்பு', cinnamon: 'பட்டை', pepper: 'மிளகு', tulsi: 'துளசி', mint: 'புதினா', masala: 'டீ மசாலா', lemongrass: 'எலுமிச்சைப் புல்', saunf: 'சோம்பு', saffron: 'குங்குமப்பூ', lemon: 'எலுமிச்சை' },
      form: { crushed: 'நசுக்கிய', grated: 'துருவிய', whole: 'முழு', sliced: 'நறுக்கிய', powder: 'பொடித்த', seeds: 'உரித்த', fresh: 'ஃப்ரெஷ்', dried: 'காய்ந்த', packaged: 'கடை', roasted: 'வறுத்த' },
      spiceP: (s, f) => (f ? f + ' ' : '') + s,
      water: 'தண்ணீர்',
      milk: t => ({ toned: 'டோன்டு பால்', full: 'ஃபுல்-கிரீம் பால்', skim: 'ஸ்கிம்டு பால்', plant: 'தாவரப் பால்', condensed: 'கண்டென்ஸ்டு மில்க்', powder: 'பால் பவுடர்' }[t] || 'பால்'),
      tea: (amt, types) => amt === 6 ? 'ஒரு டீ பேக்' : `${['ஒரு சிட்டிகை', 'அரை ஸ்பூன்', 'ஒரு ஸ்பூன்', 'ஒன்றரை ஸ்பூன்', 'இரண்டு ஸ்பூன்', 'கண் அளவு'][amt ?? 2]} ${types} டீத்தூள்`,
      teaS: t => t ? `${t} டீத்தூள்` : 'டீ பேக்',
      stagesShort: ['தொடக்கம்', 'சூடாகும்', 'கொதி', 'அணைத்த பின்', 'கப்பில்'],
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
    ev.push({ k: 'tea', ic: 'ctc', name: L.tea(r.amt, L.join(types)), short: L.teaS(r.amt === 6 ? '' : L.join(types)), phrase: L.tea(r.amt, L.join(types)), stage: r.teaIn ?? 1 });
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


  /* ---------- light-only tokens (the card has one paper, one ink; the cup's colour is the accent) ---------- */
  const T = { paper: '#f7f2e8', paper2: '#efe6d6', ink: '#2d2620', ink2: '#6e6356', line: '#5b4f43', rule: '#cdbfa9', grid: '#e4d9c7' };
  const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
  const lum = h => { const [r, g, b] = hex(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const HAND = "Kalam, Mukta, 'Mukta Malar', cursive", BODY = "Mukta, 'Mukta Malar', sans-serif";

  /* ---------- generative bits: everything random is seeded by the reader's id, so a card always draws the same way ---------- */
  const seedOf = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // a hand-drawn closed loop: an ellipse nudged by three seeded sine waves
  function loop(R, cx, cy, rx, ry, amp, k = 90) {
    const f = [2 + Math.floor(R() * 2), 3 + Math.floor(R() * 3), 6 + Math.floor(R() * 5)], ph = f.map(() => R() * 6.283);
    let d = '';
    for (let i = 0; i <= k; i++) {
      const a = i / k * 6.283, n = 1 + amp * (0.55 * Math.sin(f[0] * a + ph[0]) + 0.3 * Math.sin(f[1] * a + ph[1]) + 0.15 * Math.sin(f[2] * a + ph[2]));
      d += (i ? 'L' : 'M') + (cx + rx * n * Math.cos(a)).toFixed(1) + ' ' + (cy + ry * n * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }
  // paper fibres and specks, made once
  (function paper() {
    const c = document.createElement('canvas'); c.width = c.height = 360; const g = c.getContext('2d'), R = rng(7);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(90,70,45,${0.05 + R() * 0.12})`; g.fillRect(R() * 360, R() * 360, R() < 0.9 ? 1 : 1.6, R() < 0.9 ? 1 : 1.6); }
    for (let i = 0; i < 70; i++) {
      const x = R() * 360, y = R() * 360, a = R() * 6.28, l = 6 + R() * 16;
      g.strokeStyle = `rgba(110,85,55,${0.08 + R() * 0.14})`; g.lineWidth = 0.6 + R() * 0.5; g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.6, y + Math.sin(a + 0.6) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    el('card').style.backgroundImage = `url(${c.toDataURL()})`;
  })();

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
    const fit = (a, b, name) => (b - a) * pxPerMin > name.length * 7 + 10 ? name : '';
    const band = (a, b, i) => [{ xAxis: a, name: fit(a, b, L.stages[i]), itemStyle: { color: i === 2 || i === 4 ? rgba(T.paper2, 0.9) : 'transparent' } }, { xAxis: b }];
    const gx = s => 40 + at[s][0] * pxPerMin;
    const groups = [0, 1, 2, 3, 4].map(s => ev.filter(e => e.stage === s)).map((g, s) => ({ s, g, p: at[s] })).filter(x => x.g.length);
    const small = W < 460, IC = small ? 28 : 34, GAP = small ? 31 : 37;
    groups.forEach((x, i) => {
      const next = groups[i + 1], room = next ? gx(next.s) - gx(x.s) : W - gx(x.s);
      const longest = Math.max(...x.g.map(e => Math.max(e.name.length, (e.form || '').length))) * (small ? 6 : 6.8);
      x.labels = room > IC + longest + 14 || (!next && gx(x.s) - 40 > IC + longest + 14);
    });
    const R = rng(seedOf(r.id) ^ 99);
    const tilt = groups.map(x => x.g.map(() => (R() - 0.5) * 0.4));
    const custom = {
      type: 'custom', z: 5, clip: false,
      data: groups.map(x => [x.p[0], x.p[1], x.s]),
      renderItem: (params, api) => {
        const gi = params.dataIndex, x = groups[gi], p = api.coord([api.value(0), api.value(1)]);
        const down = api.value(1) > 70, dir = down ? 1 : -1, n = x.g.length;
        const rightSide = p[0] < api.getWidth() - (small ? 110 : 150);
        const dx = x.s === 0 ? IC * 0.7 : 0;
        const last = p[1] + dir * (IC * 0.6 + (n - 1) * GAP + 6);
        const kids = [{ type: 'line', shape: { x1: p[0], y1: p[1], x2: p[0] + dx, y2: last }, style: { stroke: T.ink2, lineWidth: 1, lineDash: [2, 3], opacity: 0.7 } }];
        x.g.forEach((e, i) => {
          const cy = p[1] + dir * (IC * 0.6 + 6 + i * GAP), cx = p[0] + dx;
          kids.push({ type: 'circle', shape: { cx, cy, r: IC / 2 + 1 }, style: { fill: T.paper, stroke: T.line, lineWidth: 1 } });
          if (IL[e.ic]) kids.push({ type: 'image', rotation: tilt[gi][i], originX: cx, originY: cy, style: { image: IL[e.ic], x: cx - IC / 2 + 3, y: cy - IC / 2 + 3, width: IC - 6, height: IC - 6 } });
          if (x.labels) kids.push({ type: 'text', style: { text: e.form ? `${e.name}\n{f|${e.form}}` : e.name, x: rightSide ? cx + IC / 2 + 6 : cx - IC / 2 - 6, y: cy, align: rightSide ? 'left' : 'right', verticalAlign: 'middle',
            fill: T.ink, font: `400 ${small ? 12.5 : 14}px ${HAND}`, lineHeight: 15,
            rich: { f: { fill: T.ink2, fontFamily: BODY, fontSize: small ? 10.5 : 11.5, lineHeight: 13 } }, backgroundColor: rgba(T.paper, 0.85), padding: [1, 3] } });
        });
        kids.push({ type: 'circle', shape: { cx: p[0], cy: p[1], r: 4 }, style: { fill: T.ink, stroke: T.paper, lineWidth: 2 } });
        return { type: 'group', children: kids };
      },
    };
    const col = liquid(r);
    chart.setOption({
      backgroundColor: 'transparent', animationDuration: 700, animationDurationUpdate: 500,
      textStyle: { fontFamily: BODY },
      grid: { left: 40, right: 12, top: 30, bottom: 40 },
      tooltip: { trigger: 'item', backgroundColor: T.paper, borderColor: T.line, textStyle: { color: T.ink, fontSize: 13, fontFamily: BODY }, extraCssText: 'border-radius:2px',
        formatter: p => p.seriesType === 'custom' ? `<b>${esc(L.stages[groups[p.dataIndex].s])}</b><br>` + groups[p.dataIndex].g.map(e => esc(e.form ? `${e.form} ${e.name}` : e.name)).join('<br>') : '' },
      xAxis: { type: 'value', min: 0, max: xMax, name: L.ui.axis, nameLocation: 'middle', nameGap: 26, nameTextStyle: { color: T.ink2, fontSize: 13, fontFamily: HAND },
        axisLine: { lineStyle: { color: T.line } }, axisTick: { show: false }, axisLabel: { color: T.ink2, fontSize: 11 }, splitLine: { show: false } },
      yAxis: { type: 'value', min: 0, max: 135, interval: 25, axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: T.ink2, fontSize: 11, formatter: v => v <= 100 ? v + '°' : '' }, splitLine: { lineStyle: { color: T.grid, type: [2, 4] } } },
      series: [
        { type: 'line', data: pts, smooth: 0.35, symbol: 'none', lineStyle: { width: 2, color: T.line }, z: 2,
          areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: rgba(col, 0.75) }, { offset: 1, color: rgba(col, 0.06) }] } },
          markArea: { silent: true, label: { color: T.ink2, fontSize: 13, fontFamily: HAND, position: 'insideTop', distance: 4 }, data: [band(0, 6, 1), band(6, tOff, 2), band(tOff, tCup, 3), band(tCup, xMax, 4)] },
          markLine: { silent: true, symbol: 'none', lineStyle: { color: T.rule, type: 'dashed' }, label: { show: false }, data: [{ yAxis: 100 }] } },
        { type: 'scatter', silent: true, data: boilMarks, symbol: 'triangle', symbolSize: 8, itemStyle: { color: T.line }, z: 3,
          label: { show: true, position: 'top', distance: 4, color: T.ink2, fontSize: 13, fontFamily: HAND, formatter: p => p.dataIndex === boilMarks.length - 1 ? L.ui.boils(r.boils === 4 ? 4 : boilMarks.length) : '' } },
        custom,
      ],
    }, true);
  }

  /* ---------- the hero: the cup in the middle, everything that goes in around it, clockwise from the top in the order it goes in ---------- */
  const VART = { glass: 'glass', cup: 'cup', mug: 'mug', tumbler: 'tumbler' };
  const TOP = { cup: [101, 108, 55, 5.6], mug: [122, 42, 51, 5.5], tumbler: [100, 39, 41, 4.2] };
  const RIM = { glass: 40, cup: 100, mug: 38, tumbler: 36 }; // y of the rim in the 200×230 drawing, where steam starts
  function vesselSVG(r) {
    const v = VART[r.vessel] || 'cup', img = IL['V_' + v] || IL['v_' + v], col = liquid(r);
    let fill = '';
    if (v === 'glass') { const xl = y => 45 + (y - 35) * 0.145, xr = y => 154 - (y - 35) * 0.145; fill = `<polygon points="${xl(58)},58 ${xr(58)},58 ${xr(196)},196 ${xl(196)},196" fill="${col}" style="mix-blend-mode:multiply"/>`; }
    else { const t = TOP[v]; fill = `<ellipse cx="${t[0]}" cy="${t[1]}" rx="${t[2] * 0.9}" ry="${Math.max(2, t[3] * 0.8)}" fill="${col}"/>`; }
    return `<svg viewBox="0 0 200 230" aria-hidden="true">${img ? `<image href="${img}" x="0" y="0" width="200" height="230"/>` : ''}${fill}</svg>`;
  }

  function hero(r, ev, L) {
    const box = el('hero'), W = box.clientWidth, narrow = W < 520, R = rng(seedOf(r.id));
    const col = liquid(r), v = VART[r.vessel] || 'cup';
    const spices = ev.filter(e => e.k === 'spice'), base = ev.filter(e => e.k !== 'spice');
    const onRing = spices.length + base.length <= (narrow ? 8 : 11) ? ev : spices.length ? spices : base;
    const items = [...onRing].sort((a, b) => a.stage - b.stage);
    const off = ev.filter(e => !items.includes(e));
    const S = Math.round(Math.max(44, Math.min(62, W * 0.085))), LW = narrow ? 92 : 112;
    const H = Math.round(narrow ? W * 1.3 : Math.min(580, W * 0.8));
    const cx = W / 2, cy = H / 2 + 4;
    const Ry = H / 2 - S / 2 - 50, Rx = Math.min(W / 2 - Math.max(S / 2 + 10, LW * 0.42), Ry * 1.2);
    box.style.height = H + 'px';

    // brush lettering behind everything, in the cup's own colour
    const b = el('brush'); b.lang = lang === 'ta' ? 'ta' : 'hi'; b.textContent = L.ui.brush;
    b.style.fontSize = Math.round(Math.min(W * (lang === 'ta' ? 0.42 : 0.5), 320)) + 'px';
    b.style.color = rgba(mix(col, '#8a5a2b', 0.3), 0.15);
    b.style.transform = `translate(calc(-50% + ${((R() - 0.5) * W * 0.12).toFixed(0)}px), calc(-56% + ${((R() - 0.5) * H * 0.08).toFixed(0)}px)) rotate(${((R() - 0.5) * 14).toFixed(1)}deg)`;

    // the cup, sized to the ring
    const vh = Math.min(Rx * 1.12, Ry * 1.02), vw = vh * 200 / 230, vx = cx - vw / 2, vy = cy - vh * 0.5;
    Object.assign(el('vessel').style, { left: vx + 'px', top: vy + 'px', width: vw + 'px', height: vh + 'px' });
    el('vessel').innerHTML = vesselSVG(r);

    // lines layer: ring, inner ring, the tea stain under the cup, steam, the "start here" arrow
    let svg = '';
    const stainY = vy + vh * 0.86, sr = vw * (0.62 + R() * 0.1), sx = cx + (R() - 0.5) * vw * 0.25;
    svg += `<path d="${loop(R, sx, stainY, sr, sr * 0.34, 0.05)}" fill="${rgba(col, 0.13)}"/>`;
    const ring = loop(R, sx + (R() - 0.5) * 8, stainY - 2, sr * 0.92, sr * 0.31, 0.06);
    svg += `<path d="${ring}" fill="none" stroke="${rgba(mix(col, '#5a3418', 0.35), 0.42)}" stroke-width="${(2 + R() * 2).toFixed(1)}" pathLength="100" stroke-dasharray="${70 + R() * 20} 100" stroke-dashoffset="${R() * 100}" stroke-linecap="round"/>`;
    for (let i = 0; i < 2 + Math.floor(R() * 3); i++) { const a = R() * 6.28, d = sr * (1.05 + R() * 0.35); svg += `<circle cx="${(sx + Math.cos(a) * d).toFixed(1)}" cy="${(stainY + Math.sin(a) * d * 0.34).toFixed(1)}" r="${(1.5 + R() * 3).toFixed(1)}" fill="${rgba(col, 0.3)}"/>`; }
    svg += `<path d="${loop(R, cx, cy, Rx, Ry, 0.018)}" fill="none" stroke="${T.line}" stroke-width="1.1" stroke-dasharray="5 5" opacity=".75"/>`;
    svg += `<path d="${loop(R, cx, cy, Rx * 0.8, Ry * 0.8, 0.012)}" fill="none" stroke="${T.line}" stroke-width=".7" opacity=".3"/>`;
    // steam: one wisp per boil (a simmer gets three), each with its own wobble
    const wisps = r.boils === 4 ? 3 : Math.max(1, Math.min(3, r.boils ?? 1)), rimY = vy + RIM[v] / 230 * vh, rimX = v === 'mug' ? cx + vw * 0.1 : cx;
    for (let i = 0; i < wisps; i++) {
      const x0 = rimX + (i - (wisps - 1) / 2) * vw * 0.16, y0 = rimY - 6, h = vh * (0.32 + R() * 0.12), a = 6 + R() * 6, s = R() < 0.5 ? 1 : -1;
      svg += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} C${(x0 + s * a).toFixed(1)} ${(y0 - h * 0.33).toFixed(1)} ${(x0 - s * a).toFixed(1)} ${(y0 - h * 0.66).toFixed(1)} ${(x0 + s * a * 0.4).toFixed(1)} ${(y0 - h).toFixed(1)}" fill="none" stroke="${T.ink2}" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>`;
    }
    // a small arrowhead at the top of the ring: read clockwise
    const ay = cy - Ry * 1.005;
    svg += `<path d="M${cx - 12} ${ay - 5} L${cx - 2} ${ay} L${cx - 12} ${ay + 5}" fill="none" stroke="${T.ink}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    el('lines').setAttribute('viewBox', `0 0 ${W} ${H}`);
    el('lines').innerHTML = svg;

    // the ingredients, spread evenly round the ring with a little hand-placed jitter
    const n = items.length, step = 6.283 / Math.max(n, 1);
    const html = [`<div class="it"><div class="lb" style="left:${cx - 60}px;top:${ay + 6}px;width:120px"><span style="font-family:${HAND};font-size:13px">${esc(L.ui.start)}</span></div></div>`];
    items.forEach((e, i) => {
      const th = -Math.PI / 2 + (i + 0.5) * step + (R() - 0.5) * step * 0.3, jr = 1 + (R() - 0.5) * 0.06;
      const x = cx + Rx * jr * Math.cos(th), y = cy + Ry * jr * Math.sin(th), sz = e.k === 'spice' ? S : Math.round(S * 0.78);
      const above = Math.sin(th) < -0.3, lx = Math.max(LW / 2 + 2, Math.min(W - LW / 2 - 2, x));
      const ly = above ? y - sz / 2 - 2 : y + sz / 2 + 2;
      const sub = e.k === 'spice' ? [e.form, L.when[e.stage]].filter(Boolean).join(' · ') : L.when[e.stage];
      html.push(`<div class="it ${e.k === 'spice' ? '' : 'base'}">` +
        `<div class="ic" style="left:${(x - sz / 2).toFixed(1)}px;top:${(y - sz / 2).toFixed(1)}px;width:${sz}px;height:${sz}px;transform:rotate(${((R() - 0.5) * 26).toFixed(1)}deg)">${IL[e.ic] ? `<img src="${IL[e.ic]}" alt="">` : ''}</div>` +
        `<div class="lb" style="left:${(lx - LW / 2).toFixed(1)}px;top:${ly.toFixed(1)}px;${above ? 'transform:translateY(-100%)' : ''}"><b>${esc(e.short || e.name)}</b><span>${esc(sub)}</span></div></div>`);
    });
    el('items').innerHTML = html.join('');
    // labels that still bump into each other get nudged outward (up if above the ring, down if below)
    const hb = box.getBoundingClientRect(), placed = [];
    el('items').querySelectorAll('.lb').forEach(lb => {
      const up = lb.style.transform.includes('-100%');
      for (let k = 0; k < 6; k++) {
        const a = lb.getBoundingClientRect(), hit = placed.find(b => a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom && a.bottom > b.top);
        if (!hit) break;
        const dy = up ? a.bottom - hit.top + 2 : hit.bottom - a.top + 2, top = parseFloat(lb.style.top) + (up ? -dy : dy);
        if (top < 4 + (up ? a.height : 0) || top > H - 4 - (up ? 0 : a.height)) break;
        lb.style.top = top + 'px';
      }
      placed.push(lb.getBoundingClientRect());
    });
    el('baserow').innerHTML = off.map(e => `<span>${IL[e.ic] ? `<img src="${IL[e.ic]}" alt="">` : ''}${esc(e.name)}</span>`).join('');
  }

  /* ---------- the shade: this cup's colour among all 194 ---------- */
  const SHADES = D.map(r => ({ id: r.id, c: liquid(r) })).map(x => ({ ...x, l: lum(x.c) })).sort((a, b) => b.l - a.l);
  const SHADEGRAD = 'linear-gradient(90deg,' + SHADES.map((x, i) => `${x.c} ${(i / SHADES.length * 100).toFixed(2)}%,${x.c} ${((i + 1) / SHADES.length * 100).toFixed(2)}%`).join(',') + ')';
  function shade(r, L) {
    const i = SHADES.findIndex(x => x.id === r.id), me = SHADES[i], pct = (i + 0.5) / SHADES.length * 100;
    const paler = SHADES.filter(x => x.l > me.l + 0.01).length;
    const bar = el('shadebar'); bar.style.background = SHADEGRAD;
    bar.innerHTML = `<div class="mk ${pct < 12 ? 'l' : pct > 88 ? 'r' : ''}" style="left:${pct}%">${esc(L.ui.you)}</div>`;
    el('paler').textContent = L.ui.paler; el('darker').textContent = L.ui.darker;
    el('hex').textContent = me.c; el('shadenote').textContent = L.ui.shadeN(paler, SHADES.length);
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
  const NUM = Object.fromEntries(D.map((r, i) => [r.id, String(i + 1).padStart(3, '0')]));

  function renderText() {
    const r = byId[cur], L = LANG[lang], ev = model(r, L);
    el('para').lang = lang;
    el('para').innerHTML = paragraph(r, ev, L, el('name').textContent.trim() || r.name);
    return { r, L, ev };
  }
  function render() {
    const r = byId[cur], L = LANG[lang], ev = model(r, L), col = liquid(r), root = document.documentElement.style;
    document.documentElement.lang = lang;
    root.setProperty('--cup', col);
    root.setProperty('--hl', rgba(mix(col, '#c98a3a', 0.45), 0.45));
    el('name').textContent = nameOf(r);
    el('kicker').textContent = L.ui.kicker;
    el('seal').innerHTML = `<div><b>${esc(L.ui.brush)}</b><small>№ ${NUM[r.id]}</small></div>`;
    el('seal').style.transform = `rotate(${((rng(seedOf(r.id) ^ 5)() - 0.5) * 24).toFixed(1)}deg)`;
    el('side').innerHTML = `<b>${esc(r.town || r.city || '—')}</b>${[r.age, L.ui.cupsAt(r.cups)].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}`;
    el('stages').innerHTML = (L.stagesShort || L.stages).map((s, i) => { const n = ev.filter(e => e.stage === i).length; return `<div class="${n ? '' : 'off'}">${esc(s)}<i>${'•'.repeat(n)}</i></div>`; }).join('');
    el('shadeH').textContent = L.ui.shade;
    el('howto').textContent = L.ui.how;
    el('journeyH').textContent = L.ui.journey;
    el('copy').textContent = L.ui.copy;
    el('save').textContent = L.ui.save;
    el('note').textContent = '';
    document.querySelectorAll('.langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    hero(r, ev, L); shade(r, L); renderText(); journey(r, ev, L);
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
        scale: Math.max(2, devicePixelRatio || 1), useCORS: true, logging: false, backgroundColor: null,
        onclone: doc => { doc.getElementById('card').style.boxShadow = 'none'; }, // html2canvas paints the shadow inside the card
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
  // redraw on resize, and once more when the hand-lettered fonts arrive (the chart draws its text on a canvas)
  let rt, lastW = 0;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const w = el('hero').clientWidth; if (w === lastW) return; lastW = w; chart && chart.resize(); render(); }, 120); }).observe(el('hero'));
  document.fonts && document.fonts.ready.then(() => render());

  select(cur);
})();
