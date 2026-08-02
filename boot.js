/* ------------------------------------------------------------------
   boot.js — the curtain

   Holds the page behind a slate until the things you'd notice missing
   are actually there: the two typefaces, every poster on the first
   screen, and the board in the header with a frame already painted on
   it. Then it lifts, and the entrance animations play to an audience
   rather than to an empty room.

   Two floors under it. A minimum, so a warm cache doesn't produce a
   single frame of flicker, and a cap, so one stalled poster can't hold
   the whole site hostage. There's a third in index.html that fires with
   no help from this file at all, in case this one never runs.
------------------------------------------------------------------- */

(() => {
  'use strict';

  const MIN_MS = 900;    // the clap is worth seeing once
  const CAP_MS = 7000;   // past this, whatever hasn't arrived can arrive late

  const root = document.documentElement;
  const boot = document.getElementById('boot');
  const fill = document.getElementById('boot-fill');
  const pct  = document.getElementById('boot-pct');
  if(!boot) return;

  const started = performance.now();
  let settled = false;

  /* --- what we're waiting on --- */

  const jobs = [];

  /* the typefaces: the headline reflows if it swaps in late */
  jobs.push(document.fonts && document.fonts.ready
    ? document.fonts.ready.then(() => {}) : Promise.resolve());

  /* every poster already in the page — that's the first batch, which is
     everything a full window shows */
  for(const img of document.querySelectorAll('.film__art img')){
    jobs.push(new Promise(done => {
      if(img.complete){ done(); return; }
      img.addEventListener('load',  done, { once:true });
      img.addEventListener('error', done, { once:true });   // the fallback plate is fine too
    }));
  }

  /* the board: three.js fetched, scene built, one frame on the canvas.
     Resolves straight away if it isn't going to run at all. */
  jobs.push(window.slateReady || Promise.resolve());

  /* --- the meter --- */

  const total = jobs.length;
  let done = 0;

  function step(){
    done++;
    const p = Math.round(done / total * 100);
    if(fill) fill.style.width = p + '%';
    if(pct)  pct.textContent  = p + '%';
  }
  jobs.forEach(j => j.then(step, step));

  /* --- lifting it --- */

  function lift(){
    if(settled) return;
    settled = true;

    if(fill) fill.style.width = '100%';
    if(pct)  pct.textContent  = '100%';

    /* let the meter land before the curtain moves */
    setTimeout(() => {
      root.classList.remove('booting');
      boot.classList.add('is-done');

      /* the cards were held back while the curtain was up — bring in the
         ones on screen now, so they rise as you arrive */
      if(typeof onScroll === 'function') onScroll();

      setTimeout(() => boot.remove(), 700);
    }, 220);
  }

  Promise.all(jobs).then(() => {
    const waited = performance.now() - started;
    setTimeout(lift, Math.max(0, MIN_MS - waited));
  });

  setTimeout(lift, CAP_MS);
})();
