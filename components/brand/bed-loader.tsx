/**
 * "Every wait is a bed being made." One motion for every wait in the product:
 * the headboard and legs stay as drawn, only the mattress grows (1.2s,
 * ease-in-out, out and back). Keyframes live in globals.css (.bed-loop).
 *
 *   <BedLoader />     replaces the spinning Loader2 (buttons, pages, refresh)
 *   <BedThinking />   AI planner / assistant: three dots rise from the headboard
 *   <BedProgress />   determinate bar: planner steps, photo uploads
 *
 * Reduced motion: loaders rest, dots stay visible, progress keeps its number.
 */
import * as React from "react"
import { cn } from "@/lib/utils"

const BED =
  "M1431.02 818.65H624.6C624.51 735.28 557.29 667.66 474.08 666.89V666.85H333.29V959.44H1431.02C1478.65 959.44 1518.15 994.92 1524.47 1040.85H333.29V1333.44H474.08V1181.63H1525.36V1333.44H1666.15V1053.78C1666.15 924.13 1560.67 818.65 1431.02 818.65Z"

interface BedLoaderProps {
  /** Bed height in px. The design uses 14 in buttons, then 16, 24 and 48. */
  size?: number
  className?: string
  label?: string
}

/**
 * Height for the spinner classes this replaced (`h-4 w-4 animate-spin`), so
 * existing call sites keep working after the import swap.
 */
function heightFromClass(className: string): number {
  const h = Number(/(?:^|\s)(?:h|size)-(\d+(?:\.\d+)?)/.exec(className)?.[1] ?? 4)
  if (h <= 5) return 14
  return h <= 8 ? 24 : 48
}

export function BedLoader({ size, className = "", label = "Loading" }: BedLoaderProps) {
  const id = React.useId().replace(/[^\w-]/g, "")
  const height = size ?? heightFromClass(className)
  // A lone small loader usually sits in an icon-only button: give it a shorter stretch so it fits.
  const compact = size === undefined && height === 14 && !/(?:^|\s)(?:mr|ml|mb)-/.test(className)
  const stretch = compact ? 160 : 700
  const boxWidth = 1334 + stretch
  const cleaned = className.replace(/(?:^|\s)(?:animate-spin|(?:h|w|size)-[\d.]+)(?=\s|$)/g, " ")
  const h = compact ? 12 : height

  return (
    <svg
      viewBox={`${333 - stretch / 2} 666 ${boxWidth} 668`}
      role="img"
      aria-label={label}
      className={cn("bed-loop inline-block shrink-0", cleaned)}
      // Inline size: parents such as Button force `[&_svg]:size-4`
      style={
        {
          height: h,
          width: (h * boxWidth) / 668,
          "--bed-k": 1 + stretch / 10,
          "--bed-t": `${stretch}px`,
        } as React.CSSProperties
      }
      fill="currentColor"
    >
      <defs>
        <clipPath id={`${id}l`}>
          <rect x="-9000" y="0" width="10000" height="2000" />
        </clipPath>
        <clipPath id={`${id}r`}>
          <rect x="1000" y="0" width="12000" height="2000" />
        </clipPath>
      </defs>
      <g className="bed-centre">
        <path clipPath={`url(#${id}l)`} d={BED} />
        <rect className="bed-mattress" x="995" y="818.65" width="10" height="140.79" />
        <rect className="bed-mattress" x="995" y="1040.85" width="10" height="140.78" />
        <g className="bed-foot">
          <path clipPath={`url(#${id}r)`} d={BED} />
        </g>
      </g>
    </svg>
  )
}

/** Same name as the lucide spinner, so pages switch over by import. */
export const Loader2 = BedLoader

/** AI at work: dots rise from the headboard, 1.8s, staggered 0.3s. */
export function BedThinking({
  size = 52,
  label = "Planning your trip…",
  showLabel = true,
  className,
}: {
  size?: number
  label?: string
  showLabel?: boolean
  className?: string
}) {
  const s = size / 52
  const dots = [
    { left: 8, top: 18, d: 10, delay: 0 },
    { left: 24, top: 6, d: 8, delay: 0.3 },
    { left: 38, top: -4, d: 6, delay: 0.6 },
  ]
  return (
    <span role="status" aria-live="polite" className={cn("inline-flex flex-col items-center gap-4 text-primary", className)}>
      <span className="relative inline-block" style={{ paddingTop: 34 * s }}>
        {dots.map((d) => (
          <span
            key={d.left}
            aria-hidden
            className="bed-dot absolute rounded-full bg-current"
            style={{ left: d.left * s, top: d.top * s, width: d.d * s, height: d.d * s, animationDelay: `${d.delay}s` }}
          />
        ))}
        <svg viewBox="333 666 1334 668" style={{ height: size, width: size * 2 }} fill="currentColor" aria-hidden>
          <path d={BED} />
        </svg>
      </span>
      <span className={showLabel ? "text-[15px] font-semibold text-foreground" : "sr-only"}>{label}</span>
    </span>
  )
}

/**
 * The bed is the bar: it grows from its resting shape to the full width.
 * Built from three pieces so the headboard and foot never distort.
 */
export function BedProgress({
  value,
  height = 16,
  label = "Progress",
  className,
}: {
  value: number
  height?: number
  label?: string
  className?: string
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  const cap = height // each end piece is half of the 2:1 mark
  const band = { left: -1, right: -1, height: "21.2%" } as const
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("w-full text-primary", className)}
    >
      <div
        className="flex transition-[width] duration-[450ms] ease-[cubic-bezier(.65,0,.35,1)] motion-reduce:transition-none"
        style={{ height, width: `calc(${cap * 2}px + (100% - ${cap * 2}px) * ${pct / 100})` }}
      >
        <svg viewBox="333.29 666.85 666.43 666.59" style={{ width: cap, height }} className="shrink-0" fill="currentColor" aria-hidden>
          <path d={BED} />
        </svg>
        <span className="relative min-w-0 flex-1">
          <span className="absolute bg-current" style={{ ...band, top: "22.77%" }} />
          <span className="absolute bg-current" style={{ ...band, top: "56.1%" }} />
        </span>
        <svg viewBox="999.72 666.85 666.43 666.59" style={{ width: cap, height }} className="shrink-0" fill="currentColor" aria-hidden>
          <path d={BED} />
        </svg>
      </div>
    </div>
  )
}

/** Faint bed that sits where a photo will land (skeletons, missing photos). */
export function BedPlaceholder({ className, height = 40 }: { className?: string; height?: number }) {
  return (
    <svg viewBox="333 666 1334 668" style={{ height, width: height * 2 }} fill="currentColor" aria-hidden className={cn("text-[#DFDCD2] dark:text-[#24583A]", className)}>
      <path d={BED} />
    </svg>
  )
}
