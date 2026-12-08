/* ============================================================
   VELOCITY-COUPLED MARQUEE
   The strip has its own slow drift, then scroll velocity is
   ADDED to it and the direction flips when you scroll up. A
   marquee that ignores the scroll is decoration; one that
   responds to it reads as part of the page.

     <div class="sp-marquee" data-marquee="-0.6">
       <div class="sp-marquee-track"> ...items... </div>
     </div>
   ============================================================ */
import { ctx, onTick } from '../engine.js';

export function initMarquee(root = document){
  const { gsap } = ctx;
  if (!gsap) return () => {};
  const offs = [];

  root.querySelectorAll('[data-marquee]').forEach(wrap => {
    const track = wrap.querySelector('.sp-marquee-track');
    if (!track) return;
    const base = parseFloat(wrap.getAttribute('data-marquee')) || -0.6;

    /* Two steps, and the order matters.
       1. pad the ORIGINAL set until it alone fills the wrapper
       2. then duplicate that whole set exactly ONCE
       half = scrollWidth/2 is now precisely one set, so the wrap
       lands on an identical frame. Dividing an odd number of
       items in half is what makes most marquees visibly jump. */
    const seed = [...track.children].map(n => n.cloneNode(true));
    let guard = 0;
    while (track.scrollWidth < wrap.offsetWidth && guard++ < 14){
      seed.forEach(n => track.appendChild(n.cloneNode(true)));
    }
    [...track.children].map(n => n.cloneNode(true)).forEach(n => track.appendChild(n));
    const half = track.scrollWidth / 2;

    let x = 0;
    const setX = gsap.quickSetter(track, 'x', 'px');

    offs.push(onTick((velocity) => {
      x += base + (velocity * 0.42);
      if (x <= -half) x += half;
      if (x > 0)      x -= half;
      setX(x);
    }));
  });

  return () => offs.forEach(f => f());
}
