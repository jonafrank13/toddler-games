/* Tiny Flyers: Block drop, a gentle falling-blocks game (Tetris style).
   Turn and move the falling piece to fill whole rows; full rows clear with a cheer.
   There is no "game over": when the blocks reach the top, the tower tumbles down and play carries on.
   Levels change the board size, the pieces and the speed, from Toddler (dominoes and squares) to 2nd std (all seven tetrominoes, faster). */
{
const T = window.TF, $ = T.$, esc = T.esc;
T.addWords({
  hi: {'Tap to turn. Swipe to move. Swipe down to drop!': 'Tap karo to ghoomega. Swipe karke hilao. Neeche swipe karke giraao!',
       'A full line!': 'Poori line!', 'Two lines!': 'Do lines!', 'Wow, lots of lines!': 'Waah, kitni saari lines!',
       'What a tall tower! Let’s start again.': 'Kitna ooncha tower! Chalo, phir se shuru karte hain.', 'Lines': 'Lines', 'Next': 'Agla'},
  ta: {'Tap to turn. Swipe to move. Swipe down to drop!': 'Tap panna thirumbum. Swipe panni nagarthu. Keezha swipe panni podu!',
       'A full line!': 'Muzhu line!', 'Two lines!': 'Rendu lines!', 'Wow, lots of lines!': 'Wow, niraiya lines!',
       'What a tall tower! Let’s start again.': 'Evlo uyaramaana tower! Thirumba aarambikkalaam.', 'Lines': 'Lines', 'Next': 'Adutha'}
});

const P = {   // piece shapes as [x, y] cells
  I2: [[0, 0], [1, 0]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], L3: [[0, 0], [0, 1], [1, 1]], I3: [[0, 0], [1, 0], [2, 0]],
  T: [[0, 0], [1, 0], [2, 0], [1, 1]], I: [[0, 0], [1, 0], [2, 0], [3, 0]], S: [[1, 0], [2, 0], [0, 1], [1, 1]],
  Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]], L: [[2, 0], [0, 1], [1, 1], [2, 1]]
};
const LV = [   // board width and height, pieces, seconds per row
  {w: 6, h: 10, set: ['I2', 'O', 'L3', 'I3'], speed: 1.15},
  {w: 7, h: 12, set: ['O', 'L3', 'I3', 'T'], speed: 1},
  {w: 8, h: 14, set: ['O', 'T', 'I', 'L', 'J', 'L3'], speed: .9},
  {w: 9, h: 16, set: ['O', 'T', 'I', 'S', 'Z', 'L', 'J'], speed: .75},
  {w: 10, h: 18, set: ['O', 'T', 'I', 'S', 'Z', 'L', 'J'], speed: .62, faster: true},
  {w: 10, h: 20, set: ['O', 'T', 'I', 'S', 'Z', 'L', 'J'], speed: .52, faster: true}
];
const COL = ['#ff2e63', '#ffb000', '#16c55c', '#1aa7ff', '#a43dff', '#ff6a00', '#00d1c1', '#ff4fd8'];

const m = document.createElement('main'); m.id = 'dropM'; m.className = 'gm5 dropg'; m.hidden = true;
m.innerHTML = `<div class="lvbar"><label class="lv"><span>Level</span><select aria-label="Level for Block drop">${T.LEVELS.map((l, i) => `<option value="${i + 1}">${esc(l)}</option>`).join('')}</select></label>
  <p class="prompt dr-score" aria-live="polite"><span id="drLbl">Lines</span> <b id="drLines">0</b></p></div>
<div class="bA dr">
  <div class="drwell" id="drWell"><canvas id="drC" role="img" aria-label="Block drop board"></canvas></div>
  <div class="drside"><span class="drnl" id="drNl">Next</span><canvas id="drN" width="120" height="120" aria-hidden="true"></canvas></div>
  <div class="drpad" role="group" aria-label="Controls">
    <button class="drb" data-a="left" aria-label="Move left"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
    <button class="drb turn" data-a="turn" aria-label="Turn"><svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M19 4v4h-4"/></svg></button>
    <button class="drb" data-a="right" aria-label="Move right"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    <button class="drb drop" data-a="drop" aria-label="Drop"><svg viewBox="0 0 24 24"><path d="M12 4v13M6 12l6 6 6-6"/></svg></button>
  </div>
</div>`;
$('game').insertBefore(m, $('gf'));
const sel = m.querySelector('select'), well = $('drWell'), cv = $('drC'), ctx = cv.getContext('2d'), nx = $('drN').getContext('2d');

