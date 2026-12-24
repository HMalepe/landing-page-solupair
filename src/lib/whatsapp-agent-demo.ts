/**
 * The scripted WhatsApp booking agent behind the project demo. No AI, no network, nothing stored:
 * a state in, a state and some messages out.
 */
import { DEMO_SALON_NAME } from "@/lib/marineflow-bot-copy";

const SERVICES = [
  { name: "Ladies cut", price: 450, minutes: 60, words: /\b(cut|haircut|trim)\b/ },
  { name: "Full colour", price: 890, minutes: 90, words: /\b(colou?r|dye|tint)\b/ },
  { name: "Treatment", price: 320, minutes: 45, words: /\btreatment\b/ },
];
type Service = (typeof SERVICES)[number];

export const TIMES = ["09:00", "10:30", "12:00", "14:00", "15:30"];

/** Sample customers already in the diary, keyed by open day and time. */
const TAKEN: Record<string, string> = {
  "0 09:00": "Lerato, full colour",
  "0 12:00": "Naledi, treatment",
  "1 10:30": "Anika, ladies cut",
  "1 15:30": "Zanele, full colour",
};

type Slot = { day: Date; time: string };
type Step = "menu" | "service" | "slot" | "confirm" | "pay" | "booking" | "reminder";

export type Chat = {
  /** Midnight on the day the chat is happening. Moves when the visitor skips to the reminder. */
  today: Date;
  days: [Date, Date];
  step: Step;
  service?: Service;
  slot?: Slot;
  /** The slots on offer, when the visitor has narrowed them to a day or a time. */
  offer?: Slot[];
  booking?: { service: Service; slot: Slot };
  reminded: boolean;
  misses: number;
  /** Why a person at the salon needs to look at this chat. */
  needsPerson?: string;
};

export type Message = { from: "agent" | "visitor" | "note"; text: string };
export type Turn = { chat: Chat; messages: Message[] };
type Option = { label: string; go: (chat: Chat) => Turn };

const addDays = (date: Date, n: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
/** Sundays and the public holidays that never move. */
const isClosed = (date: Date) =>
  date.getDay() === 0 ||
  ["12-25", "12-26", "1-1"].includes(`${date.getMonth() + 1}-${date.getDate()}`);
const nextOpenDay = (date: Date): Date => {
  const next = addDays(date, 1);
  return isClosed(next) ? nextOpenDay(next) : next;
};

const rand = (value: number) => `R${value}`;
export const dayLabel = (date: Date) =>
  date.toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "short" });
const at = (slot: Slot) => `${dayLabel(slot.day)} at ${slot.time}`;
const same = (a: Slot | undefined, b: Slot | undefined) =>
  !!a && !!b && +a.day === +b.day && a.time === b.time;

const agent = (text: string): Message => ({ from: "agent", text });
const note = (text: string): Message => ({ from: "note", text });

export function newChat(now: Date): Turn {
  const today = addDays(now, 0);
  const first = nextOpenDay(today);
  return {
    chat: { today, days: [first, nextOpenDay(first)], step: "menu", reminded: false, misses: 0 },
    messages: [
      agent(
        `Hi, welcome to ${DEMO_SALON_NAME}. I'm the salon's automated assistant.\nPick an option or just type what you need.`,
      ),
    ],
  };
}

/** The diary as the salon sees it. */
export function diary(chat: Chat) {
  return chat.days.map((day, i) => ({
    day,
    rows: TIMES.map((time) => {
      const slot = { day, time };
      const mine = same(chat.booking?.slot, slot);
      const held = chat.step === "pay" && same(chat.slot, slot);
      return {
        time,
        name: TAKEN[`${i} ${time}`],
        yours: mine
          ? `${chat.booking!.service.name}, paid ${rand(chat.booking!.service.price)}`
          : held
            ? `${chat.service!.name}, held until paid`
            : undefined,
      };
    }),
  }));
}

const freeSlots = (chat: Chat): Slot[] =>
  chat.days.flatMap((day, i) =>
    day > chat.today
      ? TIMES.filter((time) => !TAKEN[`${i} ${time}`])
          .map((time) => ({ day, time }))
          .filter((slot) => !same(slot, chat.booking?.slot))
      : [],
  );

/** Changing step always clears the count of messages the agent did not follow. */
const goTo = (chat: Chat, step: Step, change: Partial<Chat> = {}): Chat => ({
  ...chat,
  offer: undefined,
  misses: 0,
  ...change,
  step,
});
/** Says something, then asks whatever the current step needs. */
const say = (chat: Chat, ...texts: string[]): Turn => ({
  chat,
  messages: [...texts, question(chat)].map(agent),
});

