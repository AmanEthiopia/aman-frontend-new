"use client"

import { useEffect } from "react"
import { reportError } from "@/lib/monitoring"

/** Last resort, when the site's own layout crashes: plain markup, no app components. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[global-error]", error)
    reportError(error)
  }, [error])

  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <h1 style={{ fontSize: 24, marginBottom: 8 }}>Something went wrong</h1>
          <p style={{ color: "#555", marginBottom: 24 }}>Please try again, or come back in a few minutes.</p>
          <button onClick={reset} style={{ padding: "10px 20px", borderRadius: 8, border: "1px solid #ccc", cursor: "pointer" }}>
            Try again
          </button>{" "}
          <a href="/" style={{ marginLeft: 12 }}>Go home</a>
        </div>
      </body>
    </html>
  )
}
