/* Tiny Flyers: toddler games that work offline. Plain script, no build step.
   This file: shared helpers, voice and languages, settings, the first six games, offline saving.
   play.js, brain.js and life.js add more games through window.TF, then play.js... the last file calls TF.boot(). */
{
const D = window.TF_DATA, LANG = window.TF_LANG || {names: {}, words: {}};
const SHELL = self.TF_SHELL || [], ASSETS = self.TF_ASSETS || [], ABYTES = self.TF_ASSET_BYTES || 0;
const CACHE = 'tf-v7';                      // keep in step with sw.js
const KEY = 'tinyflyers.v1', SEENKEY = 'tinyflyers.seen.v1';
const $ = id => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const lc = s => s.toLowerCase();
const load = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* ---------- pictures ---------- */
const code = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
const imgTag = e => `<img src="img/${code(e)}.svg" alt="" draggable="false" data-e="${e}">`;
// If a picture file is missing (say, offline before it was saved), show the device's own emoji instead.
document.addEventListener('error', ev => {
  const t = ev.target;
  if (t && t.tagName === 'IMG' && t.dataset.e) { const s = document.createElement('span'); s.className = 'emo'; s.textContent = t.dataset.e; t.replaceWith(s); }
}, true);
const shade = (hex, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.substr(i, 2), 16) * f).toString(16).padStart(2, '0')).join('');
let clipN = 0;
const solid = (inner, c) => {
  const id = 'cp' + (++clipN), dk = shade(c, .72), top = c === '#ffffff' ? '#d9d3e6' : c;
  return `<svg viewBox="0 0 200 212" aria-hidden="true"><defs><clipPath id="${id}">${inner}</clipPath></defs>` +
    `<g transform="translate(0 11)" fill="${dk}" stroke="${dk}" stroke-width="8" stroke-linejoin="round">${inner}</g>` +
    `<g fill="${c}" stroke="${top}" stroke-width="8" stroke-linejoin="round">${inner}</g>` +
    `<g clip-path="url(#${id})"><ellipse cx="62" cy="50" rx="74" ry="46" fill="#fff" opacity=".3"/></g></svg>`;
};
const starPts = Array.from({length: 10}, (_, i) => {
  const a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? 38 : 88;
  return (100 + r * Math.cos(a)).toFixed(1) + ',' + (110 + r * Math.sin(a)).toFixed(1);
}).join(' ');
const SHAPES = {
  circle: ['<circle cx="100" cy="100" r="80"/>', '#1e88e5'],
  square: ['<rect x="28" y="28" width="144" height="144" rx="12"/>', '#e53935'],
  triangle: ['<path d="M100 28 176 166H24Z"/>', '#43a047'],
  star: [`<polygon points="${starPts}"/>`, '#fdd835'],
  heart: ['<path d="M100 176C40 134 14 100 24 66 34 32 80 26 100 62 120 26 166 32 176 66 186 100 160 134 100 176Z"/>', '#ec407a'],
  rectangle: ['<rect x="16" y="56" width="168" height="92" rx="10"/>', '#fb8c00'],
  oval: ['<ellipse cx="100" cy="100" rx="86" ry="60"/>', '#8e24aa'],
  diamond: ['<path d="M100 16 180 100 100 184 20 100Z"/>', '#00acc1']
};
const BLOB = '<path d="M104 20c26 0 34 20 54 26s34 14 34 38-14 28-10 48 4 40-20 46-34-4-56 2-36 12-56 0-16-34-26-52S8 92 20 70s26-22 34-34 26-16 50-16Z"/>';
const ITEMS = [], BY = {}, SETS = {};
for (const s of D.sets) {
  SETS[s.id] = s;
  for (const [p, name, say] of s.items) { const it = {id: s.id + ':' + name, set: s.id, kind: s.kind || 'emoji', p, name, say}; ITEMS.push(it); BY[it.id] = it; }
}
const art = it => it.kind === 'colour' ? solid(BLOB, it.p) : it.kind === 'shape' ? solid(...SHAPES[it.p]) : imgTag(it.p);
const plural = it => it.kind === 'emoji' && /s$/.test(it.name) && !['Bus', 'Glasses', 'Maracas'].includes(it.name) && it.set !== 'sea';

/* ---------- saved state ---------- */
const S = {sets: D.sets.map(s => s.id), ask: true, sfx: true, mute: false, voices: {}, rate: .85, cs: 'title', nc: 'auto', mp: 'auto', cmax: 5, lang: 'en', lv: {}, vol: .6, loud: false, zoom: false, sbreak: 3};
let leaving = false, touched = false, traps = 0;   // see "staying in the app" below
const st = {stars: 0};
let view = 'home', bgI = Math.floor(Math.random() * 8), busy = false, round = 0;
let SEEN = load(SEENKEY) || {};
function save() { store(KEY, {S, stars: st.stars}); }
// Pick something the child hasn't seen yet, at random; when every one has been seen, start a fresh round.
function pickNext(game, ids) {
  if (!ids.length) return null;
  const pool = new Set(ids), seen = (SEEN[game] || []).filter(id => pool.has(id));
  let left = ids.filter(id => !seen.includes(id));
  if (!left.length) { const last = seen[seen.length - 1]; seen.length = 0; left = ids.length > 1 ? ids.filter(id => id !== last) : ids.slice(); }
  const id = left[Math.floor(Math.random() * left.length)];
  seen.push(id); SEEN[game] = seen; store(SEENKEY, SEEN);
  return id;
}
const drawFrom = (game, p) => BY[pickNext(game, p.map(i => i.id))];
const LEVELS = ['Toddler (2–3)', 'Pre-KG (3–4)', 'LKG (4–5)', 'UKG (5–6)', '1st std', '2nd std'];
const level = g => Math.min(LEVELS.length, Math.max(1, (S.lv && S.lv[g]) || 1));
const setLevel = (g, n) => { S.lv = S.lv || {}; S.lv[g] = n; save(); };