const toMenu = (chat: Chat, ...texts: string[]) =>
  say(goTo(chat, "menu", { service: undefined, slot: undefined }), ...texts);

function handOver(chat: Chat, reason: string): Turn {
  return {
    chat: { ...chat, misses: 0, needsPerson: reason },
    messages: [
      agent("I've passed this chat to the front desk. A person will answer you here."),
      note(`Front desk: ${reason}`),
    ],
  };
}

function startBooking(chat: Chat): Turn {
  if (chat.booking) return say(goTo(chat, "booking"));
  return say(goTo(chat, "service", { service: undefined, slot: undefined }));
}

const startMove = (chat: Chat) =>
  say(goTo(chat, "slot", { service: chat.booking!.service, slot: undefined }));

const chooseService = (service: Service) => (chat: Chat) =>
  say(goTo(chat, chat.slot ? "confirm" : "slot", { service, offer: chat.offer }));

const chooseSlot = (slot: Slot) => (chat: Chat) =>
  say(goTo(chat, chat.service ? "confirm" : "service", { slot }));

function confirm(chat: Chat): Turn {
  const slot = chat.slot!;
  if (!chat.booking) {
    const next = say(goTo(chat, "pay"));
    return {
      ...next,
      messages: [note(`Salon's diary: ${at(slot)} held for you`), ...next.messages],
    };
  }
  return {
    chat: goTo(chat, "menu", {
      booking: { ...chat.booking, slot },
      service: undefined,
      slot: undefined,
      reminded: false,
    }),
    messages: [
      agent(
        `Done. Your ${chat.booking.service.name.toLowerCase()} is now ${at(slot)}. Nothing more to pay.`,
      ),
      note(`Salon's diary: moved to ${at(slot)}`),
    ],
  };
}

function pay(chat: Chat): Turn {
  const booking = { service: chat.service!, slot: chat.slot! };
  return {
    chat: goTo(chat, "menu", { booking, service: undefined, slot: undefined }),
    messages: [
      agent(
        `Payment received, thank you. You're booked for ${at(booking.slot)} with Thandi.\nI'll remind you the day before.`,
      ),
      note(`Salon's diary: ${at(booking.slot)} booked and paid`),
    ],
  };
}

const priceList = (chat: Chat) =>
  say(chat, SERVICES.map((s) => `${s.name}: ${rand(s.price)}, ${s.minutes} min`).join("\n"));
const HOURS = "We're open Monday to Saturday, 09:00 to 17:00. Closed on Sundays.";
const ADDRESS = "We're at 12 Example Street, with parking behind the shop.";
const wantsPerson = (chat: Chat) => handOver(chat, "you asked for a person");

/** What the agent asks at each step. */
function question(chat: Chat): string {
  const { booking, service, slot } = chat;
  switch (chat.step) {
    case "menu":
      return "Anything else I can help with?";
    case "service":
      return slot
        ? `${at(slot)} is free. Which service would you like?`
        : "Which service would you like?";
    case "slot":
      return booking
        ? `Your ${booking.service.name.toLowerCase()} is ${at(booking.slot)}. When suits you better?`
        : `${service!.name} is ${rand(service!.price)} and takes ${service!.minutes} minutes. Which time suits you?`;
    case "confirm":
      return booking
        ? `Move your ${booking.service.name.toLowerCase()} from ${at(booking.slot)} to ${at(slot!)}?`
        : `Please check this:\n${service!.name} with Thandi\n${at(slot!)}\n${rand(service!.price)}`;
    case "pay":
      return `I'm holding ${at(slot!)} for you. Pay ${rand(service!.price)} with PayFast to confirm it.`;
    case "booking":
      return `You're booked: ${booking!.service.name.toLowerCase()} with Thandi, ${at(booking!.slot)}. Paid ${rand(booking!.service.price)}.`;
    case "reminder":
      return `Reminder: your ${booking!.service.name.toLowerCase()} with Thandi is tomorrow at ${booking!.slot.time}. Still coming?`;
  }
}

