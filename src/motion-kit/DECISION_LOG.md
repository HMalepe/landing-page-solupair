# Motion kit — decision log (solupair.co.za)

The engine under `engine/` is the Solupair Build Kit's `02-engine`, copied
unedited (GSAP 3.15, ScrollTrigger, Flip, Lenis 1.3). Per-site values live in
`brand/solupair.brand.css`. These are the places this site departs from the
kit's defaults, and why.

### 1. Framer Motion stays, with strict ownership
The kit says one animation library. This site already ran Framer Motion on the
projects carousel, the closing call to action and the contact reveals, and
ripping it out is a rewrite, not a motion pass. Rule used instead: **no element
is animated by both.** GSAP only touches elements carrying `data-` attributes,
and none of those are Framer-animated. Where a CSS hover already owns
`transform` (the hero buttons), the magnetic pull sits on a wrapper span.
Revisit when the carousel is replaced by the kit's index list.

### 2. No loader
The hero already has its own entrance (headline, copy and the face ball). A
1.35 s curtain over it would hide that entrance and push the first paint of the
headline back. `loader: false`.

### 3. No custom cursor, no progress rail
Budget is three signature effects per page. The projects carousel already has a
dot rail on the right edge, and a second rail would compete with it.

### 4. Signature effects used (3)
- **Weight morph** on the Projects and founder headings (Geist Variable is
  already bundled, so it costs nothing).
- **Odometer** on the proof-line counts, which are computed from
  `src/data/build-facts.ts`.
- **Magnetic** on the hero's primary action only (Message us on WhatsApp).

Primitives: exit fade on the hero copy, clip wipe and drift on the founder
photo, reveal and batch on the founder copy. Page-level: film grain (held still
on touch screens) and the native scroll progress bar.

### 5. Engine CSS in its own cascade layer
`motion.css` imports the kit stylesheets into `@layer motion-kit`, ordered after
Tailwind's base and before every unlayered site rule. Site styling always wins;
preflight cannot undo the engine's masks. The brand file points `--sp-bg` and
`--sp-fg` at the site's own background and foreground tokens and leaves fonts to
the site.

### 6. Boots per page, after hydration
`MotionRoot` is rendered as the last child of each page that uses it (home,
pricing, what we build), so it initialises only after everything above it has
hydrated (booting from the root layout made GSAP write styles before React had
hydrated the founder section). Top-of-page headings use `data-weight-once` (a
one-time light-to-bold entrance); headings further down scrub with scroll.

### 7. Lenis smooth scroll is on (desktop wheel only)
As the kit argues: native touch momentum, real scroller, never in reduced
motion. Checked that the "Book a call" buttons still scroll to and open the form.

### 8. Homepage moved to the house identity, signature moment in CSS (24 Dec 2026)
Problems settle onto ruled rows and a violet connector draws to each fix. It is built with CSS
scroll timelines in `src/styles-house.css`, not GSAP: the kit boots after hydration, which would
flash the finished rows and then scatter them. Browsers without scroll timelines, reduced motion
and no JavaScript all get the finished, paired state. This replaces the weight morph, batch fades,
magnetic button and hero exit fade on every homepage section except Projects, plus the page grain
and progress bar.

### 9. Projects and the inner pages follow (24 Dec 2026)
The light palette is now the site default, so the film grain and the gradient progress bar are gone
everywhere. Projects: the new project's colour is drawn across the stage (`scaleX`), replacing the
GSAP ghost that animated width and height. What We Build reuses the homepage pairing, one trade at a
time, on a named view timeline. Pricing: the tag swings once when its price changes. Work colours
(`--tone-*`) are solid blocks with ink on top, never text or gradients.
