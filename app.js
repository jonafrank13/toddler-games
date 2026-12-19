/* Tiny Flyers: toddler games that work offline. Plain script, no build step. */
{
const D = window.TF_DATA;
const SHELL = self.TF_SHELL || [], ASSETS = self.TF_ASSETS || [], ABYTES = self.TF_ASSET_BYTES || 0;
const CACHE = 'tf-v1';                      // keep in step with sw.js
const KEY = 'tinyflyers.v1';
const $ = id => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));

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

const ITEMS = [], BY = {};
for (const s of D.sets) for (const [p, name, say] of s.items) {
  const it = {id: s.id + ':' + name, set: s.id, kind: s.kind || 'emoji', p, name, say};
  ITEMS.push(it); BY[it.id] = it;
}
const art = it => it.kind === 'colour' ? solid(BLOB, it.p) : it.kind === 'shape' ? solid(...SHAPES[it.p]) : imgTag(it.p);

/* ---------- saved state ---------- */
const S = {sets: D.sets.map(s => s.id), ask: true, sfx: true, mute: false, voice: '', rate: .85, cs: 'title', nc: 'auto'};
const st = {stars: 0, c: {order: [], pos: 0, rev: false}, h: {deck: [], target: '', opts: [], n: 2, streak: 0, miss: 0}};
let view = 'home', bgI = Math.floor(Math.random() * 8), busy = false, round = 0;
function save() { try { localStorage.setItem(KEY, JSON.stringify({S, stars: st.stars})); } catch (e) {} }

/* ---------- sound ---------- */
let ac;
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
      o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + dur + .05);
    });
  } catch (e) {}
}
const enVoices = () => synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : [];
function pickVoice() {
  const vs = synth.getVoices();
  if (S.voice) { const v = vs.find(v => v.voiceURI === S.voice); if (v) return v; }
  const en = enVoices(), nl = (navigator.language || 'en').toLowerCase();
  const same = v => v.lang.toLowerCase().replace('_', '-') === nl;
  // On-device voices first: they keep working in aeroplane mode.
  return en.find(v => v.localService && same(v)) || en.find(v => v.localService && v.default) ||
         en.find(v => v.localService) || en.find(same) || en.find(v => v.default) || en[0] || null;
}
function say(parts) {
  if (!synth || S.mute) return;
  try {
    synth.cancel();
    const v = pickVoice();
    parts.filter(Boolean).forEach(t => {
      const u = new SpeechSynthesisUtterance(t);
      u.rate = S.rate; u.pitch = 1.15;
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en';
      synth.speak(u);
    });
  } catch (e) {}
}
function unlock() {            // called inside a tap so iPhone and iPad allow sound later
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {}
}

/* ---------- shared bits ---------- */
const card = $('card'), pic = $('pic'), lab = $('lab'), fx = $('fx');
const LIGHT = ['#ffd23f','#5ec8f2','#ff9f45','#ff8fb8','#b69cff','#7fe0b0','#ff7a6b','#86b6ff'];
const DARK  = ['#4a3a08','#0d3b57','#5a2a0a','#5c1d3c','#33246b','#0e4a36','#5c1e1a','#1b2f66'];
const CONF  = ['#ff4d6d','#ffb400','#3a86ff','#2ec27e','#9b5de5','#ff7f11'];
function paint() {
  const g = $('game');
  g.style.setProperty('--c', LIGHT[bgI % LIGHT.length]);
  g.style.setProperty('--d', DARK[bgI % DARK.length]);
}
function burst(el, big) {
  if (RM.matches) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .42;
  for (let i = 0, n = big ? 34 : 16; i < n; i++) {
    const p = document.createElement('i'), a = Math.random() * Math.PI * 2, d = r.width * (.35 + Math.random() * (big ? .9 : .45));
    p.className = 'p' + (i % 3 === 0 ? ' s' : '');
    p.style.cssText = `left:${cx}px;top:${cy}px;--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px;--r:${Math.round(Math.random() * 540)}deg;background:${CONF[i % CONF.length]}`;
    p.addEventListener('animationend', () => p.remove());
    fx.appendChild(p);
  }
}
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function addStar(el) {
  st.stars++; $('starN').textContent = st.stars; replay($('starsBox'), 'bump');
  const big = st.stars % 10 === 0;
  burst(el, big); tone(big ? [660, 880, 1100, 1320] : [660, 880, 1320]);
  if (big) toast(st.stars + ' stars! Hooray!');
  save();
}
let tt;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 1900);
}

