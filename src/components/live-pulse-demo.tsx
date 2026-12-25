import { useRef, useState } from "react";

type Step = "booked" | "arrived" | "chair" | "done";

/** Sample salon day with made-up prices. Names echo the Live Pulse preview. */
const START = [
  { id: "sd", time: "09:00", name: "Sipho D.", service: "Cut and style", price: 280, step: "done" },
  {
    id: "nm",
    time: "10:30",
    name: "Nomsa P.",
    service: "Colour and blow-dry",
    price: 620,
    step: "chair",
  },
  { id: "tm", time: "11:15", name: "Thandi M.", service: "Braids", price: 450, step: "arrived" },
  {
    id: "lm",
    time: "12:00",
    name: "Lerato K.",
    service: "Cut and style",
    price: 280,
    step: "booked",
  },
  { id: "an", time: "13:30", name: "Aisha N.", service: "Treatment", price: 350, step: "booked" },
  {
    id: "bz",
    time: "15:00",
    name: "Bongani Z.",
    service: "Beard trim",
    price: 120,
    step: "booked",
  },
] satisfies {
  id: string;
  time: string;
  name: string;
  service: string;
  price: number;
  step: Step;
}[];

const THREADS = [
  {
    id: "t1",
    name: "Thandi M.",
    text: "Can I move my slot to Saturday morning?",
    replies: [
      "Saturday 10:00 is free. Shall I move you?",
      "Saturday is full. Would Friday 16:00 work?",
    ],
  },
  {
    id: "t2",
    name: "+27 82 ••• 4412",
    text: "Hi, do you do kids cuts? Price list?",
    replies: [
      "Yes we do. Sending the price list now.",
      "Please call us and we will sort kids cuts.",
    ],
  },
];

const NEXT: Record<Exclude<Step, "done">, { label: string; to: Step }> = {
  booked: { label: "Mark arrived", to: "arrived" },
  arrived: { label: "Start service", to: "chair" },
  chair: { label: "Take payment", to: "done" },
};

const STEP_LABEL: Record<Step, string> = {
  booked: "Booked",
  arrived: "Arrived",
  chair: "In the chair",
  done: "Paid",
};

const rand = (value: number) => `R\u00a0${value.toLocaleString("en-ZA")}`;

/** A small working copy of Live Pulse on a sample day. Everything stays in this component. */
export function LivePulseDemo() {
  const [steps, setSteps] = useState<Record<string, Step>>(
    Object.fromEntries(START.map((b) => [b.id, b.step])),
  );
  const [answered, setAnswered] = useState<Record<string, string>>({});
  const [message, setMessage] = useState(
    "Move a booking along, then answer the two messages waiting. Watch the numbers at the top.",
  );
  const messageRef = useRef<HTMLParagraphElement>(null);

  const takings = START.reduce((sum, b) => sum + (steps[b.id] === "done" ? b.price : 0), 0);
  const inChair = START.filter((b) => steps[b.id] === "chair").length;
  const waiting = START.filter((b) => steps[b.id] === "arrived").length;
  const toReply = THREADS.filter((t) => !answered[t.id]).length;

  const advance = (id: string) => {
    const booking = START.find((b) => b.id === id)!;
    const move = NEXT[steps[id] as Exclude<Step, "done">];
    setSteps({ ...steps, [id]: move.to });
    setMessage(
      move.to === "done"
        ? `${booking.name} paid ${rand(booking.price)}. Takings updated.`
        : `${booking.name}: ${STEP_LABEL[move.to].toLowerCase()}.`,
    );
  };

  const reply = (id: string, text: string) => {
    const thread = THREADS.find((t) => t.id === id)!;
    setAnswered({ ...answered, [id]: text });
    setMessage(`Reply to ${thread.name}: sent on WhatsApp from this screen.`);
  };

  const startOver = () => {
    setSteps(Object.fromEntries(START.map((b) => [b.id, b.step])));
    setAnswered({});
    setMessage("Back to the start of the day.");
    messageRef.current?.focus();
  };

  return (
    <div className="xd" role="group" aria-label="Live Pulse, working sample">
      <div className="xd-head">
        <p className="xd-name">Live Pulse</p>
        <p className="xd-sample">Sample salon, made-up prices</p>
      </div>

      <dl className="xd-totals">
        {[
          ["Takings today", rand(takings), "paid so far"],
          ["In the chair", String(inChair), `${waiting} waiting`],
          ["To reply", String(toReply), "WhatsApp messages"],
        ].map(([label, value, note]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <span key={value} className="xd-change xd-total">
                {value}
              </span>
              <span className="xd-note">{note}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="xd-clock">
        <p ref={messageRef} tabIndex={-1} role="status" className="xd-message">
          {message}
        </p>
        <div className="xd-clock-row">
          <button type="button" className="xd-quiet" onClick={startOver}>
            Start over
          </button>
        </div>
      </div>

      <h4 className="xd-subhead">Today&rsquo;s bookings</h4>
      <ul className="xd-lines">
        {START.map((b) => {
          const step = steps[b.id];
          return (
            <li key={b.id} data-step={step}>
              <div className="xd-booking">
                <span className="xd-product">
                  <strong>
                    {b.time} {b.name}
                  </strong>
                  <span className="xd-note">
                    {b.service}, {rand(b.price)}
                  </span>
                </span>
                <span key={step} className="xd-change xd-state">
                  {STEP_LABEL[step]}
                </span>
                {step !== "done" && (
                  <button
                    type="button"
                    onClick={() => advance(b.id)}
                    aria-label={`${NEXT[step].label}: ${b.name}, ${b.time}`}
                  >
                    {NEXT[step].label}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <h4 className="xd-subhead">Inbox</h4>
      <ul className="xd-lines">
        {THREADS.map((t) => (
          <li key={t.id} data-step={answered[t.id] ? "done" : "booked"}>
            <div className="xd-thread">
              <p>
                <strong>{t.name}</strong>
                <span className="xd-note">{t.text}</span>
              </p>
              {answered[t.id] ? (
                <p className="xd-change xd-sent">
                  <span className="xd-note">You replied</span>
                  {answered[t.id]}
                </p>
              ) : (
                <div className="xd-quick" role="group" aria-label={`Quick replies to ${t.name}`}>
                  {t.replies.map((text) => (
                    <button key={text} type="button" onClick={() => reply(t.id, text)}>
                      {text}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
