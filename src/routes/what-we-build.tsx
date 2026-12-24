import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { RouteLoadingSkeleton } from "@/components/route-loading-skeleton";
import { WhatWeBuildPageContent } from "@/components/what-we-build-page";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/what-we-build")({
  component: WhatWeBuildPage,
  pendingComponent: RouteLoadingSkeleton,
  pendingMs: 0,
  // Ensures the pending skeleton can engage during the route transition.
  loader: async () => null,
  head: () =>
    pageHead({
      title: "Websites, Booking Systems & WhatsApp Bots | Solupair",
      description:
        "What we build for South African salons, clinics, restaurants, trades and shops: websites, dashboards, WhatsApp booking and PayFast payments.",
      path: "/what-we-build",
    }),
});

function WhatWeBuildPage() {
  return (
    <PageShell>
      <WhatWeBuildPageContent />
    </PageShell>
  );
}
