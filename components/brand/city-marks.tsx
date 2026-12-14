/**
 * Animated city identities (design file "Website — home", December 2026).
 * Each city's pattern drifts one tile, and its mark moves in its own way:
 * Addis' flower turns, Lalibela's cross is carved, Gondar's towers rise,
 * Harar's gate opens, Axum's stele lights up, Bahir Dar's boat rows.
 * Keyframes live in globals.css (.ci-*, .drift); reduced motion stops them all.
 */
import { useId } from "react"
import { cn } from "@/lib/utils"

type Pattern = { w: number; h: number; art: React.ReactNode }

const PATTERNS: Record<string, Pattern> = {
  "addis-ababa": {
    w: 60,
    h: 60,
    art: (
      <g fill="#38994A">
        <circle cx="30" cy="30" r="5" />
        <rect x="26" y="12" width="8" height="12" rx="4" />
        <rect x="26" y="36" width="8" height="12" rx="4" />
        <rect x="12" y="26" width="12" height="8" rx="4" />
        <rect x="36" y="26" width="12" height="8" rx="4" />
      </g>
    ),
  },
  lalibela: { w: 60, h: 60, art: <path fill="#B7452A" d="M24 12H36V24H48V36H36V48H24V36H12V24H24Z" /> },
  gondar: {
    w: 40,
    h: 40,
    art: (
      <g fill="#18492A">
        <rect x="0" y="0" width="14" height="10" />
        <rect x="0" y="10" width="40" height="8" />
      </g>
    ),
  },
  harar: {
    w: 60,
    h: 60,
    art: (
      <g fill="#E59F00" stroke="#E59F00">
        <circle cx="30" cy="30" r="20" fill="none" strokeWidth="6" />
        <circle cx="30" cy="30" r="8" />
      </g>
    ),
  },
  axum: {
    w: 40,
    h: 34,
    art: (
      <g fill="#E9E7DE">
        <rect x="8" y="12" width="10" height="10" />
        <rect x="22" y="12" width="10" height="10" />
      </g>
    ),
  },
  "bahir-dar": { w: 60, h: 30, art: <path d="M0 20Q15 6 30 20T60 20" fill="none" stroke="#6BA6DA" strokeWidth="6" /> },
}

const BACKGROUNDS: Record<string, string> = {
  "addis-ababa": "#2A8836",
  lalibela: "#C4502F",
  gondar: "#0F3B1C",
  harar: "#F2A900",
  axum: "#F5F4EF",
  "bahir-dar": "#5C9BD1",
}

/** Each mark starts at a different point in its loop so a row never moves in step. */
const DELAYS: Record<string, string> = {
  "addis-ababa": "0s",
  lalibela: "-0.7s",
  gondar: "-1.4s",
  harar: "-2.1s",
  axum: "-2.8s",
  "bahir-dar": "-3.5s",
}

