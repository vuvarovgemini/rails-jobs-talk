const stage = document.getElementById('stage'), slides = [...document.querySelectorAll('.slide')];
const far = document.getElementById('far'), track = document.getElementById('track');
const wipe = document.getElementById('wipe'), ctx = wipe.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = 0, step = 0, busy = false, popup = null, startedAt = null;

drawSprites(document);
slides.forEach((s, i) => {
  const b = document.createElement('button');
  b.title = `${i + 1}. ${s.querySelector('h1,h2').innerText.replace(/\s+/g, ' ')}`;
  b.setAttribute('aria-label', 'Go to slide ' + b.title);
  b.append(document.createElement('i'));
  b.addEventListener('click', e => { e.stopPropagation(); b.blur(); startedAt ??= Date.now(); go(i); });
  track.append(b);
});
track.addEventListener('click', e => e.stopPropagation());

function fit() {
  const k = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `scale(${k}) translate(-50%,-50%)`;
}
addEventListener('resize', fit); fit();

const steps = i => +(slides[i].dataset.steps || 0);

function paint() {
  slides.forEach((s, i) => {
    s.classList.toggle('on', i === cur);
    s.classList.toggle('past', i < cur);
    s.classList.toggle('s1', i === cur && step >= 1);
    s.classList.toggle('s2', i === cur && step >= 2);
  });
  stage.dataset.sky = slides[cur].dataset.sky;
  far.style.transform = `translateX(${-cur * 160}px)`;
  [...track.children].forEach((d, i) => d.classList.toggle('got', i <= cur));
  try { history.replaceState(null, '', '#' + (cur + 1)); } catch {}
  mine(cur === slides.length - 1);
  notes();
}

// Restart entrance animations so they play once the slide is actually visible.
function replay(s) {
  s.getAnimations({ subtree: true }).forEach(a => { if (a.animationName) { a.cancel(); a.play(); } });
  if (s.classList.contains('kiq') && step === 0) countUp();
}
function countUp() {
  const el = document.getElementById('count'), t0 = performance.now();
  if (calm) return;
  (function tick(t) {
    const p = Math.max(0, Math.min(1, (t - t0) / 1400));
    el.textContent = Math.round(200 * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}

function pan(next, st) {
  const from = slides[cur], to = slides[next];
  from.classList.add('move'); to.classList.add('move');
  to.getBoundingClientRect();
  cur = next; step = st; paint(); replay(to);
  setTimeout(() => { from.classList.remove('move'); to.classList.remove('move'); busy = false; }, 820);
}

function pixelWipe(next, st, color) {
  const cells = [];
  for (let y = 0; y < 18; y++) for (let x = 0; x < 32; x++) cells.push([x, y, (x + y) / 48 * .65 + Math.random() * .35]);
  const t0 = performance.now(), half = 420; let swapped = false;
  ctx.fillStyle = color;
  (function frame(t) {
    const e = Math.max(0, t - t0);
    if (e >= half && !swapped) { swapped = true; cur = next; step = st; paint(); replay(slides[cur]); }
    const p = e < half ? e / half : (e - half) / half;
    ctx.clearRect(0, 0, 32, 18);
    if (swapped && p >= 1) { busy = false; return; }
    cells.forEach(([x, y, d]) => { if (swapped ? d > p : d <= p) ctx.fillRect(x, y, 1, 1); });
    requestAnimationFrame(frame);
  })(t0);
}

function go(next, st = 0) {
  if (busy || next < 0 || next >= slides.length || next === cur) return;
  busy = true;
  const color = slides[next > cur ? next : cur].dataset.wipe;
  if (calm) { cur = next; step = st; paint(); busy = false; }
  else color ? pixelWipe(next, st, color) : pan(next, st);
}
function forward() {
  if (busy) return;
  startedAt ??= Date.now();
  if (step < steps(cur)) { step++; paint(); } else go(cur + 1);
}
function back() {
  if (busy) return;
  if (step > 0) { step--; paint(); } else if (cur > 0) go(cur - 1, steps(cur - 1));
}

// Speaker notes window
function openNotes() {
  popup = window.open('', 'notes', 'width=760,height=620');
  if (!popup) return alert('Allow pop-ups for this page to open speaker notes.');
  popup.document.title = 'Speaker notes';
  popup.document.body.innerHTML = `<style>body{margin:0;padding:32px;background:#0b0d1a;color:#fff;font:24px/1.5 system-ui}
    #top{display:flex;justify-content:space-between;color:#f5c800;font:700 28px ui-monospace,monospace}
    #n{white-space:pre-line;margin:28px 0}#up{color:#8fd0f5;font-size:20px}</style>
    <div id="top"><span id="pos"></span><span id="time">0:00</span></div><div id="n"></div><div id="up"></div>`;
  popup.document.onkeydown = onKey;
  notes();
}
function notes() {
  if (!popup || popup.closed) return;
  const d = popup.document, next = slides[cur + 1];
  d.getElementById('pos').textContent = `${cur + 1} / ${slides.length}` + (steps(cur) ? `  step ${step + 1} of ${steps(cur) + 1}` : '');
  d.getElementById('n').textContent = slides[cur].querySelector('aside').textContent;
  d.getElementById('up').textContent = next ? 'Next slide: ' + (next.querySelector('h1,h2').textContent) : 'Last slide';
}
setInterval(() => {
  if (!popup || popup.closed || !startedAt) return;
  const s = Math.floor((Date.now() - startedAt) / 1000);
  popup.document.getElementById('time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}, 500);

function onKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest?.('#track') && ['Enter', ' '].includes(e.key)) return;
  if (cur === slides.length - 1 && !busy && menu(e.key)) { e.preventDefault(); return; }
  if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) { e.preventDefault(); forward(); }
  else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); back(); }
  else if (e.key === 'Home') go(0);
  else if (e.key === 'End') go(slides.length - 1);
  else if (e.key === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  else if (e.key === 's') openNotes();
}
addEventListener('keydown', onKey);
stage.addEventListener('click', forward);

const m = location.hash.match(/^#(\d+)(?:\.(\d))?$/);
if (m) { cur = Math.min(slides.length, Math.max(1, +m[1])) - 1; step = Math.min(steps(cur), +(m[2] || 0)); }
// mine.js loads after this file, so index.html makes the first paint.
function ready() { paint(); }
