import { track } from "@vercel/analytics";
import founderPhoto from "@/assets/founder-holiday.webp";
import { SITE_FACTS } from "@/data/site-facts";
import { whatsappLink } from "@/lib/site";

/** The person behind the builds, placed after the proof and before the ask. */
export function FounderSection() {
  const { founder, reassurance } = SITE_FACTS;

  return (
    <section id="founder" aria-labelledby="founder-heading" className="house house-section">
      <div className="founder-grid house-wrap">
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

        <div>
          <h2 id="founder-heading" className="house-display house-h2">
            You&rsquo;ll work with {founder.name}
          </h2>
          <p className="founder-role">{founder.role}</p>

          <div className="founder-bio">
            {founder.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {reassurance.length > 0 && (
            <ul className="founder-promises">
              {reassurance.map((line) => (
                <li key={line} className="house-rule">
                  {line}
                </li>
              ))}
            </ul>
          )}

          <a
            href={whatsappLink("founder")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { source: "founder" })}
            className="hero-btn hero-btn--primary touch-target"
          >
            Message Holiday on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
