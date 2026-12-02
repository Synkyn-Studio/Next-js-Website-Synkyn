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
    Nothing the site serves is kept in browser or proxy caches: pages, CSS,
    scripts, images, fonts and video are all sent with no-store, so a visitor
    always gets the current files. The one exception is Next's own build
    output under /_next/static, whose file names carry a hash of their
    contents (a new build means new names), so it can never go stale and Next
    keeps it cacheable.
  */
  async headers() {
    return [
      {
        source: "/((?!_next/static/).*)",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
    ];
  },

};

export default nextConfig;
