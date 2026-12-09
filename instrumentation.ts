// Server-side error reporting, only when NEXT_PUBLIC_SENTRY_DSN is set (see lib/monitoring.ts).
import type { Instrumentation } from "next"
import { SENTRY_DSN, sentryOptions } from "@/lib/monitoring"

export async function register() {
  if (!SENTRY_DSN || process.env.NEXT_RUNTIME !== "nodejs") return
  const Sentry = await import("@sentry/nextjs")
  Sentry.init(sentryOptions)
}

export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (!SENTRY_DSN || process.env.NEXT_RUNTIME !== "nodejs") return
  const Sentry = await import("@sentry/nextjs")
  Sentry.captureRequestError(err, request, context)
}
