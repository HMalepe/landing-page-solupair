/* ============================================================
   SOLUPAIR MOTION SYSTEM — single entry point

   Plain page:
     <script src="../src/vendor/gsap.min.js"></script>
     <script src="../src/vendor/ScrollTrigger.min.js"></script>
     <script src="../src/vendor/Flip.min.js"></script>
     <script src="../src/vendor/lenis.min.js"></script>
     <script type="module">
       import { initMotion } from '../src/motion/index.js';
       initMotion();
     </script>

   Vite / React: use src/motion/react/MotionProvider.jsx instead.
   ============================================================ */

import { ctx, register, prefersReduced, startLenis, markReady, goStatic,
         bootPointer, refreshWhenSettled, playIntro } from './engine.js';
import { initPrimitives } from './primitives.js';
import { initVelocitySkew } from './signature/velocity-skew.js';
import { initWeightMorph }  from './signature/weight-morph.js';
import { initSpotlight }    from './signature/spotlight.js';
import { initMagnetic }     from './signature/magnetic.js';
import { initCursor }       from './signature/cursor.js';
import { initOdometer }     from './signature/odometer.js';
import { initMarquee }      from './signature/marquee.js';
import { initStickyStack }  from './signature/sticky-stack.js';
import { initThemeScroll }  from './signature/theme-scroll.js';
import { initFlipExpand }   from './signature/flip-expand.js';
import { initProgressRail } from './signature/progress-rail.js';
import { initLoader }       from './signature/loader.js';
import { injectScrollDriven } from './signature/scroll-driven.js';

const DEFAULTS = {
  libs:        {},      // { gsap, ScrollTrigger, Flip, Lenis } for bundlers
  root:        document,
  lenis:       {},      // Lenis option overrides
  duration:    1,       // global speed multiplier; 1.2 = slower & grander
  smoothScroll:true,
  loader:      true,
  cursor:      true,
  rail:        true,
  scrollDriven:true,
  skew:        { maxSkew:6, maxBlur:4 },
};

export function initMotion(userOpts = {}){
  const o = { ...DEFAULTS, ...userOpts };
  const html = document.documentElement;
  html.classList.add('js');
  window.__spDur = o.duration;

  register(o.libs);
  const { gsap, ScrollTrigger } = ctx;

  /* ---- Static mode: reduced motion, or libraries missing ----
     Everything is visible, nothing animates, no exceptions.   */
  if (prefersReduced() || !gsap || !ScrollTrigger){
    goStatic();
    const l = document.querySelector('.sp-loader'); if (l) l.remove();
    document.querySelectorAll('[data-count]').forEach(el => el.__spRestore && el.__spRestore());
    return { ctx, static:true, destroy(){} };
  }

  const cleanups = [];
  const add = (fn) => { const c = fn; if (typeof c === 'function') cleanups.push(c); };

  /* ---- 1. scroll ---- */
  if (o.smoothScroll) startLenis(o.lenis);
  bootPointer();

  /* ---- 2. compositor-side effects where supported ---- */
  if (o.scrollDriven) injectScrollDriven();

  /* ---- 3. build triggers in DOM order ----
     Order matters: ScrollTrigger assigns refreshPriority by
     creation order, and a pinned/scrubbed trigger created
     after a later one measures against stale positions.      */
  const root = o.root;
  initPrimitives(root);
  initWeightMorph(root);
  initStickyStack(root);
  initThemeScroll(root);
  initOdometer(root);
  add(initMarquee(root));
  add(initSpotlight(root));
  add(initMagnetic(root));
  add(initFlipExpand(root));
  add(initVelocitySkew(root, o.skew));
  if (o.rail)   add(initProgressRail(root));
  if (o.cursor) add(initCursor());

  /* ---- 4. settle ---- */
  ScrollTrigger.sort();
  refreshWhenSettled();

  /* ---- 5. intro ---- */
  if (o.loader) initLoader({ onDone(){ playIntro(); ScrollTrigger.refresh(); } });
  else { markReady(); playIntro(); }

  return {
    ctx,
    static:false,
    refresh(){ ScrollTrigger.refresh(); },
    destroy(){
      cleanups.forEach(f => f());
      ScrollTrigger.getAll().forEach(t => t.kill());
      ctx.lenis && ctx.lenis.destroy();
      html.classList.remove('sp-ready');
    },
  };
}

export { ctx, register } from './engine.js';
export * from './primitives.js';
export { splitLines, splitWords } from './split.js';
