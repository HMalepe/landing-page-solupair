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
    retainer: "Ongoing support is billed month to month on the work done, typically around R2\u00a0500.",
  },
  founder: {
    name: "Holiday Malepe",
    role: "Founder, Solupair",
    bio: [
      "I founded Solupair to build the systems South African businesses actually run on: WhatsApp agents that book and take payment, dashboards that show the day at a glance, and the websites in front of them.",
      "So far that has meant a private day hospital, pharmacies, beauty studios, a leadership podcast and a wedding film studio, from first sketch to live site.",
      "I build every system myself, so you deal with the person writing the code, not an account manager.",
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
