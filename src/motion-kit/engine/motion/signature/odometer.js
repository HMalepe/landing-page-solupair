/* ============================================================
   ODOMETER COUNTERS
   Your ExpiryDesk panel shows R 2,840 / R 14,920 / R 51,6k as
   dead text. Rolling them in on first view is what makes a
   dashboard screenshot read as a LIVE product rather than a
   picture of one.

   Real digit reels, not a tween of textContent — the digits
   physically roll, each column slightly behind the last.

     <span data-count="2840" data-count-prefix="R " data-count-sep=",">R 2,840</span>
   ============================================================ */
import { ctx } from '../engine.js';

const reel = (digit, gsap) => {
  const col  = document.createElement('span'); col.className = 'sp-odo-col';
  const roll = document.createElement('span'); roll.className = 'sp-odo-reel';
  for (let i = 0; i <= 9; i++){
    const d = document.createElement('span');
    d.style.display = 'block'; d.style.height = '1em'; d.style.lineHeight = '1';
    d.textContent = i;
    roll.appendChild(d);
  }
  col.appendChild(roll);
  return { col, roll, digit };
};

export function initOdometer(root = document){
  const { gsap } = ctx;
  if (!gsap) return;

  root.querySelectorAll('[data-count]').forEach(el => {
    const target  = parseFloat(el.getAttribute('data-count'));
    if (!isFinite(target)) return;
    const prefix  = el.getAttribute('data-count-prefix') || '';
    const suffix  = el.getAttribute('data-count-suffix') || '';
    const sep     = el.getAttribute('data-count-sep')    || '';
    const dur     = parseFloat(el.getAttribute('data-count-dur')) || 1.9;
    const final   = Math.round(target).toString();
    const grouped = sep ? final.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : final;

    const original = el.textContent;
    el.setAttribute('aria-label', prefix + grouped + suffix);

    const wrap = document.createElement('span');
    wrap.className = 'sp-odo'; wrap.setAttribute('aria-hidden','true');
    if (prefix) wrap.append(Object.assign(document.createElement('span'), { textContent: prefix }));

    const reels = [];
    [...grouped].forEach(ch => {
      if (/\d/.test(ch)){ const r = reel(+ch, gsap); reels.push(r); wrap.appendChild(r.col); }
      else wrap.append(Object.assign(document.createElement('span'), { textContent: ch }));
    });
    if (suffix) wrap.append(Object.assign(document.createElement('span'), { textContent: suffix }));

    el.textContent = ''; el.appendChild(wrap);

    /* The reel is 10 digits tall, so ONE digit is 10% of the reel —
       not 100%. yPercent is relative to the element's own height,
       which is the trap that makes most odometers render blank. */
    const STEP = 10;                       // % of reel per digit
    const park = (d) => -STEP * d;
    gsap.set(reels.map(r => r.roll), { yPercent: park(0) });

    gsap.to({}, {
      duration: dur,
      scrollTrigger:{ trigger:el, start:'top 88%', once:true },
      onStart(){
        reels.forEach((r, i) => {
          gsap.fromTo(r.roll,
            { yPercent: park(r.digit) + 100 },   // one full spin below the target
            { yPercent: park(r.digit), duration: dur,
              delay: i * 0.07, ease:'expo.out' });
        });
      },
    });

    // Static mode / no-JS safety: restore plain text.
    el.__spRestore = () => { el.textContent = original; };
  });
}
