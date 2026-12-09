// Runs in the browser before the site becomes interactive.
// Starts error reporting only when NEXT_PUBLIC_SENTRY_DSN is set (see lib/monitoring.ts).
import { SENTRY_DSN, sentryOptions } from "@/lib/monitoring"

if (SENTRY_DSN) {
  import("@sentry/nextjs")
    .then((Sentry) => Sentry.init(sentryOptions))
    .catch(() => {})
}
