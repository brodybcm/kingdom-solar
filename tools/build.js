'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const PARTIALS_DIR = path.join(SRC, 'partials');
const PAGES_DIR = path.join(SRC, 'pages');
const CITY_TEMPLATE_PATH = path.join(SRC, 'templates', 'city.html');

const CITIES = [
  { slug: 'valdosta-ga', city: 'Valdosta, GA' },
  { slug: 'macon-ga', city: 'Macon, GA' },
  { slug: 'savannah-ga', city: 'Savannah, GA' },
  { slug: 'albany-ga', city: 'Albany, GA' },
  { slug: 'columbus-ga', city: 'Columbus, GA' },
  { slug: 'warner-robins-ga', city: 'Warner Robins, GA' },
  { slug: 'columbus-oh', city: 'Columbus, OH' },
  { slug: 'cincinnati-oh', city: 'Cincinnati, OH' }
];

const CRUMB_LINKS = {
  About: 'about.html',
  Services: 'services.html',
  'Areas We Serve': 'areas.html'
};

function loadPartials() {
  const map = {};
  for (const file of fs.readdirSync(PARTIALS_DIR)) {
    if (!file.endsWith('.html')) continue;
    const name = path.basename(file, '.html');
    map[name] = fs.readFileSync(path.join(PARTIALS_DIR, file), 'utf8').replace(/\r\n/g, '\n');
  }
  return map;
}

function resolvePartials(html, partials, seen = new Set()) {
  return html.replace(/\{\{>\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (_, name) => {
    if (!Object.prototype.hasOwnProperty.call(partials, name)) {
      console.error(`Error: missing partial "{{> ${name}}}"`);
      process.exit(1);
    }
    if (seen.has(name)) {
      console.error(`Error: circular partial include "${name}"`);
      process.exit(1);
    }
    const nextSeen = new Set(seen);
    nextSeen.add(name);
    return resolvePartials(partials[name], partials, nextSeen);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderPageHero(hero) {
  if (!hero) return '';
  const bgImg = hero.image || 'assets/images/gallery-06.jpg';
  const crumbPart = hero.crumb && CRUMB_LINKS[hero.crumb]
    ? ` <span aria-hidden="true">/</span> <a href="${CRUMB_LINKS[hero.crumb]}">${escapeHtml(hero.crumb)}</a>`
    : hero.crumb
      ? ` <span aria-hidden="true">/</span> <span>${escapeHtml(hero.crumb)}</span>`
      : '';

  return [
    `    <section class="page-hero">`,
    `      <img src="${escapeHtml(bgImg)}" alt="" aria-hidden="true" width="1920" height="1080" class="page-hero-bg">`,
    `      <div class="page-hero-scrim" aria-hidden="true"></div>`,
    `      <div class="container page-hero-content">`,
    `        <nav class="breadcrumb" aria-label="Breadcrumb">`,
    `          <a href="index.html">Home</a>${crumbPart} <span aria-hidden="true">/</span> <span aria-current="page">${escapeHtml(hero.title)}</span>`,
    `        </nav>`,
    `        <h1>${escapeHtml(hero.title)}</h1>`,
    `      </div>`,
    `    </section>`
  ].join('\n') + '\n\n';
}

function applyActiveNav(headerHtml, outputFile, fallbackNav) {
  const targetEsc = outputFile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const hrefRegex = new RegExp(`(<a\\s+href="${targetEsc}")([^>]*>)`, 'g');

  // Mark matching links in nav with aria-current="page"
  let out = headerHtml.replace(hrefRegex, (match, pre, post) => {
    if (post.includes('aria-current=')) return match;
    return `${pre} aria-current="page"${post}`;
  });

  // Mark parent li.has-sub as is-active when any child link matches outputFile
  out = out.replace(/<li class="has-sub"([^>]*)>([\s\S]*?)<\/li>\s*(?=<\/ul>|<li|\n\s*<\/ul>)/g, (block) => {
    // Only process top-level has-sub blocks carefully by checking href inside block
    return block;
  });

  // Cleanly parse top-level li.has-sub blocks by data-nav attribute
  out = out.replace(/<li class="has-sub" data-nav="([^"]+)">([\s\S]*?)<\/ul>\s*<\/li>/g, (full, navKey, inner) => {
    const hasMatch = new RegExp(`href="${targetEsc}"`).test(inner);
    const shouldActivate = hasMatch || (fallbackNav && fallbackNav === navKey);
    if (!shouldActivate) return full;
    return `<li class="has-sub is-active" data-nav="${navKey}">${inner}</ul>\n          </li>`;
  });

  return out;
}

function applySidebarActive(html, outputFile) {
  const targetEsc = outputFile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return html.replace(
    new RegExp(`(<ul class="sidebar-nav">[\\s\\S]*?<a\\s+href="${targetEsc}")([^>]*>)`),
    (m, pre, post) => (post.includes('aria-current=') ? m : `${pre} aria-current="page"${post}`)
  );
}

function assemblePage(meta, bodyHtml, partials) {
  let head = partials.head || '';
  if (!head) {
    console.error('Error: missing src/partials/head.html');
    process.exit(1);
  }
  head = head
    .replace(/\{\{TITLE\}\}/g, escapeHtml(meta.title))
    .replace(/\{\{DESCRIPTION\}\}/g, escapeHtml(meta.description))
    .replace('{{JSONLD}}', meta.jsonld ? meta.jsonld.trimEnd() : '');

  let header = applyActiveNav(partials.header || '', meta.output, meta.nav);
  const pageHero = renderPageHero(meta.hero);
  const resolvedBody = applySidebarActive(resolvePartials(bodyHtml, partials), meta.output);
  const form = resolvePartials('{{> estimate-form}}', partials);
  const footer = resolvePartials('{{> footer}}', partials);

  const bodyAttrs = meta.preselect
    ? ` data-preselect="${escapeHtml(meta.preselect)}"`
    : '';

  const html = [
    `<!-- Generated by tools/build.js — edit files in src/ and run: node tools/build.js -->`,
    `<!DOCTYPE html>`,
    `<html lang="en">`,
    head.trimEnd(),
    `<body${bodyAttrs}>`,
    header.trimEnd(),
    ``,
    `  <main id="main">`,
    `${pageHero}${resolvedBody.trimEnd()}`,
    ``,
    form.trimEnd(),
    `  </main>`,
    ``,
    footer.trimEnd(),
    ``,
    `  <script src="script.js"></script>`,
    `</body>`,
    `</html>`,
    ``
  ].join('\n').replace(/\r\n/g, '\n');

  const outPath = path.join(ROOT, meta.output);
  fs.writeFileSync(outPath, html, 'utf8');
  return meta.output;
}

function parseFrontMatter(raw, filePath) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^<!--(\{[\s\S]*?\})-->\n?/);
  if (!match) {
    console.error(`Error: missing JSON front-matter on line 1 of ${filePath}`);
    process.exit(1);
  }
  let meta;
  try {
    meta = JSON.parse(match[1]);
  } catch (err) {
    console.error(`Error: invalid JSON front-matter in ${filePath}: ${err.message}`);
    process.exit(1);
  }
  if (!meta.output || !meta.title || !meta.description) {
    console.error(`Error: front-matter in ${filePath} must include output, title, description`);
    process.exit(1);
  }
  return { meta, body: normalized.slice(match[0].length) };
}

