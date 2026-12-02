// Copies the third-party files the page ships (fonts, GSAP) and makes the images from the app's own assets.
//   npm run vendor            (needs the app export at APP_SRC, default ~/.planning/tbr-main-src)
import { copyFile, mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const nm = (p) => path.join(root, "node_modules", p);
const app = process.env.APP_SRC || path.join(homedir(), ".planning/tbr-main-src");
const img = (f) => path.join(app, "apps/app/assets/images", f);

await Promise.all(["fonts", "vendor", "img"].map((d) => mkdir(path.join(root, d), { recursive: true })));

await copyFile(nm("@fontsource-variable/funnel-display/files/funnel-display-latin-wght-normal.woff2"), path.join(root, "fonts/funnel-display.woff2"));
await copyFile(nm("@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2"), path.join(root, "fonts/outfit.woff2"));
await copyFile(nm("gsap/dist/gsap.min.js"), path.join(root, "vendor/gsap.min.js"));
await copyFile(nm("gsap/dist/ScrollTrigger.min.js"), path.join(root, "vendor/ScrollTrigger.min.js"));

// Nat's photo (256 px in the app) at the sizes the page draws: 40 px avatar and 72 px in the hero, both at 2x.
await sharp(img("nat.jpg")).resize(144).webp({ quality: 78 }).toFile(path.join(root, "img/nat.webp"));
// The coin: nav mark, the close's spinning coin, favicons.
await sharp(img("icon.png")).resize(96).webp({ quality: 90 }).toFile(path.join(root, "img/coin-96.webp"));
await sharp(img("icon.png")).resize(320).webp({ quality: 88 }).toFile(path.join(root, "img/coin-320.webp"));
await sharp(img("icon.png")).resize(32).png().toFile(path.join(root, "favicon-32.png"));
await sharp(img("adaptive-icon.png")).resize(180).png().toFile(path.join(root, "apple-touch-icon.png"));
console.log("vendored fonts, gsap, images");
