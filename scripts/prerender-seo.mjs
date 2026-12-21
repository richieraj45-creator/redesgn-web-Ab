// Runs after `craco build`. Writes one HTML file per public page with that
// page's own title, description, canonical URL, social tags and structured
// data, so search engines and link previews see the right details before
// any JavaScript runs. Also writes each page's text into the body (see
// prerender-body.mjs), 404.html and a fresh sitemap.xml.
//
// The page data lives in src/ as browser ES modules,
// so they are copied to a temporary folder as .mjs files and imported from there.
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createBodyRenderer } from "./prerender-body.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const buildDir = resolve(process.argv[2] || join(root, "build"));
const shellPath = join(buildDir, "index.html");

if (!existsSync(shellPath)) {
  console.error("prerender-seo: " + shellPath + " not found. Run the build first.");
  process.exit(1);
}

// Copy the data modules into a temp folder as .mjs with relative imports fixed.
const modules = {
  "siteData.mjs": "src/data/siteData.js",
  "blogPosts.mjs": "src/data/blogPosts.js",
  "pageSeo.mjs": "src/seo/pageSeo.js",
  "jsonLd.mjs": "src/seo/jsonLd.js",
};
const tmp = mkdtempSync(join(tmpdir(), "ab-seo-"));
let seo;
let jsonLd;
try {
  for (const [target, source] of Object.entries(modules)) {
    const code = readFileSync(join(root, source), "utf8")
      .replace(/from\s+["']\.\.\/data\/siteData["']/g, 'from "./siteData.mjs"')
      .replace(/from\s+["']\.\.\/data\/blogPosts["']/g, 'from "./blogPosts.mjs"')
      .replace(/from\s+["']\.\/pageSeo["']/g, 'from "./pageSeo.mjs"');
    writeFileSync(join(tmp, target), code);
  }
  seo = await import(pathToFileURL(join(tmp, "pageSeo.mjs")).href);
  jsonLd = await import(pathToFileURL(join(tmp, "jsonLd.mjs")).href);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

const escapeAttr = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeText = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const safeJson = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

// Tags this script owns. They are removed from the shell and written fresh.
const MANAGED = [
  /<title>[\s\S]*?<\/title>/gi,
  /<meta\b[^>]*\bname="(?:description|robots|twitter:[^"]*)"[^>]*>/gi,
  /<meta\b[^>]*\bproperty="og:[^"]*"[^>]*>/gi,
  /<link\b[^>]*\brel="canonical"[^>]*>/gi,
  /<script\b[^>]*\bid="page-jsonld"[^>]*>[\s\S]*?<\/script>/gi,
];

const shell = readFileSync(shellPath, "utf8");
const strip = (html) => MANAGED.reduce((out, pattern) => out.replace(pattern, ""), html);
const baseShell = strip(shell);

if (!baseShell.includes("</head>")) {
  console.error("prerender-seo: no </head> in the built index.html");
  process.exit(1);
}

const headFor = (page) => {
  const url = seo.canonicalFor(page.path);
  const image = seo.absoluteUrl(page.image);
  const tags = [
    "<title>" + escapeText(page.title) + "</title>",
    '<meta name="description" content="' + escapeAttr(page.description) + '"/>',
    '<meta name="robots" content="index, follow, max-image-preview:large"/>',
    '<link rel="canonical" href="' + escapeAttr(url) + '"/>',
    '<meta property="og:type" content="' + escapeAttr(page.type) + '"/>',
    '<meta property="og:site_name" content="' + escapeAttr(seo.SITE_NAME) + '"/>',
    '<meta property="og:locale" content="en_IN"/>',
    '<meta property="og:title" content="' + escapeAttr(page.title) + '"/>',
    '<meta property="og:description" content="' + escapeAttr(page.description) + '"/>',
    '<meta property="og:url" content="' + escapeAttr(url) + '"/>',
    '<meta property="og:image" content="' + escapeAttr(image) + '"/>',
    page.image === seo.DEFAULT_OG_IMAGE
      ? '<meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/>' +
        '<meta property="og:image:alt" content="Askaran Binjraj Shopping Mall in Dhekiajuli, Assam"/>'
      : page.imageAlt
        ? '<meta property="og:image:alt" content="' + escapeAttr(page.imageAlt) + '"/>'
        : "",
    '<meta name="twitter:card" content="summary_large_image"/>',
    '<meta name="twitter:title" content="' + escapeAttr(page.title) + '"/>',
    '<meta name="twitter:description" content="' + escapeAttr(page.description) + '"/>',
    '<meta name="twitter:image" content="' + escapeAttr(image) + '"/>',
  ];
  const data = jsonLd.buildPageJsonLd(page);
  if (data) tags.push('<script type="application/ld+json" id="page-jsonld">' + safeJson(data) + "</script>");
  return tags.filter(Boolean).join("");
};

const withHead = (head) => baseShell.replace("</head>", () => head + "</head>");
const withBody = await createBodyRenderer(root, baseShell);

// The admin pages need the plain app shell, without the homepage's own text.
writeFileSync(
  join(buildDir, "app.html"),
  baseShell.replace("</head>", () => '<title>Admin | Askaran Binjraj</title><meta name="robots" content="noindex, nofollow"/></head>')
);

const paths = seo.listPublicPaths();
const seen = new Set();
for (const path of paths) {
  if (seen.has(path)) throw new Error("prerender-seo: duplicate path " + path);
  seen.add(path);
  const page = seo.getPageSEO(path);
  if (!page) throw new Error("prerender-seo: no SEO data for " + path);
  const outFile = path === "/" ? shellPath : join(buildDir, path.slice(1), "index.html");
  mkdirSync(dirname(outFile), { recursive: true });
  let html = withBody(withHead(headFor(page)), path);
  // The homepage runs on its own small script (storefront.js), so phones
  // do not need to download the app bundle there.
  if (path === "/") {
    const slim = html.replace(/<script defer="defer" src="\/static\/js\/main\.[^"]+\.js"><\/script>/, "");
    if (slim === html) throw new Error("prerender-seo: app bundle tag not found on the homepage");
    // Start the homepage style and splash logo alongside the other files.
    html = slim.replace(
      "</head>",
      () =>
        '<link rel="preload" as="style" href="/storefront.css"/>' +
        '<link rel="preload" as="image" href="/assets/hero-womens.jpg" fetchpriority="high"/>' +
        '<link rel="preload" as="image" href="/assets/logo-stacked-transparent.webp" fetchpriority="high"/></head>'
    );
  }
  writeFileSync(outFile, html);
}

// A real "not found" page, served with a 404 status by vercel.json.
writeFileSync(
  join(buildDir, "404.html"),
  withBody(
    withHead('<title>Page not found | Askaran Binjraj</title><meta name="robots" content="noindex, nofollow"/>'),
    "/page-not-found"
  )
);

// Sitemap generated from the same list, so it never drifts from the routes.
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  paths.map((path) => "  <url><loc>" + escapeText(seo.canonicalFor(path)) + "</loc></url>").join("\n") +
  "\n</urlset>\n";
writeFileSync(join(buildDir, "sitemap.xml"), sitemap);

console.log("prerender-seo: wrote " + paths.length + " pages, 404.html and sitemap.xml");
