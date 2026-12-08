# MOTION_SPEC

The source of truth. If you port this to Next.js or hand it to another
agent, this file is what they implement against — not the JS.

## Global

| Setting | Value | Why |
|---|---|---|
| Smooth scroll | Lenis, `duration: 1.05`, custom expo easing | Lenis defaults feel soupy on a short page |
| `syncTouch` | `false` | Never fight iOS momentum. Touch stays native. |
| `autoRaf` | `false` | `gsap.ticker` drives Lenis so there is exactly one rAF loop |
| `lagSmoothing` | `0` | Stops GSAP compensating after a tab blur and jumping |
| Velocity smoothing | `v += (raw - v) * 0.14` | Critically damped. Lower = heavier, higher = twitchy |
| Global speed | `initMotion({ duration })` → `window.__spDur` | `1.2` = slower and grander, `0.8` = snappier |
| Primary ease | `expo.out` / `cubic-bezier(.16,1,.3,1)` | Fast departure, long settle. The "expensive" curve. |
| Scrub ease | `none` | Never ease a scrubbed tween — the scroll IS the easing |

### Refresh discipline
`ScrollTrigger.refresh()` runs on `document.fonts.ready`, on `load`, at
400ms, and after the loader. `ignoreMobileResize: true` so the iOS URL
bar collapsing does not re-measure the whole page mid-scroll.

**In React:** call `refresh()` from `useMotion()` after *any* conditional
render that changes page height. Not doing this is the #1 GSAP-in-React bug.

---

## Primitives

### `data-rise` — masked line rise
| | |
|---|---|
| Trigger | `top 86%`, `once` — or the intro queue if already on screen |
| From → To | `yPercent 118 → 0` inside an `overflow:hidden` wrapper |
| Duration | `1.15s × __spDur` |
| Ease | `expo.out` |
| Stagger | `0.085` lines / `0.055` words |
| Resize | `ResizeObserver` on **width only**, 140ms debounce, re-split |

`data-rise="word"` for short headings. Lines are better above ~6 words —
word mode on a long heading looks like confetti.

### `data-reveal` — fade + lift + deblur
`opacity 0→1`, `y 26→0`, `blur(6px)→0`, `0.95s`, `power3.out`, `top 88%`.
Knobs: `data-reveal-y`, `data-reveal-delay`.

### `data-clip` — wipe + inner scale
`clip-path inset(100% 0 0 0) → inset(0)` over `1.25s expo.out`, with the
inner `img`/`video` going `scale 1.28 → 1` over `1.5s` from `t=0`.
The scale must outlast the clip or you see the image stop before the mask does.

### `data-drift` — scrubbed parallax
Inner element is **118% tall** (`.sp-media` in CSS) so it can travel
without exposing a gap. `yPercent -s → +s`, `scrub: true`,
`invalidateOnRefresh: true`. `data-drift="8"` sets `s`. Negative reverses.

### `data-batch` — staggered group
`ScrollTrigger.batch`, `top 90%`, `once`. `opacity 0→1`, `y 34→0`,
`0.9s power3.out`, `stagger 0.07 from:"start"`.
Batch, not N triggers — 40 cards is 1 trigger, not 40.

### `data-exit` — leave-the-top softening
`opacity → .18`, `y → -40`, `blur → 3px`, scrubbed `top 18%` → `bottom 2%`.
Most of why a page feels designed on the way back **up**.

### Intro queue
Anything inside the first viewport at boot is pulled out of ScrollTrigger
and queued, then released when the loader hands over. Without this, hero
content sitting just below the trigger line never animates at all.

---

## Signature effects

### 1. Velocity skew — `data-skew="1"`
| Knob | Default | Note |
|---|---|---|
| `maxSkew` | `6deg` | Above 8 it reads as a bug |
| `maxBlur` | `4px` | Opt in per element with `data-skew-blur` |
| `divisor` | `2.4` | Higher = less reactive |
| Catch-up | `gsap.quickTo`, `0.52s power3.out` | |

`skewY` only. Never `skewX`, never on body copy. Blur is rounded to 0.25px
steps so the style is not rewritten every frame.

### 2. Weight morph — `data-weight="240 760"`
Scrubbed `top 92%` → `bottom 55%`, `scrub: 0.7`, writing `--sp-wght`.
Add `data-weight-once` for a one-shot `1.4s expo.out` instead.
Guarded by `CSS.supports('font-variation-settings', ...)`.
**Requires a variable font actually loaded** — Geist Variable is already on your site.

