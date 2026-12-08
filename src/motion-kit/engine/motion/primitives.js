/* ============================================================
   PRIMITIVES — the five moves that carry 80% of the page.
   All attribute-driven, so you add them to existing JSX
   without restructuring a single component.

     data-rise        masked line rise on a heading
     data-rise="word" masked word rise (short headings only)
     data-reveal      fade + lift, optional data-reveal-delay
     data-clip        clip-path wipe, pairs with .sp-media
     data-drift       scrubbed parallax, data-drift="-8" = strength
     data-batch       stagger a group of children into view
   ============================================================ */

import { ctx, inFirstScreen, queueIntro } from './engine.js';
import { splitLines, splitWords, autoResplit } from './split.js';

const D = (el, k, f) => { const v = el.getAttribute(k); return v === null || v === '' ? f : parseFloat(v); };

/* ---- masked line / word rise ------------------------------ */
export function initRise(root = document){
  const { gsap, ScrollTrigger } = ctx;
  root.querySelectorAll('[data-rise]').forEach(el => {
    const mode = el.getAttribute('data-rise') === 'word' ? 'word' : 'line';
    const splitter = mode === 'word' ? splitWords : splitLines;

    const build = (api) => {
      if (!api.lines.length) return;
      gsap.set(api.lines, { yPercent:118 });
      const vars = {
        yPercent: 0,
        duration: 1.15 * (window.__spDur || 1),
        ease: 'expo.out',
        stagger: mode === 'word' ? 0.055 : 0.085,
      };
      if (inFirstScreen(el) || el.hasAttribute('data-rise-now')){
        queueIntro((i) => { el.__spTween = gsap.to(api.lines, { ...vars, delay: i * 0.06 }); });
      } else {
        el.__spTween = gsap.to(api.lines, { ...vars,
          scrollTrigger:{ trigger:el, start:'top 86%', once:true } });
      }
    };

    build(splitter(el));
    autoResplit(el, splitter, (api) => {
      el.__spTween && el.__spTween.scrollTrigger && el.__spTween.scrollTrigger.kill();
      // After a re-split the element is already on screen; show it.
      gsap.set(api.lines, { yPercent:0 });
    });
  });
}

/* ---- fade + lift ------------------------------------------ */
export function initReveal(root = document){
  const { gsap } = ctx;
  root.querySelectorAll('[data-reveal]').forEach(el => {
    const from = { opacity:0, y: D(el,'data-reveal-y', 26), filter:'blur(6px)' };
    const to   = { opacity:1, y:0, filter:'blur(0px)',
                   duration:.95 * (window.__spDur || 1),
                   delay: D(el,'data-reveal-delay', 0),
                   ease:'power3.out' };
    if (inFirstScreen(el)) queueIntro(() => gsap.fromTo(el, from, to));
    else gsap.fromTo(el, from, { ...to,
      scrollTrigger:{ trigger:el, start:'top 88%', once:true } });
  });
}

/* ---- clip wipe + inner scale ------------------------------ */
export function initClip(root = document){
  const { gsap } = ctx;
  root.querySelectorAll('[data-clip]').forEach(el => {
    const inner = el.querySelector('img,video,.sp-media-inner');
    const first = inFirstScreen(el);
    const tl = gsap.timeline(first ? { paused:true }
      : { scrollTrigger:{ trigger:el, start:'top 85%', once:true } });
    if (first) queueIntro(() => tl.play());
    tl.fromTo(el,
      { clipPath:'inset(100% 0 0 0)' },
      { clipPath:'inset(0% 0 0 0)', duration:1.25 * (window.__spDur||1), ease:'expo.out' });
    if (inner) tl.fromTo(inner, { scale:1.28 }, { scale:1, duration:1.5, ease:'expo.out' }, 0);
  });
}

/* ---- scrubbed drift (parallax) ----------------------------
   The inner element is 118% tall (see .sp-media in CSS) so it
   can travel without ever exposing a gap.                     */
export function initDrift(root = document){
  const { gsap } = ctx;
  root.querySelectorAll('[data-drift]').forEach(el => {
    const strength = D(el, 'data-drift', 8);
    const target = el.querySelector('img,video,.sp-media-inner') || el;
    gsap.fromTo(target,
      { yPercent: -strength },
      { yPercent: strength, ease:'none',
        scrollTrigger:{ trigger:el, start:'top bottom', end:'bottom top', scrub:true, invalidateOnRefresh:true }});
  });
}

/* ---- batched stagger -------------------------------------- */
export function initBatch(root = document){
  const { gsap, ScrollTrigger } = ctx;
  root.querySelectorAll('[data-batch]').forEach(group => {
    const sel = group.getAttribute('data-batch') || ':scope > *';
    const items = sel === '' ? [...group.children] : [...group.querySelectorAll(sel)];
    if (!items.length) return;
    gsap.set(items, { opacity:0, y:34 });
    ScrollTrigger.batch(items, {
      start:'top 90%',
      once:true,
      onEnter: b => gsap.to(b, {
        opacity:1, y:0, duration:.9 * (window.__spDur||1),
        stagger:{ each:.07, from:'start' }, ease:'power3.out', overwrite:true
      }),
    });
  });
}

/* ---- exit fade ---------------------------------------------
   Blocks soften as they leave the TOP of the viewport. Costs
   nothing and is most of the reason a page feels "designed"
   on the way back up.                                         */
export function initExitFade(root = document){
  const { gsap } = ctx;
  root.querySelectorAll('[data-exit]').forEach(el => {
    gsap.to(el, {
      opacity:.18, y:-40, filter:'blur(3px)', ease:'none',
      scrollTrigger:{ trigger:el, start:'top 18%', end:'bottom 2%', scrub:true, invalidateOnRefresh:true }
    });
  });
}

export function initPrimitives(root = document){
  initRise(root); initReveal(root); initClip(root);
  initDrift(root); initBatch(root); initExitFade(root);
}
