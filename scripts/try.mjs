// Drives the page's interactions and screenshots them: node scripts/try.mjs [WxH]
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const [w, h] = (process.argv[2] || "1440x900").split("x").map(Number);
const out = new URL("../.shots/", import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: "pt-BR", permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(process.env.SITE || "http://localhost:4321/", { waitUntil: "load" });
await page.waitForTimeout(4500);
const shot = (n) => page.screenshot({ path: `${out}try${w}-${n}.png` });
const go = async (sel, off = 0) => {
  await page.evaluate(([s, o]) => { const y = document.querySelector(s).getBoundingClientRect().top + scrollY + o; window.__lenis ? window.__lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); }, [sel, off]);
  await page.waitForTimeout(1600);
};

// coupons: copy
await go("#cupons", 0);
await page.click('[data-copy="EXEMPLO60"]', { force: true });
await page.waitForTimeout(400);
console.log("toast:", await page.textContent("[data-toast]"), "| clipboard:", await page.evaluate(() => navigator.clipboard.readText()));
await shot("copy");

// promos: store flood + filter, then sort
await go("#promos", 0);
await page.waitForTimeout(1500);
await page.click('.stores [data-store="amazon"]');
await page.waitForTimeout(350);
await shot("amazon-mid");
await page.waitForTimeout(1300);
await shot("amazon");
console.log("visible deals:", await page.$$eval(".deal", (d) => d.filter((x) => getComputedStyle(x).display !== "none").length));
await page.click('[data-sort="off"]');
await page.click('.stores [data-store="all"]');
await page.waitForTimeout(1800);
await shot("off");
console.log("order:", await page.$$eval(".deal", (d) => d.map((x) => x.dataset.off).join(",")));

// the assistant plays by itself, presses "Criar alerta" and the alert lands
await go("#assistente", 260);
for (const t of [3000, 4000, 4000, 3000]) { await page.waitForTimeout(t); await shot(`chat-${t}-${Date.now() % 1000}`); }
console.log("chat bubbles:", await page.$$eval("[data-chat] > *", (b) => b.map((x) => x.textContent.slice(0, 40)).join(" | ")));
await page.click('[data-ask="today"]');
await page.waitForTimeout(4000);
await shot("chat-today");
console.log("errors:", errors.length, errors.slice(0, 3).join(" | "));
await browser.close();