### 3. Progressive blur
8 layers, blur doubling `0.4 → 48px`, each masked to a 12.5% band with
`linear-gradient`. Falls back to a plain gradient scrim where
`backdrop-filter` is unsupported. Set the ramp height with `--pb-h`.

### 4. Spotlight — `data-spot`
`getBoundingClientRect()` is read on `pointerenter` and on resize —
**never inside the move handler**. Move writes `--mx`, `--my`, `--ang`
on the active card only. Conic border ramp + radial wash, both CSS.

### 5. Magnetic — `data-magnetic="0.35"`
Falloff `1 - dist / (halfSize + radius)`, clamped at 0. `0.5s power3.out`.
The inner `[data-magnetic-label]` moves at 45% of the parent, which is what
sells the depth. `pointerenter` also sets `--sw-origin` so the fill sweep
enters from the edge you actually crossed.

### 6. Odometer — `data-count="2840"`
| Trap | Fix |
|---|---|
| `yPercent` is a % of the **reel** (10 digits tall), not one digit | one digit = `10%`, so `yPercent: -10 * digit` |
| Reading mid-animation | real `aria-label` on the element, reels are `aria-hidden` |

Starts one full reel below target, `expo.out` over `1.9s`, columns offset `0.07s`.

### 7. Marquee — `data-marquee="-0.55"`
`x += base + velocity * 0.42`, wraps at `half = scrollWidth / 2`.
**Build order matters:** pad the original set until it alone fills the
wrapper, *then* duplicate that whole set exactly once. Halving an odd
number of items is why most marquees visibly jump at the seam.

### 8. Sticky stack — `data-stack` / `data-stack-item`
Each item is `position: sticky; top: clamp(64px,12vh,120px)`.
Item *i* scrubs `scale → 1 - step*(n-1-i)*0.9` and
`brightness → .62`, triggered by **item i+1**, `top bottom` → `top top`.
The last card never recedes. `data-stack-scale` sets the floor (default `.88`).

### 9. Theme morph — `data-theme="void|navy|panel|raise"`
On `top 52%` / `bottom 48%` (both directions), tweens `--sp-bg` and
`--sp-fg` on `<html>` over `0.7s power2.out`.
Custom properties are resolved recursively first — some engines return the
literal `var(--x)` token, which GSAP cannot interpolate.

### 10. Flip expand — `data-flip-card`
`Flip.getState` → mutate → `Flip.from`, `0.72s expo.inOut`, `absolute: true`,
`scale: false`. A placeholder div holds the grid space so nothing jumps.
Lenis stops while open. Escape and scrim click close. Focus is returned
to the trigger. `role="button"`, `tabindex="0"`, `aria-expanded`.

### 11. Loader
Counter `0→100` over `1.5s power2.inOut`, bar tracks it, then
`clip-path inset(0 0 100% 0)` over `0.95s expo.inOut`.
The hero intro fires at **`-=0.15`** — a 150ms overlap, so there is never
a dead frame between curtain and content.
Skipped on repeat visits (`sessionStorage`). A 5s CSS `@keyframes` bail-out
in `motion.css` means it can never trap the page, even if JS throws.

---

## Static mode

Triggered by `prefers-reduced-motion: reduce`, **or** by GSAP/ScrollTrigger
being absent. Adds `html.static`:

- every transition and animation → `0.001ms`
- every start state forced visible (`opacity 1`, `clip-path none`, `transform none`)
- sticky stack → `position: static`
- cursor, rail and loader removed from the DOM entirely
- odometers restored to plain text

There is also a belt-and-braces `@media (prefers-reduced-motion: reduce)`
block that forces visibility **without** the `.static` class, in case the
engine never boots.

---

## Tuning knobs, in the order worth touching

1. `initMotion({ duration: 1.2 })` — the whole page, slower and grander.
2. `--sp-dur` / per-tween `duration` — individual moves.
3. `skew.maxSkew` — how much the page leans. `0` disables.
4. `data-drift` values — depth. Raise for hero media, lower for small cards.
5. Lenis `duration` — `0.8` feels native, `1.4` feels cinematic. Above `1.6` users think it's broken.

## Test widths
`390 × 844` and `1280 × 800`, plus `1440`. Check
`document.documentElement.scrollWidth - window.innerWidth === 0` at every
scroll position, not just at the top.
