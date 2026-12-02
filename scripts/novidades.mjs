// Builds the "Novidades" (patch notes) pages from their content files.
//   node scripts/novidades.mjs          writes novidades/index.html (and one page per extra language file)
//   node scripts/novidades.mjs --check  exits 1 if a page is not up to date with its content file
// Content: novidades/novidades.<lang>.json. pt-BR is the main page (novidades/index.html); another language,
// for example novidades/novidades.en.json, goes to novidades/<lang>/index.html with its own labels.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'novidades');
const SITE = 'https://danzaio.github.io/tabaratasso-site/';
const GROUPS = ['novo', 'melhorias', 'correcoes'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function longDate(iso, lang) {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`data inválida: ${iso}`);
  const text = d.toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return lang === 'pt-BR' && d.getUTCDate() === 1 ? text.replace(/^1 /, '1º ') : text;
}

function groups(entry, labels) {
  return GROUPS.filter((g) => entry[g]?.length).map((g) => `
      <section class="nv-group nv-group--${g}">
        <h3 class="nv-tag">${esc(labels[g])}</h3>
        <ul>${entry[g].map((it) => {
          if (!it.t || !it.src) throw new Error(`item sem texto ou sem fonte: ${JSON.stringify(it)}`);
          return `\n          <li>${esc(it.t)}</li>`;
        }).join('')}
        </ul>
      </section>`).join('');
}

function render(c, depth) {
  const up = '../'.repeat(depth);
  const L = c.labels;
  let last = '9999-99-99';
  const releases = c.releases.map((r) => {
    if (!(r.date < last)) throw new Error(`versões fora de ordem (a mais nova em cima): ${r.date}`);
    last = r.date;
    const when = longDate(r.date, c.lang);
    return `
    <article class="nv-release" id="v-${esc(r.date)}">
      <header class="nv-when">
        <h2><time datetime="${esc(r.date)}">${esc(when)}</time></h2>
        <p class="nv-version">${esc(L.version)} ${esc(r.version)}</p>${r.title ? `\n        <p class="nv-title">${esc(r.title)}</p>` : ''}
      </header>
      <div class="nv-body">${groups(r, L)}
      </div>
    </article>`;
  }).join('');
  const next = c.next && GROUPS.some((g) => c.next[g]?.length) ? `
    <article class="nv-release nv-release--next" id="proxima">
      <header class="nv-when">
        <h2>${esc(L.next)}</h2>
        <p class="nv-version">${esc(L.nextNote)}</p>
      </header>
      <div class="nv-body">${groups(c.next, L)}
      </div>
    </article>` : '';
  return `<!doctype html>
<html lang="${esc(c.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.description)}">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#FFC20E" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#111B21" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:locale" content="${esc(c.lang.replace('-', '_'))}">
<meta property="og:site_name" content="táBaratasso">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.description)}">
<meta property="og:url" content="${esc(SITE + c.path)}">
<meta property="og:image" content="${SITE}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<link rel="icon" type="image/png" sizes="32x32" href="${up}../favicon-32.png">
<link rel="apple-touch-icon" href="${up}../apple-touch-icon.png">
<link rel="preload" href="${up}../fonts/league-spartan.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${up}../fonts/outfit.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}../css/tokens.css">
<link rel="stylesheet" href="${up}novidades.css">
</head>
<body>
<!-- gerado por scripts/novidades.mjs a partir de novidades/novidades.${esc(c.lang)}.json; edite o JSON, não este arquivo -->
<header class="nv-top">
  <div class="nv-wrap">
    <p class="nv-brand"><img src="${up}../img/coin-96.webp" width="40" height="40" alt="">táBaratasso</p>
    <h1>${esc(c.title)}</h1>
    <p class="nv-intro">${esc(L.intro)}</p>
  </div>
</header>
<main class="nv-wrap nv-list">${next}${releases}
</main>
<footer class="nv-wrap nv-foot">
  <p>${esc(L.footer)}</p>
</footer>
</body>
</html>
`;
}

const check = process.argv.includes('--check');
let stale = 0;
for (const f of readdirSync(dir).filter((n) => /^novidades\.[A-Za-z-]+\.json$/.test(n)).sort()) {
  const c = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const main = c.lang === 'pt-BR';
  const out = main ? join(dir, 'index.html') : join(dir, c.lang.toLowerCase(), 'index.html');
  const html = render(c, main ? 0 : 1);
  // a Windows checkout may turn the page into CRLF; only the content counts
  const now = existsSync(out) ? readFileSync(out, 'utf8').replace(/\r\n/g, '\n') : '';
  if (check) {
    if (now !== html) { stale += 1; console.error(`desatualizado: ${out} (rode node scripts/novidades.mjs)`); }
  } else {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, html);
    console.log(`${out}: ${c.releases.length} versões`);
  }
}
process.exit(stale ? 1 : 0);