function Mark({ cityKey }: { cityKey: string }) {
  switch (cityKey) {
    case "addis-ababa":
      return (
        <>
          <g className="ci-spin">
            <g className="ci-bloom" fill="#F2A900">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
                <rect key={r} x="69" y="10" width="22" height="50" rx="11" transform={`rotate(${r} 80 80)`} />
              ))}
            </g>
          </g>
          <circle cx="80" cy="80" r="24" fill="#0F3B1C" />
        </>
      )
    case "lalibela":
      return (
        <>
          <path className="ci-c1" fill="#F5F4EF" d="M55 10H105V55H150V105H105V150H55V105H10V55H55Z" />
          <path className="ci-c2" fill="#C4502F" d="M68 28H92V68H132V92H92V132H68V92H28V68H68Z" />
          <path className="ci-c3" fill="#F5F4EF" d="M76 46H84V76H114V84H84V114H76V84H46V76H76Z" />
        </>
      )
    case "gondar":
      return (
        <>
          <g fill="#F5F4EF">
            <rect x="34" y="72" width="92" height="78" />
            <rect x="62" y="58" width="12" height="14" />
            <rect x="86" y="58" width="12" height="14" />
          </g>
          <path fill="#0F3B1C" d="M68 150V122Q80 104 92 122V150Z" />
          <g className="ci-tl">
            <rect x="18" y="44" width="40" height="106" fill="#F5F4EF" />
            <path fill="#F5F4EF" d="M18 44V40Q18 18 38 18Q58 18 58 40V44Z" />
            <rect className="ci-win" x="30" y="64" width="16" height="20" fill="#0F3B1C" />
          </g>
          <g className="ci-tr">
            <rect x="102" y="30" width="40" height="120" fill="#F5F4EF" />
            <path fill="#F5F4EF" d="M102 30V26Q102 4 122 4Q142 4 142 26V30Z" />
            <rect className="ci-win ci-d2" x="114" y="50" width="16" height="20" fill="#0F3B1C" />
          </g>
        </>
      )
    case "harar":
      return (
        <>
          <rect x="24" y="30" width="112" height="120" fill="#151613" />
          <g fill="#151613">
            <rect className="ci-cr" x="24" y="12" width="20" height="18" />
            <rect className="ci-cr ci-d1" x="58" y="12" width="20" height="18" />
            <rect className="ci-cr ci-d2" x="92" y="12" width="20" height="18" />
            <rect className="ci-cr ci-d3" x="116" y="12" width="20" height="18" />
          </g>
          <path fill="#F2A900" d="M52 150V96Q80 56 108 96V150Z" />
          <path className="ci-door" fill="#2A8836" d="M64 150V100Q80 78 96 100V150Z" />
        </>
      )
    case "axum":
      return (
        <>
          <path fill="#0F3B1C" d="M58 152V44Q58 18 80 10Q102 18 102 44V152Z" />
          <g fill="#F5F4EF">
            <rect className="ci-lt ci-d5" x="66" y="42" width="11" height="13" />
            <rect className="ci-lt ci-d5" x="83" y="42" width="11" height="13" />
            <rect className="ci-lt ci-d3" x="66" y="66" width="11" height="13" />
            <rect className="ci-lt ci-d3" x="83" y="66" width="11" height="13" />
            <rect className="ci-lt ci-d1" x="66" y="90" width="11" height="13" />
            <rect className="ci-lt ci-d1" x="83" y="90" width="11" height="13" />
            <rect x="72" y="118" width="16" height="34" />
          </g>
        </>
      )
    case "bahir-dar":
      return (
        <>
          <g className="ci-rock" fill="#F5F4EF">
            <path d="M12 94Q80 140 148 86Q132 124 80 126Q32 124 12 94Z" />
            <circle cx="82" cy="56" r="12" />
            <rect x="70" y="72" width="24" height="30" rx="8" />
            <g className="ci-oar">
              <rect x="104" y="52" width="10" height="70" rx="5" transform="rotate(-35 109 87)" />
            </g>
          </g>
          <g fill="#F5F4EF">
            <rect className="ci-w1" x="22" y="140" width="52" height="9" rx="4.5" />
            <rect className="ci-w2" x="88" y="148" width="52" height="9" rx="4.5" />
          </g>
        </>
      )
    default:
      return null
  }
}

export function hasAnimatedCity(cityKey: string | undefined): cityKey is string {
  return !!cityKey && cityKey in PATTERNS
}

/** A city's animated mark alone, on a 160 grid. */
export function AnimatedCityMark({ cityKey, size = 120, className }: { cityKey: string; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      width={size}
      height={size}
      aria-hidden
      className={cn("relative", className)}
      style={{ animationDelay: DELAYS[cityKey] }}
    >
      <Mark cityKey={cityKey} />
    </svg>
  )
}

/** Pattern field (drifting) with the city's animated mark centred on it. Decorative. */
export function AnimatedCityArt({
  cityKey,
  markSize = 120,
  className,
}: {
  cityKey: string
  markSize?: number
  className?: string
}) {
  const id = useId().replace(/[^\w-]/g, "")
  const p = PATTERNS[cityKey]
  if (!p) return null
  return (
    <div aria-hidden className={cn("relative flex items-center justify-center overflow-hidden", className)}>
      <svg viewBox="0 0 300 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" className="absolute inset-0">
        <defs>
          <pattern id={`${id}p`} width={p.w} height={p.h} patternUnits="userSpaceOnUse">
            {p.art}
          </pattern>
        </defs>
        <rect width="300" height="300" fill={BACKGROUNDS[cityKey]} />
        <rect
          className="drift"
          x={-p.w}
          y={-p.h}
          width={300 + p.w * 2}
          height={300 + p.h * 2}
          fill={`url(#${id}p)`}
          style={{ "--dx": `${p.w}px`, "--dy": `${p.h}px` } as React.CSSProperties}
        />
      </svg>
      <AnimatedCityMark cityKey={cityKey} size={markSize} />
    </div>
  )
}
