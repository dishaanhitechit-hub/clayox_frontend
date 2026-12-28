import type { NextConfig } from "next";

const API_URL = (process.env.API_URL || "http://localhost:5050").replace(/\/+$/, "");

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  // One origin for pages and API, so the refresh cookie is never a cross-site cookie.
  rewrites: async () => [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }],
  headers: async () => [{ source: "/((?!api/).*)", headers: securityHeaders }],
};

export default nextConfig;
