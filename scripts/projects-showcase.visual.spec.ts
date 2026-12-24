/**
 * Projects: the stage changes picture, colour and caption together, at every width.
 *
 * Run: npx playwright test scripts/projects-showcase.visual.spec.ts
 */
import { expect, test } from "@playwright/test";

for (const width of [390, 838, 1440]) {
  test(`picking a project moves the stage, caption and colour @ ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const section = page.locator("#work");
    const title = section.locator(".project-showcase-title");
    const tone = section.locator(".projects-tone--in");
    await section.scrollIntoViewIfNeeded();
    await expect(title).toHaveText("ExpiryDesk PRO");
    await expect(tone).toHaveAttribute("style", /--tone-green/);

    // Retried because the click does nothing until the page has hydrated.
    await expect(async () => {
      await section.getByRole("button", { name: "Show Aquarise project" }).click();
      await expect(title).toHaveText("Aquarise", { timeout: 1000 });
    }).toPass();
    await expect(tone).toHaveAttribute("style", /--tone-yellow/);
    await expect(section.locator(".project-showcase-card")).toBeInViewport();

    await section.getByRole("button", { name: "Next project" }).click();
    await expect(title).toHaveText("LinkedIn Autoposter");

    // Picture and arrows never overlap.
    const picture = await section.locator(".projects-showcase-mockup").boundingBox();
    const next = await section.locator(".projects-showcase-arrow--next").boundingBox();
    expect(next!.x >= picture!.x + picture!.width || next!.y >= picture!.y + picture!.height).toBe(
      true,
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}
