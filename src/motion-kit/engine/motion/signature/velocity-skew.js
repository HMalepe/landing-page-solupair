/* ============================================================
   VELOCITY SKEW + MOTION BLUR
   Scroll fast, the page leans into it and smears very slightly;
   stop, it settles. This is the effect people describe as "the
   scroll feels expensive" without being able to name it.

   Rules that keep it from looking like a gimmick:
     - clamp hard (6deg / 4px is already a lot)
     - skewY only, never skewX, and never on text you must read
     - drive it from ONE ticker, never a scroll listener
   ============================================================ */
import { ctx, onTick } from '../engine.js';

export function initVelocitySkew(root = document, opts = {}){
  const { gsap } = ctx;
  const els = [...root.querySelectorAll('[data-skew]')];
  if (!els.length || !gsap) return () => {};

  const maxSkew = opts.maxSkew ?? 6;
  const maxBlur = opts.maxBlur ?? 4;
  const divisor = opts.divisor ?? 2.4;

  const setters = els.map(el => ({
    el,
    scale: parseFloat(el.getAttribute('data-skew')) || 1,
    blur:  el.hasAttribute('data-skew-blur'),
    skewTo: gsap.quickTo(el, 'skewY',  { duration:.52, ease:'power3.out' }),
    yTo:    gsap.quickTo(el, 'yPercent',{ duration:.52, ease:'power3.out' }),
  }));

  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  let lastBlur = -1;

  return onTick((velocity) => {
    const raw = clamp(velocity / divisor, maxSkew);
    const b   = Math.min(Math.abs(velocity) / 22, maxBlur);

    setters.forEach(s => {
      s.skewTo(raw * s.scale);
      s.yTo(clamp(-velocity / 14, 4) * s.scale);
      if (s.blur){
        const rounded = Math.round(b * 4) / 4;      // avoid restyling every frame
        if (rounded !== lastBlur){
          s.el.style.filter = rounded < .2 ? '' : `blur(${rounded}px)`;
        }
      }
    });
    lastBlur = Math.round(b * 4) / 4;
  });
}
