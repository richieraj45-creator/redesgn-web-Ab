// Puts readable page text into the built HTML, for visitors and crawlers that do
// not run JavaScript. The homepage text comes from the storefront template in
// public/index.html; every other page is rendered from the same React components
// the browser uses, so the two never drift apart.
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";

const EMPTY_ROOT = '<div id="root"></div>';

// Forms and menu buttons only work with JavaScript, so they are hidden without it.
// (An un-scripted form would also put the visitor's details into the page address.)
// The menu bar scrolls away too, for the same reason as on the homepage.
const APP_NOSCRIPT =
  "<noscript><style>#root form,.interior-navbar-burger,.interior-navbar-menu-trigger{display:none!important}" +
  ".interior-navbar{position:absolute!important}</style></noscript>";
const HOME_NOSCRIPT =
  '<noscript><link rel="stylesheet" href="/storefront.css"/><style>.reveal{opacity:1!important;transform:none!important}' +
  // Without the script the header never gets its scrolled background, so let it scroll away.
  ".sf-header{position:relative!important}" +
  ".sf-news,.sf-burger,.sf-menu-wrap,.sf-arrow,.sf-counter,.sf-quicklinks{display:none!important}</style></noscript>";

// Entrance animations start invisible. Show their content in the static copy.
const showAnimated = (html) =>
  html.replace(/ style="([^"]*)"/g, (attribute, style) => {
    const rules = style.split(";").filter(Boolean);
    if (!rules.some((rule) => rule === "opacity:0" || /^transform:translateY\(\d+%\)$/.test(rule))) return attribute;
    const kept = rules.filter((rule) => rule !== "opacity:0" && !rule.startsWith("transform:"));
    return kept.length ? ' style="' + kept.join(";") + '"' : "";
  });

const visibleText = (html) =>
  html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

const homeMarkup = (shell) => {
  const template = shell.match(/<template id="storefront-template">([\s\S]*?)<\/template>/);
  if (!template) throw new Error("prerender-body: storefront template not found");
  const splashStart = template[1].indexOf('<div class="splash" id="splash"');
  const splashEnd = template[1].indexOf('<div class="sf-announce"');
  if (splashStart < 0 || splashEnd < splashStart) throw new Error("prerender-body: splash screen markers not found");
  return template[1].slice(0, splashStart) + template[1].slice(splashEnd);
};

export async function createBodyRenderer(root, shell) {
  if (!shell.includes(EMPTY_ROOT)) throw new Error("prerender-body: empty #root not found in the built index.html");

  const tmp = mkdtempSync(join(tmpdir(), "ab-ssr-"));
  let renderRoute;
  try {
    const outfile = join(tmp, "server.cjs");
    await build({
      absWorkingDir: root,
      entryPoints: ["src/entry-server.jsx"],
      outfile,
      bundle: true,
      platform: "node",
      format: "cjs",
      jsx: "automatic",
      loader: { ".js": "jsx", ".css": "empty" },
      define: { "process.env.NODE_ENV": '"production"' },
      logLevel: "warning",
    });
    ({ renderRoute } = createRequire(import.meta.url)(outfile));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }

  // Returns `html` (the shell with its page head) with that route's text in #root.
  return (html, path) => {
    const isHome = path === "/";
    // Embedded maps are left out so they do not load twice for normal visitors.
    const markup = isHome
      ? homeMarkup(shell)
      : showAnimated(renderRoute(path)).replace(/<iframe\b[\s\S]*?<\/iframe>/g, "");
    if (visibleText(markup).length < 150) throw new Error("prerender-body: almost no text for " + path);

    let page = html
      .replace(EMPTY_ROOT, () => '<div id="root"><div data-prerender>' + markup + "</div></div>")
      .replace("</head>", () => (isHome ? HOME_NOSCRIPT : APP_NOSCRIPT) + "</head>");
    if (isHome) page = page.replace("<body>", '<body class="storefront">');
    return page;
  };
}