/** The quick replies for the current step. Typing the number or the words does the same. */
export function options(chat: Chat): Option[] {
  switch (chat.step) {
    case "menu":
      return [
        chat.booking
          ? { label: "My booking", go: startBooking }
          : { label: "Book an appointment", go: startBooking },
        { label: "Services and prices", go: priceList },
        { label: "Hours and address", go: (c) => say(c, `${HOURS}\n${ADDRESS}`) },
        { label: "Talk to a person", go: wantsPerson },
      ];
    case "service":
      return SERVICES.map((s) => ({ label: `${s.name}, ${rand(s.price)}`, go: chooseService(s) }));
    case "slot":
      return (chat.offer ?? freeSlots(chat)).map((slot) => ({
        label: `${dayLabel(slot.day)}, ${slot.time}`,
        go: chooseSlot(slot),
      }));
    case "confirm":
      return [
        { label: "Yes, confirm", go: confirm },
        { label: "Pick another time", go: (c) => say(goTo(c, "slot", { slot: undefined })) },
      ];
    case "pay":
      return [
        { label: `Pay ${rand(chat.service!.price)} (pretend)`, go: pay },
        { label: "Pick another time", go: (c) => say(goTo(c, "slot", { slot: undefined })) },
      ];
    case "booking":
      return [
        { label: "Move it", go: startMove },
        { label: "Cancel it", go: askToCancel },
        { label: "Main menu", go: (c) => toMenu(c) },
      ];
    case "reminder":
      return [
        {
          label: "Yes, I'll be there",
          go: (c) => ({
            chat: goTo(c, "menu"),
            messages: [agent("Great, see you tomorrow."), note("Salon's diary: you confirmed")],
          }),
        },
        { label: "Move it", go: startMove },
      ];
  }
}

// Refund rules differ from salon to salon, so a paid booking is cancelled by a person.
const askToCancel = (chat: Chat) =>
  handOver(goTo(chat, "menu"), "you want to cancel a paid booking");

const GREETING =
  /^(hi|hey|hello|hallo|howzit|heita|sawubona|sanibonani|molo|dumela|good (morning|afternoon|evening))( there)?\b[\s,.!]*/;
const PERSON =
  /\b(person|human|someone|manager|owner|front desk|complain|complaint|refund|unhappy|angry)\b/;
const HEALTH = /\b(allerg\w*|pregnan\w*|rash|burn\w*|reaction|medication)\b/;
const NOT_OFFERED =
  /\b(nails?|manicure|pedicure|lash(es)?|brows?|massage|facial|wax\w*|braids?|weave|fade|beard|makeup)\b/;
const YES = /^(yes|yep|yebo|ja|ok|okay|sure|confirm|pay|paid|done|perfect)( please| thanks)?[.!]*$/;
const NO = /^(no|nope|nah|cancel|stop|never ?mind|forget it)( thanks| thank you)?[.!]*$/;

/** A time only counts with a colon, an h, am/pm or "at" in front, so "26 Dec" is not 26:00. */
function readTime(text: string) {
  const match =
    text.match(/\b(\d{1,2})[:h.](\d{2})\s*(am|pm)?\b/) ??
    text.match(/\b(\d{1,2})()\s*(am|pm)\b/) ??
    text.match(/\bat (\d{1,2})()\b/);
  if (!match) return undefined;
  let hour = Number(match[1]);
  if (match[3] === "am") hour %= 12;
  else if (hour < 8 || (match[3] === "pm" && hour < 12)) hour += 12;
  return `${String(hour).padStart(2, "0")}:${match[2] || "00"}`;
}

/** Undefined when no day was named, null when it is a day the sample diary does not show. */
function readDay(text: string, chat: Chat): Date | null | undefined {
  const pick = (test: (day: Date) => boolean) => chat.days.find(test) ?? null;
  if (/\btoday\b/.test(text)) return pick((day) => +day === +chat.today);
  if (/\b(tomorrow|tmrw)\b/.test(text)) return pick((day) => +day === +addDays(chat.today, 1));
  const name = text.match(/\b(sun|mon|tue|wed|thu|fri|sat)(day|s|sday|r|rs|rsday|nesday|urday)?\b/);
  if (name) {
    const index = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].indexOf(name[1]);
    return pick((day) => day.getDay() === index);
  }
  const date = text.match(
    /\b(\d{1,2})(st|nd|rd|th|(?= (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)))/,
  );
  return date ? pick((day) => day.getDate() === Number(date[1])) : undefined;
}

