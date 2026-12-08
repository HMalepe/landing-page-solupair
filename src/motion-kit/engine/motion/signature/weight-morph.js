/* ============================================================
   VARIABLE-WEIGHT MORPH
   Geist Variable is ALREADY loaded on solupair.co.za and the
   site uses it like a static font. This animates the wght axis
   as a heading crosses the viewport: it arrives light and
   thickens into place, or vice versa.

   Almost no one ships this. It is free — you are already
   paying for the variable file — and it is the effect that
   makes people ask who built the site.

     <h2 data-weight="280 760">...</h2>     scrubbed
     <h2 data-weight="280 760" data-weight-once>  fires once
   ============================================================ */
import { ctx } from '../engine.js';

export function initWeightMorph(root = document){
  const { gsap } = ctx;
  if (!gsap) return;

  // Bail politely if the browser cannot do variable axes.
  const supported = CSS.supports('font-variation-settings', '"wght" 500');
  if (!supported) return;

  root.querySelectorAll('[data-weight]').forEach(el => {
    const parts = (el.getAttribute('data-weight') || '300 700').trim().split(/\s+/).map(Number);
    const from = parts[0] ?? 300;
    const to   = parts[1] ?? 700;
    const once = el.hasAttribute('data-weight-once');

    const proxy = { w: from };
    el.style.setProperty('--sp-wght', from);

    gsap.to(proxy, {
      w: to,
      ease: once ? 'expo.out' : 'none',
      duration: once ? 1.4 : undefined,
      onUpdate(){ el.style.setProperty('--sp-wght', proxy.w.toFixed(1)); },
      scrollTrigger: once
        ? { trigger:el, start:'top 85%', once:true }
        : { trigger:el, start:'top 92%', end:'bottom 55%', scrub:.7, invalidateOnRefresh:true },
    });
  });
}
