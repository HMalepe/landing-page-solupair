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
  name?: string;
  role?: string;
  business?: string;
  sector: string;
  source: string;
};

export const TESTIMONIALS: Testimonial[] = [];
