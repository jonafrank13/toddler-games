/* Tiny Flyers: Hungry hole, a gentle take on Hole.io for toddlers.
   Drag the hole around a little world. It swallows anything smaller than itself and grows with every bite,
   so small things come first, then bigger ones, until everything is eaten. No timer, no losing.
   Uses window.TF from app.js. This is the last game file, so it starts the app at the end. */
{
const T = window.TF, $ = T.$;
const byEmoji = {}; for (const i of T.ITEMS) if (!byEmoji[i.p]) byEmoji[i.p] = i;
const EXTRA = {'🌼': 'Daisy', '🫐': 'Blueberries', '🥐': 'Croissant', '🐄': 'Cow', '🐕': 'Dog', '🌷': 'Tulip', '🏡': 'House', '🐇': 'Bunny',
  '🍔': 'Burger', '🌴': 'Palm tree', '⛱️': 'Beach umbrella', '🏐': 'Volleyball'};
const itemOf = e => byEmoji[e] || {set: 'extra', name: EXTRA[e] || 'Yummy', p: e};

T.addWords({
  hi: {'Drag the hole. Eat the small things first!': 'Hole ko ungli se ghumao. Pehle chhoti cheezein khao!',
       'Too big! Eat small things first.': 'Yeh bahut bada hai! Pehle chhoti cheezein khao.', 'You ate everything!': 'Tumne sab kha liya!',
       'Now you can eat bigger things!': 'Ab tum badi cheezein bhi kha sakte ho!'},
  ta: {'Drag the hole. Eat the small things first!': 'Hole-a viralaala nagarthu. Mudhalla chinna porul saapidu!',
       'Too big! Eat small things first.': 'Idhu romba periyadhu! Mudhalla chinna porul saapidu.', 'You ate everything!': 'Nee ellaththaiyum saapitta!',
       'Now you can eat bigger things!': 'Ippo periya porul kooda saapidalaam!'}
});
T.addNames({hi: {extra: {Cow: 'Gaay', Dog: 'Kutta', House: 'Ghar', Bunny: 'Khargosh', 'Palm tree': 'Nariyal ka ped', Blueberries: 'Jamun'}},
            ta: {extra: {Cow: 'Pasu', Dog: 'Naai', House: 'Veedu', Bunny: 'Muyal', 'Palm tree': 'Thennai maram', Daisy: 'Poo', Tulip: 'Poo'}}});

// Each world has things in four sizes: small, medium, large and extra large.
const THEMES = [
  {id: 'park', tiers: [['🌸', '🌼', '🍎', '⚽', '🎈', '🐞', '🦋', '🍃', '🌷'], ['🐶', '🐱', '🐇', '🧸', '🛴', '🦆', '🌻'], ['🚲', '🐴', '🌳', '🚗'], ['🏡', '🚌']], deco: park},
  {id: 'food', tiers: [['🍇', '🍓', '🍒', '🍪', '🥕', '🍋', '🥜', '🫐'], ['🍎', '🍌', '🍕', '🧁', '🥦', '🍦', '🥐', '🍔'], ['🍉', '🍍', '🥥'], ['🎂']], deco: food},
  {id: 'farm', tiers: [['🐥', '🐞', '🌾', '🥚', '🐝', '🐛'], ['🐔', '🐱', '🐕', '🐑', '🐐', '🐷', '🦆'], ['🐄', '🐴', '🚜'], ['🏡', '🌳']], deco: farm},
  {id: 'town', tiers: [['⚽', '🎈', '🍦', '🐦', '🌼'], ['🛴', '🐕', '🚲', '🛵'], ['🚗', '🚕', '🚓', '🚑'], ['🚌', '🚒', '🚚', '🏡']], deco: town},
  {id: 'beach', tiers: [['🐚', '⭐', '🦀', '🍦', '🦐', '🪣'], ['🐢', '🏐', '⛱️', '🐬'], ['🦭', '⛵', '🦈'], ['🌴']], deco: beach}
];
const SIZE = [.1, .15, .21, .28];                    // width of each size, as a share of the shorter side of the play area
const COUNT = [[9, 5, 3, 1], [10, 6, 3, 2], [12, 7, 4, 2]];   // how many of each size, growing over the first rounds
const R0 = .075, RMAX = .36;                              // starting and largest hole radius, same units

const m = document.createElement('main'); m.id = 'holeM'; m.className = 'gm6 hl'; m.hidden = true;
m.innerHTML = `<div class="hlbar"><div class="hlprog" aria-hidden="true"><i id="hlFill"></i></div><b id="hlN" aria-live="polite"></b></div>
<div class="hlfield" id="hlF"><canvas id="hlC" role="img" aria-label="A hungry hole in a little world"></canvas><span class="hlhint" id="hlHint" aria-hidden="true">${T.imgTag('🖐️')}</span></div>`;
$('game').insertBefore(m, $('gf'));
const field = $('hlF'), cv = $('hlC'), ctx = cv.getContext('2d');

// Pictures are drawn on a canvas, so load each SVG at a fixed size for crisp drawing everywhere.
const IMG = {};
function imgFor(e) {
  if (IMG[e]) return IMG[e];
  const im = new Image(), src = 'img/' + T.code(e) + '.svg'; IMG[e] = im;
  im.onload = () => { im.ok = true; };
  fetch(src).then(r => r.ok ? r.text() : Promise.reject())
    .then(t => { im.src = URL.createObjectURL(new Blob([t.replace('<svg ', '<svg width="256" height="256" ')], {type: 'image/svg+xml'})); })
    .catch(() => { im.src = src; });
  return im;
}

const H = {run: 0, rounds: 0, items: [], x: .5, y: .55, tx: .5, ty: .55, r: R0, rT: R0, eaten: 0, total: 0, done: false,
  chomp: 0, drag: false, bumpAt: 0, sayAt: 0, bigSaid: 0, tier: 0, theme: THEMES[0], seed: 1};
let W = 0, Hh = 0, M = 0, dpr = 1;
const bg = document.createElement('canvas');
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function size() {
  const r = field.getBoundingClientRect(); if (!r.width || !r.height) return false;
  dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; Hh = r.height; M = Math.min(W, Hh);
  cv.width = bg.width = Math.round(W * dpr); cv.height = bg.height = Math.round(Hh * dpr);
  cv.style.width = W + 'px'; cv.style.height = Hh + 'px';
  const g = bg.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); H.theme.deco(g, W, Hh, M, rng(H.seed));
  return true;
}
new ResizeObserver(() => { if (T.view() === 'hole' && size()) draw(); }).observe(field);