/* ---------- languages and voice ---------- */
const WORDS = {hi: {...(LANG.words.hi || {})}, ta: {...(LANG.words.ta || {})}};
const NAMES = LANG.names || {};
for (const lg of ['hi', 'ta']) for (const t of ['{X}!', '{X}', '{x}', '{n}', '{n}!']) WORDS[lg][t] = t;
const LNAME = {en: 'English', hi: 'Hinglish', ta: 'Tanglish'};
function addWords(d) { for (const lg in d) Object.assign(WORDS[lg] = WORDS[lg] || {}, d[lg]); }
function addNames(d) { for (const lg in d) for (const set in d[lg]) { NAMES[lg] = NAMES[lg] || {}; NAMES[lg][set] = Object.assign(NAMES[lg][set] || {}, d[lg][set]); } }
const vlang = v => (v.lang || '').toLowerCase().replace('_', '-');
const isEN = v => vlang(v).split('-')[0] === 'en', isIN = v => vlang(v) === 'en-in';
// Hinglish and Tanglish are written in English letters, so an Indian English voice reads them best; a Hindi or Tamil voice comes next.
const voicesFor = lg => !synth ? [] : synth.getVoices().filter(lg === 'en' ? isEN : v => isIN(v) || vlang(v).split('-')[0] === lg);
function bestVoice(lg) {
  if (!synth) return null;
  const all = synth.getVoices(), want = (S.voices || {})[lg];
  if (want) { const v = all.find(v => v.voiceURI === want); if (v) return v; }
  if (lg === 'en') {
    const vs = all.filter(isEN); if (!vs.length) return null;
    const pref = (navigator.language || 'en').toLowerCase(), same = v => vlang(v) === pref;
    // On-device voices first: they keep working in aeroplane mode.
    return vs.find(v => v.localService && same(v)) || vs.find(v => v.localService) || vs.find(same) || vs[0];
  }
  const ind = voicesFor(lg), local = ind.filter(v => v.localService);
  const pick = list => list.find(isIN) || list[0];
  // Offline, a voice that needs the internet stays silent, so an ordinary on-device English voice is better than none.
  return pick(local) || (navigator.onLine !== false && pick(ind)) || bestVoice('en') || pick(ind) || null;
}
const talkLang = () => S.lang;
function nameIn(it, lg, lower) {
  if (lg !== 'en') { const n = NAMES[lg] && NAMES[lg][it.set] && NAMES[lg][it.set][it.name]; if (n) return lower ? lc(n) : n; }
  return lower ? lc(it.name) : it.name;
}
// A spoken part is a line ('What is this?'), a line with blanks (['You found the {x}!', {x: item}]),
// or {fun: item} for a picture's fun line. Gives the text in that language, or null if it has no translation.
function Lx(part, lg) {
  if (part == null || part === '') return '';
  if (typeof part === 'object' && !Array.isArray(part)) {
    const f = part.fun && part.fun.say; if (!f) return '';
    return lg === 'en' ? f : ((WORDS[lg] || {})[f] || f);          // mixed languages keep the English line when there is no mixed one
  }
  let tpl = part, v = {};
  if (Array.isArray(part)) [tpl, v = {}] = part;
  const s = lg === 'en' ? tpl : (WORDS[lg] || {})[tpl];
  if (s == null) return null;
  return s.replace(/\{(\w)\}/g, (_, k) => { const x = v[k.toLowerCase()]; return x == null ? '' : typeof x === 'object' ? nameIn(x, lg, k === k.toLowerCase()) : String(x); });
}
const L = (part, lg = S.lang) => { const t = Lx(part, lg); return t == null ? Lx(part, 'en') : t; };   // for text on screen
function say(parts, o = {}) {
  if (!synth || S.mute) return Promise.resolve();
  try {
    synth.cancel();
    const lg = talkLang(); let last = null;
    for (const part of parts) {
      let t = Lx(part, lg);
      if (t == null) t = Lx(part, 'en');
      if (!t) continue;
      const u = new SpeechSynthesisUtterance(t), v = bestVoice(lg);
      u.rate = S.rate * (o.rate || 1); u.pitch = o.pitch ?? 1.15; u.volume = vol();
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = lg === 'en' ? 'en' : 'en-IN';
      synth.speak(u); last = u;
    }
    if (!last) return Promise.resolve();
    return new Promise(res => { let done = false; const fin = () => { if (!done) { done = true; res(); } }; last.onend = fin; last.onerror = fin; setTimeout(fin, 12000); });
  } catch (e) { return Promise.resolve(); }
}
let ac, master;
// Volume: everything goes through one level, capped at 70% unless a grown-up unlocks more in settings.
const SAFE = .7;
const vol = () => Math.max(0, Math.min(S.loud ? 1 : SAFE, S.vol ?? .6));
function out() { if (!master) { master = ac.createGain(); master.connect(ac.destination); } master.gain.value = vol(); return master; }
function tone(freqs, dur = .22, vol = .1) {
  if (S.mute || !S.sfx) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime;
    freqs.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), s = t + i * .08;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, s);
      g.gain.exponentialRampToValueAtTime(vol, s + .02);
      g.gain.exponentialRampToValueAtTime(.0001, s + dur);
      o.connect(g); g.connect(out()); o.start(s); o.stop(s + dur + .05);
    });
  } catch (e) {}
}
function unlock() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} }