/* ---------- game 1: picture cards ---------- */
const C = st.c;
const curC = () => BY[C.order[C.pos]];
function buildC() {
  const last = curC();
  const pool = shuffle(ITEMS.filter(i => S.sets.includes(i.set)).map(i => i.id));
  if (last && pool.length > 1 && pool[0] === last.id) pool.push(pool.shift());
  C.order = pool; C.pos = 0; C.rev = false;
}
const caseOf = n => S.cs === 'upper' ? n.toUpperCase() : S.cs === 'lower' ? n.toLowerCase() : n;
function wordHTML(it) {
  const name = caseOf(it.name); let i = 0;
  const w = name.split(' ').map(wd => `<span class="wd">${[...wd].map(ch => `<b style="--i:${i++}">${esc(ch)}</b>`).join('')}</span>`).join('');
  return `<span class="word" style="--n:${name.length};--k:${S.cs === 'upper' ? .72 : .6}">${w}</span>` + (it.say ? `<span class="say">${esc(it.say)}</span>` : '');
}
function drawC() {
  const it = curC(); if (!it) return;
  paint();
  pic.innerHTML = `<span class="fig">${art(it)}</span>`;
  labC();
}
function labC() {
  const it = curC(); if (!it) return;
  lab.innerHTML = C.rev ? wordHTML(it) : '<span class="ask"><i>?</i>What is this?</span>';
  card.setAttribute('aria-label', C.rev ? it.name : 'What is this? Tap to find out');
}
const sayC = it => say([it.name + '!', it.say]);
function reveal() {
  const it = curC(); if (!it || busy) return;
  if (!C.rev) { C.rev = true; labC(); addStar(card); }
  replay(pic, 'pop'); sayC(it);
}
function goC(dir) {
  if (busy) return;
  if (dir < 0 && C.pos === 0) { replay(card, 'no'); return; }
  if (dir > 0) { if (C.pos < C.order.length - 1) C.pos++; else buildC(); } else C.pos--;
  C.rev = false; bgI++;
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

/* ---------- game 2: shadow match ---------- */
const H = st.h, sp = $('sp'), choices = $('choices');
function poolH() {
  let p = ITEMS.filter(i => i.kind !== 'colour' && S.sets.includes(i.set));
  if (p.length < 6) p = ITEMS.filter(i => i.kind !== 'colour');
  return p;
}
const countH = () => S.nc === 'auto' ? H.n : +S.nc;
function newRound(speak) {
  const pool = poolH(), ids = new Set(pool.map(i => i.id));
  H.deck = H.deck.filter(id => ids.has(id));
  if (!H.deck.length) H.deck = shuffle(pool.map(i => i.id));
  let t = H.deck.shift();
  if (t === H.target && H.deck.length) { H.deck.push(t); t = H.deck.shift(); }
  const target = BY[t], n = Math.min(countH(), pool.length);
  // Pick look-alikes from other sets first so early rounds are easy to tell apart.
  const others = shuffle(pool.filter(i => i.set !== target.set)).concat(shuffle(pool.filter(i => i.set === target.set && i.id !== t)));
  H.target = t; H.opts = shuffle([t, ...others.slice(0, n - 1).map(i => i.id)]); H.miss = 0; H.done = false;
  drawH(true);
  if (speak && S.ask) say(['Who is hiding?']);
}
function drawH(enter) {
  const t = BY[H.target]; if (!t) return;
  paint();
  sp.classList.remove('got');
  sp.innerHTML = `<span class="art sil">${art(t)}</span>`;
  sp.setAttribute('aria-label', H.done ? t.name : 'A shadow. Who is hiding?');
  choices.innerHTML = H.opts.map((id, i) => `<button class="ch${enter ? ' enter' : ''}" data-id="${esc(id)}" style="--i:${i}" aria-label="${esc(BY[id].name)}"><span class="art">${art(BY[id])}</span></button>`).join('');
  layoutH();
}
function layoutH() {
  const box = $('cA'), W = box.clientWidth, Hh = box.clientHeight, n = H.opts.length || 2;
  if (!W || !Hh) return;
  const g = Math.round(Math.max(10, Math.min(W, Hh) * .05));
  let best = 0, cols = 1;
  for (let c = 1; c <= n; c++) {
    const r = Math.ceil(n / c), s = Math.min((W - g * (c - 1)) / c, (Hh - g * (r - 1) - 8) / r);
    if (s > best) { best = s; cols = c; }
  }
  best = Math.floor(Math.min(best, 240));
  choices.style.setProperty('--ts', best + 'px');
  choices.style.setProperty('--cols', cols);
  choices.style.setProperty('--g', g + 'px');
}
const roH = new ResizeObserver(() => { if (view === 'shadows') layoutH(); });
roH.observe($('cA'));
choices.addEventListener('animationend', e => e.target.classList.remove('enter', 'no'));
choices.addEventListener('click', e => {
  const b = e.target.closest('.ch'); if (!b || H.done || b.classList.contains('dim')) return;
  b.classList.remove('enter');
  const it = BY[b.dataset.id];
  if (b.dataset.id !== H.target) {
    replay(b, 'no'); b.classList.add('dim'); b.disabled = true;
    tone([300, 250], .18, .07); H.streak = 0; H.miss++;
    if (S.nc === 'auto' && H.miss >= 2 && H.n > 2) H.n--;
    say(['Try again!']);
    return;
  }
  H.done = true; H.streak++;
  if (S.nc === 'auto') { if (H.streak >= 6) H.n = 4; else if (H.streak >= 3) H.n = Math.max(H.n, 3); }
  const my = ++round, a = sp.querySelector('.art').getBoundingClientRect(), r = b.getBoundingClientRect();
  if (!RM.matches) {
    b.style.transform = `translate(${a.left + a.width / 2 - r.left - r.width / 2}px,${a.top + a.height / 2 - r.top - r.height / 2}px) scale(${a.width / (r.width * .74)})`;
  }
  setTimeout(() => {
    if (my !== round) return;
    b.classList.add('gone');
    sp.innerHTML = `<span class="art">${art(it)}</span>`;
    sp.classList.add('got'); sp.setAttribute('aria-label', it.name);
    addStar(sp);
    say(['Yes! ' + it.name + '!', it.say]);
  }, RM.matches ? 0 : 430);
  (async () => {
    await wait(2000);
    for (let i = 0; i < 20 && synth && synth.speaking; i++) await wait(200);
    if (my === round && view === 'shadows') { bgI++; newRound(true); }
  })();
});

/* ---------- views ---------- */
const TITLES = {cards: 'Picture cards', shadows: 'Shadow match'};
function show(v, speak) {
  if (!TITLES[v]) v = 'home';
  view = v; round++;
  if (synth) synth.cancel();
  $('home').hidden = v !== 'home';
  $('game').hidden = v === 'home';
  if (v === 'home') { offlineCheck(); return; }
  $('gTitle').textContent = TITLES[v];
  $('cardsM').hidden = v !== 'cards';
  $('shadowM').hidden = v !== 'shadows';
  $('backB').hidden = v !== 'cards';
  $('nextB').setAttribute('aria-label', v === 'cards' ? 'Next picture' : 'New shadow');
  $('starN').textContent = st.stars;
  bgI++;
  if (v === 'cards') {
    if (!C.order.length || C.order.some(id => !BY[id])) buildC();
    C.rev = false; drawC();
    if (speak && S.ask) say(['What is this?']);
  } else {
    newRound(speak);
  }
}
for (const t of document.querySelectorAll('[data-go]')) t.addEventListener('click', () => {
  unlock();
  const v = t.dataset.go;
  if (location.hash !== '#' + v) history.pushState({tf: 1}, '', '#' + v);
  show(v, true);
});
addEventListener('popstate', () => show(location.hash.slice(1), false));
addEventListener('hashchange', () => { if (location.hash.slice(1) !== view && !(view === 'home' && !location.hash)) show(location.hash.slice(1), false); });
$('homeB').addEventListener('click', () => {
  if (history.state && history.state.tf) { history.back(); return; }   // popstate shows home
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  show('home');
});
$('nextB').addEventListener('click', () => view === 'cards' ? goC(1) : (round++, bgI++, newRound(true)));
$('backB').addEventListener('click', () => goC(-1));
$('hearB').addEventListener('click', () => {
  if (view === 'cards') { const it = curC(); if (it) C.rev ? sayC(it) : say(['What is this?']); }
  else { const t = BY[H.target]; if (t) H.done ? say([t.name + '!', t.say]) : say(['Who is hiding?']); }
});
document.addEventListener('keydown', e => {
  if (!$('set').hidden) { if (e.key === 'Escape') closeSet(); return; }
  if (view !== 'cards') return;
  if (e.key === 'ArrowRight') goC(1);
  else if (e.key === 'ArrowLeft') goC(-1);
  else if ((e.key === ' ' || e.key === 'Enter') && e.target === document.body) { e.preventDefault(); reveal(); }
});

/* ---------- header buttons ---------- */
function drawMute() {
  $('wav').toggleAttribute('hidden', S.mute); $('mx').toggleAttribute('hidden', !S.mute);
  $('muteB').setAttribute('aria-label', S.mute ? 'Turn sound on' : 'Turn sound off');
}
$('muteB').addEventListener('click', () => {
  S.mute = !S.mute; drawMute(); save();
  if (S.mute && synth) synth.cancel();
  toast(S.mute ? 'Sound off' : 'Sound on');
});
if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled) || matchMedia('(display-mode: standalone)').matches) $('fsB').hidden = true;
$('fsB').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else await (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement);
  } catch (e) { toast('Full screen isn’t available here'); }
});
for (const gear of document.querySelectorAll('.gear')) {
  let hold = null;
  gear.addEventListener('pointerdown', e => {
    e.preventDefault(); gear.classList.add('hold');
    hold = setTimeout(() => { hold = null; gear.classList.remove('hold'); openSet(); }, 800);
  });
  for (const t of ['pointerup', 'pointerleave', 'pointercancel']) gear.addEventListener(t, () => {
    if (!hold) return;
    clearTimeout(hold); hold = null; gear.classList.remove('hold');
    toast('Grown-ups: press and hold');
  });
  gear.addEventListener('contextmenu', e => e.preventDefault());
  gear.addEventListener('click', e => { if (e.detail === 0) openSet(); });
}

