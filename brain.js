/* Tiny Flyers: thinking games with a level from Toddler (2–3) up to 2nd standard.
   Patterns, Jigsaw, Maze, Block puzzle and Number fun. Uses window.TF from app.js. */
{
const T = window.TF, $ = T.$, esc = T.esc;
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const item = (set, name) => T.BY[set + ':' + name] || {set, name};

T.addWords({
  hi: {'What comes next?': 'आगे क्या आएगा?', 'What is missing?': 'क्या ग़ायब है?', 'Put the pieces in the picture!': 'टुकड़ों को तस्वीर में लगाओ!',
    'Help the {x} get to the {y}!': '{x} को {y} तक पहुँचाओ!', 'Fill the box with all the blocks!': 'सारे ब्लॉक डिब्बे में भरो!',
    'How many?': 'कितने हैं?', 'Which side has more?': 'किस तरफ़ ज़्यादा है?', '{a} plus {b} equals?': '{a} जमा {b} कितने?',
    '{a} minus {b} equals?': '{a} घटा {b} कितने?', 'What number is missing?': 'कौन सी संख्या ग़ायब है?', 'Which is bigger?': 'कौन सा बड़ा है?',
    'This side!': 'यह तरफ़!', 'Level': 'स्तर'},
  ta: {'What comes next?': 'அடுத்து என்ன வரும்?', 'What is missing?': 'எது விடுபட்டுள்ளது?', 'Put the pieces in the picture!': 'துண்டுகளைப் படத்தில் பொருத்து!',
    'Help the {x} get to the {y}!': '{x} {y} இடம் போக உதவு!', 'Fill the box with all the blocks!': 'எல்லா கட்டைகளையும் பெட்டியில் நிரப்பு!',
    'How many?': 'எத்தனை?', 'Which side has more?': 'எந்தப் பக்கம் அதிகம்?', '{a} plus {b} equals?': '{a} கூட்டல் {b} எவ்வளவு?',
    '{a} minus {b} equals?': '{a} கழித்தல் {b} எவ்வளவு?', 'What number is missing?': 'எந்த எண் விடுபட்டுள்ளது?', 'Which is bigger?': 'எது பெரியது?',
    'This side!': 'இந்தப் பக்கம்!', 'Level': 'நிலை'}
});
T.addNames({hi: {extra: {Bone: 'हड्डी'}}, ta: {extra: {Bone: 'எலும்பு'}}});

// Each brain game gets a screen with a level picker and a question line; the game draws into .bA.
function screen(key, id, title, start) {
  const m = document.createElement('main');
  m.id = id; m.className = 'gm5'; m.hidden = true;
  m.innerHTML = `<div class="lvbar"><label class="lv"><span>Level</span><select aria-label="Level for ${esc(title)}">${T.LEVELS.map((l, i) => `<option value="${i + 1}">${esc(l)}</option>`).join('')}</select></label><p class="prompt" aria-live="polite"></p></div><div class="bA"></div>`;
  $('game').insertBefore(m, $('gf'));
  const sel = m.querySelector('select');
  sel.addEventListener('change', () => { T.setLevel(key, +sel.value); start(false); });
  return {m, sel, q: m.querySelector('.prompt'), a: m.querySelector('.bA'), lv: () => { sel.value = T.level(key); return T.level(key); }};
}
// Lay out a board and a tray of pieces side by side (wide) or stacked (tall).
function split(area, boardFrac) {
  const W = area.clientWidth, H = area.clientHeight, wide = W > H * 1.15, g = 14;
  if (wide) { const b = Math.min(H, W * boardFrac); return {wide, b, board: {x: 0, y: (H - b) / 2}, tray: {x: b + g, y: 0, w: W - b - g, h: H}}; }
  const b = Math.min(W, H * boardFrac); return {wide, b, board: {x: (W - b) / 2, y: 0}, tray: {x: 0, y: b + g, w: W, h: H - b - g}};
}
// Arrange pieces of size w x h in a tray rectangle at the largest scale (up to 1) that fits them all.
function trayPlaces(n, w, h, tray) {
  for (let s = 1; s > .15; s -= .05) {
    const pw = w * s + 10, ph = h * s + 10, cols = Math.max(1, Math.floor(tray.w / pw)), rows = Math.ceil(n / cols);
    if (rows * ph <= tray.h || s <= .2) {
      const used = Math.min(n, cols) * pw, x0 = tray.x + (tray.w - used) / 2 + 5, y0 = tray.y + Math.max(0, (tray.h - rows * ph) / 2) + 5;
      return Array.from({length: n}, (_, i) => ({x: x0 + (i % cols) * pw, y: y0 + Math.floor(i / cols) * ph, s}));
    }
  }
}
// Drag helper for pieces: calls drop(el, centreX, centreY) and returns where it landed.
function draggable(el, zone, drop) {
  let sx, sy, ox, oy, on = false;
  el.addEventListener('pointerdown', e => {
    if (el.classList.contains('lock')) return;
    e.preventDefault(); on = true; el.setPointerCapture(e.pointerId);
    const z = zone.getBoundingClientRect(), r = el.getBoundingClientRect();
    el.classList.add('drag'); el.style.zIndex = 50;
    sx = e.clientX; sy = e.clientY; ox = r.left - z.left; oy = r.top - z.top;
    el.style.transform = 'none'; el.style.left = ox + 'px'; el.style.top = oy + 'px';
    T.tone([600], .06, .04);
  });
  el.addEventListener('pointermove', e => { if (!on) return; el.style.left = (ox + e.clientX - sx) + 'px'; el.style.top = (oy + e.clientY - sy) + 'px'; });
  const up = () => { if (!on) return; on = false; el.classList.remove('drag'); el.style.zIndex = ''; drop(el, parseFloat(el.style.left), parseFloat(el.style.top)); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}

/* ================= Patterns ================= */
const PT = {ans: null, done: false};
const pat = screen('patterns', 'patM', 'Patterns', s => newPattern(s));
function newPattern(speak) {
  T.paint();
  const lv = pat.lv(); PT.done = false;
  let seq, blank, opts, kind;
  if (lv <= 4) {
    kind = 'pic';
    const unit = pick({1: ['AB'], 2: ['AB', 'AAB', 'ABB'], 3: ['ABC', 'AABB', 'ABB', 'AAB'], 4: ['ABCD', 'AABC', 'ABAC', 'ABCB', 'ABBC']}[lv]);
    const letters = [...new Set(unit)], used = new Set(), pics = {};
    const pool = T.pool(12);
    for (const L of letters) { let it; do it = pick(pool); while (used.has(it.set + it.id) || [...used].some(u => u.startsWith(it.set)) && used.size < 4 && Math.random() < .8); used.add(it.set + it.id); pics[L] = it; }
    const reps = lv === 1 ? 2 : unit.length <= 2 ? 3 : 2;
    const full = unit.repeat(reps + 1).split('');
    const show = unit.length * reps + 1;
    seq = full.slice(0, show).map(L => pics[L]);
    blank = lv === 4 && Math.random() < .5 ? unit.length * (reps - 1) + rnd(0, unit.length - 1) : show - 1;
    const ans = seq[blank];
    const others = letters.map(L => pics[L]).filter(p => p !== ans);
    const extra = T.shuffle(pool.filter(p => !seq.includes(p))).slice(0, 2);
    opts = T.shuffle([ans, ...others, ...extra].slice(0, {1: 2, 2: 3, 3: 3, 4: 4}[lv]));
    if (!opts.includes(ans)) opts[0] = ans;
    PT.ans = ans; opts = T.shuffle(opts);
  } else {
    kind = 'num';
    const steps = lv === 5 ? [1, 2, 10, 5] : [2, 3, 4, 5, 10, -1, -2, -5, -10];
    const step = pick(steps), len = lv === 5 ? 5 : 6;
    let start = step > 0 ? rnd(lv === 5 ? 1 : 2, lv === 5 ? 10 : 30) : rnd(len * -step + 1, lv === 5 ? 20 : 100);
    if (Math.abs(step) === 10 && step > 0) start = rnd(1, 9) * (lv === 5 ? 1 : 10) % 50 || 10;
    seq = Array.from({length: len}, (_, i) => start + step * i);
    blank = lv === 5 ? len - 1 : rnd(1, len - 1);
    const ans = seq[blank], near = new Set([ans]);
    for (const d of T.shuffle([step, -step, 1, -1, 2, 10, -10])) { if (near.size >= 4) break; if (ans + d >= 0) near.add(ans + d); }
    PT.ans = ans; opts = T.shuffle([...near]);
  }
  const tileOf = (x, i, cls = '') => kind === 'num' ? `<button class="pt num ${cls}" data-v="${x}" style="--i:${i}">${x}</button>` : `<button class="pt ${cls}" data-v="${esc(x.id)}" style="--i:${i}" aria-label="${esc(x.name)}"><span class="art">${T.art(x)}</span></button>`;
  const q = blank === seq.length - 1 ? 'What comes next?' : 'What is missing?';
  pat.q.textContent = T.L(q);
  pat.a.innerHTML = `<div class="prow">${seq.map((x, i) => i === blank ? `<span class="pt hole" id="ptHole">?</span>` : tileOf(x, i, 'seq')).join('')}</div><div class="popts">${opts.map((x, i) => tileOf(x, i, 'opt')).join('')}</div>`;
  sizePattern();
  if (speak) T.say([q]);
}
function sizePattern() {
  const row = pat.a.querySelector('.prow'); if (!row) return;
  const n = row.children.length, W = pat.a.clientWidth, H = pat.a.clientHeight;
  const s = Math.max(40, Math.min(130, (W - 8 * n) / n, H * .3));
  pat.a.style.setProperty('--pt', s + 'px');
  pat.a.style.setProperty('--po', Math.min(150, s * 1.25, (W - 40) / 4) + 'px');
}
pat.a.addEventListener('click', e => {
  const b = e.target.closest('.opt'); if (!b || PT.done || b.disabled) return;
  const v = b.dataset.v, ok = typeof PT.ans === 'number' ? +v === PT.ans : v === PT.ans.id;
  if (!ok) { T.replay(b, 'no'); b.disabled = true; b.classList.add('dim'); T.tone([300, 250], .18, .07); T.say(['Look again!']); return; }
  PT.done = true;
  const hole = $('ptHole'); hole.innerHTML = b.innerHTML; hole.classList.add('filled'); T.replay(hole, 'yay');
  T.addStar(hole); T.cheer(hole, {speak: typeof PT.ans === 'number' ? [['{n}!', {n: PT.ans}]] : [['{X}!', {x: PT.ans}]]});
  const my = T.round(); setTimeout(() => { if (my === T.round()) newPattern(true); }, 2300);
});
T.observe(pat.a);
T.addGame('patterns', {t: 'Patterns', m: 'patM', start: newPattern, fit: sizePattern, hear: () => T.say([pat.q.textContent === T.L('What is missing?') ? 'What is missing?' : 'What comes next?'])});

/* ================= Jigsaw ================= */
const JG = {d: null, pieces: [], placed: 0, total: 0};
const jig = screen('jigsaw', 'jigM', 'Jigsaw', s => newJigsaw(s));
const GRIDS = [[2, 1], [2, 2], [3, 2], [3, 3], [4, 3], [4, 4]];
function newJigsaw(speak) {
  T.paint();
  const lv = jig.lv(), [cols, rows] = GRIDS[lv - 1];
  const D = T.DRAW; const jn = T.pickNext('jigsaw', D.map(d => d.name)); JG.d = D.find(d => d.name === jn) || D[0];
  JG.cols = cols; JG.rows = rows; JG.total = cols * rows; JG.placed = 0; JG.lv = lv;
  JG.url = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(T.drawingSVG(JG.d))}")`;
  jig.q.textContent = T.L('Put the pieces in the picture!');
  jig.a.innerHTML = `<div class="jzone"><div class="jboard"></div></div>`;
  JG.zone = jig.a.firstChild; JG.board = JG.zone.firstChild;
  JG.pieces = T.shuffle(Array.from({length: JG.total}, (_, i) => ({c: i % cols, r: Math.floor(i / cols), at: false})));
  for (const p of JG.pieces) {
    const el = document.createElement('div'); el.className = 'jp'; p.el = el;
    JG.zone.appendChild(el);
    draggable(el, JG.zone, (e2, x, y) => dropJig(p, x, y));
  }
  layoutJig();
  if (speak) T.say(['Put the pieces in the picture!']);
}
function layoutJig() {
  if (!JG.zone) return;
  const L = split(jig.a, .62), b = L.b, w = b / JG.cols, h = b / JG.rows;
  JG.L = L; JG.w = w; JG.h = h;
  Object.assign(JG.board.style, {left: L.board.x + 'px', top: L.board.y + 'px', width: b + 'px', height: b + 'px'});
  const bs = JG.board.style;            // a faint copy of the picture helps at the easy levels
  bs.setProperty('--img', JG.url); bs.setProperty('--ghost', JG.lv <= 3 ? .35 : JG.lv === 4 ? .18 : 0); bs.setProperty('--gw', w + 'px'); bs.setProperty('--gh', h + 'px');
  const loose = JG.pieces.filter(p => !p.at), spots = trayPlaces(loose.length, w, h, L.tray);
  JG.pieces.forEach(p => {
    Object.assign(p.el.style, {width: w + 'px', height: h + 'px', backgroundImage: JG.url, backgroundSize: b + 'px ' + b + 'px', backgroundPosition: `${-p.c * w}px ${-p.r * h}px`});
    if (p.at) { Object.assign(p.el.style, {left: (L.board.x + p.c * w) + 'px', top: (L.board.y + p.r * h) + 'px', transform: 'none'}); }
    else { const s = spots[loose.indexOf(p)]; p.home = s; Object.assign(p.el.style, {left: s.x + 'px', top: s.y + 'px', transform: `scale(${s.s})`, transformOrigin: '0 0'}); }
  });
}
function dropJig(p, x, y) {
  const L = JG.L, tx = L.board.x + p.c * JG.w, ty = L.board.y + p.r * JG.h;
  if (Math.hypot(x - tx, y - ty) < Math.min(JG.w, JG.h) * .45) {
    p.at = true; p.el.classList.add('lock'); Object.assign(p.el.style, {left: tx + 'px', top: ty + 'px', transform: 'none'});
    T.tone([660, 880], .12, .07); JG.placed++;
    if (JG.placed === JG.total) { JG.board.classList.add('done'); T.addStar(JG.board); T.cheer(JG.board, {big: true, speak: [['{X}!', {x: {set: 'draw', name: JG.d.name}}]]}); }
  } else { T.tone([300], .12, .05); layoutJig(); }
}
T.observe(jig.a);
T.addGame('jigsaw', {t: 'Jigsaw', m: 'jigM', start: newJigsaw, fit: layoutJig, hear: () => T.say(['Put the pieces in the picture!'])});

/* ================= Maze ================= */
const MZ = {n: 3, walls: null, path: [], done: false};
const maze = screen('maze', 'mazeM', 'Maze', s => newMaze(s));
const THEMES = [[['animals', 'Mouse', '🐭'], ['food', 'Cheese', '🧀']], [['animals', 'Dog', '🐶'], ['extra', 'Bone', '🦴']], [['animals', 'Rabbit', '🐰'], ['food', 'Carrot', '🥕']],
  [['animals', 'Bee', '🐝'], ['outside', 'Flower', '🌸']], [['vehicles', 'Car', '🚗'], ['outside', 'House', '🏠']], [['animals', 'Monkey', '🐵'], ['food', 'Banana', '🍌']]];
function newMaze(speak) {
  T.paint();
  const lv = maze.lv(), n = [3, 4, 5, 6, 8, 10][lv - 1];
  MZ.n = n; MZ.done = false; MZ.theme = pick(THEMES);
  // walls: r[y][x] = wall on the right of a cell, d[y][x] = wall below it; carved with a random depth-first walk
  const r = Array.from({length: n}, () => Array(n).fill(true)), d = Array.from({length: n}, () => Array(n).fill(true));
  const seen = Array.from({length: n}, () => Array(n).fill(false)), stack = [[0, 0]]; seen[0][0] = true;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !seen[b][a]);
    if (!nb.length) { stack.pop(); continue; }
    const [a, b] = pick(nb);
    if (a > x) r[y][x] = false; if (a < x) r[y][a] = false; if (b > y) d[y][x] = false; if (b < y) d[b][x] = false;
    seen[b][a] = true; stack.push([a, b]);
  }
  MZ.walls = {r, d}; MZ.path = [[0, 0]];
  const [[s1, s2], [g1, g2]] = MZ.theme, who = item(s1, s2), goal = item(g1, g2);
  maze.q.textContent = T.L(['Help the {x} get to the {y}!', {x: who, y: goal}]);
  let lines = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (r[y][x] && x < n - 1) lines += `M${x + 1} ${y}V${y + 1}`;
    if (d[y][x] && y < n - 1) lines += `M${x} ${y + 1}H${x + 1}`;
  }
  maze.a.innerHTML = `<div class="mboard"><svg viewBox="-0.1 -0.1 ${n + .2} ${n + .2}"><rect x="0" y="0" width="${n}" height="${n}" rx=".15" class="mbg"/><polyline class="mpath" points=""/><path class="mwall" d="${lines}"/><rect x="0" y="0" width="${n}" height="${n}" rx=".15" class="medge"/></svg>` +
    `<span class="mtok" id="mzGoal">${T.imgTag(MZ.theme[1][2])}</span><span class="mtok me2" id="mzMe">${T.imgTag(MZ.theme[0][2])}</span></div>`;
  MZ.board = maze.a.firstChild;
  layoutMaze(); drawMaze();
  if (speak) T.say([['Help the {x} get to the {y}!', {x: who, y: goal}]]);
}
function layoutMaze() { if (!MZ.board) return; const s = Math.min(maze.a.clientWidth, maze.a.clientHeight); MZ.board.style.width = MZ.board.style.height = s + 'px'; MZ.board.style.setProperty('--n', MZ.n); }
function drawMaze() {
  const n = MZ.n, [hx, hy] = MZ.path[MZ.path.length - 1];
  MZ.board.querySelector('.mpath').setAttribute('points', MZ.path.map(([x, y]) => `${x + .5},${y + .5}`).join(' '));
  const pos = (el, x, y) => { el.style.left = (x / n * 100) + '%'; el.style.top = (y / n * 100) + '%'; };
  pos($('mzMe'), hx, hy); pos($('mzGoal'), n - 1, n - 1);
}
const open = (a, b) => {              // can we step from cell a to neighbour b?
  const {r, d} = MZ.walls, [x, y] = a, [u, v] = b;
  if (u < 0 || v < 0 || u >= MZ.n || v >= MZ.n || Math.abs(x - u) + Math.abs(y - v) !== 1) return false;
  if (u > x) return !r[y][x]; if (u < x) return !r[y][u]; if (v > y) return !d[y][x]; return !d[v][x];
};
function mazeTo(e) {
  if (MZ.done) return;
  const b = MZ.board.getBoundingClientRect(), n = MZ.n;
  const cx = Math.floor((e.clientX - b.left) / b.width * n), cy = Math.floor((e.clientY - b.top) / b.height * n);
  const head = MZ.path[MZ.path.length - 1], prev = MZ.path[MZ.path.length - 2];
  if (cx === head[0] && cy === head[1]) return;
  if (prev && cx === prev[0] && cy === prev[1]) { MZ.path.pop(); drawMaze(); return; }
  if (!open(head, [cx, cy])) return;
  MZ.path.push([cx, cy]); drawMaze(); T.tone([500 + MZ.path.length * 6], .05, .03);
  if (cx === n - 1 && cy === n - 1) { MZ.done = true; T.addStar($('mzGoal')); T.cheer($('mzGoal'), {big: true, speak: [['{X}!', {x: item(...MZ.theme[1].slice(0, 2))}]]}); }
}
let mzDown = false;
maze.a.addEventListener('pointerdown', e => { if (!MZ.board) return; mzDown = true; try { maze.a.setPointerCapture(e.pointerId); } catch (er) {} mazeTo(e); });
maze.a.addEventListener('pointermove', e => { if (mzDown) mazeTo(e); });
for (const ev of ['pointerup', 'pointercancel']) maze.a.addEventListener(ev, () => { mzDown = false; });
T.observe(maze.a);
T.addGame('maze', {t: 'Maze', m: 'mazeM', start: newMaze, fit: layoutMaze,
  hear: () => T.say([['Help the {x} get to the {y}!', {x: item(...MZ.theme[0].slice(0, 2)), y: item(...MZ.theme[1].slice(0, 2))}]])});

