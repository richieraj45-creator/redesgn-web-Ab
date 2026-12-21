// Single source of truth for page titles, descriptions and canonical URLs.
// Used in the browser by App.js and at build time by scripts/prerender-seo.mjs,
// so keep this file free of JSX and of "@/" imports.
import { CATEGORIES } from "../data/siteData";
import { BLOG_POSTS } from "../data/blogPosts";

export const SITE_ORIGIN = "https://askaranbinjraj.com";
export const SITE_NAME = "Askaran Binjraj";
export const DEFAULT_OG_IMAGE = "/assets/og-askaran-binjraj.jpg";
export const HOME_DESCRIPTION = "Askaran Binjraj, a family shopping mall in Dhekiajuli, Sonitpur since 1880: fashion, Assam silk and sarees, footwear, beauty, travel and home essentials.";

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

// Titles and descriptions written from each department's own content.
// Keep titles near 60 characters and descriptions at 155 or fewer.
// Shorter search titles for blog posts whose headlines run long.
const BLOG_SEO_TITLES = {
  "magh-bihu-shopping-in-dhekiajuli": "Magh Bihu Shopping in Dhekiajuli | Askaran Binjraj",
  "winter-ethnic-wear-guide-askaran-binjraj": "Winter Ethnic Wear Guide | Askaran Binjraj, Dhekiajuli",
  "why-askaran-binjraj-is-one-of-the-best-shopping-malls-in-assam": "Why Askaran Binjraj Is One of Assam’s Best Shopping Malls",
  "why-askaran-binjraj-is-dhekiajulis-favourite-family-shopping-destination": "Dhekiajuli’s Favourite Family Shopping Mall | Askaran Binjraj",
};

const CATEGORY_SEO = {
  sarees: ["Banarasi & Assam Silk Sarees in Dhekiajuli | Askaran Binjraj", "Banarasi, pure silk, Assam silk, South silk, Tant and wedding sarees, plus Mekhela Chador, on the 3rd floor of Askaran Binjraj in Dhekiajuli, Assam."],
  womens: ["Women’s Clothing in Dhekiajuli, Assam | Askaran Binjraj", "Kurtis, kurta sets, party wear, tops, denim, palazzos, loungewear, activewear and handbags for women at Askaran Binjraj in Dhekiajuli, Sonitpur, Assam."],
  mens: ["Men’s Clothing Store in Dhekiajuli, Assam | Askaran Binjraj", "Shirts, T-shirts, denims, suits, blazers and festive ethnic wear for men on the 1st floor of Askaran Binjraj in Dhekiajuli, Sonitpur, Assam."],
  girls: ["Girls’ Clothing & Party Frocks in Dhekiajuli | Askaran Binjraj", "Party frocks, gowns, festive ethnic wear, tops, tees and shirts for girls up to 16 years at the Kids Wear Studio of Askaran Binjraj, Dhekiajuli, Assam."],
  boys: ["Boys’ Clothing & Kurta Sets in Dhekiajuli | Askaran Binjraj", "Shirts, polos, T-shirts, jeans, trousers, shorts and festive kurta sets for boys up to 16 years at the Kids Wear Studio of Askaran Binjraj, Dhekiajuli, Assam."],
  infants: ["Baby Clothes & Newborn Care in Dhekiajuli | Askaran Binjraj", "Infant sets, clothing, toiletries and baby care from Johnson & Johnson, Mee Mee, Chicco and Himalaya on the 1st and 2nd floors of Askaran Binjraj, Dhekiajuli."],
  lehengas: ["Bridal & Party Lehengas in Dhekiajuli, Assam | Askaran Binjraj", "Velvet bridal, Banarasi silk, organza, chikankari, gota patti and sangeet lehengas for weddings and festive days in the Bridal Suite at Askaran Binjraj."],
  "traditional-wear": ["Mekhela Chador & Ethnic Wear, Dhekiajuli | Askaran Binjraj", "Assamese Mekhela Chador, Bodo Dokhna, silk sarees, salwar suits, Anarkalis, abayas and men’s dhoti, kurta and gamosa at Askaran Binjraj in Dhekiajuli, Assam."],
  footwear: ["Family Footwear Store in Dhekiajuli, Assam | Askaran Binjraj", "Everyday, party and festive footwear for men, women, boys, girls and infants, all on the 4th floor of Askaran Binjraj in Dhekiajuli, Sonitpur, Assam."],
  "furnishing-decor": ["Home Furnishing & Decor in Dhekiajuli, Assam | Askaran Binjraj", "Bedsheets, curtains, blankets, quilts, towels, cushions and rugs for your home, on the 1st floor of Askaran Binjraj in Dhekiajuli, Sonitpur, Assam."],
  "travel-gear": ["Suitcases, Bags & Travel Gear in Dhekiajuli | Askaran Binjraj", "Suitcases, duffle bags, rucksacks, laptop bags and travel accessories for holidays, commutes and weekends on the 4th floor of Askaran Binjraj, Dhekiajuli."],
  "home-improvements": ["Crockery, Kitchen & Home Needs in Dhekiajuli | Askaran Binjraj", "Crockery, steelware, glassware, kitchen appliances, cleaning and bathroom accessories on the 4th floor of Askaran Binjraj in Dhekiajuli, Sonitpur, Assam."],
  "toys-school": ["Toys, Board Games & School Bags in Dhekiajuli | Askaran Binjraj", "Board games, puzzles, school bags, art supplies, stationery, lunch boxes and bottles on the 4th floor of Askaran Binjraj in Dhekiajuli, Assam."],
  "jewellery-lifestyle": ["Jewellery, Watches & Accessories, Dhekiajuli | Askaran Binjraj", "Wedding, festive and party jewellery and handbags on the 3rd floor, watches, sunglasses and belts on the ground floor, at Askaran Binjraj, Dhekiajuli."],
};


