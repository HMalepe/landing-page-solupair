/* ============================================================
   ENGINE — shared context, library registration, Lenis, the
   velocity bus and a single rAF loop that everything else
   subscribes to. One loop. Not twelve listeners.
   ============================================================ */

export const ctx = {
  gsap:null, ScrollTrigger:null, Flip:null, Lenis:null,
  lenis:null,
  reduced:false,
  velocity:0,        // smoothed Lenis velocity, px/frame-ish
  direction:1,
  progress:0,
  ready:false,
};

const tickers = new Set();
const pointerSubs = new Set();
const introQueue = [];

/* Anything already inside the first viewport when the page boots
   must NOT wait for a scroll trigger it will never cross. It is
   queued here and released the moment the loader hands over.
   This is the single most common "my hero never animates" bug. */
export const inFirstScreen = (el) => {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight * 0.96 && r.bottom > 0;
};
export function queueIntro(fn){ introQueue.push(fn); }
export function playIntro(){
  const q = introQueue.splice(0, introQueue.length);
  q.forEach((fn, i) => fn(i));
}
export const pointer = { x:0, y:0, nx:0, ny:0 };  // nx/ny = -1..1 from centre

/** Hand in the libraries. Vite/React:
 *    import gsap from 'gsap'
 *    import ScrollTrigger from 'gsap/ScrollTrigger'
 *    import Flip from 'gsap/Flip'
 *    import Lenis from 'lenis'
 *    register({ gsap, ScrollTrigger, Flip, Lenis })
 *  Plain <script> pages: skip it, globals are picked up.      */
export function register(libs = {}){
  ctx.gsap        = libs.gsap        || window.gsap        || null;
  ctx.ScrollTrigger = libs.ScrollTrigger || window.ScrollTrigger || null;
  ctx.Flip        = libs.Flip        || window.Flip        || null;
  ctx.Lenis       = libs.Lenis       || window.Lenis       || null;
  if (ctx.gsap && ctx.ScrollTrigger) ctx.gsap.registerPlugin(ctx.ScrollTrigger);
  if (ctx.gsap && ctx.Flip)          ctx.gsap.registerPlugin(ctx.Flip);
  return ctx;
}

export const prefersReduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Subscribe to the single rAF loop. Returns an unsubscribe fn. */
export function onTick(fn){ tickers.add(fn); return () => tickers.delete(fn); }
export function onPointer(fn){ pointerSubs.add(fn); return () => pointerSubs.delete(fn); }

/* WHY SMOOTH SCROLL IS JUSTIFIED HERE
   Smooth scroll is usually an accessibility liability, so it
   needs a defence rather than a default. This implementation:
     - is never started in static mode (reduced motion, or
       libraries absent), so the people most harmed by it
       never receive it at all;
     - sets syncTouch:false, leaving iOS and Android momentum
       completely native — touch scrolling is untouched;
     - does not hijack, pin the page or steal wheel events, so
       scroll distance still maps 1:1 to wheel distance;
     - leaves keyboard paging, Home/End and find-in-page on the
       real scroller, because Lenis drives native scroll rather
       than transforming a wrapper;
     - stops entirely while a card is expanded, so a modal
       never scrolls the page behind it.
   If any of those stop being true, remove it. */
export function startLenis(opts = {}){
  const { gsap, ScrollTrigger, Lenis } = ctx;
  if (!Lenis) return null;

  const lenis = new Lenis({
    // Tuned, not default. Default Lenis on a short page feels soupy.
    duration: 1.05,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    lerp: null,
    wheelMultiplier: 1,
    touchMultiplier: 1.6,
    smoothWheel: true,
    syncTouch: false,          // native momentum on touch — never fight iOS
    autoRaf: false,            // gsap.ticker drives it, see below
    ...opts,
  });
  ctx.lenis = lenis;

  let raw = 0;
  lenis.on('scroll', (e) => {
    raw = e.velocity || 0;
    ctx.direction = e.direction || 1;
    ctx.progress  = e.progress  || 0;
    if (ScrollTrigger) ScrollTrigger.update();
  });

  // One ticker drives Lenis, smooths velocity, and fans out.
  if (gsap){
    gsap.ticker.add((time, delta) => {
      lenis.raf(time * 1000);
      // critically damped smoothing so skew does not jitter
      ctx.velocity += (raw - ctx.velocity) * 0.14;
      if (Math.abs(ctx.velocity) < 0.01) ctx.velocity = 0;
      tickers.forEach(fn => fn(ctx.velocity, delta, time));
    });
    gsap.ticker.lagSmoothing(0);
  }
  return lenis;
}

function bindPointer(){
  let queued = false;
  const handle = (e) => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    pointer.nx = (e.clientX / window.innerWidth  - .5) * 2;
    pointer.ny = (e.clientY / window.innerHeight - .5) * 2;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; pointerSubs.forEach(fn => fn(pointer)); });
  };
  window.addEventListener('pointermove', handle, { passive:true });
}

/** Marks the document ready and kills the CSS failsafe. */
export function markReady(){
  ctx.ready = true;
  document.documentElement.classList.add('sp-ready');
}

export function goStatic(){
  ctx.reduced = true;
  document.documentElement.classList.add('static');
  document.documentElement.classList.add('sp-ready');
}

export function bootPointer(){ bindPointer(); }

/** Refresh ScrollTrigger once fonts and images have settled.
 *  Fonts shifting line-heights after a split is the #1 cause of
 *  "the animation is offset by 80px" bugs. */
export function refreshWhenSettled(){
  const { ScrollTrigger } = ctx;
  if (!ScrollTrigger) return;
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  window.addEventListener('load', refresh, { once:true });
  setTimeout(refresh, 400);
  ScrollTrigger.config({ ignoreMobileResize:true });
}
