import { SITE_FACTS } from "@/data/site-facts";
import { PROJECT_TYPES, URGENCY_LEVELS } from "@/lib/quote-config";

/** "R3 500" — South African spacing, with a non-breaking space so it never splits. */
function rand(amount: number) {
  return `R${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}`;
}

const from = (id: (typeof PROJECT_TYPES)[number]["id"]) =>
  rand(PROJECT_TYPES.find((t) => t.id === id)?.base.min ?? 0);

const urgency = (id: (typeof URGENCY_LEVELS)[number]["id"]) =>
  URGENCY_LEVELS.find((u) => u.id === id)?.description ?? "";

export type FaqItem = { q: string; a: string };

/** Every answer reads from the same facts the rest of the site uses, so they cannot drift. */
export const FAQ: FaqItem[] = [
  {
    q: "What does it cost?",
    a: `Websites start from ${from("website")}, WhatsApp automation from ${from("whatsapp")}, dashboards from ${from("dashboard")} and internal tools from ${from("internal-tool")}. You get a fixed quote before any work starts, and the pricing page gives you an estimate in a minute.`,
  },
  {
    q: "How long does a build take?",
    a: `Most builds take ${urgency("standard")}. If you need it sooner, priority builds take ${urgency("priority")} and rush builds ${urgency("rush").toLowerCase()}, at a higher rate.`,
  },
  {
    q: "What can software actually do for my business?",
    a: "Take the repeat work off your people: replies, reminders, bookings and follow-ups. Put your numbers on one screen. Flag problems early, like expiring stock or messages nobody answered. That is where the hours and the money come back.",
  },
  {
    q: "Can I see something before I pay?",
    a: "Yes. There is no charge for a demo or a sample before you commit.",
  },
  {
    q: "Can you build WhatsApp bookings and payments?",
    a: "Yes. We have built an agent that takes bookings and PayFast payments inside the WhatsApp chat, with the booking landing in the owner's dashboard.",
  },
  {
    q: "What happens after launch?",
    a: `We host it and keep it running. ${SITE_FACTS.pricing.retainer} You can stop any time.`,
  },
  {
    q: "Who owns what you build?",
    a: "Your data, your content and your domain are yours. Solupair keeps ownership of the code and licenses it to you while we look after it. If you ever want to take it in-house, we can quote a full handover.",
  },
  {
    q: "Who will I be working with?",
    a: `${SITE_FACTS.founder.name}, directly. We work across South Africa from Johannesburg and Cape Town, and we reply ${SITE_FACTS.responseTime}.`,
  },
];

/** FAQPage structured data for Google, from the same answers. */
export const FAQ_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});
