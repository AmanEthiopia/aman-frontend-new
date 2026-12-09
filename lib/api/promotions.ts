import { apiDelete, apiGet, apiPatch, apiPost } from "./client"
import type { StayKind } from "./privacy"

export interface FeaturedRequest {
  id: string
  kind: StayKind
  listing_id: string
  listing_name: string
  days: number
  price: string
  payment_reference: string
  state: "pending" | "rejected" | "scheduled" | "active" | "ended"
  note: string
  starts_at: string | null
  ends_at: string | null
  created_at: string
  /** Staff only */
  provider?: { name: string; email: string; phone: string | null }
}

export interface FeaturedOffer {
  plans: { days: number; price: number }[]
  payment_note: string
  listings: { kind: StayKind; id: string; name: string; problem: string | null }[]
  requests: FeaturedRequest[]
}

export const getFeaturedOffer = () => apiGet<FeaturedOffer>("/promotions/")

export const requestFeatured = (body: { kind: StayKind; listing_id: string; days: number; payment_reference: string }) =>
  apiPost<FeaturedRequest>("/promotions/", body)

export const savePaymentReference = (id: string, payment_reference: string) =>
  apiPatch<FeaturedRequest>(`/promotions/${id}/`, { payment_reference })

export const withdrawFeatured = (id: string) => apiDelete(`/promotions/${id}/`)

export const getFeaturedRequests = () => apiGet<FeaturedRequest[]>("/promotions/admin/")

export const reviewFeatured = (id: string, decision: "approve" | "reject", note = "") =>
  apiPost<FeaturedRequest>(`/promotions/admin/${id}/${decision}/`, { note })
