/* ============================================================
   CURSOR
   A dot that tracks exactly and a ring that lags. The ring
   scales up over anything marked data-cursor and stretches
   along the direction of travel at speed. Hidden entirely on
   coarse pointers — never ship a fake cursor to a phone.
   ============================================================ */
import { ctx, onPointer } from '../engine.js';

export function initCursor(){
  const { gsap } = ctx;
  if (!gsap) return () => {};
  if (window.matchMedia('(pointer: coarse)').matches) return () => {};

  const dot  = Object.assign(document.createElement('div'), { className:'sp-cursor' });
  const ring = Object.assign(document.createElement('div'), { className:'sp-cursor sp-cursor--ring' });
  dot.setAttribute('aria-hidden','true'); ring.setAttribute('aria-hidden','true');
  document.body.append(dot, ring);

  const dx = gsap.quickTo(dot,  'x', { duration:.08, ease:'none' });
  const dy = gsap.quickTo(dot,  'y', { duration:.08, ease:'none' });
  const rx = gsap.quickTo(ring, 'x', { duration:.42, ease:'power3.out' });
  const ry = gsap.quickTo(ring, 'y', { duration:.42, ease:'power3.out' });

  let px = 0, py = 0;
  const off = onPointer(p => {
    dx(p.x - 5);  dy(p.y - 5);
    rx(p.x - 20); ry(p.y - 20);
    // velocity stretch
    const vx = p.x - px, vy = p.y - py; px = p.x; py = p.y;
    const speed = Math.min(Math.hypot(vx, vy) / 28, 1);
    gsap.to(ring, {
      scaleX: 1 + speed * .5, scaleY: 1 - speed * .28,
      rotate: Math.atan2(vy, vx) * 180 / Math.PI,
      duration:.3, ease:'power2.out', overwrite:'auto',
    });
  });

  const over = () => gsap.to(ring, { scale:1.9, opacity:.9, duration:.35, ease:'expo.out', overwrite:'auto' });
  const out  = () => gsap.to(ring, { scale:1,   opacity:.5, duration:.35, ease:'expo.out', overwrite:'auto' });
  const targets = [...document.querySelectorAll('a,button,[data-cursor]')];
  targets.forEach(t => { t.addEventListener('pointerenter', over); t.addEventListener('pointerleave', out); });

  return () => {
    off(); dot.remove(); ring.remove();
    targets.forEach(t => { t.removeEventListener('pointerenter', over); t.removeEventListener('pointerleave', out); });
  };
}
