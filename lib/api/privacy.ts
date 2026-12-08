import { apiGet, apiPatch, apiPost } from "./client"

export type StayKind = "hotel" | "restaurant" | "driver" | "trip" | "guide"

export interface StayPrivacy {
  is_private: boolean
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

// ─── Private stays arranged by our team ───────────────────────────────────────

export type PrivateRequestStatus = "new" | "quoted" | "arranged" | "closed"

export interface PrivateRequest {
  id: string
  created_at: string
  name: string
  email: string
  phone: string
  organization: string
  message: string
  status: PrivateRequestStatus
  price: string | null
  staff_note: string
}

export const getPrivateRequests = () => apiGet<PrivateRequest[]>("/bookings/private-requests/")

export const savePrivateRequest = (
  id: string,
  changes: Partial<Pick<PrivateRequest, "status" | "price" | "staff_note">>,
) => apiPatch<PrivateRequest>(`/bookings/private-requests/${id}/`, changes)

// ─── Staff: who a private guest is ────────────────────────────────────────────

export interface PrivateBooking {
  kind: StayKind
  id: string
  number: string
  listing_name: string
  starts_on: string
  ends_on: string
  status: string
}

export interface PrivateGuestDetails extends GuestIdentity {
  guest_email: string
  guest_phone: string
  special_requests: string
  booked_by: { name: string; email: string; phone: string }
}

/** Those still ahead, or any with this booking number. */
export const findPrivateBookings = (number: string) =>
  apiGet<PrivateBooking[]>(`/bookings/private-guests/?number=${encodeURIComponent(number)}`)

/** Recorded, and the guest sees that our team opened their name. */
export const openPrivateGuest = (booking: PrivateBooking) =>
  apiPost<PrivateGuestDetails>(`/bookings/private-guests/${booking.kind}/${booking.id}/open/`)
