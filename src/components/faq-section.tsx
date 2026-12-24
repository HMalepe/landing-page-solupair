import { track } from "@vercel/analytics";
import { Link } from "@tanstack/react-router";
import { FAQ } from "@/data/faq";

/** Answers the questions people otherwise have to message about. Native <details>, no JS. */
export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="house house-section">
      <div className="faq-grid house-wrap">
        <div>
          <h2 id="faq-heading" className="house-display house-h2">
            Questions
          </h2>
          <p className="faq-lead">
            What people usually ask first. Anything else, just WhatsApp us.
          </p>
          <Link
            to="/pricing"
            onClick={() => track("estimate_click", { source: "faq" })}
            className="faq-link house-link"
          >
            Build an estimate
          </Link>
        </div>

        <div className="faq-list">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="faq-item house-rule">
              <summary className="faq-q">{q}</summary>
              <p className="faq-a">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
