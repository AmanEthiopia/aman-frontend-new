"use client"

import { getUsdRate } from "@/lib/api/content"
import { USD_TO_ETB, type Currency } from "@/lib/utils/money"
import { createContext, useContext, useState, useCallback, type ReactNode, useEffect } from "react"

interface AppContextType {
  // Preferences
  language: "en" | "am"
  setLanguage: (lang: "en" | "am") => void
  /** Currency prices are shown in. Bookings are always stored and paid in birr. */
  currency: Currency
  setCurrency: (currency: Currency) => void
  /** Birr for one US dollar. */
  usdRate: number

  // UI State
  isAIAssistantOpen: boolean
  setIsAIAssistantOpen: (open: boolean) => void
}

const CURRENCY_KEY = "algalle_currency"

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<"en" | "am">("en")
  const [currency, setCurrencyState] = useState<Currency>("ETB")
  const [usdRate, setUsdRate] = useState(USD_TO_ETB)

  useEffect(() => {
    if (localStorage.getItem(CURRENCY_KEY) === "USD") setCurrencyState("USD")
  }, [])

  // The rate admins set in the backend; the built-in one until they do.
  useEffect(() => {
    if (currency === "USD") getUsdRate().then((rate) => rate && setUsdRate(rate))
  }, [currency])

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next)
    localStorage.setItem(CURRENCY_KEY, next)
  }, [])
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false)

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        currency,
        setCurrency,
        usdRate,
        isAIAssistantOpen,
        setIsAIAssistantOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