const G = {run: 0, grid: [], cur: null, next: null, acc: 0, last: 0, lines: 0, flash: null, busy: false, cell: 24, lv: LV[0], soft: false};
const rnd = a => a[Math.floor(Math.random() * a.length)];
function bag() { const n = rnd(G.lv.set), c = G.lv.set.indexOf(n) % COL.length; return {cells: P[n].map(p => [...p]), c}; }
function norm(cells) { const mx = Math.min(...cells.map(p => p[0])), my = Math.min(...cells.map(p => p[1])); return cells.map(([x, y]) => [x - mx, y - my]); }
function fits(cells, x, y) {
  for (const [cx, cy] of cells) { const gx = x + cx, gy = y + cy; if (gx < 0 || gx >= G.lv.w || gy >= G.lv.h) return false; if (gy >= 0 && G.grid[gy][gx]) return false; }
  return true;
}
function spawn() {
  const p = G.next || bag(); G.next = bag();
  const w = Math.max(...p.cells.map(c => c[0])) + 1;
  G.cur = {cells: p.cells, c: p.c, x: Math.floor((G.lv.w - w) / 2), y: 0};
  drawNext();
  if (!fits(G.cur.cells, G.cur.x, G.cur.y)) tumble();
}
function move(dx) { if (!G.cur || G.busy) return; if (fits(G.cur.cells, G.cur.x + dx, G.cur.y)) { G.cur.x += dx; T.tone([520], .03, .03); } }
function turn() {
  if (!G.cur || G.busy) return;
  const r = norm(G.cur.cells.map(([x, y]) => [-y, x]));
  for (const k of [0, -1, 1, -2, 2]) if (fits(r, G.cur.x + k, G.cur.y)) { G.cur.cells = r; G.cur.x += k; T.tone([660, 780], .05, .04); return; }
}
function ghostY() { let y = G.cur.y; while (fits(G.cur.cells, G.cur.x, y + 1)) y++; return y; }
function drop() { if (!G.cur || G.busy) return; G.cur.y = ghostY(); T.tone([300, 200], .08, .06); lock(); }
function lock() {
  for (const [cx, cy] of G.cur.cells) { const gy = G.cur.y + cy; if (gy >= 0) G.grid[gy][G.cur.x + cx] = G.cur.c + 1; }
  G.cur = null;
  const full = []; G.grid.forEach((row, y) => { if (row.every(Boolean)) full.push(y); });
  if (!full.length) { spawn(); return; }
  G.busy = true; G.flash = {rows: full, t: 0};
  const my = G.run;
  T.tone(full.length > 1 ? [523, 659, 784, 1047] : [523, 784], .12, .08);
  setTimeout(() => {
    if (my !== G.run) return;
    for (const y of full) { G.grid.splice(y, 1); G.grid.unshift(Array(G.lv.w).fill(0)); }
    G.lines += full.length; $('drLines').textContent = G.lines; G.flash = null; G.busy = false;
    T.addStar(well);
    T.cheer(well, {big: full.length > 1, speak: [full.length > 2 ? 'Wow, lots of lines!' : full.length > 1 ? 'Two lines!' : 'A full line!']});
    spawn();
  }, 420);
}
function tumble() {   // the board is full: no game over, the tower falls away and play goes on
  G.busy = true; G.cur = null; const my = G.run;
  T.say(['What a tall tower! Let’s start again.']);
  let y = G.lv.h - 1;
  const step = () => {
    if (my !== G.run) return;
    if (y < 0) { G.busy = false; spawn(); return; }
    G.grid[y] = Array(G.lv.w).fill(0); T.tone([200 + (G.lv.h - y) * 25], .04, .03); y--; setTimeout(step, 70);
  };
  setTimeout(step, 900);
}

