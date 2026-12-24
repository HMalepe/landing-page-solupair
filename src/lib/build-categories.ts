import {
  Pill,
  Scissors,
  ShoppingBasket,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Tone } from "@/data/build-facts";

export type BuildCategory = {
  id: string;
  Icon: LucideIcon;
  label: string;
  tone: Tone;
  problem: string;
  solutions: readonly string[];
};

/** What we typically build, by trade: the everyday problem and what we'd put in its place. */
export const BUILD_CATEGORIES: readonly BuildCategory[] = [
  {
    id: "salons",
    Icon: Scissors,
    label: "Salons & barbers",
    tone: "pink",
    problem:
      "Bookings come in on WhatsApp, by phone and at the door, and the stylists' diary never matches.",
    solutions: [
      "Booking and menu inside WhatsApp",
      "PayFast checkout on the site or in the chat",
      "One screen with every appointment and client",
      "Reminders and follow-ups that send themselves",
    ],
  },
  {
    id: "clinics",
    Icon: Pill,
    label: "Clinics & pharmacies",
    tone: "green",
    problem:
      "Reception spends the day on the phone, and nobody has time to remind patients about tomorrow.",
    solutions: [
      "Patient enquiries and bookings captured online",
      "PayFast deposits on the site or in WhatsApp",
      "Automatic reminders and recalls",
      "A simple admin screen next to your clinical system",
    ],
  },
  {
    id: "restaurants",
    Icon: UtensilsCrossed,
    label: "Restaurants & takeaways",
    tone: "orange",
    problem:
      "The phone rings out at lunch, orders get lost on the way to the kitchen, and the specials are last week's.",
    solutions: [
      "A menu page that takes order enquiries",
      "WhatsApp that takes orders and answers questions",
      "PayFast checkout on the site or in the order bot",
      "Specials and hours you can change yourself",
    ],
  },
  {
    id: "services",
    Icon: Wrench,
    label: "Plumbers, cleaners, installers",
    tone: "blue",
    problem: "Quotes get written between jobs, and the follow-up never happens.",
    solutions: [
      "Enquiry form that opens a job for you",
      "Quote requests with automatic follow-up",
      "PayFast deposits on the site or in WhatsApp",
      "A job list that works on a phone, on site",
    ],
  },
  {
    id: "retail",
    Icon: ShoppingBasket,
    label: "Shops",
    tone: "yellow",
    problem:
      "Customers ask what's in stock all day, and someone has to walk to the shelf to check.",
    solutions: [
      "Catalogue and product enquiry pages",
      "PayFast checkout on the shop site or in WhatsApp",
      "Order and stock requests in one queue",
      "A staff screen for the people on the floor",
    ],
  },
];
