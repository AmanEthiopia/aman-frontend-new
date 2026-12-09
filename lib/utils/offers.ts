import type { Offer, Price, PriceLine } from "@/lib/api/pricing"

/** Today's date in Ethiopia, where offers start and end at midnight. */
export const ethiopiaToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Addis_Ababa" })

const covers = (offer: Offer, day: string) => offer.starts_on <= day && (!offer.ends_on || day <= offer.ends_on)

/** The discount for paying before arrival, if the provider offers one now. The guest chooses it while booking. */
export const payAheadOffer = (offers: Offer[] | null | undefined) =>
  offers?.find((o) => o.type === "pay_ahead" && covers(o, ethiopiaToday()))

/** The offers that count for everyone who books today and comes on `day` (default: today). */
export function offersOn(offers: Offer[] | null | undefined, day?: string): Offer[] {
  const today = ethiopiaToday()
  return (offers ?? []).filter((o) => o.type !== "pay_ahead" && covers(o, o.type === "season" ? day || today : today))
}

/** What the normal price is multiplied by on that day. Bookings get their exact price from the server. */
export const priceFactor = (offers: Offer[] | null | undefined, day?: string) =>
  offersOn(offers, day).reduce((factor, o) => factor * (1 + o.percent / 100), 1)

export const OFFER_NAMES = {
  season: "Season",
  sale: "Special offer",
  alga_alle: "Alga Alle discount",
  pay_ahead: "Discount for paying ahead",
} as const

/** "Timkat", "Alga Alle discount" or "Opening week (Alga Alle discount)" */
export function offerName(offer: Pick<PriceLine, "type" | "name">): string {
  if (offer.type === "weekend") return "Friday and Saturday nights"
  const kind = OFFER_NAMES[offer.type]
  if (!offer.name) return kind
  return offer.type === "alga_alle" || offer.type === "pay_ahead" ? `${offer.name} (${kind})` : offer.name
}

export function formatDay(day: string): string {
  const sameYear = day.slice(0, 4) === ethiopiaToday().slice(0, 4)
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: sameYear ? undefined : "numeric",
    timeZone: "UTC",
  })
}

/** What the discounts took off, without the dearer and cheaper dates */
export const savedOn = (price: Price | null | undefined) =>
  -(price?.lines ?? []).reduce((sum, l) => sum + (l.type !== "weekend" && l.amount < 0 ? l.amount : 0), 0)

/** The server's rule: whole birr, halves away from zero. */
const birr = (amount: number) => Math.sign(amount) * Math.round(Math.abs(amount))

/**
 * The price after changing a booking: seasons follow the new dates, but the guest
 * keeps the discounts they booked with, even if those have ended since.
 */
export function keepDiscounts(fresh: Price, booked: Price | null | undefined): Price {
  const isDiscount = (l: PriceLine) => l.type === "sale" || l.type === "alga_alle" || l.type === "pay_ahead"
  const lines = fresh.lines.filter((l) => !isDiscount(l))
  let total = lines.reduce((sum, l) => sum + l.amount, fresh.normal)
  for (const line of (booked?.lines ?? []).filter(isDiscount)) {
    const amount = fresh.on_bill ? 0 : birr((total * (line.percent ?? 0)) / 100)
    lines.push({ ...line, amount })
    total += amount
  }
  return { ...fresh, lines, total }
}
