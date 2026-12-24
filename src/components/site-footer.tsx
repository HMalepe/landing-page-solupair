import { Link } from "@tanstack/react-router";
import solupairLogo from "@/assets/solupair-logo-mark.webp";
import solupairWordmark from "@/assets/solupair-wordmark-mobile.png";
import { SITE_FACTS } from "@/data/site-facts";
import { LEGAL_NAME } from "@/lib/site";

export function SiteFooter() {
  const { registration, bbbee } = SITE_FACTS.company;

  return (
    <footer className="house-band site-footer">
      <div className="house-wrap">
        <p className="site-footer__logo">
          <img src={solupairLogo} alt="" width={1536} height={1206} loading="lazy" />
          <img src={solupairWordmark} alt="Solupair" width={500} height={61} loading="lazy" />
        </p>
        <p>
          © 2026 {LEGAL_NAME}
          {registration ? ` · Reg ${registration}` : ""}
          {bbbee ? ` · ${bbbee}` : ""}
        </p>
        <nav aria-label="Legal">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
