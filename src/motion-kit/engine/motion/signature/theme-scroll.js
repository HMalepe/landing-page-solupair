/* ============================================================
   SCROLL THEME MORPH
   Your page is one navy from top to bottom, which is why it
   reads flat no matter what else moves on it. Put data-theme
   on each <section> and the page surface tweens between them
   as you travel. Three tones is enough; it should feel like
   lighting changing, not like a different site.

     <section data-theme="void">   deepest
     <section data-theme="navy">   your current
     <section data-theme="panel">  lifted
   ============================================================ */
import { ctx } from '../engine.js';

/* Some engines hand back the literal `var(--x)` token instead of the
   resolved colour, which GSAP cannot interpolate. Resolve it manually. */
const readVar = (el, name, depth = 0) => {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  const m = /^var\(\s*(--[\w-]+)/.exec(v);
  if (m && depth < 6) return readVar(document.documentElement, m[1], depth + 1);
  return v;
};

export function initThemeScroll(root = document){
  const { gsap } = ctx;
  if (!gsap) return;

  const sections = [...root.querySelectorAll('[data-theme]')];
  if (!sections.length) return;
  const html = document.documentElement;

  sections.forEach(section => {
    const bg = readVar(section, '--sp-bg');
    const fg = readVar(section, '--sp-fg');
    const apply = () => {
      gsap.to(html, {
        '--sp-bg': bg, '--sp-fg': fg,
        duration:.7, ease:'power2.out', overwrite:'auto',
      });
    };
    gsap.timeline({
      scrollTrigger:{
        trigger: section,
        start:'top 52%', end:'bottom 48%',
        onEnter: apply, onEnterBack: apply,
        invalidateOnRefresh:true,
      },
    });
  });
}
