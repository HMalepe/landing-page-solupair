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
    <section id="benefits" aria-labelledby="benefits-heading" className="house house-section">
      <div className="house-wrap">
        <h2 id="benefits-heading" className="house-display house-h2">
          What it does for you
        </h2>
        <ul className="benefits-list">
          {BENEFITS.map(({ title, line }) => (
            <li key={title} className="benefits-item house-rule">
              <h3 className="benefits-title">{title}</h3>
              <p>{line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
