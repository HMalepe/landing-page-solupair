/**
 * Claims a visitor can check. Each one must be true today; an empty value hides
 * the line that would show it.
 */
export const SITE_FACTS = {
  /** Worst-week reply time, not best-week. */
  responseTime: "within 24 hours",
  pricing: {
    floor: "From R3\u00a0500",
    note: "Final quote after a short call.",
    retainer:
      "Ongoing support is billed month to month on the work done, typically around R2\u00a0500.",
  },
  founder: {
    name: "Holiday Malepe",
    role: "Founder, Solupair",
    bio: [
      "I started Solupair because I kept seeing good businesses lose hours to admin a computer could do for them. That means websites, dashboards, apps, and the small automations that connect them.",
      "So far that's been a private day hospital, pharmacies, beauty studios, a leadership podcast, a wedding film studio and a spring-water brand. I take each one from the first sketch to the live site myself.",
    ],
  },
  /** What a nervous buyer needs to hear before a first payment. Only what we honour. */
  reassurance: [
    "A free demo or sample before you pay anything.",
    "One fixed price, agreed before we start.",
    "Support is month to month. Cancel whenever.",
  ],
  company: {
    registration: "2026/427340/07",
    bbbee: "Level 1 B-BBEE contributor",
  },
} as const;