/** "Colour on Saturday at 2pm" and every shorter version of it. */
function book(chat: Chat, text: string): Turn | undefined {
  const service = SERVICES.find((s) => s.words.test(text));
  const time = readTime(text);
  const day = readDay(text, chat);
  const namedSlot = time !== undefined || day !== undefined;
  if (!service && !namedSlot) return undefined;

  if (chat.booking && !namedSlot) return say(goTo(chat, "booking"));
  const next: Chat = { ...chat, service: chat.booking?.service ?? service ?? chat.service };
  if (!namedSlot) return chooseService(service!)(next);

  const fits = (slot: Slot) =>
    (day === undefined || +slot.day === +(day ?? 0)) && (!time || slot.time === time);
  // "2pm", then "Friday": the second message narrows the slots the first one left.
  const narrowed = (chat.offer ?? []).filter(fits);
  const matches = narrowed.length ? narrowed : freeSlots(next).filter(fits);
  if (matches.length === 1) return chooseSlot(matches[0])(next);

  const step = next.service ? "slot" : "service";
  if (matches.length > 1) return say(goTo(next, step, { slot: undefined, offer: matches }));
  const wanted = [day && dayLabel(day), time].filter(Boolean).join(" at ");
  return say(
    goTo(next, step, { slot: undefined }),
    day === null
      ? `This sample diary only shows ${chat.days.map(dayLabel).join(" and ")}.`
      : `Sorry, ${wanted} isn't free.`,
  );
}

/** One customer message in, the agent's answer out. */
export function reply(chat: Chat, typed: string): Turn {
  const full = typed.trim().toLowerCase().replace(/’/g, "'");
  const choices = options(chat);
  const picked =
    choices[Number(full) - 1] ?? choices.find((option) => option.label.toLowerCase() === full);
  if (picked) return picked.go({ ...chat, misses: 0 });

  const text = full.replace(GREETING, "");
  if (!text) return toMenu(chat, "Hello again.");
  if (/^(menu|main menu|back|start)$/.test(text)) return toMenu(chat);
  if (HEALTH.test(text)) return handOver(chat, "you asked a health question");
  if (PERSON.test(text)) return wantsPerson(chat);

  const drafting = ["service", "slot", "confirm", "pay"].includes(chat.step);
  if (YES.test(text) && ["confirm", "pay", "reminder"].includes(chat.step))
    return choices[0].go(chat);
  if (NO.test(text) && drafting)
    return toMenu(
      chat,
      chat.booking
        ? "No problem. Your booking stays as it was."
        : "No problem. Nothing was booked.",
    );
  if (chat.booking && /\b(cancel|can't make it|cannot make it|won't make it)\b/.test(text))
    return askToCancel(chat);

  const calm = { ...chat, misses: 0 };
  if (/\b(how much|prices?|costs?|rates)\b/.test(text)) {
    const asked = SERVICES.find((s) => s.words.test(text));
    return asked
      ? say(calm, `${asked.name} is ${rand(asked.price)} and takes ${asked.minutes} minutes.`)
      : priceList(calm);
  }
  if (/\b(open|opening|close|closing|closed|hours)\b/.test(text)) return say(calm, HOURS);
  if (/\b(where|address|parking|park|located|location|directions)\b/.test(text))
    return say(calm, ADDRESS);
  if (/\b(pay|payment|payfast|eft|cash|card|deposit)\b/.test(text))
    return say(
      calm,
      "You pay with PayFast here in the chat when you book. No cash needed on the day.",
    );
  if (NOT_OFFERED.test(text))
    return say(calm, "Sorry, we don't do that one. We do cuts, full colour and treatments.");

  const booked = book(calm, text);
  if (booked) return booked;
  if (chat.booking && /\b(move|reschedule|change|postpone|another|different)\b/.test(text))
    return startMove(calm);
  if (/\b(book\w*|appointments?|available|availability|free|slots?|times?)\b/.test(text))
    return drafting && chat.service
      ? say(goTo(chat, "slot", { slot: undefined }))
      : startBooking(calm);
  if (/\b(services?|offer|menu)\b/.test(text)) return priceList(calm);
  if (/\b(thanks|thank you|thank u|dankie|siyabonga|ngiyabonga|shap|sharp|cool|great)\b/.test(text))
    return say(calm, "It's a pleasure.");
  if (/^(no|nope|nah|bye|goodbye|that's all)\b/.test(text))
    return { chat: calm, messages: [agent("Okay. Message any time.")] };

  if (chat.misses > 0) return handOver(chat, "the agent did not understand you twice");
  return say({ ...chat, misses: 1 }, "Sorry, I didn't get that.");
}

/** Jumps to the day before the booking, when the reminder goes out. */
export function skipToReminder(chat: Chat): Turn {
  const today = addDays(chat.booking!.slot.day, -1);
  const next = goTo(chat, "reminder", {
    today,
    reminded: true,
    service: undefined,
    slot: undefined,
  });
  return {
    chat: next,
    messages: [note(`${dayLabel(today)}, the day before`), agent(question(next))],
  };
}
