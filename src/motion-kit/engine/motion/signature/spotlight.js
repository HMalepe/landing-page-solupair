/* ============================================================
   SPOTLIGHT CARDS
   A pointer-tracked radial wash plus a conic border ramp that
   rotates toward the cursor. The CSS does all the painting;
   JS only writes three custom properties, and only for the
   card the pointer is actually inside. No per-card listeners,
   no layout reads in the move handler.
   ============================================================ */
import { onPointer } from '../engine.js';

export function initSpotlight(root = document){
  const cards = [...root.querySelectorAll('[data-spot]')];
  if (!cards.length) return () => {};

  let active = null;
  let rect = null;

  const enter = (e) => {
    active = e.currentTarget;
    rect = active.getBoundingClientRect();     // read once on enter, not on move
    active.style.setProperty('--sp-spot', 1);
  };
  const leave = (e) => {
    e.currentTarget.style.setProperty('--sp-spot', 0);
    if (active === e.currentTarget){ active = null; rect = null; }
  };

  cards.forEach(c => {
    c.addEventListener('pointerenter', enter);
    c.addEventListener('pointerleave', leave);
  });
  const onResize = () => { if (active) rect = active.getBoundingClientRect(); };
  window.addEventListener('resize', onResize, { passive:true });

  const off = onPointer(p => {
    if (!active || !rect) return;
    const x = p.x - rect.left, y = p.y - rect.top;
    active.style.setProperty('--mx', x + 'px');
    active.style.setProperty('--my', y + 'px');
    // angle from card centre, drives the conic border start
    const ang = Math.atan2(y - rect.height / 2, x - rect.width / 2) * 180 / Math.PI;
    active.style.setProperty('--ang', ang.toFixed(1) + 'deg');
  });

  return () => {
    off();
    window.removeEventListener('resize', onResize);
    cards.forEach(c => { c.removeEventListener('pointerenter', enter); c.removeEventListener('pointerleave', leave); });
  };
}
