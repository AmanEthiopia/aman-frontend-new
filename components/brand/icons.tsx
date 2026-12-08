/**
 * Alga Alle icon set — "icons drawn like the bed": 6-unit bands on a 48 grid,
 * square cuts, one rounded turn. Paths come straight from the December 2026
 * brand file.
 *
 * Exports reuse the lucide-react names they replace, so a page switches over by
 * changing its import only. Icons the brand set doesn't draw stay on lucide.
 * Smallest intended size is 20px.
 */
import * as React from "react"
import type { LucideIcon, LucideProps } from "lucide-react"

function make(name: string, strokes: string[], fills: string[] = []): LucideIcon {
  const Icon = React.forwardRef<SVGSVGElement, LucideProps>(function BrandIcon(
    // absoluteStrokeWidth / strokeWidth are lucide-only: the band width is part of the drawing
    { size = 24, color = "currentColor", strokeWidth: _sw, absoluteStrokeWidth: _asw, children, ...props },
    ref,
  ) {
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        width={size}
        height={size}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="butt"
        strokeLinejoin="miter"
        aria-hidden={props["aria-label"] ? undefined : true}
        {...props}
      >
        {strokes.map((d) => (
          <path key={d} d={d} />
        ))}
        {fills.map((d) => (
          <path key={d} d={d} fill={color} stroke="none" />
        ))}
        {children}
      </svg>
    )
  })
  Icon.displayName = name
  return Icon as unknown as LucideIcon
}

/** The bed, centred on the same 48 grid as the other icons. */
const BED_48 =
  "M 39.53 17.47 H 10.49 C 10.49 14.46 8.07 12.03 5.07 12 V 12 H 0 V 22.54 H 39.53 C 41.25 22.54 42.67 23.81 42.9 25.47 H 0 V 36.01 H 5.07 V 30.54 H 42.93 V 36.01 H 48 V 25.93 C 48 21.27 44.2 17.47 39.53 17.47 Z"

export const Hotel = make("Hotel", [], [BED_48])
export const BedDouble = Hotel
export const Bed = Hotel
export const Utensils = make("Utensils", ["M8 4V16Q8 22 14 22Q20 22 20 16V4", "M14 22V44", "M14 4V14", "M34 44V4Q42 8 42 24H34"])
export const UtensilsCrossed = Utensils
export const Car = make("Car", ["M5 33V23H12L17 12H31L36 23H43V33Z"], ["M14 37a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z", "M26 37a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z"])
export const Compass = make("Compass", ["M8 21H34V30Q34 41 21 41Q8 41 8 30Z", "M34 24H38Q43 24 43 29Q43 34 38 34H34", "M16 4V14", "M26 4V14"])
export const MapPin = make("MapPin", ["M24 43L12 27A14 14 0 1 1 36 27Z"], ["M20 19h8v8h-8Z"])
export const Languages = make("Languages", ["M5 7H28V24H14L5 31Z", "M33 17H43V39L36 33H19V29"])
export const Sparkles = make("Sparkles", [], ["M24 3Q24 24 45 24Q24 24 24 45Q24 24 3 24Q24 24 24 3Z"])
export const Search = make("Search", ["M20 8A12 12 0 1 0 20.01 8Z", "M29 29L43 43"])
export const Home = make("Home", ["M6 43V19L24 6L42 19V43H31V30H17V43Z"])
export const Calendar = make("Calendar", ["M6 11H42V42H6Z", "M6 20H42", "M16 4V14", "M32 4V14"], ["M27 28h8v8h-8Z"])
export const CalendarDays = Calendar
export const Map = make("Map", ["M12 40H31Q39 40 39 32Q39 24 31 24H17Q9 24 9 16Q9 8 17 8H36"], ["M3 35h10v10H3Z", "M35 3h10v10H35Z"])
export const MessageSquare = make("MessageSquare", ["M6 8H42V32H20L10 41V32H6Z"])
export const MessageCircle = MessageSquare
export const Heart = make("Heart", ["M24 42L8 26A9 9 0 0 1 24 12A9 9 0 0 1 40 26Z"])
export const ShieldCheck = make("ShieldCheck", ["M24 4L40 10V24Q40 38 24 44Q8 38 8 24V10Z", "M16 24L22 30L33 18"])
export const Shield = ShieldCheck
export const User = make("User", ["M24 7A8 8 0 1 0 24.01 7Z", "M8 44V40Q8 28 20 28H28Q40 28 40 40V44"])
export const Crown = make("Crown", ["M10 35Q10 15 24 15Q38 15 38 35Z", "M5 38H43", "M24 8V15"])
export const Cities = make("Cities", ["M8 43V19Q8 6 24 6Q40 6 40 19V43", "M18 43V30Q18 24 24 24Q30 24 30 30V43"])
export const AlertTriangle = make("AlertTriangle", ["M24 6L44 41H4Z", "M24 18V29"], ["M21 33h6v6h-6Z"])
export const X = make("X", ["M10 10L38 38", "M38 10L10 38"])
export const ChevronDown = make("ChevronDown", ["M10 17L24 31L38 17"])
export const Globe = make("Globe", ["M24 5A19 19 0 1 0 24.01 5Z", "M5 24H43", "M24 5Q34 14 34 24Q34 34 24 43", "M24 5Q14 14 14 24Q14 34 24 43"])
export const ArrowRight = make("ArrowRight", ["M6 24H38", "M26 12L38 24L26 36"])
export const Camera = make("Camera", ["M5 15H14L18 8H30L34 15H43V40H5Z", "M24 20A7 7 0 1 0 24.01 20Z"])
export const Wifi = make("Wifi", ["M6 19A26 26 0 0 1 42 19", "M13 27A15 15 0 0 1 35 27"], ["M20 34h8v8h-8Z"])
export const HotWater = make("HotWater", ["M24 5L37 27A13 13 0 1 1 11 27Z"])
export const BackupPower = make("BackupPower", [], ["M28 3L9 27H22L19 45L39 20H26Z"])
export const Breakfast = make("Breakfast", ["M5 21H43Q43 40 24 40Q5 40 5 21Z", "M14 45H34"])
