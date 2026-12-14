"use client"

import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { BedLoader, BedPlaceholder } from "@/components/brand/bed-loader"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/**
 * Pinterest-style masonry. Cards keep their own heights, so neighbours never
 * line up: that unevenness is the point, it pulls the eye down the page.
 *
 * Each item goes into whichever column is shortest so far, using an estimated
 * height (`getRatio`: height ÷ width). Earlier items never move when more are
 * appended, so the feed can grow forever without the page jumping.
 */
interface MasonryProps<T> {
  items: T[]
  getKey: (item: T) => string
  /** Estimated height ÷ width of the rendered card, text included. */
  getRatio: (item: T, index: number) => number
  renderItem: (item: T, index: number) => ReactNode
  /** Columns are at least this wide; there are always at least two. */
  minColumnWidth?: number
  maxColumns?: number
  className?: string
}

const useIsoLayoutEffect = typeof window === "undefined" ? () => {} : useLayoutEffect

function gapFor(width: number) {
  return width < 640 ? 12 : 20
}

export function useColumnCount(minColumnWidth: number, maxColumns: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<{ columns: number; gap: number } | null>(null)

  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const w = el.clientWidth
      if (!w) return
      const gap = gapFor(window.innerWidth)
      const columns = Math.max(2, Math.min(maxColumns, Math.floor((w + gap) / (minColumnWidth + gap))))
      setState((s) => (s && s.columns === columns && s.gap === gap ? s : { columns, gap }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [minColumnWidth, maxColumns])

  return [ref, state] as const
}

export function Masonry<T>({
  items,
  getKey,
  getRatio,
  renderItem,
  minColumnWidth = 250,
  maxColumns = 5,
  className,
}: MasonryProps<T>) {
  const [ref, layout] = useColumnCount(minColumnWidth, maxColumns)

  const columns = useMemo(() => {
    if (!layout) return null
    const cols: { item: T; index: number }[][] = Array.from({ length: layout.columns }, () => [])
    const heights = new Array(layout.columns).fill(0)
    items.forEach((item, index) => {
      let shortest = 0
      for (let c = 1; c < heights.length; c++) if (heights[c] < heights[shortest] - 0.01) shortest = c
      cols[shortest].push({ item, index })
      heights[shortest] += getRatio(item, index) + 0.08
    })
    return cols
  }, [items, layout, getRatio])

  return (
    <div ref={ref} role="list" className={cn("w-full", className)}>
      {columns && layout ? (
        <div className="flex items-start" style={{ gap: layout.gap }}>
          {columns.map((col, c) => (
            <div key={c} className="flex min-w-0 flex-1 flex-col" style={{ gap: layout.gap + 4 }}>
              {col.map(({ item, index }) => (
                <div
                  key={getKey(item)}
                  role="listitem"
                  className="pin-in"
                  style={{ animationDelay: `${(index % 6) * 45}ms` }}
                >
                  {renderItem(item, index)}
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        // Before the first measure (server render): plain CSS columns
        <div className="columns-2 gap-3 sm:gap-5 md:columns-3 lg:columns-4">
          {items.map((item, index) => (
            <div key={getKey(item)} role="listitem" className="mb-4 break-inside-avoid sm:mb-6">
              {renderItem(item, index)}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/** Uneven skeleton pins: paper pulse, a faint bed where each photo will land. */
const SKELETON_RATIOS = [4 / 3, 1, 5 / 4, 3 / 2, 3 / 4, 5 / 3, 1, 4 / 3, 3 / 2, 4 / 5, 5 / 4, 1]

export function MasonrySkeleton({ count = 12, className }: { count?: number; className?: string }) {
  const items = useMemo(() => Array.from({ length: count }, (_, i) => i), [count])
  return (
    <div aria-busy="true" aria-label="Loading" className={className}>
      <Masonry
        items={items}
        getKey={(i) => String(i)}
        getRatio={(i) => SKELETON_RATIOS[i % SKELETON_RATIOS.length] + 0.22}
        renderItem={(i) => (
          <div className="flex flex-col gap-2.5">
            <Skeleton
              className="flex items-center justify-center rounded-2xl sm:rounded-[22px]"
              style={{ aspectRatio: String(1 / SKELETON_RATIOS[i % SKELETON_RATIOS.length]) }}
            >
              <BedPlaceholder height={32} />
            </Skeleton>
            <Skeleton className="h-4 w-[70%] rounded-lg" />
            <Skeleton className="h-3.5 w-[45%] rounded-md" />
          </div>
        )}
      />
    </div>
  )
}

/**
 * What sits under a feed: the sentinel that pulls in the next page, the bed
 * loader while it comes, a retry if it failed, and a quiet end line.
 */
export function FeedFooter({
  sentinelRef,
  loadingMore,
  hasMore,
  error,
  onRetry,
  onMore,
  shown,
  autoPaused = false,
  endLabel = "That’s everything for now.",
  className,
}: {
  sentinelRef: (el: Element | null) => void
  loadingMore: boolean
  hasMore: boolean
  error: string | null
  onRetry: () => void
  /** Manual fallback for anyone the auto-loading misses (keyboard users, old browsers). */
  onMore: () => void
  shown: number
  /** Auto-loading is waiting: offer the button. Otherwise the sentinel does the work. */
  autoPaused?: boolean
  endLabel?: string
  className?: string
}) {
  if (shown === 0) return null
  return (
    <div className={cn("flex flex-col items-center gap-4 pt-10", className)}>
      <div ref={sentinelRef} aria-hidden className="h-px w-full" />
      {error ? (
        <div role="alert" className="flex flex-col items-center gap-3 text-center">
          <p className="text-[15px] text-muted-foreground">We couldn’t load more just now.</p>
          <button
            type="button"
            onClick={onRetry}
            className="go rounded-[14px] bg-forest px-[30px] py-4 font-semibold text-white hover:bg-[#18492A] dark:bg-mint dark:text-forest"
          >
            Try again
          </button>
        </div>
      ) : loadingMore ? (
        <span role="status" className="flex items-center gap-3 py-3 text-[15px] font-semibold text-primary">
          <BedLoader size={24} label="Loading more" />
          <span className="text-foreground">Making more beds…</span>
        </span>
      ) : hasMore && !autoPaused ? (
        <span className="h-12" />
      ) : hasMore ? (
        <button
          type="button"
          onClick={onMore}
          className="go rounded-[14px] bg-forest px-[30px] py-4 font-semibold text-white hover:bg-[#18492A] dark:bg-mint dark:text-forest"
        >
          Show more places
        </button>
      ) : (
        <p className="flex items-center gap-3 text-[15px] text-muted-foreground">
          <span className="h-px w-10 bg-border" />
          {endLabel}
          <span className="h-px w-10 bg-border" />
        </p>
      )}
    </div>
  )
}
