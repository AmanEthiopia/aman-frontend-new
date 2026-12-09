"use client"

import { useCallback } from "react"
import { useApp } from "@/lib/contexts/app-context"
import { formatMoney } from "@/lib/utils/money"

export type Money = (value: unknown, from?: string | null) => string

/** Formats amounts in the currency the visitor chose. Amounts are in birr unless `from` says otherwise. */
export function useMoney(): Money {
  const { currency, usdRate } = useApp()
  return useCallback((value, from) => formatMoney(value, from, currency, usdRate), [currency, usdRate])
}
