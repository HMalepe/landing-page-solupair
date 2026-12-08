/* ============================================================
   MAGNETIC ELEMENTS + BUTTON SWEEP ORIGIN
   The button leans toward the cursor inside a radius, and the
   fill sweep enters from whichever edge the pointer crossed —
   the small detail that separates a real interaction from a
   CSS :hover.
   ============================================================ */
import { ctx } from '../engine.js';

export function initMagnetic(root = document){
  const { gsap } = ctx;
  if (!gsap) return () => {};
  const cleanups = [];

  root.querySelectorAll('[data-magnetic]').forEach(el => {
    const pull   = parseFloat(el.getAttribute('data-magnetic')) || .35;
    const radius = parseFloat(el.getAttribute('data-magnetic-r')) || 90;
    const label  = el.querySelector('[data-magnetic-label]');

    const xTo = gsap.quickTo(el, 'x', { duration:.5, ease:'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration:.5, ease:'power3.out' });
    const lx  = label ? gsap.quickTo(label, 'x', { duration:.62, ease:'power3.out' }) : null;
    const ly  = label ? gsap.quickTo(label, 'y', { duration:.62, ease:'power3.out' }) : null;

    let r = null;
    const read  = () => { r = el.getBoundingClientRect(); };
    const move  = (e) => {
      if (!r) read();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const falloff = Math.max(0, 1 - dist / (Math.max(r.width, r.height) / 2 + radius));
      xTo(dx * pull * falloff); yTo(dy * pull * falloff);
      if (lx){ lx(dx * pull * .45 * falloff); ly(dy * pull * .45 * falloff); }
    };
    const enter = (e) => {
      read();
      // sweep enters from the nearer horizontal edge
      const fromLeft = (e.clientX - r.left) < r.width / 2;
      el.style.setProperty('--sw-origin', fromLeft ? 'left' : 'right');
    };
    const leave = () => { xTo(0); yTo(0); if (lx){ lx(0); ly(0); } r = null; };

    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    cleanups.push(() => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    });
  });

  return () => cleanups.forEach(f => f());
}