/* ---------- shared bits ---------- */
const fx = $('fx');
const LIGHT = ['#ffc800','#1ab4ff','#ff8a1f','#ff5fa2','#9b6bff','#2ee59d','#ff5a4e','#4f8bff'];
const DARK  = ['#4a3a08','#0d3b57','#5a2a0a','#5c1d3c','#33246b','#0e4a36','#5c1e1a','#1b2f66'];
const CONF  = ['#ff4d6d','#ffb400','#3a86ff','#2ec27e','#9b5de5','#ff7f11'];
function paint() { const g = $('game'); g.style.setProperty('--c', LIGHT[bgI % LIGHT.length]); g.style.setProperty('--d', DARK[bgI % DARK.length]); }
function burst(el, big) {
  if (RM.matches || !el) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .42;
  for (let i = 0, n = big ? 34 : 16; i < n; i++) {
    const p = document.createElement('i'), a = Math.random() * Math.PI * 2, d = Math.max(r.width, 120) * (.35 + Math.random() * (big ? .9 : .45));
    p.className = 'p' + (i % 3 === 0 ? ' s' : '');
    p.style.cssText = `left:${cx}px;top:${cy}px;--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px;--r:${Math.round(Math.random() * 540)}deg;background:${CONF[i % CONF.length]}`;
    p.addEventListener('animationend', () => p.remove());
    fx.appendChild(p);
  }
}
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
let tt;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 1900); }
function addStar(el) {
  st.stars++; $('starN').textContent = st.stars; replay($('starsBox'), 'bump');
  const big = st.stars % 10 === 0;
  burst(el, big); tone(big ? [660, 880, 1100, 1320] : [660, 880, 1320]);
  if (big) toast(st.stars + ' ⭐');
  save();
}
/* cheers: a random praise word, said aloud and shown big, with confetti for the big wins */
const PRAISE = ['Good job!', 'Great work!', 'Awesome!', 'Well done!', 'Super!', 'Brilliant!', 'Fantastic!', 'Amazing!', 'Wow!', 'You did it!', 'Excellent!', 'Hooray!'];
let lastPraise = '', cheerT;
function praise() { let p; do p = PRAISE[Math.floor(Math.random() * PRAISE.length)]; while (p === lastPraise); return (lastPraise = p); }
function banner(text, ms = 1500) {
  const c = $('cheer'); c.textContent = L(text); c.hidden = false; replay(c, 'show');
  clearTimeout(cheerT); cheerT = setTimeout(() => { c.hidden = true; }, ms);
}
function confetti() {
  if (RM.matches) return;
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i');
    c.className = 'cf' + (i % 4 === 0 ? ' s' : i % 3 === 0 ? ' o' : '');
    c.style.cssText = `left:${Math.random() * 100}%;background:${CONF[i % CONF.length]};--t:${(2 + Math.random() * 1.4).toFixed(2)}s;--dl:${(Math.random() * .5).toFixed(2)}s;--dx:${Math.round(Math.random() * 160 - 80)}px;--r:${Math.round(Math.random() * 900 - 450)}deg`;
    c.addEventListener('animationend', () => c.remove());
    fx.appendChild(c);
  }
}
// speak: parts to say with the praise; after: say them before the praise; big: confetti rain
function cheer(el, o = {}) {
  const p = o.text || praise();
  banner(p);
  if (o.big) { confetti(); tone([523, 659, 784, 1047], .3, .1); }
  if (o.speak !== false) say(o.after ? [...(o.speak || []), p] : [p, ...(o.speak || [])]);
  return p;
}
function pool(min, ok = () => true) {      // pictures from the sets the grown-up picked, or from everything if too few
  let p = ITEMS.filter(i => S.sets.includes(i.set) && ok(i));
  if (p.length < min) p = ITEMS.filter(ok);
  return p;
}
function distractors(t, p, k, hard) {       // easy: other sets first; hard: look-alikes from the same set first
  const other = shuffle(p.filter(i => i.id !== t.id && i.set !== t.set)), same = shuffle(p.filter(i => i.id !== t.id && i.set === t.set));
  return (hard ? same.concat(other) : other.concat(same)).slice(0, k);
}
const tileHTML = (it, i, extra = '') => `<button class="ch enter" data-id="${esc(it.id)}" style="--i:${i}${extra}" aria-label="${esc(it.name)}"><span class="art">${art(it)}</span></button>`;
function fit(area, grid, n, cap = 300) {    // biggest square tiles that fit the space
  const W = area.clientWidth, H = area.clientHeight; if (!W || !H || !n) return;
  const g = Math.round(Math.max(10, Math.min(W, H) * .04));
  let best = 0, cols = 1;
  for (let c = n; c >= 1; c--) {
    const r = Math.ceil(n / c), s = Math.min(cap, (W - g * (c - 1)) / c, (H - g * (r - 1) - 10) / r);
    if (s > best) { best = s; cols = c; }
  }
  grid.style.setProperty('--ts', Math.floor(best) + 'px'); grid.style.setProperty('--cols', cols); grid.style.setProperty('--g', g + 'px');
}
function afterWin(next, ms = 1900) {        // a short pause to enjoy it, then a new round
  const my = round;
  (async () => {
    await wait(ms);
    for (let i = 0; i < 20 && synth && synth.speaking; i++) await wait(200);
    if (my === round) { bgI++; paint(); next(true); }
  })();
}
// Difficulty grows after 3 right answers in a row and eases off after 2 misses on one question.
function onWin(o, lv) { o.streak++; if (o.streak % 3 === 0 && o.li < lv.length - 1) o.li++; }
function onMiss(o) { o.streak = 0; o.miss++; if (o.miss === 2 && o.li > 0) o.li--; }
const LV2 = [2, 3, 4], LV3 = [3, 4, 6], LVP = [2, 3, 4, 6];
document.addEventListener('animationend', e => { if (e.target.classList && e.target.classList.contains('ch')) e.target.classList.remove('enter', 'no', 'yay'); });
function wrong(b) { replay(b, 'no'); b.classList.add('dim'); b.disabled = true; tone([300, 250], .18, .07); }
const fun = it => ({fun: it});

/* ---------- game: picture cards ---------- */
const card = $('card'), pic = $('pic'), lab = $('lab');
const C = {hist: [], pos: -1, rev: false};
const cardIds = () => pool(1).map(i => i.id);
const curC = () => BY[C.hist[C.pos]];
const caseOf = n => S.cs === 'upper' ? n.toUpperCase() : S.cs === 'lower' ? n.toLowerCase() : n;
const LATIN = /^[\x20-\x7e\u00c0-\u024f]+$/;
function wordHTML(it) {
  const native = S.lang !== 'en' ? nameIn(it, S.lang) : null, name = caseOf(native && native !== it.name ? native : it.name);
  let w, n = [...name].length, k = S.cs === 'upper' ? .72 : .6;
  if (LATIN.test(name)) { let i = 0; w = name.split(' ').map(wd => `<span class="wd">${[...wd].map(ch => `<b style="--i:${i++}">${esc(ch)}</b>`).join('')}</span>`).join(''); }
  else { w = `<span class="wd"><b style="--i:0" class="whole">${esc(name)}</b></span>`; n = Math.max(3, n * .8); k = .62; }
  const sub = native && native !== it.name ? it.name : it.say;
  return `<span class="word" style="--n:${n};--k:${k}">${w}</span>` + (sub ? `<span class="say">${esc(sub)}</span>` : '');
}
function drawC() {
  const it = curC(); if (!it) return;
  paint();
  pic.innerHTML = `<span class="fig">${art(it)}</span>`;
  labC();
}
function labC() {
  const it = curC(); if (!it) return;
  lab.innerHTML = C.rev ? wordHTML(it) : `<span class="ask"><i>?</i>${esc(L('What is this?'))}</span>`;
  card.setAttribute('aria-label', C.rev ? it.name : 'What is this? Tap to find out');
}
const sayC = it => say([['{X}!', {x: it}], fun(it)]);
function reveal() {
  const it = curC(); if (!it || busy) return;
  replay(pic, 'pop');
  if (!C.rev) { C.rev = true; labC(); addStar(card); cheer(card, {speak: [['{X}!', {x: it}], fun(it)], after: true}); return; }
  sayC(it);
}
function stepC(dir) {                       // forward picks an unseen picture; back walks the history
  if (dir > 0) { if (C.pos < C.hist.length - 1) C.pos++; else { C.hist.push(pickNext('cards', cardIds())); if (C.hist.length > 60) C.hist.shift(); C.pos = C.hist.length - 1; } }
  else C.pos--;
}
function goC(dir) {
  if (busy) return;
  if (dir < 0 && C.pos <= 0) { replay(card, 'no'); return; }
  stepC(dir); C.rev = false; bgI++;
  if (S.ask) say(['What is this?']); else if (synth) synth.cancel();
  tone([dir > 0 ? 520 : 440], .14, .06);
  if (RM.matches) { drawC(); return; }
  busy = true;
  card.classList.remove('in-r', 'in-l');
  card.classList.add(dir > 0 ? 'out-l' : 'out-r');
  setTimeout(() => { drawC(); card.classList.remove('out-l', 'out-r'); replay(card, dir > 0 ? 'in-r' : 'in-l'); busy = false; }, 170);
}
let down = null;
card.addEventListener('pointerdown', e => { down = {x: e.clientX, y: e.clientY}; });
card.addEventListener('pointerup', e => {
  if (!down) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) goC(dx < 0 ? 1 : -1);
  else if (Math.hypot(dx, dy) < 24) reveal();
});
card.addEventListener('pointercancel', () => { down = null; });
card.addEventListener('click', e => { if (e.detail === 0) reveal(); });

