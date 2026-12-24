import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base64 = (path) => readFileSync(join(root, path)).toString("base64");

// The output file name carries a version suffix: chat apps and social networks cache link
// previews by image URL, so a changed image only shows up once its URL changes too.
const OUT = "public/og-image-v5.png";
const WIDTH = 1200;
const HEIGHT = 630;

// Pairs copied from src/data/admin-pairs.ts; colours from :root in src/styles.css.
const PAIRS = [
  ["Booking scribbled on a sticky note", "In the calendar, with a reminder"],
  ["“Are you still open?” at 21:40", "Your hours sent back straight away"],
];
const LINE = `<svg viewBox="0 0 80 36" width="80"><path d="M2 10H30a8 8 0 0 1 8 8a8 8 0 0 0 8 8H78" fill="none" stroke="#6a35ff" stroke-width="3" stroke-linecap="round"/></svg>`;

const html = `<!doctype html>
<style>
  @font-face {
    font-family: Archivo;
    src: url(data:font/woff2;base64,${base64("node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2")});
    font-weight: 100 900;
    font-stretch: 62% 125%;
  }
  * { margin: 0; box-sizing: border-box; }
  body { width: ${WIDTH}px; height: ${HEIGHT}px; background: #fff; color: #0b0a12; font: 400 27px Archivo; }
  header { display: flex; align-items: center; gap: 22px; height: 118px; padding: 0 64px; background: #000; }
  header img:first-child { height: 66px; }
  header img:last-child { height: 34px; }
  h1 { padding: 52px 64px 40px; font-size: 112px; font-weight: 850; font-stretch: 125%; line-height: 1; letter-spacing: -0.02em; }
  p { display: grid; grid-template-columns: 1fr 80px 1fr; gap: 24px; align-items: center; height: 84px; margin: 0 64px; border-top: 1px solid #d9d9e0; }
  b { color: #6a35ff; font-weight: 700; }
</style>
<header>
  <img src="data:image/webp;base64,${base64("src/assets/solupair-logo-mark.webp")}" />
  <img src="data:image/png;base64,${base64("src/assets/solupair-wordmark.png")}" />
</header>
<h1>Less admin.<br />More business.</h1>
${PAIRS.map(([problem, fix]) => `<p><span>${problem}</span>${LINE}<b>${fix}</b></p>`).join("")}`;

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
writeFileSync(join(root, OUT), await page.screenshot({ type: "png" }));
await browser.close();

console.log(`Wrote ${OUT} (${WIDTH}x${HEIGHT})`);
