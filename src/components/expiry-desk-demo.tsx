import { Search } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

const SKIP_DAYS = 30;
const CRITICAL_DAYS = 30;
/** Same window as the "≤ 120 days" note on the ExpiryDesk preview. */
const RISK_DAYS = 120;

/** Sample stock. `days` counts from the day the demo is opened, so it never looks out of date. */
const LINES = [
  { id: "poly", name: "Polygynax vag caps", dose: "6 caps", batch: "PG114", qty: 14, price: 348, days: 9 },
  { id: "cough", name: "Cough syrup", dose: "100ml", batch: "CS207", qty: 17, price: 62, days: 26 },
  { id: "panado", name: "Panado 500mg", dose: "Tablets", batch: "PN532", qty: 48, price: 19, days: 68 },
  { id: "acc", name: "ACC 200 Eff", dose: "25s", batch: "AC090", qty: 22, price: 70, days: 94 },
  { id: "saline", name: "Saline nasal spray", dose: "30ml", batch: "SN318", qty: 9, price: 84, days: 138 },
  { id: "vitc", name: "Vitamin C 1000mg", dose: "20s", batch: "VC641", qty: 15, price: 96, days: 205 },
  { id: "locoid", name: "Locoid Crelo 0.1%", dose: "30g", batch: "LC255", qty: 6, price: 205, days: 517 },
  { id: "simbrinza", name: "Simbrinza eye drop", dose: "5ml", batch: "SB078", qty: 3, price: 725, days: 642 },
]; // prettier-ignore

type Status = "critical" | "risk" | "safe" | "expired" | "sold";

const STATUS_LABEL: Record<Status, string> = {
  critical: "Critical",
  risk: "At risk",
  safe: "Safe",
  expired: "Expired",
  sold: "Sold out",
};

const FILTERS = ["all", "critical", "risk", "safe"] as const;

/** The board on a given day, after the sales recorded so far. Live stock first, soonest expiry on top. */
function boardOn(day: number, sold: Record<string, number>) {
  return LINES.map((line) => {
    const left = line.days - day;
    const units = line.qty - (sold[line.id] ?? 0);
    const status: Status =
      units === 0
        ? "sold"
        : left < 0
          ? "expired"
          : left <= CRITICAL_DAYS
            ? "critical"
            : left <= RISK_DAYS
              ? "risk"
              : "safe";
    return { ...line, left, units, status, value: units * line.price };
  }).sort((a, b) => Number(isDone(a)) - Number(isDone(b)) || a.left - b.left);
}

type Line = ReturnType<typeof boardOn>[number];

const isDone = (line: { status: Status }) => line.status === "expired" || line.status === "sold";
const isFlagged = (line: Line) => line.status === "critical" || line.status === "risk";
const total = (lines: Line[]) => lines.reduce((sum, line) => sum + line.value, 0);
const rand = (value: number) => `R\u00a0${value.toLocaleString("en-ZA")}`;
const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

