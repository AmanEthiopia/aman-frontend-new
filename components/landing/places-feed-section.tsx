"use client"

import { useCallback, useMemo, useState } from "react"
import { FeedFooter, Masonry, MasonrySkeleton } from "@/components/shared/masonry"
import { entryRatio, NotePin, PinCard, pinRatio, withNotes, type FeedEntry, type Note, type Pin } from "@/components/shared/pin-card"
import { experiencePin, hotelPin, restaurantPin, transportPin } from "@/components/shared/pins"
import { getExperiencesPaginated } from "@/lib/api/experiences"
import { searchHotels } from "@/lib/api/hotels"
import { getRestaurantsPaginated } from "@/lib/api/restaurants"
import { getTransportsPaginated } from "@/lib/api/transport"
import { FEATURES } from "@/lib/config/features"
import { useInfiniteFeed, type FeedPage } from "@/lib/hooks/use-infinite-feed"
import { useMoney, type Money } from "@/lib/hooks/use-money"
import { cn } from "@/lib/utils"

type Kind = "hotels" | "experiences" | "restaurants" | "transport"

interface Source {
  kind: Kind
  label: string
  fetch: (page: number, size: number, money: Money) => Promise<FeedPage<Pin>>
}

const SOURCES: Source[] = [
  {
    kind: "hotels",
    label: "Hotels",
    fetch: async (page, size) => {
      const r = await searchHotels({ page, page_size: size })
      return { results: (r.results ?? []).map(hotelPin), next: r.next, count: r.count }
    },
  },
  ...(FEATURES.EXPERIENCES
    ? [{
        kind: "experiences" as const,
        label: "Experiences",
        fetch: async (page: number, size: number) => {
          const r = await getExperiencesPaginated({ page, page_size: size })
          return { results: (r.results ?? []).map(experiencePin), next: r.next, count: r.count }
        },
      }]
    : []),
  ...(FEATURES.RESTAURANTS
    ? [{
        kind: "restaurants" as const,
        label: "Restaurants",
        fetch: async (page: number, size: number, money: Money) => {
          const r = await getRestaurantsPaginated({ page, page_size: size })
          return { results: (r.results ?? []).map((x) => restaurantPin(x, money)), next: r.next, count: r.count }
        },
      }]
    : []),
  ...(FEATURES.TRANSPORT
    ? [{
        kind: "transport" as const,
        label: "Transport",
        fetch: async (page: number, size: number, money: Money) => {
          const r = await getTransportsPaginated({ page, page_size: size })
          return { results: (r.results ?? []).map((x) => transportPin(x, money)), next: r.next, count: r.count }
        },
      }]
    : []),
]

/** One season note at a time, so the feed never shows a festival that's months away. */
function seasonNote(): Note {
  const month = new Date().getMonth()
  if (month === 11 || month === 0) {
    return {
      key: "timket",
      title: "Planning for Timket?",
      text: "Gondar and Lalibela fill up first in January. The planner can line up a room while you decide.",
      cta: "Ask the AI Planner",
      href: FEATURES.AI_PLANNER ? "/planner" : "/hotels?search=Gondar",
      tone: "forest",
      ratio: 1.12,
    }
  }
  if (month === 8) {
    return {
      key: "meskel",
      title: "Here for Meskel?",
      text: "Addis fills up around Meskel Square in late September. Book your bed early.",
      cta: "Stays in Addis",
      href: "/hotels?search=Addis",
      tone: "forest",
      ratio: 1.12,
    }
  }
  return {
    key: "start",
    title: "Not sure where to start?",
    text: "Tell the planner your days and budget. It builds the trip from places listed here.",
    cta: FEATURES.AI_PLANNER ? "Ask the AI Planner" : "Browse cities",
    href: FEATURES.AI_PLANNER ? "/planner" : "/cities",
    tone: "forest",
    ratio: 1.12,
  }
}

const NOTES: Note[] = [
  seasonNote(),
  {
    key: "concierge",
    title: "Travelling for work?",
    text: "Premium Concierge books, checks and stays on call for the whole trip.",
    cta: "Request a concierge",
    href: "/concierge",
    tone: "adey",
    ratio: 0.95,
  },
  {
    key: "host",
    title: "Have a bed to offer?",
    text: "List your hotel, restaurant, car or tour with Alga Alle and reach travellers from home and abroad.",
    cta: "Partner with us",
    href: "/host",
    tone: "mint",
    ratio: 1.02,
  },
]