/* ---------- game: shadow match ---------- */
const H = {li: 0, streak: 0, miss: 0, target: '', done: false}, sp = $('sp'), shG = $('choices');
function newShadow(speak) {
  paint();
  const p = pool(6, i => i.kind !== 'colour'), t = drawFrom('shadow', p);
  const n = Math.min(S.nc === 'auto' ? LV2[H.li] : +S.nc, p.length);
  H.target = t.id; H.miss = 0; H.done = false;
  sp.classList.remove('got');
  sp.innerHTML = `<span class="art sil">${art(t)}</span>`;
  sp.setAttribute('aria-label', 'A shadow. Who is hiding?');
  shG.innerHTML = shuffle([t, ...distractors(t, p, n - 1, H.li > 1)]).map((it, i) => tileHTML(it, i)).join('');
  fit($('cA'), shG, n);
  if (speak && S.ask) say(['Who is hiding?']);
}
shG.addEventListener('click', e => {
  const b = e.target.closest('.ch'); if (!b || H.done || b.classList.contains('dim')) return;
  const it = BY[b.dataset.id];
  b.classList.remove('enter');
  if (it.id !== H.target) { wrong(b); onMiss(H); say(['Try again!']); return; }
  H.done = true; onWin(H, LV2);
  const my = round, a = sp.querySelector('.art').getBoundingClientRect(), r = b.getBoundingClientRect();
  if (!RM.matches) b.style.transform = `translate(${a.left + a.width / 2 - r.left - r.width / 2}px,${a.top + a.height / 2 - r.top - r.height / 2}px) scale(${a.width / (r.width * .74)})`;
  setTimeout(() => {
    if (my !== round) return;
    b.classList.add('gone');
    sp.innerHTML = `<span class="art">${art(it)}</span>`;
    sp.classList.add('got'); sp.setAttribute('aria-label', it.name);
    addStar(sp); cheer(sp, {speak: [['{X}!', {x: it}], fun(it)]});
  }, RM.matches ? 0 : 430);
  afterWin(newShadow, 2000);
});

/* ---------- game: find it (listening) ---------- */
// Each round asks for one kind of answer, and the question names it: a colour, a shape, or a thing from one set.
const groupOf = it => it.kind === 'colour' ? 'colours' : it.kind === 'shape' ? 'shapes' : 'things';
const setName = id => (SETS[id] || {}).name || '';
const askLine = t => (SETS[t.set] || {}).ask || 'Find the thing.';
const thatIs = it => it.kind === 'colour' ? ["That's {x}.", {x: it}] : plural(it) ? ['Those are the {x}.', {x: it}] : ["That's the {x}.", {x: it}];
const F = {li: 0, streak: 0, miss: 0, target: '', done: false, order: []}, fG = $('findG');
function findPrompt(t, msg) {
  const q = msg ? esc(L(msg)) + ' ' : esc(L(askLine(t)).replace(/[.।]\s*$/, '')) + ': ';
  $('findP').innerHTML = `<span class="pk">${esc(setName(t.set))}</span><span>${q}<b>${esc(nameIn(t, S.lang, true))}</b></span>`;
}
function newFind(speak) {
  paint();
  const all = pool(6);
  const groups = ['colours', 'shapes', 'things'].filter(g => all.some(i => groupOf(i) === g));
  F.order = F.order.filter(g => groups.includes(g));
  if (!F.order.length) F.order = shuffle(groups.slice());
  const g = F.order.shift();
  const inGroup = all.filter(i => groupOf(i) === g), t = drawFrom('find:' + g, inGroup);
  const same = shuffle(inGroup.filter(i => i.set === t.set && i.id !== t.id));
  const n = Math.min(S.nc === 'auto' ? LV2[F.li] : +S.nc, same.length + 1);
  F.target = t.id; F.miss = 0; F.done = false;
  findPrompt(t);
  fG.innerHTML = shuffle([t, ...same.slice(0, n - 1)]).map((it, i) => tileHTML(it, i)).join('');
  fit($('findA'), fG, n);
  if (speak) say([askLine(t), ['{X}!', {x: t}]]);       // the question is the game, so it is always asked
}
fG.addEventListener('click', e => {
  const b = e.target.closest('.ch'); if (!b || F.done || b.classList.contains('dim')) return;
  const it = BY[b.dataset.id], t = BY[F.target];
  b.classList.remove('enter');
  if (it.id !== t.id) { wrong(b); onMiss(F); say([thatIs(it), askLine(t), ['{X}!', {x: t}]]); return; }
  F.done = true; onWin(F, LV2);
  b.classList.add('hit'); replay(b, 'yay');
  for (const o of fG.children) if (o !== b) o.classList.add('dim');
  findPrompt(t, 'Yes!');
  addStar(b); cheer(b, {speak: [['{X}!', {x: t}], fun(t)]});
  afterWin(newFind);
});

/* ---------- game: odd one out (spotting) ---------- */
const O = {li: 0, streak: 0, miss: 0, odd: '', done: false}, oG = $('oddG');
function newOdd(speak) {
  paint();
  const p = pool(6), a = drawFrom('odd', p), n = LV3[O.li];
  const b = distractors(a, p, 1, O.li > 0)[0];
  const pos = Math.floor(Math.random() * n);
  O.odd = b.id; O.miss = 0; O.done = false;
  $('oddP').textContent = L('Which one is different?');
  oG.innerHTML = Array.from({length: n}, (_, i) => tileHTML(i === pos ? b : a, i)).join('');
  fit($('oddA'), oG, n);
  if (speak && S.ask) say(['Which one is different?']);
}
oG.addEventListener('click', e => {
  const b = e.target.closest('.ch'); if (!b || O.done || b.classList.contains('dim')) return;
  b.classList.remove('enter');
  if (b.dataset.id !== O.odd) { wrong(b); onMiss(O); say(['Look again!']); return; }
  const it = BY[O.odd];
  O.done = true; onWin(O, LV3);
  b.classList.add('hit'); replay(b, 'yay');
  $('oddP').textContent = L(['You found the {x}!', {x: it}]);
  addStar(b); cheer(b, {speak: [['You found the {x}!', {x: it}]]});
  afterWin(newOdd);
});

