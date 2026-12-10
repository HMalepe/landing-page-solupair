/** Production site — matches Vercel custom domain */
export const SITE_HOST = "solupair.co.za";
/** The address the site is actually served from (the bare domain 308-redirects here). */
export const SITE_URL = `https://www.${SITE_HOST}`;
export const SITE_NAME = "Solupair";
export const LEGAL_NAME = "Solupair Pty Ltd";
export const SITE_TAGLINE = "South African design and software — grounded, human, built to grow.";
export const LOCATION_LABEL = "South Africa · Johannesburg & Cape Town · Remote-first";
export const CURRENCY = "ZAR";

/** Startup-friendly project budgets (South African Rand) */
export const BUDGET_OPTIONS = [
  "R5k – R25k",
  "R25k – R75k",
  "R75k – R200k",
  "R200k+",
  "Not sure yet",
] as const;

export const CONTACT_EMAIL = `info@${SITE_HOST}`;
/** Calling line: what people dial, shown on the privacy page and in structured data. */
export const CONTACT_PHONE = "+27624760899";
export const CONTACT_PHONE_DISPLAY = "+27 62 476 0899";
/** WhatsApp line: every "Message us" link goes here. */
export const CONTACT_WHATSAPP = "+27846084968";
/** First lines for WhatsApp links, written as the visitor would type them. Each names
 * where on the site the chat started, so the inbox shows which section produced it. */
const WHATSAPP_MESSAGES = {
  site: "Hi Holiday, I found Solupair online and want to talk about a project.",
  hero: "Hi Holiday, I saw the Solupair site. I have a process that is still being done by hand, can we talk?",
  builds:
    "Hi Holiday, I was looking at your builds on solupair.co.za. I want something similar for my business.",
  contact: "Hi Holiday, I have a question about Solupair.",
  founder: "Hi Holiday, I read about you on the Solupair site and want to talk about a project.",
} as const;

export function whatsappLink(section: keyof typeof WHATSAPP_MESSAGES = "site") {
  return `https://wa.me/${CONTACT_WHATSAPP.replace(/\D/g, "")}?text=${encodeURIComponent(WHATSAPP_MESSAGES[section])}`;
}

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function pageHead({
  title,
  description,
  path = "/",
}: {
  title: string;
  description: string;
  path?: string;
}) {
  const url = absoluteUrl(path);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:site_name", content: SITE_NAME },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
