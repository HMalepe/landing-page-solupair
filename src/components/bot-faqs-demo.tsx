import { useRef, useState, type FormEvent } from "react";

type Status = "approved" | "pending" | "rejected";

type Faq = { id: number; q: string; a: string; status: Status };

/** Sample answers for a made-up dispensary. The first two echo the Bot FAQs preview. */
const START: Faq[] = [
  { id: 1, q: "Do you deliver?", a: "Yes, we deliver across Tshwane. Delivery is free over R400 this week, and a fee applies under that.", status: "approved" },
  { id: 2, q: "What is the minimum order?", a: "Minimum order is R150 before delivery fees.", status: "approved" },
  { id: 3, q: "What are your trading hours?", a: "Monday to Friday 8:00 to 18:00, Saturday 8:00 to 13:00.", status: "approved" },
  { id: 4, q: "Can I send my script on WhatsApp?", a: "Yes. Send a clear photo of the script and we confirm stock before you pay.", status: "approved" },
  { id: 5, q: "Do you stock baby formula?", a: "We stock the main brands. Tell us which one you use and we will check.", status: "pending" },
]; // prettier-ignore

const FILTERS = ["all", "pending", "approved"] as const;
const LABEL: Record<Status, string> = {
  approved: "Live on WhatsApp",
  pending: "Awaiting review",
  rejected: "Rejected",
};

const words = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3);

/** What the bot would say: the approved answer that shares the most words with the question. */
function botAnswer(question: string, faqs: Faq[]) {
  const asked = new Set(words(question));
  let best: Faq | null = null;
  let bestScore = 0;
  for (const faq of faqs) {
    if (faq.status !== "approved") continue;
    const score = words(`${faq.q} ${faq.a}`).filter((word) => asked.has(word)).length;
    if (score > bestScore) {
      best = faq;
      bestScore = score;
    }
  }
  return best;
}

/** A small working copy of Bot FAQs. Nothing is sent anywhere; everything stays in this component. */
export function BotFaqsDemo() {
  const [faqs, setFaqs] = useState<Faq[]>(START);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [asked, setAsked] = useState<{ q: string; faq: Faq | null } | null>(null);
  const [message, setMessage] = useState(
    "Approve the pending answer, add one of your own, then ask the bot a question.",
  );
  const messageRef = useRef<HTMLParagraphElement>(null);
  const nextId = useRef(START.length + 1);

  const count = (status: Status) => faqs.filter((f) => f.status === status).length;
  const visible = faqs.filter((f) => filter === "all" || f.status === filter);

  const decide = (faq: Faq, status: Status) => {
    setFaqs(faqs.map((f) => (f.id === faq.id ? { ...f, status } : f)));
    setMessage(
      status === "approved"
        ? `Approved. “${faq.q}” is now live on WhatsApp.`
        : `Rejected. “${faq.q}” will never be sent.`,
    );
  };

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const q = String(data.get("q")).trim();
    const a = String(data.get("a")).trim();
    if (!q || !a) return;
    setFaqs([...faqs, { id: nextId.current++, q, a, status: "pending" }]);
    form.reset();
    setFilter("all");
    setMessage("Added as pending. The bot will not use it until someone approves it.");
  };

  const ask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("ask")).trim();
    if (q) setAsked({ q, faq: botAnswer(q, faqs) });
  };

  return (
    <div className="xd" role="group" aria-label="Bot FAQs, working sample">
      <div className="xd-head">
        <p className="xd-name">Bot FAQs</p>
        <p className="xd-sample">Sample dispensary answers</p>
      </div>

      <dl className="xd-totals xd-totals--4">
        {(
          [
            ["Total", faqs.length],
            ["Approved", count("approved")],
            ["Pending", count("pending")],
            ["Rejected", count("rejected")],
          ] as const
        ).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <span key={value} className="xd-change xd-total">
                {value}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="xd-clock">
        <p ref={messageRef} tabIndex={-1} role="status" className="xd-message">
          {message}
        </p>
      </div>

      <div className="xd-tools">
        <div className="xd-filters" role="group" aria-label="Filter the library">
          {FILTERS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
            >
              {option === "all" ? "All" : option === "pending" ? "Pending" : "Approved"}
            </button>
          ))}
        </div>
      </div>

      <ul className="xd-lines">
        {visible.map((faq) => (
          <li key={faq.id} data-status={faq.status}>
            <div className="xd-faq">
              <p>
                <strong>{faq.q}</strong>
                <span className="xd-note">{faq.a}</span>
              </p>
              <span key={faq.status} className="xd-change xd-state" data-faq={faq.status}>
                {LABEL[faq.status]}
              </span>
              {faq.status === "pending" && (
                <div className="xd-quick">
                  <button type="button" onClick={() => decide(faq, "approved")}>
                    Approve
                  </button>
                  <button
                    type="button"
                    className="xd-ghost"
                    onClick={() => decide(faq, "rejected")}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>

      <h4 className="xd-subhead">Add an FAQ</h4>
      <form className="xd-add" onSubmit={add}>
        <label>
          Question
          <input name="q" required maxLength={80} placeholder="Do you take cash?" />
        </label>
        <label>
          Answer
          <input name="a" required maxLength={160} placeholder="Cash and card both." />
        </label>
        <button type="submit">Add as pending</button>
      </form>

      <h4 className="xd-subhead">Ask the bot</h4>
      <form className="xd-add" onSubmit={ask}>
        <label>
          A customer asks
          <input name="ask" required maxLength={120} placeholder="What time do you open?" />
        </label>
        <button type="submit">Send</button>
      </form>
      {asked && (
        <div className="xd-chat" role="status">
          <p className="xd-chat-in">{asked.q}</p>
          <p className="xd-chat-out xd-change" key={asked.q + (asked.faq?.id ?? 0)}>
            {asked.faq ? asked.faq.a : "I'll pass this to the team and they will reply here soon."}
          </p>
        </div>
      )}
    </div>
  );
}