/* ---------- game: memory pairs ---------- */
const M = {li: 0, cards: [], open: [], got: 0, lock: false}, mG = $('pairsG');
const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.4.9-4.7 4.5 1.1 6.4L12 17.3l-5.7 3 1.1-6.4-4.7-4.5 6.4-.9z" fill="#fff"/></svg>';
function newPairs(speak) {
  paint();
  const p = pool(6), k = Math.min(S.mp === 'auto' ? LVP[M.li] : +S.mp, p.length);
  const picks = [];
  while (picks.length < k) { const it = drawFrom('pairs', p.filter(i => !picks.includes(i))); if (!it) break; picks.push(it); }
  M.cards = shuffle([...picks, ...picks].map(i => i.id)); M.open = []; M.got = 0; M.lock = false;
  $('pairsP').textContent = L('Find the pairs!');
  mG.innerHTML = M.cards.map((id, i) => `<button class="ch mc enter" data-i="${i}" data-id="${esc(id)}" style="--i:${i}" aria-label="Card ${i + 1}, face down"><span class="flip"><span class="face back">${BACK}</span><span class="face front"><span class="art">${art(BY[id])}</span></span></span></button>`).join('');
  fit($('pairsA'), mG, M.cards.length, 260);
  if (speak && S.ask) say(['Find the pairs!']);
}
mG.addEventListener('click', e => {
  const b = e.target.closest('.mc'); if (!b || M.lock || b.classList.contains('open')) return;
  const it = BY[b.dataset.id];
  b.classList.remove('enter'); b.classList.add('open'); b.setAttribute('aria-label', it.name);
  tone([520 + M.open.length * 140], .12, .06);
  M.open.push(b);
  if (M.open.length < 2) { say([['{X}', {x: it}]]); return; }
  const [x, y] = M.open, my = round; M.open = []; M.lock = true;
  if (x.dataset.id === y.dataset.id) {
    say([['{X}!', {x: it}], 'A pair!']);
    setTimeout(() => {
      if (my !== round) return;
      x.classList.add('got'); y.classList.add('got'); M.got++; M.lock = false;
      addStar(y);
      if (M.got * 2 === M.cards.length) {
        $('pairsP').textContent = L('You found them all!');
        cheer(mG, {big: true, speak: ['You found them all!']});
        if (S.mp === 'auto' && M.li < LVP.length - 1) M.li++;
        afterWin(newPairs, 2200);
      }
    }, 450);
  } else {
    say([['{X}', {x: it}]]);
    setTimeout(() => {
      if (my !== round) return;
      for (const c of [x, y]) { c.classList.remove('open'); c.setAttribute('aria-label', 'Card, face down'); }
      tone([330], .14, .05); M.lock = false;
    }, 1200);
  }
});

/* ---------- game: count with me ---------- */
const NUM = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const K = {n: 0, c: 0, last: 0, done: false}, kG = $('countG');
function newCount(speak) {
  paint();
  const p = pool(4, i => i.kind !== 'colour'), it = drawFrom('count', p), max = +S.cmax || 5;
  let n = 1 + Math.floor(Math.random() * max);
  if (n === K.last && max > 1) n = n % max + 1;
  K.last = n; K.n = n; K.c = 0; K.done = false;
  $('countN').textContent = '0'; $('countT').textContent = 'Tap each one to count';
  kG.innerHTML = Array.from({length: n}, (_, i) => tileHTML(it, i, `;--rot:${(Math.random() * 16 - 8).toFixed(1)}deg`)).join('');
  fit($('countA'), kG, n, 260);
  if (speak && S.ask) say(["Let's count!"]);
}
kG.addEventListener('click', e => {
  const b = e.target.closest('.ch'); if (!b || K.done || b.classList.contains('done')) return;
  K.c++;
  b.classList.remove('enter'); b.classList.add('done'); b.dataset.n = K.c; replay(b, 'yay');
  $('countN').textContent = K.c; replay($('countN'), 'bump');
  tone([392 + K.c * 50], .16, .08);
  if (K.c < K.n) { say([['{n}', {n: K.c}]]); return; }
  K.done = true;
  $('countT').textContent = S.lang === 'en' ? `You counted ${lc(NUM[K.n - 1])}!` : L(['You counted {n}!', {n: K.n}]);
  addStar($('countN')); cheer($('countN'), {speak: [['{n}!', {n: K.n}]], after: true});
  afterWin(newCount, 2000);
});

