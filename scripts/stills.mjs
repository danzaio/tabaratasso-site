// Renders img/og.jpg, the 1200x630 link preview: a real render of the hero after its entrance. Needs `npm run dev` on :4321.
//   node scripts/stills.mjs
import { chromium } from "playwright";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
await page.goto(process.env.SITE || "http://localhost:4321/");
await page.waitForTimeout(6000);
await page.addStyleTag({ content: ".btn--nav, .dock, .progress, .hero__lede, .hero__act, .storm__cap { display: none !important } .hero { min-height: 630px; padding-block: 0 }" });
await page.waitForTimeout(300);
const png = await page.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } });
await sharp(png).resize(1200, 630).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(root, "img/og.jpg"));
console.log("img/og.jpg");
await browser.close();