const POLICIES = {
  "/exchange-policy": { title: "Exchange Policy | Askaran Binjraj", description: "Review the exchange policy for products purchased at Askaran Binjraj Shopping Mall in Dhekiajuli, Assam.", crumb: "Exchange Policy" },
  "/shipping-policy": { title: "Shipping Policy | Askaran Binjraj", description: "Review the shipping policy and delivery information for Askaran Binjraj online orders.", crumb: "Shipping Policy" },
  "/terms-conditions": { title: "Terms & Conditions | Askaran Binjraj", description: "Read the terms and conditions for using the Askaran Binjraj website and online services.", crumb: "Terms & Conditions" },
  "/disclaimer": { title: "Disclaimer | Askaran Binjraj", description: "Read the website and product information disclaimer for Askaran Binjraj.", crumb: "Disclaimer" },
};

const SIMPLE_PAGES = {
  "/collections": { title: "All Departments & Collections | Askaran Binjraj, Dhekiajuli", description: "Sarees, women’s, men’s and kids’ wear, lehengas, footwear, home, travel, toys and jewellery: 14 departments across four floors at Askaran Binjraj, Dhekiajuli.", crumb: "Collections" },
  "/about": { title: "About Us: Family Shopping Mall Since 1880 | Askaran Binjraj", description: "Six generations of family retail in Dhekiajuli since 1880. Read our story, explore our four floors and visit Chatar Patar, our vegetarian food stop.", crumb: "About Us" },
  "/careers": { title: "Careers & Retail Jobs in Dhekiajuli, Assam | Askaran Binjraj", description: "Join Askaran Binjraj in Dhekiajuli: roles in retail and sales, digital and e-commerce, people, finance, inventory, buying and logistics. Apply online today.", crumb: "Careers" },
  "/contact": { title: "Visit & Contact | Askaran Binjraj Shopping Mall, Dhekiajuli", description: "Plan a visit to Askaran Binjraj Shopping Mall at NH-15, Ward No. 7, Dhekiajuli, Sonitpur, Assam. Open daily from 10:00 AM to 10:00 PM.", crumb: "Contact" },
  "/cultures-events": { title: "Culture & Events | Askaran Binjraj, Dhekiajuli, Assam", description: "People, places and moments from Askaran Binjraj: festive celebrations, community events and everyday stories from our shopping mall in Dhekiajuli, Assam.", crumb: "Culture & Events" },
  "/blogs": { title: "Style Guides & Stories | Askaran Binjraj, Dhekiajuli", description: "Read style guides, heritage stories and family shopping inspiration from Askaran Binjraj in Dhekiajuli, Assam.", crumb: "Blogs" },
  ...POLICIES,
};

// Returns null for any path that is not a public, indexable page.
export const getPageSEO = (pathname) => {
  const path = normalizePath(pathname);

  if (path === "/") {
    return {
      path,
      title: "Shopping Mall in Dhekiajuli, Assam | Askaran Binjraj",
      description: HOME_DESCRIPTION,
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
    const written = CATEGORY_SEO[category.slug];
    return {
      path,
      title: written ? written[0] : category.name + " in Dhekiajuli, Assam | Askaran Binjraj",
      description: written ? written[1] : makeDescription((category.intro?.[0] || "Explore the " + category.name + " collection.") + " Visit Askaran Binjraj in Dhekiajuli, Assam."),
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
      title: BLOG_SEO_TITLES[post.slug] || post.title + " | Askaran Binjraj",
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

