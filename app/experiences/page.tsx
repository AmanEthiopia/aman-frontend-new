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
import { experiencePin } from "@/components/shared/pins"
import { getExperiencesPaginated } from "@/lib/api/experiences"
import { useInfiniteFeed } from "@/lib/hooks/use-infinite-feed"

const PAGE_SIZE = 20
const getKey = (p: Pin) => p.key

const categoryOptions = [
  { value: "city_tour", label: "City Tour" },
  { value: "multi_city", label: "Multi-City" },
  { value: "adventure", label: "Adventure" },
  { value: "culture", label: "Cultural" },
  { value: "food", label: "Food & Culinary" },
  { value: "nature", label: "Nature" },
  { value: "spiritual", label: "Spiritual" },
  { value: "historical", label: "Historical" },
]

function ExperiencesContent() {
  const searchParams = useSearchParams()
  // City filter uses slug from URL params
  const city = searchParams.get("city") || ""
  const category = searchParams.get("category") || ""
  const search = searchParams.get("search") || ""

  const fetchPage = useCallback(
    async (page: number) => {
      const res = await getExperiencesPaginated({
        city: city || undefined,
        category: category || undefined,
        search: search || undefined,
        page,
        page_size: PAGE_SIZE,
      })
      return { results: (res.results ?? []).map(experiencePin), next: res.next, count: res.count }
    },
    [city, category, search],
  )
  const resetKey = useMemo(() => [city, category, search].join("|"), [city, category, search])
  const feed = useInfiniteFeed(fetchPage, resetKey, { getKey })
  const total = feed.total ?? feed.items.length

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero compact title="Experiences">
          <p>Tours and activities across Ethiopia, led by local organisers.</p>
        </PageHero>

        <section className="py-6 md:py-8">
          <div className="px-4 md:px-[5%]">
            <DiscoveryFilters
              basePath="/experiences"
              additionalFilters={[{ name: "category", label: "Category", options: categoryOptions }]}
            />

            <CityStatsBar citySlug={searchParams.get("city")} activeStat="experiences" className="mt-4" />

            <div className="mt-6 md:mt-8">
              {feed.loading ? (
                <MasonrySkeleton />
              ) : feed.items.length === 0 ? (
                <div className="rounded-3xl bg-paper p-12 text-center dark:bg-secondary">
                  <h3 className="mb-2 font-display text-2xl">
                    {feed.error ? "We couldn’t load experiences" : "No experiences found"}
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
                    {total} experience{total !== 1 ? "s" : ""}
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
                    endLabel="That’s every experience for this search."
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

export default function ExperiencesPage() {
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
      <ExperiencesContent />
    </Suspense>
  )
}
