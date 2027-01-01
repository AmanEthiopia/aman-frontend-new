import { apiDelete, apiGet, apiPatch, apiPost } from "./client"

/** Team and channel partners, from /admin/team/, /admin/owners/ and /admin/clients/ */

export type TeamRole = "super_admin" | "staff" | "partner"

export interface TeamMember {
  id: string
  name: string
  email: string
  role: TeamRole
  clients?: number
}

export interface ClientSummary {
  id: string
  business_name: string
  name: string
  email: string
  phone: string | null
  listings: number
  verified: number
  bookings_last_30_days: number
  rating: { average: number | null; count: number }
  assigned_at?: string
}

export interface TeamMemberDetail extends Omit<TeamMember, "clients"> {
  clients: ClientSummary[]
}

export interface OwnerOption {
  id: string
  business_name: string
  name: string
  email: string
  /** Partners who already look after this owner */
  partners: string[]
}

export type ListingKind = "hotel" | "restaurant" | "driver" | "trip" | "guide"

export interface ClientListing {
  kind: ListingKind
  id: string
  name: string
  slug: string
  is_published: boolean
  is_verified: boolean
  rating: number
  review_count: number
}

export interface ClientBooking {
  kind: ListingKind
  id: string
  /** null for a private booking */
  number: string | null
  is_private: boolean
  listing: string
  starts_on: string | null
  ends_on: string | null
  status: string
  total: string
  created_at: string
  arrival: "arrived" | "no_show" | null
}

export interface ClientDetail extends ClientSummary {
  joined: string
  business_type: string | null
  business_address: string | null
  listings_detail: ClientListing[]
  bookings: ClientBooking[]
  booking_counts: { by_status: Record<string, number>; last_30_days: number }
  reviews: { listing: string; rating: number; title: string | null; comment: string; created_at: string }[]
}

export const getTeam = () => apiGet<TeamMember[]>("/admin/team/")
export const addTeamMember = (email: string, role: "staff" | "partner") =>
  apiPost<TeamMember>("/admin/team/", { email, role })
export const getTeamMember = (id: string) => apiGet<TeamMemberDetail>(`/admin/team/${id}/`)
export const changeTeamRole = (id: string, role: "staff" | "partner") => apiPatch(`/admin/team/${id}/`, { role })
export const removeTeamMember = (id: string) => apiDelete(`/admin/team/${id}/`)
export const assignClient = (partnerId: string, ownerId: string) =>
  apiPost<ClientSummary>(`/admin/team/${partnerId}/clients/`, { owner_id: ownerId })
export const unassignClient = (partnerId: string, ownerId: string) =>
  apiDelete(`/admin/team/${partnerId}/clients/${ownerId}/`)
export const searchOwners = (search: string) =>
  apiGet<OwnerOption[]>(`/admin/owners/?search=${encodeURIComponent(search)}`)

export const getClients = (search = "") =>
  apiGet<ClientSummary[]>(`/admin/clients/${search ? `?search=${encodeURIComponent(search)}` : ""}`)
export const getClient = (id: string) => apiGet<ClientDetail>(`/admin/clients/${id}/`)
export const messageClient = (id: string, message: string) =>
  apiPost<{ conversation_id: string }>(`/admin/clients/${id}/message/`, { message })

/** Where a listing lives on the public site */
export function listingHref(l: Pick<ClientListing, "kind" | "slug" | "id">) {
  const base = { hotel: "hotels", restaurant: "restaurants", driver: "transports", trip: "experiences", guide: "guides" }[l.kind]
  return `/${base}/${l.slug || l.id}`
}

export const KIND_LABEL: Record<ListingKind, string> = {
  hotel: "Hotel",
  restaurant: "Restaurant",
  driver: "Driver",
  trip: "Experience",
  guide: "Guide",
}
