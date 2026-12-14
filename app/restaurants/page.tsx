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
import { restaurantPin } from "@/components/shared/pins"
import { getRestaurantsPaginated } from "@/lib/api/restaurants"
import { useInfiniteFeed } from "@/lib/hooks/use-infinite-feed"
import { useMoney } from "@/lib/hooks/use-money"
import type { Coords } from "@/lib/utils/geo"

const NEAR_ME_RADIUS_KM = 25
const PAGE_SIZE = 20
const getKey = (p: Pin) => p.key

const cuisineOptions = [
  { value: "ethiopian", label: "Ethiopian" },
  { value: "international", label: "International" },
  { value: "fusion", label: "Fusion" },
  { value: "seafood", label: "Seafood" },
  { value: "coffee", label: "Coffee & Cafe" },
]

function RestaurantsContent() {
  const money = useMoney()
  const searchParams = useSearchParams()
  const city = searchParams.get("city") || ""
  const search = searchParams.get("search") || ""
  const priceRange = searchParams.get("priceRange") || ""
  const cuisine = searchParams.get("cuisine") || ""
  const [coords, setCoords] = useState<Coords | null>(null)

  const fetchPage = useCallback(
    async (page: number) => {
      const res = await getRestaurantsPaginated({
        city: city || undefined,
        search: search || undefined,
        priceRange: priceRange || undefined,
        cuisine: cuisine || undefined,
        page,
        page_size: PAGE_SIZE,
        ...(coords ? { latitude: coords.lat, longitude: coords.lng, radius_km: NEAR_ME_RADIUS_KM } : {}),
      })
      return { results: (res.results ?? []).map((r) => restaurantPin(r, money)), next: res.next, count: res.count }
    },
    // money changes the price text only; refetching on currency switch keeps prices right
    [city, search, priceRange, cuisine, coords, money],
  )
  const resetKey = useMemo(
    () =>
      [city, search, priceRange, cuisine, coords ? `${coords.lat},${coords.lng}` : "", money(1)].join("|"),
    [city, search, priceRange, cuisine, coords, money],
  )
  const feed = useInfiniteFeed(fetchPage, resetKey, { getKey })
  const total = feed.total ?? feed.items.length

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero compact title="Restaurants">
          <p>Restaurants and dining across Ethiopia, from coffee houses to fine dining.</p>
        </PageHero>

        <section className="py-6 md:py-8">
          <div className="px-4 md:px-[5%]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <DiscoveryFilters
                basePath="/restaurants"
                additionalFilters={[{ name: "cuisine", label: "Cuisine Type", options: cuisineOptions }]}
              />
              <NearMeButton active={!!coords} onLocate={setCoords} className="shrink-0" />
            </div>

            <CityStatsBar citySlug={searchParams.get("city")} activeStat="restaurants" className="mt-4" />

            <div className="mt-6 md:mt-8">
              {feed.loading ? (
                <MasonrySkeleton />
              ) : feed.items.length === 0 ? (
                <div className="rounded-3xl bg-paper p-12 text-center dark:bg-secondary">
                  <h3 className="mb-2 font-display text-2xl">
                    {feed.error ? "We couldn’t load restaurants" : "No restaurants found"}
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
                    {total} restaurant{total !== 1 ? "s" : ""}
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
                    endLabel="That’s every restaurant for this search."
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

export default function RestaurantsPage() {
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
      <RestaurantsContent />
    </Suspense>
  )
}