/* ---------- views ---------- */
const GAMES = {
  cards: {t: 'Picture cards', m: 'cardsM',
    start: s => { if (C.pos < 0) stepC(1); C.rev = false; drawC(); if (s && S.ask) say(['What is this?']); },
    hear: () => { const it = curC(); if (it) C.rev ? sayC(it) : say(['What is this?']); },
    key: e => {
      if (e.key === 'ArrowRight') goC(1);
      else if (e.key === 'ArrowLeft') goC(-1);
      else if ((e.key === ' ' || e.key === 'Enter') && e.target === document.body) { e.preventDefault(); reveal(); }
    }},
  shadows: {t: 'Shadow match', m: 'shadowM', start: newShadow, fit: () => fit($('cA'), shG, shG.children.length),
    hear: () => { const t = BY[H.target]; if (t) H.done ? say([['{X}!', {x: t}], fun(t)]) : say(['Who is hiding?']); }},
  find: {t: 'Find it', m: 'findM', start: newFind, fit: () => fit($('findA'), fG, fG.children.length),
    hear: () => { const t = BY[F.target]; if (t) say(F.done ? [['{X}!', {x: t}], fun(t)] : [askLine(t), ['{X}!', {x: t}]]); }},
  odd: {t: 'Odd one out', m: 'oddM', start: newOdd, fit: () => fit($('oddA'), oG, oG.children.length),
    hear: () => say([O.done ? ['You found the {x}!', {x: BY[O.odd]}] : 'Which one is different?'])},
  pairs: {t: 'Memory pairs', m: 'pairsM', start: newPairs, fit: () => fit($('pairsA'), mG, mG.children.length, 260),
    hear: () => say(['Find the pairs!'])},
  count: {t: 'Count with me', m: 'countM', start: newCount, fit: () => fit($('countA'), kG, kG.children.length, 260),
    hear: () => say(K.done ? [['You counted {n}!', {n: K.n}]] : K.c ? [['{n}', {n: K.c}]] : ["Let's count!"])}
};
function show(v, speak) {
  if (!GAMES[v]) v = 'home';
  const prev = GAMES[view]; if (prev && prev.stop) prev.stop();
  view = v; round++;
  if (synth) synth.cancel();
  $('home').hidden = v !== 'home';
  $('game').hidden = v === 'home';
  if (v === 'home') { if (updated) { leaving = true; location.reload(); return; } offlineCheck(); return; }
  const g = GAMES[v];
  $('gTitle').textContent = g.t;
  for (const k in GAMES) { const m = $(GAMES[k].m); if (m) m.hidden = k !== v; }
  $('backB').hidden = v !== 'cards';
  $('gf').hidden = !!g.noFooter;
  $('nextB').setAttribute('aria-label', v === 'cards' ? 'Next picture' : 'Next one');
  $('starN').textContent = st.stars;
  bgI++; paint();
  g.start(speak);
}
const roG = new ResizeObserver(() => { const g = GAMES[view]; if (g && g.fit) g.fit(); });
for (const id of ['cA', 'findA', 'oddA', 'pairsA', 'countA']) roG.observe($(id));
document.addEventListener('click', e => {
  const t = e.target.closest('[data-go]'); if (!t) return;
  unlock();
  const v = t.dataset.go;
  if (location.hash !== '#' + v) history.replaceState(history.state, '', '#' + v);   // the address shows the game; the back button is handled below
  show(v, true);
});
addEventListener('hashchange', () => { if (location.hash.slice(1) !== view && !(view === 'home' && !location.hash)) show(location.hash.slice(1), false); });
$('homeB').addEventListener('click', () => {
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  show('home');
});
$('nextB').addEventListener('click', () => {
  if (view === 'cards') { goC(1); return; }
  const g = GAMES[view]; if (!g) return;
  if (g.next) { g.next(); return; }
  if (g.stop) g.stop();
  round++; bgI++; tone([520], .14, .06);
  g.start(true);
});
$('backB').addEventListener('click', () => goC(-1));
$('hearB').addEventListener('click', () => { const g = GAMES[view]; if (g && g.hear) g.hear(); });
document.addEventListener('keydown', e => {
  if (!$('set').hidden) { if (e.key === 'Escape') closeSet(); return; }
  const g = GAMES[view]; if (g && g.key) g.key(e);
});

/* ---------- header buttons ---------- */
function drawMute() {
  $('wav').toggleAttribute('hidden', S.mute); $('mx').toggleAttribute('hidden', !S.mute);
  $('muteB').setAttribute('aria-label', S.mute ? 'Turn sound on' : 'Turn sound off');
}
$('muteB').addEventListener('click', () => { S.mute = !S.mute; drawMute(); save(); if (S.mute && synth) synth.cancel(); toast(S.mute ? 'Sound off' : 'Sound on'); });
if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled) || matchMedia('(display-mode: standalone)').matches) $('fsB').hidden = true;
$('fsB').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else await (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement);
  } catch (e) { toast('Full screen isn’t available here'); }
});
// grown-up button: press and hold, so a toddler's tap doesn't open it
function holdButton(el, done, hint = 'Grown-ups: press and hold') {
  let hold = null;
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('hold'); hold = setTimeout(() => { hold = null; el.classList.remove('hold'); done(); }, 800); });
  for (const t of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(t, () => { if (!hold) return; clearTimeout(hold); hold = null; el.classList.remove('hold'); toast(hint); });
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('click', e => { if (e.detail === 0) done(); });
}
for (const gear of document.querySelectorAll('.gear')) holdButton(gear, () => openSet());

