"use client"

import { Suspense, useCallback, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import { PageHero } from "@/components/shared/page-blocks"
import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { DiscoveryFilters } from "@/components/shared/discovery-filters"
import { FloatingAIAssistant } from "@/components/ai/floating-assistant"
import { CityStatsBar } from "@/components/shared/city-stats-bar"
import { FeedFooter, Masonry, MasonrySkeleton } from "@/components/shared/masonry"
import { PinCard, pinRatio, type Pin } from "@/components/shared/pin-card"
import { transportPin } from "@/components/shared/pins"
import { getTransportsPaginated } from "@/lib/api/transport"
import { useInfiniteFeed } from "@/lib/hooks/use-infinite-feed"
import { useMoney } from "@/lib/hooks/use-money"

const PAGE_SIZE = 20
const getKey = (p: Pin) => p.key

const transportTypeOptions = [
  { value: "airport-pickup", label: "Airport Pickup" },
  { value: "driver", label: "Personal Driver" },
  { value: "tour-vehicle", label: "Tour Vehicle" },
  { value: "car-rental", label: "Car Rental" },
]

function TransportContent() {
  const money = useMoney()
  const searchParams = useSearchParams()
  // City filter uses slug from URL params
  const city = searchParams.get("city") || ""
  const type = searchParams.get("type") || ""
  const search = searchParams.get("search") || ""

  const fetchPage = useCallback(
    async (page: number) => {
      const res = await getTransportsPaginated({
        city: city || undefined,
        service_type: type || undefined,
        search: search || undefined,
        page,
        page_size: PAGE_SIZE,
      })
      return { results: (res.results ?? []).map((t) => transportPin(t, money)), next: res.next, count: res.count }
    },
    // money changes the price text only; refetching on currency switch keeps prices right
    [city, type, search, money],
  )
  const resetKey = useMemo(() => [city, type, search, money(1)].join("|"), [city, type, search, money])
  const feed = useInfiniteFeed(fetchPage, resetKey, { getKey })
  const total = feed.total ?? feed.items.length

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero compact title="Transport">
          <p>Drivers, airport transfers and tour vehicles across Ethiopia.</p>
        </PageHero>

        <section className="py-6 md:py-8">
          <div className="px-4 md:px-[5%]">
            <DiscoveryFilters
              basePath="/transport"
              additionalFilters={[{ name: "type", label: "Transport Type", options: transportTypeOptions }]}
            />

            <CityStatsBar citySlug={searchParams.get("city")} activeStat="transport" className="mt-4" />

            <div className="mt-6 md:mt-8">
              {feed.loading ? (
                <MasonrySkeleton />
              ) : feed.items.length === 0 ? (
                <div className="rounded-3xl bg-paper p-12 text-center dark:bg-secondary">
                  <h3 className="mb-2 font-display text-2xl">
                    {feed.error ? "We couldn’t load transport options" : "No transport options found"}
                  </h3>
                  <p className="text-muted-foreground">
                    {feed.error ? "Check your connection and try again." : "Try adjusting your filters or search."}
                  </p>
                  {feed.error && (
                    <button type="button" onClick={feed.retry} className="go mt-5 rounded-[14px] bg-forest px-6 py-3 font-semibold text-white">
                      Try again
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <p className="mb-5 text-[15px] text-muted-foreground" aria-live="polite">
                    {total} transport option{total !== 1 ? "s" : ""}
                    {feed.items.length < total ? ` · showing ${feed.items.length}` : ""}
                  </p>
                  <Masonry
                    items={feed.items}
                    getKey={getKey}
                    getRatio={pinRatio}
                    renderItem={(pin, i) => <PinCard pin={pin} priority={i < 4} />}
                  />
                  <FeedFooter
                    sentinelRef={feed.sentinelRef}
                    loadingMore={feed.loadingMore}
                    hasMore={feed.hasMore}
                    error={feed.error}
                    onRetry={feed.retry}
                    onMore={feed.loadMore}
                    autoPaused={feed.autoPaused}
                    shown={feed.items.length}
                    endLabel="That’s every transport option for this search."
                  />
                </>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer className="mt-16 lg:mt-24" />
      <FloatingAIAssistant />
    </div>
  )
}

export default function TransportPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col">
          <main className="flex-1 py-8">
            <div className="px-4 md:px-[5%]">
              <MasonrySkeleton />
            </div>
          </main>
        </div>
      }
    >
      <TransportContent />
    </Suspense>
  )
}
