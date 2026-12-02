// Records a walkthrough of the page: node scripts/video.mjs <WxH> <out.webm>  (needs `npm run dev` on :4321)
// It scrolls the way a visitor would, stops on each section, taps a store and a sort, and lets the chat run.
import { chromium } from "playwright";
import { rename, mkdir } from "node:fs/promises";
import path from "node:path";

const [size = "1280x800", out = ".shots/walk.webm"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const dir = path.resolve(path.dirname(out), "rec");
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: w, height: h }, recordVideo: { dir, size: { width: w, height: h } }, locale: "pt-BR", permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
await page.goto(process.env.SITE || "http://localhost:4321/", { waitUntil: "load" });
await page.waitForTimeout(5200);

// scroll to y over ms, through Lenis so ScrollTrigger sees every frame
const glide = async (to, ms) => {
  await page.evaluate(([t, d]) => new Promise((done) => {
    const y = typeof t === "number" ? t : document.querySelector(t).getBoundingClientRect().top + scrollY;
    window.__lenis.scrollTo(y, { duration: d / 1000, easing: (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2), onComplete: done });
  }), [to, ms]);
  await page.waitForTimeout(250);
};
const top = (sel, off = 0) => page.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top + scrollY + o, [sel, off]);

await glide(await top("#cupons", -h * 0.1), 3500);              // the hero holds while the app swallows the groups
await page.waitForTimeout(800);
await glide(await top("#promos", -h * 0.15), 7000);             // the coupon reel runs sideways, the dud drops
await page.click('[data-copy="EXEMPLO20"]', { force: true, timeout: 2000 }).catch(() => {});
await page.waitForTimeout(1200);
await glide(await top("#promos"), 1500);
await page.waitForTimeout(1800);
await glide(await top(".shelf", -h * 0.25), 1600);
await page.waitForTimeout(2200);
await page.click('.stores [data-store="ml"]');
await page.waitForTimeout(1800);
await page.click('[data-sort="off"]');
await page.waitForTimeout(1600);
await page.click('.stores [data-store="all"]');
await page.waitForTimeout(1800);
await glide(await top("#assistente", h * 0.18), 2500);
await page.waitForTimeout(14000);                               // the chat asks, creates the alert, the push lands
await glide(await top("#grupos", w < 700 ? 0 : -h * 0.05), 2500);
await page.waitForTimeout(3200);
await glide(await top(".close"), 2500);
await page.waitForTimeout(3500);
await glide(999999, 1500);
await page.waitForTimeout(1200);

const video = page.video();
await ctx.close();
await rename(await video.path(), out);
await browser.close();
console.log(out);
