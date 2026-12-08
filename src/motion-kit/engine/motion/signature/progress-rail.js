/* ============================================================
   PROGRESS RAIL
   A hairline section index pinned to the right edge, in
   mix-blend-mode:difference so it stays legible over any
   section tone without a background plate. Clickable.
   Hidden under 860px — a phone does not need a map.
   ============================================================ */
import { ctx } from '../engine.js';

export function initProgressRail(root = document){
  const { gsap, lenis } = ctx;
  const sections = [...root.querySelectorAll('[data-rail]')];
  if (sections.length < 2 || !gsap) return () => {};

  const rail = document.createElement('nav');
  rail.className = 'sp-rail';
  rail.setAttribute('aria-label','Section navigation');

  const dots = sections.map((s, i) => {
    const b = document.createElement('button');
    b.className = 'sp-rail-dot';
    b.type = 'button';
    b.setAttribute('aria-label', s.getAttribute('data-rail') || `Section ${i+1}`);
    b.setAttribute('aria-current', i === 0 ? 'true' : 'false');
    b.addEventListener('click', () => {
      lenis ? lenis.scrollTo(s, { offset:0, duration:1.3 })
            : s.scrollIntoView({ behavior:'smooth' });
    });
    rail.appendChild(b);
    return b;
  });
  document.body.appendChild(rail);

  sections.forEach((s, i) => {
    const mark = () => dots.forEach((d, j) => d.setAttribute('aria-current', String(j === i)));
    gsap.timeline({ scrollTrigger:{ trigger:s, start:'top 50%', end:'bottom 50%',
      onEnter:mark, onEnterBack:mark } });
  });

  return () => rail.remove();
}