/* ---------- grown-up settings ---------- */
let before = '';
const setKey = () => [S.sets.join(), S.nc, S.mp, S.cmax, S.lang].join('|');
const setIcon = s => s.kind === 'colour' ? solid(BLOB, '#e53935') : s.kind === 'shape' ? solid(...SHAPES.diamond) : imgTag(s.icon);
const radio = (name, val) => { const r = document.querySelector(`input[name=${name}][value="${val}"]`); if (r) r.checked = true; };
function voiceState(lg) {
  if (!synth) return {cls: 'no', text: 'This browser can’t speak.'};
  const vs = voicesFor(lg), nm = v => v.name.replace(/\s*\(.*\)$/, '');
  if (lg === 'en') {
    if (!vs.length) return {cls: 'no', text: 'No English voice found.'};
    if (vs.some(v => v.localService)) return {cls: 'ok', text: 'Works offline on this device ✓'};
    return {cls: 'net', text: 'Online only on this device: it needs internet. Install an offline voice to use it on a plane (tip below).'};
  }
  const off = vs.filter(v => v.localService);
  if (off.length) return {cls: 'ok', text: `Works offline ✓ Indian voice: ${nm(off.find(isIN) || off[0])}`};
  if (vs.length) return {cls: 'net', text: `Indian voice (${nm(vs.find(isIN) || vs[0])}) needs internet. With no internet, an ordinary English voice reads it (tip below).`};
  return {cls: 'no', text: 'No Indian voice on this device, so an ordinary English voice reads it. Add an “English (India)” voice for a natural accent (tip below).'};
}
function drawSettings() {
  $('sets').innerHTML = D.sets.map(s => `<label class="chip"><input type="checkbox" value="${s.id}" ${S.sets.includes(s.id) ? 'checked' : ''}><span class="cb"><span class="ci">${setIcon(s)}</span>${esc(s.name)} <small>${s.items.length}</small></span></label>`).join('');
  for (const svg of $('sets').querySelectorAll('.ci svg')) svg.style.width = '24px';
  $('askT').checked = S.ask; $('sfxT').checked = S.sfx;
  drawVol(); $('zoomT').checked = !!S.zoom;
  radio('rate', S.rate < .75 ? '0.65' : '0.85'); radio('cs', S.cs); radio('nc', S.nc); radio('mp', S.mp); radio('cmax', S.cmax); radio('lang', S.lang); radio('sbreak', S.sbreak ?? 3);
  for (const lg of ['en', 'hi', 'ta']) { const v = voiceState(lg), el = $('vs_' + lg); if (el) { el.textContent = v.text; el.className = 'vs ' + v.cls; } }
  loadVoices();
  if (window.TF_SETTINGS_HOOK) window.TF_SETTINGS_HOOK();
}
function loadVoices() {
  if (!synth) { $('voiceRow').hidden = $('rateRow').hidden = true; $('voiceNote').textContent = 'This browser can’t speak out loud, so the words show without sound.'; return; }
  const lg = S.lang, vs = lg === 'en' ? voicesFor(lg) : [...voicesFor(lg), ...voicesFor('en').filter(v => !isIN(v))];
  $('voiceS').innerHTML = '<option value="">Automatic (offline voices first)</option>' + vs.map(v => `<option value="${esc(v.voiceURI)}">${esc(v.name)} (${esc(v.lang)})${v.localService ? '' : ' · needs internet'}</option>`).join('');
  $('voiceS').value = (S.voices || {})[lg] || '';
  if ($('voiceS').value !== ((S.voices || {})[lg] || '')) $('voiceS').value = '';
  $('voiceLbl').textContent = LNAME[lg].split(' ')[0] + ' voice';
  $('voiceNote').textContent = 'Voices come from this device. Before you fly, switch on aeroplane mode and press Test voice to check.';
  voiceTip();
}
if (synth) { synth.addEventListener?.('voiceschanged', () => { if (!$('set').hidden) drawSettings(); voiceTip(); }); }
function openSet() { before = setKey(); drawSettings(); $('set').hidden = false; $('closeB').focus(); }
function closeSet() {
  $('set').hidden = true;
  if (setKey() !== before && view !== 'home') {
    const g = GAMES[view]; if (g.stop) g.stop();
    if (view === 'cards') { C.hist = []; C.pos = -1; }
    round++; bgI++; g.start(false);
  }
  save();
}
$('sets').addEventListener('change', e => {
  const on = [...$('sets').querySelectorAll('input')].filter(b => b.checked).map(b => b.value);
  if (!on.length) { e.target.checked = true; toast('Keep at least one set'); return; }
  S.sets = D.sets.map(s => s.id).filter(id => on.includes(id));
});
$('askT').addEventListener('change', e => { S.ask = e.target.checked; });
$('sfxT').addEventListener('change', e => { S.sfx = e.target.checked; tone([660, 880]); });
$('voiceS').addEventListener('change', e => { S.voices = S.voices || {}; S.voices[S.lang] = e.target.value; say(['Hello! What is this?']); });
for (const r of document.querySelectorAll('input[name=rate]')) r.addEventListener('change', e => { S.rate = +e.target.value; say(['Hello! Let’s play.']); });
for (const r of document.querySelectorAll('input[name=cs]')) r.addEventListener('change', e => { S.cs = e.target.value; if (C.rev && view === 'cards') labC(); });
for (const r of document.querySelectorAll('input[name=nc]')) r.addEventListener('change', e => { S.nc = e.target.value; });
for (const r of document.querySelectorAll('input[name=mp]')) r.addEventListener('change', e => { S.mp = e.target.value; });
for (const r of document.querySelectorAll('input[name=cmax]')) r.addEventListener('change', e => { S.cmax = +e.target.value; });
for (const r of document.querySelectorAll('input[name=sbreak]')) r.addEventListener('change', e => { S.sbreak = +e.target.value; save(); });
for (const r of document.querySelectorAll('input[name=lang]')) r.addEventListener('change', e => { S.lang = e.target.value; save(); loadVoices(); say(['Hello! Let’s play.']); });
$('testB').addEventListener('click', () => { if (S.mute) toast('Sound is off: tap the speaker in a game'); else say(['Hello! Let’s play.']); });
$('freshB').addEventListener('click', () => { SEEN = {}; store(SEENKEY, SEEN); C.hist = []; C.pos = -1; toast('Every picture will show again'); });
function drawVol() {
  const r = $('volR'); r.max = S.loud ? 100 : 70; r.value = Math.round(vol() * 100); $('volN').textContent = r.value + '%';
  $('loudB').textContent = S.loud ? 'Go back to the 70% limit' : 'Allow louder than 70% (grown-ups)';
  $('volNote').textContent = S.loud ? 'Louder sound is unlocked on this device.' : 'Capped at 70% to protect little ears.';
  $('loudBox').hidden = true;
}
let loudQ = 0;
$('volR').addEventListener('input', e => { S.vol = Math.min(+e.target.value, S.loud ? 100 : 70) / 100; $('volN').textContent = Math.round(vol() * 100) + '%'; if (master) master.gain.value = vol(); });
$('volR').addEventListener('change', () => { save(); tone([660, 880]); say(['Hello! Let’s play.']); });
$('loudB').addEventListener('click', () => {
  if (S.loud) { S.loud = false; S.vol = Math.min(S.vol, SAFE); save(); drawVol(); if (master) master.gain.value = vol(); toast('Back to 70% at most'); return; }
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4); loudQ = a * b;
  $('loudQ').textContent = `Grown-ups: what is ${a} × ${b}?`; $('loudA').value = ''; $('loudBox').hidden = false; $('loudA').focus();
});
function tryLoud() {
  if (+$('loudA').value.trim() === loudQ) { S.loud = true; save(); drawVol(); toast('Louder sound unlocked'); }
  else { $('loudA').value = ''; toast('Not quite. This one is for grown-ups.'); }
}
$('loudOk').addEventListener('click', tryLoud);
$('loudA').addEventListener('keydown', e => { if (e.key === 'Enter') tryLoud(); });
$('zoomT').addEventListener('change', e => { S.zoom = e.target.checked; zoomMode(); save(); });
$('closeB').addEventListener('click', closeSet);
$('doneB').addEventListener('click', closeSet);
$('set').addEventListener('click', e => { if (e.target === $('set')) closeSet(); });

/* ---------- staying in the app: the back button and leaving ---------- */
// Each tap keeps a few spare history entries, so the back button or a back swipe lands here instead of leaving.
// Browsers only honour entries added during a tap, which is why they are topped up on taps and never in popstate.
function arm() { touched = true; if (leaving) return; try { while (traps < 3) { history.pushState({tf: traps + 1}, ''); traps++; } } catch (e) {} }
document.addEventListener('pointerdown', arm, true);
document.addEventListener('keydown', arm, true);
addEventListener('popstate', () => {
  if (leaving) return;
  traps = Math.max(0, traps - 1);
  if (!$('set').hidden) { closeSet(); return; }
  if (!$('leave').hidden) return;
  if (view !== 'home') { if (location.hash) history.replaceState(history.state, '', location.pathname + location.search); show('home'); return; }
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  $('leave').hidden = false; say(['Leaving already?']);
});
$('stayB').addEventListener('click', () => { $('leave').hidden = true; });
holdButton($('leaveB'), () => {
  leaving = true; $('leave').hidden = true; const n = traps + 1; traps = 0;
  history.go(-n);
  setTimeout(() => { if (document.visibilityState === 'visible') { leaving = false; toast('You can close the app now'); } }, 900);
}, 'Grown-ups: press and hold to leave');
// Closing the tab, reloading or typing a new address: the browser asks first (not every browser shows this).
addEventListener('beforeunload', e => { if (leaving || !touched) return; e.preventDefault(); e.returnValue = ''; });

