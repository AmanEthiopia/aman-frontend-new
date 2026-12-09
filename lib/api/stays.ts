import { apiGet, apiPost } from "./client"
import type { StayKind } from "./privacy"

/** The guest pays the provider directly, before the first day, for a discount. */
interface PayAhead {
  amount: number
  /** The price without the discount, if the guest pays on arrival after all */
  on_arrival: number
  before: string
  reference: string
  received: boolean
}

interface Stay {
  kind: StayKind
  booking_id: string
  number: string
  listing_name: string
  starts_on: string
  ends_on: string
  outcome: "" | "arrived" | "no_show"
  decided_by: "" | "code" | "provider" | "guest" | "time" | "staff"
  amount: number
}

/** A confirmed booking as the guest sees it */
export interface GuestStay extends Stay {
  code: string
  can_answer: boolean
  came: boolean | null
  pay_ahead: (PayAhead & { details: string }) | null
}

/** The same booking as the provider sees it, without the code */
export interface HostedStay extends Stay {
  can_report: boolean
  report_until: string
  commission: number
  in_question: boolean
  pay_ahead: PayAhead | null
}

export interface Statement {
  id: string
  month: string
  amount: string
  due_on: string
  payment_reference: string
  state: "open" | "overdue" | "paid"
  stays: { number: string; listing_name: string; ends_on: string; amount: string; commission: string }[]
}

export interface Commission {
  percent: number
  restaurant_per_guest: number
  /** Null: no commission is charged yet */
  starts_on: string | null
  how_to_pay: string
  paused: boolean
  next_amount: number
  statements: Statement[]
}

interface Person {
  id: string
  name: string
  email: string
}

export interface StayQuestion extends Stay {
  id: string
  problem: "guest_says_came" | "guest_says_not_came" | "price_differs"
  provider: Person
  guest_paid: string | null
  commission: string
}

export interface StaffStays {
  terms: Pick<Commission, "percent" | "restaurant_per_guest" | "starts_on">
  questions: StayQuestion[]
  statements: (Statement & { provider: Person })[]
  providers: { provider: Person; came: number; no_show: number; questions: number; cancelled: number; paused: boolean }[]
}

// Guests
export const getMyStays = () => apiGet<GuestStay[]>("/stays/mine/")
export const answerStay = (s: GuestStay, body: { came: boolean; paid?: number }) =>
  apiPost<GuestStay>(`/stays/${s.kind}/${s.booking_id}/answer/`, body)
export const sendAheadReference = (s: GuestStay, reference: string) =>
  apiPost<GuestStay>(`/stays/${s.kind}/${s.booking_id}/paid-ahead/`, { reference })
export const getConfirmationLink = (kind: StayKind, bookingId: string) =>
  apiGet<{ url: string }>(`/stays/${kind}/${bookingId}/confirmation/`)

// Providers
export const getHostedStays = () => apiGet<HostedStay[]>("/stays/provider/")
export const recordArrival = (s: HostedStay, body: { code?: string; paid_ahead?: boolean }) =>
  apiPost<HostedStay>(`/stays/${s.kind}/${s.booking_id}/arrived/`, body)
export const reportNoShow = (s: HostedStay) => apiPost<HostedStay>(`/stays/${s.kind}/${s.booking_id}/no-show/`)
export const confirmAheadPayment = (s: HostedStay) =>
  apiPost<HostedStay>(`/stays/${s.kind}/${s.booking_id}/payment-received/`)
export const getCommission = () => apiGet<Commission>("/stays/commission/")
export const sendCommissionReference = (id: string, reference: string) =>
  apiPost<Statement>(`/stays/commission/${id}/paid/`, { reference })

// Staff
export const getStaffStays = () => apiGet<StaffStays>("/stays/admin/")
export const settleStay = (id: string, outcome: "arrived" | "no_show") => apiPost(`/stays/admin/${id}/`, { outcome })
export const confirmCommission = (id: string) => apiPost(`/stays/admin/statements/${id}/received/`)
export const pauseProvider = (userId: string, paused: boolean) => apiPost(`/stays/admin/providers/${userId}/`, { paused })
