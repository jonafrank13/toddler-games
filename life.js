/* Tiny Flyers: Baby phone, Cooking, Make-up and dress-up, Good or not good, My day, and meal and bedtime reminders.
   Uses window.TF from app.js. This is the last game file, so it starts the app at the end. */
{
const T = window.TF, $ = T.$, esc = T.esc;
const pick = a => a[Math.floor(Math.random() * a.length)];
const byEmoji = {}; for (const i of T.ITEMS) if (!byEmoji[i.p]) byEmoji[i.p] = i;
const X = (set, name) => ({set, name});
function screen(id, html, cls = 'gm6') {
  const m = document.createElement('main'); m.id = id; m.className = cls; m.hidden = true; m.innerHTML = html;
  $('game').insertBefore(m, $('gf')); return m;
}

T.addNames({
  hi: {extra: {Flour: 'आटा', Ice: 'बर्फ़', Grandma: 'दादी', Grandpa: 'दादा', Teddy: 'टेडी', Lion: 'शेर', Robot: 'रोबोट', Puppy: 'पिल्ला', Monkey: 'बंदर', Elephant: 'हाथी', Frog: 'मेंढक', Cow: 'गाय'},
    dish: {'Fruit salad': 'फ्रूट सलाद', Pizza: 'पिज़्ज़ा', Sandwich: 'सैंडविच', 'Vegetable soup': 'सब्ज़ियों का सूप', Pancakes: 'पैनकेक', 'Birthday cake': 'जन्मदिन का केक', 'Rice and curry': 'चावल और सब्ज़ी', Milkshake: 'मिल्कशेक'},
    wear: {Crown: 'मुकुट', Bow: 'रिबन', Hat: 'टोपी', Cap: 'कैप', Glasses: 'चश्मा', Sunglasses: 'धूप का चश्मा', Flower: 'फूल'}},
  ta: {extra: {Flour: 'மாவு', Ice: 'ஐஸ்', Grandma: 'பாட்டி', Grandpa: 'தாத்தா', Teddy: 'டெடி', Lion: 'சிங்கம்', Robot: 'ரோபோ', Puppy: 'நாய்க்குட்டி', Monkey: 'குரங்கு', Elephant: 'யானை', Frog: 'தவளை', Cow: 'பசு'},
    dish: {'Fruit salad': 'பழக் கலவை', Pizza: 'பீட்சா', Sandwich: 'சாண்ட்விச்', 'Vegetable soup': 'காய்கறி சூப்', Pancakes: 'பான்கேக்', 'Birthday cake': 'பிறந்தநாள் கேக்', 'Rice and curry': 'சாதமும் குழம்பும்', Milkshake: 'மில்க்ஷேக்'},
    wear: {Crown: 'கிரீடம்', Bow: 'ரிப்பன்', Hat: 'தொப்பி', Cap: 'கேப்', Glasses: 'மூக்குக்கண்ணாடி', Sunglasses: 'கூலிங் கிளாஸ்', Flower: 'பூ'}}
});

/* ================= Baby phone ================= */
const CALLERS = [
  ['👵', 'Grandma', 1.25, .85, 'Hello my sweetie! It is Grandma!'], ['👴', 'Grandpa', .8, .8, 'Hello my little star! It is Grandpa!'],
  ['🧸', 'Teddy', 1.7, .95, 'Hi hi! It is Teddy!'], ['🦁', 'Lion', .5, .8, 'Roar! Hello! I am Lion!'], ['🤖', 'Robot', .2, .75, 'Beep boop! Hello! I am Robot!'],
  ['🐶', 'Puppy', 1.6, 1.05, 'Woof woof! Hello! It is Puppy!'], ['🐵', 'Monkey', 1.5, 1.1, 'Ooh ooh! Hi! It is Monkey!'],
  ['🐘', 'Elephant', .6, .75, 'Toot toot! Hello! It is Elephant!'], ['🐸', 'Frog', 1.35, 1, 'Ribbit! Hello! It is Frog!'], ['🐮', 'Cow', .7, .8, 'Moo! Hello! It is Cow!']];
const ASKS = ['How are you today?', 'What is your name?', 'What did you eat today?', 'What colour is your shirt?', 'Can you sing a song for me?',
  'Are you on an aeroplane?', 'Where are you going?', 'Can you count to three?', 'What is your favourite animal?', 'Did you drink water?',
  'Can you clap your hands?', 'Can you make a lion sound?', 'Who is with you?', 'Do you like bananas?', 'Can you give me a big smile?'];
const TELLS = ['I just had a yummy banana!', 'I am playing with my ball.', 'It is a sunny day here.', 'I love talking to you!', 'I saw a big rainbow today!',
  'You are so clever!', 'I am going to have a nap soon.', 'Give me a big hug!'];
const BYES = ['Bye bye! Talk to you soon!', 'Okay, I have to go now. Bye bye!', 'Bye! Love you!'];
T.addWords({
  hi: {'Hello my sweetie! It is Grandma!': 'हैलो मेरी जान! मैं दादी बोल रही हूँ!', 'Hello my little star! It is Grandpa!': 'हैलो मेरे छोटे सितारे! मैं दादा बोल रहा हूँ!',
    'Hi hi! It is Teddy!': 'हाय हाय! मैं टेडी हूँ!', 'Roar! Hello! I am Lion!': 'दहाड़! हैलो! मैं शेर हूँ!', 'Beep boop! Hello! I am Robot!': 'बीप बूप! हैलो! मैं रोबोट हूँ!',
    'Woof woof! Hello! It is Puppy!': 'भौं भौं! हैलो! मैं पिल्ला हूँ!', 'Ooh ooh! Hi! It is Monkey!': 'ऊ ऊ! हाय! मैं बंदर हूँ!', 'Toot toot! Hello! It is Elephant!': 'तू तू! हैलो! मैं हाथी हूँ!',
    'Ribbit! Hello! It is Frog!': 'टर्र टर्र! हैलो! मैं मेंढक हूँ!', 'Moo! Hello! It is Cow!': 'मूँ! हैलो! मैं गाय हूँ!',
    'How are you today?': 'आज तुम कैसे हो?', 'What is your name?': 'तुम्हारा नाम क्या है?', 'What did you eat today?': 'आज तुमने क्या खाया?',
    'What colour is your shirt?': 'तुम्हारी कमीज़ किस रंग की है?', 'Can you sing a song for me?': 'क्या तुम मेरे लिए एक गाना गाओगे?', 'Are you on an aeroplane?': 'क्या तुम हवाई जहाज़ में हो?',
    'Where are you going?': 'तुम कहाँ जा रहे हो?', 'Can you count to three?': 'क्या तुम तीन तक गिन सकते हो?', 'What is your favourite animal?': 'तुम्हारा पसंदीदा जानवर कौन सा है?',
    'Did you drink water?': 'क्या तुमने पानी पिया?', 'Can you clap your hands?': 'क्या तुम ताली बजा सकते हो?', 'Can you make a lion sound?': 'क्या तुम शेर की आवाज़ निकाल सकते हो?',
    'Who is with you?': 'तुम्हारे साथ कौन है?', 'Do you like bananas?': 'क्या तुम्हें केले पसंद हैं?', 'Can you give me a big smile?': 'एक बड़ी सी मुस्कान दोगे?',
    'I just had a yummy banana!': 'मैंने अभी एक स्वादिष्ट केला खाया!', 'I am playing with my ball.': 'मैं अपनी गेंद से खेल रहा हूँ।', 'It is a sunny day here.': 'यहाँ धूप खिली है।',
    'I love talking to you!': 'मुझे तुमसे बात करना बहुत अच्छा लगता है!', 'I saw a big rainbow today!': 'आज मैंने एक बड़ा इंद्रधनुष देखा!', 'You are so clever!': 'तुम कितने होशियार हो!',
    'I am going to have a nap soon.': 'मैं थोड़ी देर में सोने जा रहा हूँ।', 'Give me a big hug!': 'मुझे एक बड़ी सी झप्पी दो!',
    'Bye bye! Talk to you soon!': 'बाय बाय! फिर बात करेंगे!', 'Okay, I have to go now. Bye bye!': 'अच्छा, अब मुझे जाना है। बाय बाय!', 'Bye! Love you!': 'बाय! तुमसे बहुत प्यार है!',
    'Calling…': 'फ़ोन लग रहा है…', 'Your turn!': 'अब तुम बोलो!', 'Press the numbers, then the green button!': 'नंबर दबाओ, फिर हरा बटन!'},
  ta: {'Hello my sweetie! It is Grandma!': 'ஹலோ என் செல்லமே! நான் பாட்டி பேசுறேன்!', 'Hello my little star! It is Grandpa!': 'ஹலோ என் குட்டி நட்சத்திரமே! நான் தாத்தா பேசுறேன்!',
    'Hi hi! It is Teddy!': 'ஹாய் ஹாய்! நான் டெடி!', 'Roar! Hello! I am Lion!': 'கர்ர்ர்! ஹலோ! நான் சிங்கம்!', 'Beep boop! Hello! I am Robot!': 'பீப் பூப்! ஹலோ! நான் ரோபோ!',
    'Woof woof! Hello! It is Puppy!': 'லொள் லொள்! ஹலோ! நான் நாய்க்குட்டி!', 'Ooh ooh! Hi! It is Monkey!': 'ஊ ஊ! ஹாய்! நான் குரங்கு!', 'Toot toot! Hello! It is Elephant!': 'பாம் பாம்! ஹலோ! நான் யானை!',
    'Ribbit! Hello! It is Frog!': 'க்ரக் க்ரக்! ஹலோ! நான் தவளை!', 'Moo! Hello! It is Cow!': 'ம்ம்மா! ஹலோ! நான் பசு!',
    'How are you today?': 'இன்னைக்கு எப்படி இருக்க?', 'What is your name?': 'உன் பேர் என்ன?', 'What did you eat today?': 'இன்னைக்கு என்ன சாப்பிட்ட?',
    'What colour is your shirt?': 'உன் சட்டை என்ன நிறம்?', 'Can you sing a song for me?': 'எனக்கு ஒரு பாட்டு பாடுவியா?', 'Are you on an aeroplane?': 'நீ விமானத்துல இருக்கியா?',
    'Where are you going?': 'நீ எங்கே போற?', 'Can you count to three?': 'மூணு வரைக்கும் எண்ணுவியா?', 'What is your favourite animal?': 'உனக்குப் பிடிச்ச விலங்கு எது?',
    'Did you drink water?': 'தண்ணி குடிச்சியா?', 'Can you clap your hands?': 'கை தட்டுவியா?', 'Can you make a lion sound?': 'சிங்கம் மாதிரி கர்ஜிப்பியா?',
    'Who is with you?': 'உன் கூட யார் இருக்காங்க?', 'Do you like bananas?': 'உனக்கு வாழைப்பழம் பிடிக்குமா?', 'Can you give me a big smile?': 'ஒரு பெரிய சிரிப்பு சிரிப்பியா?',
    'I just had a yummy banana!': 'நான் இப்போதான் ஒரு சுவையான வாழைப்பழம் சாப்பிட்டேன்!', 'I am playing with my ball.': 'நான் என் பந்தோட விளையாடிக்கிட்டு இருக்கேன்.',
    'It is a sunny day here.': 'இங்கே நல்ல வெயில்.', 'I love talking to you!': 'உன் கூட பேசுறது எனக்கு ரொம்ப பிடிக்கும்!', 'I saw a big rainbow today!': 'இன்னைக்கு ஒரு பெரிய வானவில் பார்த்தேன்!',
    'You are so clever!': 'நீ ரொம்ப புத்திசாலி!', 'I am going to have a nap soon.': 'நான் கொஞ்ச நேரத்துல தூங்கப் போறேன்.', 'Give me a big hug!': 'எனக்கு ஒரு பெரிய கட்டிப்பிடி!',
    'Bye bye! Talk to you soon!': 'பை பை! அப்புறம் பேசலாம்!', 'Okay, I have to go now. Bye bye!': 'சரி, நான் போகணும். பை பை!', 'Bye! Love you!': 'பை! உன்னை ரொம்ப பிடிக்கும்!',
    'Calling…': 'அழைக்கிறது…', 'Your turn!': 'இப்போ நீ பேசு!', 'Press the numbers, then the green button!': 'எண்களை அழுத்து, பிறகு பச்சை பட்டன்!'}
});
const HANDSET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>';
const phone = screen('phoneM', `<div class="toyph"><div class="pscr"><div class="pnum" id="phNum" aria-live="polite"></div><div class="pcall" id="phCall" hidden><span class="pav" id="phAv"></span><b id="phWho"></b><span class="pst" id="phSt"></span></div></div>
  <div class="pkeys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(k => `<button class="pk2" data-k="${k}">${k}</button>`).join('')}</div>
  <div class="pacts"><button class="pgo" id="phGo" aria-label="Call">${HANDSET}</button><button class="pend" id="phEnd" aria-label="Hang up">${HANDSET}</button></div></div>`);
const PH = {num: '', call: 0, on: false};
const DTMF = {1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477], 7: [852, 1209], 8: [852, 1336], 9: [852, 1477], '*': [941, 1209], 0: [941, 1336], '#': [941, 1477]};
function phoneReset(speak) {
  PH.call++; PH.on = false; PH.num = '';
  $('phNum').textContent = ''; $('phNum').hidden = false; $('phCall').hidden = true; phone.classList.remove('ringing', 'talking');
  if (speak) T.say(['Press the numbers, then the green button!']);
}
phone.querySelector('.pkeys').addEventListener('click', e => {
  const b = e.target.closest('.pk2'); if (!b || PH.on) return;
  const k = b.dataset.k; T.tone(DTMF[k], .15, .06); T.replay(b, 'yay');
  if (PH.num.length < 10) PH.num += k;
  $('phNum').textContent = PH.num;
  if (/\d/.test(k)) T.say([['{n}', {n: k}]]);
});
async function callNow() {
  if (PH.on) return;
  if (!PH.num) { PH.num = String(Math.floor(1000000000 + Math.random() * 8999999999)); $('phNum').textContent = PH.num; }
  const my = ++PH.call; PH.on = true;
  const live = () => my === PH.call && T.view() === 'phone';
  phone.classList.add('ringing'); $('phCall').hidden = false; $('phNum').hidden = true;
  $('phAv').innerHTML = ''; $('phWho').textContent = PH.num; $('phSt').textContent = T.L('Calling…');
  for (let i = 0; i < 2; i++) { T.tone([440, 480], .9, .05); await T.wait(1400); if (!live()) return; }
  const name = T.pickNext('phone', CALLERS.map(c => c[1])), c = CALLERS.find(x => x[1] === name);
  phone.classList.remove('ringing'); phone.classList.add('talking');
  $('phAv').innerHTML = T.imgTag(c[0]); $('phWho').textContent = T.nameIn(X('extra', c[1]), T.lang());
  const lines = [c[4], ...T.shuffle(ASKS.slice()).slice(0, 3), pick(TELLS), pick(BYES)];
  lines.splice(2, 0, lines.splice(4, 1)[0]);           // a friendly remark in the middle
  for (const line of lines) {
    $('phSt').textContent = '…';
    await T.say([line], {pitch: c[2], rate: c[3]});
    if (!live()) return;
    if (ASKS.includes(line)) { $('phSt').textContent = T.L('Your turn!'); phone.classList.add('listen'); await T.wait(3800); phone.classList.remove('listen'); }
    else await T.wait(600);
    if (!live()) return;
  }
  T.addStar($('phAv')); T.cheer($('phAv'), {speak: false});
  await T.wait(900); if (live()) phoneReset(false);
}
$('phGo').addEventListener('click', () => { T.unlock(); callNow(); });
$('phEnd').addEventListener('click', () => { T.tone([480, 380], .2, .06); if (window.speechSynthesis) speechSynthesis.cancel(); phoneReset(false); });
T.addGame('phone', {t: 'Baby phone', m: 'phoneM', noFooter: true, start: phoneReset, stop: () => { PH.call++; PH.on = false; }});

