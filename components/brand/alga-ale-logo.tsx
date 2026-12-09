/**
 * Alga Alle logo system (brand file, December 2026).
 * Single source of truth for traveler + provider + admin.
 *
 * Colour pairing:
 *   on white / paper   bed + lettering Alga green, Latin name Forest
 *   on Forest / Night  bed + lettering Mint, Latin name off-white
 *   on Alga green      everything off-white (never green on green)
 *   on Mint            everything Forest
 */
import { BedThinking } from "./bed-loader"
import { LOCKUPS } from "./lockups"

/** Official Latin spelling of the brand (Amharic: አልጋ አለ). Change it here only. */
export const BRAND_WORDMARK = "Alga Alle"

const MARK_PATH =
  "M1431.02 818.65H624.6C624.51 735.28 557.29 667.66 474.08 666.89V666.85H333.29V959.44H1431.02C1478.65 959.44 1518.15 994.92 1524.47 1040.85H333.29V1333.44H474.08V1181.63H1525.36V1333.44H1666.15V1053.78C1666.15 924.13 1560.67 818.65 1431.02 818.65Z"

export type AlgaAleTone = "brand" | "green" | "light" | "mint" | "mono" | "current"

const MARK_TONE: Record<AlgaAleTone, string> = {
  brand: "fill-[#278733] dark:fill-[#7BD389]",
  green: "fill-[#278733]",
  light: "fill-[#F5F5F5]",
  mint: "fill-[#7BD389]",
  mono: "fill-black",
  current: "fill-current",
}

interface MarkProps {
  /** Mark width in px; height is half. */
  size?: number
  tone?: AlgaAleTone
  /** Accessible label; pass `null` when the mark is decorative. */
  title?: string | null
  className?: string
}

export function AlgaAleMark({ size = 36, tone = "brand", title = "Alga Alle", className = "" }: MarkProps) {
  return (
    <svg
      viewBox="333 666 1334 668"
      width={size}
      height={size / 2}
      // inline style so parent rules like Button's `[&_svg]:size-4` can't squash it
      style={{ width: size, height: size / 2 }}
      role={title ? "img" : undefined}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
      className={`shrink-0 ${MARK_TONE[tone]} ${className}`}
    >
      <path d={MARK_PATH} />
    </svg>
  )
}

/** AI request in flight (planner, assistant). */
export function AlgaAleMarkLoader({
  size = 32,
  label = "Alga Alle AI is thinking",
  className = "",
}: {
  /** Bed width in px. */
  size?: number
  tone?: AlgaAleTone
  label?: string
  className?: string
}) {
  return <BedThinking size={size / 2} label={label} showLabel={false} className={className} />
}

export type LockupSurface = "auto" | "light" | "dark" | "green" | "mint"

const SURFACE: Record<LockupSurface, { mark: string; name: string }> = {
  auto: { mark: "fill-[#278733] dark:fill-[#7BD389]", name: "fill-[#0F3B1C] dark:fill-[#F5F5F5]" },
  light: { mark: "fill-[#278733]", name: "fill-[#0F3B1C]" },
  dark: { mark: "fill-[#7BD389]", name: "fill-[#F5F5F5]" },
  green: { mark: "fill-[#F5F5F5]", name: "fill-[#F5F5F5]" },
  mint: { mark: "fill-[#0F3B1C]", name: "fill-[#0F3B1C]" },
}

/**
 * Logo lockup.
 *   wordmark  bed + Alga Alle (headers, sign-in)
 *   full      bed + አልጋ አለ! + Alga Alle (footers, brand moments)
 *   stacked   for squares and avatars
 */
export function AlgaAleLockup({
  variant = "wordmark",
  surface = "auto",
  height = 32,
  className = "",
}: {
  variant?: keyof typeof LOCKUPS
  /** What the logo sits on. "auto" follows light / dark mode. */
  surface?: LockupSurface
  height?: number
  className?: string
}) {
  const lockup = LOCKUPS[variant]
  return (
    <svg
      viewBox={lockup.viewBox}
      style={{ height, width: height * lockup.ratio }}
      role="img"
      aria-label={`${BRAND_WORDMARK} — አልጋ አለ`}
      className={`max-w-full shrink-0 ${className}`}
    >
      {lockup.shapes.map(({ el: El, role, attrs }, i) => (
        <El key={i} {...attrs} className={SURFACE[surface][role]} />
      ))}
    </svg>
  )
}

interface AlgaAleWordmarkProps {
  /** Lockup height in px. */
  size?: number
  /** Use on dark/green backgrounds. */
  reverse?: boolean
  className?: string
}

/** Bed + Latin name: the everyday header logo. */
export function AlgaAleWordmark({ size = 36, reverse = false, className = "" }: AlgaAleWordmarkProps) {
  return <AlgaAleLockup height={size} surface={reverse ? "dark" : "auto"} className={className} />
}
