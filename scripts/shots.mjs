// Screenshots for review. Needs `npm run dev` on :4321.
//   node scripts/shots.mjs <name> <width>x<height> [--full] [--rm] [--nojs] [--at=0,0.2,0.5] [--wait=ms]
// --at: scroll positions as fractions of the page's scroll height (one shot each, after the motion settles).
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const [name, size, ...flags] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const has = (f) => flags.includes(f);
const opt = (k, d) => flags.find((f) => f.startsWith(`--${k}=`))?.split("=")[1] ?? d;
const out = path.resolve(import.meta.dirname, "../.shots");
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const ctx = await browser.newContext({
  viewport: { width, height },
  deviceScaleFactor: width < 600 ? 2 : 1,
  isMobile: width < 600,
  hasTouch: width < 600,
  reducedMotion: has("--rm") ? "reduce" : "no-preference",
  javaScriptEnabled: !has("--nojs"),
});
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(process.env.SITE || "http://localhost:4321/", { waitUntil: "load" });
await page.waitForTimeout(Number(opt("wait", 3500)));
if (has("--full")) {
  await page.screenshot({ path: path.join(out, `${name}-full.png`), fullPage: true });
} else {
  const ats = opt("at", "0").split(",").map(Number);
  for (const a of ats) {
    await page.evaluate((a) => {
      const y = Math.round((document.documentElement.scrollHeight - innerHeight) * a);
      if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    }, a);
    await page.waitForTimeout(1400);
    await page.screenshot({ path: path.join(out, `${name}-${String(a).replace(".", "_")}.png`) });
  }
}
const ox = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
console.log(`${name}: overflow-x ${ox}px, errors ${errors.length}${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`);
await browser.close();
