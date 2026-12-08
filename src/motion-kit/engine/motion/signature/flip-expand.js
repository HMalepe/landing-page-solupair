/* ============================================================
   FLIP CARD → PANEL
   Click a project card and it does not navigate and it does
   not fade a modal over the top — the card itself physically
   travels and grows into the detail panel, then travels back.

   GSAP Flip measures first/last and inverts the difference, so
   the browser does the work on the compositor. This is the
   single highest-impact interaction you can add to the builds
   section, and it is what makes a visitor think "agency".

     <article data-flip-card data-flip-id="expirydesk">
       <div data-flip-summary>...card content...</div>
       <div data-flip-detail hidden>...full write-up...</div>
     </article>
   ============================================================ */
import { ctx } from '../engine.js';

export function initFlipExpand(root = document){
  const { gsap, Flip, lenis } = ctx;
  if (!gsap || !Flip) return () => {};

  const cards = [...root.querySelectorAll('[data-flip-card]')];
  if (!cards.length) return () => {};

  let scrim = document.querySelector('.sp-flip-scrim');
  if (!scrim){
    scrim = document.createElement('div');
    scrim.className = 'sp-flip-scrim';
    scrim.setAttribute('aria-hidden','true');
    document.body.appendChild(scrim);
  }

  let open = null;
  let placeholder = null;
  let lastFocus = null;

  const expand = (card) => {
    if (open) return;
    lastFocus = document.activeElement;

    const state = Flip.getState(card, { props:'borderRadius,backgroundColor' });

    // Hold the space so the grid below does not jump.
    placeholder = document.createElement('div');
    placeholder.style.height = card.offsetHeight + 'px';
    placeholder.setAttribute('aria-hidden','true');
    card.after(placeholder);

    card.classList.add('is-expanded');
    card.setAttribute('aria-expanded','true');
    const detail = card.querySelector('[data-flip-detail]');
    if (detail) detail.hidden = false;

    scrim.classList.add('is-open');
    lenis && lenis.stop();

    Flip.from(state, {
      duration: .72, ease:'expo.inOut', absolute:true, scale:false,
      onComplete(){
        detail && gsap.fromTo(detail.children,
          { opacity:0, y:18 },
          { opacity:1, y:0, duration:.55, stagger:.045, ease:'power3.out' });
        card.focus({ preventScroll:true });
      },
    });
    open = card;
  };

  const collapse = () => {
    if (!open) return;
    const card = open;
    const state = Flip.getState(card, { props:'borderRadius,backgroundColor' });

    card.classList.remove('is-expanded');
    card.removeAttribute('aria-expanded');
    const detail = card.querySelector('[data-flip-detail]');
    if (detail) detail.hidden = true;
    scrim.classList.remove('is-open');

    Flip.from(state, {
      duration:.6, ease:'expo.inOut', absolute:true, scale:false,
      onComplete(){
        placeholder && placeholder.remove(); placeholder = null;
        ctx.ScrollTrigger && ctx.ScrollTrigger.refresh();
        lastFocus && lastFocus.focus({ preventScroll:true });
      },
    });
    ctx.lenis && ctx.lenis.start();
    open = null;
  };

  cards.forEach(card => {
    card.setAttribute('tabindex','0');
    card.setAttribute('role','button');
    card.addEventListener('click', (e) => {
      if (e.target.closest('a,button,[data-flip-close]')) return;
      open === card ? collapse() : expand(card);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open === card ? collapse() : expand(card); }
    });
  });

  scrim.addEventListener('click', collapse);
  const esc = (e) => { if (e.key === 'Escape') collapse(); };
  document.addEventListener('keydown', esc);

  return () => { document.removeEventListener('keydown', esc); scrim.remove(); };
}
