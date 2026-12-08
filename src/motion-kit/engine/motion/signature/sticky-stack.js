/* ============================================================
   STICKY PERSPECTIVE STACK
   Cards pin at the top one after another; the one underneath
   scales back and dims as the next card covers it, so you get
   a physical deck instead of a list that scrolls past.

   This is the right home for your 14 builds. A dot-nav
   carousel hides them; a stack makes a visitor scroll THROUGH
   your portfolio to reach the contact section.

     <div data-stack>
       <article data-stack-item>...</article> x N
     </div>
   ============================================================ */
import { ctx } from '../engine.js';

export function initStickyStack(root = document){
  const { gsap, ScrollTrigger } = ctx;
  if (!gsap) return;

  root.querySelectorAll('[data-stack]').forEach(stack => {
    const items = [...stack.querySelectorAll('[data-stack-item]')];
    if (items.length < 2) return;

    const minScale = parseFloat(stack.getAttribute('data-stack-scale')) || 0.88;
    const step     = (1 - minScale) / (items.length - 1);

    items.forEach((item, i) => {
      if (i === items.length - 1) return;        // the last card never recedes
      const endScale = 1 - step * (items.length - 1 - i) * 0.9;
      gsap.to(item, {
        scale: endScale,
        filter: 'brightness(.62)',
        ease: 'none',
        scrollTrigger: {
          trigger: items[i + 1],
          start: 'top bottom',
          end: 'top top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    });
  });
}