/** Round-robin, so "All" reads hotel, experience, restaurant, ride… like the design. */
function interleave<T>(lists: T[][]): T[] {
  const out: T[] = []
  const longest = Math.max(0, ...lists.map((l) => l.length))
  for (let i = 0; i < longest; i++) for (const l of lists) if (l[i]) out.push(l[i])
  return out
}

const getKey = (p: Pin) => p.key
const ratioOf = (e: FeedEntry<Pin>) => entryRatio(e, pinRatio)

export function PlacesFeedSection() {
  const money = useMoney()
  const [filter, setFilter] = useState<Kind | "all">("all")

  const fetchPage = useCallback(
    async (page: number): Promise<FeedPage<Pin>> => {
      if (filter !== "all") {
        const source = SOURCES.find((s) => s.kind === filter)!
        return source.fetch(page, 16, money)
      }
      const settled = await Promise.allSettled(SOURCES.map((s) => s.fetch(page, 6, money)))
      const ok = settled.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []))
      if (ok.length === 0) throw new Error("Couldn’t load places")
      return {
        results: interleave(ok.map((p) => p.results)),
        next: ok.some((p) => p.next),
        count: ok.reduce((n, p) => n + (p.count ?? 0), 0),
      }
    },
    // money changes the price text only; refetching on currency switch keeps prices right
    [filter, money],
  )

  const feed = useInfiniteFeed(fetchPage, `${filter}|${money(1)}`, { getKey, maxAutoPages: 4 })
  const entries = useMemo(
    () => withNotes(feed.items, getKey, filter === "all" ? NOTES : NOTES.slice(0, 1)),
    [feed.items, filter],
  )

  const filters: { key: Kind | "all"; label: string }[] = [{ key: "all", label: "All" }, ...SOURCES.map((s) => ({ key: s.kind, label: s.label }))]

  return (
    <section aria-labelledby="feed-title" className="flex flex-col gap-6 px-4 pt-16 md:gap-7 md:px-[5%] lg:pt-28">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-col gap-2">
          <h2 id="feed-title" className="text-[30px] leading-tight md:text-[44px]">Places people are saving</h2>
          <p className="text-[15px] text-muted-foreground md:text-[17px]">
            Stays, tables, rides and experiences across Ethiopia. Keep scrolling.
          </p>
        </div>
        <div role="tablist" aria-label="Filter places" className="swipe-row -mx-4 flex max-w-[calc(100%+2rem)] gap-1.5 overflow-x-auto px-4 md:mx-0 md:max-w-full md:flex-wrap md:px-0">
          {filters.map((f) => {
            const selected = f.key === filter
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "seg shrink-0 rounded-full px-[18px] py-2.5 text-[15px] font-semibold",
                  selected ? "bg-forest text-white dark:bg-mint dark:text-forest" : "bg-paper text-ink hover:bg-[#EAF4EB] dark:bg-secondary dark:text-foreground",
                )}
              >
                {f.label}
              </button>
            )
          })}
        </div>
      </div>

      {feed.loading ? (
        <MasonrySkeleton count={12} />
      ) : entries.length === 0 ? (
        <div className="rounded-3xl bg-paper px-6 py-16 text-center dark:bg-secondary">
          <p className="font-display text-2xl">Nothing here yet</p>
          <p className="mt-2 text-muted-foreground">
            {feed.error ? "We couldn’t reach our listings just now." : "New places are being added. Check back soon."}
          </p>
          {feed.error && (
            <button type="button" onClick={feed.retry} className="go mt-5 rounded-[14px] bg-forest px-6 py-3 font-semibold text-white">
              Try again
            </button>
          )}
        </div>
      ) : (
        <>
          <Masonry
            items={entries}
            getKey={(e) => e.key}
            getRatio={ratioOf}
            renderItem={(e, i) => (e.kind === "note" ? <NotePin note={e.note} /> : <PinCard pin={e.item} priority={i < 4} />)}
          />
          <FeedFooter
            sentinelRef={feed.sentinelRef}
            loadingMore={feed.loadingMore}
            hasMore={feed.hasMore}
            error={feed.items.length ? feed.error : null}
            onRetry={feed.retry}
            onMore={feed.loadMore}
            shown={feed.items.length}
            autoPaused={feed.autoPaused}
            endLabel="You’ve seen every place. More are on the way."
          />
        </>
      )}
    </section>
  )
}
