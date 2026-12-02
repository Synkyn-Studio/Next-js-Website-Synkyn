import path from "node:path";
import type { NextConfig } from "next";

const LEGACY_PAGES = ["about-us", "library", "contact", "printalbum", "terms"];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  turbopack: { root: path.resolve(".") },

  outputFileTracingIncludes: { "/**": ["./src/styles/**/*.css"] },

  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/work", destination: "/library", permanent: true },
      ...LEGACY_PAGES.map((page) => ({ source: `/${page}.html`, destination: `/${page}`, permanent: true })),
    ];
  },

  /*
    Caching, in three tiers (later rules win when a path matches several):
    - HTML pages and everything not listed below: no-store, so a visitor
      always gets the current page.
    - Images, fonts, /vendor and /assets: cached for a day, then served from
      cache while the browser revalidates in the background (a week at most),
      so a changed file reaches visitors within a day without re-downloading
      unchanged ones on every visit. /assets CSS also carries ?v=ASSET_VERSION.
    - /_next/static: left to Next, which sends 1-year immutable (file names
      carry a content hash, so they can never go stale).
  */
  async headers() {
    const revalidating = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
    return [
      {
        source: "/((?!_next/static/).*)",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
      { source: "/:path*\\.(jpg|jpeg|png|gif|webp|avif|svg|ico|woff|woff2)", headers: revalidating },
      { source: "/:dir(vendor|assets|fonts|images|og|videos)/:path*", headers: revalidating },
    ];
  },

};

export default nextConfig;
