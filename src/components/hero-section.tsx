import { track } from "@vercel/analytics";
import { PairConnector } from "@/components/pair-connector";
import { ADMIN_PAIRS } from "@/data/admin-pairs";
import { openBookingForm } from "@/lib/open-booking-form";
import { whatsappLink } from "@/lib/site";

/**
 * The signature moment: scattered admin settles onto ruled rows, then each row is joined to
 * its fix. The motion is CSS only (styles-house.css); the markup is the finished state, which
 * is what reduced motion, no JavaScript and older browsers show.
 */
export function HeroSection() {
  return (
    <section
      id="hero"
      data-scroll-snap="hero"
      aria-labelledby="hero-heading"
      className="house pair-story"
    >
      <div className="pair-stage house-wrap">
        <h1 id="hero-heading" className="house-display pair-headline">
          <span>Less admin.</span> <span>More business.</span>
        </h1>

        <div className="pair-intro">
          <p className="house-lede">
            Solupair is a software company in Johannesburg and Cape Town. We build websites,
            dashboards and apps for businesses that have outgrown doing things by hand.
          </p>
          <div className="house-actions">
            <a
              href={whatsappLink("hero")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { source: "hero" })}
              className="hero-btn hero-btn--primary touch-target"
            >
              Message us on WhatsApp
            </a>
            <a
              href="#book"
              onClick={(e) => {
                e.preventDefault();
                track("book_call_click", { source: "hero" });
                openBookingForm();
              }}
              className="hero-btn hero-btn--secondary touch-target"
            >
              Book a call
            </a>
          </div>
        </div>

        <ul className="pair-list">
          {ADMIN_PAIRS.map(({ problem, fix }) => (
            <li key={problem} className="pair-row">
              <span className="pair-problem">{problem}</span>
              <PairConnector />
              <b className="pair-fix">{fix}</b>
            </li>
          ))}
        </ul>
        <p className="pair-note">Examples of everyday admin, not real customer messages.</p>
      </div>
    </section>
  );
}
