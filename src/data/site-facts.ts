/**
 * Claims a visitor can check. Each one must be true today; an empty value hides
 * the line that would show it.
 */
export const SITE_FACTS = {
  /** Worst-week reply time, not best-week. */
  responseTime: "within 24 hours",
  pricing: {
    floor: "From R3 500",
    note: "Final quote after a short call.",
  },
  /** CIPC registration number — shown in the footer once set. */
  registration: "",
} as const;
