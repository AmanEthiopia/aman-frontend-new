import { apiGet, apiPatch, apiPost } from "./client"

/** A testimonial as the Business page shows it. Organization is empty when they asked us to leave it out. */
export interface BusinessTestimonial {
  id: string
  name: string
  job_title: string
  organization: string
  quote: string
  rating: number
}

export interface BusinessTestimonialForm {
  name: string
  job_title: string
  organization: string
  email: string
  quote: string
  rating: number
  show_organization: boolean
  consent: boolean
  /** Honeypot: leave empty */
  company_website?: string
}

export type TestimonialStatus = "pending" | "published" | "hidden"

export interface StaffTestimonial extends Omit<BusinessTestimonial, "organization"> {
  created_at: string
  organization: string
  email: string
  show_organization: boolean
  status: TestimonialStatus
}

const URL = "/content/business-testimonials/"

export const getBusinessTestimonials = () => apiGet<BusinessTestimonial[]>(URL)

export const sendBusinessTestimonial = (form: BusinessTestimonialForm) => apiPost<null>(URL, form)

// ─── Staff ────────────────────────────────────────────────────────────────────

export const getStaffTestimonials = () => apiGet<StaffTestimonial[]>(`${URL}manage/`)

export const saveStaffTestimonial = (
  id: string,
  changes: Partial<Pick<StaffTestimonial, "status" | "show_organization">>,
) => apiPatch<StaffTestimonial>(`${URL}manage/${id}/`, changes)
