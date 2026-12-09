/**
 * Error reports to Sentry. Off unless NEXT_PUBLIC_SENTRY_DSN is set, and then
 * Sentry is only downloaded when it is needed.
 *
 * Privacy: no personal data, no console logs and no performance tracing are
 * sent, because pages and logs can hold guest details.
 */
export const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN || ""

export const sentryOptions = {
  dsn: SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || "production",
  sendDefaultPii: false,
  // Console messages can hold guest details: leave them out
  beforeBreadcrumb: (breadcrumb: { category?: string }) => (breadcrumb.category === "console" ? null : breadcrumb),
}

/** Send an error to Sentry, if it is switched on. Never throws. */
export async function reportError(error: unknown) {
  if (!SENTRY_DSN) return
  try {
    const Sentry = await import("@sentry/nextjs")
    Sentry.captureException(error)
  } catch {
    // Monitoring must never break the page
  }
}
