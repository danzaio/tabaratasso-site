// Real app screens from the mock web build (privacy-play apps/app/dist-mock, fake API), for the landing.
//   node scripts/appshots.mjs <dist-mock dir> <server.mjs>
// Writes img/app/<name>.webp at 390x844 CSS px, DPR 3. Mock data only: every screen is an example.
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [dist, server] = process.argv.slice(2);
const PORT = 4317;
const out = path.resolve(import.meta.dirname, "../img/app");
await mkdir(out, { recursive: true });

const id = (scope, n) => `00000000-0000-4000-8000-${(scope * 1_000_000 + n).toString(16).padStart(12, "0")}`;
const C = { official: id(2, 1), nat: id(2, 3), churrasco: id(2, 4) };
const ONLY = process.env.ONLY; const SCREENS0 = [
  ["chat-nat", `/conversa/${C.nat}`, '[data-testid^="nat-like-"]'],
  ["cupons", "/cupons", '[data-testid^="coupon-0"]'],
  ["promos", "/promos", '[data-testid^="promo-0"]'],
  ["alertas", "/alertas", '[data-testid="alert-query"]'],
  ["chat-grupo", `/conversa/${C.churrasco}`, '[data-testid^="message-"]'],
  ["grupo-info", `/conversa/${C.churrasco}/info`, '[data-testid="list-add-input"]'],
  ["conversas", "/conversas", '[data-testid^="conversation-0"]'],
  ["canal", `/conversa/${C.official}`, '[data-testid="channel-post"]'],
];

const SCREENS = ONLY ? SCREENS0.filter(s => s[0] === ONLY) : SCREENS0;
const srv = spawn(process.execPath, [server, dist, String(PORT)], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 1500));
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    colorScheme: "light",
  });
  await ctx.addInitScript((u) => localStorage.setItem("tb.mock.session", u), id(1, 1));
  const page = await ctx.newPage();
  for (const [name, route, ready] of SCREENS) {
    try {
      await page.goto(`http://localhost:${PORT}${route}`);
      await page.locator("html[data-app-ready]").waitFor({ state: "attached", timeout: 20000 });
      await page.locator(ready).first().waitFor({ timeout: 20000 });
      await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(900);
      const png = await page.screenshot({ animations: "disabled", caret: "hide" });
      await sharp(png).webp({ quality: 86 }).toFile(path.join(out, `${name}.webp`));
      console.log("ok", name);
    } catch (e) {
      console.log("FAIL", name, e.message.split("\n")[0]);
    }
  }
} finally {
  await browser.close();
  srv.kill();
}
