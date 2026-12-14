import type { LucideIcon } from "lucide-react"
import { Car, Compass, Hotel, Utensils } from "@/components/brand/icons"
import type { FEATURES } from "@/lib/config/features"

type FeatureFlag = keyof typeof FEATURES

export type HeroSearchTab = {
  key: string
  label: string
  icon: LucideIcon
  /** Existing listing route the search submits to (reads `?search=`). */
  route: string
  flag?: FeatureFlag
  where: string
  whereHint: string
  when: string
  whenHint: string
  /** Transport picks a flight time, everything else a day. */
  whenType: "range" | "date" | "datetime-local"
  who: string
  whoUnit: string
  cta: string
}

export const HERO_SEARCH_TABS: HeroSearchTab[] = [
  {
    key: "hotels",
    label: "Hotels & Stays",
    icon: Hotel,
    route: "/hotels",
    where: "Where are you staying?",
    whereHint: "Lalibela, Gondar, Bole…",
    when: "Check in – check out",
    whenHint: "Add dates",
    whenType: "range",
    who: "Guests",
    whoUnit: "guests",
    cta: "Find a bed",
  },
  {
    key: "restaurants",
    label: "Restaurants",
    icon: Utensils,
    route: "/restaurants",
    flag: "RESTAURANTS",
    where: "Which city?",
    whereHint: "Bole, Piassa, Kazanchis…",
    when: "Date",
    whenHint: "Tonight",
    whenType: "date",
    who: "Party",
    whoUnit: "people",
    cta: "Find a table",
  },
  {
    key: "transport",
    label: "Transport",
    icon: Car,
    route: "/transport",
    flag: "TRANSPORT",
    where: "Pick up from",
    whereHint: "Bole International Airport",
    when: "Pick-up time",
    whenHint: "Add flight time",
    whenType: "datetime-local",
    who: "Riders",
    whoUnit: "people",
    cta: "Find a ride",
  },
  {
    key: "experiences",
    label: "Experiences",
    icon: Compass,
    route: "/experiences",
    flag: "EXPERIENCES",
    where: "Where?",
    whereHint: "Simien, Lalibela, Danakil…",
    when: "Which day?",
    whenHint: "Any dates",
    whenType: "date",
    who: "Group",
    whoUnit: "people",
    cta: "Find an experience",
  },
]