/* ---------- the little worlds ---------- */
function blobs(g, n, col, W, Hh, M, rnd, s = .09) { g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(rnd() * W, rnd() * Hh, M * s * (.6 + rnd()), M * s * (.4 + rnd() * .5), 0, 0, 7); g.fill(); } }
function park(g, W, Hh, M, rnd) {
  g.fillStyle = '#2fd65a'; g.fillRect(0, 0, W, Hh); blobs(g, 22, '#5ff07f', W, Hh, M, rnd);
  g.strokeStyle = '#ffd35c'; g.lineWidth = M * .09; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-20, Hh * .8); g.bezierCurveTo(W * .3, Hh * .4, W * .6, Hh * 1.05, W + 20, Hh * .35); g.stroke();
  g.fillStyle = '#2bb5ff'; g.beginPath(); g.ellipse(W * .82, Hh * .18, M * .13, M * .08, 0, 0, 7); g.fill();
}
function food(g, W, Hh, M) {
  g.fillStyle = '#ff4fa3'; g.fillRect(0, 0, W, Hh);
  const c = M * .12; g.fillStyle = 'rgba(255,255,255,.28)';
  for (let x = 0; x < W; x += c * 2) g.fillRect(x, 0, c, Hh);
  for (let y = 0; y < Hh; y += c * 2) g.fillRect(0, y, W, c);
}
function farm(g, W, Hh, M, rnd) {
  g.fillStyle = '#8be22c'; g.fillRect(0, 0, W, Hh);
  g.fillStyle = '#ffcf26'; g.fillRect(0, Hh * .68, W, Hh * .32);
  g.strokeStyle = 'rgba(214,140,0,.5)'; g.lineWidth = 3;
  for (let y = Hh * .72; y < Hh; y += M * .05) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = '#b45309'; g.lineWidth = M * .018;
  for (let x = M * .04; x < W; x += M * .12) { g.beginPath(); g.moveTo(x, Hh * .6); g.lineTo(x, Hh * .67); g.stroke(); }
  g.beginPath(); g.moveTo(0, Hh * .625); g.lineTo(W, Hh * .625); g.stroke();
  blobs(g, 10, '#a8f24a', W, Hh * .55, M, rnd, .07);
}
function town(g, W, Hh, M) {
  g.fillStyle = '#3ddc84'; g.fillRect(0, 0, W, Hh);
  const w = M * .2; g.fillStyle = '#5b6b82';
  g.fillRect(0, Hh * .5 - w / 2, W, w); g.fillRect(W * .5 - w / 2, 0, w, Hh);
  g.strokeStyle = '#ffd60a'; g.lineWidth = M * .015; g.setLineDash([M * .05, M * .04]);
  g.beginPath(); g.moveTo(0, Hh * .5); g.lineTo(W, Hh * .5); g.moveTo(W * .5, 0); g.lineTo(W * .5, Hh); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) g.fillRect(W * .5 + w * .6 + i * w * .14, Hh * .5 - w / 2, w * .07, w);
}
function beach(g, W, Hh, M, rnd) {
  g.fillStyle = '#ffd86b'; g.fillRect(0, 0, W, Hh);
  g.fillStyle = '#17b8ff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, Hh * .2);
  for (let x = W; x >= 0; x -= M * .1) g.quadraticCurveTo(x - M * .05, Hh * .2 + M * .05, x - M * .1, Hh * .2);
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd() * W, Hh * .3 + rnd() * Hh * .7, 1.5 + rnd() * 2, 0, 7); g.fill(); }
}

