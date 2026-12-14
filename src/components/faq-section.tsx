import { track } from "@vercel/analytics";
import { Link } from "@tanstack/react-router";
import { FAQ } from "@/data/faq";

/** Answers the questions people otherwise have to message about. Native <details>, no JS. */
export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="faq-section safe-area-x relative isolate px-4 py-14 sm:px-10 sm:py-16 lg:px-14 lg:py-20"
    >
      <div className="faq-grid mx-auto w-full max-w-7xl">
        <div className="faq-intro">
          <h2
            id="faq-heading"
            data-weight="300 900"
            className="faq-heading font-display font-black uppercase tracking-tighter"
          >
            Questions
          </h2>
          <p className="faq-lead" data-reveal>
            What people usually ask first. Anything else, just WhatsApp us.
          </p>
          <Link
            to="/pricing"
            onClick={() => track("estimate_click", { source: "faq" })}
            className="faq-link"
            data-reveal
            data-reveal-delay=".1"
          >
            Build an estimate
          </Link>
        </div>

        <div className="faq-list" data-batch>
          {FAQ.map(({ q, a }) => (
            <details key={q} className="faq-item">
              <summary className="faq-q">{q}</summary>
              <p className="faq-a">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
