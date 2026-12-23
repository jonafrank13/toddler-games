/* Tiny Flyers: Baby phone, Cooking, Make-up and dress-up, Good or not good, My day, and meal and bedtime reminders.
   Uses window.TF from app.js. hole.js loads after this file and starts the app. */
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
  hi: {"extra": {"Flour": "Aata", "Ice": "Barf", "Grandma": "Dadi", "Grandpa": "Dada", "Teddy": "Teddy", "Lion": "Sher", "Robot": "Robot", "Puppy": "Pilla", "Monkey": "Bandar", "Elephant": "Haathi", "Frog": "Mendhak", "Cow": "Gaay"}, "dish": {"Fruit salad": "Fruit chaat", "Vegetable soup": "Sabzi ka soup", "Rice and curry": "Chawal curry"}, "wear": {"Crown": "Mukut", "Hat": "Topi", "Glasses": "Chashma", "Sunglasses": "Dhoop ka chashma", "Flower": "Phool"}},
  ta: {"extra": {"Flour": "Maavu", "Ice": "Ice", "Grandma": "Paatti", "Grandpa": "Thaatha", "Teddy": "Teddy", "Lion": "Singam", "Robot": "Robot", "Puppy": "Naaikutti", "Monkey": "Kurangu", "Elephant": "Yaanai", "Frog": "Thavalai", "Cow": "Pasu"}, "dish": {"Vegetable soup": "Kaaikari soup", "Rice and curry": "Saadham kuzhambu"}, "wear": {"Crown": "Kireedam", "Bow": "Ribbon", "Hat": "Thoppi", "Glasses": "Mookku kannaadi", "Sunglasses": "Cooling glass", "Flower": "Poo"}}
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
  hi: {"Hello my sweetie! It is Grandma!": "Hello mere bachche! Main Dadi bol rahi hoon!", "Hello my little star! It is Grandpa!": "Hello mere chhote star! Main Dada bol raha hoon!", "Hi hi! It is Teddy!": "Hi hi! Main Teddy hoon!", "Roar! Hello! I am Lion!": "Roar! Hello! Main Sher hoon!", "Beep boop! Hello! I am Robot!": "Beep boop! Hello! Main Robot hoon!", "Woof woof! Hello! It is Puppy!": "Bhow bhow! Hello! Main Puppy hoon!", "Ooh ooh! Hi! It is Monkey!": "Ooh ooh! Hi! Main Bandar hoon!", "Toot toot! Hello! It is Elephant!": "Toot toot! Hello! Main Haathi hoon!", "Ribbit! Hello! It is Frog!": "Tarr tarr! Hello! Main Mendhak hoon!", "Moo! Hello! It is Cow!": "Moo! Hello! Main Gaay hoon!", "How are you today?": "Aaj kaise ho?", "What is your name?": "Tumhara naam kya hai?", "What did you eat today?": "Aaj kya khaaya?", "What colour is your shirt?": "Tumhari shirt ka colour kya hai?", "Can you sing a song for me?": "Mere liye ek gaana gaoge?", "Are you on an aeroplane?": "Kya tum aeroplane mein ho?", "Where are you going?": "Tum kahan ja rahe ho?", "Can you count to three?": "Teen tak count kar sakte ho?", "What is your favourite animal?": "Tumhara favourite animal kaun sa hai?", "Did you drink water?": "Paani piya?", "Can you clap your hands?": "Taali baja sakte ho?", "Can you make a lion sound?": "Sher ki tarah roar kar sakte ho?", "Who is with you?": "Tumhare saath kaun hai?", "Do you like bananas?": "Tumhe kela pasand hai?", "Can you give me a big smile?": "Ek badi si smile doge?", "I just had a yummy banana!": "Maine abhi ek yummy kela khaaya!", "I am playing with my ball.": "Main abhi ball se khelne mein busy hoon.", "It is a sunny day here.": "Yahan aaj bahut dhoop hai.", "I love talking to you!": "Tumse baat karke bahut maza aata hai!", "I saw a big rainbow today!": "Aaj maine ek bada rainbow dekha!", "You are so clever!": "Tum kitne smart ho!", "I am going to have a nap soon.": "Thodi der mein mujhe sona hai.", "Give me a big hug!": "Ek badi si jhappi do!", "Bye bye! Talk to you soon!": "Bye bye! Jaldi baat karenge!", "Okay, I have to go now. Bye bye!": "Achha, ab mujhe jaana hai. Bye bye!", "Calling…": "Call ho raha hai…", "Your turn!": "Ab tumhari baari!", "Press the numbers, then the green button!": "Numbers dabao, phir green button!"},
  ta: {"Hello my sweetie! It is Grandma!": "Hello en chellame! Naan Paatti pesuren!", "Hello my little star! It is Grandpa!": "Hello en kutti star! Naan Thaatha pesuren!", "Hi hi! It is Teddy!": "Hi hi! Naan Teddy!", "Roar! Hello! I am Lion!": "Roar! Hello! Naan Singam!", "Beep boop! Hello! I am Robot!": "Beep boop! Hello! Naan Robot!", "Woof woof! Hello! It is Puppy!": "Lol lol! Hello! Naan Naaikutti!", "Ooh ooh! Hi! It is Monkey!": "Ooh ooh! Hi! Naan Kurangu!", "Toot toot! Hello! It is Elephant!": "Toot toot! Hello! Naan Yaanai!", "Ribbit! Hello! It is Frog!": "Ribbit! Hello! Naan Thavalai!", "Moo! Hello! It is Cow!": "Mmmaa! Hello! Naan Pasu!", "How are you today?": "Innikku eppadi irukka?", "What is your name?": "Un peru enna?", "What did you eat today?": "Innikku enna saapta?", "What colour is your shirt?": "Un shirt enna colour?", "Can you sing a song for me?": "Enakku oru paattu paaduviyaa?", "Are you on an aeroplane?": "Nee aeroplane-la irukkiyaa?", "Where are you going?": "Nee enga pora?", "Can you count to three?": "Moonu varaikkum count pannuviyaa?", "What is your favourite animal?": "Un favourite animal edhu?", "Did you drink water?": "Thanni kudichiyaa?", "Can you clap your hands?": "Kai thattuviyaa?", "Can you make a lion sound?": "Singam maadhiri roar pannuviyaa?", "Who is with you?": "Un kooda yaaru irukkaanga?", "Do you like bananas?": "Unakku vaazhaipazham pidikkumaa?", "Can you give me a big smile?": "Enakku oru periya smile kudupiyaa?", "I just had a yummy banana!": "Ippo dhaan oru super vaazhaipazham saapten!", "I am playing with my ball.": "Naan en ball kooda vilaiyaadikittu irukken.", "It is a sunny day here.": "Inga nalla veyil adikkudhu.", "I love talking to you!": "Unkitta pesuradhu enakku romba pidikkum!", "I saw a big rainbow today!": "Innikku oru periya rainbow paathen!", "You are so clever!": "Nee romba smart!", "I am going to have a nap soon.": "Konja neram kazhichu naan thoongaporen.", "Give me a big hug!": "Oru periya hug kudu!", "Bye bye! Talk to you soon!": "Bye bye! Seekiram pesalaam!", "Okay, I have to go now. Bye bye!": "Sari, naan ippo poganum. Bye bye!", "Calling…": "Call pogudhu…", "Your turn!": "Un turn!", "Press the numbers, then the green button!": "Numbers press pannu, apram green button!"}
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
  hi: {"Let's make {x}!": "Chalo, {x} banate hain!", "We need these.": "Humein yeh chahiye.", "We don't need the {x}.": "Humein {x} nahi chahiye.", "Now stir it!": "Ab isko hilao!", "Now cook it! Press the red button.": "Ab isko pakao! Red button dabao.", "Sizzle sizzle!": "Chhann chhann!", "Your {x} is ready!": "Tumhara {x} ready hai!", "Tap to eat!": "Khaane ke liye tap karo!", "All gone! Yummy!": "Sab khatam! Yummy!", "Stir": "Hilao", "Cook": "Pakao"},
  ta: {"Let's make {x}!": "Vaa, {x} seiyalaam!", "We need these.": "Namakku idhellaam venum.", "We don't need the {x}.": "Namakku {x} vendaam.", "Now stir it!": "Ippo kindu!", "Now cook it! Press the red button.": "Ippo samai! Red button press pannu.", "Sizzle sizzle!": "Chhh chhh!", "Your {x} is ready!": "Un {x} ready!", "Tap to eat!": "Saapida tap pannu!", "All gone! Yummy!": "Ellaam kaali! Yummy!", "Stir": "Kindu", "Cook": "Samai"}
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
  hi: {"You look wonderful!": "Waah, kitne sundar lag rahe ho!", "Splish splash! All clean!": "Chhap chhap! Sab saaf!", "Long hair": "Lambe baal", "Short hair": "Chhote baal", "Pick something to try!": "Kuch chuno aur try karo!"},
  ta: {"You look wonderful!": "Wow, romba azhagaa irukka!", "Splish splash! All clean!": "Salap salap! Ellaam clean!", "Long hair": "Neelamaana mudi", "Short hair": "Kutti mudi", "Pick something to try!": "Edhaavadhu eduthu try pannu!"}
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
  hi: {"Is this good or not good?": "Yeh achha hai ya achha nahi?", "Good": "Achha", "Not good": "Achha nahi", "Hmm, let's think again.": "Hmm, chalo phir se sochte hain.", "Riya says thank you for her present.": "Riya gift ke liye thank you bolti hai.", "Saying thank you is kind.": "Thank you bolna achhi baat hai.", "Arjun shares his crayons with his friend.": "Arjun apne friend ke saath crayons share karta hai.", "Sharing makes friends happy.": "Share karne se friends khush hote hain.", "Meera washes her hands before eating.": "Meera khaane se pehle haath dhoti hai.", "Clean hands keep us healthy.": "Saaf haath humein healthy rakhte hain.", "Kabir brushes his teeth every morning and night.": "Kabir roz subah aur raat ko brush karta hai.", "Brushing keeps our teeth strong.": "Brush karne se daant strong rehte hain.", "Anu eats all her vegetables.": "Anu saari sabzi kha leti hai.", "Vegetables help us grow strong.": "Sabzi khaane se hum strong bante hain.", "Dev goes to bed on time.": "Dev time pe so jaata hai.", "Sleeping on time helps us grow and feel happy.": "Time pe sone se hum bade hote hain aur khush rehte hain.", "Sara helps Grandma carry her bag.": "Sara Dadi ka bag uthane mein help karti hai.", "Helping elders is kind.": "Badon ki help karna achhi baat hai.", "Rohan puts his toys away after playing.": "Rohan khelne ke baad toys wapas rakhta hai.", "Tidy rooms keep everyone safe and happy.": "Saaf kamra sabko safe aur khush rakhta hai.", "Aman puts the banana peel in the bin.": "Aman kele ka chhilka dustbin mein daalta hai.", "Rubbish goes in the bin to keep places clean.": "Kachra dustbin mein daalo, taaki sab saaf rahe.", "Lia covers her mouth when she sneezes.": "Chheenk aane par Lia muh dhakti hai.", "Covering our mouth stops germs from spreading.": "Muh dhakne se germs nahi phailte.", "Neel drinks water when he is thirsty.": "Pyaas lagne par Neel paani peeta hai.", "Water keeps our body healthy.": "Paani humari body ko healthy rakhta hai.", "Zoya pats the puppy gently.": "Zoya puppy ko pyaar se sehlaati hai.", "We are always gentle with animals.": "Hum animals ke saath hamesha pyaar se rehte hain.", "Vivek waits for his turn on the slide.": "Vivek slide pe apni baari ka wait karta hai.", "Waiting for our turn is fair.": "Apni baari ka wait karna sahi hai.", "Ishan holds Mummy’s hand when crossing the road.": "Road cross karte waqt Ishan Mummy ka haath pakadta hai.", "Holding hands keeps us safe on the road.": "Haath pakadne se hum road pe safe rehte hain.", "Tara tells the truth, even about a mistake.": "Galti hone par bhi Tara sach bolti hai.", "Telling the truth is brave and good.": "Sach bolna bahaduri aur achhi baat hai.", "Kiran eats his breakfast in the morning.": "Kiran subah breakfast karta hai.", "Breakfast gives us energy for the day.": "Breakfast se poore din ki energy milti hai.", "Maya says namaste to Grandpa.": "Maya Dada ko namaste karti hai.", "Greeting elders shows respect.": "Badon ko namaste karna respect dikhata hai.", "Sam says sorry when he bumps into his friend.": "Friend se takrane par Sam sorry bolta hai.", "Saying sorry helps fix a mistake.": "Sorry bolne se galti theek hoti hai.", "Ravi grabs a toy from his friend.": "Ravi apne friend se toy chheen leta hai.", "Grabbing makes others sad. We ask nicely and wait.": "Chheenne se doosre udaas hote hain. Hum pyaar se maangte hain aur wait karte hain.", "Nisha throws her food away.": "Nisha apna khaana phenk deti hai.", "Food is precious. We eat what we need and do not waste it.": "Khaana keemti hai. Jitna chahiye utna khaate hain, waste nahi karte.", "Aryan hits his friend.": "Aryan apne friend ko maarta hai.", "Hitting hurts. We use kind words instead.": "Maarne se chot lagti hai. Hum pyaar se baat karte hain.", "Diya throws a banana peel on the road.": "Diya kele ka chhilka road pe phenkti hai.", "Rubbish goes in the bin, not on the road.": "Kachra dustbin mein jaata hai, road pe nahi.", "Om watches TV very late at night.": "Om raat ko bahut der tak TV dekhta hai.", "Our body needs sleep. Bedtime is important.": "Humari body ko neend chahiye. Bedtime zaroori hai.", "Kavya eats only sweets and skips her lunch.": "Kavya sirf meetha khaati hai aur lunch nahi karti.", "Sweets are a small treat. We eat our food first.": "Meetha bas thoda sa treat hai. Pehle khaana khaate hain.", "Aditya pulls the cat’s tail.": "Aditya billi ki poonch kheenchta hai.", "Animals feel pain too. We are gentle with them.": "Animals ko bhi dard hota hai. Hum unke saath pyaar se rehte hain.", "Ria shouts at Grandma.": "Ria Dadi pe chillaati hai.", "We speak softly and kindly to elders.": "Hum badon se dheere aur pyaar se baat karte hain.", "Tom goes to bed without brushing his teeth.": "Tom brush kiye bina so jaata hai.", "We brush our teeth before bed to keep them healthy.": "Daant healthy rakhne ke liye hum sone se pehle brush karte hain.", "Leela tells a lie.": "Leela jhooth bolti hai.", "Lies break trust. We always tell the truth.": "Jhooth se trust toot jaata hai. Hum hamesha sach bolte hain.", "Jay keeps playing and will not come for dinner.": "Jay khelta rehta hai aur dinner ke liye nahi aata.", "We eat on time, then we can play again.": "Hum time pe khaana khaate hain, phir dobara khel sakte hain.", "Asha never shares her toys.": "Asha kabhi apne toys share nahi karti.", "Sharing is caring. Let friends play too.": "Sharing is caring. Friends ko bhi khelne do."},
  ta: {"Is this good or not good?": "Idhu nalladhaa, illa nalladhu illaiyaa?", "Good": "Nalladhu", "Not good": "Nalladhu illa", "Hmm, let's think again.": "Hmm, thirumba yosikkalaam.", "Riya says thank you for her present.": "Riya gift-ukku thank you solraa.", "Saying thank you is kind.": "Thank you solradhu nalla pazhakkam.", "Arjun shares his crayons with his friend.": "Arjun avan friend kooda crayons share panraan.", "Sharing makes friends happy.": "Share panna friends happy-aa iruppaanga.", "Meera washes her hands before eating.": "Meera saapidradhukku munnaadi kai kazhuvuraa.", "Clean hands keep us healthy.": "Suththamaana kai nammala healthy-aa vaikkum.", "Kabir brushes his teeth every morning and night.": "Kabir dhinamum kaalaiyum raathiriyum brush panraan.", "Brushing keeps our teeth strong.": "Brush panna pal strong-aa irukkum.", "Anu eats all her vegetables.": "Anu ella kaaikariyum saapidraa.", "Vegetables help us grow strong.": "Kaaikari saapta naama strong-aa valaruvom.", "Dev goes to bed on time.": "Dev correct time-ukku thoonguraan.", "Sleeping on time helps us grow and feel happy.": "Time-ukku thoongina nalla valaruvom, happy-aa iruppom.", "Sara helps Grandma carry her bag.": "Sara Paatti bag thooka help panraa.", "Helping elders is kind.": "Periyavangalukku help panradhu nalla vishayam.", "Rohan puts his toys away after playing.": "Rohan vilaiyaadi mudichadhum toys-a eduthu vaikkiraan.", "Tidy rooms keep everyone safe and happy.": "Suththamaana room ellaraiyum safe-aa, happy-aa vaikkum.", "Aman puts the banana peel in the bin.": "Aman vaazhaipazha tholai dustbin-la podraan.", "Rubbish goes in the bin to keep places clean.": "Kuppaiya dustbin-la pottaa idam suththamaa irukkum.", "Lia covers her mouth when she sneezes.": "Thummum bodhu Lia vaaya moodraa.", "Covering our mouth stops germs from spreading.": "Vaaya moodina germs paravaadhu.", "Neel drinks water when he is thirsty.": "Thaagam eduthaa Neel thanni kudikkiraan.", "Water keeps our body healthy.": "Thanni nammala healthy-aa vaikkum.", "Zoya pats the puppy gently.": "Zoya naaikuttiya mella thadavuraa.", "We are always gentle with animals.": "Animals kitta eppavume mella, anbaa irukkanum.", "Vivek waits for his turn on the slide.": "Vivek slide-la avan turn-ukku wait panraan.", "Waiting for our turn is fair.": "Namma turn-ukku wait panradhu dhaan correct.", "Ishan holds Mummy’s hand when crossing the road.": "Road cross pannum bodhu Ishan Amma kaiya pudikkiraan.", "Holding hands keeps us safe on the road.": "Kaiya pudicha road-la safe-aa iruppom.", "Tara tells the truth, even about a mistake.": "Thappu panninaalum Tara unmaiya solraa.", "Telling the truth is brave and good.": "Unmai solradhu dhairiyamaana, nalla vishayam.", "Kiran eats his breakfast in the morning.": "Kiran kaalaiyila breakfast saapidraan.", "Breakfast gives us energy for the day.": "Breakfast naal muzhukka energy kudukkum.", "Maya says namaste to Grandpa.": "Maya Thaathaavukku vanakkam solraa.", "Greeting elders shows respect.": "Periyavangalukku vanakkam solradhu mariyaadhai.", "Sam says sorry when he bumps into his friend.": "Friend mela idichadhum Sam sorry solraan.", "Saying sorry helps fix a mistake.": "Sorry sonnaa thappu sari aagum.", "Ravi grabs a toy from his friend.": "Ravi friend kitta irundhu toy-a pudunguraan.", "Grabbing makes others sad. We ask nicely and wait.": "Pudungina mathavanga sad aaiduvaanga. Anbaa kettu wait pannuvom.", "Nisha throws her food away.": "Nisha saapaada thookki podraa.", "Food is precious. We eat what we need and do not waste it.": "Saapaadu romba mukkiyam. Thevaiyaana alavu saapiduvom, waste panna maattom.", "Aryan hits his friend.": "Aryan friend-a adikkiraan.", "Hitting hurts. We use kind words instead.": "Adichaa vali kudukkum. Anbaana vaarthai pesuvom.", "Diya throws a banana peel on the road.": "Diya vaazhaipazha tholai road-la podraa.", "Rubbish goes in the bin, not on the road.": "Kuppai dustbin-la dhaan poganum, road-la illa.", "Om watches TV very late at night.": "Om raathiri romba late varaikkum TV paakkuraan.", "Our body needs sleep. Bedtime is important.": "Namma body-ku thookkam venum. Bedtime romba mukkiyam.", "Kavya eats only sweets and skips her lunch.": "Kavya sweets mattum saapidraa, lunch saapida maatraa.", "Sweets are a small treat. We eat our food first.": "Sweets konjam dhaan. Mudhalla saapaadu saapiduvom.", "Aditya pulls the cat’s tail.": "Aditya poonaiyoda vaala izhukkiraan.", "Animals feel pain too. We are gentle with them.": "Animals-ukkum vali irukkum. Avanga kitta mella irukkanum.", "Ria shouts at Grandma.": "Ria Paatti mela kathuraa.", "We speak softly and kindly to elders.": "Periyavanga kitta mella, anbaa pesuvom.", "Tom goes to bed without brushing his teeth.": "Tom brush pannaama thoonga poraan.", "We brush our teeth before bed to keep them healthy.": "Pal healthy-aa irukka thoongaradhukku munnaadi brush pannuvom.", "Leela tells a lie.": "Leela poi solraa.", "Lies break trust. We always tell the truth.": "Poi sonnaa nambikkai pogum. Eppavume unmaiya solluvom.", "Jay keeps playing and will not come for dinner.": "Jay vilaiyaadikitte irukkaan, dinner-ukku vara maattaan.", "We eat on time, then we can play again.": "Time-ukku saapiduvom, apram thirumba vilaiyaadalaam.", "Asha never shares her toys.": "Asha avaloda toys-a yaarukkum share panna maatraa.", "Sharing is caring. Let friends play too.": "Sharing is caring. Friends-um vilaiyaadattum."}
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
  hi: {"What do we do first?": "Sabse pehle hum kya karte hain?", "What comes next in our day?": "Din mein aage kya aata hai?", "Not yet!": "Abhi nahi!", "Eat on time and sleep on time, and you will grow big and strong!": "Time pe khaao, time pe so jaao, aur bade aur strong bano!", "Wake up": "Utho", "Brush teeth": "Brush karo", "Have a bath": "Nahao", "Eat breakfast": "Breakfast karo", "Go to school": "School jao", "Eat lunch": "Lunch karo", "Have a nap": "Thodi der so jao", "Play outside": "Bahar khelo", "Eat dinner": "Dinner karo", "Go to sleep": "So jao"},
  ta: {"What do we do first?": "Mudhalla enna pannuvom?", "What comes next in our day?": "Adutha enna pannuvom?", "Not yet!": "Innum illa!", "Eat on time and sleep on time, and you will grow big and strong!": "Time-ukku saapidu, time-ukku thoongu, appo dhaan periya strong-aa valaruva!", "Wake up": "Ezhundhiru", "Brush teeth": "Brush pannu", "Have a bath": "Kuli", "Eat breakfast": "Breakfast saapidu", "Go to school": "School-ukku po", "Eat lunch": "Lunch saapidu", "Have a nap": "Konja neram thoongu", "Play outside": "Veliya vilaiyaadu", "Eat dinner": "Dinner saapidu", "Go to sleep": "Thoongu"}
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
  hi: {"It's breakfast time!": "Breakfast ka time ho gaya!", "It's lunch time!": "Lunch ka time ho gaya!", "It's dinner time!": "Dinner ka time ho gaya!", "Let's go and eat our food. Then we can play again.": "Chalo, khaana kha lete hain. Phir dobara khelenge.", "It's bedtime!": "Sone ka time ho gaya!", "Time to sleep. Good night! Sweet dreams!": "Ab so jaate hain. Good night! Sweet dreams!"},
  ta: {"It's breakfast time!": "Breakfast time aachu!", "It's lunch time!": "Lunch time aachu!", "It's dinner time!": "Dinner time aachu!", "Let's go and eat our food. Then we can play again.": "Vaa, saapidalaam. Apram thirumba vilaiyaadalaam.", "It's bedtime!": "Thoongura time aachu!", "Time to sleep. Good night! Sweet dreams!": "Thoongalaam vaa. Good night! Sweet dreams!"}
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

setTimeout(checkRemind, 2500);   // hole.js, the last game file, starts the app
}
