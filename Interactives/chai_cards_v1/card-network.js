/* Chai recipe poster: editable name, ingredients, numbered steps (English / Hindi / Tamil, written from the answers
   with fixed templates) and the pot's journey with a numbered marker wherever a step adds something.
   Data: window.CHAI (data/chai.js), window.ILLUS (data/illus.js) for the network's icons. */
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
      ui: { kicker: 'A reader’s chai', what: 'What goes in', how: 'How it’s made', journey: 'The pot’s journey', copy: 'Copy recipe', copied: 'Copied ✓', save: 'Save as image', saving: 'Making image…', start: 'start here', shade: 'The shade', paler: '← paler', darker: 'darker →', you: 'this cup', shadeN: (k, N) => `darker than ${k} of ${N} cups`, brush: 'चाय', info: 'About this cup', stepsT: 'Step by step', from: 'From', ageL: 'Age', makes: 'Makes', served: 'Served in', milkL: 'Milk', strengthL: 'Strength', sweetL: 'Sweetness', vesselN: { mug: 'a mug', cup: 'cup and saucer', tumbler: 'steel tumbler', glass: 'cutting glass' }, milkN: ['black', 'a splash', 'a quarter', 'half and half', 'mostly milk', 'all milk'], strengthN: ['light', 'medium', 'strong'], sweetN: { none: 'none', free: 'sugar-free', sugar1: 'barely', sugar2: 'nicely sweet', sugar3: 'properly sweet', jaggery: 'jaggery', honey: 'honey' }, nospice: 'No spices. Just tea.',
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
      ui: { kicker: 'एक पाठक की चाय', what: 'क्या-क्या पड़ता है', how: 'कैसे बनती है', journey: 'पतीले का सफ़र', copy: 'रेसिपी कॉपी करें', copied: 'कॉपी हो गई ✓', save: 'तस्वीर सेव करें', saving: 'तस्वीर बन रही है…', start: 'यहाँ से', shade: 'रंगत', paler: '← हल्की', darker: 'गहरी →', you: 'यह कप', shadeN: (k, N) => `${N} में से ${k} कपों से गहरी`, brush: 'चाय', info: 'इस कप के बारे में', stepsT: 'क्रम से', from: 'शहर', ageL: 'उम्र', makes: 'मात्रा', served: 'किसमें', milkL: 'दूध', strengthL: 'कड़कपन', sweetL: 'मिठास', vesselN: { mug: 'मग', cup: 'कप-प्लेट', tumbler: 'स्टील गिलास', glass: 'कटिंग ग्लास' }, milkN: ['बिना दूध', 'ज़रा सा', 'चौथाई', 'आधा-आधा', 'ज़्यादातर दूध', 'सिर्फ़ दूध'], strengthN: ['हल्की', 'मीडियम', 'कड़क'], sweetN: { none: 'बिना चीनी', free: 'शुगर-फ्री', sugar1: 'हल्की', sugar2: 'ठीक-ठाक', sugar3: 'खूब मीठी', jaggery: 'गुड़', honey: 'शहद' }, nospice: 'कोई मसाला नहीं, बस चाय।',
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
      ui: { kicker: 'ஒரு வாசகரின் டீ', what: 'என்னென்ன சேருது', how: 'எப்படி செய்வது', journey: 'பாத்திரத்தின் பயணம்', copy: 'ரெசிபியை காப்பி செய்', copied: 'காப்பி ஆனது ✓', save: 'படமாக சேமி', saving: 'படம் தயாராகிறது…', start: 'இங்கிருந்து', shade: 'நிறம்', paler: '← வெளிர்', darker: 'அடர் →', you: 'இந்த கப்', shadeN: (k, N) => `${N} கப்புகளில் ${k}-ஐ விட அடர்`, brush: 'டீ', info: 'இந்த கப் பற்றி', stepsT: 'படிப்படியாக', from: 'ஊர்', ageL: 'வயது', makes: 'அளவு', served: 'எதில்', milkL: 'பால்', strengthL: 'திடம்', sweetL: 'இனிப்பு', vesselN: { mug: 'மக்', cup: 'கப்-சாசர்', tumbler: 'எவர்சில்வர் டம்ளர்', glass: 'கட்டிங் கிளாஸ்' }, milkN: ['பால் இல்லை', 'கொஞ்சம்', 'கால் பங்கு', 'பாதி பாதி', 'பெரும்பாலும் பால்', 'முழுக்க பால்'], strengthN: ['லைட்', 'மிதமான', 'ஸ்ட்ராங்'], sweetN: { none: 'இல்லை', free: 'சுகர்-ஃப்ரீ', sugar1: 'லேசாக', sugar2: 'சரியாக', sugar3: 'நல்ல இனிப்பு', jaggery: 'வெல்லம்', honey: 'தேன்' }, nospice: 'மசாலா இல்லை, வெறும் டீ.',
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

  /* poster labels */
  const UI2 = {
    en: { ing: 'Ingredients:', ins: 'Instructions:', fig: 'Fig. 1', figT: 'How it comes together: the cup at the centre, each numbered step branching into what it adds. Dotted lines are steps that add nothing. Hover to trace a line.', issue: n => `A reader’s chai, № ${n}` },
    hi: { ing: 'सामग्री:', ins: 'विधि:', fig: 'चित्र 1', figT: 'चाय कैसे बनती है: बीच में कप, हर क़दम से जुड़ी उसकी सामग्री। बिंदीदार रेखाएँ वे क़दम हैं जिनमें कुछ नहीं डलता।', issue: n => `एक पाठक की चाय, № ${n}` },
    ta: { ing: 'தேவையானவை:', ins: 'செய்முறை:', fig: 'படம் 1', figT: 'டீ எப்படி உருவாகிறது: நடுவில் கப், ஒவ்வொரு படியிலிருந்தும் அது சேர்க்கும் பொருட்கள். புள்ளிக்கோடுகள் எதுவும் சேர்க்காத படிகள்.', issue: n => `ஒரு வாசகரின் டீ, № ${n}` },
  };

  /* ---------- the recipe as numbered steps; each remembers which stage's ingredients it adds ---------- */
  function steps(r, ev, L) {
    const ing = e => `<span class="ing">${esc(e.phrase)}</span>`;
    const at = s => ev.filter(e => e.stage === s);
    const out = [], add = (html, stage = null) => out.push({ html, stage });
    [0, 1].forEach(s => at(s).length && add(L.s[s](L.join(at(s).map(ing))), s));
    at(2).length ? add(L.s[2](L.join(at(2).map(ing))), 2) : add(esc(L.bring));
    if (r.milk > 0 && r.boils != null) out[out.length - 1].html += ' ' + esc(L.boils[r.boils]);
    if (at(3).length) add(L.s[3](L.join(at(3).map(ing))), 3);
    add(esc(L.brew(r.brew ?? 1)));
    if (at(4).length) add(L.s[4](L.join(at(4).map(ing))), 4);
    add(esc(L.close(r.vessel)));
    return out;
  }

  const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
  const lum = h => { const [r, g, b] = hex(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const T = { ink: '#151515', ink2: '#6f6f6b', paper: '#ffffff', hair: '#d9d8d3' };
  const MONO = "'IBM Plex Mono', 'Noto Sans Devanagari', 'Noto Sans Tamil', monospace", DISP = "'Space Mono', 'Noto Sans Devanagari', 'Noto Sans Tamil', monospace";

  /* ---------- Fig. 1: the pot's journey, a numbered marker wherever a step adds something ---------- */
  /* ---------- Fig. 1: how it comes together. The cup is the hub; each step is a numbered hexagon on a solid line,
     with what it adds branching off it as icons. Steps that add nothing (the boil, the brew) hang off dotted lines. ---------- */
  const seedOf = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const BREWS = { en: ['under a minute', '1–2 min', '3–5 min', '5–10 min', '10+ min', 'till it looks right'], hi: ['एक मिनट से कम', '1–2 मिनट', '3–5 मिनट', '5–10 मिनट', '10+ मिनट', 'रंग आने तक'], ta: ['ஒரு நிமிடத்துக்குள்', '1–2 நிமி', '3–5 நிமி', '5–10 நிமி', '10+ நிமி', 'நிறம் வரும் வரை'] };
  const BREWL = { en: 'brew', hi: 'पकाना', ta: 'ஊறல்' };
  const hexPts = (x, y, rad) => [0, 1, 2, 3, 4, 5].map(i => { const a = -Math.PI / 2 + i * Math.PI / 3; return (x + rad * Math.cos(a)).toFixed(1) + ',' + (y + rad * Math.sin(a)).toFixed(1); }).join(' ');
  const triPts = (x, y, rad) => [-90, 30, 150].map(d => { const a = d * Math.PI / 180; return (x + rad * Math.cos(a)).toFixed(1) + ',' + (y + rad * Math.sin(a)).toFixed(1); }).join(' ');
  let last = null;
  function network(r, ev, L, stepOf) {
    last = [r, ev, L, stepOf];
    const box = el('chart'), W = box.clientWidth, H = box.clientHeight, R = rng(seedOf(r.id)), stg = L.stagesShort || L.stages;
    if (!W || !H) return;
    // the primary nodes, in the order things happen
    const P = [], at = s => ev.filter(e => e.stage === s);
    [0, 1, 2].forEach(s => { const g = at(s); if (g.length) P.push({ kind: 'stage', s, g, label: stg[s] }); else if (s === 2 && !(r.milk > 0 && r.boils > 0)) P.push({ kind: 'proc', g: [], label: stg[2] }); });
    if (r.milk > 0 && r.boils > 0) P.push({ kind: 'proc', g: [], label: L.ui.boils(r.boils === 4 ? 4 : r.boils) });
    if (at(3).length) P.push({ kind: 'stage', s: 3, g: at(3), label: stg[3] });
    P.push({ kind: 'proc', g: [], label: BREWS[lang][r.brew ?? 1], sub: BREWL[lang] });
    if (at(4).length) P.push({ kind: 'stage', s: 4, g: at(4), label: stg[4] });

    // each primary node gets a slice of the circle sized by how much hangs off it; clockwise from the upper left
    const wt = p => p.kind === 'stage' ? Math.max(1.6, p.g.length) : 1.2, tot = P.reduce((a, p) => a + wt(p), 0);
    const cx = W / 2, cy = H / 2 - 8, small = W < 480, IS = small ? 20 : 24;
    const r1x = W * (small ? 0.22 : 0.19), r1y = H * 0.27, r2x = W * (small ? 0.4 : 0.41), r2y = H * 0.4;
    let a = -Math.PI * 0.8 + (R() - 0.5) * 0.2;
    P.forEach(p => {
      p.span = wt(p) / tot * Math.PI * 2; p.a0 = a; const mid = a + p.span / 2;
      const f = p.kind === 'stage' ? 1 : 1.15;
      p.x = cx + r1x * f * Math.cos(mid); p.y = cy + r1y * f * Math.sin(mid);
      p.leaves = p.g.map((e, j) => {
        const th = a + p.span * (j + 0.5) / p.g.length + (R() - 0.5) * p.span / p.g.length * 0.3, k = 0.92 + R() * 0.1;
        return { e, x: cx + r2x * k * Math.cos(th), y: cy + r2y * k * Math.sin(th) };
      });
      a += p.span;
    });
    // nudge the icons apart so no two labels touch (the hub and the steps stay put); each box is icon + label below it
    const leaves = P.flatMap(p => p.leaves), BW = small ? 84 : 104, BH = IS + 40;
    const fixed = [{ x: cx, y: cy, w: 50, h: 50 }, ...P.map(p => ({ x: p.x, y: p.y, w: p.kind === 'stage' ? 40 : 92, h: p.kind === 'stage' ? 40 : 44 }))];
    const clampL = n => { n.x = Math.max(BW / 2 + 4, Math.min(W - BW / 2 - 4, n.x)); n.y = Math.max(IS / 2 + 8, Math.min(H - BH + IS / 2 - 4, n.y)); };
    leaves.forEach(clampL);
    for (let it = 0; it < 120; it++) {
      let moved = false;
      const push = (n, o, ow, oh, both) => {
        const ncy = n.y + BH / 2 - IS / 2, ocy = o.y + (both ? BH / 2 - IS / 2 : 0);
        const dx = n.x - o.x, dy = ncy - ocy, ox = (BW + ow) / 2 - Math.abs(dx), oy = (BH + oh) / 2 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) return;
        moved = true;
        if (oy < ox * 1.4) { const m = (oy / (both ? 2 : 1) + 0.5) * Math.sign(dy || 1); n.y += m; if (both) o.y -= m; }
        else { const m = (ox / (both ? 2 : 1) + 0.5) * Math.sign(dx || 1); n.x += m; if (both) o.x -= m; }
      };
      for (let i = 0; i < leaves.length; i++) {
        for (let j = i + 1; j < leaves.length; j++) push(leaves[i], leaves[j], BW, BH, true);
        fixed.forEach(f => push(leaves[i], f, f.w, f.h, false));
      }
      leaves.forEach(clampL);
      if (!moved) break;
    }

    const lines = [], shapes = [], labs = [];
    const lab = (x, y, html, cls = '') => labs.push(`<div class="lab ${cls}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px">${html}</div>`);
    P.forEach((p, i) => {
      const { x: px, y: py } = p, on = p.kind === 'stage';
      lines.push(`<line class="${on ? 'l' : 'd'}" data-p="${i}" x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}"/>`);
      if (on) {
        shapes.push(`<g class="pn" data-p="${i}"><title>${esc(p.label)}</title><circle class="hit" cx="${px}" cy="${py}" r="16"/><polygon class="hex" points="${hexPts(px, py, 11)}"/></g>`);
        labs.push(`<div class="num" data-p="${i}" style="left:${px.toFixed(1)}px;top:${py.toFixed(1)}px">${stepOf[p.s]}</div>`);
      } else {
        shapes.push(`<polygon class="tri" points="${triPts(px, py, 7)}"/>`);
        lab(px, py + 9, esc(p.label) + (p.sub ? `<small>${esc(p.sub)}</small>` : ''), 'proc');
      }
      p.leaves.forEach(({ e, x, y }, j) => {
        lines.push(`<line class="l leaf" data-p="${i}" data-j="${j}" x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`);
        const img = IL[e.ic];
        shapes.push(`<g class="lf" data-p="${i}" data-j="${j}"><circle class="node" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${IS / 2 + 5}"/>` +
          (img ? `<image href="${img}" x="${(x - IS / 2).toFixed(1)}" y="${(y - IS / 2).toFixed(1)}" width="${IS}" height="${IS}"/>` : '') + `</g>`);
        lab(x, y + IS / 2 + 8, esc(e.short || e.name) + (e.form ? `<small>${esc(e.form)}</small>` : ''));
      });
    });
    // the hub: the cup itself, ringed in its own colour
    const v = { glass: 'glass', cup: 'cup', mug: 'mug', tumbler: 'tumbler' }[r.vessel] || 'cup', vimg = IL['V_' + v] || IL['v_' + v], HR = small ? 20 : 24;
    shapes.push(`<circle cx="${cx}" cy="${cy}" r="${HR + 5}" fill="none" stroke="${liquid(r)}" stroke-width="3"/><circle class="node" cx="${cx}" cy="${cy}" r="${HR}"/>` +
      (vimg ? `<image class="vs" href="${vimg}" x="${cx - HR * 0.8}" y="${cy - HR * 0.92}" width="${HR * 1.6}" height="${HR * 1.84}"/>` : ''));
    box.innerHTML = `<svg class="net" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">` +
      `<defs><filter id="mono"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="1"/></feComponentTransfer></filter></defs>` +
      `<g>${lines.join('')}</g><g>${shapes.join('')}</g></svg>` + labs.join('');
    // hover a step or an ingredient: trace it back to the cup and light up its line in the instructions
    const svg = box.querySelector('svg');
    const lit = (p, j) => {
      svg.querySelectorAll('.on').forEach(n => n.classList.remove('on'));
      box.querySelectorAll('.num.on').forEach(n => n.classList.remove('on'));
      document.querySelectorAll('#steps li.hl').forEach(n => n.classList.remove('hl'));
      if (p == null) return;
      svg.querySelectorAll(`[data-p="${p}"]`).forEach(n => { if (j == null || n.dataset.j == null || n.dataset.j === String(j)) n.classList.add('on'); });
      box.querySelector(`.num[data-p="${p}"]`)?.classList.add('on');
      const n = stepOf[P[p].s]; if (n) document.querySelector(`#steps li:nth-child(${n})`)?.classList.add('hl');
    };
    svg.querySelectorAll('.lf, .pn').forEach(g => {
      g.addEventListener('mouseenter', () => lit(g.dataset.p, g.dataset.j));
      g.addEventListener('mouseleave', () => lit(null));
    });
  }
  /* ---------- the shade: this cup's colour among all of them ---------- */
  const SHADES = D.map(r => ({ id: r.id, c: liquid(r) })).map(x => ({ ...x, l: lum(x.c) })).sort((a, b) => b.l - a.l);

  /* ---------- state ---------- */
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
  let cur = location.hash.slice(1) in byId ? location.hash.slice(1) : 'j0mha9ox';
  // ?lang=hi|ta in the link wins (so a shared link opens in the sender's language), then the last choice in this browser
  const LANGS = ['en', 'hi', 'ta'], qLang = new URLSearchParams(location.search).get('lang');
  let lang = LANGS.includes(qLang) ? qLang : LANGS.includes(store.get('chai-lang')) ? store.get('chai-lang') : 'en';
  const nameOf = r => store.get('chai-name-' + r.id) || r.name;
  const NUM = Object.fromEntries(D.map((r, i) => [r.id, String(i + 1).padStart(3, '0')]));

  function render() {
    const r = byId[cur], L = LANG[lang], U = L.ui, P = UI2[lang], ev = model(r, L), col = liquid(r);
    document.documentElement.lang = lang;
    document.documentElement.style.setProperty('--cup', col);
    el('name').textContent = nameOf(r);
    el('issue').textContent = P.issue(NUM[r.id]);
    el('taste').textContent = L.taste(level(r), r.milk ?? 0, L.sweetD[r.sweet] || L.sweetD.none);
    el('meta').textContent = [r.town || r.city, r.age, U.cupsAt(r.cups)].filter(Boolean).join(' · ');

    const st = steps(r, ev, L), stepOf = {};
    st.forEach((s, i) => { if (s.stage != null) stepOf[s.stage] = i + 1; });
    el('steps').innerHTML = st.map(s => `<li>${s.html}</li>`).join('');

    const i = SHADES.findIndex(x => x.id === r.id), paler = SHADES.filter(x => x.l > SHADES[i].l + 0.01).length;
    el('tiles').innerHTML = `<li class="tile sw"><i></i><b>${esc(col)}</b><small>${esc(U.shadeN(paler, SHADES.length))}</small></li>` +
      ev.map(e => `<li class="tile"><b>${esc(e.short || e.name)}</b><small>${esc([e.form, L.when[e.stage]].filter(Boolean).join(' · '))}</small><sup>${stepOf[e.stage]}</sup></li>`).join('');

    el('ingH').textContent = P.ing; el('insH').textContent = P.ins;
    el('fig').innerHTML = `<b>${esc(P.fig)}</b> ${esc(P.figT)}`;
    el('copy').textContent = U.copy; el('save').textContent = U.save; el('note').textContent = '';
    document.querySelectorAll('.langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    network(r, ev, L, stepOf);
    fitTitle();
  }

  // the title is the poster: as big as the space above the blurb allows, words wrapping like a headline
  function fitTitle() {
    const h = el('name').parentElement, box = h.parentElement, stacked = matchMedia('(max-width: 980px), (max-height: 640px)').matches;
    const maxW = box.clientWidth, maxH = stacked ? innerHeight * 0.4 : box.clientHeight - box.querySelector('.blurb').offsetHeight - 6;
    let lo = 32, hi = stacked ? 120 : 280;
    while (hi - lo > 1) { const m = (lo + hi) / 2; h.style.fontSize = m + 'px'; (h.scrollHeight <= maxH && h.scrollWidth <= maxW) ? lo = m : hi = m; }
    h.style.fontSize = lo + 'px';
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

  // the editable name: Enter commits, an empty name falls back to the reader's own
  const nm = el('name');
  nm.addEventListener('input', fitTitle);
  nm.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); nm.blur(); } });
  nm.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData.getData('text') || '').replace(/\s+/g, ' ').slice(0, 40)); });
  nm.addEventListener('blur', () => {
    const r = byId[cur], v = nm.textContent.replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!v || v === r.name) { store.set('chai-name-' + r.id, null); nm.textContent = r.name; } else { store.set('chai-name-' + r.id, v); nm.textContent = v; }
  });

  el('copy').onclick = async () => {
    const lis = [...el('steps').children].map((li, i) => `${i + 1}. ${li.textContent}`).join('\n');
    const text = `${nm.textContent.trim()}\n${el('taste').textContent}\n\n${lis}\n\n— ${location.href}`;
    try { await navigator.clipboard.writeText(text); el('note').textContent = LANG[lang].ui.copied; } catch { el('note').textContent = ''; }
  };
  // save the poster as a PNG: html2canvas is loaded only when asked for. Phones that can share files get the share sheet.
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
      const canvas = await html2canvas(el('card'), {
        scale: Math.max(2, devicePixelRatio || 1), useCORS: true, logging: false, backgroundColor: '#ffffff',
        onclone: doc => { const c = doc.getElementById('card'); c.style.padding = '0 32px 8px'; },
        ignoreElements: n => n.classList && n.classList.contains('ctl'),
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
  // the chart draws on a canvas: resize it with its box, and redraw once the fonts arrive
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { last && network(...last); fitTitle(); }, 80); }).observe(el('chart'));
  document.fonts && document.fonts.ready.then(() => render());

  select(cur);
})();
