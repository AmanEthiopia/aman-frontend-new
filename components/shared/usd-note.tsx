"use client"

import { useApp } from "@/lib/contexts/app-context"

/** Shown next to totals when prices are displayed in dollars. */
export function UsdNote({ className }: { className?: string }) {
  const { currency, usdRate } = useApp()
  if (currency !== "USD") return null
  return (
    <p className={className ?? "text-xs text-muted-foreground"}>
      Dollar amounts are estimates at {usdRate.toLocaleString("en-US", { maximumFractionDigits: 2 })} birr to $1. Bookings
      are priced and paid in birr.
    </p>
  )
}
