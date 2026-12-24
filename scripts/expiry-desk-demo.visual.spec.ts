/**
 * The working ExpiryDesk sample in the project demo dialog.
 *
 * Run: npx playwright test scripts/expiry-desk-demo.visual.spec.ts
 */
import { expect, test } from "@playwright/test";

for (const size of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`ExpiryDesk demo works at ${size.width}px`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "See it in action" }).filter({ visible: true }).click();
    const demo = page.getByRole("group", { name: "ExpiryDesk, working sample" });
    const status = demo.getByRole("status");
    const totals = demo.locator(".xd-total");
    await expect(totals).toHaveText(["R\u00a00", /^R\u00a08\D378$/, "R\u00a00"]);

    // Filter and search.
    await demo.getByRole("button", { name: "Critical 2" }).click();
    await expect(demo.getByRole("listitem")).toHaveCount(2);
    await demo.getByRole("button", { name: "All 8" }).click();
    await demo.getByRole("searchbox").fill("pn532");
    await expect(demo.getByRole("listitem")).toHaveCount(1);

    // Sell part of a line, then refuse more than is on the shelf.
    await demo.getByRole("button", { name: /Panado/ }).click();
    const units = demo.getByLabel("Units sold");
    await units.fill("40");
    await demo.getByRole("button", { name: "Record sale" }).click();
    await expect(totals.nth(2)).toHaveText("R\u00a0760");
    await units.fill("9");
    await demo.getByRole("button", { name: "Record sale" }).click();
    await expect(totals.nth(2)).toHaveText("R\u00a0760");

    // Leave the two critical lines alone for 30 days and they are written off.
    await demo.getByRole("searchbox").fill("");
    await demo.getByRole("button", { name: "Skip 30 days" }).click();
    await expect(status).toContainText("2 lines expired on the shelf");
    await expect(status).toContainText("1 new line flagged");
    await expect(totals.nth(0)).toHaveText(/^R\u00a05\D926$/);

    // Clearing a line keeps keyboard focus inside the demo.
    await demo.getByRole("button", { name: /ACC 200/ }).click();
    await demo.getByRole("button", { name: "Record sale" }).click();
    await expect(status).toBeFocused();
    await expect(demo.getByRole("button", { name: /ACC 200/ })).toContainText("Sold out");

    await demo.getByRole("button", { name: "Start over" }).click();
    await expect(totals.nth(2)).toHaveText("R\u00a00");

    // The other projects keep their walkthrough.
    await page.getByRole("dialog").getByRole("button", { name: "Next project" }).click();
    await expect(page.getByRole("dialog", { name: "Live Pulse demo" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Pause the walkthrough" })).toBeVisible();
  });
}
