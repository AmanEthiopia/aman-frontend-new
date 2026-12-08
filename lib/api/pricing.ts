import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "./client"
import type { StayKind } from "./privacy"

/**
 * A season follows the dates of the stay. The others are on now, whatever the dates,
 * and `pay_ahead` is only for guests who choose to pay before they arrive.
 */
export type PriceRuleType = "season" | "sale" | "alga_alle" | "pay_ahead"

/** What a listing shows before the guest picks dates. Percent below zero is cheaper. */
export interface Offer {
  type: PriceRuleType
  name: string
  percent: number
  starts_on: string
  ends_on: string | null
}

export interface PriceLine {
  type: PriceRuleType | "weekend"
  name: string
  percent: number | null
  amount: number
}

/** A price and the reasons for it, in birr. Bookings keep this as `price_breakdown`. */
export interface Price {
  normal: number
  lines: PriceLine[]
  total: number
  /** Restaurants: the discount comes off the bill, not off the deposit */
  on_bill: boolean
}

export interface PriceRule extends Offer {
  id: string
  kind: StayKind
  listing_id: string
  is_active: boolean
  state: "active" | "upcoming" | "paused" | "ended"
}

export interface QuoteRequest {
  kind: StayKind
  listing_id: string
  date: string
  check_out?: string
  rooms?: { room_id: string; quantity: number }[]
  adults?: number
  children?: number
  hours?: number
  pay_ahead?: boolean
}

export interface PriceRules {
  listings: { kind: StayKind; id: string; name: string; is_verified: boolean }[]
  rules: PriceRule[]
  /** Where guests pay the provider ahead */
  payment_details: string
}

export const getQuote = (body: QuoteRequest) => apiPost<Price>("/pricing/quote/", body)

export const getPriceRules = () => apiGet<PriceRules>("/pricing/rules/")

export type PriceRuleChanges = Partial<Pick<PriceRule, "name" | "percent" | "starts_on" | "ends_on" | "is_active">>

export const addPriceRule = (body: Pick<PriceRule, "kind" | "listing_id" | "type" | "percent"> & PriceRuleChanges) =>
  apiPost<PriceRule>("/pricing/rules/", body)

export const changePriceRule = (id: string, body: PriceRuleChanges) => apiPatch<PriceRule>(`/pricing/rules/${id}/`, body)

export const savePaymentDetails = (payment_details: string) =>
  apiPut<{ payment_details: string }>("/pricing/payment-details/", { payment_details })

export const deletePriceRule = (id: string) => apiDelete(`/pricing/rules/${id}/`)