/* ---------- drawing ---------- */
function size() {
  const r = well.getBoundingClientRect(); if (!r.width || !r.height) return false;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  G.cell = Math.max(10, Math.floor(Math.min(r.width / G.lv.w, r.height / G.lv.h)));
  const W = G.cell * G.lv.w, H = G.cell * G.lv.h;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return true;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function block(g, x, y, s, col, alpha = 1, face = false) {
  const p = Math.max(1, s * .06); g.globalAlpha = alpha;
  g.fillStyle = col; rr(g, x + p, y + p, s - 2 * p, s - 2 * p, s * .22); g.fill();
  g.fillStyle = 'rgba(255,255,255,.38)'; rr(g, x + s * .18, y + s * .14, s * .64, s * .2, s * .1); g.fill();
  g.fillStyle = 'rgba(0,0,0,.16)'; rr(g, x + s * .12, y + s * .74, s * .76, s * .12, s * .06); g.fill();
  if (face) { g.fillStyle = '#1b1035'; for (const ex of [.36, .64]) { g.beginPath(); g.arc(x + s * ex, y + s * .48, s * .07, 0, 7); g.fill(); }
    g.strokeStyle = '#1b1035'; g.lineWidth = Math.max(1.5, s * .05); g.beginPath(); g.arc(x + s * .5, y + s * .56, s * .12, .2, Math.PI - .2); g.stroke(); }
  g.globalAlpha = 1;
}
function draw() {
  const s = G.cell, W = s * G.lv.w, H = s * G.lv.h;
  const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1b1150'); bg.addColorStop(1, '#2d1b7a');
  ctx.fillStyle = bg; rr(ctx, 0, 0, W, H, Math.min(18, s * .5)); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
  for (let x = 1; x < G.lv.w; x++) { ctx.beginPath(); ctx.moveTo(x * s, 0); ctx.lineTo(x * s, H); ctx.stroke(); }
  for (let y = 1; y < G.lv.h; y++) { ctx.beginPath(); ctx.moveTo(0, y * s); ctx.lineTo(W, y * s); ctx.stroke(); }
  const fl = G.flash ? G.flash.rows : [];
  G.grid.forEach((row, y) => row.forEach((v, x) => { if (v) block(ctx, x * s, y * s, s, fl.includes(y) ? '#ffffff' : COL[v - 1]); }));
  if (G.cur) {
    const gy = ghostY();
    for (const [cx, cy] of G.cur.cells) if (gy + cy >= 0) block(ctx, (G.cur.x + cx) * s, (gy + cy) * s, s, COL[G.cur.c], .22);
    G.cur.cells.forEach(([cx, cy], i) => { if (G.cur.y + cy >= 0) block(ctx, (G.cur.x + cx) * s, (G.cur.y + cy) * s, s, COL[G.cur.c], 1, i === 0); });
  }
}
function drawNext() {
  const c = $('drN'), g = nx, n = G.next; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); if (!n) return;
  const w = Math.max(...n.cells.map(p => p[0])) + 1, h = Math.max(...n.cells.map(p => p[1])) + 1, s = Math.min(30, 100 / Math.max(w, h));
  const ox = (c.width - w * s) / 2, oy = (c.height - h * s) / 2;
  for (const [x, y] of n.cells) block(g, ox + x * s, oy + y * s, s, COL[n.c]);
}

