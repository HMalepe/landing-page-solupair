import type { ReactNode } from "react";
import { PageShell } from "@/components/page-shell";
import { CONTACT_EMAIL } from "@/lib/site";

export function LegalPageShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <PageShell>
      <article className="house-wrap house-section legal-page">
        <h1 className="house-display house-h1">{title}</h1>
        <p className="legal-page__updated">Last updated {updated}</p>
        <div className="legal-page__body">{children}</div>
        <p className="legal-page__ask house-rule">
          Questions about this policy? Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="legal-page-inline-link">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </article>
    </PageShell>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="legal-section house-rule" data-anchor-target>
      <h2 className="legal-section__title">{title}</h2>
      <div className="legal-section__body">{children}</div>
    </section>
  );
}
