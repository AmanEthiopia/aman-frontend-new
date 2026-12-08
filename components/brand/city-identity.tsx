/**
 * City identities (brand file, December 2026): each city has one colour, one
 * pattern and one mark. Used on city cards, the home poster and the sign-in wall.
 * Art: public/brand/cities/<key>-pattern.svg (tile) and <key>-mark.svg.
 */
import type * as React from "react"
import { cn } from "@/lib/utils"

export interface CityIdentity {
  key: string
  /** Latin + Amharic names as the brand sets them. */
  name: string
  amharic: string
  line: string
  /** One sentence for the home poster; keep them all about the same length. */
  about: string
  background: string
  /** Darker shade of the city colour, for text panels under the art. */
  panel: string
  panelText: string
  tile: [number, number]
}

export const CITY_IDENTITIES: CityIdentity[] = [
  { key: "addis-ababa", name: "Addis Ababa", amharic: "አዲስ አበባ", line: "New flower, new arrivals.", about: "The highland capital, home of Lucy and coffee on every corner.", background: "#2A8836", panel: "#0F3B1C", panelText: "#FFFFFF", tile: [60, 60] },
  { key: "lalibela", name: "Lalibela", amharic: "ላሊበላ", line: "Eleven churches carved down into living rock, still in daily use.", about: "Eleven churches carved down into living rock, still in daily use.", background: "#C4502F", panel: "#8E3720", panelText: "#FFFFFF", tile: [60, 60] },
  { key: "gondar", name: "Gondar", amharic: "ጎንደር", line: "Castles of the north.", about: "Stone castles of the emperors, side by side in one royal compound.", background: "#0F3B1C", panel: "#18492A", panelText: "#FFFFFF", tile: [40, 40] },
  { key: "harar", name: "Harar", amharic: "ሐረር", line: "A walled city of gates.", about: "A walled old city of narrow lanes, where hyenas are fed at night.", background: "#F2A900", panel: "#151613", panelText: "#FFFFFF", tile: [60, 60] },
  { key: "axum", name: "Axum", amharic: "አክሱም", line: "Where the stones stand.", about: "Tall carved stelae mark the tombs of an ancient trading kingdom.", background: "#F5F4EF", panel: "#0F3B1C", panelText: "#FFFFFF", tile: [40, 34] },
  { key: "bahir-dar", name: "Bahir Dar", amharic: "ባሕር ዳር", line: "The lake, and the river’s start.", about: "Island monasteries on Lake Tana, with the Blue Nile falls close by.", background: "#5C9BD1", panel: "#1F4F7A", panelText: "#FFFFFF", tile: [60, 30] },
]

/** Backend slugs that don't match the brand key. */
const SLUG_ALIASES: Record<string, string> = { lalibella: "lalibela", aksum: "axum" }

export function getCityIdentity(slug: string | null | undefined): CityIdentity | undefined {
  if (!slug) return undefined
  const key = SLUG_ALIASES[slug] ?? slug
  return CITY_IDENTITIES.find((c) => c.key === key)
}

/** Pattern field with the city's mark centred on it. Decorative. */
export function CityArt({
  identity,
  markSize = 110,
  className,
  style,
}: {
  identity: CityIdentity
  markSize?: number
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div
      aria-hidden
      className={cn("flex items-center justify-center overflow-hidden", className)}
      style={{
        backgroundColor: identity.background,
        backgroundImage: `url(/brand/cities/${identity.key}-pattern.svg)`,
        backgroundSize: `${identity.tile[0]}px ${identity.tile[1]}px`,
        ...style,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/brand/cities/${identity.key}-mark.svg`} alt="" width={markSize} height={markSize} draggable={false} />
    </div>
  )
}
