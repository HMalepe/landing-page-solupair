import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LeadForm, type LeadFormQuotePrefill } from "@/components/lead-form";
import { PageShell } from "@/components/page-shell";
import { QuoteBuilderSection } from "@/components/quote-builder-section";
import { RouteLoadingSkeleton } from "@/components/route-loading-skeleton";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
  pendingComponent: RouteLoadingSkeleton,
  pendingMs: 0,
  loader: async () => null,
  head: () =>
    pageHead({
      title: "Website & App Prices in South Africa | Solupair",
      description:
        "Build a live price estimate in rand for a website, dashboard, WhatsApp automation or internal tool. Nothing locks in until the call.",
      path: "/pricing",
    }),
});

function PricingPage() {
  const [quote, setQuote] = useState<LeadFormQuotePrefill | undefined>();

  const lockQuote = (next: LeadFormQuotePrefill) => {
    setQuote(next);
    document
      .getElementById("pricing-booking")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <PageShell>
      <QuoteBuilderSection onLockQuote={lockQuote} />
      <section
        id="pricing-booking"
        aria-labelledby="pricing-booking-heading"
        className="house-wrap house-section"
      >
        <h2 id="pricing-booking-heading" className="house-display house-h2">
          Book the call
        </h2>
        <LeadForm initialQuote={quote} />
      </section>
    </PageShell>
  );
}
