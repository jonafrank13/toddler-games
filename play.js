/* Tiny Flyers: Little racer, Colouring, and Trace and colour.
   Uses the helpers that app.js shares on window.TF, then starts the app with TF.boot(). */
{
const T = window.TF, $ = T.$;
const code = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
const src = e => `img/${code(e)}.svg`;
const INK = '#23203a';

/* ================= Little racer ================= */
// A side-on road with three lanes. Tap a lane to steer. Catch stars; bumping a slow car only slows you down.
const track = $('track'), road = $('road'), ents = $('ents'), me = $('me');
const FAST = /[?&]fast\b/.test(location.search);           // short races, for testing
const RIVALS = [['🚙', false], ['🚕', false], ['🚌', true], ['🚚', true]];   // [picture, faces left so flip it]
const R = {on: false, raf: 0, lane: 1, dist: 0, len: FAST ? 2 : 11, slow: 0, ease: 0, list: [], got: 0, last: 0, spawn: 0, done: false, finish: null, scroll: 0, timers: []};
let W = 0, roadTop = 0, laneH = 0, car = 60;

function measure() {                    // sizes come from the track, so it fits phones, iPads and computers
  W = track.clientWidth;
  roadTop = road.offsetTop + 6; laneH = road.clientHeight / 3;
  car = Math.max(36, Math.min(laneH * .92, W * .2));
  track.style.setProperty('--car', car + 'px');
  // clouds and trees slide past at different speeds; evenly spaced so they loop without a seam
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
const mw = () => car * 1.5;              // the race car picture is long and flat, so it is drawn wider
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
  if (star) {
    el.className = 'ent st'; el.innerHTML = `<img src="${src('⭐')}" alt="" draggable="false">`;
    e = {kind: 'star', lane, x: W + 20, v: 0, el};
  } else {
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
  if (p >= .96 && !R.finish) {
    const el = document.createElement('div'); el.className = 'fin';
    R.finish = {kind: 'finish', x: W + 10, v: 0, el}; ents.appendChild(el); R.list.push(R.finish);
  }
  const mx = meX();
  for (const e of R.list) {
    e.x -= (v - e.v * W * R.ease) * dt;
    put(e);
    if (e.kind === 'finish') { if (e.x <= mx + mw() * .6) return win(); continue; }
    if (e.hit || e.lane !== R.lane) continue;
    const s = e.kind === 'star' ? car * .7 : car;
    if (e.x < mx + mw() * .85 && e.x + s * .8 > mx + mw() * .15) {
      e.hit = true;
      if (e.kind === 'star') {
        R.got++; $('raceN').textContent = R.got; T.replay($('raceN'), 'bump');
        e.el.classList.add('got'); T.tone([880, 1320], .12, .07);
      } else {
        R.slow = 1; T.replay(me, 'bump'); e.el.classList.add('got'); T.tone([200, 150], .2, .08);
        T.say(['Oops! Beep beep!']);
      }
    }
  }
  R.list = R.list.filter(e => { if (e.x < -car * 2) { e.el.remove(); return false; } return true; });
  R.raf = requestAnimationFrame(frame);
}
function win() {
  R.on = false; R.done = true; cancelAnimationFrame(R.raf);
  $('raceBar').style.width = '100%';
  T.addStar(me);
  T.cheer(me, {big: true, speak: ['You won the race!', R.got ? `You caught ${R.got} star${R.got === 1 ? '' : 's'}!` : '']});
  $('roverT').textContent = R.got ? `You won! ${R.got} star${R.got === 1 ? '' : 's'}` : 'You won the race!';
  R.timers.push(setTimeout(() => { $('rover').hidden = false; }, 1300));
}
function stopRace() {
  R.on = false; cancelAnimationFrame(R.raf);
  R.timers.forEach(clearTimeout); R.timers = [];
}
function newRace(speak) {
  stopRace();
  T.paint();
  ents.innerHTML = ''; R.list = []; R.finish = null; R.dist = 0; R.scroll = 0; R.slow = 0; R.ease = 0;
  R.got = 0; R.done = false; R.lane = 1; R.spawn = 1.2; R.last = 0;
  $('raceN').textContent = '0'; $('raceBar').style.width = '0%'; $('rover').hidden = true;
  measure();
  if (speak) T.say(['Ready, set, go!']);
  const steps = [['Ready…', 0], ['Set…', 750], ['Go!', 1500]];
  for (const [w, ms] of steps) R.timers.push(setTimeout(() => T.banner(w, 700), ms));
  R.timers.push(setTimeout(() => { R.on = true; R.last = 0; R.raf = requestAnimationFrame(frame); }, 1700));
}
function steer(l) {
  l = Math.max(0, Math.min(2, l));
  if (l === R.lane || R.done) return;
  R.lane = l; placeMe(); T.tone([440 + l * 80], .08, .05);
}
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
  el.innerHTML = list.map(([c, n], i) => `<button class="sw" style="--sw:${c}" data-c="${c}" aria-label="${n}" aria-pressed="${i === 0}"></button>`).join('');
  el.onclick = e => {
    const b = e.target.closest('.sw'); if (!b) return;
    for (const x of el.children) x.setAttribute('aria-pressed', x === b);
    pick(b.dataset.c); T.say([b.getAttribute('aria-label')]); T.tone([660], .1, .05);
  };
}
const region = (el, i) => el.replace(/^<(\w+)/, `<$1 class="rg" data-r="${i}" fill="#fff"`);
const svgPt = (svg, e) => { const m = svg.getScreenCTM(); const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return {x: p.x, y: p.y}; };

/* ================= Colouring (10 colours) ================= */
const BG = '<rect x="2" y="2" width="296" height="296" rx="20"/>';
const GROUND = 'V278 Q298 298 278 298 H22 Q2 298 2 278 Z';
const petals = [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="150" cy="60" rx="22" ry="32" transform="rotate(${a} 150 104)"/>`);
const PICS = [
  {name: 'house', regions: [BG, '<circle cx="245" cy="58" r="28"/>', `<path d="M2 238 H298 ${GROUND}"/>`, '<path d="M188 112 V66 H214 V132 Z"/>',
    '<path d="M72 150 H228 V252 H72 Z"/>', '<path d="M54 156 L150 78 L246 156 Z"/>', '<path d="M130 252 V200 Q150 186 170 200 V252 Z"/>',
    '<path d="M88 172 H120 V204 H88 Z"/>', '<path d="M180 172 H212 V204 H180 Z"/>'],
   det: '<path d="M104 172 V204 M88 188 H120 M196 172 V204 M180 188 H212"/><circle cx="160" cy="228" r="4" fill="#23203a"/>'},
  {name: 'fish', regions: [BG, '<circle cx="232" cy="70" r="14"/>', '<circle cx="256" cy="40" r="9"/>', '<circle cx="212" cy="38" r="7"/>',
    '<path d="M30 298 C 18 258 48 236 32 196 C 58 226 60 262 56 298 Z"/>', '<path d="M262 298 C 254 266 282 246 270 214 C 292 240 292 270 286 298 Z"/>',
    `<path d="M2 268 Q 80 252 150 266 T 298 262 ${GROUND}"/>`, '<path d="M206 150 L258 106 L248 150 L258 194 Z"/>',
    '<path d="M108 106 C 120 74 160 72 172 106 Z"/>', '<path d="M40 150 C 80 88 172 88 212 150 C 172 212 80 212 40 150 Z"/>',
    '<path d="M118 110 C 129 132 129 168 118 190 L138 193 C 149 168 149 132 138 107 Z"/>', '<circle cx="78" cy="140" r="11"/>'],
   det: '<circle cx="80" cy="140" r="5" fill="#23203a"/><path d="M52 162 Q62 168 72 163"/>'},
  {name: 'flower', regions: [BG, '<path d="M144 128 H156 V222 H144 Z"/>', '<ellipse cx="120" cy="184" rx="26" ry="12" transform="rotate(-30 120 184)"/>',
    '<ellipse cx="180" cy="168" rx="26" ry="12" transform="rotate(30 180 168)"/>', ...petals, '<circle cx="150" cy="104" r="25"/>',
    '<path d="M98 226 H202 L188 290 H112 Z"/>', '<rect x="90" y="214" width="120" height="22" rx="6"/>'],
   det: '<circle cx="142" cy="98" r="3.5" fill="#23203a"/><circle cx="158" cy="98" r="3.5" fill="#23203a"/><path d="M140 111 Q150 119 160 111"/>'},
  {name: 'car', regions: [BG, '<circle cx="250" cy="52" r="24"/>', `<path d="M2 236 H298 ${GROUND}"/>`,
    '<path d="M28 214 V176 Q30 160 48 157 L92 152 L124 110 H198 L232 152 L262 158 Q274 164 274 180 V214 Z"/>',
    '<path d="M134 120 H158 V150 H108 Z"/>', '<path d="M168 120 H194 L220 150 H168 Z"/>', '<circle cx="84" cy="216" r="28"/>',
    '<circle cx="220" cy="216" r="28"/>', '<circle cx="84" cy="216" r="11"/>', '<circle cx="220" cy="216" r="11"/>', '<circle cx="262" cy="176" r="7"/>'],
   det: '<path d="M20 272 H60 M110 272 H150 M200 272 H240 M163 156 V204"/>'},
  {name: 'butterfly', regions: [BG, '<ellipse cx="108" cy="196" rx="44" ry="36" transform="rotate(28 108 196)"/>',
    '<ellipse cx="192" cy="196" rx="44" ry="36" transform="rotate(-28 192 196)"/>', '<ellipse cx="98" cy="112" rx="60" ry="46" transform="rotate(-28 98 112)"/>',
    '<ellipse cx="202" cy="112" rx="60" ry="46" transform="rotate(28 202 112)"/>', '<circle cx="88" cy="106" r="16"/>', '<circle cx="212" cy="106" r="16"/>',
    '<circle cx="108" cy="200" r="12"/>', '<circle cx="192" cy="200" r="12"/>', '<ellipse cx="150" cy="158" rx="13" ry="66"/>', '<circle cx="150" cy="82" r="17"/>'],
   det: '<path d="M142 68 Q128 40 112 34 M158 68 Q172 40 188 34"/><circle cx="112" cy="34" r="5" fill="#23203a"/><circle cx="188" cy="34" r="5" fill="#23203a"/>'},
  {name: 'ice cream', regions: [BG, '<path d="M108 168 L150 284 L192 168 Z"/>', '<circle cx="150" cy="150" r="46"/>', '<circle cx="150" cy="96" r="38"/>', '<circle cx="150" cy="50" r="13"/>'],
   det: '<path d="M124 200 H176 M134 228 H166 M150 37 Q154 24 164 20"/>'},
  {name: 'rocket', regions: [BG, '<circle cx="62" cy="70" r="30"/>', '<path d="M240 50 l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z"/>',
    '<path d="M250 190 l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z"/>', '<path d="M130 236 Q150 296 170 236 Z"/>',
    '<path d="M112 186 L78 240 L116 234 Z"/>', '<path d="M188 186 L222 240 L184 234 Z"/>', '<path d="M112 238 V124 Q112 64 150 30 Q188 64 188 124 V238 Z"/>',
    '<circle cx="150" cy="122" r="22"/>'],
   det: '<path d="M24 82 Q62 56 100 62"/>'}
];
const art2 = name => /^[aeiou]/.test(name) ? 'an ' + name : 'a ' + name;
const P = {i: -1, col: COLOURS10[0][0], done: false, filled: new Set()}, cS = $('colorS');
palette($('colorPal'), COLOURS10, c => { P.col = c; });
function newColour(speak) {
  T.paint();
  P.i = (P.i + 1) % PICS.length; P.done = false; P.filled = new Set();
  const pic = PICS[P.i];
  cS.innerHTML = `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${pic.regions.map(region).join('')}</g>` +
    `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" pointer-events="none">${pic.det}</g>`;
  cS.setAttribute('aria-label', 'A picture of ' + art2(pic.name) + ' to colour');
  $('colorQ').textContent = `Colour ${art2(pic.name)}`;
  if (speak) T.say([`Let's colour ${art2(pic.name)}!`, 'Pick a colour, then tap.']);
}
cS.addEventListener('click', e => {
  const r = e.target.closest('.rg'); if (!r) return;
  r.setAttribute('fill', P.col); T.tone([520 + Math.random() * 200], .1, .06);
  if (P.col !== '#ffffff') P.filled.add(r.dataset.r); else P.filled.delete(r.dataset.r);
  const total = PICS[P.i].regions.length;
  if (!P.done && P.filled.size >= total) {
    P.done = true; $('colorQ').textContent = 'What a beautiful picture!';
    T.addStar(cS); T.cheer(cS, {big: true, speak: ['What a beautiful picture!']});
  }
});
T.addGame('colour', {t: 'Colouring', m: 'colorM', start: newColour,
  hear: () => T.say(['Pick a colour, then tap the picture.'])});

/* ================= Trace and colour (5 colours) ================= */
const starPath = (() => {
  let d = '';
  for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? 50 : 118; d += (i ? 'L' : 'M') + (150 + r * Math.cos(a)).toFixed(1) + ' ' + (162 + r * Math.sin(a)).toFixed(1) + ' '; }
  return d + 'Z';
})();
const TRACES = [
  {name: 'circle', d: 'M150 45 A105 105 0 1 1 149.9 45 Z'},
  {name: 'heart', d: 'M150 252 C 70 196 34 150 44 104 C 54 60 118 50 150 100 C 182 50 246 60 256 104 C 266 150 230 196 150 252 Z'},
  {name: 'star', d: starPath},
  {name: 'triangle', d: 'M150 48 L262 248 L38 248 Z'},
  {name: 'square', d: 'M60 60 H240 V240 H60 Z'},
  {name: 'apple', d: 'M150 100 C 124 80 60 78 56 145 C 52 210 104 262 150 246 C 196 262 248 210 244 145 C 240 78 176 80 150 100 Z',
   parts: ['<path d="M154 96 C 160 64 192 52 210 58 C 200 84 178 98 154 96 Z"/>'], det: '<path d="M150 100 L144 64"/>'},
  {name: 'fish', d: 'M42 150 C 84 86 176 86 214 150 L262 108 L252 150 L262 192 L214 150 C 176 214 84 214 42 150 Z',
   det: '<circle cx="84" cy="140" r="8" fill="#23203a"/><path d="M56 166 Q66 172 76 167"/>'},
  {name: 'house', d: 'M60 145 L150 62 L240 145 V250 H60 Z',
   parts: ['<path d="M128 250 V198 H172 V250 Z"/>', '<path d="M78 165 H114 V200 H78 Z"/>', '<path d="M186 165 H222 V200 H186 Z"/>']},
  {name: 'cloud', d: 'M85 215 C 42 215 40 160 82 156 C 80 112 140 100 156 138 C 172 98 236 108 226 152 C 268 152 268 215 226 215 Z'},
  {name: 'balloon', d: 'M150 48 C 214 48 236 118 212 170 C 198 200 172 216 150 222 C 128 216 102 200 88 170 C 64 118 86 48 150 48 Z',
   parts: ['<path d="M142 232 L158 232 L150 220 Z"/>'], det: '<path d="M150 232 C 138 252 162 266 150 288"/>'}
];
const TR = {i: -1, pts: [], cov: [], step: 'trace', col: COLOURS5[0][0], done: false, drawing: false, last: null, trail: []};
const tS = $('traceS'), REACH = 30;            // how close (in picture units, out of 300) counts as "on the line"
palette($('tracePal'), COLOURS5, c => { TR.col = c; });
function newTrace(speak) {
  T.paint();
  TR.i = (TR.i + 1) % TRACES.length; TR.step = 'trace'; TR.done = false; TR.drawing = false; TR.trail = [];
  const t = TRACES[TR.i];
  tS.innerHTML = `<path class="rg" data-r="0" d="${t.d}" fill="none" stroke="none" pointer-events="none" id="trFill"/>` +
    `<g id="trParts" stroke="${INK}" stroke-width="5" stroke-linejoin="round" visibility="hidden">${(t.parts || []).map((x, i) => region(x, i + 1)).join('')}</g>` +
    `<path id="trGuide" d="${t.d}" fill="none" stroke="${INK}" stroke-opacity=".38" stroke-width="8" stroke-linecap="round" stroke-dasharray="0.1 17" pointer-events="none"/>` +
    `<path id="trDone" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>` +
    `<g id="trDet" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" pointer-events="none" visibility="hidden">${t.det || ''}</g>` +
    `<polyline id="trTrail" fill="none" stroke="#ff7a6b" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity=".55" pointer-events="none"/>` +
    `<circle id="trStart" r="13" fill="#2ec27e" stroke="#fff" stroke-width="4" pointer-events="none"/>`;
  const g = $('trGuide'), L = g.getTotalLength(), n = Math.max(60, Math.min(220, Math.round(L / 6)));
  TR.pts = Array.from({length: n}, (_, i) => { const p = g.getPointAtLength(L * i / n); return {x: p.x, y: p.y}; });
  TR.cov = new Array(n).fill(false);
  $('trStart').setAttribute('cx', TR.pts[0].x); $('trStart').setAttribute('cy', TR.pts[0].y);
  $('tracePal').hidden = true;
  $('traceQ').textContent = `Trace the ${t.name}: follow the dots`;
  tS.setAttribute('aria-label', `Dotted outline of ${art2(t.name)} to trace`);
  if (speak) T.say([`Let's draw ${art2(t.name)}!`, 'Follow the dots with your finger.']);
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
  if (hit) {
    drawDone();
    const done = TR.cov.filter(Boolean).length / TR.cov.length;
    if (done >= .86) outlineDone();
  }
}
function outlineDone() {
  const t = TRACES[TR.i];
  TR.step = 'colour'; TR.drawing = false;
  $('trDone').setAttribute('d', t.d); $('trGuide').remove(); $('trTrail').remove(); $('trStart').remove();
  const f = $('trFill'); f.setAttribute('fill', '#fff'); f.setAttribute('pointer-events', 'auto');
  $('trParts').setAttribute('visibility', 'visible'); $('trDet').setAttribute('visibility', 'visible');
  $('tracePal').hidden = false;
  $('traceQ').textContent = `You drew ${art2(t.name)}! Now colour it in`;
  T.addStar(tS); T.cheer(tS, {speak: [`You drew ${art2(t.name)}!`, 'Now colour it in.']});
}
tS.addEventListener('pointerdown', e => {
  if (TR.step !== 'trace') return;
  e.preventDefault();
  TR.drawing = true; TR.last = null; TR.trail = [];
  try { tS.setPointerCapture(e.pointerId); } catch (err) {}
  const st = $('trStart'); if (st) st.style.display = 'none';
  traceMove(svgPt(tS, e));
});
tS.addEventListener('pointermove', e => { if (TR.drawing && TR.step === 'trace') traceMove(svgPt(tS, e)); });
for (const ev of ['pointerup', 'pointercancel']) tS.addEventListener(ev, () => {
  TR.drawing = false; TR.last = null; TR.trail = [];
  const tr = $('trTrail'); if (tr) tr.setAttribute('points', '');
});
tS.addEventListener('click', e => {
  if (TR.step !== 'colour') return;
  const r = e.target.closest('.rg'); if (!r) return;
  r.setAttribute('fill', TR.col); T.tone([520 + Math.random() * 200], .1, .06);
  if (r.dataset.r === '0' && !TR.done) {
    TR.done = true;
    const t = TRACES[TR.i];
    $('traceQ').textContent = `What a lovely ${t.name}!`;
    T.addStar(tS); T.cheer(tS, {big: true, speak: [`What a lovely ${t.name}!`]});
  }
});
T.addGame('trace', {t: 'Trace and colour', m: 'traceM', start: newTrace,
  hear: () => T.say(TR.step === 'trace' ? ['Follow the dots with your finger.'] : ['Pick a colour, then tap your picture.'])});

T.boot();
}
