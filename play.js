/* Tiny Flyers: Little racer, Colouring, and Trace and colour.
   Uses the helpers app.js shares on window.TF. Drawings come from drawings.js. */
{
const T = window.TF, $ = T.$;
const src = e => `img/${T.code(e)}.svg`;
const INK = '#23203a';
const DRAW = window.TF_DRAW || [];
const drawItem = d => ({set: 'draw', name: d.name});
const colourItem = n => ({set: 'colours', name: n});

/* ================= Little racer ================= */
// A side-on road with three lanes. Tap a lane to steer. Catch stars; bumping a slow car only slows you down.
const track = $('track'), road = $('road'), ents = $('ents'), me = $('me');
const FAST = /[?&]fast\b/.test(location.search);           // short races, for testing
const RIVALS = [['🚙', false], ['🚕', false], ['🚌', true], ['🚚', true]];   // [picture, faces left so flip it]
const R = {on: false, raf: 0, lane: 1, dist: 0, len: FAST ? 2 : 11, slow: 0, ease: 0, list: [], got: 0, last: 0, spawn: 0, done: false, finish: null, scroll: 0, timers: [], tg: 100, cg: 200};
let W = 0, roadTop = 0, laneH = 0, car = 60;
function measure() {                    // sizes come from the track, so it fits phones, iPads and computers
  W = track.clientWidth;
  roadTop = road.offsetTop + 6; laneH = road.clientHeight / 3;
  car = Math.max(36, Math.min(laneH * .92, W * .2));
  track.style.setProperty('--car', car + 'px');
  const ch = $('clouds').parentNode.clientHeight, th = $('trees').parentNode.clientHeight;
  const ts = Math.round(th * 1.15), cs = Math.round(ch * .8);
  R.tg = Math.round(ts * 1.6); R.cg = Math.max(cs + 20, Math.round(W / 3));
  track.style.setProperty('--tree', ts + 'px'); track.style.setProperty('--tgap', (R.tg - ts) + 'px');
  track.style.setProperty('--cloud', cs + 'px'); track.style.setProperty('--cgap', (R.cg - cs) + 'px');
  const fill = (el, pic, n) => { if (el.children.length !== n) el.innerHTML = Array.from({length: n}, () => `<img src="${src(pic)}" alt="" draggable="false">`).join(''); };
  fill($('trees'), '🌳', Math.ceil(W / R.tg) + 2); fill($('clouds'), '☁️', Math.ceil(W / R.cg) + 2);
  placeMe(); for (const e of R.list) put(e);
}
const laneY = l => roadTop + laneH * (l + .5);
const meX = () => W * .05;
const mw = () => car * 1.5;             // the race car picture is long and flat, so it is drawn wider
function placeMe() { me.style.transform = `translate(${meX()}px,${laneY(R.lane) - mw() / 2}px)`; }
function put(e) {
  if (e.kind === 'finish') { e.el.style.transform = `translateX(${e.x}px)`; e.el.style.top = roadTop + 'px'; e.el.style.height = laneH * 3 + 'px'; return; }
  const s = e.kind === 'star' ? car * .7 : car;
  e.el.style.transform = `translate(${e.x}px,${laneY(e.lane) - s / 2}px)`;
}
function spawn() {
  const busy = new Set(R.list.filter(e => e.kind === 'car' && e.x > W * .7).map(e => e.lane));
  let lane = Math.floor(Math.random() * 3);
  if (busy.has(lane)) lane = [0, 1, 2].find(l => !busy.has(l)) ?? lane;
  const star = Math.random() < .6 || busy.size >= 2;      // never block every lane
  const el = document.createElement('div');
  let e;
  if (star) { el.className = 'ent st'; el.innerHTML = `<img src="${src('⭐')}" alt="" draggable="false">`; e = {kind: 'star', lane, x: W + 20, v: 0, el}; }
  else {
    const [pic, flip] = RIVALS[Math.floor(Math.random() * RIVALS.length)];
    el.className = 'ent car' + (flip ? ' flip' : ''); el.innerHTML = `<img src="${src(pic)}" alt="" draggable="false">`;
    e = {kind: 'car', lane, x: W + 20, v: .12, el};
  }
  ents.appendChild(el); R.list.push(e); put(e);
}
function frame(t) {
  if (!R.on) return;
  const dt = Math.min(.05, R.last ? (t - R.last) / 1000 : 0); R.last = t;
  R.ease = Math.min(1, R.ease + dt * .7);
  if (R.slow > 0) R.slow -= dt;
  const v = W * .32 * R.ease * (R.slow > 0 ? .45 : 1);
  R.dist += v * dt; R.scroll += v * dt;
  road.style.setProperty('--rx', (-(R.scroll % 76)) + 'px');
  $('trees').style.transform = `translateX(${-(R.scroll * .6 % R.tg)}px)`;
  $('clouds').style.transform = `translateX(${-(R.scroll * .12 % R.cg)}px)`;
  const p = Math.min(1, R.dist / (R.len * W));
  $('raceBar').style.width = (p * 100).toFixed(1) + '%';
  R.spawn -= dt;
  if (R.spawn <= 0 && p < .9) { spawn(); R.spawn = .9 + Math.random() * .9; }
  if (p >= .96 && !R.finish) { const el = document.createElement('div'); el.className = 'fin'; R.finish = {kind: 'finish', x: W + 10, v: 0, el}; ents.appendChild(el); R.list.push(R.finish); }
  const mx = meX();
  for (const e of R.list) {
    e.x -= (v - e.v * W * R.ease) * dt;
    put(e);
    if (e.kind === 'finish') { if (e.x <= mx + mw() * .6) return win(); continue; }
    if (e.hit || e.lane !== R.lane) continue;
    const s = e.kind === 'star' ? car * .7 : car;
    if (e.x < mx + mw() * .85 && e.x + s * .8 > mx + mw() * .15) {
      e.hit = true;
      if (e.kind === 'star') { R.got++; $('raceN').textContent = R.got; T.replay($('raceN'), 'bump'); e.el.classList.add('got'); T.tone([880, 1320], .12, .07); }
      else { R.slow = 1; T.replay(me, 'bump'); e.el.classList.add('got'); T.tone([200, 150], .2, .08); T.say(['Oops! Beep beep!']); }
    }
  }
  R.list = R.list.filter(e => { if (e.x < -car * 2) { e.el.remove(); return false; } return true; });
  R.raf = requestAnimationFrame(frame);
}
function win() {
  R.on = false; R.done = true; cancelAnimationFrame(R.raf);
  $('raceBar').style.width = '100%';
  T.addStar(me);
  const caught = R.got ? [R.got === 1 ? 'You caught {n} star!' : 'You caught {n} stars!', {n: R.got}] : '';
  T.cheer(me, {big: true, speak: ['You won the race!', caught]});
  $('roverT').textContent = T.L('You won the race!') + (R.got ? ` ⭐ ${R.got}` : '');
  R.timers.push(setTimeout(() => { $('rover').hidden = false; }, 1300));
}
function stopRace() { R.on = false; cancelAnimationFrame(R.raf); R.timers.forEach(clearTimeout); R.timers = []; }
function newRace(speak) {
  stopRace();
  T.paint();
  ents.innerHTML = ''; R.list = []; R.finish = null; R.dist = 0; R.scroll = 0; R.slow = 0; R.ease = 0;
  R.got = 0; R.done = false; R.lane = 1; R.spawn = 1.2; R.last = 0;
  $('raceN').textContent = '0'; $('raceBar').style.width = '0%'; $('rover').hidden = true;
  measure();
  if (speak) T.say(['Ready, set, go!']);
  for (const [w, ms] of [['Ready…', 0], ['Set…', 750], ['Go!', 1500]]) R.timers.push(setTimeout(() => T.banner(w, 700), ms));
  R.timers.push(setTimeout(() => { R.on = true; R.last = 0; R.raf = requestAnimationFrame(frame); }, 1700));
}
function steer(l) { l = Math.max(0, Math.min(2, l)); if (l === R.lane || R.done) return; R.lane = l; placeMe(); T.tone([440 + l * 80], .08, .05); }
track.addEventListener('pointerdown', e => {
  if (R.done || e.target.closest('button')) return;
  const y = e.clientY - track.getBoundingClientRect().top;
  steer(Math.floor((y - roadTop) / laneH));
});
$('againB').addEventListener('click', () => newRace(true));
document.addEventListener('visibilitychange', () => {
  if (T.view() !== 'race' || R.done) return;
  if (document.hidden) { R.on = false; cancelAnimationFrame(R.raf); }
  else if (!R.on && R.ease > 0) { R.on = true; R.last = 0; R.raf = requestAnimationFrame(frame); }
});
T.observe(track);
T.addGame('race', {t: 'Little racer', m: 'raceM', start: newRace, stop: stopRace, fit: measure,
  hear: () => T.say(['Tap a lane to drive there. Catch the stars!']),
  key: e => { if (e.key === 'ArrowUp') steer(R.lane - 1); else if (e.key === 'ArrowDown') steer(R.lane + 1); }});

/* ================= Shared painting bits ================= */
const COLOURS10 = [['#e53935', 'Red'], ['#fb8c00', 'Orange'], ['#fdd835', 'Yellow'], ['#43a047', 'Green'], ['#1e88e5', 'Blue'],
  ['#8e24aa', 'Purple'], ['#ec407a', 'Pink'], ['#8d6e63', 'Brown'], ['#2b2b2b', 'Black'], ['#ffffff', 'White']];
const COLOURS5 = [['#e53935', 'Red'], ['#fdd835', 'Yellow'], ['#43a047', 'Green'], ['#1e88e5', 'Blue'], ['#ec407a', 'Pink']];
function palette(el, list, pick) {
  el.innerHTML = list.map(([c, n], i) => `<button class="sw" style="--sw:${c}" data-c="${c}" data-n="${n}" aria-label="${n}" aria-pressed="${i === 0}"></button>`).join('');
  el.onclick = e => {
    const b = e.target.closest('.sw'); if (!b) return;
    for (const x of el.children) x.setAttribute('aria-pressed', x === b);
    pick(b.dataset.c); T.say([['{X}', {x: colourItem(b.dataset.n)}]]); T.tone([660], .1, .05);
  };
}
const region = (r, i) => r[0].replace(/^<(\w+)/, `<$1 class="rg" data-r="${i}" fill="#fff"`);
const svgPt = (svg, e) => { const m = svg.getScreenCTM(); const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return {x: p.x, y: p.y}; };
const pickDrawing = game => { const n = T.pickNext(game, DRAW.map(d => d.name)); return DRAW.find(d => d.name === n) || DRAW[0]; };
// The finished drawing in its own colours, as an SVG string (Jigsaw uses this).
T.drawingSVG = d => {
  const reg = r => r[0].replace(/^<(\w+)/, `<$1 fill="${r[1]}"`);
  const all = [...(d.scene || []), ...(d.back || []), [`<path d="${d.main[0]}"/>`, d.main[1]], ...(d.parts || [])];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${all.map(reg).join('')}</g><g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round">${d.det || ''}</g></svg>`;
};
T.DRAW = DRAW;

/* ================= Colouring (10 colours) ================= */
const P = {d: null, col: COLOURS10[0][0], done: false, filled: new Set(), total: 0}, cS = $('colorS');
palette($('colorPal'), COLOURS10, c => { P.col = c; });
function newColour(speak) {
  T.paint();
  const d = P.d = pickDrawing('colour'); P.done = false; P.filled = new Set();
  const regions = [...(d.scene || []), ...(d.back || []), [`<path d="${d.main[0]}"/>`, d.main[1]], ...(d.parts || [])];
  P.total = regions.length;
  cS.innerHTML = `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${regions.map(region).join('')}</g>` +
    `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" pointer-events="none">${d.det || ''}</g>`;
  cS.setAttribute('aria-label', 'A picture to colour: ' + d.name);
  $('colorQ').textContent = T.L(["Let's colour the {x}!", {x: drawItem(d)}]);
  if (speak) T.say([["Let's colour the {x}!", {x: drawItem(d)}], 'Pick a colour, then tap.']);
}
cS.addEventListener('click', e => {
  const r = e.target.closest('.rg'); if (!r) return;
  r.setAttribute('fill', P.col); T.tone([520 + Math.random() * 200], .1, .06);
  if (P.col !== '#ffffff') P.filled.add(r.dataset.r); else P.filled.delete(r.dataset.r);
  if (!P.done && P.filled.size >= Math.ceil(P.total * .75)) {      // most of it coloured: celebrate, keep painting if they like
    P.done = true; $('colorQ').textContent = T.L('What a beautiful picture!');
    T.addStar(cS); T.cheer(cS, {big: true, speak: ['What a beautiful picture!']});
  }
});
T.addGame('colour', {t: 'Colouring', m: 'colorM', start: newColour, hear: () => T.say(['Pick a colour, then tap the picture.'])});

/* ================= Trace and colour (5 colours) ================= */
// Follow the dotted outline roughly; once most of it is covered, the drawing appears and can be coloured.
const TR = {d: null, pts: [], cov: [], step: 'trace', col: COLOURS5[0][0], done: false, drawing: false, last: null, trail: []};
const tS = $('traceS'), REACH = 30;            // how close (in picture units, out of 300) counts as "on the line"
palette($('tracePal'), COLOURS5, c => { TR.col = c; });
function newTrace(speak) {
  T.paint();
  const d = TR.d = pickDrawing('trace'); TR.step = 'trace'; TR.done = false; TR.drawing = false; TR.trail = [];
  const extra = [...(d.back || []), ...(d.parts || [])];
  tS.innerHTML = `<g id="trBack" stroke="${INK}" stroke-width="4" stroke-linejoin="round" visibility="hidden">${(d.back || []).map((r, i) => region(r, 'b' + i)).join('')}</g>` +
    `<path class="rg" data-r="0" d="${d.main[0]}" fill="none" stroke="none" pointer-events="none" id="trFill"/>` +
    `<g id="trParts" stroke="${INK}" stroke-width="4" stroke-linejoin="round" visibility="hidden">${(d.parts || []).map((r, i) => region(r, i + 1)).join('')}</g>` +
    `<path id="trGuide" d="${d.main[0]}" fill="none" stroke="${INK}" stroke-opacity=".38" stroke-width="8" stroke-linecap="round" stroke-dasharray="0.1 17" pointer-events="none"/>` +
    `<path id="trDone" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>` +
    `<g id="trDet" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" pointer-events="none" visibility="hidden">${d.det || ''}</g>` +
    `<polyline id="trTrail" fill="none" stroke="#ff7a6b" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity=".55" pointer-events="none"/>` +
    `<circle id="trStart" r="13" fill="#2ec27e" stroke="#fff" stroke-width="4" pointer-events="none"/>`;
  TR.extra = extra.length;
  const g = $('trGuide'), L = g.getTotalLength(), n = Math.max(80, Math.min(260, Math.round(L / 6)));
  TR.pts = Array.from({length: n}, (_, i) => { const p = g.getPointAtLength(L * i / n); return {x: p.x, y: p.y}; });
  TR.cov = new Array(n).fill(false);
  $('trStart').setAttribute('cx', TR.pts[0].x); $('trStart').setAttribute('cy', TR.pts[0].y);
  $('tracePal').hidden = true;
  $('traceQ').textContent = T.L(["Let's draw the {x}!", {x: drawItem(d)}]);
  tS.setAttribute('aria-label', 'Dotted outline to trace: ' + d.name);
  if (speak) T.say([["Let's draw the {x}!", {x: drawItem(d)}], 'Follow the dots with your finger.']);
}
function cover(p) {
  let hit = false;
  for (let i = 0; i < TR.pts.length; i++) {
    if (TR.cov[i]) continue;
    const dx = TR.pts[i].x - p.x, dy = TR.pts[i].y - p.y;
    if (dx * dx + dy * dy < REACH * REACH) { TR.cov[i] = true; hit = true; }
  }
  return hit;
}
function drawDone() {
  const P2 = TR.pts, c = TR.cov, n = P2.length; let d = '', run = false;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (c[i] && c[j]) { if (!run) d += `M${P2[i].x.toFixed(1)} ${P2[i].y.toFixed(1)}`; d += `L${P2[j].x.toFixed(1)} ${P2[j].y.toFixed(1)}`; run = true; }
    else { if (c[i] && !run) d += `M${P2[i].x.toFixed(1)} ${P2[i].y.toFixed(1)}h.1`; run = false; }
  }
  $('trDone').setAttribute('d', d);
}
function traceMove(p) {
  const a = TR.last || p, dist = Math.hypot(p.x - a.x, p.y - a.y), steps = Math.max(1, Math.ceil(dist / 5));
  let hit = false;
  for (let k = 1; k <= steps; k++) hit = cover({x: a.x + (p.x - a.x) * k / steps, y: a.y + (p.y - a.y) * k / steps}) || hit;
  TR.last = p;
  TR.trail.push(p); if (TR.trail.length > 24) TR.trail.shift();
  $('trTrail').setAttribute('points', TR.trail.map(q => q.x.toFixed(1) + ',' + q.y.toFixed(1)).join(' '));
  if (hit) { drawDone(); if (TR.cov.filter(Boolean).length / TR.cov.length >= .86) outlineDone(); }
}
function outlineDone() {
  const d = TR.d;
  TR.step = 'colour'; TR.drawing = false;
  $('trDone').setAttribute('d', d.main[0]); $('trGuide').remove(); $('trTrail').remove(); $('trStart').remove();
  const f = $('trFill'); f.setAttribute('fill', '#fff'); f.setAttribute('pointer-events', 'auto');
  for (const id of ['trBack', 'trParts', 'trDet']) $(id).setAttribute('visibility', 'visible');
  $('tracePal').hidden = false;
  $('traceQ').textContent = T.L(['You drew the {x}!', {x: drawItem(d)}]) + ' ' + T.L('Now colour it in.');
  T.addStar(tS); T.cheer(tS, {speak: [['You drew the {x}!', {x: drawItem(d)}], 'Now colour it in.']});
}
tS.addEventListener('pointerdown', e => {
  if (TR.step !== 'trace') return;
  e.preventDefault();
  TR.drawing = true; TR.last = null; TR.trail = [];
  try { tS.setPointerCapture(e.pointerId); } catch (err) {}
  const s = $('trStart'); if (s) s.style.display = 'none';
  traceMove(svgPt(tS, e));
});
tS.addEventListener('pointermove', e => { if (TR.drawing && TR.step === 'trace') traceMove(svgPt(tS, e)); });
for (const ev of ['pointerup', 'pointercancel']) tS.addEventListener(ev, () => { TR.drawing = false; TR.last = null; TR.trail = []; const tr = $('trTrail'); if (tr) tr.setAttribute('points', ''); });
tS.addEventListener('click', e => {
  if (TR.step !== 'colour') return;
  const r = e.target.closest('.rg'); if (!r) return;
  r.setAttribute('fill', TR.col); T.tone([520 + Math.random() * 200], .1, .06);
  if (r.dataset.r === '0' && !TR.done) {
    TR.done = true;
    $('traceQ').textContent = T.L(['What a lovely {x}!', {x: drawItem(TR.d)}]);
    T.addStar(tS); T.cheer(tS, {big: true, speak: [['What a lovely {x}!', {x: drawItem(TR.d)}]]});
  }
});
T.addGame('trace', {t: 'Trace and colour', m: 'traceM', start: newTrace,
  hear: () => T.say(TR.step === 'trace' ? ['Follow the dots with your finger.'] : ['Pick a colour, then tap your picture.'])});
}
