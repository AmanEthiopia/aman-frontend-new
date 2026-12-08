import { usdToBirr } from "@/lib/utils/money"
import { apiPost } from "./client"

// ── Chat assistant ────────────────────────────────────────────────────────────

export interface ChatContext {
  page?: string
  itemId?: string
}

export interface ChatHistoryItem {
  role: "user" | "assistant"
  content: string
}

/**
 * Ask the Alga Alle AI assistant (grounded on our live listings, then general
 * knowledge). Throws APIError with a friendly message on failure.
 */
export async function sendAIQuery(
  message: string,
  opts?: { history?: ChatHistoryItem[]; context?: ChatContext },
): Promise<{ response: string }> {
  return apiPost<{ response: string }>("/ai/chat/", {
    message,
    history: opts?.history ?? [],
    context: opts?.context ?? {},
  })
}

// ── Itinerary planner ─────────────────────────────────────────────────────────

export interface ItineraryActivity {
  id: string
  time: string
  type: "hotel" | "restaurant" | "experience" | "transport"
  title: string
  description: string
  price?: number
  duration?: string
  selected: boolean
}

export interface ItineraryDay {
  day: number
  date: string
  city: string
  activities: ItineraryActivity[]
}

export interface ItineraryRequest {
  destination?: string
  days: number
  travelers?: string
  budget?: string
  interests?: string[]
  notes?: string
}

/**
 * Generate a day-by-day itinerary with the AI planner, grounded on our listings.
 */
export async function generateItinerary(
  payload: ItineraryRequest,
): Promise<{ itinerary: ItineraryDay[]; destination: string; days: number }> {
  const plan = await apiPost<{ itinerary: ItineraryDay[]; destination: string; days: number; currency?: string }>("/ai/plan/", payload)
  // Older backends send no currency and answer in dollars, unless the traveler
  // asked for birr in the notes. No single activity costs $2,000, so larger
  // amounts mean the whole plan is already in birr.
  const activities = plan.itinerary.flatMap((day) => day.activities)
  if (plan.currency !== "ETB" && Math.max(0, ...activities.map((a) => a.price ?? 0)) < 2000) {
    for (const a of activities) if (a.price) a.price = usdToBirr(a.price)
  }
  return plan
}
