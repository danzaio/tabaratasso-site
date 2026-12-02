// Copies the third-party files the page ships (fonts, GSAP, Lenis) and makes the images from the app's own assets.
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

await copyFile(nm("@fontsource-variable/league-spartan/files/league-spartan-latin-wght-normal.woff2"), path.join(root, "fonts/league-spartan.woff2"));
await copyFile(nm("@fontsource-variable/antonio/files/antonio-latin-wght-normal.woff2"), path.join(root, "fonts/antonio.woff2"));
await copyFile(nm("@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2"), path.join(root, "fonts/outfit.woff2"));
await copyFile(nm("gsap/dist/gsap.min.js"), path.join(root, "vendor/gsap.min.js"));
await copyFile(nm("gsap/dist/ScrollTrigger.min.js"), path.join(root, "vendor/ScrollTrigger.min.js"));
await copyFile(nm("lenis/dist/lenis.min.js"), path.join(root, "vendor/lenis.min.js"));
await copyFile(nm("gsap/dist/Flip.min.js"), path.join(root, "vendor/Flip.min.js"));
await copyFile(nm("gsap/dist/SplitText.min.js"), path.join(root, "vendor/SplitText.min.js"));

// The assistant's photo (256 px in the app), drawn up to 136 px.
await sharp(img("nat.jpg")).resize(256).webp({ quality: 80 }).toFile(path.join(root, "img/nat-256.webp"));
// The coin: wordmark, the ribbon, the close's coin rain, favicons.
await sharp(img("icon.png")).resize(96).webp({ quality: 90 }).toFile(path.join(root, "img/coin-96.webp"));
await sharp(img("icon.png")).resize(320).webp({ quality: 88 }).toFile(path.join(root, "img/coin-320.webp"));
await sharp(img("icon.png")).resize(32).png().toFile(path.join(root, "favicon-32.png"));
await sharp(img("adaptive-icon.png")).resize(180).png().toFile(path.join(root, "apple-touch-icon.png"));
console.log("vendored fonts, gsap, lenis, images");
