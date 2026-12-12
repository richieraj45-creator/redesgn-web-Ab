# SEO setup and legacy URL map

## How page details reach search engines

- Page titles, descriptions, canonical URLs and social preview images are defined once in `src/seo/pageSeo.js`.
- After `craco build`, `scripts/prerender-seo.mjs` writes one HTML file per public page (for example `build/about/index.html`) with that page's own head tags and breadcrumb data, plus `build/404.html` and `build/sitemap.xml`.
- In the browser, `PageSEO` in `src/App.js` reads the same file so tags stay correct when visitors move between pages.
- To add a page: add it to `src/seo/pageSeo.js` (and its route to the `vercel.json` page list if it is a new top-level path). Collections and blog posts are picked up from `src/data` automatically.
- Unknown URLs return a real 404. Preview deployments on `*.vercel.app` send `noindex`.

## Legacy URLs (permanent redirects in `vercel.json`)

| Legacy path | New destination |
| --- | --- |
| `/about-us/` | `/about` |
| `/best-shopping-mall-in-assam/` | `/about` |
| `/blog/` | `/blogs` |
| `/winter-ethnic-wear-guide-askaran-binjraj/` | `/blogs/winter-ethnic-wear-guide-askaran-binjraj` |
| `/why-askaran-binjraj-is-one-of-the-best-shopping-malls-in-assam/` | `/blogs/why-askaran-binjraj-is-one-of-the-best-shopping-malls-in-assam` |
| `/why-askaran-binjraj-is-dhekiajulis-favourite-family-shopping-destination/` | `/blogs/why-askaran-binjraj-is-dhekiajulis-favourite-family-shopping-destination` |
| `/product-category/*`, `/product/*` and old department pages | Matching `/collections/...` page |

This is not a full inventory of the old WordPress site. Check Search Console's "Not found (404)" report after launch and add any old URLs that still get visits.
