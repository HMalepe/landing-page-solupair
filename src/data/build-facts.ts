/**
 * What is true about each project slide — the single source for every trust claim
 * on the site (status chips, the proof line, live-site buttons).
 *
 * Counts are derived from this list, never typed, so the site cannot claim more
 * than is here. Rules:
 * - `status` is required: live (client build in production), shipped (client build
 *   delivered), own (our own product), internal (a tool we run Solupair on),
 *   concept (built to show capability, never sold).
 * - Clients are not named until they agree in writing; the chip shows the sector.
 * - `liveUrl` only if it opens publicly (check in a private window).
 * - `dataNote` on any slide whose screens show demo numbers or names.
 */

export type BuildStatus = "live" | "shipped" | "own" | "internal" | "concept";

/** The colour block behind the work (--tone-* in styles.css). */
export type Tone = "green" | "pink" | "orange" | "yellow" | "blue";

export type BuildFacts = {
  status: BuildStatus;
  /** Green for health, pink for beauty, orange for media, yellow for shops, blue for tools. */
  tone: Tone;
  sector?: string;
  /** Who it was built for or with, when they have agreed to be named. Replaces the sector. */
  credit?: string;
  liveUrl?: string;
  dataNote?: string;
  /** A real, client-confirmed result shown under the slide title. */
  result?: string;
};

export const BUILD_FACTS: Record<string, BuildFacts> = {
  "expiry-desk": {
    status: "live",
    tone: "green",
    sector: "Pharmacy",
    liveUrl: "https://www.expirydesk.co.za",
    dataNote: "Screen shows sample numbers.",
    result: "One dispensary went from over R20\u00a0000 a year in write-offs to R5\u00a0000.",
  },
  "live-pulse": {
    status: "shipped",
    tone: "pink",
    sector: "Salon",
    dataNote: "Screen shows sample bookings.",
  },
  "bot-faqs": {
    status: "shipped",
    tone: "green",
    sector: "Dispensary",
    dataNote: "Screen shows sample questions.",
  },
  "whatsapp-agent": {
    status: "shipped",
    tone: "pink",
    sector: "Beauty",
    credit: "for Mmaki",
    dataNote: "Sample chat.",
  },
  "florida-day-hospital": {
    status: "live",
    tone: "green",
    sector: "Healthcare",
    liveUrl: "https://www.floridadayhospital.co.za",
  },
  "selantra-beauty": {
    status: "live",
    tone: "pink",
    sector: "Beauty",
    liveUrl: "https://beauty.selantra.co.za",
  },
  "bree-blog": {
    status: "live",
    tone: "orange",
    sector: "Creator",
    liveUrl: "https://bree-s-blog.vercel.app",
  },
  "off-the-clock": {
    status: "live",
    tone: "orange",
    sector: "Podcast",
    liveUrl: "https://www.offtheclock.co.za",
  },
  valhalla: {
    status: "live",
    tone: "orange",
    sector: "Film & photography",
    liveUrl: "https://photography-1-omega.vercel.app",
  },
  aquarise: {
    status: "live",
    tone: "yellow",
    sector: "Beverage",
    liveUrl: "https://www.aquarise.co.za",
  },
  "linkedin-autoposter": { status: "internal", tone: "blue", dataNote: "Sample posts." },
  webscrape: { status: "internal", tone: "blue", dataNote: "Business names are made up." },
  excavation: { status: "own", tone: "blue", liveUrl: "https://excavation-virid.vercel.app" },
  "video-vault": { status: "internal", tone: "blue", dataNote: "Sample videos." },
  "trivia-reel": { status: "own", tone: "orange", liveUrl: "https://quizhub-lyart.vercel.app" },
};

export function statusLabel({ status, sector, credit }: BuildFacts): string {
  // Only people who agreed to be named appear; everyone else shows as their sector.
  const who = credit ?? (sector ? `${sector} client` : "");
  switch (status) {
    case "live":
      return who ? `Live · ${who}` : "Live client build";
    case "shipped":
      return who ? `Delivered · ${who}` : "Delivered client build";
    case "own":
      return "Our own product";
    case "internal":
      return "Our own tool";
    case "concept":
      return "Concept build";
  }
}
