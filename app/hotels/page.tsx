"use client"

import { Suspense, useCallback, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { PageHero } from "@/components/shared/page-blocks"
import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { DiscoveryFilters } from "@/components/shared/discovery-filters"
import { FloatingAIAssistant } from "@/components/ai/floating-assistant"
import { CityStatsBar } from "@/components/shared/city-stats-bar"
import { NearMeButton } from "@/components/location/near-me-button"
import { FeedFooter, Masonry, MasonrySkeleton } from "@/components/shared/masonry"
import { PinCard, pinRatio, type Pin } from "@/components/shared/pin-card"
import { hotelPin } from "@/components/shared/pins"
import { searchHotels } from "@/lib/api/hotels"
import { useInfiniteFeed } from "@/lib/hooks/use-infinite-feed"
import type { Coords } from "@/lib/utils/geo"

const NEAR_ME_RADIUS_KM = 25
const PAGE_SIZE = 20
const getKey = (p: Pin) => p.key

function HotelsContent() {
  const searchParams = useSearchParams()
  const city = searchParams.get("city") || ""
  const search = searchParams.get("search") || ""
  const priceMin = searchParams.get("priceMin") || ""
  const priceMax = searchParams.get("priceMax") || ""
  const verified = searchParams.get("verified") || ""
  const [coords, setCoords] = useState<Coords | null>(null)

  const fetchPage = useCallback(
    async (page: number) => {
      const res = await searchHotels({
        city: city || undefined,
        search: search || undefined,
        price_min: priceMin ? Number(priceMin) : undefined,
        price_max: priceMax ? Number(priceMax) : undefined,
        verified: verified === "true" ? true : undefined,
        page,
        page_size: PAGE_SIZE,
        ...(coords ? { latitude: coords.lat, longitude: coords.lng, radius_km: NEAR_ME_RADIUS_KM } : {}),
      })
      return { results: (res.results ?? []).map(hotelPin), next: res.next, count: res.count }
    },
    [city, search, priceMin, priceMax, verified, coords],
  )
  const resetKey = useMemo(
    () => [city, search, priceMin, priceMax, verified, coords ? `${coords.lat},${coords.lng}` : ""].join("|"),
    [city, search, priceMin, priceMax, verified, coords],
  )
  const feed = useInfiniteFeed(fetchPage, resetKey, { getKey })
  const total = feed.total ?? feed.items.length

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero compact title="Hotels &amp; Stays">
          <p>Hotels, guesthouses and lodges across Ethiopia. Look for the Verified badge.</p>
        </PageHero>

        <section className="py-6 md:py-8">
          <div className="px-4 md:px-[5%]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <DiscoveryFilters basePath="/hotels" />
              <NearMeButton active={!!coords} onLocate={setCoords} className="shrink-0" />
            </div>

            <CityStatsBar citySlug={searchParams.get("city")} activeStat="hotels" className="mt-4" />

            <div className="mt-6 md:mt-8">
              {feed.loading ? (
                <MasonrySkeleton />
              ) : feed.items.length === 0 ? (
                <div className="rounded-3xl bg-paper p-12 text-center dark:bg-secondary">
                  <h3 className="mb-2 font-display text-2xl">{feed.error ? "We couldn’t load hotels" : "No hotels found"}</h3>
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
                    {total} hotel{total !== 1 ? "s" : ""}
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
                    endLabel="That’s every hotel for this search."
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

export default function HotelsPage() {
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
      <HotelsContent />
    </Suspense>
  )
}