/* ---------- grown-up settings ---------- */
let before = '';
const setIcon = s => s.kind === 'colour' ? solid(BLOB, '#e53935') : s.kind === 'shape' ? solid(...SHAPES.diamond) : imgTag(s.icon);
function drawSettings() {
  $('sets').innerHTML = D.sets.map(s => `<label class="chip"><input type="checkbox" value="${s.id}" ${S.sets.includes(s.id) ? 'checked' : ''}><span class="cb"><span class="ci">${setIcon(s)}</span>${esc(s.name)} <small>${s.items.length}</small></span></label>`).join('');
  for (const svg of $('sets').querySelectorAll('.ci svg')) svg.style.width = '24px';
  $('askT').checked = S.ask; $('sfxT').checked = S.sfx;
  $(S.rate < .75 ? 'rateSlow' : 'rateMid').checked = true;
  $({title: 'csTitle', upper: 'csUpper', lower: 'csLower'}[S.cs] || 'csTitle').checked = true;
  $({auto: 'ncAuto', 2: 'nc2', 3: 'nc3', 4: 'nc4'}[S.nc] || 'ncAuto').checked = true;
  loadVoices();
}
function loadVoices() {
  if (!synth) { $('voiceRow').hidden = $('rateRow').hidden = true; $('voiceNote').textContent = 'This browser can’t speak out loud, so the words show without sound.'; return; }
  const vs = enVoices();
  $('voiceS').innerHTML = '<option value="">Automatic (works offline)</option>' + vs.map(v => `<option value="${esc(v.voiceURI)}">${esc(v.name)} (${esc(v.lang)})${v.localService ? '' : ' · needs internet'}</option>`).join('');
  $('voiceS').value = S.voice;
  if ($('voiceS').value !== S.voice) $('voiceS').value = '';
  $('voiceNote').textContent = 'Voices come from this device. Before you fly, switch on aeroplane mode and press Test voice to check.';
  voiceTip();
}
if (synth) { synth.addEventListener?.('voiceschanged', loadVoices); }
function openSet() { before = S.sets.join(); drawSettings(); $('set').hidden = false; $('closeB').focus(); }
function closeSet() {
  $('set').hidden = true;
  if (S.sets.join() !== before) { buildC(); H.deck = []; if (view === 'cards') { bgI++; drawC(); } else if (view === 'shadows') newRound(false); }
  else if (view === 'shadows' && S.nc !== 'auto' && H.opts.length !== countH() && !H.done) newRound(false);
  save();
}
$('sets').addEventListener('change', e => {
  const on = [...$('sets').querySelectorAll('input')].filter(b => b.checked).map(b => b.value);
  if (!on.length) { e.target.checked = true; toast('Keep at least one set'); return; }
  S.sets = D.sets.map(s => s.id).filter(id => on.includes(id));
});
$('askT').addEventListener('change', e => { S.ask = e.target.checked; });
$('sfxT').addEventListener('change', e => { S.sfx = e.target.checked; tone([660, 880]); });
$('voiceS').addEventListener('change', e => { S.voice = e.target.value; say(['Hello! What is this?']); });
for (const r of document.querySelectorAll('input[name=rate]')) r.addEventListener('change', e => { S.rate = +e.target.value; say(['Dog!']); });
for (const r of document.querySelectorAll('input[name=cs]')) r.addEventListener('change', e => { S.cs = e.target.value; if (C.rev && view === 'cards') labC(); });
for (const r of document.querySelectorAll('input[name=nc]')) r.addEventListener('change', e => { S.nc = e.target.value; if (S.nc !== 'auto') H.n = +S.nc; });
$('testB').addEventListener('click', () => { if (S.mute) toast('Sound is off: tap the speaker in a game'); else say(['Hello! Let’s play.']); });
$('closeB').addEventListener('click', closeSet);
$('doneB').addEventListener('click', closeSet);
$('set').addEventListener('click', e => { if (e.target === $('set')) closeSet(); });

