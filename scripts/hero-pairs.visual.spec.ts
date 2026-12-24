/**
 * The homepage signature moment: every problem ends up joined to its fix.
 *
 * Run: npx playwright test scripts/hero-pairs.visual.spec.ts
 */
import { expect, test, type Page } from "@playwright/test";

const fixOpacities = (page: Page) =>
  page
    .locator(".pair-row:visible .pair-fix")
    .evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).opacity)));

for (const [name, viewport, rows] of [
  ["laptop", { width: 1440, height: 900 }, 6],
  ["phone", { width: 390, height: 844 }, 4],
] as const) {
  test(`${name}: scattered at the top, all ${rows} paired after scrolling`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    expect(await fixOpacities(page)).toEqual(Array(rows).fill(0));

    await page.evaluate(() => {
      const hero = document.querySelector("#hero") as HTMLElement;
      window.scrollTo(0, hero.offsetTop + Math.max(hero.offsetHeight - innerHeight, 450));
    });
    await expect.poll(() => fixOpacities(page)).toEqual(Array(rows).fill(1));
  });

  test(`${name}: reduced motion shows the finished pairs`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(viewport);
    await page.goto("/");
    expect(await fixOpacities(page)).toEqual(Array(rows).fill(1));
  });
}
