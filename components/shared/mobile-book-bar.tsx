import type { ReactNode } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

/**
 * Phones: price and the main action stay under the thumb (app design, hotel
 * screen). While it's on the page the bottom tabs step aside (see globals.css).
 */
export function MobileBookBar({
  price,
  detail,
  href,
  label = "Book now",
  className,
}: {
  price: ReactNode
  /** Second line, e.g. "a night · you won't be charged yet" */
  detail?: ReactNode
  href: string
  label?: string
  className?: string
}) {
  return (
    <div
      data-book-bar
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 bg-background/95 px-5 pt-3.5 shadow-[0_-1px_0_var(--border)] backdrop-blur-md lg:hidden",
        className,
      )}
      style={{ paddingBottom: "max(env(safe-area-inset-bottom), 14px)" }}
    >
      <p className="min-w-0 text-sm leading-snug">
        <b className="text-[17px]">{price}</b>
        {detail && <span className="block truncate text-muted-foreground">{detail}</span>}
      </p>
      <Link
        href={href}
        className="go flex-none rounded-[12px] bg-primary px-[26px] py-[15px] text-base font-semibold text-primary-foreground hover:bg-[#1E6B2A] dark:hover:bg-primary/90"
      >
        {label}
      </Link>
    </div>
  )
}
