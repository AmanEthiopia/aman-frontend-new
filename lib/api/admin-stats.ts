import { apiGet } from "./client"

export type ListingKind = "hotels" | "restaurants" | "experiences" | "guides" | "transport"

/** Counts for the staff dashboard, from GET /admin/stats/ */
export interface AdminStats {
  users: { total: number; providers: number; new_last_30_days: number }
  listings: Record<ListingKind, { published: number; verified: number }>
  bookings_last_30_days: number
  waiting: {
    verifications: number
    private_stay_requests: number
    testimonials: number
    reports: number
    flagged_conversations: number
  }
}

export const getAdminStats = () => apiGet<AdminStats>("/admin/stats/")
