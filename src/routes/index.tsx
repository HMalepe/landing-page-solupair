import { createFileRoute } from "@tanstack/react-router";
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
import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: absoluteUrl("/") }],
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
      <main id="main" tabIndex={-1} className="house-home">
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
