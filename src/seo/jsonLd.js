// Structured data for a single page. The sitewide Store and WebSite data
// lives in public/index.html; this adds breadcrumbs and article details.
import { SITE_ORIGIN, absoluteUrl, canonicalFor } from "./pageSeo";

const STORE_ID = SITE_ORIGIN + "/#store";

export const buildPageJsonLd = (page) => {
  if (!page) return null;
  const graph = [];
  const url = canonicalFor(page.path);

  if (page.breadcrumbs && page.breadcrumbs.length > 1) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": url + "#breadcrumb",
      itemListElement: page.breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: canonicalFor(crumb.path),
      })),
    });
  }

  if (page.type === "article" && page.article) {
    graph.push({
      "@type": "BlogPosting",
      "@id": url + "#article",
      mainEntityOfPage: url,
      headline: page.article.headline,
      description: page.description,
      image: absoluteUrl(page.image),
      articleSection: page.article.section,
      inLanguage: "en-IN",
      author: { "@id": STORE_ID },
      publisher: { "@id": STORE_ID },
    });
  }

  if (!graph.length) return null;
  return { "@context": "https://schema.org", "@graph": graph };
};
