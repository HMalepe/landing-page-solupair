import { Link } from "@tanstack/react-router";
import { PairConnector } from "@/components/pair-connector";
import { BUILD_CATEGORIES } from "@/lib/build-categories";
import { BUILD_TIERS } from "@/lib/build-tiers";

export function WhatWeBuildPageContent() {
  return (
    <>
      <header className="house-wrap page-intro">
        <h1 className="house-display house-h1">What we build</h1>
        <p className="house-lede">
          Websites, dashboards, apps and WhatsApp automation for South African businesses. Find your
          trade, or the one closest to it.
        </p>
      </header>

      <div className="house-wrap">
        {BUILD_CATEGORIES.map((trade) => (
          <section
            key={trade.id}
            id={trade.id}
            aria-labelledby={`${trade.id}-name`}
            className="trade house-rule"
          >
            <div className="trade-tile" style={{ background: `var(--tone-${trade.tone})` }}>
              <trade.Icon strokeWidth={1.4} aria-hidden />
            </div>
            <div className="trade-problem">
              <h2 id={`${trade.id}-name`} className="house-display trade-name">
                {trade.label}
              </h2>
              <p>{trade.problem}</p>
            </div>
            <PairConnector />
            <ul className="trade-fixes">
              {trade.solutions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="house-wrap house-section" aria-labelledby="shapes-heading">
        <h2 id="shapes-heading" className="house-display house-h2">
          Most jobs start as one of these
        </h2>
        {BUILD_TIERS.map((tier) => (
          <article key={tier.title} className="shape house-rule">
            <h3 className="shape__title">{tier.title}</h3>
            <p>{tier.description}</p>
            <ul>
              {tier.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
        <div className="shape-foot house-rule">
          <p className="house-lede">
            Not sure which one you need? Send a short message and we'll point you to the smallest
            thing that does the job.
          </p>
          <div className="house-actions">
            <a href="/#book" className="hero-btn hero-btn--primary touch-target">
              Book a call
            </a>
            <Link to="/pricing" className="hero-btn hero-btn--secondary touch-target">
              See what it costs
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
