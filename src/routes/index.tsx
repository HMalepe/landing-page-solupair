import { createFileRoute } from "@tanstack/react-router";
import archivoFont from "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url";
import { ContactSection } from "@/components/contact-section";
import { FinalCtaSection } from "@/components/final-cta-section";
import { FaqSection } from "@/components/faq-section";
import { BenefitsSection } from "@/components/benefits-section";
import { FounderSection } from "@/components/founder-section";
import { TestimonialsSection } from "@/components/testimonials-section";
import { FAQ_JSON_LD } from "@/data/faq";
import { MotionRoot } from "@/motion-kit/motion-root";
import { HeroSection } from "@/components/hero-section";
import { ProjectsSection } from "@/components/projects-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ name: "theme-color", content: "#000000" }],
    links: [
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: archivoFont,
        crossOrigin: "anonymous",
      },
    ],
    scripts: [{ type: "application/ld+json", children: FAQ_JSON_LD }],
  }),
  component: NovaHome,
});

function NovaHome() {
  return (
    <>
      <div className="house-band">
        <SiteHeader />
      </div>
      <main id="main" tabIndex={-1} className="house-home font-sans text-foreground">
        <HeroSection />
        <ProjectsSection />
        <BenefitsSection />
        <FounderSection />
        <TestimonialsSection />
        <FaqSection />
        <FinalCtaSection />
        <ContactSection />
      </main>
      <SiteFooter />
      {/* Last, so it boots only after everything above it has hydrated. */}
      <MotionRoot />
    </>
  );
}
