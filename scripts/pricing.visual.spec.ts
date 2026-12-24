/**
 * Pricing: the tag follows the choices, and the estimate reaches the booking form.
 *
 * Run: npx playwright test scripts/pricing.visual.spec.ts
 */
import { expect, test } from "@playwright/test";

test("the estimate follows the choices into the booking form", async ({ page }) => {
  await page.goto("/pricing");
  const spoken = page.locator(".quote-tag [aria-live]");
  await expect(spoken).toHaveText("Estimated range: R 3,500 to R 9,000.");

  await expect(async () => {
    await page.getByRole("radio", { name: /Dashboard/ }).click();
    await expect(spoken).toHaveText("Estimated range: R 7,500 to R 18,000.", { timeout: 1000 });
  }).toPass();
  await page.getByRole("button", { name: /Booking \/ calendar system/ }).click();
  await page.getByRole("radio", { name: /Rush/ }).click();
  await expect(spoken).toHaveText("Estimated range: R 14,000 to R 33,500.");
  await expect(page.locator(".quote-tag__figure")).toHaveText(["R 14,000", "R 33,500"]);

  await page.getByRole("button", { name: "Book a call with this estimate" }).click();
  await expect(page.locator(".contact-form")).toContainText("R 14,000 – R 33,500");
});