function main() {
  const partials = loadPartials();
  const written = [];

  const pageFiles = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith('.html')).sort();
  for (const file of pageFiles) {
    const fullPath = path.join(PAGES_DIR, file);
    const { meta, body } = parseFrontMatter(fs.readFileSync(fullPath, 'utf8'), fullPath);
    written.push(assemblePage(meta, body, partials));
  }

  if (!fs.existsSync(CITY_TEMPLATE_PATH)) {
    console.error(`Error: missing city template at ${CITY_TEMPLATE_PATH}`);
    process.exit(1);
  }
  const cityRaw = fs.readFileSync(CITY_TEMPLATE_PATH, 'utf8').replace(/\r\n/g, '\n');
  for (const { slug, city } of CITIES) {
    const cityHtml = cityRaw
      .replace(/\{\{CITY\}\}/g, city)
      .replace(/\{\{SLUG\}\}/g, slug);
    const meta = {
      output: `${slug}.html`,
      title: `Solar Company in ${city} | Kingdom Solar`,
      description: `Kingdom Solar provides roof-mount solar, ground-mount solar, pool solar, battery backup, and reroofing in ${city}. Call (229) 585-3112 for a free estimate.`,
      nav: 'areas',
      hero: {
        title: city,
        image: 'assets/images/gallery-06.jpg',
        crumb: 'Areas We Serve'
      }
    };
    written.push(assemblePage(meta, cityHtml, partials));
  }

  console.log(`Built ${written.length} files:`);
  for (const f of written) {
    console.log(`  - ${f}`);
  }
}

main();