/* ---------- a game ---------- */
function start(speak) {
  const my = ++G.run; sel.value = T.level('drop'); G.lv = LV[T.level('drop') - 1];
  G.grid = Array.from({length: G.lv.h}, () => Array(G.lv.w).fill(0));
  G.lines = 0; $('drLines').textContent = '0'; G.next = null; G.busy = false; G.flash = null; G.acc = 0; G.last = 0;
  $('drLbl').textContent = T.L('Lines'); $('drNl').textContent = T.L('Next');
  spawn(); T.paint();
  requestAnimationFrame(() => {
    if (my !== G.run) return; size();
    const loop = t => {
      if (my !== G.run || T.view() !== 'drop') return;
      const dt = Math.min(.1, G.last ? (t - G.last) / 1000 : 0); G.last = t;
      if (!G.busy && G.cur && !document.hidden) {
        const sp = G.soft ? .05 : G.lv.speed * (G.lv.faster ? Math.max(.55, 1 - G.lines * .02) : 1);
        G.acc += dt;
        if (G.acc >= sp) { G.acc = 0; if (fits(G.cur.cells, G.cur.x, G.cur.y + 1)) G.cur.y++; else lock(); }
      }
      draw(); requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  if (speak) T.say(['Tap to turn. Swipe to move. Swipe down to drop!']);
}
sel.addEventListener('change', () => { T.setLevel('drop', +sel.value); start(false); });
new ResizeObserver(() => { if (T.view() === 'drop') size(); }).observe(well);

/* ---------- buttons, swipes and keys ---------- */
const act = a => { T.unlock(); if (a === 'left') move(-1); else if (a === 'right') move(1); else if (a === 'turn') turn(); else if (a === 'drop') drop(); };
for (const b of m.querySelectorAll('.drb')) {
  let rep = 0;
  const stop = () => { clearTimeout(rep); clearInterval(rep); rep = 0; };
  b.addEventListener('pointerdown', e => {
    e.preventDefault(); act(b.dataset.a);
    if (b.dataset.a === 'left' || b.dataset.a === 'right') rep = setTimeout(() => { rep = setInterval(() => act(b.dataset.a), 110); }, 320);
  });
  for (const t of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(t, stop);
  b.addEventListener('click', e => { if (e.detail === 0) act(b.dataset.a); });   // keyboard
}
let sw = null;
well.addEventListener('pointerdown', e => { T.unlock(); sw = {x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, down: false}; try { well.setPointerCapture(e.pointerId); } catch (_) {} });
well.addEventListener('pointermove', e => {
  if (!sw) return; const s = Math.max(18, G.cell * .9);
  while (e.clientX - sw.x > s) { move(1); sw.x += s; sw.moved++; }
  while (sw.x - e.clientX > s) { move(-1); sw.x -= s; sw.moved++; }
  if (e.clientY - sw.y > G.cell * 2.5 && !sw.down && !sw.moved) { sw.down = true; drop(); }
});
well.addEventListener('pointerup', e => {
  if (!sw) return;
  if (!sw.moved && !sw.down && Math.hypot(e.clientX - sw.x, e.clientY - sw.y) < 14 && performance.now() - sw.t < 400) turn();
  sw = null;
});
well.addEventListener('pointercancel', () => { sw = null; });
addEventListener('keydown', e => {
  if (T.view() !== 'drop' || e.target.closest('select,input')) return;
  const k = {ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'turn', ' ': 'drop', ArrowDown: 'soft'}[e.key];
  if (!k) return; e.preventDefault();
  if (k === 'soft') G.soft = true; else act(k);
});
addEventListener('keyup', e => { if (e.key === 'ArrowDown') G.soft = false; });

T.dropState = () => G;   // read by the automated tests
T.addGame('drop', {t: 'Block drop', m: 'dropM', start, noFooter: true, stop: () => { G.run++; }, hear: () => T.say(['Tap to turn. Swipe to move. Swipe down to drop!'])});
}
