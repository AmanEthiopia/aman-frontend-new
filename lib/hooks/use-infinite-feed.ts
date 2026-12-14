"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/** One page of a feed. `next` is the API's next-page link (or any truthy value) when more remain. */
export interface FeedPage<T> {
  results: T[]
  next?: string | boolean | null
  count?: number
}

export type FetchFeedPage<T> = (page: number) => Promise<FeedPage<T>>

interface Options<T> {
  /** Items are de-duplicated by this key (pages can shift while someone scrolls). */
  getKey: (item: T) => string
  /** How far ahead of the end to start loading the next page. */
  rootMargin?: string
  /** Set false to load only on demand (e.g. when the feed is hidden). */
  enabled?: boolean
  /**
   * Stop auto-loading after this many pages so content below the feed stays
   * reachable; each "Show more" press buys a few more. Default: never stop.
   */
  maxAutoPages?: number
}

/**
 * Non-stop scrolling: loads page 1 whenever `resetKey` changes, then the next
 * page each time the sentinel comes near the viewport. A failed page stops the
 * auto-loading until `retry()` so a flaky network can't loop.
 */
export function useInfiniteFeed<T>(fetchPage: FetchFeedPage<T>, resetKey: string, options: Options<T>) {
  const { getKey, rootMargin = "1200px 0px", enabled = true, maxAutoPages = Infinity } = options
  const [autoBudget, setAutoBudget] = useState(maxAutoPages)
  const [items, setItems] = useState<T[]>([])
  const [total, setTotal] = useState<number | null>(null)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRef = useRef(fetchPage)
  fetchRef.current = fetchPage
  const keyRef = useRef(getKey)
  keyRef.current = getKey
  const busy = useRef(false)
  const generation = useRef(0)

  const load = useCallback(async (nextPage: number) => {
    if (busy.current) return
    busy.current = true
    const gen = generation.current
    if (nextPage === 1) setLoading(true)
    else setLoadingMore(true)
    setError(null)
    try {
      const res = await fetchRef.current(nextPage)
      if (gen !== generation.current) return
      const results = res.results ?? []
      setItems((prev) => {
        if (nextPage === 1) return results
        const seen = new Set(prev.map(keyRef.current))
        return [...prev, ...results.filter((r) => !seen.has(keyRef.current(r)))]
      })
      if (typeof res.count === "number") setTotal(res.count)
      setPage(nextPage)
      setHasMore(!!res.next && results.length > 0)
    } catch (e) {
      if (gen !== generation.current) return
      setError(e instanceof Error && e.message ? e.message : "Something went wrong while loading.")
      if (nextPage === 1) setHasMore(false)
    } finally {
      if (gen === generation.current) {
        busy.current = false
        setLoading(false)
        setLoadingMore(false)
      }
    }
  }, [])

  // Start over when the filters change
  useEffect(() => {
    if (!enabled) return
    generation.current += 1
    busy.current = false
    setItems([])
    setTotal(null)
    setPage(0)
    setHasMore(true)
    setAutoBudget(maxAutoPages)
    load(1)
  }, [resetKey, enabled, load, maxAutoPages])

  const next = useCallback(() => {
    if (!hasMore || error || page === 0) return
    load(page + 1)
  }, [hasMore, error, page, load])

  /** Manual "Show more": loads now and lets the feed run on for a few more pages. */
  const loadMore = useCallback(() => {
    setAutoBudget((b) => (Number.isFinite(b) ? Math.max(b, page) + 3 : b))
    next()
  }, [next, page])

  const autoPaused = page >= autoBudget

  const retry = useCallback(() => {
    setError(null)
    load(page === 0 ? 1 : page + 1)
  }, [page, load])

  // The sentinel: re-observed after every page so a short page that leaves it
  // on screen pulls in the next one straight away.
  const [sentinel, setSentinel] = useState<Element | null>(null)
  useEffect(() => {
    if (!sentinel || !hasMore || error || loading || loadingMore || autoPaused) return
    if (typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) next()
      },
      { rootMargin },
    )
    io.observe(sentinel)
    return () => io.disconnect()
  }, [sentinel, hasMore, error, loading, loadingMore, autoPaused, next, rootMargin, items.length])

  return {
    items,
    total,
    loading,
    loadingMore,
    error,
    hasMore,
    /** True when auto-loading is waiting for a "Show more" press. */
    autoPaused,
    loadMore,
    retry,
    /** Put this on an element after the last item. */
    sentinelRef: setSentinel,
  }
}

/**
 * For endpoints that return everything at once: fetch once, then hand the
 * results out a page at a time so the feed still grows as people scroll.
 */
export function pageLocally<T>(loadAll: () => Promise<T[]>, pageSize = 16): FetchFeedPage<T> {
  let all: Promise<T[]> | null = null
  return async (page) => {
    all ??= loadAll()
    let list: T[]
    try {
      list = await all
    } catch (e) {
      all = null
      throw e
    }
    const start = (page - 1) * pageSize
    return {
      results: list.slice(start, start + pageSize),
      next: start + pageSize < list.length,
      count: list.length,
    }
  }
}
