# Release gate — motion pass, 8 Dec 2026

Only boxes that were actually verified are ticked. Checked in headless Chromium
against the dev server; not on a real phone.

## Commercial
- [x] Primary action (Message us on WhatsApp) visible without scrolling at 390 × 844
- [x] WhatsApp links open +27 84 608 4968 with a prefilled message naming the section
- [x] Enquiry events wired: `whatsapp_click`, `email_click`, `lead_submitted`, `project_live_click`
- [ ] Events seen arriving in Vercel Analytics — not checked (needs Analytics enabled in Vercel)
- [ ] Baseline conversion rate recorded — none recorded yet
- [x] "Book a call" still scrolls to and opens the form with smooth scroll on

## Content and truth
- [x] No invented statistics; proof counts are computed from `src/data/build-facts.ts`
- [x] Demo data labelled on every slide that shows it
- [x] No `[PLACEHOLDER]` text

## Responsive and overflow
- [x] `scrollWidth - innerWidth === 0` at every scroll position at 360, 390, 768, 1280 and 1680
- [x] Nothing left hidden after scrolling to the bottom (0 elements at opacity 0)
- [x] Scrolling back to the top restores the hero (exit fade reverses)

## Accessibility
- [x] `prefers-reduced-motion: reduce` → `html.static`; the engine returns before creating any
      ScrollTrigger and nothing is hidden
- [x] Odometer counts keep an `aria-label` with the real number
- [ ] Full keyboard tab-through — not checked in this pass

## Performance
- [x] Build succeeds; type check shows only the 6 errors that predate this work
- [x] Zero console errors on load and after a full scroll, at all five widths
- [x] Engine loads after hydration as separate chunks (~93 KB gzipped), not in the main bundle
- [ ] LCP / CLS / INP — not measured
- [ ] Real mid-range phone — not tested
