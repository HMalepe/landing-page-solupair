export type BuildTier = {
  title: string;
  description: string;
  includes: readonly string[];
};

/** The shapes a build usually takes. No numbers here: prices live on the pricing page. */
export const BUILD_TIERS: readonly BuildTier[] = [
  {
    title: "Starter website",
    description: "For a business that needs to be found and contacted.",
    includes: [
      "A landing page made for phones first",
      "Contact or enquiry form",
      "PayFast payments",
      "Built to load fast",
    ],
  },
  {
    title: "Business system",
    description: "For a team that runs on WhatsApp groups and spreadsheets.",
    includes: [
      "A dashboard or a workflow",
      "Forms and automations",
      "PayFast inside the WhatsApp chatbot",
      "Set up so your own people can run it",
    ],
  },
  {
    title: "Custom operations tool",
    description: "For a process only your business has.",
    includes: [
      "We map how the work and the data move first",
      "Screens made for that process",
      "PayFast on the website or in the bot",
    ],
  },
];
