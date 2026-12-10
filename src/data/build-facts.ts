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

export type BuildFacts = {
  status: BuildStatus;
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
    sector: "Pharmacy",
    liveUrl: "https://www.expirydesk.co.za",
    dataNote: "Pharmacy name and figures shown are demo data.",
    result:
      "At a real dispensary: over R20\u00a0000 written off last year, R5\u00a0000 with ExpiryDesk.",
  },
  "live-pulse": {
    status: "shipped",
    sector: "Salon",
    dataNote: "Figures and bookings shown are demo data.",
  },
  "bot-faqs": {
    status: "shipped",
    sector: "Dispensary",
    dataNote: "Questions and figures shown are demo data.",
  },
  "whatsapp-agent": {
    status: "shipped",
    sector: "Beauty",
    credit: "for Mmaki",
    dataNote: "Conversation shown is a demo.",
  },
  "florida-day-hospital": {
    status: "live",
    sector: "Healthcare",
    liveUrl: "https://www.floridadayhospital.co.za",
  },
  "selantra-beauty": {
    status: "live",
    sector: "Beauty",
    liveUrl: "https://beauty.selantra.co.za",
  },
  "bree-blog": { status: "live", sector: "Creator", liveUrl: "https://bree-s-blog.vercel.app" },
  "off-the-clock": { status: "live", sector: "Podcast", liveUrl: "https://www.offtheclock.co.za" },
  valhalla: {
    status: "live",
    sector: "Film & photography",
    liveUrl: "https://photography-1-omega.vercel.app",
  },
  aquarise: {
    status: "live",
    sector: "Beverage",
    liveUrl: "https://www.aquarise.co.za",
  },
  "linkedin-autoposter": { status: "internal", dataNote: "Posts shown are sample data." },
  webscrape: { status: "internal", dataNote: "Business names shown are made up." },
  excavation: { status: "own", liveUrl: "https://excavation-virid.vercel.app" },
  "video-vault": { status: "internal", dataNote: "Videos shown are sample data." },
  "trivia-reel": { status: "own", liveUrl: "https://quizhub-lyart.vercel.app" },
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

const count = (status: BuildStatus) =>
  Object.values(BUILD_FACTS).filter((b) => b.status === status).length;

/** The only volume claims the site makes. Computed, so they are true by construction. */
export function proofCounts() {
  const live = count("live");
  return {
    live,
    delivered: live + count("shipped"),
    own: count("own") + count("internal"),
  };
}
