
import { useEffect, useLayoutEffect } from "react";
import "@/App.css";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigationType,
  Navigate,
} from "react-router-dom";
import Lenis from "lenis";
import { Toaster } from "sonner";

import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

import Collections from "@/pages/Collections";
import CategoryDetail from "@/pages/CategoryDetail";
import About from "@/pages/About";
import Careers from "@/pages/Careers";
import Contact from "@/pages/Contact";
import CultureEvents from "@/pages/CultureEvents";
import Blogs, { BlogPostPage } from "@/pages/Blogs";
import { BLOG_POSTS, getBlogPost } from "@/data/blogPosts";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  absoluteUrl,
  canonicalFor,
  getPageSEO,
  normalizePath,
} from "@/seo/pageSeo";
import { buildPageJsonLd } from "@/seo/jsonLd";
import PolicyPage from "@/pages/PolicyPage";

// Admin components
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminLayout from "@/pages/admin/AdminLayout";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminResetPassword from "@/pages/admin/AdminResetPassword";

const BlogRoute = () => {
  const { pathname } = useLocation();
  const slug = pathname.split("/").filter(Boolean).pop();
  const post = getBlogPost(slug);

  return post ? <BlogPostPage post={post} /> : <Navigate to="/blogs" replace />;
};

const BlogsPage = () => <Blogs />;

const setMetaContent = (attribute, name, content) => {
  let element = document.head.querySelector("meta[" + attribute + "=\"" + name + "\"]");
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
};

const removeMeta = (attribute, name) => {
  document.head.querySelector("meta[" + attribute + "=\"" + name + "\"]")?.remove();
};

const setCanonicalUrl = (url) => {
  let element = document.head.querySelector("link[rel=\"canonical\"]");
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }
  element.setAttribute("href", url);
};

const removeCanonicalUrl = () => {
  document.head.querySelector("link[rel=\"canonical\"]")?.remove();
};

const setPageJsonLd = (data) => {
  let element = document.getElementById("page-jsonld");
  if (!data) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("script");
    element.type = "application/ld+json";
    element.id = "page-jsonld";
    document.head.appendChild(element);
  }
  element.textContent = JSON.stringify(data);
};

// Preview deployments on *.vercel.app must never compete with the real domain.
const isPreviewHost = () => /\.vercel\.app$/i.test(window.location.hostname);

const PageSEO = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = normalizePath(pathname);
    const isAdmin = path.startsWith("/admin");
    const page = isAdmin ? null : getPageSEO(path);

    if (!page) {
      if (!isAdmin) document.title = "Page not found | Askaran Binjraj";
      setMetaContent("name", "robots", "noindex, nofollow");
      removeCanonicalUrl();
      setPageJsonLd(null);
      return;
    }

    const canonicalUrl = canonicalFor(page.path);
    const imageUrl = absoluteUrl(page.image);
    document.title = page.title;
    setMetaContent("name", "description", page.description);
    setMetaContent("name", "robots", isPreviewHost() ? "noindex, follow" : "index, follow, max-image-preview:large");
    setMetaContent("property", "og:type", page.type);
    setMetaContent("property", "og:site_name", SITE_NAME);
    setMetaContent("property", "og:locale", "en_IN");
    setMetaContent("property", "og:title", page.title);
    setMetaContent("property", "og:description", page.description);
    setMetaContent("property", "og:url", canonicalUrl);
    setMetaContent("property", "og:image", imageUrl);
    if (page.image === DEFAULT_OG_IMAGE) {
      setMetaContent("property", "og:image:width", "1200");
      setMetaContent("property", "og:image:height", "630");
      setMetaContent("property", "og:image:alt", "Askaran Binjraj Shopping Mall in Dhekiajuli, Assam");
    } else {
      removeMeta("property", "og:image:width");
      removeMeta("property", "og:image:height");
      if (page.imageAlt) setMetaContent("property", "og:image:alt", page.imageAlt);
      else removeMeta("property", "og:image:alt");
    }
    setMetaContent("name", "twitter:card", "summary_large_image");
    setMetaContent("name", "twitter:title", page.title);
    setMetaContent("name", "twitter:description", page.description);
    setMetaContent("name", "twitter:image", imageUrl);
    setCanonicalUrl(canonicalUrl);
    setPageJsonLd(buildPageJsonLd(page));
  }, [pathname]);

  return null;
};

