/* ============================================================
   LOADER → HERO HANDOFF
   A counter in the bottom-left, a hairline bar, then the
   curtain clips UP and hands straight into the hero rise with
   a 0.15s overlap so there is never a dead frame between them.

   LENGTH IS A CORRECTNESS ISSUE, NOT A TASTE ONE.
   Total is ~1.35s, down from an earlier 2.45s. An intro that
   outlasts the user's patience is a bounce, not a brand moment.
   The counter runs 0.9s; if webfonts are still loading when it
   lands it holds (capped at 1.1s extra) rather than clipping up
   onto a flash of fallback type. Cached fonts = no hold at all,
   so repeat-ish visits feel instant.

   Hard rules:
     - 5s CSS bail-out exists in system.css. It can never trap.
     - Skipped entirely on repeat visits in the same session.
     - Skipped entirely in static mode.
   ============================================================ */
import { ctx, markReady } from '../engine.js';

export function initLoader({ onDone, force = false } = {}){
  const { gsap, lenis } = ctx;
  const el = document.querySelector('.sp-loader');
  const finish = () => { markReady(); onDone && onDone(); };

  if (!el || !gsap){ finish(); return; }

  const seen = sessionStorage.getItem('sp-intro');
  if (seen && !force){ el.remove(); finish(); return; }

  const num = el.querySelector('.sp-loader__num');
  const bar = el.querySelector('.sp-loader__bar i');
  lenis && lenis.stop();
  document.documentElement.classList.add('sp-loading');

  /* Race the fonts, never wait on them indefinitely. */
  let fontsSettled = !document.fonts || document.fonts.status === 'loaded';
  if (!fontsSettled && document.fonts){
    document.fonts.ready.then(() => { fontsSettled = true; });
    setTimeout(() => { fontsSettled = true; }, 1100);
  }

  const counter = { v:0 };
  const tl = gsap.timeline({
    onComplete(){
      sessionStorage.setItem('sp-intro','1');
      document.documentElement.classList.remove('sp-loading');
      el.remove();
      lenis && lenis.start();
      ctx.ScrollTrigger && ctx.ScrollTrigger.refresh();
    },
  });

  tl.to(counter, {
    v:100, duration:.9, ease:'power2.inOut',
    onUpdate(){
      const v = Math.round(counter.v);
      if (num) num.textContent = String(v).padStart(3,'0');
      if (bar) bar.style.width = v + '%';
    },
  })
  .add(() => {
    if (fontsSettled) return;
    tl.pause();
    const poll = setInterval(() => {
      if (!fontsSettled) return;
      clearInterval(poll); tl.resume();
    }, 60);
  })
  .to(el, { clipPath:'inset(0 0 100% 0)', duration:.55, ease:'expo.inOut' })
  .add(() => { markReady(); onDone && onDone(); }, '-=0.15');   // 150ms overlap
}
