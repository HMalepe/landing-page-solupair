import { Link } from "@tanstack/react-router";
import { track } from "@vercel/analytics";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { ContactHelixBackground } from "@/components/contact-helix-background";
const loadLeadForm = () => import("@/components/lead-form");
// The form (react-hook-form, zod, the server call) is only needed once the visitor opens it,
// so it ships as its own chunk. It is fetched when the browser is idle so opening is instant.
const LeadForm = lazy(() => loadLeadForm().then((m) => ({ default: m.LeadForm })));
import { useSectionInView } from "@/hooks/use-section-in-view";
import { SITE_FACTS } from "@/data/site-facts";
import { SOCIAL_LINKS } from "@/data/social";
import { LEGAL_NAME, whatsappLink } from "@/lib/site";
import { BOOKING_FORM_EVENT, openBookingForm } from "@/lib/open-booking-form";

function revealBookingForm() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const panel = document.getElementById("book");
  if (panel) {
    const rect = panel.getBoundingClientRect();
    const header = 80;
    const inView = rect.top >= header && rect.top < window.innerHeight * 0.72;
    if (!inView) {
      panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    }
  }
  window.setTimeout(() => {
    document.getElementById("lead-name")?.focus({ preventScroll: true });
  }, 80);
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88zM20.52 3.45A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41z" />
    </svg>
  );
}

export function ContactSection() {
  const { sectionRef, sectionInView } = useSectionInView();
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const load = () => void loadLeadForm();
    const id = w.requestIdleCallback ? w.requestIdleCallback(load) : window.setTimeout(load, 2500);
    return () => {
      if (w.cancelIdleCallback) w.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    if (open) revealBookingForm();
  }, [open]);

  useEffect(() => {
    const openForm = () => {
      if (openRef.current) {
        revealBookingForm();
        return;
      }
      setOpen(true);
    };

    if (window.location.hash === "#book") openForm();
    window.addEventListener(BOOKING_FORM_EVENT, openForm);
    return () => window.removeEventListener(BOOKING_FORM_EVENT, openForm);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      data-scroll-snap="contact"
      aria-label="Contact"
      className={`contact-section safe-area-x section-surface snap-section-compact relative isolate flex flex-col justify-start overflow-x-visible px-4 pt-10 pb-10 sm:px-10 sm:pt-12 sm:pb-12 lg:px-14 lg:pt-14 lg:pb-14${sectionInView ? " contact-in-view" : ""}`}
    >
      <div className="contact-helix-anchor" aria-hidden>
        <ContactHelixBackground />
        <div className="contact-helix-glow-line" />
      </div>
      <div className="contact-shell relative z-10 mx-auto w-full max-w-7xl border-t border-subtle pt-6 sm:pt-8 lg:pt-10">
        <div className="contact-grid">
          <aside className="contact-details contact-reveal contact-reveal--details">
            <div className="contact-details-block">
              <div className="contact-details-label">Email</div>
              <a
                href="mailto:info@solupair.co.za"
                onClick={() => track("email_click", { source: "contact" })}
                className="contact-text-link mt-1 block break-all text-base text-foreground transition hover:text-brand-cyan"
              >
                info@solupair.co.za
              </a>
            </div>
            <div className="contact-details-block">
              <div className="contact-details-label">WhatsApp</div>
              <a
                href={whatsappLink("contact")}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("whatsapp_click", { source: "contact" })}
                className="contact-text-link mt-1 inline-flex items-center gap-2 text-base text-foreground transition hover:text-brand-cyan"
              >
                <WhatsAppIcon className="size-[1.15em] shrink-0" />
                Message us on WhatsApp
              </a>
              {SITE_FACTS.responseTime && (
                <p className="contact-details-note">We reply {SITE_FACTS.responseTime}.</p>
              )}
            </div>
            {SITE_FACTS.pricing.floor && (
              <div className="contact-details-block">
                <div className="contact-details-label">What it costs</div>
                <p className="contact-details-copy">
                  {SITE_FACTS.pricing.floor}. {SITE_FACTS.pricing.note}
                </p>
                {SITE_FACTS.pricing.retainer && (
                  <p className="contact-details-note">{SITE_FACTS.pricing.retainer}</p>
                )}
                <Link
                  to="/pricing"
                  onClick={() => track("estimate_click", { source: "contact" })}
                  className="contact-text-link mt-1 inline-block text-sm text-text-soft hover:text-brand-cyan"
                >
                  Build an estimate
                </Link>
              </div>
            )}
            {SOCIAL_LINKS.length > 0 && (
              <div className="contact-details-block">
                <div className="contact-details-label">Follow</div>
                <p className="contact-details-copy">
                  {SOCIAL_LINKS.map(([label, url], i) => (
                    <span key={label}>
                      {i > 0 ? " · " : ""}
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => track("social_click", { network: label })}
                        className="contact-text-link hover:text-brand-cyan"
                      >
                        {label}
                      </a>
                    </span>
                  ))}
                </p>
              </div>
            )}
            <div className="contact-details-block">
              <div className="contact-details-label">Location</div>
              <p className="contact-details-copy">
                South Africa · Johannesburg &amp; Cape Town · Remote-first
              </p>
            </div>
          </aside>

          <div className="contact-booking contact-reveal contact-reveal--form">
            {!open && (
              <ol className="contact-steps" aria-label="What happens when you get in touch">
                <li className="contact-step">
                  <span className="contact-step__num" aria-hidden>
                    01
                  </span>
                  <div>
                    <h3 className="contact-step__title">Get in touch</h3>
                    <p className="contact-step__copy">
                      WhatsApp, email or the form. We get back to you {SITE_FACTS.responseTime}.
                    </p>
                  </div>
                </li>
                <li className="contact-step">
                  <span className="contact-step__num" aria-hidden>
                    02
                  </span>
                  <div>
                    <h3 className="contact-step__title">See it before you pay</h3>
                    <p className="contact-step__copy">
                      We build you a working sample first. You don't pay a cent until you've seen it
                      running.
                    </p>
                  </div>
                </li>
                <li className="contact-step">
                  <span className="contact-step__num" aria-hidden>
                    03
                  </span>
                  <div>
                    <h3 className="contact-step__title">Get a fixed quote</h3>
                    <p className="contact-step__copy">
                      One price, in writing, before any work starts. After launch, support is month
                      to month and you can cancel any time.
                    </p>
                  </div>
                </li>
              </ol>
            )}
            <div
              id="book"
              className={`contact-booking-panel${open ? " contact-booking-panel--open" : ""}`}
            >
              <div className="contact-booking-panel__inner">
                {open && (
                  <>
                    <Suspense fallback={<div className="min-h-[24rem]" aria-busy="true" />}>
                      <LeadForm variant="quick" />
                    </Suspense>
                    <Link
                      to="/pricing"
                      className="contact-text-link w-fit text-sm text-text-soft hover:text-brand-cyan"
                    >
                      Want a price first? Get a price
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="safe-area-bottom contact-footer">
          <p className="contact-footer-copy">
            © 2026 {LEGAL_NAME}
            {SITE_FACTS.company.registration ? ` · Reg ${SITE_FACTS.company.registration}` : ""}
            {SITE_FACTS.company.bbbee ? ` · ${SITE_FACTS.company.bbbee}` : ""}. All rights reserved.
          </p>
          <nav className="contact-footer-nav" aria-label="Legal">
            <Link to="/privacy" className="contact-footer-link">
              Privacy
            </Link>
            <Link to="/terms" className="contact-footer-link">
              Terms
            </Link>
          </nav>
        </div>
      </div>
    </section>
  );
}
