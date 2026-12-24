import { track } from "@vercel/analytics";
import { CONTACT_EMAIL, whatsappLink } from "@/lib/site";
import { openBookingForm } from "@/lib/open-booking-form";

export function FinalCtaSection() {
  return (
    <section
      id="final-cta"
      data-scroll-snap="cta"
      aria-labelledby="final-cta-heading"
      className="house house-section"
    >
      <div className="house-wrap">
        <h2 id="final-cta-heading" className="house-display final-cta-heading">
          <span className="final-cta-question">Still doing it on paper?</span>{" "}
          <span className="final-cta-answer">Let&rsquo;s get it off your desk.</span>
        </h2>
        <div className="final-cta-foot">
          <p className="house-lede">
            Or in a spreadsheet only one person understands? Show us how you do it now. We&rsquo;ll
            show you what it looks like when the system does it for you.
          </p>
          <div className="house-actions">
            <a
              href="#book"
              onClick={(event) => {
                event.preventDefault();
                track("book_call_click", { source: "final-cta" });
                openBookingForm();
              }}
              className="hero-btn hero-btn--primary touch-target"
            >
              Book a call
            </a>
            <a
              href={whatsappLink("builds")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { source: "final-cta" })}
              className="hero-btn hero-btn--secondary touch-target"
            >
              WhatsApp us
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              onClick={() => track("email_click", { source: "final-cta" })}
              className="house-link touch-target"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
