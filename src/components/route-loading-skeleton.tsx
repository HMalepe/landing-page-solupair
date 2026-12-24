/** Shown while a page loads: the header band and the shape of a heading, so nothing flashes. */
export function RouteLoadingSkeleton() {
  return (
    <div
      className="house route-skeleton"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="route-skeleton__band" aria-hidden />
      <div className="house-wrap house-section" aria-hidden>
        <span className="route-skeleton__title" />
        <span className="route-skeleton__line" />
        <span className="route-skeleton__line" />
      </div>
      <span className="sr-only">Loading Solupair…</span>
    </div>
  );
}