/** A small working copy of ExpiryDesk on sample stock. Everything stays in this component. */
export function ExpiryDeskDemo() {
  const [openedAt] = useState(() => new Date());
  const [day, setDay] = useState(0);
  const [sold, setSold] = useState<Record<string, number>>({});
  const [recovered, setRecovered] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState(
    "Open a flagged line and record a sale. Then skip 30 days and see what you lose if nobody acts.",
  );
  const messageRef = useRef<HTMLParagraphElement>(null);

  const board = boardOn(day, sold);
  const flagged = board.filter(isFlagged);
  const expired = board.filter((line) => line.status === "expired");
  const needle = query.trim().toLowerCase();
  const visible = board.filter(
    (line) =>
      (filter === "all" || line.status === filter) &&
      `${line.name} ${line.dose} ${line.batch}`.toLowerCase().includes(needle),
  );

  const dateAt = (offset: number) => {
    const date = new Date(openedAt);
    date.setDate(date.getDate() + offset);
    return date.toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });
  };

  const recordSale = (event: FormEvent<HTMLFormElement>, line: Line) => {
    event.preventDefault();
    // The input's required/min/max/step have already been checked by the browser.
    const units = Number(new FormData(event.currentTarget).get("units"));
    const value = units * line.price;
    setSold({ ...sold, [line.id]: (sold[line.id] ?? 0) + units });
    setRecovered(recovered + value);
    setMessage(`Sold ${units} × ${line.name} in time. ${rand(value)} recovered.`);
    if (units === line.units) {
      // The form is about to disappear, so keyboard focus needs somewhere to go.
      setOpenId(null);
      messageRef.current?.focus();
    }
  };

  const skipAhead = () => {
    const next = boardOn(day + SKIP_DAYS, sold);
    const lost = next.filter(
      (line) => line.status === "expired" && !expired.some((old) => old.id === line.id),
    );
    const newlyFlagged = next.filter(
      (line) => isFlagged(line) && !flagged.some((old) => old.id === line.id),
    );
    setDay(day + SKIP_DAYS);
    setOpenId(null);
    setMessage(
      [
        lost.length
          ? `${count(lost.length, "line")} expired on the shelf: ${rand(total(lost))} written off.`
          : "Nothing expired in those 30 days.",
        newlyFlagged.length ? `${count(newlyFlagged.length, "new line")} flagged.` : "",
      ]
        .join(" ")
        .trim(),
    );
  };

  const startOver = () => {
    setDay(0);
    setSold({});
    setRecovered(0);
    setOpenId(null);
    setFilter("all");
    setQuery("");
    setMessage("Back to the start. Open a flagged line and record a sale.");
    messageRef.current?.focus();
  };

  return (
    <div className="xd" role="group" aria-label="ExpiryDesk, working sample">
      <div className="xd-head">
        <p className="xd-name">ExpiryDesk PRO</p>
        <p className="xd-sample">Sample stock, made-up prices</p>
      </div>

      <dl className="xd-totals">
        {[
          ["Written off", total(expired), count(expired.length, "line")],
          ["At risk", total(flagged), `${count(flagged.length, "line")}, 120 days or less`],
          ["Recovered", recovered, "sold after a flag"],
        ].map(([label, value, note]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <span key={value} className="xd-change xd-total">
                {rand(Number(value))}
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
          <p>
            Today is <strong>{dateAt(day)}</strong>
          </p>
          <button type="button" onClick={skipAhead} disabled={board.every(isDone)}>
            Skip 30 days
          </button>
          <button type="button" className="xd-quiet" onClick={startOver}>
            Start over
          </button>
        </div>
      </div>

      <div className="xd-tools">
        <div className="xd-filters" role="group" aria-label="Filter by status">
          {FILTERS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
            >
              {option === "all" ? "All" : STATUS_LABEL[option]}{" "}
              <span>
                {option === "all"
                  ? board.length
                  : board.filter((line) => line.status === option).length}
              </span>
            </button>
          ))}
        </div>
        <label className="xd-search">
          <Search className="size-4" aria-hidden />
          <span className="sr-only">Search product, dose or batch</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Product, dose or batch"
          />
        </label>
      </div>

      <ul className="xd-lines">
        {visible.map((line) => {
          const open = openId === line.id;
          return (
            <li key={line.id} data-status={line.status}>
              <button
                type="button"
                className="xd-line"
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : line.id)}
              >
                <span className="xd-product">
                  <strong>{line.name}</strong>
                  <span className="xd-note">
                    {line.dose}, batch {line.batch}
                  </span>
                </span>
                <span className="xd-stock">
                  {line.units} left
                  <span className="xd-note">{rand(line.value)}</span>
                </span>
                <span className="xd-expiry">
                  <span key={line.status} className="xd-change xd-status">
                    {STATUS_LABEL[line.status]}
                  </span>
                  <span className="xd-note">{dateAt(line.days)}</span>
                </span>
              </button>
              {open && (
                <div className="xd-detail">
                  {isFlagged(line) && (
                    <form key={line.units} onSubmit={(event) => recordSale(event, line)}>
                      <p>
                        {line.left === 0
                          ? "Expires today."
                          : `${count(line.left, "day")} to sell it.`}{" "}
                        {rand(line.price)} each.
                      </p>
                      <label>
                        Units sold
                        <input
                          name="units"
                          type="number"
                          inputMode="numeric"
                          required
                          min={1}
                          max={line.units}
                          step={1}
                          defaultValue={line.units}
                        />
                      </label>
                      <button type="submit">Record sale</button>
                    </form>
                  )}
                  {line.status === "safe" && (
                    <p>Nothing to do yet. This gets flagged on {dateAt(line.days - RISK_DAYS)}.</p>
                  )}
                  {line.status === "expired" && (
                    <p>
                      {line.units} still on the shelf when it expired. {rand(line.value)} written
                      off.
                    </p>
                  )}
                  {line.status === "sold" && <p>All {line.qty} sold before the expiry date.</p>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {visible.length === 0 && (
        <p className="xd-empty">
          {needle ? `No line matches “${query.trim()}” here.` : "No lines with this status."}
        </p>
      )}
    </div>
  );
}
