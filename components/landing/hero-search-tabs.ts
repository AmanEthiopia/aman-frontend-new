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
    label: "Hotels",
    icon: Hotel,
    route: "/hotels",
    where: "Where",
    whereHint: "City or hotel",
    when: "Check in – out",
    whenHint: "Add dates",
    whenType: "range",
    who: "Guests",
    whoUnit: "guests",
    cta: "Search hotels",
  },
  {
    key: "restaurants",
    label: "Restaurants",
    icon: Utensils,
    route: "/restaurants",
    flag: "RESTAURANTS",
    where: "Where",
    whereHint: "Bole, Piassa, Kazanchis…",
    when: "When",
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
    where: "Pickup",
    whereHint: "Bole International Airport",
    when: "Arrival",
    whenHint: "Add flight time",
    whenType: "datetime-local",
    who: "Riders",
    whoUnit: "people",
    cta: "Book a ride",
  },
  {
    key: "experiences",
    label: "Experiences",
    icon: Compass,
    route: "/experiences",
    flag: "EXPERIENCES",
    where: "Where",
    whereHint: "Simien, Lalibela, Danakil…",
    when: "When",
    whenHint: "Any dates",
    whenType: "date",
    who: "Group",
    whoUnit: "people",
    cta: "Find experiences",
  },
]
