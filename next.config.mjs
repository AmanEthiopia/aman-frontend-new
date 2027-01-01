import { withSentryConfig } from "@sentry/nextjs/config"

/** @type {import('next').NextConfig} */
const BACKEND_URL = process.env.BACKEND_PROXY_URL || "https://api.aman.yichalal.ai"

const nextConfig = {
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.aman.yichalal.ai",
        pathname: "/media/**",
      },
      {
        protocol: "http",
        hostname: "api.aman.yichalal.ai",
        pathname: "/media/**",
      },
      {
        protocol: "https",
        hostname: "staging.aman.yichalal.ai",
        pathname: "/media/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        pathname: "/media/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ]
  },
  async redirects() {
    // The old /assistant page was a demo with made-up hotels; the real AI planner lives at /planner.
    return [{ source: "/assistant", destination: "/planner", permanent: true }]
  },
  async rewrites() {
    return [
      {
        // Next drops the trailing slash before rewriting; Django needs it back,
        // or a POST (sign-in) fails and a GET is redirected off the proxy.
        source: "/api/proxy/:path*",
        destination: `${BACKEND_URL}/api/v1/:path*/`,
      },
    ]
  },
}

// Source maps for Sentry, so errors from the live site show the real code.
// Only on builds that have SENTRY_AUTH_TOKEN (set in Vercel for Production);
// other builds are unchanged. The maps are uploaded to Sentry and then deleted,
// so they are never served to visitors.
const sentryBuildOptions = {
  org: "alga-alle",
  project: "algalle-web",
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  telemetry: false,
  widenClientFileUpload: true,
  sourcemaps: { deleteSourcemapsAfterUpload: true },
  // Error reporting starts in instrumentation*.ts; don't wrap the app's code
  autoInstrumentServerFunctions: false,
  autoInstrumentMiddleware: false,
  autoInstrumentAppDirectory: false,
  // A Sentry outage or a bad token must never stop a deploy
  errorHandler: (err) => console.warn("[sentry] source map upload failed:", err.message),
}

export default process.env.SENTRY_AUTH_TOKEN ? withSentryConfig(nextConfig, sentryBuildOptions) : nextConfig