/* ================= Block puzzle ================= */
const BK = {cols: 2, rows: 2, pieces: [], grid: []};
const blk = screen('blocks', 'blkM', 'Block puzzle', s => newBlocks(s));
const BLV = [[2, 2, 2], [3, 2, 3], [3, 3, 3], [4, 3, 4], [4, 4, 5], [5, 4, 6]];
const BCOL = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#8e24aa', '#fb8c00', '#ec407a'];
function partition(cols, rows, k) {    // split the box into k connected pieces of at least 2 squares
  for (let tries = 0; tries < 200; tries++) {
    const owner = Array(cols * rows).fill(-1), cells = T.shuffle([...Array(cols * rows).keys()]).slice(0, k);
    cells.forEach((c, i) => owner[c] = i);
    let changed = true;
    while (changed) {
      changed = false;
      for (const c of T.shuffle([...Array(cols * rows).keys()])) {
        if (owner[c] >= 0) continue;
        const x = c % cols, y = Math.floor(c / cols);
        const nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows).map(([a, b]) => owner[b * cols + a]).filter(o => o >= 0);
        if (nb.length) { owner[c] = pick(nb); changed = true; }
      }
    }
    const sizes = Array(k).fill(0); owner.forEach(o => sizes[o]++);
    if (Math.min(...sizes) >= 2 && Math.max(...sizes) <= Math.ceil(cols * rows / k) + 2) return owner;
  }
  return null;
}
function newBlocks(speak) {
  T.paint();
  const lv = blk.lv(), [cols, rows, k] = BLV[lv - 1], owner = partition(cols, rows, k);
  BK.cols = cols; BK.rows = rows; BK.grid = Array(cols * rows).fill(-1);
  BK.pieces = Array.from({length: k}, (_, i) => {
    const cs = owner.map((o, c) => o === i ? [c % cols, Math.floor(c / cols)] : null).filter(Boolean);
    const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1]));
    const sh = cs.map(([x, y]) => [x - mx, y - my]);
    return {i, sh, w: Math.max(...sh.map(c => c[0])) + 1, h: Math.max(...sh.map(c => c[1])) + 1, col: BCOL[i % BCOL.length], at: null};
  });
  blk.q.textContent = T.L('Fill the box with all the blocks!');
  blk.a.innerHTML = `<div class="jzone"><div class="bboard"></div></div>`;
  BK.zone = blk.a.firstChild; BK.board = BK.zone.firstChild;
  for (const p of T.shuffle(BK.pieces.slice())) {
    const el = document.createElement('div'); el.className = 'bp'; p.el = el;
    el.innerHTML = p.sh.map(([x, y]) => `<i style="left:calc(${x} * var(--cs));top:calc(${y} * var(--cs));background:${p.col}"></i>`).join('');
    BK.zone.appendChild(el);
    draggable(el, BK.zone, (e2, x, y) => dropBlock(p, x, y));
    el.addEventListener('pointerdown', () => { if (p.at) { for (const [x, y] of p.sh) BK.grid[(p.at[1] + y) * cols + p.at[0] + x] = -1; p.at = null; } });
  }
  layoutBlocks();
  if (speak) T.say(['Fill the box with all the blocks!']);
}
function layoutBlocks() {
  if (!BK.zone) return;
  const L = split(blk.a, .55), cs = Math.floor(Math.min(L.b / BK.cols, L.b / BK.rows));
  BK.L = L; BK.cs = cs;
  const bw = cs * BK.cols, bh = cs * BK.rows, bx = L.board.x + (L.b - bw) / 2, by = L.board.y + (L.b - bh) / 2;
  BK.bx = bx; BK.by = by;
  Object.assign(BK.board.style, {left: bx + 'px', top: by + 'px', width: bw + 'px', height: bh + 'px', '--cs': cs + 'px'});
  BK.zone.style.setProperty('--cs', cs + 'px');
  const loose = BK.pieces.filter(p => !p.at);
  const maxW = Math.max(...BK.pieces.map(p => p.w)) * cs, maxH = Math.max(...BK.pieces.map(p => p.h)) * cs;
  const spots = trayPlaces(loose.length, maxW, maxH, L.tray);
  for (const p of BK.pieces) {
    Object.assign(p.el.style, {width: p.w * cs + 'px', height: p.h * cs + 'px'});
    if (p.at) Object.assign(p.el.style, {left: (bx + p.at[0] * cs) + 'px', top: (by + p.at[1] * cs) + 'px', transform: 'none'});
    else { const s = spots[loose.indexOf(p)]; Object.assign(p.el.style, {left: s.x + 'px', top: s.y + 'px', transform: `scale(${s.s})`, transformOrigin: '0 0'}); }
  }
}
function dropBlock(p, x, y) {
  const cs = BK.cs, gx = Math.round((x - BK.bx) / cs), gy = Math.round((y - BK.by) / cs);
  const fits = p.sh.every(([a, b]) => { const u = gx + a, v = gy + b; return u >= 0 && v >= 0 && u < BK.cols && v < BK.rows && BK.grid[v * BK.cols + u] < 0; });
  if (fits) {
    p.at = [gx, gy]; for (const [a, b] of p.sh) BK.grid[(gy + b) * BK.cols + gx + a] = p.i;
    T.tone([660, 880], .12, .07);
    if (BK.grid.every(o => o >= 0)) { T.addStar(BK.board); T.cheer(BK.board, {big: true}); }
  } else T.tone([300], .12, .05);
  layoutBlocks();
}
T.observe(blk.a);
T.addGame('blocks', {t: 'Block puzzle', m: 'blkM', start: newBlocks, fit: layoutBlocks, hear: () => T.say(['Fill the box with all the blocks!'])});