/* ---------- a round ---------- */
function place() {
  const n = COUNT[Math.min(H.rounds - 1, COUNT.length - 1)], rnd = rng(H.seed + 7), list = [];
  H.theme.tiers.forEach((tier, t) => { for (let i = 0; i < n[t]; i++) list.push({e: tier[Math.floor(rnd() * tier.length)], tier: t}); });
  list.sort((a, b) => b.tier - a.tier);              // place big things first, small ones fill the gaps
  const placed = [], hx = H.x * W, hy = H.y * Hh;
  for (const it of list) {
    const r = SIZE[it.tier] / 2 * M; let best = null, bestGap = -1e9;
    for (let k = 0; k < 80; k++) {
      const x = r + rnd() * (W - 2 * r), y = r + rnd() * (Hh - 2 * r);
      let gap = Math.hypot(x - hx, y - hy) - (R0 * M * 2.2 + r);
      for (const o of placed) gap = Math.min(gap, Math.hypot(x - o.px, y - o.py) - (r + o.pr) * .95);
      if (gap > bestGap) { bestGap = gap; best = {x, y}; if (gap > 0 && k > 10) break; }
    }
    placed.push({...it, px: best.x, py: best.y, pr: r, x: best.x / W, y: best.y / Hh, wob: 0, fall: null, gone: false, rot: (rnd() - .5) * .4});
  }
  H.items = placed; H.total = placed.length; for (const it of placed) imgFor(it.e);
}
function newHole(speak) {
  const my = ++H.run; H.rounds++;
  const id = T.pickNext('hole', THEMES.map(t => t.id)); H.theme = THEMES.find(t => t.id === id) || THEMES[0];
  H.seed = (Math.random() * 1e9) | 0; H.items = []; H.eaten = 0; H.r = H.rT = R0; H.x = H.tx = .5; H.y = H.ty = .55;
  H.done = false; H.chomp = 0; H.tier = 0; H.bigSaid = 0; H.last = 0;
  $('hlHint').hidden = false; T.paint();
  requestAnimationFrame(() => {
    if (my !== H.run || !size()) { if (my === H.run) setTimeout(() => newHole(false), 120); return; }
    place(); bar();
    const loop = t => { if (my !== H.run || T.view() !== 'hole') return; step(t); draw(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
  if (speak) T.say(['Drag the hole. Eat the small things first!']);
}
function bar() { $('hlFill').style.width = (H.total ? H.eaten / H.total * 100 : 0) + '%'; $('hlN').textContent = `${H.eaten} / ${H.total}`; }
const canEat = it => SIZE[it.tier] / 2 * 1.1 < H.r;
function step(t) {
  const dt = Math.min(.05, H.last ? (t - H.last) / 1000 : .016); H.last = t;
  const k = Math.min(1, dt * 7), lim = H.r * M;
  H.x += (H.tx - H.x) * k; H.y += (H.ty - H.y) * k;
  H.x = Math.min(1 - lim / W, Math.max(lim / W, H.x)); H.y = Math.min(1 - lim / Hh, Math.max(lim / Hh, H.y));
  H.r += (H.rT - H.r) * Math.min(1, dt * 4); H.chomp = Math.max(0, H.chomp - dt * 4);
  const hr = H.r * M, hx = H.x * W, hy = H.y * Hh;
  for (const it of H.items) {
    if (it.gone) continue;
    if (it.fall != null) { it.fall += dt / .45; if (it.fall >= 1) it.gone = true; continue; }
    const ir = SIZE[it.tier] / 2 * M, d = Math.hypot(it.x * W - hx, it.y * Hh - hy);
    if (canEat(it) && d < hr * .85) eat(it);
    else if (!canEat(it) && d < hr + ir * .5) { it.wob = 1; tooBig(); }
    if (it.wob) it.wob = Math.max(0, it.wob - dt * 2.2);
  }
}
function eat(it) {
  it.fall = 0; H.eaten++; H.chomp = 1;
  H.rT = Math.min(RMAX, Math.sqrt(H.rT ** 2 + .55 * (SIZE[it.tier] / 2) ** 2));
  T.tone([700 - it.tier * 120, 420 - it.tier * 80], .14, .07);
  const now = performance.now();
  if (it.tier > 0 && now - H.sayAt > 1500) { H.sayAt = now; T.say([['{X}!', {x: itemOf(it.e)}]], {pitch: 1.3}); }
  // Tell the child once when the hole has grown enough for the next size.
  const fits = H.items.filter(o => o.fall == null && !o.gone && SIZE[o.tier] / 2 * 1.1 < H.rT).map(o => o.tier);
  const top = fits.length ? Math.max(...fits) : H.tier;
  if (top > H.tier) { H.tier = top; if (now - H.sayAt > 600) { H.sayAt = now; T.say(['Now you can eat bigger things!']); } }
  bar();
  if (H.eaten >= H.total) win();
}
function tooBig() {
  const now = performance.now();
  if (now - H.bumpAt > 600) { H.bumpAt = now; T.tone([190, 150], .12, .05); }
  if (now - H.bigSaid > 7000 && now - H.sayAt > 1500) { H.bigSaid = H.sayAt = now; T.say(['Too big! Eat small things first.']); }
}
function win() {
  if (H.done) return; H.done = true; const my = H.run;
  T.addStar(field); T.cheer(field, {big: true, speak: ['You ate everything!']});
  setTimeout(() => { if (my === H.run && T.view() === 'hole') newHole(false); }, 4200);
}

/* ---------- drawing ---------- */
function drawImg(e, x, y, s, rot) {
  const im = imgFor(e); if (!im.ok) return;
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore();
}
function draw() {
  if (!W) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.drawImage(bg, 0, 0, W, Hh);
  const hx = H.x * W, hy = H.y * Hh, hr = H.r * M * (1 + .07 * Math.sin(H.chomp * Math.PI));
  // the hole, with a glowing rim
  const gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
  gr.addColorStop(0, '#000'); gr.addColorStop(.75, '#140a2e'); gr.addColorStop(1, '#3b1a8a');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.fill();
  // things falling in are drawn inside the hole only
  ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.clip();
  for (const it of H.items) if (it.fall != null && !it.gone) {
    const f = Math.min(1, it.fall), s = SIZE[it.tier] * M * (1 - f * .9);
    drawImg(it.e, it.x * W + (hx - it.x * W) * f, it.y * Hh + (hy - it.y * Hh) * f, s, f * 4);
  }
  ctx.restore();
  ctx.lineWidth = Math.max(4, hr * .13); ctx.strokeStyle = '#a855f7'; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.stroke();
  ctx.lineWidth = Math.max(2, hr * .05); ctx.strokeStyle = '#f0abfc'; ctx.beginPath(); ctx.arc(hx, hy, hr * .93, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  // everything still standing, back to front, with a soft shadow
  const stand = H.items.filter(it => it.fall == null && !it.gone).sort((a, b) => a.y - b.y);
  for (const it of stand) {
    const s = SIZE[it.tier] * M, x = it.x * W, y = it.y * Hh, w = it.wob ? Math.sin(it.wob * 18) * .18 * it.wob : 0;
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(x, y + s * .42, s * .36, s * .1, 0, 0, 7); ctx.fill();
    drawImg(it.e, x, y, s, it.rot * .3 + w);
  }
  // friendly eyes on the rim that look where the hole is going
  const ex = Math.max(-1, Math.min(1, (H.tx - H.x) * 12)), ey = Math.max(-1, Math.min(1, (H.ty - H.y) * 12));
  const er = Math.max(7, hr * .2), blink = H.chomp > .5 ? .35 : 1;
  for (const sx of [-1, 1]) {
    const cx = hx + sx * hr * .38, cy = hy - hr * .78;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#140a2e'; ctx.lineWidth = Math.max(2, er * .18);
    ctx.beginPath(); ctx.ellipse(cx, cy, er, er * blink, 0, 0, 7); ctx.fill(); ctx.stroke();
    if (blink === 1) { ctx.fillStyle = '#140a2e'; ctx.beginPath(); ctx.arc(cx + ex * er * .35, cy + ey * er * .35, er * .5, 0, 7); ctx.fill(); }
  }
}

/* ---------- touch and mouse ---------- */
function aim(e) {
  const r = field.getBoundingClientRect(); if (!r.width) return;
  H.tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); H.ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
}
field.addEventListener('pointerdown', e => { T.unlock(); H.drag = true; try { field.setPointerCapture(e.pointerId); } catch (_) {} aim(e); $('hlHint').hidden = true; });
field.addEventListener('pointermove', e => { if (H.drag || e.pointerType === 'mouse') aim(e); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) field.addEventListener(t, () => { H.drag = false; });
field.addEventListener('contextmenu', e => e.preventDefault());

T.holeState = () => H;   // read by the automated tests
T.addGame('hole', {t: 'Hungry hole', m: 'holeM', start: newHole, stop: () => { H.run++; }, hear: () => T.say(['Drag the hole. Eat the small things first!'])});

T.boot();
}
