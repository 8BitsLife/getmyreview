/* ------------------------------------------------------------------
   getmyreview — gallery, reveal, review
------------------------------------------------------------------- */

const BATCH = 8;   // films appended per load

const gallery = document.getElementById('gallery');
const tail    = document.getElementById('tail');
const bar     = document.getElementById('bar');
const countEl = document.getElementById('count');

let cursor = 0;
let cards  = [];

const runtimeText = m => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2,'0')}m`;

/* ==================  POSTERS  ==================================
   A film doesn't need a `poster` path. If it hasn't got one, the file
   is looked up by title: drop images/<slug>.png in and it appears on
   the next reload — nothing to edit. Set `poster` explicitly only when
   you want a filename that isn't the slug.                          */

const POSTER_EXTS = ['png', 'jpg', 'jpeg', 'webp'];

function slug(title){
  return String(title).toLowerCase()
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'film';
}

const posterPaths = film =>
  film.poster ? [film.poster] : POSTER_EXTS.map(e => `images/${slug(film.title)}.${e}`);

/* the placeholder names the exact file to drop in, so you never have to
   go looking for what it wants to be called */
function blankPlate(film){
  const plate = document.createElement('div');
  plate.className = 'film__blank';
  plate.innerHTML =
    `<span>Add artwork<code>images/${slug(film.title)}.png</code></span>`;
  return plate;
}

/* try each candidate in turn, fall back to the plate */
function mountArt(box, film, eager = false){
  const paths = posterPaths(film);
  let at = 0;

  const img = document.createElement('img');
  img.alt = `${film.title} poster`;
  img.decoding = 'async';
  if(eager) img.fetchPriority = 'high';
  else      img.loading = 'lazy';

  img.addEventListener('error', () => {
    if(++at < paths.length){ img.src = paths[at]; return; }
    img.remove();
    box.appendChild(blankPlate(film));
  });

  box.appendChild(img);
  img.src = paths[0];
}

/* ==================  TILT  =====================================
   React Bits' TiltedCard, ported to vanilla. Same spring model motion
   uses (stiffness / damping / mass, integrated per frame) and the same
   rotation maths, but dialled back for this page: the reference sets
   14° and 1.1× scale, which is a lot next to greyscale chrome, so this
   runs at 9° and 1.045×. Only the poster tilts — skewing the caption
   type would look like a rendering fault, not an effect.            */

const TILT_ANGLE = 9;
const TILT_SCALE = 1.045;

const canTilt =
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* one spring per animated channel, integrated with semi-implicit Euler */
const springOf = (k, c, m, x) => ({ x, v:0, target:x, k, c, m });

function advance(s, dt){
  s.v += ((-s.k * (s.x - s.target) - s.c * s.v) / s.m) * dt;
  s.x += s.v * dt;
  if(Math.abs(s.v) < 0.002 && Math.abs(s.x - s.target) < 0.002){
    s.x = s.target; s.v = 0;
  }
}

let attachTilt = () => {};

if(canTilt){
  document.documentElement.classList.add('tilt');

  const tip = document.createElement('div');
  tip.className = 'tilt-tip';
  document.body.appendChild(tip);           // text is the film you're over

  const rx = springOf(100, 30, 2, 0);      // motion's defaults
  const ry = springOf(100, 30, 2, 0);
  const sc = springOf(100, 30, 2, 1);
  const tilt = springOf(350, 30, 1, 0);    // the tooltip's kick

  let art = null, frame = 0, last = 0;
  let tipX = 0, tipY = 0, prevOffsetY = 0;
  let tipW = 0, tipH = 0;                  // measured on enter, not per move

  function loop(now){
    const dt = Math.min((now - last) / 1000, 1/30) || 1/60;
    last = now;

    advance(rx, dt); advance(ry, dt); advance(sc, dt); advance(tilt, dt);

    if(art){
      art.style.transform =
        `rotateX(${rx.x.toFixed(3)}deg) rotateY(${ry.x.toFixed(3)}deg) scale(${sc.x.toFixed(4)})`;
    }
    tip.style.transform =
      `translate3d(${tipX}px, ${tipY}px, 0) rotate(${tilt.x.toFixed(2)}deg)`;

    frame = requestAnimationFrame(loop);
  }

  attachTilt = function(card, box, label){
    card.addEventListener('pointerenter', e => {
      if(e.pointerType !== 'mouse') return;

      if(art && art !== box) release(art);       // moved straight to another card
      art = box;
      box.classList.remove('is-releasing');

      sc.target = TILT_SCALE;
      if(tip.textContent !== label) tip.textContent = label;
      tipW = tip.offsetWidth;                    // titles vary in length
      tipH = tip.offsetHeight;
      tip.classList.add('is-on');

      if(!frame){ last = performance.now(); frame = requestAnimationFrame(loop); }
    });

    card.addEventListener('pointermove', e => {
      if(art !== box) return;

      const r = box.getBoundingClientRect();
      const dx = e.clientX - r.left - r.width  / 2;
      const dy = e.clientY - r.top  - r.height / 2;

      rx.target = (dy / (r.height / 2)) * -TILT_ANGLE;
      ry.target = (dx / (r.width  / 2)) *  TILT_ANGLE;

      // long titles would run off the edge on a right-hand card
      tipX = Math.min(e.clientX + 16, innerWidth  - tipW - 12);
      tipY = Math.min(e.clientY + 18, innerHeight - tipH - 12);
      tilt.target = -(dy - prevOffsetY) * 0.6;
      prevOffsetY = dy;
    });

    card.addEventListener('pointerleave', () => {
      if(art !== box) return;
      release(box);
      art = null;
      tip.classList.remove('is-on');
      if(frame){ cancelAnimationFrame(frame); frame = 0; }
    });
  };

  /* hand the card back to CSS so it eases home without holding a rAF open */
  function release(box){
    box.classList.add('is-releasing');
    box.style.transform = '';
    setTimeout(() => box.classList.remove('is-releasing'), 600);

    rx.x = rx.target = rx.v = 0;
    ry.x = ry.target = ry.v = 0;
    tilt.x = tilt.target = tilt.v = 0;
    sc.x = sc.target = 1; sc.v = 0;
  }
}

/* ==================  BUILD  ==================================== */

function buildCard(film, i){
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'film';
  card.dataset.index = i;
  card.dataset.shape = i % 7;        // ragged-edge cycle, see styles.css
  card.setAttribute('aria-label', `${film.title}, ${film.year}. Read the review.`);

  const art = document.createElement('div');
  art.className = 'film__art';
  /* the first batch is what people land on — lazy-loading those is how you
     get a hole where a poster should be. Everything after can wait. */
  mountArt(art, film, i < BATCH);
  attachTilt(card, art, film.title);

  const cap = document.createElement('div');
  cap.className = 'film__cap';
  cap.innerHTML =
    `<h2 class="film__name">${film.title}</h2>` +
    `<span class="film__score">${film.score.toFixed(1)}</span>` +
    `<p class="film__meta">${film.director} · ${film.year} · ${runtimeText(film.runtime)}</p>` +
    `<p class="film__verdict">${film.verdict}</p>` +
    `<div class="film__rule"></div>`;

  card.append(art, cap);
  card.addEventListener('click', () => openView(i));
  return card;
}

/* ==================  MASONRY  ==================================
   Each card goes into whichever column currently reaches least far down
   the page. Poster boxes carry a fixed 2:3 aspect-ratio, so a card's
   height is known the moment it lands — no waiting on images.        */

let columns = [];
let colCount = 0;

const wantColumns = () => {
  const w = window.innerWidth;
  if(w <= 640)  return 1;
  if(w <= 1040) return 2;
  if(w <= 1400) return 3;
  return 4;
};

function buildColumns(n){
  gallery.textContent = '';
  columns = Array.from({ length:n }, () => {
    const col = document.createElement('div');
    col.className = 'gallery__col';
    gallery.appendChild(col);
    return col;
  });
  colCount = n;
}

/* compare rendered bottom edges, so each column's own offset counts */
function shortestColumn(){
  let best = columns[0], lowest = Infinity;
  for(const col of columns){
    const bottom = col.getBoundingClientRect().bottom;
    if(bottom < lowest){ lowest = bottom; best = col; }
  }
  return best;
}

function relayout(){
  const n = wantColumns();
  if(n === colCount) return;
  buildColumns(n);
  cards.forEach(card => shortestColumn().appendChild(card));
}

function loadMore(){
  if(cursor >= ARCHIVE.length) return;
  if(!colCount) buildColumns(wantColumns());

  ARCHIVE.slice(cursor, cursor + BATCH).forEach((film, n) => {
    const card = buildCard(film, cursor + n);
    cards.push(card);
    shortestColumn().appendChild(card);
  });

  cursor = Math.min(cursor + BATCH, ARCHIVE.length);

  if(cursor >= ARCHIVE.length) tail.hidden = false;
  watchPosters();
  onScroll();
}

/* ==================  HEADER FIGURES  ===========================
   Derived from ARCHIVE, never typed by hand — add a film and these
   move on their own.                                              */

function paintStats(){
  const n     = ARCHIVE.length;
  const mean  = ARCHIVE.reduce((sum, f) => sum + f.score, 0) / n;
  /* the bar states the size of the archive, not how much of it has
     rendered — it would otherwise disagree with the figures below it */
  countEl.textContent = n;
  const total = ARCHIVE.reduce((sum, f) => sum + f.runtime, 0);
  const years = ARCHIVE.map(f => f.year);

  const oldest = Math.min(...years), newest = Math.max(...years);
  const span   = oldest === newest ? String(oldest) : `${oldest}–${newest}`;

  document.getElementById('stats').innerHTML = [
    [n,                    n === 1 ? 'Film' : 'Films'],
    [mean.toFixed(1),      'Mean score'],
    [span,                 'Release span'],
    [runtimeText(total),   'Total runtime']
  ].map(([value, label]) =>
    `<div class="stats__item">
       <dt>${label}</dt>
       <dd title="${value}">${value}</dd>
     </div>`).join('');
}

function paintFooter(){
  const n      = ARCHIVE.length;
  const total  = ARCHIVE.reduce((sum, f) => sum + f.runtime, 0);
  const years  = ARCHIVE.map(f => f.year);
  const oldest = Math.min(...years), newest = Math.max(...years);

  document.getElementById('foot-count').textContent   = `${n} ${n === 1 ? 'film' : 'films'}`;
  document.getElementById('foot-span').textContent    =
    oldest === newest ? String(oldest) : `${oldest}–${newest}`;
  document.getElementById('foot-runtime').textContent = runtimeText(total);
  document.getElementById('foot-year').textContent    = new Date().getFullYear();
}

/* ==================  AURORA  ===================================
   Sample a representative colour out of each poster and feed the three
   background blobs. Colourful pixels are weighted over flat ones, and
   near-black / blown-out pixels are skipped, so a mostly-dark poster
   still yields the hue it actually reads as.                        */

function dominant(img){
  const W = 16, H = 24;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;

  const ctx = canvas.getContext('2d', { willReadFrequently:true });
  ctx.drawImage(img, 0, 0, W, H);

  const { data } = ctx.getImageData(0, 0, W, H);
  let r = 0, g = 0, b = 0, total = 0;

  for(let i = 0; i < data.length; i += 4){
    const R = data[i], G = data[i+1], B = data[i+2];
    const max = Math.max(R,G,B), min = Math.min(R,G,B);
    if(max < 30 || max > 236) continue;            // skip crushed and blown pixels

    const weight = 0.25 + (max - min) / max;       // favour saturation
    r += R * weight; g += G * weight; b += B * weight;
    total += weight;
  }

  if(!total) return null;
  return [r/total, g/total, b/total];
}

/* lift the sample to a consistent brightness so one dark poster can't
   flatten the whole wash */
function glow(rgb){
  const k = 132 / (Math.max(...rgb) || 1);
  return `rgb(${rgb.map(v => Math.min(255, Math.round(v * k))).join(' ')})`;
}

function paintAurora(){
  const posters = [...document.querySelectorAll('.film__art img')];
  const found = [];

  for(const img of posters){
    if(found.length === 3) break;
    if(!img.complete || !img.naturalWidth) continue;
    try{
      const sample = dominant(img);
      if(sample) found.push(glow(sample));
    }catch{
      return;   // tainted canvas (opened over file://) — keep the defaults
    }
  }

  found.forEach((colour, i) =>
    document.documentElement.style.setProperty(`--au-${i + 1}`, colour));
}

function watchPosters(){
  for(const img of document.querySelectorAll('.film__art img')){
    if(img.complete) paintAurora();
    else img.addEventListener('load', paintAurora, { once:true });
  }
}

/* ==================  AURORA SLIDER  ============================
   Strength and speed off one value: at 100 the wash is at full
   brightness and drifting fastest, at 0 it's invisible and parked.

   React Bits' ElasticSlider, ported to vanilla and sized for the bar.
   Drag past either end and the track stretches, thins and pulls the
   icon with it — resistance grows on a sigmoid so it never runs away,
   then springs back with a bounce on release.                       */

const AURORA_STORE   = 'getmyreview:aurora';
const AURORA_DEFAULT = 70;

/* the pull and the growth both spill outside the control's box, and that
   spill has to be reserved as dead space in the bar — keep them modest or
   the slider ends up marooned in whitespace */
const OVERFLOW_MAX = 12;      // px the track will give before it stops
const TRACK_REST   = 3;       // track height at rest / engaged
const TRACK_LIVE   = 7;
const WRAP_SCALE   = 1.08;    // how much the whole control grows

const aurRoot  = document.getElementById('aurora');
const aurWrap  = document.querySelector('.aur__wrap');
const aurTrack = document.querySelector('.aur__trackwrap');
const aurRange = document.querySelector('.aur__range');
const aurOut   = document.getElementById('aurora-val');
const aurIcons = {
  left:  document.querySelector('.aur__icon[data-side="low"]'),
  right: document.querySelector('.aur__icon[data-side="high"]')
};

/* resistance curve — linear at first, asymptotic towards max */
function decay(value, max){
  if(max === 0) return 0;
  const entry = value / max;
  return (2 * (1 / (1 + Math.exp(-entry)) - 0.5)) * max;
}

let aurValue    = AURORA_DEFAULT;
let aurRegion   = 'middle';
let aurPointerX = 0;
let aurDragging = false;

const grow = springOf(180, 26, 1, 1);          // hover / press swell
const over = springOf(220, 14, 1, 0);          // overflow, deliberately bouncy
let aurFrame = 0, aurLast = 0;

/* --- the part that actually drives the page --- */
function applyAurora(value, { store = false } = {}){
  const v = Math.min(100, Math.max(0, Math.round(value)));
  aurValue = v;
  const t = v / 100;

  // brightness climbs with the value; the drift period shrinks as it does
  document.documentElement.style.setProperty('--au-strength', (t * 0.95).toFixed(3));
  document.documentElement.style.setProperty('--au-scale',    (1.8 - t * 1.4).toFixed(3));
  document.documentElement.dataset.aurora = v === 0 ? 'off' : 'on';

  aurRange.style.width = `${v}%`;
  aurOut.textContent   = `${v}%`;
  aurRoot.setAttribute('aria-valuenow', v);
  aurRoot.setAttribute('aria-valuetext', `${v} percent`);

  if(store){ try{ localStorage.setItem(AURORA_STORE, v); }catch{} }
  return v;
}

/* --- render the elastic bits --- */
function drawSlider(){
  const s = grow.x;
  const o = over.x;
  const { width } = aurRoot.getBoundingClientRect();

  aurWrap.style.transform = `scale(${s.toFixed(4)})`;
  aurWrap.style.opacity   = (0.7 + ((s - 1) / (WRAP_SCALE - 1)) * 0.3).toFixed(3);

  const h = TRACK_REST + ((s - 1) / (WRAP_SCALE - 1)) * (TRACK_LIVE - TRACK_REST);
  aurTrack.style.height       = `${h.toFixed(2)}px`;
  aurTrack.style.marginTop    = `${((TRACK_REST - h) / 2).toFixed(2)}px`;
  aurTrack.style.marginBottom = `${((TRACK_REST - h) / 2).toFixed(2)}px`;

  // stretch along, squash across, anchored to the end you're *not* pulling
  const scaleX = width ? 1 + o / width : 1;
  const scaleY = 1 - (o / OVERFLOW_MAX) * 0.2;
  aurTrack.style.transformOrigin = aurRegion === 'left' ? 'right' : 'left';
  aurTrack.style.transform = `scaleX(${scaleX.toFixed(4)}) scaleY(${scaleY.toFixed(4)})`;

  aurIcons.left.style.transform  =
    aurRegion === 'left'  ? `translateX(${(-o / s).toFixed(2)}px)` : '';
  aurIcons.right.style.transform =
    aurRegion === 'right' ? `translateX(${( o / s).toFixed(2)}px)` : '';
}

function sliderLoop(now){
  const dt = Math.min((now - aurLast) / 1000, 1/30) || 1/60;
  aurLast = now;

  advance(grow, dt);
  if(!aurDragging) advance(over, dt);
  drawSlider();

  const resting = grow.v === 0 && over.v === 0 && !aurDragging;
  aurFrame = resting ? 0 : requestAnimationFrame(sliderLoop);
}

function wakeSlider(){
  if(!aurFrame){ aurLast = performance.now(); aurFrame = requestAnimationFrame(sliderLoop); }
}

function kick(side){
  const icon = aurIcons[side];
  if(!icon) return;
  icon.classList.remove('is-kick');
  void icon.offsetWidth;                 // restart the animation
  icon.classList.add('is-kick');
}

/* --- pointer --- */
function trackPointer(clientX){
  const { left, right } = aurRoot.getBoundingClientRect();
  const was = aurRegion;

  let past = 0;
  if(clientX < left)       { aurRegion = 'left';   past = left - clientX; }
  else if(clientX > right) { aurRegion = 'right';  past = clientX - right; }
  else                     { aurRegion = 'middle'; past = 0; }

  if(aurRegion !== was && aurRegion !== 'middle') kick(aurRegion);

  over.x = over.target = decay(past, OVERFLOW_MAX);
  over.v = 0;
}

function valueFromPointer(clientX){
  const { left, width } = aurRoot.getBoundingClientRect();
  return ((clientX - left) / width) * 100;
}

aurRoot.addEventListener('pointerdown', e => {
  aurDragging = true;
  aurRoot.setPointerCapture(e.pointerId);
  grow.target = WRAP_SCALE;
  aurPointerX = e.clientX;
  applyAurora(valueFromPointer(e.clientX));
  trackPointer(e.clientX);
  wakeSlider();
});

aurRoot.addEventListener('pointermove', e => {
  if(!aurDragging) return;
  aurPointerX = e.clientX;
  applyAurora(valueFromPointer(e.clientX));
  trackPointer(e.clientX);
  wakeSlider();
});

function endDrag(){
  if(!aurDragging) return;
  aurDragging = false;
  aurRegion   = 'middle';
  over.target = 0;                       // springs home with a bounce
  applyAurora(aurValue, { store:true });
  wakeSlider();
}

aurRoot.addEventListener('pointerup', endDrag);
aurRoot.addEventListener('pointercancel', endDrag);
aurRoot.addEventListener('lostpointercapture', endDrag);

aurRoot.addEventListener('pointerenter', () => { grow.target = WRAP_SCALE; wakeSlider(); });
aurRoot.addEventListener('pointerleave', () => {
  if(!aurDragging){ grow.target = 1; wakeSlider(); }
});

/* --- keyboard: the reference has none, and this is a real control --- */
aurRoot.addEventListener('focus', () => { grow.target = WRAP_SCALE; wakeSlider(); });
aurRoot.addEventListener('blur',  () => { grow.target = 1; wakeSlider(); });

aurRoot.addEventListener('keydown', e => {
  const big = e.shiftKey ? 10 : 1;
  let next = aurValue;

  switch(e.key){
    case 'ArrowRight': case 'ArrowUp':   next = aurValue + big; break;
    case 'ArrowLeft':  case 'ArrowDown': next = aurValue - big; break;
    case 'PageUp':     next = aurValue + 10; break;
    case 'PageDown':   next = aurValue - 10; break;
    case 'Home':       next = 0;   break;
    case 'End':        next = 100; break;
    default: return;
  }
  e.preventDefault();
  applyAurora(next, { store:true });
});

function readStoredAurora(){
  try{
    const raw = localStorage.getItem(AURORA_STORE);
    if(raw === null) return AURORA_DEFAULT;
    const n = Number(raw);
    return Number.isFinite(n) ? n : AURORA_DEFAULT;
  }catch{
    return AURORA_DEFAULT;   // private mode, storage disabled — just use the default
  }
}

applyAurora(readStoredAurora());
drawSlider();

/* ==================  SCROLL  ===================================
   One passive listener drives the reveal, the sticky bar rule, and
   pulling in the next batch. No observers, so it behaves the same
   in a backgrounded tab as it does in front of you.               */

function onScroll(){
  const y  = window.scrollY;
  const vh = window.innerHeight;

  bar.classList.toggle('is-stuck', y > 8);

  /* while the loading screen is up the cards would rise behind it and be
     sitting there, already arrived, when it lifts. boot.js calls this again
     the moment the curtain goes. */
  if(!document.documentElement.classList.contains('booting')){
    /* the line is the bottom of the window, not 90% of it: a card that is
       genuinely on screen must never still be sitting at opacity 0 — that
       reads as a hole in the wall, not as an animation waiting its turn */
    for(const card of cards){
      if(card.classList.contains('is-in')) continue;
      if(card.getBoundingClientRect().top < vh) card.classList.add('is-in');
    }
  }

  if(cursor < ARCHIVE.length &&
     y + vh > document.documentElement.scrollHeight - vh) loadMore();
}

window.addEventListener('scroll', onScroll, { passive:true });
window.addEventListener('resize', () => { relayout(); onScroll(); });

/* ==================  REVIEW  =================================== */

const view = document.getElementById('view');
let lastFocused = null;

function openView(i){
  const film = ARCHIVE[i];
  lastFocused = document.activeElement;

  document.getElementById('view-crumb').textContent   = `${film.director} · ${film.year}`;
  document.getElementById('view-title').textContent   = film.title;
  document.getElementById('view-verdict').textContent = film.verdict;
  document.getElementById('view-pull').textContent    = film.pull;
  const figure = document.getElementById('view-figure');
  figure.textContent = '';
  mountArt(figure, film, true);

  document.getElementById('view-facts').innerHTML = [
    ['Score',    film.score.toFixed(1)],
    ['Runtime',  runtimeText(film.runtime)],
    ['Released', film.year]
  ].map(([k,v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  const prose = document.getElementById('view-prose');
  prose.textContent = '';
  film.review.split(/\n\s*\n/).forEach(para => {
    const p = document.createElement('p');
    p.textContent = para.trim();
    prose.appendChild(p);
  });

  view.hidden = false;
  document.body.classList.add('is-held');
  view.querySelector('.view__panel').scrollTop = 0;
  view.querySelector('.view__close').focus();
}

function closeView(){
  view.hidden = true;
  document.body.classList.remove('is-held');
  if(lastFocused) lastFocused.focus();
}

view.addEventListener('click', e => {
  if(e.target.closest('[data-close]')) closeView();
});

document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && !view.hidden) closeView();
});

view.addEventListener('keydown', e => {
  if(e.key !== 'Tab') return;
  const f = view.querySelectorAll('button, [href]');
  if(!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
  else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
});

/* ==================  GO  ======================================= */

document.documentElement.classList.add('reveal');
paintStats();
paintFooter();
loadMore();
/* re-derive the column count once everything has settled — the width at
   script time isn't always the width you end up with */
window.addEventListener('load', () => { relayout(); onScroll(); });
