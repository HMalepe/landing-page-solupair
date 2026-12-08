/* ============================================================
   NATIVE SCROLL-DRIVEN ANIMATION (progressive enhancement)
   Chrome/Edge 115+ and Safari 26 run animation-timeline off
   the main thread. Where it exists we hand the cheap, always-
   on effects (section progress bars, sticky header state,
   image reveal on entry) to the COMPOSITOR and skip the JS
   entirely. Everywhere else, GSAP covers it.

   This is why the kit still feels smooth on a mid-range
   Android: the always-running work is not in JS at all.
   ============================================================ */

export const supportsScrollTimeline = () =>
  CSS.supports('animation-timeline', 'view()');

export function injectScrollDriven(){
  if (!supportsScrollTimeline()) return false;
  document.documentElement.classList.add('sp-sdt');

  const css = `
  @supports (animation-timeline: view()){
    /* page-level progress bar — zero JS */
    .sp-scrollbar{
      position:fixed; top:0; left:0; right:0; height:2px; z-index:95;
      transform-origin:0 50%; background:var(--sp-ramp);
      animation:sp-scrub linear both;
      animation-timeline:scroll(root block);
    }
    @keyframes sp-scrub{ from{transform:scaleX(0)} to{transform:scaleX(1)} }

    /* per-section entry progress on an element marked data-sdt-bar */
    html.sp-sdt [data-sdt-bar]{
      transform-origin:0 50%;
      animation:sp-scrub linear both;
      animation-timeline:view(block);
      animation-range:entry 0% cover 60%;
    }

    /* cheap entry fade — hands the most common reveal to the GPU */
    html.sp-sdt:not(.static) [data-sdt-fade]{
      animation:sp-sdt-fade linear both;
      animation-timeline:view(block);
      animation-range:entry 8% entry 62%;
    }
    @keyframes sp-sdt-fade{
      from{opacity:0; translate:0 28px; filter:blur(5px)}
      to  {opacity:1; translate:0 0;    filter:blur(0)}
    }

    /* sticky header shrink, driven by root scroll */
    html.sp-sdt [data-sdt-header]{
      animation:sp-sdt-header linear both;
      animation-timeline:scroll(root block);
      animation-range:0 220px;
    }
    @keyframes sp-sdt-header{
      from{ --pb-h:0px;  background-color:transparent; }
      to  { --pb-h:96px; background-color:transparent; }
    }
    html.static [data-sdt-fade],html.static [data-sdt-bar]{ animation:none!important; opacity:1!important; }
  }`;
  const tag = document.createElement('style');
  tag.setAttribute('data-sp','scroll-driven');
  tag.textContent = css;
  document.head.appendChild(tag);
  return true;
}