/* ================= Cooking ================= */
const RECIPES = [
  ['Fruit salad', '🥗', ['🍎', '🍌', '🍇', '🍓'], false], ['Pizza', '🍕', ['🫓', '🍅', '🧀', '🍄'], true],
  ['Sandwich', '🥪', ['🍞', '🧀', '🍅', '🥒'], false], ['Vegetable soup', '🍲', ['🥕', '🌽', '🍅', '🧅', '🥔'], true],
  ['Pancakes', '🥞', ['🥚', '🥛', '🌾', '🍯'], true], ['Birthday cake', '🎂', ['🥚', '🥛', '🌾', '🍓'], true],
  ['Rice and curry', '🍛', ['🍚', '🥕', '🥔', '🧅'], true], ['Milkshake', '🥤', ['🥛', '🍌', '🍓', '🧊'], false]];
const PANTRY = ['🍎', '🍌', '🍇', '🍓', '🫓', '🍅', '🧀', '🍄', '🍞', '🥒', '🥕', '🌽', '🧅', '🥔', '🥚', '🥛', '🌾', '🍯', '🍚', '🧊', '🍋', '🥥', '🌶️', '🍪'];
const ingr = e => byEmoji[e] || X('extra', e === '🌾' ? 'Flour' : e === '🧊' ? 'Ice' : e);
T.addWords({
  hi: {"Let's make {x}!": 'चलो {x} बनाएँ!', 'We need these.': 'हमें ये चाहिए।', "We don't need the {x}.": 'हमें {x} नहीं चाहिए।', 'Now stir it!': 'अब इसे चलाओ!',
    'Now cook it! Press the red button.': 'अब इसे पकाओ! लाल बटन दबाओ।', 'Sizzle sizzle!': 'छन छन!', 'Your {x} is ready!': 'तुम्हारा {x} तैयार है!',
    'Tap to eat!': 'खाने के लिए छुओ!', 'Nom nom!': 'नम नम!', 'All gone! Yummy!': 'सब खत्म! बहुत स्वादिष्ट!', 'Stir': 'चलाओ', 'Cook': 'पकाओ'},
  ta: {"Let's make {x}!": '{x} செய்யலாம் வா!', 'We need these.': 'நமக்கு இவை வேண்டும்.', "We don't need the {x}.": 'நமக்கு {x} வேண்டாம்.', 'Now stir it!': 'இப்போ கிண்டு!',
    'Now cook it! Press the red button.': 'இப்போ சமை! சிவப்பு பட்டனை அழுத்து.', 'Sizzle sizzle!': 'சுர் சுர்!', 'Your {x} is ready!': 'உன் {x} தயார்!',
    'Tap to eat!': 'சாப்பிடத் தொடு!', 'Nom nom!': 'நம் நம்!', 'All gone! Yummy!': 'எல்லாம் காலி! ரொம்ப ருசி!', 'Stir': 'கிண்டு', 'Cook': 'சமை'}
});
const POT = '<svg viewBox="0 0 200 140" aria-hidden="true"><path d="M20 40 H180 L168 118 Q164 134 148 134 H52 Q36 134 32 118 Z" fill="#90a4ae" stroke="#23203a" stroke-width="5" stroke-linejoin="round"/><ellipse cx="100" cy="40" rx="82" ry="14" fill="#cfd8dc" stroke="#23203a" stroke-width="5"/><path d="M20 52 H4 M180 52 H196" stroke="#23203a" stroke-width="9" stroke-linecap="round"/></svg>';
const cook = screen('cookM', `<div class="ck"><div class="ckneed" id="ckNeed"></div>
  <div class="ckmid"><div class="ckpot" id="ckPot"><div class="ckin" id="ckIn"></div>${POT}<div class="ckring" id="ckRing"></div><div class="ckdish" id="ckDish" hidden></div></div>
  <button class="ckbtn" id="ckBtn" hidden></button></div>
  <div class="ckshelf" id="ckShelf"></div></div>`);