/* ================= Number fun ================= */
const NF = {ans: null, done: false};
const num = screen('numbers', 'numM', 'Number fun', s => newNumbers(s));
function newNumbers(speak) {
  T.paint();
  const lv = num.lv(); NF.done = false;
  const it = T.drawFrom('numbers', T.pool(6, i => i.kind === 'emoji' && i.set !== 'body'));
  const pics = (n, cls = '') => `<span class="ngroup ${cls}">${Array.from({length: n}, () => `<i>${T.art(it)}</i>`).join('')}</span>`;
  let html, ans, opts, line;
  const optsNear = (a, k, lo = 0, hi = 999) => { const s = new Set([a]); let d = 1; while (s.size < k) { for (const v of [a + d, a - d]) if (v >= lo && v <= hi && s.size < k) s.add(v); d++; } return T.shuffle([...s]); };
  const type = lv === 3 ? pick(['count', 'more']) : lv <= 2 ? 'count' : lv === 4 ? pick(['add', 'add', 'more']) : lv === 5 ? pick(['add', 'sub']) : pick(['add2', 'sub2', 'missing']);
  if (type === 'count') {
    ans = rnd(1, [3, 5, 10][lv - 1]); html = pics(ans, 'one'); opts = optsNear(ans, lv === 3 ? 4 : 3, 1); line = 'How many?';
  } else if (type === 'more') {
    let a = rnd(1, 6), b = rnd(1, 6); while (a === b) b = rnd(1, 6);
    ans = a > b ? 'L' : 'R'; html = `<div class="nmore"><button class="nside" data-v="L">${pics(a)}</button><button class="nside" data-v="R">${pics(b)}</button></div>`; opts = null; line = 'Which side has more?';
  } else if (type === 'add') {
    const a = rnd(1, lv === 4 ? 5 : 12), b = rnd(1, lv === 4 ? 10 - a : 20 - a); ans = a + b;
    html = lv === 4 ? `<div class="nsum">${pics(a)}<b>+</b>${pics(b)}<b>=</b><b>?</b></div>` : `<div class="nsum big"><b>${a}</b><b>+</b><b>${b}</b><b>=</b><b>?</b></div>`;
    opts = optsNear(ans, lv === 4 ? 3 : 4, 0); line = ['{a} plus {b} equals?', {a, b}];
  } else if (type === 'sub') {
    const a = rnd(5, 20), b = rnd(1, a - 1); ans = a - b;
    html = `<div class="nsum big"><b>${a}</b><b>−</b><b>${b}</b><b>=</b><b>?</b></div>`; opts = optsNear(ans, 4, 0); line = ['{a} minus {b} equals?', {a, b}];
  } else if (type === 'add2') {     // two-digit, no carrying
    const a = rnd(1, 7) * 10 + rnd(0, 5), b = rnd(1, 9 - Math.floor(a / 10)) * 10 + rnd(0, 9 - a % 10); ans = a + b;
    html = `<div class="nsum big"><b>${a}</b><b>+</b><b>${b}</b><b>=</b><b>?</b></div>`; opts = T.shuffle([...new Set([ans, ans + 10, ans - 10, ans + 1, ans - 1])].filter(v => v >= 0).slice(0, 4)); line = ['{a} plus {b} equals?', {a, b}];
  } else if (type === 'sub2') {     // two-digit, no borrowing
    const a = rnd(3, 9) * 10 + rnd(2, 9), b = rnd(1, Math.floor(a / 10) - 1) * 10 + rnd(0, a % 10); ans = a - b;
    html = `<div class="nsum big"><b>${a}</b><b>−</b><b>${b}</b><b>=</b><b>?</b></div>`; opts = T.shuffle([...new Set([ans, ans + 10, ans - 10, ans + 1])].filter(v => v >= 0).slice(0, 4)); line = ['{a} minus {b} equals?', {a, b}];
  } else {                          // missing number: ? + b = c
    const b = rnd(2, 9), c = rnd(b + 2, 20); ans = c - b;
    html = `<div class="nsum big"><b>?</b><b>+</b><b>${b}</b><b>=</b><b>${c}</b></div>`; opts = optsNear(ans, 4, 0); line = 'What number is missing?';
  }
  NF.ans = ans; NF.line = line;
  num.q.textContent = T.L(line);
  num.a.innerHTML = `<div class="nq">${html}</div>` + (opts ? `<div class="nopts">${opts.map(v => `<button class="nopt" data-v="${v}">${v}</button>`).join('')}</div>` : '');
  if (speak) T.say([line]);
}
num.a.addEventListener('click', e => {
  const b = e.target.closest('.nopt,.nside'); if (!b || NF.done || b.disabled) return;
  const v = b.dataset.v, ok = String(NF.ans) === v;
  if (!ok) { T.replay(b, 'no'); b.disabled = true; b.classList.add('dim'); T.tone([300, 250], .18, .07); T.say(['Try again!']); return; }
  NF.done = true; b.classList.add('hit'); T.replay(b, 'yay');
  T.addStar(b); T.cheer(b, {speak: typeof NF.ans === 'number' ? [['{n}!', {n: NF.ans}]] : ['This side!']});
  const my = T.round(); setTimeout(() => { if (my === T.round()) newNumbers(true); }, 2300);
});
T.addGame('numbers', {t: 'Number fun', m: 'numM', start: newNumbers, hear: () => T.say([NF.line || 'How many?'])});
}
