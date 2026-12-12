// Single source of truth for page titles, descriptions and canonical URLs.
// Used in the browser by App.js and at build time by scripts/prerender-seo.mjs,
// so keep this file free of JSX and of "@/" imports.
import { CATEGORIES } from "../data/siteData";
import { BLOG_POSTS } from "../data/blogPosts";

export const SITE_ORIGIN = "https://askaranbinjraj.com";
export const SITE_NAME = "Askaran Binjraj";
export const DEFAULT_OG_IMAGE = "/assets/og-askaran-binjraj.jpg";

const makeDescription = (value) => {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= 155) return clean;
  return clean.slice(0, 152).replace(/\s+\S*$/, "") + "...";
};

export const normalizePath = (pathname) => {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "") || "/";
};

const HOME = { name: "Home", path: "/" };

const POLICIES = {
  "/exchange-policy": { title: "Exchange Policy | Askaran Binjraj", description: "Review the exchange policy for products purchased at Askaran Binjraj Shopping Mall in Dhekiajuli, Assam.", crumb: "Exchange Policy" },
  "/shipping-policy": { title: "Shipping Policy | Askaran Binjraj", description: "Review the shipping policy and delivery information for Askaran Binjraj online orders.", crumb: "Shipping Policy" },
  "/terms-conditions": { title: "Terms & Conditions | Askaran Binjraj", description: "Read the terms and conditions for using the Askaran Binjraj website and online services.", crumb: "Terms & Conditions" },
  "/disclaimer": { title: "Disclaimer | Askaran Binjraj", description: "Read the website and product information disclaimer for Askaran Binjraj.", crumb: "Disclaimer" },
};

const SIMPLE_PAGES = {
  "/collections": { title: "Clothing, Travel & Home Collections | Askaran Binjraj", description: "Browse clothing, traditional wear, footwear, travel, home and family essentials at Askaran Binjraj in Dhekiajuli, Assam. Find your next favourite in store or online.", crumb: "Collections" },
  "/about": { title: "Our Story | Askaran Binjraj, Dhekiajuli", description: "Discover Askaran Binjraj’s family retail story since 1880, six generations, and a shopping destination for fashion, heritage and everyday needs in Dhekiajuli, Assam.", crumb: "About Us" },
  "/careers": { title: "Careers | Askaran Binjraj, Dhekiajuli", description: "Explore retail, digital, people, finance, inventory and buying career opportunities at Askaran Binjraj in Dhekiajuli, Assam.", crumb: "Careers" },
  "/contact": { title: "Visit & Contact | Askaran Binjraj, Dhekiajuli", description: "Plan a visit to Askaran Binjraj Shopping Mall at NH-15, Ward No. 7, Dhekiajuli, Sonitpur, Assam. Open daily from 10:00 AM to 10:00 PM.", crumb: "Contact" },
  "/cultures-events": { title: "Culture & Events | Askaran Binjraj, Assam", description: "Discover culture, celebrations and community events at Askaran Binjraj in Dhekiajuli, Assam.", crumb: "Culture & Events" },
  "/blogs": { title: "Style Guides & Stories | Askaran Binjraj", description: "Read style guides, heritage stories and family shopping inspiration from Askaran Binjraj in Dhekiajuli, Assam.", crumb: "Blogs" },
  ...POLICIES,
};

// Returns null for any path that is not a public, indexable page.
export const getPageSEO = (pathname) => {
  const path = normalizePath(pathname);

  if (path === "/") {
    return {
      path,
      title: "Shopping Mall in Dhekiajuli, Assam | Askaran Binjraj",
      description: "Explore fashion, Assam silk, sarees, footwear, beauty, travel and home essentials at Askaran Binjraj in Dhekiajuli, Assam. Visit us or shop online.",
      image: DEFAULT_OG_IMAGE,
      type: "website",
      breadcrumbs: [],
    };
  }

  if (SIMPLE_PAGES[path]) {
    const page = SIMPLE_PAGES[path];
    return {
      path,
      title: page.title,
      description: page.description,
      image: page.image || DEFAULT_OG_IMAGE,
      type: "website",
      breadcrumbs: [HOME, { name: page.crumb, path }],
    };
  }

  if (path.startsWith("/collections/")) {
    const slug = path.slice("/collections/".length);
    const category = CATEGORIES.find((item) => item.slug === slug);
    if (!category) return null;
    const categoryName = category.slug === "womens" ? "Women’s Fashion" : category.slug === "mens" ? "Men’s Clothing" : category.name;
    return {
      path,
      title: categoryName + " in Dhekiajuli, Assam | Askaran Binjraj",
      description: makeDescription((category.intro?.[0] || "Explore the " + categoryName + " collection.") + " Visit Askaran Binjraj in Dhekiajuli, Assam."),
      image: category.heroImage || category.image || DEFAULT_OG_IMAGE,
      type: "website",
      breadcrumbs: [HOME, { name: "Collections", path: "/collections" }, { name: category.name, path }],
    };
  }

  if (path.startsWith("/blogs/")) {
    const slug = path.slice("/blogs/".length);
    const post = BLOG_POSTS.find((item) => item.slug === slug);
    if (!post) return null;
    return {
      path,
      title: post.title + " | Askaran Binjraj",
      description: makeDescription(post.excerpt),
      image: post.image || DEFAULT_OG_IMAGE,
      imageAlt: post.imageAlt,
      type: "article",
      article: { headline: post.title, section: post.category },
      breadcrumbs: [HOME, { name: "Blogs", path: "/blogs" }, { name: post.title, path }],
    };
  }

  return null;
};

// Every public, indexable path. Used to prerender page heads at build time.
export const listPublicPaths = () => [
  "/",
  ...Object.keys(SIMPLE_PAGES),
  ...CATEGORIES.map((category) => "/collections/" + category.slug),
  ...BLOG_POSTS.map((post) => "/blogs/" + post.slug),
];

export const absoluteUrl = (value) => (/^https?:\/\//i.test(value) ? value : SITE_ORIGIN + value);

export const canonicalFor = (path) => SITE_ORIGIN + (path === "/" ? "/" : path);

// Old WordPress blog URLs that sat at the site root.
export const LEGACY_BLOG_SLUGS = BLOG_POSTS.map((post) => post.legacySlug).filter(Boolean);

