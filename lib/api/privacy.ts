import { apiGet, apiPatch, apiPost } from "./client"

export type StayKind = "hotel" | "restaurant" | "driver" | "trip" | "guide"

export interface StayPrivacy {
  is_private: boolean
  identity_removed_at: string | null
  /** Every time the provider opened the guest's name */
  opened: { at: string; by: string }[]
}

export interface GuestIdentity {
  guest_name: string
  guest_phone?: string | null
  guests_info?: { first_name?: string; last_name?: string }[] | null
}

export const getStayPrivacy = (kind: StayKind, id: string) =>
  apiGet<StayPrivacy>(`/bookings/privacy/${kind}/${id}/`)

export const setStayPrivate = (kind: StayKind, id: string, isPrivate: boolean) =>
  apiPatch<StayPrivacy>(`/bookings/privacy/${kind}/${id}/`, { is_private: isPrivate })

/** Provider only. Logged, and the guest is notified. */
export const openGuestIdentity = (kind: StayKind, id: string) =>
  apiPost<GuestIdentity>(`/bookings/privacy/${kind}/${id}/open/`)
