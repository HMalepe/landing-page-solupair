/**
 * Real client quotes only. The section stays hidden until at least one entry is here.
 *
 * Rules:
 * - `quote` is the client's own words, pasted exactly as they sent them.
 * - `name` / `role` / `business` only with their permission to be named. Leave `name`
 *   empty and the card shows just the sector label (e.g. "Healthcare client").
 * - `source` records where it came from (WhatsApp message, Google review, email) so
 *   you can always show it if someone asks.
 */
export type Testimonial = {
  quote: string;
  /** A real before/after figure shown above the quote. Only with the client's confirmation. */
  stat?: { from: string; to: string; label: string };
  name?: string;
  role?: string;
  business?: string;
  sector: string;
  source: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I've reduced the amount of expired medication written off in my dispensary. The smart reminders and the dashboard give me a quick glance at everything that's about to expire.",
    stat: {
      from: "R20\u00a0000+",
      to: "R5\u00a0000",
      label: "written off at her dispensary",
    },
    name: "Bree",
    role: "Pharmacist",
    sector: "Pharmacy",
    source:
      "Bree (ExpiryDesk): sent to Holiday on 10 Dec 2026, lightly polished for punctuation and flow; send her the final wording to confirm",
  },
  {
    quote:
      "The site is clear, professional and exactly captures how we want to be seen on the internet. Thanks Solupair!",
    sector: "Healthcare",
    source: "Florida Day Hospital: draft approved by the client, confirmed by Holiday, 10 Dec 2026",
  },
  {
    quote: "The site feels like stepping into the studio. Love it! Feels so smooth and calming.",
    sector: "Beauty",
    source:
      "Selantra Beauty Studio: draft approved by the client, confirmed by Holiday, 10 Dec 2026",
  },
  {
    quote:
      "We went from no online shop to taking orders in weeks. The best part: I didn't even pay a deposit before Holiday sent me a sample of my own fully coded e-commerce website. Great work, Holiday!",
    name: "Sechaba",
    business: "Aquarise",
    sector: "Beverage",
    source: "Aquarise: draft approved by the client, confirmed by Holiday, 10 Dec 2026",
  },
];
