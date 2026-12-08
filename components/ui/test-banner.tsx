"use client"

import { useState } from "react"
import { X } from "@/components/brand/icons"

// Set to false to completely hide the banner
const SHOW_TEST_BANNER = true
const BANNER_MESSAGE = "Alga Alle is now live for public testing — explore, book, and share your feedback with us!"

export function TestBanner() {
  const [dismissed, setDismissed] = useState(false)

  if (!SHOW_TEST_BANNER || dismissed) return null

  return (
    <div className="relative z-50 flex items-center justify-center gap-3 bg-[#2A8836] px-4 py-2 text-sm font-medium text-white">
      <span>{BANNER_MESSAGE}</span>
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="ml-2 rounded p-0.5 hover:bg-white/20 transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
