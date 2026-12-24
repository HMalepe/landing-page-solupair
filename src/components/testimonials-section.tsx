import { PairConnector } from "@/components/pair-connector";
import { TESTIMONIALS, type Testimonial } from "@/data/testimonials";

function Byline({ t }: { t: Testimonial }) {
  const detail = [t.role, t.business].filter(Boolean).join(", ");
  return (
    <figcaption className="testimonial-by">
      <strong>{t.name || `${t.sector} client`}</strong>
      {t.name && detail ? `, ${detail}` : ""}
    </figcaption>
  );
}

/** Client quotes between the founder and FAQ sections. Renders nothing until real ones exist. */
export function TestimonialsSection() {
  if (TESTIMONIALS.length === 0) return null;

  return (
    <section id="clients" aria-labelledby="clients-heading" className="house house-section">
      <div className="house-wrap">
        <h2 id="clients-heading" className="house-display house-h2">
          In their words
        </h2>
        <ul>
          {TESTIMONIALS.map((t) => (
            <li key={t.quote} className="testimonial house-rule">
              <figure>
                {t.stat && (
                  <div className="testimonial-stat">
                    <p className="testimonial-stat__figures house-display">
                      <span className="testimonial-stat__from">{t.stat.from}</span>
                      <PairConnector />
                      <span className="sr-only"> down to </span>
                      <strong className="testimonial-stat__to">{t.stat.to}</strong>
                    </p>
                    <p>{t.stat.label}</p>
                  </div>
                )}
                <blockquote className="testimonial-quote">&ldquo;{t.quote}&rdquo;</blockquote>
                <Byline t={t} />
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
