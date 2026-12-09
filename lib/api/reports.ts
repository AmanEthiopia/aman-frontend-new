import { apiGet, apiPatch, apiPost } from "./client"

export type ReportReason = "unsafe" | "misleading" | "scam" | "harassment" | "illegal" | "other"
export type ReportListingType = "hotel" | "restaurant" | "experience" | "guide" | "transport"
export type ReportStatus = "new" | "investigating" | "resolved" | "dismissed"

export const REPORT_REASONS: Record<ReportReason, string> = {
  unsafe: "I felt unsafe",
  misleading: "The listing is misleading",
  scam: "Fraud or a scam",
  harassment: "Harassment or discrimination",
  illegal: "Something illegal",
  other: "Something else",
}

export interface ReportForm {
  reason: ReportReason
  details: string
  email?: string
  listing_type?: ReportListingType
  listing_id?: string
  booking_number?: string
  /** Honeypot: leave empty */
  company_website?: string
}

export interface StaffReport {
  id: string
  created_at: string
  updated_at: string
  email: string
  listing_type: string
  listing_id: string | null
  listing_name: string
  booking_number: string
  reason: ReportReason
  reason_label: string
  details: string
  status: ReportStatus
  staff_note: string
  handled_by_email: string
}

export const sendReport = (form: ReportForm) => apiPost<null>("/reports/", form)

export const getStaffReports = (open?: boolean) =>
  apiGet<StaffReport[]>(`/admin/reports/${open ? "?status=open" : ""}`)

export const saveStaffReport = (id: string, changes: Partial<Pick<StaffReport, "status" | "staff_note">>) =>
  apiPatch<StaffReport>(`/admin/reports/${id}/`, changes)