/* ---------- no accidental zooming ---------- */
const VP = document.querySelector('meta[name=viewport]');
function zoomMode() {
  VP.setAttribute('content', 'width=device-width,initial-scale=1,viewport-fit=cover' + (S.zoom ? '' : ',maximum-scale=1,user-scalable=no'));
  document.documentElement.classList.toggle('nozoom', !S.zoom);
}
const noZoom = e => { if (!S.zoom && e.cancelable) e.preventDefault(); };
for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, noZoom, {passive: false});
document.addEventListener('touchmove', e => { if (e.touches.length > 1) noZoom(e); }, {passive: false});
document.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) noZoom(e); }, {passive: false});
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) noZoom(e); });

/* ---------- offline + install ---------- */
const swOK = 'serviceWorker' in navigator && 'caches' in window && /^https?:$/.test(location.protocol);
const ALL = [...SHELL, ...ASSETS];
const mb = b => (b / 1048576).toFixed(1).replace(/\.0$/, '') + ' MB';
function voiceTip() {
  const t = $('voiceTip'); if (!t) return;
  if (!synth) { t.textContent = 'This browser can’t talk, but the pictures and words still work.'; return; }
  const lg = S.lang, vs = voicesFor(lg), name = LNAME[lg];
  t.textContent = vs.some(v => v.localService) ? `Voice (${name}): uses this device’s own voice, so it talks offline too.` :
    vs.length ? `Voice (${name}): online only on this device. The words still show offline.` :
    lg !== 'en' ? `Voice (${name}): no Indian voice on this device, so an English voice reads it. See grown-up settings.` : '';
}
async function offlineCheck() {
  voiceTip();
  if (!swOK || $('offBox').dataset.off === '1') return;
  try {
    const c = await caches.open(CACHE);
    let have = 0;
    for (const u of ALL) if (await c.match(u, {ignoreSearch: true})) have++;
    setOff(have, ALL.length);
  } catch (e) { $('offBox').hidden = true; }
}
function setOff(have, total, busyNow) {
  if ($('offBox').dataset.off === '1') return;
  const ok = have >= total, n = Object.keys(GAMES).length;
  $('offBox').hidden = false;
  $('offBox').classList.toggle('ok', ok);
  $('offBar').style.width = Math.round(have / total * 100) + '%';
  $('offT').textContent = ok ? 'Ready for the plane ✓' : busyNow ? 'Saving…' : 'Get ready for the plane';
  $('offS').textContent = ok ? `Everything is saved on this device (${n} games, ${ASSETS.length} pictures). They work with no internet.` :
    busyNow ? `${have} of ${total} files saved` : `Save all ${n} games and ${ASSETS.length} pictures on this device (about ${mb(ABYTES + 400000)}) so they work with no internet.`;
  $('offB').querySelector('span').textContent = ok ? 'Check again' : 'Download for offline';
}
$('offB').addEventListener('click', async () => {
  const b = $('offB'); b.disabled = true;
  try {
    const c = await caches.open(CACHE);
    let done = 0;
    for (const u of ALL) {
      try { if (!(await c.match(u, {ignoreSearch: true}))) { const res = await fetch(u, {cache: 'reload'}); if (res.ok) await c.put(u, res); } } catch (e) {}
      done++; setOff(done, ALL.length, true);
    }
    try { await navigator.storage?.persist?.(); } catch (e) {}
    await offlineCheck();
    if ($('offBox').classList.contains('ok')) { tone([523, 659, 784]); toast('Saved for offline'); }
    else toast('Some files didn’t save. Check the connection and try again.');
  } catch (e) { toast('This browser can’t save the games for offline'); }
  b.disabled = false;
});
let bip = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; $('instB').hidden = false; });
addEventListener('appinstalled', () => { $('instB').hidden = true; toast('Installed'); });
$('instB').addEventListener('click', async () => { if (!bip) return; bip.prompt(); try { await bip.userChoice; } catch (e) {} bip = null; $('instB').hidden = true; });
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (isIOS && !standalone) $('iosTip').hidden = false;
let updated = false;
if (swOK) {
  // When a new version has been saved, reload on the home screen (never in the middle of a game).
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || updated) return; updated = true; if (view === 'home') { leaving = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(() => offlineCheck()).catch(() => { $('offBox').dataset.off = '1'; $('offBox').hidden = true; });
}

/* ---------- start ---------- */
function start(data) {
  const saved = load(KEY) || {};
  if (data && data.S) { Object.assign(S, data.S); st.stars = data.stars | 0; }
  else { if (saved.S) Object.assign(S, saved.S); st.stars = +saved.stars || 0; }
  if (saved.S && saved.S.voice && !(S.voices || {}).en) S.voices = Object.assign({}, S.voices, {en: saved.S.voice});
  S.sets = (Array.isArray(S.sets) ? S.sets : []).filter(id => SETS[id]);
  for (const s of D.sets) if (saved.S && saved.S.sets && !(saved.S.known || []).includes(s.id) && !S.sets.includes(s.id)) S.sets.push(s.id);   // new sets start switched on
  S.known = D.sets.map(s => s.id);
  if (!S.sets.length) S.sets = D.sets.map(s => s.id);
  if (![3, 5, 10].includes(+S.cmax)) S.cmax = 5;
  if (!LNAME[S.lang]) S.lang = 'en';
  if (S.vol == null || isNaN(S.vol)) S.vol = .6;
  if (!S.loud) S.vol = Math.min(S.vol, SAFE);
  zoomMode(); drawMute();
  show(location.hash.slice(1), false);
  window.claude?.hot?.snapshot?.(() => ({S, stars: st.stars}));
}
// The other game files use these, then the last one calls TF.boot().
window.TF = {
  $, esc, shuffle, wait, lc, art, imgTag, code, say, tone, addStar, cheer, banner, burst, confetti, replay, toast, paint, fit, RM, S, ITEMS, BY, SETS,
  L, nameIn, addWords, addNames, pickNext, drawFrom, pool, LEVELS, level, setLevel, holdButton, save, fun, unlock,
  round: () => round, view: () => view, lang: () => S.lang, talkLang, vol,
  addGame: (key, g) => { GAMES[key] = g; },
  observe: el => roG.observe(el),
  boot: () => window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {})
};
}
