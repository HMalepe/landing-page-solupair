import { track } from "@vercel/analytics";
import founderPhoto from "@/assets/founder-holiday.webp";
import { SITE_FACTS } from "@/data/site-facts";
import { whatsappLink } from "@/lib/site";

/** The person behind the builds, placed after the proof and before the ask. */
export function FounderSection() {
  const { founder, reassurance } = SITE_FACTS;

  return (
    <section
      id="founder"
      aria-labelledby="founder-heading"
      className="founder-section safe-area-x relative isolate px-4 py-14 sm:px-10 sm:py-16 lg:px-14 lg:py-20"
    >
      <div className="founder-grid mx-auto w-full max-w-7xl">
        <div className="founder-photo sp-media" data-clip data-drift="5">
          <img
            src={founderPhoto}
            alt={`${founder.name}, ${founder.role}`}
            width={720}
            height={720}
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="founder-copy">
          <p className="founder-eyebrow" data-reveal>
            Who you&rsquo;ll work with
          </p>
          <h2
            id="founder-heading"
            data-weight="300 900"
            className="founder-name font-display font-black tracking-tight"
          >
            {founder.name}
          </h2>
          <p className="founder-role" data-reveal data-reveal-delay=".1">
            {founder.role}
          </p>

          <div className="founder-bio" data-batch>
            {founder.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {reassurance.length > 0 && (
            <ul className="founder-promises" data-batch>
              {reassurance.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}

          <a
            href={whatsappLink("founder")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { source: "founder" })}
            className="hero-btn hero-btn--primary touch-target founder-cta"
          >
            <span>Message Holiday on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
