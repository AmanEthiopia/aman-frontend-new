"use client"

import { CalendarDays, Tag } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { Offer, Price as PriceInfo } from "@/lib/api/pricing"
import { useMoney, type Money } from "@/lib/hooks/use-money"
import { cn } from "@/lib/utils"
import { formatDay, offerName, offersOn, priceFactor, savedOn } from "@/lib/utils/offers"

/** A listing's price on `day` (default: today), with the normal price crossed out when it is lower. */
export function Price({ amount, offers, day, className }: {
  amount: unknown
  offers?: Offer[] | null
  day?: string
  className?: string
}) {
  const money = useMoney()
  const normal = Number(amount) || 0
  const now = Math.round(normal * priceFactor(offers, day))
  if (now === Math.round(normal)) return <span className={className}>{money(normal)}</span>
  return (
    <>
      {now < normal && (
        <s className="mr-1.5 text-sm font-normal text-muted-foreground">
          <span className="sr-only">Normal price </span>
          {money(normal)}
        </s>
      )}
      <span className={className}>{money(now)}</span>
    </>
  )
}

/** Short labels for cards: "Alga Alle −10%". Dearer dates aren't an offer, so they have none. */
export function OfferBadges({ offers, className }: { offers?: Offer[] | null; className?: string }) {
  const cheaper = offersOn(offers).filter((o) => o.percent < 0)
  if (cheaper.length === 0) return null
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {cheaper.map((o) => (
        <Badge key={o.type + o.starts_on} className="max-w-full gap-1 rounded-full bg-mint font-semibold text-forest">
          <Tag aria-hidden />
          <span className="truncate">{o.type === "alga_alle" ? "Alga Alle" : offerName(o)}</span>
          {"−"}{-o.percent}%
        </Badge>
      ))}
    </div>
  )
}

function explain(offer: Offer, onBill: boolean): string {
  const change = `${Math.abs(offer.percent)}% ${offer.percent < 0 ? "off" : "higher"}`
  if (offer.type === "season") {
    return `${offer.percent < 0 ? change : `Prices are ${change}`} from ${formatDay(offer.starts_on)} to ${formatDay(offer.ends_on!)}`
  }
  const what = onBill ? `${change} your bill` : change
  const until = offer.ends_on ? ` until ${formatDay(offer.ends_on)}` : ""
  if (offer.type === "pay_ahead") return `${what} if you pay the provider before you arrive${until}`
  return offer.type === "alga_alle" ? `${what} because you book with Alga Alle${until}` : `${what} if you book now${until && `,${until}`}`
}

/** Every price change a guest should know about, with its dates. */
export function OfferList({ offers, onBill = false, className }: {
  offers?: Offer[] | null
  onBill?: boolean
  className?: string
}) {
  if (!offers?.length) return null
  return (
    <ul className={cn("space-y-2", className)}>
      {offers.map((o) => {
        const Icon = o.type === "season" ? CalendarDays : Tag
        return (
          <li
            key={o.type + o.starts_on}
            className={cn("flex gap-2 rounded-lg p-3 text-sm", o.percent < 0 ? "bg-mint text-forest" : "bg-muted")}
          >
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <div>
              <p className="font-semibold">{offerName(o)}</p>
              <p>{explain(o, onBill)}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * How a total came about. Shows only the changes unless `withTotal`.
 * Providers pass `formatBirr` as `format`.
 */
export function PriceLines({ price, format, withTotal, normalLabel = "Normal price", withNormal = true, forProvider = false }: {
  price: PriceInfo | null | undefined
  format?: Money
  withTotal?: boolean
  normalLabel?: string
  /** False where the rooms or people above already add up to the normal price */
  withNormal?: boolean
  forProvider?: boolean
}) {
  const visitor = useMoney()
  const money = format ?? visitor
  if (!price || (price.lines.length === 0 && !withTotal)) return null

  const row = "flex items-start justify-between gap-3 text-sm"
  if (price.on_bill) {
    return (
      <div className="space-y-2">
        {price.lines.map((l) => (
          <div key={l.type} className={cn(row, "text-primary")}>
            <span>{offerName(l)}</span>
            <span className="shrink-0 font-medium">{-(l.percent ?? 0)}% off {forProvider ? "the guest's bill" : "your bill"}</span>
          </div>
        ))}
      </div>
    )
  }

  const saved = savedOn(price)
  return (
    <div className="space-y-2">
      {withNormal && (
        <div className={row}>
          <span className="text-muted-foreground">{normalLabel}</span>
          <span className="shrink-0">{money(price.normal)}</span>
        </div>
      )}
      {price.lines.map((l, i) => (
        <div key={i} className={cn(row, l.amount < 0 && "text-primary")}>
          <span className={l.amount < 0 ? undefined : "text-muted-foreground"}>
            {offerName(l)}
            {l.percent !== null && ` (${l.percent > 0 ? "+" : "−"}${Math.abs(l.percent)}%)`}
          </span>
          <span className="shrink-0 font-medium">{l.amount < 0 ? "−" : "+"}{money(Math.abs(l.amount))}</span>
        </div>
      ))}
      {withTotal && (
        <div className="flex items-baseline justify-between gap-3 border-t pt-2 font-bold">
          <span>Total</span>
          <span className="text-lg">{money(price.total)}</span>
        </div>
      )}
      {saved > 0 && !forProvider && (
        <p className="rounded-lg bg-mint px-3 py-2 text-sm font-semibold text-forest">You save {money(saved)}</p>
      )}
    </div>
  )
}

/** One line for booking cards: "You saved ETB 900 (Alga Alle discount)" */
export function SavedNote({ price }: { price?: PriceInfo | null }) {
  const money = useMoney()
  const discounts = (price?.lines ?? []).filter((l) => l.type !== "weekend" && (l.percent ?? 0) < 0)
  if (!price || discounts.length === 0) return null
  const why = discounts.map((l) => offerName(l)).join(", ")
  return (
    <p className="text-sm text-primary">
      {price.on_bill
        ? `${discounts.map((l) => `${-(l.percent ?? 0)}%`).join(" + ")} off your bill: ${why}`
        : `You saved ${money(savedOn(price))}: ${why}`}
    </p>
  )
}
