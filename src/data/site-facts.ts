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
      "I founded Solupair to build software for businesses that have outgrown doing things by hand: websites, dashboards, apps and the automations in between.",
      "So far that has meant a private day hospital, pharmacies, beauty studios, a leadership podcast, a wedding film studio and a spring-water brand, from first sketch to live site.",
    ],
  },
  /** What a nervous buyer needs to hear before a first payment. Only what we honour. */
  reassurance: [
    "No charge for a demo or a sample before you commit.",
    "A fixed quote before any work starts.",
    "Retainers run month to month. Stop any time.",
  ],
  company: {
    registration: "2026/427340/07",
    bbbee: "Level 1 B-BBEE contributor",
  },
} as const;
