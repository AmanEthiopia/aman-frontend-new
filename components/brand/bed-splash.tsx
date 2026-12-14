/**
 * Splash and page load (Loaders board): the bed stretches across once, then the
 * wordmark settles in. 3.6s loop. Appears only after 300ms so quick
 * navigations never flash it.
 */
import { AlgaAleLockup } from "@/components/brand/alga-ale-logo"

const BED =
  "M1431.02 818.65H624.6C624.51 735.28 557.29 667.66 474.08 666.89V666.85H333.29V959.44H1431.02C1478.65 959.44 1518.15 994.92 1524.47 1040.85H333.29V1333.44H474.08V1181.63H1525.36V1333.44H1666.15V1053.78C1666.15 924.13 1560.67 818.65 1431.02 818.65Z"

export function BedSplash({ label = "Loading" }: { label?: string }) {
  const stretch = 2400
  return (
    <div
      role="status"
      aria-label={label}
      className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-6 opacity-0 [animation:splash-in_300ms_ease-out_300ms_forwards] motion-reduce:opacity-100 motion-reduce:[animation:none]"
    >
      <svg
        viewBox={`333 666 ${1334 + stretch} 668`}
        className="bed-once h-8 w-auto max-w-[80vw] overflow-visible text-primary md:h-10"
        style={{ "--bed-k": 1 + stretch / 10, "--bed-t": `${stretch}px` } as React.CSSProperties}
        fill="currentColor"
        aria-hidden
      >
        <defs>
          <clipPath id="splash-l">
            <rect x="-9000" y="0" width="10000" height="2000" />
          </clipPath>
          <clipPath id="splash-r">
            <rect x="1000" y="0" width="12000" height="2000" />
          </clipPath>
        </defs>
        <path clipPath="url(#splash-l)" d={BED} />
        <rect className="bed-mattress" x="995" y="818.65" width="10" height="140.79" />
        <rect className="bed-mattress" x="995" y="1040.85" width="10" height="140.78" />
        <g className="bed-foot">
          <path clipPath="url(#splash-r)" d={BED} />
        </g>
      </svg>
      <div className="splash-word">
        <AlgaAleLockup variant="full" height={34} />
      </div>
    </div>
  )
}
