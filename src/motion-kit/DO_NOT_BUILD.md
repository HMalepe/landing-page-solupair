# DO NOT BUILD

A kit that only lists what to build will drift toward whatever it
describes most. This file exists to stop that. It is the first thing
an agent working in this repository should read after `START_HERE.md`.

If you are reading this and about to propose something on this list,
the answer is already no. Propose the alternative instead.

---

## 1. WebGL, Three.js, R3F, shaders, particle fields, physics

**Not on marketing sites built with this kit.**

Why, specifically — not as a general principle:

- **The audience is on mobile data.** These are South African SMEs and
  their customers. A WebGL hero is typically 300KB–2MB of JavaScript
  before a single triangle draws, plus GPU work on a device that is
  usually a mid-range Android, not a MacBook.
- **It competes with the thing that makes money.** Every second spent
  initialising a renderer is a second the enquiry form is not on screen.
  On a lead-gen site the canvas is the most expensive element that
  contributes the least to the one conversion that matters.
- **It fails open-ended.** A shader that looks right on your machine can
  be a black rectangle, a white flash, or a crashed tab on someone
  else's GPU driver. You will not see it happen. You will see the
  enquiries not arrive.
- **The maintenance is permanent.** Disposing geometries, materials,
  textures, render targets and renderers on every route change, forever,
  on a site that gets touched twice a year.

**Build instead:** depth from the surface ladder and `data-theme`,
scrubbed parallax (`data-drift`), the sticky perspective stack, and the
progressive blur ramp. All four read as "expensive" and cost nothing.

**When this rule is void:** a client whose *product* is the 3D thing —
a furniture configurator, a building walkthrough, a physical product
that must be rotated to be understood. Then 3D is the content, not the
decoration, and it earns its budget. Write that in the decision log and
set quality tiers before you start.

---

## 2. A twelve-module effect lab

Twelve demo routes, each with controls, source, usage examples,
performance notes, reduced-motion behaviour and mobile fallbacks, is
several weeks of work that no client ever sees and no invoice covers.

**Build instead:** `demo/index.html`. One page, every primitive running,
already done. When a new effect earns its place on a real client build,
add it to the engine and a block to that one page.

---

## 3. A read-only audit phase on a repository you already know

The classic Phase 0 — "inspect everything, deliver ten documents, wait
for approval" — exists for an agency inheriting a stranger's legacy
codebase. On your own site it is a day of ceremony before a line changes.

**Build instead:** `00-governance/AUDIT_TEMPLATE.md`, which is one page
and comes with a completed example. Fill it, then start.

---

## 4. A second animation library

Pick one owner per CSS property or you will spend an afternoon
debugging a transform that two systems are fighting over.

- GSAP owns `transform`, `clip-path`, `filter`, scroll choreography.
- CSS owns hover, focus and press states.
- That is the whole list.

No Framer Motion, no Motion One, no AOS, no Locomotive on top of Lenis.
See `DECISIONS.md` entry 1.

---

## 5. Scroll-snap

`scroll-snap-type` and scrubbed `ScrollTrigger` animations actively
fight: snap teleports the scroll position, scrub reads it. You get
animations that jump, settle wrong, or stick mid-way.

Pick one. This kit assumes free scroll throughout.

---

## 6. Intros longer than ~1.5 seconds

An intro the user did not ask for is a tax on the first visit. The
loader here totals about 1.35s and is skipped on every subsequent page
view in the session. Do not extend it. Nobody has ever filled in a
contact form because the preloader was beautiful.

---

## 7. Anything that fakes

No invented statistics, testimonials, client logos, review counts, years
in business, or "trusted by" rows. No buttons that look live and do
nothing. No forms that show a success state without a handler behind
them. No "tested" claim for a test that was not run.

Unknown facts become a visible `[PLACEHOLDER]` so they cannot ship by
accident.

This is not only an ethics rule. On a site selling business systems to
other businesses, one discoverable fake claim costs more trust than the
entire redesign buys.

---

## 8. Hover-only information

Anything that exists only in a `:hover` state does not exist on a phone,
and roughly 70% of your traffic is a phone. If the information matters,
it has a visible resting state.
