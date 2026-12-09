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
  /** The bookings job the scheduler runs every 30 minutes */
  scheduled_job?: ScheduledJob
}

export interface ScheduledJob {
  last_run_at: string | null
  last_ok_at: string | null
  ok: boolean
  /** No good run for 2 hours */
  late: boolean
  summary: {
    stays_closed?: number
    guests_asked?: number
    statements_made?: number
    requests_expired?: Record<string, number>
    backup?: { at: string | null; size_mb: number }
  }
  error: string
  /** Only when the server watches the backups folder */
  backup: { at: string | null; size_mb: number } | null
  backup_late: boolean
}

export const getAdminStats = () => apiGet<AdminStats>("/admin/stats/")
