/* Tiny Flyers: the home screen's featured carousel, the arrows on the swipeable rows,
   and pausing the game previews that are off screen so they cost nothing. */
{
const T = window.TF, $ = T.$;
const track = $('hTrack'), slides = [...track.children], dots = [...$('hDots').children];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let cur = 0, idleAt = 0;

function mark(i) { cur = i; dots.forEach((d, j) => d.setAttribute('aria-selected', j === i ? 'true' : 'false')); slides.forEach((s, j) => s.tabIndex = j === i ? 0 : -1); }
function goSlide(i, smooth = true) {
  if (!Number.isFinite(i)) i = 0;
  i = (i + slides.length) % slides.length;
  track.scrollTo({left: slides[i].offsetLeft, behavior: smooth && !reduce.matches ? 'smooth' : 'auto'}); mark(i);
}
let st = 0;
track.addEventListener('scroll', () => {
  clearTimeout(st);
  st = setTimeout(() => { const step = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : 0; if (!(step > 0)) return; mark(Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / step)))); }, 80);
}, {passive: true});
const touch = () => { idleAt = Date.now(); };
for (const ev of ['pointerdown', 'wheel', 'keydown', 'focusin']) $('hero').addEventListener(ev, touch, {passive: true});
$('hPrev').addEventListener('click', () => goSlide(cur - 1));
$('hNext').addEventListener('click', () => goSlide(cur + 1));
dots.forEach((d, i) => d.addEventListener('click', () => goSlide(i)));
track.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); goSlide(cur + 1); slides[cur].focus({preventScroll: true}); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); goSlide(cur - 1); slides[cur].focus({preventScroll: true}); }
});
// Turn to the next featured game every few seconds while nobody is touching the carousel.
setInterval(() => {
  if (T.view() !== 'home' || document.hidden || reduce.matches || Date.now() - idleAt < 8000) return;
  const r = track.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  goSlide(cur + 1);
}, 5500);
mark(0);

// Rows: arrow buttons for mouse users, hidden when there is nothing more to scroll.
for (const w of document.querySelectorAll('.railw')) {
  const rail = w.querySelector('.rail'), l = w.querySelector('.rarr.l'), r = w.querySelector('.rarr.r');
  const upd = () => { l.disabled = rail.scrollLeft < 8; r.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8; };
  l.addEventListener('click', () => rail.scrollBy({left: -rail.clientWidth * .8, behavior: 'smooth'}));
  r.addEventListener('click', () => rail.scrollBy({left: rail.clientWidth * .8, behavior: 'smooth'}));
  rail.addEventListener('scroll', upd, {passive: true}); new ResizeObserver(upd).observe(rail); upd();
}

// Only previews that can be seen are animated.
const io = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('on', e.isIntersecting); }, {threshold: .15});
for (const p of document.querySelectorAll('#home .pv')) io.observe(p);
}
