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
