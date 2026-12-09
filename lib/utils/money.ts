/**
 * Every price is stored and paid in Ethiopian birr (ETB). Travelers can choose to
 * see prices in US dollars instead: see `useMoney`.
 *
 * `normalizeListing` makes responses from a backend that still stores dollars
 * look like those from the current one. It is the same rule as
 * `apps/core/money.py` in the backend and `lib/shared/utils/formatters.dart` in
 * the mobile app, and it does nothing once the API labels a price "ETB".
 */

// Commercial Bank of Ethiopia selling rate, late November 2026.
export const USD_TO_ETB = 164

export type Currency = "ETB" | "USD"

/** An amount in the visitor's currency: "ETB 14,760" or "$90". */
export function formatMoney(value: unknown, from: string | null | undefined, to: Currency, rate: number): string {
  const amount = Number(value) || 0
  const birr = from === "USD" ? amount * rate : amount
  if (to === "ETB") return formatBirr(from === "USD" ? Math.round(birr) : birr)
  const usd = from === "USD" ? amount : birr / rate
  // Cents only matter on small amounts, such as a price per km
  const digits = usd > 0 && usd < 10 ? 2 : 0
  return `$${usd.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}

/** "ETB 14,760" */
export function formatBirr(value: unknown): string {
  const n = Number(value)
  return `ETB ${(Number.isFinite(n) ? n : 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`
}

/** Dollars to birr, rounded to the nearest 10 birr. */
export function usdToBirr(usd: number): number {
  return Math.round((usd * USD_TO_ETB) / 10) * 10
}

type Row = Record<string, unknown>

/**
 * Convert one row in place. Amounts at or above `birrFrom` were typed in birr by
 * a provider and only labelled USD, so they are left as they are.
 */
function convert(row: Row, currencyField: string, main: string[], others: string[], birrFrom: number) {
  const label = row[currencyField]
  if (label && label !== "USD") return
  const top = Math.max(0, ...main.map((f) => Number(row[f]) || 0))
  if (top < birrFrom) {
    for (const field of [...main, ...others]) {
      const value = row[field]
      if (value === null || value === undefined || value === "") continue
      const birr = usdToBirr(Number(value))
      row[field] = typeof value === "string" ? String(birr) : birr
    }
  }
  row[currencyField] = "ETB"
}

function normalizeRow(row: Row) {
  if ("base_price" in row) {
    // Rooms. An explicit birr price wins over the dollar one.
    const etb = Number(row.price_etb)
    if (etb > 0 && row.currency !== "ETB") {
      const weekend = Number(row.weekend_price)
      if (weekend > 0 && weekend < 500) row.weekend_price = usdToBirr(weekend)
      row.base_price = row.price_etb
      row.currency = "ETB"
    }
    convert(row, "currency", ["base_price"], ["weekend_price"], 500)
  } else if ("min_price" in row) {
    convert(row, "currency", ["min_price"], ["max_price"], 500) // hotels
  } else if ("price_per_km" in row) {
    convert(row, "currency", ["price_per_day", "price_per_hour", "price_per_km"], [], 500) // drivers
  } else if ("price_currency" in row && "price_per_person" in row) {
    convert(row, "price_currency", ["price_per_person"], ["child_price", "price_child"], 2000) // trips
  } else if ("price_currency" in row && "price" in row) {
    convert(row, "price_currency", ["price"], [], 2000) // guides
  }
}

/** Walk a freshly parsed API response, fixing prices and the old brand spelling. */
export function normalizeListing<T>(data: T): T {
  if (Array.isArray(data)) {
    data.forEach((item, i) => {
      data[i] = normalizeListing(item)
    })
  } else if (data && typeof data === "object") {
    const row = data as Row
    normalizeRow(row)
    for (const key of Object.keys(row)) row[key] = normalizeListing(row[key])
  } else if (typeof data === "string" && data.includes("Alga Ale")) {
    return data.replace(/\bAlga Ale\b/g, "Alga Alle") as T
  }
  return data
}
