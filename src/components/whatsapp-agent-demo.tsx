import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useDeviceProfile } from "@/hooks/use-device-profile";
import { DEMO_SALON_NAME } from "@/lib/marineflow-bot-copy";
import {
  dayLabel,
  diary,
  newChat,
  options,
  reply,
  skipToReminder,
  type Chat,
  type Message,
  type Turn,
} from "@/lib/whatsapp-agent-demo";

const TYPING_MS = 700;
const SENDER: Record<Message["from"], string> = { agent: "Agent: ", visitor: "You: ", note: "" };

/** A scripted copy of the booking agent. The visitor plays the customer; nothing leaves the page. */
export function WhatsAppAgentDemo() {
  const { prefersReducedMotion } = useDeviceProfile();
  const [{ chat, messages }, setTurn] = useState<Turn>(() => newChat(new Date()));
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<Turn | undefined>(undefined);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Scroll the chat itself, never the dialog around it.
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, typing]);

  const play = (step: (chat: Chat) => Turn, spoken: Message[]) => {
    // Sent again before the last answer showed: that answer appears at once.
    const current = pending.current ?? { chat, messages };
    window.clearTimeout(timer.current);
    const next = step(current.chat);
    const seen = [...current.messages, ...spoken];
    const done = { chat: next.chat, messages: [...seen, ...next.messages] };
    pending.current = done;
    setTurn({ chat: current.chat, messages: seen });
    setTyping(true);
    timer.current = window.setTimeout(
      () => {
        pending.current = undefined;
        setTyping(false);
        setTurn(done);
      },
      prefersReducedMotion ? 0 : TYPING_MS,
    );
  };

  const send = (text: string) => play((now) => reply(now, text), [{ from: "visitor", text }]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    send(draft.trim());
    setDraft("");
  };

  // The button that was pressed goes away, so keyboard focus moves to the chat.
  const press = (action: () => void) => {
    logRef.current?.focus({ preventScroll: true });
    action();
  };

  const startOver = () => {
    window.clearTimeout(timer.current);
    pending.current = undefined;
    setTyping(false);
    setDraft("");
    setTurn(newChat(new Date()));
  };

  const canSkip = !!chat.booking && !chat.reminded && !typing;

  return (
    <div className="wa" role="group" aria-label="WhatsApp booking agent, working sample">
      <div className="wa-head">
        <p className="xd-name">{DEMO_SALON_NAME}</p>
        <p className="xd-sample">Example salon. Nothing you type is sent or saved.</p>
      </div>

      <div className="wa-chat">
        <div className="wa-window">
          <div ref={logRef} className="wa-log" tabIndex={0} role="region" aria-label="Chat">
            <ol className="wa-messages" aria-live="polite">
              {messages.map((message, i) => (
                <li key={i} className={`wa-${message.from}`}>
                  <span className="sr-only">{SENDER[message.from]}</span>
                  {message.text}
                </li>
              ))}
            </ol>
            {typing ? (
              <p className="wa-typing">typing…</p>
            ) : (
              <div className="wa-options" role="group" aria-label="Quick replies">
                {options(chat).map(({ label }) => (
                  <button key={label} type="button" onClick={() => press(() => send(label))}>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form className="wa-form" onSubmit={submit}>
            <label className="sr-only" htmlFor="wa-input">
              Your message
            </label>
            <input
              id="wa-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={200}
              autoComplete="off"
              enterKeyHint="send"
              placeholder={`Try: cut on ${chat.days[0].toLocaleDateString("en-ZA", { weekday: "long" })} at 2pm`}
            />
            <button type="submit" aria-label="Send">
              <SendHorizontal className="size-5" aria-hidden />
            </button>
          </form>
        </div>
        <div className="wa-actions">
          {canSkip && (
            <button type="button" onClick={() => press(() => play(skipToReminder, []))}>
              Skip to the reminder
            </button>
          )}
          <button type="button" className="wa-quiet" onClick={() => press(startOver)}>
            Start over
          </button>
        </div>
      </div>

      <div className="wa-diary">
        <h4>What the salon sees</h4>
        {diary(chat).map(({ day, rows }) => (
          <table key={+day}>
            <caption>{dayLabel(day)}</caption>
            <tbody>
              {rows.map(({ time, name, yours }) => (
                <tr key={time} data-yours={yours ? "" : undefined}>
                  <th scope="row">{time}</th>
                  <td className={yours || name ? undefined : "wa-free"}>
                    {yours ? <strong key={yours}>You: {yours}</strong> : (name ?? "Free")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
        <p className="wa-desk">
          {chat.needsPerson
            ? `Needs a person: ${chat.needsPerson}.`
            : "No chats waiting for a person."}
        </p>
      </div>
    </div>
  );
}