const NotFound = () => (
  <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center px-6 py-32">
    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-red">Page not found</p>
    <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">We couldn’t find that page.</h1>
    <p className="mt-4 text-brand-mid">The link may be old or mistyped. Here are a few good places to start.</p>
    <div className="mt-8 flex flex-wrap gap-3">
      <a href="/" className="border border-brand-border px-5 py-3 text-sm">Home</a>
      <a href="/collections" className="border border-brand-border px-5 py-3 text-sm">Collections</a>
      <a href="/contact" className="border border-brand-border px-5 py-3 text-sm">Visit &amp; Contact</a>
    </div>
  </main>
);

const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType === "POP") return;

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, navigationType]);

  return null;
};

// Initialize Lenis only on public website routes.
const LenisController = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith("/admin")) {
      return undefined;
    }

    let lenis = null;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const supportsDesktopSmoothScroll = window.matchMedia(
      "(min-width: 768px)"
    ).matches;

    if (prefersReducedMotion || !supportsDesktopSmoothScroll) {
      return undefined;
    }

    let rafId;

    try {
      lenis = new Lenis({ lerp: 0.065, wheelMultiplier: 0.88 });

      const raf = (time) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };

      rafId = requestAnimationFrame(raf);
    } catch (error) {
      lenis = null;
    }

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }

      if (lenis) {
        lenis.destroy();
      }
    };
  }, [pathname]);

  return null;
};

// The root homepage is rendered by the static storefront template.
const HomeRedirect = () => {
  useEffect(() => {
    window.location.reload();
  }, []);

  return null;
};

export function AppRoutes() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <div className={isAdminRoute ? "admin-route-root" : "App"}>
      <ScrollToTop />
      <PageSEO />

      {!isAdminRoute && <Navbar />}

      <Routes>
        {/* Admin routes */}
        <Route
          path="/admin/reset-password"
          element={<AdminResetPassword />}
        />

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        <Route path="/admin" element={<AdminLayout />}>
          <Route
            index
            element={<Navigate to="enquiries" replace />}
          />

          <Route
            path="enquiries"
            element={<AdminDashboard />}
          />
        </Route>

        {/* Existing public website routes */}
        <Route path="/" element={<HomeRedirect />} />

        <Route path="/collections" element={<Collections />} />
        <Route path="/collections/:slug" element={<CategoryDetail />} />

        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/blogs/:slug" element={<BlogRoute />} />

        {BLOG_POSTS.map((post) => (
          <Route
            key={post.legacySlug}
            path={`/${post.legacySlug}/`}
            element={<Navigate to={`/blogs/${post.slug}`} replace />}
          />
        ))}

        <Route path="/exchange-policy" element={<PolicyPage />} />
        <Route path="/shipping-policy" element={<PolicyPage />} />
        <Route path="/terms-conditions" element={<PolicyPage />} />
        <Route path="/disclaimer" element={<PolicyPage />} />

        <Route
          path="/best-shopping-mall-in-assam"
          element={<Navigate to="/about" replace />}
        />

        <Route path="/about" element={<About />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/cultures-events" element={<CultureEvents />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="*" element={<NotFound />} />
      </Routes>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <WhatsAppFloat />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <LenisController />
      <AppRoutes />

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#111111",
            color: "#FAFAF8",
            border: "1px solid #C8251E",
            borderRadius: 0,
          },
        }}
      />
    </BrowserRouter>
  );
}

export default App;