const CK = {r: null, got: [], step: 'pick', stir: 0, bites: 0};
const dishItem = r => X('dish', r[0]);
function newCook(speak) {
  T.paint();
  const name = T.pickNext('cook', RECIPES.map(r => r[0])), r = CK.r = RECIPES.find(x => x[0] === name);
  CK.got = []; CK.step = 'pick'; CK.stir = 0; CK.bites = 0; cook.classList.remove('stir', 'cooking', 'eat');
  $('ckNeed').innerHTML = `<span class="ckd">${T.imgTag(r[1])}</span>` + r[2].map(e => `<span class="cki" data-e="${e}">${T.imgTag(e)}</span>`).join('');
  const extra = T.shuffle(PANTRY.filter(e => !r[2].includes(e))).slice(0, Math.max(3, 8 - r[2].length));
  $('ckShelf').innerHTML = T.shuffle([...r[2], ...extra]).map((e, i) => `<button class="ckp" data-e="${e}" style="--i:${i}" aria-label="${esc(ingr(e).name)}">${T.imgTag(e)}</button>`).join('');
  $('ckIn').innerHTML = ''; $('ckDish').hidden = true; $('ckBtn').hidden = true; $('ckRing').style.setProperty('--p', 0);
  if (speak) T.say([["Let's make {x}!", {x: dishItem(r)}], 'We need these.']);
}
$('ckShelf').addEventListener('click', e => {
  const b = e.target.closest('.ckp'); if (!b || CK.step !== 'pick' || b.disabled) return;
  const em = b.dataset.e, it = ingr(em);
  if (!CK.r[2].includes(em) || CK.got.includes(em)) { T.replay(b, 'no'); T.tone([300], .12, .05); T.say([["We don't need the {x}.", {x: it}]]); return; }
  CK.got.push(em); b.disabled = true; b.classList.add('used');
  const n = CK.got.length, chip = document.createElement('span');
  chip.className = 'ckbit'; chip.style.cssText = `--x:${20 + (n * 37) % 60}%;--y:${30 + (n * 23) % 40}%;--r:${n * 47}deg`; chip.innerHTML = T.imgTag(em);
  $('ckIn').appendChild(chip);
  cook.querySelector(`.cki[data-e="${em}"]`).classList.add('ok');
  T.tone([600 + n * 80], .1, .06); T.say([['{X}!', {x: it}]]);
  if (n === CK.r[2].length) { CK.step = 'stir'; cook.classList.add('stir'); setTimeout(() => T.say(['Now stir it!']), 700); }
});
let stirAt = null;
const stirBy = d => {
  if (CK.step !== 'stir') return;
  CK.stir = Math.min(1, CK.stir + d); $('ckRing').style.setProperty('--p', CK.stir); $('ckIn').style.transform = `rotate(${CK.stir * 720}deg)`;
  if (CK.stir >= 1) {
    if (CK.r[3]) { CK.step = 'cook'; cook.classList.remove('stir'); const b = $('ckBtn'); b.hidden = false; b.textContent = T.L('Cook'); T.say(['Now cook it! Press the red button.']); }
    else serve();
  }
};
$('ckPot').addEventListener('pointerdown', e => { stirAt = [e.clientX, e.clientY]; if (CK.step === 'stir') { stirBy(.08); T.tone([520], .05, .03); } if (CK.step === 'eat') bite(); });
$('ckPot').addEventListener('pointermove', e => { if (!stirAt || CK.step !== 'stir') return; const d = Math.hypot(e.clientX - stirAt[0], e.clientY - stirAt[1]); stirAt = [e.clientX, e.clientY]; stirBy(d / 1400); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('ckPot').addEventListener(ev, () => { stirAt = null; });
$('ckBtn').addEventListener('click', async () => {
  if (CK.step !== 'cook') return;
  CK.step = 'cooking'; $('ckBtn').hidden = true; cook.classList.add('cooking'); T.say(['Sizzle sizzle!']);
  const my = T.round();
  for (let i = 0; i < 5; i++) { T.tone([180 + Math.random() * 60], .25, .03); await T.wait(450); if (my !== T.round()) return; }
  cook.classList.remove('cooking'); serve();
});
function serve() {
  CK.step = 'eat'; cook.classList.add('eat');
  $('ckIn').innerHTML = ''; $('ckIn').style.transform = '';
  const d = $('ckDish'); d.hidden = false; d.innerHTML = T.imgTag(CK.r[1]); d.style.setProperty('--s', 1); T.replay(d, 'yay');
  T.addStar(d); T.cheer(d, {big: true, speak: [['Your {x} is ready!', {x: dishItem(CK.r)}], 'Tap to eat!']});
}
function bite() {
  const d = $('ckDish'); CK.bites++;
  d.style.setProperty('--s', Math.max(0, 1 - CK.bites * .25)); T.tone([300, 380], .1, .06);
  if (CK.bites < 4) { T.say(['Nom nom!']); return; }
  CK.step = 'done'; T.say(['All gone! Yummy!']);
}
T.addGame('cook', {t: 'Cooking', m: 'cookM', start: newCook,
  hear: () => T.say(CK.step === 'pick' ? [["Let's make {x}!", {x: dishItem(CK.r)}], 'We need these.'] : CK.step === 'stir' ? ['Now stir it!'] : CK.step === 'cook' ? ['Now cook it! Press the red button.'] : ['Tap to eat!'])});

/* ================= Make-up and dress-up ================= */
T.addWords({
  hi: {'You look wonderful!': 'वाह, बहुत सुंदर!', 'Splish splash! All clean!': 'छप छप! सब साफ़!', 'Long hair': 'लंबे बाल', 'Short hair': 'छोटे बाल', 'Pick something to try!': 'कुछ चुनकर लगाओ!'},
  ta: {'You look wonderful!': 'ஆஹா, மிக அழகு!', 'Splish splash! All clean!': 'சளப் சளப்! சுத்தமாகிவிட்டது!', 'Long hair': 'நீளமான முடி', 'Short hair': 'குட்டை முடி', 'Pick something to try!': 'ஏதாவது ஒன்றைத் தேர்ந்தெடுத்துப் போடு!'}
});
const MU0 = {skin: '#f1c27d', hair: '#2b2b2b', long: true, lips: '#d98880', blush: null, shadow: null, shirt: '#1e88e5', head: null, eyes: null, stick: []};
const MU = JSON.parse(JSON.stringify(MU0));
const TOOLS = [
  ['lips', '💄', [['#e53935', 'Red'], ['#ec407a', 'Pink'], ['#8e24aa', 'Purple'], ['#fb8c00', 'Orange'], ['#8d6e63', 'Brown']]],
  ['blush', '🌸', [['#f48fb1', 'Pink'], ['#ffab91', 'Orange'], ['#ef9a9a', 'Red'], ['#ce93d8', 'Purple']]],
  ['shadow', '✨', [['#64b5f6', 'Blue'], ['#81c784', 'Green'], ['#ba68c8', 'Purple'], ['#f06292', 'Pink'], ['#fff176', 'Yellow'], ['#a1887f', 'Brown']]],
  ['hair', '💇', [['#2b2b2b', 'Black'], ['#6d4c41', 'Brown'], ['#fbc02d', 'Yellow'], ['#d84315', 'Orange'], ['#1e88e5', 'Blue'], ['#ec407a', 'Pink'], ['long', 'Long hair'], ['short', 'Short hair']]],
  ['skin', '🖐️', [['#ffdbac', ''], ['#f1c27d', ''], ['#c68642', ''], ['#8d5524', '']]],
  ['shirt', '👕', [['#e53935', 'Red'], ['#1e88e5', 'Blue'], ['#43a047', 'Green'], ['#fdd835', 'Yellow'], ['#8e24aa', 'Purple'], ['#ec407a', 'Pink']]],
  ['stick', '⭐', [['⭐', ''], ['💖', ''], ['🦋', ''], ['🌸', ''], ['🌈', '']]],
  ['wear', '👑', [['👑', 'Crown'], ['🎀', 'Bow'], ['🎩', 'Hat'], ['🧢', 'Cap'], ['🌸', 'Flower'], ['👓', 'Glasses'], ['🕶️', 'Sunglasses']]]];
const mu = screen('muM', `<div class="mu"><div class="muface" id="muFace"><svg viewBox="0 0 300 330" id="muSvg" aria-label="A friend to dress up"></svg><div id="muAcc"></div></div>
  <div class="mutools" id="muTools">${TOOLS.map(([k, ic], i) => `<button class="mut" data-t="${k}" aria-pressed="${i === 0}" aria-label="${k}">${T.imgTag(ic)}</button>`).join('')}<button class="mut wash" data-t="wash" aria-label="Wash">${T.imgTag('🧽')}</button><button class="mut done" data-t="done" aria-label="Done">${T.imgTag('🪞')}</button></div>
  <div class="muopts" id="muOpts"></div></div>`);
let muTool = 'lips', muChanges = 0;
function drawFace() {
  const m = MU, sk = m.skin, hr = m.hair;
  const back = m.long ? 'M58 150 C46 60 110 28 150 28 C190 28 254 60 242 150 L252 282 Q150 312 48 282 Z' : 'M66 150 C58 66 110 36 150 36 C190 36 242 66 234 150 Z';
  $('muSvg').innerHTML = `<g stroke="#23203a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="${back}" fill="${hr}"/><path d="M56 332 C66 292 108 280 150 282 C192 280 234 292 244 332 Z" fill="${m.shirt}"/>
    <path d="M126 236 H174 V292 Q150 300 126 292 Z" fill="${sk}"/><ellipse cx="78" cy="172" rx="14" ry="20" fill="${sk}"/><ellipse cx="222" cy="172" rx="14" ry="20" fill="${sk}"/>
    <ellipse cx="150" cy="166" rx="72" ry="86" fill="${sk}"/>
    ${m.shadow ? `<ellipse cx="122" cy="158" rx="22" ry="13" fill="${m.shadow}" stroke="none" opacity=".85"/><ellipse cx="178" cy="158" rx="22" ry="13" fill="${m.shadow}" stroke="none" opacity=".85"/>` : ''}
    <ellipse cx="122" cy="166" rx="15" ry="11" fill="#fff"/><ellipse cx="178" cy="166" rx="15" ry="11" fill="#fff"/>
    <circle cx="122" cy="166" r="7" fill="#5d4037" stroke="none"/><circle cx="178" cy="166" r="7" fill="#5d4037" stroke="none"/><circle cx="122" cy="166" r="3" fill="#111" stroke="none"/><circle cx="178" cy="166" r="3" fill="#111" stroke="none"/>
    <circle cx="125" cy="163" r="2" fill="#fff" stroke="none"/><circle cx="181" cy="163" r="2" fill="#fff" stroke="none"/>
    ${m.blush ? `<circle cx="102" cy="198" r="17" fill="${m.blush}" stroke="none" opacity=".75"/><circle cx="198" cy="198" r="17" fill="${m.blush}" stroke="none" opacity=".75"/>` : ''}
    <path d="M128 222 Q139 214 150 219 Q161 214 172 222 Q150 244 128 222 Z" fill="${m.lips}"/>
    <path d="M78 142 C80 82 118 66 150 66 C182 66 220 82 222 142 C204 112 172 104 150 120 C128 104 96 112 78 142 Z" fill="${hr}"/>
    <path d="M106 146 Q122 138 136 145 M164 145 Q178 138 194 146" fill="none"/><path d="M150 172 Q143 194 154 198" fill="none"/>
    <path d="M108 160 l-6 -5 M192 160 l6 -5" fill="none" stroke-width="3"/></g>`;
  const acc = $('muAcc'); let h = '';
  const at = (e, x, y, w, rot = 0) => `<span class="mua" style="left:${x}%;top:${y}%;width:${w}%;transform:translate(-50%,-50%) rotate(${rot}deg)">${T.imgTag(e)}</span>`;
  if (m.eyes) h += at(m.eyes, 50, 50, 54);
  const head = {'👑': [50, 9, 46], '🎀': [70, 14, 30, 20], '🎩': [50, 6, 52], '🧢': [50, 10, 56], '🌸': [30, 18, 22, -15]}[m.head];
  if (head) h += at(m.head, ...head);
  const slots = [[33, 62, 12], [67, 62, 12], [50, 27, 12], [50, 78, 10]];
  m.stick.forEach((e, i) => { h += at(e, ...slots[i % slots.length]); });
  acc.innerHTML = h;
}
function drawOpts() {
  for (const b of $('muTools').children) b.setAttribute('aria-pressed', b.dataset.t === muTool);
  const tool = TOOLS.find(t => t[0] === muTool); if (!tool) return;
  $('muOpts').innerHTML = tool[2].map(([v, n]) => /^#/.test(v) ? `<button class="sw" style="--sw:${v}" data-v="${v}" data-n="${n}" aria-label="${n || 'colour'}"></button>`
    : /^(long|short)$/.test(v) ? `<button class="muo txt" data-v="${v}" data-n="${n}">${esc(T.L(n))}</button>`
    : `<button class="muo" data-v="${v}" data-n="${n}" aria-label="${n || 'sticker'}">${T.imgTag(v)}</button>`).join('');
}
$('muTools').addEventListener('click', e => {
  const b = e.target.closest('.mut'); if (!b) return;
  const t = b.dataset.t;
  if (t === 'wash') { Object.assign(MU, JSON.parse(JSON.stringify(MU0)), {skin: MU.skin, long: MU.long}); muChanges = 0; drawFace(); T.tone([700, 500, 900], .15, .05); T.say(['Splish splash! All clean!']); return; }
  if (t === 'done') { T.addStar($('muFace')); T.cheer($('muFace'), {big: muChanges > 2, speak: ['You look wonderful!']}); return; }
  muTool = t; drawOpts(); T.tone([600], .06, .04);
});
$('muOpts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const v = b.dataset.v, n = b.dataset.n;
  if (muTool === 'hair' && (v === 'long' || v === 'short')) MU.long = v === 'long';
  else if (muTool === 'stick') { MU.stick.push(v); if (MU.stick.length > 4) MU.stick.shift(); }
  else if (muTool === 'wear') {
    const eyes = v === '👓' || v === '🕶️';
    if (eyes) MU.eyes = MU.eyes === v ? null : v; else MU.head = MU.head === v ? null : v;
  } else MU[muTool] = v;
  muChanges++; drawFace(); T.replay($('muFace'), 'pop'); T.tone([700 + Math.random() * 300], .1, .05);
  if (n) T.say([muTool === 'wear' ? ['{X}', {x: X('wear', n)}] : /hair$/.test(n) ? n : ['{X}', {x: X('colours', n)}]]);
});
T.addGame('makeup', {t: 'Make-up and dress-up', m: 'muM', start: s => { T.paint(); drawFace(); drawOpts(); if (s) T.say(['Pick something to try!']); },
  hear: () => T.say(['Pick something to try!'])});

/* ================= Good or not good (manners and moral science) ================= */
// [three pictures, what happens, good?, why]
const SCENES = [
  [['👧', '🎁', '🙏'], 'Riya says thank you for her present.', 1, 'Saying thank you is kind.'],
  [['👦', '🖍️', '👧'], 'Arjun shares his crayons with his friend.', 1, 'Sharing makes friends happy.'],
  [['👧', '🧼', '🍽️'], 'Meera washes her hands before eating.', 1, 'Clean hands keep us healthy.'],
  [['👦', '🪥', '🦷'], 'Kabir brushes his teeth every morning and night.', 1, 'Brushing keeps our teeth strong.'],
  [['👧', '🥦', '😊'], 'Anu eats all her vegetables.', 1, 'Vegetables help us grow strong.'],
  [['👦', '🛏️', '🌙'], 'Dev goes to bed on time.', 1, 'Sleeping on time helps us grow and feel happy.'],
  [['👧', '👵', '👜'], 'Sara helps Grandma carry her bag.', 1, 'Helping elders is kind.'],
  [['👦', '🧸', '🧺'], 'Rohan puts his toys away after playing.', 1, 'Tidy rooms keep everyone safe and happy.'],
  [['👦', '🍌', '🗑️'], 'Aman puts the banana peel in the bin.', 1, 'Rubbish goes in the bin to keep places clean.'],
  [['👧', '🤧', '✋'], 'Lia covers her mouth when she sneezes.', 1, 'Covering our mouth stops germs from spreading.'],
  [['👦', '💧', '😊'], 'Neel drinks water when he is thirsty.', 1, 'Water keeps our body healthy.'],
  [['👧', '🐶', '💗'], 'Zoya pats the puppy gently.', 1, 'We are always gentle with animals.'],
  [['👦', '⏳', '👧'], 'Vivek waits for his turn on the slide.', 1, 'Waiting for our turn is fair.'],
  [['👦', '🤝', '🚦'], 'Ishan holds Mummy’s hand when crossing the road.', 1, 'Holding hands keeps us safe on the road.'],
  [['👧', '💬', '😊'], 'Tara tells the truth, even about a mistake.', 1, 'Telling the truth is brave and good.'],
  [['👦', '🥣', '🌅'], 'Kiran eats his breakfast in the morning.', 1, 'Breakfast gives us energy for the day.'],
  [['👧', '🙏', '👴'], 'Maya says namaste to Grandpa.', 1, 'Greeting elders shows respect.'],
  [['👦', '🤝', '👦'], 'Sam says sorry when he bumps into his friend.', 1, 'Saying sorry helps fix a mistake.'],
  [['👦', '🧸', '😢'], 'Ravi grabs a toy from his friend.', 0, 'Grabbing makes others sad. We ask nicely and wait.'],
  [['👧', '🍚', '🗑️'], 'Nisha throws her food away.', 0, 'Food is precious. We eat what we need and do not waste it.'],
  [['👦', '👊', '😢'], 'Aryan hits his friend.', 0, 'Hitting hurts. We use kind words instead.'],
  [['👧', '🍌', '🛣️'], 'Diya throws a banana peel on the road.', 0, 'Rubbish goes in the bin, not on the road.'],
  [['👦', '📺', '🌙'], 'Om watches TV very late at night.', 0, 'Our body needs sleep. Bedtime is important.'],
  [['👧', '🍬', '🍭'], 'Kavya eats only sweets and skips her lunch.', 0, 'Sweets are a small treat. We eat our food first.'],
  [['👦', '🐈', '😿'], 'Aditya pulls the cat’s tail.', 0, 'Animals feel pain too. We are gentle with them.'],
  [['👧', '🗣️', '👵'], 'Ria shouts at Grandma.', 0, 'We speak softly and kindly to elders.'],
  [['👦', '🦷', '🛏️'], 'Tom goes to bed without brushing his teeth.', 0, 'We brush our teeth before bed to keep them healthy.'],
  [['👧', '🤥', '😟'], 'Leela tells a lie.', 0, 'Lies break trust. We always tell the truth.'],
  [['👦', '⚽', '🍽️'], 'Jay keeps playing and will not come for dinner.', 0, 'We eat on time, then we can play again.'],
  [['👧', '🧸', '🚫'], 'Asha never shares her toys.', 0, 'Sharing is caring. Let friends play too.']];
T.addWords({
  hi: {'Is this good or not good?': 'यह अच्छा है या अच्छा नहीं है?', 'Good': 'अच्छा', 'Not good': 'अच्छा नहीं', "Hmm, let's think again.": 'हम्म, चलो फिर से सोचें।',
    'Riya says thank you for her present.': 'रिया तोहफ़े के लिए धन्यवाद कहती है।', 'Saying thank you is kind.': 'धन्यवाद कहना अच्छी बात है।',
    'Arjun shares his crayons with his friend.': 'अर्जुन अपने दोस्त के साथ क्रेयॉन बाँटता है।', 'Sharing makes friends happy.': 'बाँटने से दोस्त खुश होते हैं।',
    'Meera washes her hands before eating.': 'मीरा खाने से पहले हाथ धोती है।', 'Clean hands keep us healthy.': 'साफ़ हाथ हमें स्वस्थ रखते हैं।',
    'Kabir brushes his teeth every morning and night.': 'कबीर सुबह और रात को दाँत साफ़ करता है।', 'Brushing keeps our teeth strong.': 'ब्रश करने से दाँत मज़बूत रहते हैं।',
    'Anu eats all her vegetables.': 'अनु अपनी सारी सब्ज़ियाँ खाती है।', 'Vegetables help us grow strong.': 'सब्ज़ियाँ हमें मज़बूत बनाती हैं।',
    'Dev goes to bed on time.': 'देव समय पर सोने जाता है।', 'Sleeping on time helps us grow and feel happy.': 'समय पर सोने से हम बढ़ते हैं और खुश रहते हैं।',
    'Sara helps Grandma carry her bag.': 'सारा दादी का थैला उठाने में मदद करती है।', 'Helping elders is kind.': 'बड़ों की मदद करना अच्छी बात है।',
    'Rohan puts his toys away after playing.': 'रोहन खेलने के बाद खिलौने संभाल कर रखता है।', 'Tidy rooms keep everyone safe and happy.': 'साफ़ कमरे में सब सुरक्षित और खुश रहते हैं।',
    'Aman puts the banana peel in the bin.': 'अमन केले का छिलका कूड़ेदान में डालता है।', 'Rubbish goes in the bin to keep places clean.': 'कचरा कूड़ेदान में डालने से जगह साफ़ रहती है।',
    'Lia covers her mouth when she sneezes.': 'लिया छींकते समय मुँह ढकती है।', 'Covering our mouth stops germs from spreading.': 'मुँह ढकने से कीटाणु नहीं फैलते।',
    'Neel drinks water when he is thirsty.': 'नील प्यास लगने पर पानी पीता है।', 'Water keeps our body healthy.': 'पानी हमारे शरीर को स्वस्थ रखता है।',
    'Zoya pats the puppy gently.': 'ज़ोया पिल्ले को प्यार से सहलाती है।', 'We are always gentle with animals.': 'हम जानवरों के साथ हमेशा प्यार से पेश आते हैं।',
    'Vivek waits for his turn on the slide.': 'विवेक फिसलपट्टी पर अपनी बारी का इंतज़ार करता है।', 'Waiting for our turn is fair.': 'अपनी बारी का इंतज़ार करना सही है।',
    'Ishan holds Mummy’s hand when crossing the road.': 'ईशान सड़क पार करते समय मम्मी का हाथ पकड़ता है।', 'Holding hands keeps us safe on the road.': 'हाथ पकड़ने से हम सड़क पर सुरक्षित रहते हैं।',
    'Tara tells the truth, even about a mistake.': 'तारा गलती होने पर भी सच बोलती है।', 'Telling the truth is brave and good.': 'सच बोलना बहादुरी और अच्छाई है।',
    'Kiran eats his breakfast in the morning.': 'किरण सुबह नाश्ता करता है।', 'Breakfast gives us energy for the day.': 'नाश्ते से हमें दिन भर ताक़त मिलती है।',
    'Maya says namaste to Grandpa.': 'माया दादा जी को नमस्ते कहती है।', 'Greeting elders shows respect.': 'बड़ों को नमस्ते करना आदर दिखाता है।',
    'Sam says sorry when he bumps into his friend.': 'सैम दोस्त से टकराने पर सॉरी कहता है।', 'Saying sorry helps fix a mistake.': 'सॉरी कहने से गलती ठीक होती है।',
    'Ravi grabs a toy from his friend.': 'रवि अपने दोस्त से खिलौना छीन लेता है।', 'Grabbing makes others sad. We ask nicely and wait.': 'छीनने से दूसरे दुखी होते हैं। हम प्यार से माँगते हैं और इंतज़ार करते हैं।',
    'Nisha throws her food away.': 'निशा अपना खाना फेंक देती है।', 'Food is precious. We eat what we need and do not waste it.': 'खाना कीमती है। हम ज़रूरत भर खाते हैं और बर्बाद नहीं करते।',
    'Aryan hits his friend.': 'आर्यन अपने दोस्त को मारता है।', 'Hitting hurts. We use kind words instead.': 'मारने से चोट लगती है। हम प्यार से बात करते हैं।',
    'Diya throws a banana peel on the road.': 'दीया सड़क पर केले का छिलका फेंकती है।', 'Rubbish goes in the bin, not on the road.': 'कचरा कूड़ेदान में जाता है, सड़क पर नहीं।',
    'Om watches TV very late at night.': 'ओम रात को बहुत देर तक टीवी देखता है।', 'Our body needs sleep. Bedtime is important.': 'हमारे शरीर को नींद चाहिए। सोने का समय ज़रूरी है।',
    'Kavya eats only sweets and skips her lunch.': 'काव्या सिर्फ़ मिठाई खाती है और खाना छोड़ देती है।', 'Sweets are a small treat. We eat our food first.': 'मिठाई थोड़ी सी होती है। पहले हम खाना खाते हैं।',
    'Aditya pulls the cat’s tail.': 'आदित्य बिल्ली की पूँछ खींचता है।', 'Animals feel pain too. We are gentle with them.': 'जानवरों को भी दर्द होता है। हम उनसे प्यार से पेश आते हैं।',
    'Ria shouts at Grandma.': 'रिया दादी पर चिल्लाती है।', 'We speak softly and kindly to elders.': 'हम बड़ों से धीरे और प्यार से बात करते हैं।',
    'Tom goes to bed without brushing his teeth.': 'टॉम दाँत साफ़ किए बिना सो जाता है।', 'We brush our teeth before bed to keep them healthy.': 'दाँत स्वस्थ रखने के लिए हम सोने से पहले ब्रश करते हैं।',
    'Leela tells a lie.': 'लीला झूठ बोलती है।', 'Lies break trust. We always tell the truth.': 'झूठ से भरोसा टूटता है। हम हमेशा सच बोलते हैं।',
    'Jay keeps playing and will not come for dinner.': 'जय खेलता रहता है और खाने के लिए नहीं आता।', 'We eat on time, then we can play again.': 'हम समय पर खाना खाते हैं, फिर दोबारा खेल सकते हैं।',
    'Asha never shares her toys.': 'आशा कभी अपने खिलौने नहीं बाँटती।', 'Sharing is caring. Let friends play too.': 'बाँटना अच्छी बात है। दोस्तों को भी खेलने दो।'},
  ta: {'Is this good or not good?': 'இது நல்லதா, நல்லதில்லையா?', 'Good': 'நல்லது', 'Not good': 'நல்லதில்லை', "Hmm, let's think again.": 'ம்ம், மறுபடியும் யோசிக்கலாம்.',
    'Riya says thank you for her present.': 'ரியா பரிசுக்கு நன்றி சொல்கிறாள்.', 'Saying thank you is kind.': 'நன்றி சொல்வது நல்ல பழக்கம்.',
    'Arjun shares his crayons with his friend.': 'அர்ஜுன் தன் நண்பனுடன் கிரேயான்களைப் பகிர்கிறான்.', 'Sharing makes friends happy.': 'பகிர்ந்தால் நண்பர்கள் மகிழ்வார்கள்.',
    'Meera washes her hands before eating.': 'மீரா சாப்பிடும் முன் கை கழுவுகிறாள்.', 'Clean hands keep us healthy.': 'சுத்தமான கைகள் நம்மை ஆரோக்கியமாக வைக்கும்.',
    'Kabir brushes his teeth every morning and night.': 'கபீர் காலையிலும் இரவிலும் பல் துலக்குகிறான்.', 'Brushing keeps our teeth strong.': 'பல் துலக்கினால் பற்கள் வலுவாக இருக்கும்.',
    'Anu eats all her vegetables.': 'அனு எல்லா காய்கறிகளையும் சாப்பிடுகிறாள்.', 'Vegetables help us grow strong.': 'காய்கறிகள் நம்மை வலுவாக வளர்க்கும்.',
    'Dev goes to bed on time.': 'தேவ் சரியான நேரத்தில் தூங்கப் போகிறான்.', 'Sleeping on time helps us grow and feel happy.': 'சரியான நேரத்தில் தூங்கினால் நாம் வளர்வோம், மகிழ்வோம்.',
    'Sara helps Grandma carry her bag.': 'சாரா பாட்டியின் பையைத் தூக்க உதவுகிறாள்.', 'Helping elders is kind.': 'பெரியவர்களுக்கு உதவுவது நல்லது.',
    'Rohan puts his toys away after playing.': 'ரோஹன் விளையாடிய பின் பொம்மைகளை எடுத்து வைக்கிறான்.', 'Tidy rooms keep everyone safe and happy.': 'சுத்தமான அறை எல்லோரையும் பாதுகாப்பாக வைக்கும்.',
    'Aman puts the banana peel in the bin.': 'அமன் வாழைப்பழத் தோலைக் குப்பைத் தொட்டியில் போடுகிறான்.', 'Rubbish goes in the bin to keep places clean.': 'குப்பையைத் தொட்டியில் போட்டால் இடம் சுத்தமாக இருக்கும்.',
    'Lia covers her mouth when she sneezes.': 'லியா தும்மும்போது வாயை மூடுகிறாள்.', 'Covering our mouth stops germs from spreading.': 'வாயை மூடினால் கிருமிகள் பரவாது.',
    'Neel drinks water when he is thirsty.': 'நீல் தாகமாக இருக்கும்போது தண்ணீர் குடிக்கிறான்.', 'Water keeps our body healthy.': 'தண்ணீர் உடலை ஆரோக்கியமாக வைக்கும்.',
    'Zoya pats the puppy gently.': 'சோயா நாய்க்குட்டியை மெதுவாகத் தடவுகிறாள்.', 'We are always gentle with animals.': 'விலங்குகளிடம் எப்போதும் மென்மையாக இருப்போம்.',
    'Vivek waits for his turn on the slide.': 'விவேக் சறுக்குமரத்தில் தன் முறைக்காகக் காத்திருக்கிறான்.', 'Waiting for our turn is fair.': 'நம் முறைக்குக் காத்திருப்பது சரியானது.',
    'Ishan holds Mummy’s hand when crossing the road.': 'இஷான் சாலையைக் கடக்கும்போது அம்மாவின் கையைப் பிடிக்கிறான்.', 'Holding hands keeps us safe on the road.': 'கை பிடித்தால் சாலையில் பாதுகாப்பாக இருப்போம்.',
    'Tara tells the truth, even about a mistake.': 'தாரா தவறு செய்தாலும் உண்மையைச் சொல்கிறாள்.', 'Telling the truth is brave and good.': 'உண்மை சொல்வது தைரியமும் நல்லதும்.',
    'Kiran eats his breakfast in the morning.': 'கிரண் காலையில் காலை உணவு சாப்பிடுகிறான்.', 'Breakfast gives us energy for the day.': 'காலை உணவு நாள் முழுக்க சக்தி தரும்.',
    'Maya says namaste to Grandpa.': 'மாயா தாத்தாவுக்கு வணக்கம் சொல்கிறாள்.', 'Greeting elders shows respect.': 'பெரியவர்களுக்கு வணக்கம் சொல்வது மரியாதை.',
    'Sam says sorry when he bumps into his friend.': 'சாம் நண்பன் மேல் மோதியதும் மன்னிப்பு கேட்கிறான்.', 'Saying sorry helps fix a mistake.': 'மன்னிப்பு கேட்டால் தவறு சரியாகும்.',
    'Ravi grabs a toy from his friend.': 'ரவி நண்பனிடமிருந்து பொம்மையைப் பிடுங்குகிறான்.', 'Grabbing makes others sad. We ask nicely and wait.': 'பிடுங்கினால் மற்றவர்கள் வருந்துவார்கள். அன்பாகக் கேட்டுக் காத்திருப்போம்.',
    'Nisha throws her food away.': 'நிஷா தன் உணவைத் தூக்கி எறிகிறாள்.', 'Food is precious. We eat what we need and do not waste it.': 'உணவு விலைமதிப்பற்றது. தேவையானதைச் சாப்பிடுவோம், வீணாக்க மாட்டோம்.',
    'Aryan hits his friend.': 'ஆர்யன் தன் நண்பனை அடிக்கிறான்.', 'Hitting hurts. We use kind words instead.': 'அடித்தால் வலிக்கும். அன்பான வார்த்தைகள் பேசுவோம்.',
    'Diya throws a banana peel on the road.': 'தியா சாலையில் வாழைப்பழத் தோலை எறிகிறாள்.', 'Rubbish goes in the bin, not on the road.': 'குப்பை தொட்டியில்தான், சாலையில் இல்லை.',
    'Om watches TV very late at night.': 'ஓம் இரவு ரொம்ப நேரம் டிவி பார்க்கிறான்.', 'Our body needs sleep. Bedtime is important.': 'உடலுக்குத் தூக்கம் வேண்டும். தூங்கும் நேரம் முக்கியம்.',
    'Kavya eats only sweets and skips her lunch.': 'காவ்யா மதிய உணவு சாப்பிடாமல் இனிப்பு மட்டும் சாப்பிடுகிறாள்.', 'Sweets are a small treat. We eat our food first.': 'இனிப்பு கொஞ்சம்தான். முதலில் உணவு சாப்பிடுவோம்.',
    'Aditya pulls the cat’s tail.': 'ஆதித்யா பூனையின் வாலை இழுக்கிறான்.', 'Animals feel pain too. We are gentle with them.': 'விலங்குகளுக்கும் வலிக்கும். அவற்றிடம் மென்மையாக இருப்போம்.',
    'Ria shouts at Grandma.': 'ரியா பாட்டியிடம் கத்துகிறாள்.', 'We speak softly and kindly to elders.': 'பெரியவர்களிடம் மெதுவாக, அன்பாகப் பேசுவோம்.',
    'Tom goes to bed without brushing his teeth.': 'டாம் பல் துலக்காமல் தூங்கப் போகிறான்.', 'We brush our teeth before bed to keep them healthy.': 'பற்கள் ஆரோக்கியமாக இருக்க தூங்கும் முன் பல் துலக்குவோம்.',
    'Leela tells a lie.': 'லீலா பொய் சொல்கிறாள்.', 'Lies break trust. We always tell the truth.': 'பொய் நம்பிக்கையை உடைக்கும். எப்போதும் உண்மை சொல்வோம்.',
    'Jay keeps playing and will not come for dinner.': 'ஜெய் விளையாடிக்கொண்டே இருக்கிறான், இரவு உணவுக்கு வரவில்லை.', 'We eat on time, then we can play again.': 'சரியான நேரத்தில் சாப்பிடுவோம், பிறகு மீண்டும் விளையாடலாம்.',
    'Asha never shares her toys.': 'ஆஷா தன் பொம்மைகளை ஒருபோதும் பகிர்வதில்லை.', 'Sharing is caring. Let friends play too.': 'பகிர்வது அன்பு. நண்பர்களும் விளையாடட்டும்.'}
});
const good = screen('goodM', `<div class="gd"><div class="gdscene" id="gdScene"></div><p class="gdtext" id="gdText"></p>
  <div class="gdbtns"><button class="gdb yes" data-v="1">${T.imgTag('👍')}<span id="gdYes">Good</span></button><button class="gdb nope" data-v="0">${T.imgTag('👎')}<span id="gdNo">Not good</span></button></div>
  <p class="gdwhy" id="gdWhy" hidden></p></div>`);
const GD = {s: null, done: false};
function newGood(speak) {
  T.paint();
  const i = T.pickNext('manners', SCENES.map((_, k) => k)), s = GD.s = SCENES[i]; GD.done = false;
  $('gdScene').innerHTML = s[0].map((e, k) => `<span class="gdi" style="--i:${k}">${T.imgTag(e)}</span>`).join('');
  $('gdText').textContent = T.L(s[1]); $('gdWhy').hidden = true;
  $('gdYes').textContent = T.L('Good'); $('gdNo').textContent = T.L('Not good');
  for (const b of good.querySelectorAll('.gdb')) b.classList.remove('hit', 'dim');
  if (speak) T.say([s[1], 'Is this good or not good?']);
}
good.querySelector('.gdbtns').addEventListener('click', e => {
  const b = e.target.closest('.gdb'); if (!b || GD.done) return;
  GD.done = true;
  const s = GD.s, ok = +b.dataset.v === s[2], right = good.querySelector(`.gdb[data-v="${s[2]}"]`);
  right.classList.add('hit'); T.replay(right, 'yay');
  for (const x of good.querySelectorAll('.gdb')) if (x !== right) x.classList.add('dim');
  $('gdWhy').textContent = T.L(s[3]); $('gdWhy').hidden = false;
  if (ok) { T.addStar(right); T.cheer(right, {speak: [s[3]]}); }
  else { T.tone([300, 250], .18, .07); T.say(["Hmm, let's think again.", s[3]]); }
});
T.addGame('good', {t: 'Good or not good', m: 'goodM', start: newGood, hear: () => GD.s && T.say([GD.s[1], 'Is this good or not good?'])});

/* ================= My day (routine) ================= */
const DAY = [['🌅', 'Wake up'], ['🪥', 'Brush teeth'], ['🛁', 'Have a bath'], ['🥣', 'Eat breakfast'], ['🎒', 'Go to school'], ['🍛', 'Eat lunch'],
  ['😴', 'Have a nap'], ['⚽', 'Play outside'], ['🍲', 'Eat dinner'], ['🛏️', 'Go to sleep']];
T.addWords({
  hi: {'What do we do first?': 'पहले हम क्या करते हैं?', 'What comes next in our day?': 'दिन में आगे क्या आता है?', 'Not yet!': 'अभी नहीं!',
    'Eat on time and sleep on time, and you will grow big and strong!': 'समय पर खाओ, समय पर सो जाओ, और तुम बड़े और मज़बूत बनोगे!',
    'Wake up': 'उठना', 'Brush teeth': 'दाँत साफ़ करना', 'Have a bath': 'नहाना', 'Eat breakfast': 'नाश्ता करना', 'Go to school': 'स्कूल जाना', 'Eat lunch': 'दोपहर का खाना',
    'Have a nap': 'थोड़ा सोना', 'Play outside': 'बाहर खेलना', 'Eat dinner': 'रात का खाना', 'Go to sleep': 'सो जाना'},
  ta: {'What do we do first?': 'முதலில் என்ன செய்வோம்?', 'What comes next in our day?': 'அடுத்து என்ன செய்வோம்?', 'Not yet!': 'இன்னும் இல்லை!',
    'Eat on time and sleep on time, and you will grow big and strong!': 'நேரத்துக்குச் சாப்பிடு, நேரத்துக்குத் தூங்கு, நீ பெரியவனாக வலுவாக வளர்வாய்!',
    'Wake up': 'எழுந்திரு', 'Brush teeth': 'பல் துலக்கு', 'Have a bath': 'குளி', 'Eat breakfast': 'காலை உணவு', 'Go to school': 'பள்ளிக்குப் போ', 'Eat lunch': 'மதிய உணவு',
    'Have a nap': 'கொஞ்சம் தூங்கு', 'Play outside': 'வெளியே விளையாடு', 'Eat dinner': 'இரவு உணவு', 'Go to sleep': 'தூங்கப் போ'}
});
const day = screen('dayM', `<div class="lvbar"><label class="lv"><span>Level</span><select aria-label="Level for My day">${T.LEVELS.map((l, i) => `<option value="${i + 1}">${esc(l)}</option>`).join('')}</select></label><p class="prompt" id="dayQ" aria-live="polite"></p></div>
  <div class="dy"><ol class="dyline" id="dyLine"></ol><div class="dycards" id="dyCards"></div></div>`, 'gm5');
day.querySelector('select').addEventListener('change', e => { T.setLevel('day', +e.target.value); newDay(false); });
const DY = {steps: [], next: 0};
function newDay(speak) {
  T.paint();
  const lv = T.level('day'); day.querySelector('select').value = lv;
  const k = [3, 4, 5, 6, 8, 10][lv - 1], mid = T.shuffle([...Array(8).keys()].map(i => i + 1)).slice(0, k - 2).sort((a, b) => a - b);
  DY.steps = [0, ...mid, 9].map(i => DAY[i]); DY.next = 0;
  $('dyLine').innerHTML = DY.steps.map((_, i) => `<li class="dys"><b>${i + 1}</b></li>`).join('');
  $('dyCards').innerHTML = T.shuffle(DY.steps.map((s, i) => ({s, i}))).map(({s, i}, j) => `<button class="dyc" data-i="${i}" style="--i:${j}">${T.imgTag(s[0])}<span>${esc(T.L(s[1]))}</span></button>`).join('');
  $('dayQ').textContent = T.L('What do we do first?');
  if (speak) T.say(['What do we do first?']);
}
$('dyCards').addEventListener('click', e => {
  const b = e.target.closest('.dyc'); if (!b || b.disabled) return;
  const i = +b.dataset.i;
  if (i !== DY.next) { T.replay(b, 'no'); T.tone([300], .12, .05); T.say(['Not yet!', DY.next === 0 ? 'What do we do first?' : 'What comes next in our day?']); return; }
  const slot = $('dyLine').children[i]; slot.innerHTML += `<span class="dyin">${T.imgTag(DY.steps[i][0])}</span>`; slot.classList.add('ok');
  b.disabled = true; b.classList.add('used'); DY.next++;
  T.tone([500 + DY.next * 60], .12, .06);
  if (DY.next === DY.steps.length) { T.addStar(slot); T.cheer($('dyLine'), {big: true, speak: ['Eat on time and sleep on time, and you will grow big and strong!']}); }
  else { T.say([DY.steps[i][1]]); $('dayQ').textContent = T.L('What comes next in our day?'); }
});
T.addGame('day', {t: 'My day', m: 'dayM', start: newDay, hear: () => T.say([DY.next === 0 ? 'What do we do first?' : 'What comes next in our day?'])});

/* ================= Meal-time and bedtime reminders ================= */
T.addWords({
  hi: {"It's breakfast time!": 'नाश्ते का समय हो गया!', "It's lunch time!": 'दोपहर के खाने का समय हो गया!', "It's dinner time!": 'रात के खाने का समय हो गया!',
    "Let's go and eat our food. Then we can play again.": 'चलो खाना खा लें। फिर हम दोबारा खेलेंगे।', "It's bedtime!": 'सोने का समय हो गया!',
    'Time to sleep. Good night! Sweet dreams!': 'अब सोने का समय है। शुभ रात्रि! मीठे सपने!'},
  ta: {"It's breakfast time!": 'காலை உணவு நேரம்!', "It's lunch time!": 'மதிய உணவு நேரம்!', "It's dinner time!": 'இரவு உணவு நேரம்!',
    "Let's go and eat our food. Then we can play again.": 'வா, சாப்பிடப் போகலாம். பிறகு மீண்டும் விளையாடலாம்.', "It's bedtime!": 'தூங்கும் நேரம்!',
    'Time to sleep. Good night! Sweet dreams!': 'தூங்கும் நேரம் வந்தாச்சு. இனிய இரவு! இனிய கனவுகள்!'}
});
const REMKEY = 'tinyflyers.remind.v1';
const S = T.S; S.rem = Object.assign({on: true, bed: true, b: '08:00', l: '13:00', d: '19:30', s: '20:30'}, S.rem || {});
const remOv = document.createElement('div');
remOv.className = 'ov remind'; remOv.id = 'remind'; remOv.hidden = true;
remOv.innerHTML = `<div class="rmbox"><span class="rmart" id="rmArt"></span><h2 id="rmT"></h2><p id="rmP"></p><button class="pill" id="rmOk">OK</button><button class="pill alt gear2" id="rmHold">Grown-ups: press and hold to keep playing</button></div>`;
document.body.appendChild(remOv);
const toMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
let snoozeTill = 0;
function checkRemind() {
  if (!remOv.hidden || !$('set').hidden) return;
  S.rem = Object.assign({on: true, bed: true, b: '08:00', l: '13:00', d: '19:30', s: '20:30'}, T.S.rem || {});
  const now = new Date(), m = now.getHours() * 60 + now.getMinutes(), today = now.toDateString();
  let seen = {}; try { seen = JSON.parse(localStorage.getItem(REMKEY) || '{}'); } catch (e) {}
  if (seen.day !== today) seen = {day: today};
  const bed = toMin(S.rem.s);
  if (S.rem.bed && (m >= bed || m < 5 * 60) && Date.now() > snoozeTill) return showRemind('bed');
  if (!S.rem.on) return;
  for (const [k, title, art] of [['b', "It's breakfast time!", '🥣'], ['l', "It's lunch time!", '🍛'], ['d', "It's dinner time!", '🍲']]) {
    const t = toMin(S.rem[k]);
    if (m >= t && m < t + 40 && !seen[k]) { seen[k] = 1; try { localStorage.setItem(REMKEY, JSON.stringify(seen)); } catch (e) {} return showRemind('meal', title, art); }
  }
}
function showRemind(kind, title, art) {
  remOv.classList.toggle('night', kind === 'bed');
  $('rmArt').innerHTML = T.imgTag(kind === 'bed' ? '🌙' : art);
  $('rmT').textContent = T.L(kind === 'bed' ? "It's bedtime!" : title);
  $('rmP').textContent = T.L(kind === 'bed' ? 'Time to sleep. Good night! Sweet dreams!' : "Let's go and eat our food. Then we can play again.");
  $('rmOk').hidden = kind === 'bed'; $('rmHold').hidden = kind !== 'bed';
  remOv.hidden = false;
  T.say(kind === 'bed' ? ["It's bedtime!", 'Time to sleep. Good night! Sweet dreams!'] : [title, "Let's go and eat our food. Then we can play again."]);
}
$('rmOk').addEventListener('click', () => { remOv.hidden = true; });
T.holdButton($('rmHold'), () => { remOv.hidden = true; snoozeTill = Date.now() + 30 * 60000; });
setInterval(checkRemind, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(checkRemind, 800); });
// The reminder settings live in the grown-up panel.
const remBox = document.createElement('div');
remBox.innerHTML = `<h3>Meal and bedtime reminders</h3>
  <label class="tg"><input type="checkbox" id="remOn"><span>Remind at meal times</span></label>
  <div class="row times"><label>Breakfast <input type="time" id="remB"></label><label>Lunch <input type="time" id="remL"></label><label>Dinner <input type="time" id="remD"></label></div>
  <label class="tg"><input type="checkbox" id="remBed"><span>Bedtime: show a good-night screen</span></label>
  <div class="row times"><label>Bedtime <input type="time" id="remS"></label></div>
  <p class="note">The games pause with a friendly message. Meal reminders show once per meal; at bedtime the good-night screen stays until a grown-up presses and holds.</p>`;
$('setExtra').appendChild(remBox);
const remFields = {remOn: 'on', remBed: 'bed', remB: 'b', remL: 'l', remD: 'd', remS: 's'};
window.TF_SETTINGS_HOOK = () => { for (const [id, k] of Object.entries(remFields)) { const el = $(id); if (el.type === 'checkbox') el.checked = !!S.rem[k]; else el.value = S.rem[k]; } };
for (const [id, k] of Object.entries(remFields)) $(id).addEventListener('change', e => { S.rem[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; T.S.rem = S.rem; T.save(); });

T.boot();
setTimeout(checkRemind, 2500);
}
