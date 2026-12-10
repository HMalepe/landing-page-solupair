import { TESTIMONIALS } from "@/data/testimonials";

/** Client quotes between the founder and FAQ sections. Renders nothing until real ones exist. */
export function TestimonialsSection() {
  if (TESTIMONIALS.length === 0) return null;

  return (
    <section
      id="clients"
      aria-labelledby="clients-heading"
      className="testimonials-section safe-area-x relative isolate px-4 py-14 sm:px-10 sm:py-16 lg:px-14 lg:py-20"
    >
      <div className="mx-auto w-full max-w-7xl">
        <h2
          id="clients-heading"
          data-weight="300 900"
          className="testimonials-heading font-display font-black uppercase tracking-tighter"
        >
          In their words
        </h2>
        <ul className="testimonials-grid" data-batch>
          {TESTIMONIALS.map((t) => (
            <li key={t.quote} className="testimonial-card">
              {t.stat && (
                <div className="testimonial-stat">
                  <p className="testimonial-stat__figures">
                    <span className="testimonial-stat__from">{t.stat.from}</span>
                    <span aria-hidden className="testimonial-stat__arrow">
                      →
                    </span>
                    <span className="sr-only"> to </span>
                    <strong className="testimonial-stat__to">{t.stat.to}</strong>
                  </p>
                  <p className="testimonial-stat__label">{t.stat.label}</p>
                </div>
              )}
              <blockquote className="testimonial-quote">&ldquo;{t.quote}&rdquo;</blockquote>
              <p className="testimonial-by">
                {t.name ? (
                  <>
                    <strong>{t.name}</strong>
                    {t.role || t.business
                      ? `, ${[t.role, t.business].filter(Boolean).join(", ")}`
                      : ""}
                  </>
                ) : (
                  <strong>{t.sector} client</strong>
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
