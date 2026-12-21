// Build-time only, used by scripts/prerender-seo.mjs: renders a public route to
// plain HTML so its text is in the page before any JavaScript runs.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { AppRoutes } from "@/App";

export const renderRoute = (path) =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <StaticRouter location={path}>
        <AppRoutes />
      </StaticRouter>
    </QueryClientProvider>,
  );
