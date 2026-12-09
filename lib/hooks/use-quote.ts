"use client"

import { useCallback, useEffect, useState } from "react"
import { getQuote, type Price, type QuoteRequest } from "@/lib/api/pricing"

/**
 * The exact price of the booking being filled in. `price` is null until it is known
 * and when the server can't work it out; the form then uses its own sum.
 */
export function useQuote(request: QuoteRequest | null) {
  const key = request ? JSON.stringify(request) : ""
  const [answer, setAnswer] = useState<{ key: string; price: Price | null }>({ key: "", price: null })
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (!key) return
    let current = true
    const timer = setTimeout(async () => {
      const price = await getQuote(JSON.parse(key)).catch(() => null)
      if (current) setAnswer({ key, price })
    }, 250)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [key, round])

  const refresh = useCallback(() => {
    setAnswer({ key: "", price: null })
    setRound((n) => n + 1)
  }, [])

  const known = key !== "" && answer.key === key
  return { price: known ? answer.price : null, loading: key !== "" && !known, refresh }
}