/* ---------- offline + install ---------- */
const swOK = 'serviceWorker' in navigator && 'caches' in window && /^https?:$/.test(location.protocol);
const ALL = [...SHELL, ...ASSETS];
const mb = b => (b / 1048576).toFixed(1).replace(/\.0$/, '') + ' MB';
function voiceTip() {
  const t = $('voiceTip'); if (!t) return;
  if (!synth) { t.textContent = 'This browser can’t talk, but the pictures and words still work.'; return; }
  const local = enVoices().some(v => v.localService);
  t.textContent = local ? 'Voice: uses this device’s own voice, so it talks offline too.' :
    enVoices().length ? 'Voice: this browser’s voices may need internet. The words still show offline.' : '';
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
  if ($('offBox').dataset.off === '1') return;   // this browser can't run the offline helper
  const ok = have >= total;
  $('offBox').hidden = false;
  $('offBox').classList.toggle('ok', ok);
  $('offBar').style.width = Math.round(have / total * 100) + '%';
  $('offT').textContent = ok ? 'Ready for the plane ✓' : busyNow ? 'Saving…' : 'Get ready for the plane';
  $('offS').textContent = ok ? `Everything is saved on this device (${ASSETS.length} pictures). The games work with no internet.` :
    busyNow ? `${have} of ${total} files saved` : `Save all ${ASSETS.length} pictures and the games on this device (about ${mb(ABYTES + 120000)}) so they work with no internet.`;
  $('offB').querySelector('span').textContent = ok ? 'Check again' : 'Download for offline';
}
$('offB').addEventListener('click', async () => {
  const b = $('offB'); b.disabled = true;
  try {
    const c = await caches.open(CACHE);
    let done = 0;
    for (const u of ALL) {
      try {
        if (!(await c.match(u, {ignoreSearch: true}))) { const res = await fetch(u, {cache: 'reload'}); if (res.ok) await c.put(u, res); }
      } catch (e) {}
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
$('instB').addEventListener('click', async () => {
  if (!bip) return;
  bip.prompt(); try { await bip.userChoice; } catch (e) {}
  bip = null; $('instB').hidden = true;
});
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (isIOS && !standalone) $('iosTip').hidden = false;
if (swOK) {
  navigator.serviceWorker.register('sw.js').then(() => offlineCheck()).catch(() => { $('offBox').dataset.off = '1'; $('offBox').hidden = true; });
}

/* ---------- start ---------- */
function start(data) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  if (data && data.S) { Object.assign(S, data.S); st.stars = data.stars | 0; }
  else { if (saved.S) Object.assign(S, saved.S); st.stars = +saved.stars || 0; }
  S.sets = (Array.isArray(S.sets) ? S.sets : []).filter(id => D.sets.some(s => s.id === id));
  if (!S.sets.length) S.sets = D.sets.map(s => s.id);
  if (S.nc !== 'auto') H.n = +S.nc || 2;
  drawMute();
  show(location.hash.slice(1), false);
  window.claude?.hot?.snapshot?.(() => ({S, stars: st.stars}));
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
