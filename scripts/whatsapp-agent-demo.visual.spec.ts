/**
 * The scripted WhatsApp booking agent in the project demo dialog.
 *
 * Run: npx playwright test scripts/whatsapp-agent-demo.visual.spec.ts
 */
import { expect, test } from "@playwright/test";
import { newChat, options, reply, skipToReminder, type Chat } from "../src/lib/whatsapp-agent-demo";

// Wednesday 6 January 2027, so the diary shows Thu 7 and Fri 8.
const start = () => newChat(new Date(2027, 0, 6, 15)).chat;
/** Sends each message in turn and returns the last answer. */
const talk = (chat: Chat, ...texts: string[]) => {
  let turn = { chat, messages: [] as { text: string }[] };
  for (const text of texts) turn = reply(turn.chat, text);
  return { chat: turn.chat, said: turn.messages.map((message) => message.text).join("\n") };
};
const booked = () => talk(start(), "cut on thursday at 2pm", "yes", "pay").chat;

test("agent understands typed bookings", () => {
  for (const text of [
    "cut on thursday at 2pm",
    "Hi, can I book a haircut tomorrow 14:00?",
    "ladies cut thu 14h00 please",
    "trim 7 jan at 2",
  ])
    expect(talk(start(), text).said, text).toContain("Thu, 07 Jan at 14:00");
  expect(talk(start(), "1", "2", "friday", "09:00").said).toContain("Full colour with Thandi");
  // A time that is free on both days gets asked about, a taken or closed one is refused.
  const both = talk(start(), "cut at 2pm");
  expect(options(both.chat)).toHaveLength(2);
  expect(talk(both.chat, "fri").chat.step).toBe("confirm");
  expect(talk(start(), "cut thursday 09:00").said).toContain("isn't free");
  expect(talk(start(), "cut on sunday").said).toContain("only shows");
  // The service can come last.
  expect(talk(start(), "friday 9am", "treatment").chat.step).toBe("confirm");
  expect(talk(start(), "cut thursday 2pm", "yes", "no").chat.booking).toBeUndefined();
});

test("agent answers questions without losing the booking", () => {
  const mid = talk(start(), "cut thursday 2pm", "how much is a colour?");
  expect(mid.said).toContain("R890");
  expect(mid.chat.step).toBe("confirm");
  expect(talk(start(), "are you open on sunday?").said).toContain("Closed on Sundays");
  expect(talk(start(), "do you do nails").said).toContain("we don't do that one");
});

test("agent moves a paid booking and hands over what it should not decide", () => {
  const moved = talk(booked(), "can we rather do friday 2pm", "yes");
  expect(moved.said).toContain("Nothing more to pay");
  expect(moved.chat.booking?.slot.time).toBe("14:00");
  expect(moved.chat.booking?.slot.day.getDate()).toBe(8);
  expect(talk(booked(), "I need to cancel").chat.needsPerson).toContain("cancel");
  expect(talk(booked(), "I need to cancel").chat.booking).toBeDefined();
  expect(talk(start(), "I'm allergic to dye").chat.needsPerson).toContain("health");
  expect(talk(start(), "asdf").chat.needsPerson).toBeUndefined();
  expect(talk(start(), "asdf", "qwer").chat.needsPerson).toContain("twice");
});

test("reminder goes out the day before and never offers a day that has passed", () => {
  const friday = talk(booked(), "move it to friday 2pm", "yes").chat;
  const reminder = skipToReminder(friday);
  expect(reminder.messages[1].text).toContain("tomorrow at 14:00");
  const moving = talk(reminder.chat, "Move it").chat;
  expect(options(moving).every(({ label }) => label.startsWith("Fri"))).toBe(true);
  // Closed days are skipped: Thursday 24 December leads to Monday 28.
  expect(newChat(new Date(2026, 11, 24)).chat.days.map((day) => day.getDate())).toEqual([28, 29]);
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`WhatsApp demo books, pays and reminds at ${size.width}px`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.clock.setFixedTime(new Date(2027, 0, 6, 15));
    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Show WhatsApp Booking Agent project" }).click();
    await expect(page.getByRole("heading", { name: "WhatsApp Booking Agent" })).toBeVisible();
    await page.getByRole("button", { name: "See it in action" }).filter({ visible: true }).click();

    const demo = page.getByRole("group", { name: "WhatsApp booking agent, working sample" });
    const chat = demo.getByRole("region", { name: "Chat" });
    const skip = demo.getByRole("button", { name: "Skip to the reminder" });
    await expect(skip).toHaveCount(0);

    // By button, with focus staying in the chat.
    await demo.getByRole("button", { name: "Book an appointment" }).click();
    await expect(chat).toBeFocused();
    await demo.getByRole("button", { name: "Ladies cut, R450" }).click();
    // By typing.
    await demo.getByLabel("Your message").fill("thursday 2pm");
    await demo.getByLabel("Your message").press("Enter");
    await demo.getByRole("button", { name: "Yes, confirm" }).click();
    await expect(demo.getByRole("row", { name: /14:00 You: Ladies cut, held/ })).toBeVisible();
    await demo.getByRole("button", { name: "Pay R450 (pretend)" }).click();
    await expect(demo.getByRole("row", { name: /14:00 You: Ladies cut, paid R450/ })).toBeVisible();

    await skip.click();
    await expect(chat).toContainText("is tomorrow at 14:00");
    await expect(skip).toHaveCount(0);
    await demo.getByRole("button", { name: "Start over" }).click();
    await expect(demo.getByRole("row", { name: /You:/ })).toHaveCount(0);

    const dialog = page.getByRole("dialog");
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}
