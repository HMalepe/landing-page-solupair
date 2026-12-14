/** What the software does for a business, in plain terms. Each line maps to something we have actually built. */
const BENEFITS: { title: string; line: string }[] = [
  {
    title: "Routine work runs itself",
    line: "Replies, reminders, bookings and follow-ups go out without anyone typing them.",
  },
  {
    title: "Your numbers in one place",
    line: "Bookings, revenue and stock on one screen, instead of pieced together from five.",
  },
  {
    title: "Problems flagged early",
    line: "Expiring stock, unanswered messages and empty slots are raised before they cost you.",
  },
  {
    title: "Time goes where it earns",
    line: "Your people spend the day with customers, not on admin a computer can do.",
  },
  {
    title: "Fewer expensive mistakes",
    line: "One dispensary went from over R20 000 a year in write-offs to R5 000.",
  },
  {
    title: "Easy for new staff",
    line: "One screen to learn, not a pile of spreadsheets and WhatsApp groups.",
  },
];

export function BenefitsSection() {
  return (
    <section
      id="benefits"
      aria-labelledby="benefits-heading"
      className="benefits-section safe-area-x relative isolate px-4 py-14 sm:px-10 sm:py-16 lg:px-14 lg:py-20"
    >
      <div className="mx-auto w-full max-w-7xl">
        <h2
          id="benefits-heading"
          data-weight="300 900"
          className="benefits-heading font-display font-black uppercase tracking-tighter"
        >
          What it does for you
        </h2>
        <ul className="benefits-grid" data-batch>
          {BENEFITS.map(({ title, line }) => (
            <li key={title} className="benefits-item">
              <h3 className="benefits-title">{title}</h3>
              <p className="benefits-line">{line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
