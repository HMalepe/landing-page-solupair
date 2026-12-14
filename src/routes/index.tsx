import { createFileRoute } from "@tanstack/react-router";
import { track } from "@vercel/analytics";
import { openBookingForm } from "@/lib/open-booking-form";
import { whatsappLink } from "@/lib/site";
import { ContactSection } from "@/components/contact-section";
import { FinalCtaSection } from "@/components/final-cta-section";
import { FaqSection } from "@/components/faq-section";
import { BenefitsSection } from "@/components/benefits-section";
import { FounderSection } from "@/components/founder-section";
import { TestimonialsSection } from "@/components/testimonials-section";
import { FAQ_JSON_LD } from "@/data/faq";
import { MotionRoot } from "@/motion-kit/motion-root";
import { ProjectsSection } from "@/components/projects-section";
import { SiteHeader } from "@/components/site-header";

export const Route = createFileRoute("/")({
  head: () => ({
    scripts: [{ type: "application/ld+json", children: FAQ_JSON_LD }],
  }),
  component: NovaHome,
});

function Hero() {
  return (
    <section
      id="hero"
      data-scroll-snap="hero"
      className="hero-section snap-section-panel relative flex h-[100dvh] max-h-[100dvh] min-h-[100dvh] w-full flex-col overflow-x-clip overflow-y-clip"
    >
      <div className="hero-bg" aria-hidden>
        <div className="hero-bg-base" />
        <div className="hero-bg-grid" />
        <svg
          className="hero-bg-circuit"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="heroCircuitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--brand-cyan)" stopOpacity="0" />
              <stop offset="40%" stopColor="var(--brand-cyan)" stopOpacity="0.5" />
              <stop offset="60%" stopColor="var(--brand-pink)" stopOpacity="0.5" />
              <stop offset="100%" stopColor="var(--brand-pink)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M80 520 H320 L380 460 H620 L680 500 H920"
            fill="none"
            stroke="url(#heroCircuitGrad)"
            strokeWidth="1"
            opacity="0.28"
          />
          <path
            d="M1360 280 H1100 L1040 340 H780 L720 300 H480"
            fill="none"
            stroke="url(#heroCircuitGrad)"
            strokeWidth="1"
            opacity="0.22"
          />
          <path
            d="M200 180 V320 L360 380 H520"
            fill="none"
            stroke="url(#heroCircuitGrad)"
            strokeWidth="1"
            opacity="0.18"
          />
          <circle cx="380" cy="460" r="2.5" fill="var(--brand-cyan)" opacity="0.45" />
          <circle cx="680" cy="500" r="2" fill="var(--brand-cyan)" opacity="0.4" />
          <circle cx="1040" cy="340" r="2.5" fill="var(--brand-pink)" opacity="0.4" />
          <circle cx="360" cy="380" r="2" fill="var(--brand-pink)" opacity="0.35" />
        </svg>
        <div className="hero-bg-glow hero-bg-glow--cyan" />
        <div className="hero-bg-glow hero-bg-glow--pink" />
        <div className="hero-bg-glow hero-bg-glow--purple" />
        <div className="hero-bg-grain" />
      </div>

      <div className="hero-reveal hero-reveal--header relative z-20 w-full shrink-0 safe-area-x">
        <SiteHeader />
      </div>

      <div className="hero-content relative z-20 mx-auto flex w-full max-w-7xl flex-col items-center justify-start safe-area-x md:z-10 md:flex-1 md:justify-center">
        <div className="hero-copy-stack w-full min-w-0" data-exit>
          <div className="hero-reveal hero-reveal--eyebrow flex justify-center">
            <p className="hero-eyebrow">
              Johannesburg &amp; Cape Town
              <span className="hero-eyebrow-sep" aria-hidden>
                .
              </span>
              Remote-first
            </p>
          </div>

          <div className="hero-stage relative w-full min-w-0 text-center">
            <div className="hero-headline-scrim" aria-hidden />

            <h1 className="relative z-[1] w-full min-w-0 text-center">
              <span className="hero-headline hero-headline-text hero-headline-text--long hero-headline-text--a hero-reveal hero-reveal--headline-a">
                <span className="hero-headline-line">LESS</span>{" "}
                <span className="hero-headline-line hero-headline-gradient">ADMIN.</span>
              </span>
              <span className="hero-headline hero-headline-text hero-headline-text--long hero-headline-text--b hero-reveal hero-reveal--headline-b">
                <span className="hero-headline-line hero-headline-phrase">MORE</span>{" "}
                <span className="hero-headline-line hero-headline-phrase">BUSINESS.</span>
              </span>
            </h1>
          </div>

          <p className="hero-subheading hero-reveal hero-reveal--subheading text-center">
            Solupair is a software company in Johannesburg, Cape Town and the world. We build
            websites, dashboards and apps for businesses that have outgrown doing things by hand.
          </p>

          <div className="hero-cta-row hero-reveal hero-reveal--subheading">
            <span className="hero-cta-magnet" data-magnetic=".35">
              <a
                href={whatsappLink("hero")}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("whatsapp_click", { source: "hero" })}
                className="hero-btn hero-btn--primary touch-target"
              >
                <span data-magnetic-label>Message us on WhatsApp</span>
              </a>
            </span>
            <a
              href="#book"
              onClick={(e) => {
                e.preventDefault();
                track("book_call_click", { source: "hero" });
                openBookingForm();
              }}
              className="hero-btn hero-btn--secondary touch-target"
            >
              <span>Book a call</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function NovaHome() {
  return (
    <main
      id="main"
      tabIndex={-1}
      className="scroll-snap-canvas min-h-[100dvh] bg-background font-sans text-foreground"
    >
      <Hero />
      <ProjectsSection />
      <BenefitsSection />
      <FounderSection />
      <TestimonialsSection />
      <FaqSection />
      <FinalCtaSection />
      <ContactSection />
      {/* Last child, so it boots only after everything above it has hydrated. */}
      <MotionRoot />
    </main>
  );
}
