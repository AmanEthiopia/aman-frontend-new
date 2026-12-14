"use client"

import { Suspense, useMemo, useState } from "react"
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
import { attractionPin } from "@/components/shared/pins"
import { getAttractions, type Attraction } from "@/lib/api/content"
import { useMoney } from "@/lib/hooks/use-money"
import { pageLocally, useInfiniteFeed } from "@/lib/hooks/use-infinite-feed"
import type { Coords } from "@/lib/utils/geo"

const NEAR_ME_RADIUS_KM = 25
const getKey = (p: Pin) => p.key
const getAttractionKey = (a: Attraction) => `attraction-${a.id}`

const categoryOptions = [
  { value: "historical", label: "Historical" },
  { value: "religious", label: "Religious" },
  { value: "natural", label: "Natural" },
  { value: "cultural", label: "Cultural" },
  { value: "archaeological", label: "Archaeological" },
]

function AttractionsContent() {
  const money = useMoney()
  const searchParams = useSearchParams()
  const city = searchParams.get("city") || ""
  const search = searchParams.get("search") || ""
  const [coords, setCoords] = useState<Coords | null>(null)

  // The endpoint returns every match at once; hand it out a page at a time
  const fetchPage = useMemo(
    () =>
      pageLocally(async () => {
        const data = await getAttractions({
          city: city || undefined,
          search: search || undefined,
          ...(coords ? { latitude: coords.lat, longitude: coords.lng, radius_km: NEAR_ME_RADIUS_KM } : {}),
        })
        return data ?? []
      }, 16),
    [city, search, coords],
  )
  const resetKey = useMemo(
    () => [city, search, coords ? `${coords.lat},${coords.lng}` : ""].join("|"),
    [city, search, coords],
  )
  const feed = useInfiniteFeed(fetchPage, resetKey, { getKey: getAttractionKey })
  // Mapped at render so prices follow a currency switch without reloading
  const pins = useMemo(() => feed.items.map((a) => attractionPin(a, money)), [feed.items, money])
  const total = feed.total ?? feed.items.length

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <DiscoveryFilters basePath="/attractions" />
        <NearMeButton active={!!coords} onLocate={setCoords} className="shrink-0" />
      </div>

      <CityStatsBar citySlug={searchParams.get("city")} activeStat="attractions" className="mt-4" />

      <div className="mt-6 md:mt-8">
        {feed.loading ? (
          <MasonrySkeleton />
        ) : feed.items.length === 0 ? (
          <div className="rounded-3xl bg-paper p-12 text-center dark:bg-secondary">
            <h3 className="mb-2 font-display text-2xl">
              {feed.error ? "We couldn’t load attractions" : "No attractions found"}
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
              {total} attraction{total !== 1 ? "s" : ""}
              {feed.items.length < total ? ` · showing ${feed.items.length}` : ""}
            </p>
            <Masonry
              items={pins}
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
              endLabel="That’s every attraction for this search."
            />
          </>
        )}
      </div>
    </>
  )
}

export default function AttractionsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero compact title="Attractions">
          <p>Historical sites, natural landmarks and cultural places across Ethiopia.</p>
        </PageHero>

        <section className="py-6 md:py-8">
          <div className="px-4 md:px-[5%]">
            <Suspense fallback={<MasonrySkeleton />}>
              <AttractionsContent />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer className="mt-16 lg:mt-24" />
      <FloatingAIAssistant />
    </div>
  )
}
