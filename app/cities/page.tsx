"use client"

import { PageHero } from "@/components/shared/page-blocks"
import { useEffect, useState, useCallback, useMemo, useRef } from "react"
import Link from "next/link"
import { Search, Cities } from "@/components/brand/icons"
import { BedPlaceholder } from "@/components/brand/bed-loader"
import { getCityIdentity } from "@/components/brand/city-identity"
import { AnimatedCityArt, hasAnimatedCity } from "@/components/brand/city-marks"
import { Header } from "@/components/ui/header"
import { citySummary } from "@/lib/utils/city-summary"
import { Footer } from "@/components/ui/footer"
import { FloatingAIAssistant } from "@/components/ai/floating-assistant"
import { FeedFooter, Masonry, MasonrySkeleton } from "@/components/shared/masonry"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getCities, type City } from "@/lib/api/content"
import { searchHotels } from "@/lib/api/hotels"
import { getRestaurantsPaginated } from "@/lib/api/restaurants"
import { getExperiencesPaginated } from "@/lib/api/experiences"
import { searchGuides } from "@/lib/api/guides"
import { useInfiniteFeed, pageLocally } from "@/lib/hooks/use-infinite-feed"
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value"
import { getMediaUrl } from "@/lib/utils/media"
import { cn } from "@/lib/utils"

interface CityCounts {
  hotels: number
  restaurants: number
  experiences: number
  guides: number
  loading: boolean
}

const PAGE_SIZE = 12
const getKey = (c: City) => c.id

/** Art heights (height ÷ width). Each city always gets the same one, so the wall stays put on reload. */
const ART_RATIOS = [1, 1.25, 0.8, 1.4]
/** Room under the art (name, Amharic, line), as a share of the card width. */
const TEXT_RATIO = 0.38

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

const artRatio = (city: City) => ART_RATIOS[hash(city.slug) % ART_RATIOS.length]
const cityRatio = (city: City) => artRatio(city) + TEXT_RATIO

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function matches(city: City, query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return (
    city.name.toLowerCase().includes(q) ||
    (city.nickname ?? "").toLowerCase().includes(q) ||
    (city.country ?? "").toLowerCase().includes(q)
  )
}

/** A city on the wall: its animated brand art where it has one, its cover photo otherwise. */
function CityPin({ city, counts }: { city: City; counts?: CityCounts }) {
  const identity = getCityIdentity(city.slug)
  const animated = identity && hasAnimatedCity(identity.key) ? identity.key : null
  const name = identity?.name ?? city.name.replace(/:\s*$/, "")
  const amharic = identity?.amharic ?? city.nickname
  const line = identity?.line ?? (counts && !counts.loading ? citySummary(counts) : "Counting what’s here…")
  const cover = getMediaUrl(city.cover_photo_url)

  return (
    <Link
      href={`/cities/${city.slug}`}
      className="cc flex flex-col overflow-hidden rounded-[20px] bg-card shadow-[0_0_0_1px_#E4E3DC] outline-none focus-visible:ring-2 focus-visible:ring-primary dark:shadow-[0_0_0_1px_#24583A] md:rounded-[24px]"
    >
      <span
        className={cn("relative block overflow-hidden", !animated && "bed-skeleton")}
        style={{ aspectRatio: String(1 / artRatio(city)) }}
      >
        {animated ? (
          <AnimatedCityArt cityKey={animated} markSize={88} className="absolute inset-0" />
        ) : cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center">
            <BedPlaceholder height={36} />
          </span>
        )}
      </span>
      <span className="flex flex-col gap-1 px-4 pb-4 pt-3 md:px-5 md:pb-5 md:pt-4">
        <span className="flex flex-wrap items-baseline justify-between gap-x-2.5">
          <span className="font-display text-[19px] leading-tight md:text-[22px]">{name}</span>
          {amharic && (
            <span lang="am" translate="no" className="text-sm font-bold md:text-base">
              {amharic}
            </span>
          )}
        </span>
        <span className="line-clamp-2 text-[13px] text-muted-foreground md:text-sm">{line}</span>
      </span>
    </Link>
  )
}

export default function CitiesPage() {
  const [query, setQuery] = useState("")
  /** Bumped by "Shuffle" to deal the wall again. */
  const [deal, setDeal] = useState(0)
  /** All cities, before search; the search and shuffle only show once there are some. */
  const [allCount, setAllCount] = useState(0)
  const [liveCounts, setLiveCounts] = useState<Record<string, CityCounts>>({})
  const allCities = useRef<Promise<City[]> | null>(null)
  const countsRequested = useRef(new Set<string>())

  const loadAll = useCallback(() => {
    allCities.current ??= getCities().then(
      (data) => {
        setAllCount(data.length)
        return data
      },
      (err) => {
        allCities.current = null
        throw err
      },
    )
    return allCities.current
  }, [])

  // Wait for typing to pause, so the wall doesn't restart on every keystroke
  const settledQuery = useDebouncedValue(query, 250)
  // `deal` is in the deps so Shuffle hands out a fresh order
  const fetchPage = useMemo(
    () => pageLocally(async () => shuffleArray((await loadAll()).filter((c) => matches(c, settledQuery))), PAGE_SIZE),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [loadAll, settledQuery, deal],
  )
  const feed = useInfiniteFeed(fetchPage, `${settledQuery.trim().toLowerCase()}|${deal}`, { getKey })
  const total = feed.total ?? feed.items.length

  const fetchCityCounts = useCallback(async (city: City) => {
    const citySlug = city.slug

    setLiveCounts(prev => ({
      ...prev,
      [citySlug]: {
        hotels: city.hotels_count || 0,
        restaurants: city.restaurants_count || 0,
        experiences: city.experiences_count || 0,
        guides: city.guides_count || 0,
        loading: true,
      }
    }))

    try {
      const [hotelsRes, restaurantsRes, experiencesRes, guidesRes] = await Promise.all([
        searchHotels({ city: citySlug }).catch(() => ({ count: 0 })),
        getRestaurantsPaginated({ city: citySlug }).catch(() => ({ count: 0 })),
        getExperiencesPaginated({ city: citySlug }).catch(() => ({ count: 0 })),
        searchGuides({ city: citySlug }).catch(() => ({ count: 0, results: [] })),
      ])

      setLiveCounts(prev => ({
        ...prev,
        [citySlug]: {
          hotels: hotelsRes.count ?? city.hotels_count ?? 0,
          restaurants: restaurantsRes.count ?? city.restaurants_count ?? 0,
          experiences: experiencesRes.count ?? city.experiences_count ?? 0,
          guides: guidesRes.count ?? city.guides_count ?? 0,
          loading: false,
        }
      }))
    } catch {
      setLiveCounts(prev => ({
        ...prev,
        [citySlug]: { ...prev[citySlug], loading: false }
      }))
    }
  }, [])

  // Live counts only for cities on the wall that show them (brand cities show their line instead)
  useEffect(() => {
    for (const city of feed.items) {
      if (getCityIdentity(city.slug) || countsRequested.current.has(city.slug)) continue
      countsRequested.current.add(city.slug)
      fetchCityCounts(city)
    }
  }, [feed.items, fetchCityCounts])

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero
          compact
          title="Explore Ethiopian cities"
          actions={
            allCount > 0 && (
              <>
                <div className="relative w-full max-w-md">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search cities..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="h-11 rounded-full bg-card pl-9"
                  />
                </div>
                <Button variant="outline" onClick={() => setDeal((d) => d + 1)} className="h-11 rounded-full bg-card">
                  Shuffle
                </Button>
              </>
            )
          }
        >
          <p>Hotels, restaurants, guides and experiences in Ethiopia&apos;s most popular destinations.</p>
        </PageHero>

        <section className="py-6 md:py-8">
          <div className="px-4 md:px-[5%]">
            {feed.loading ? (
              <MasonrySkeleton />
            ) : feed.items.length === 0 ? (
              <div className="rounded-3xl bg-paper p-12 text-center dark:bg-secondary">
                {feed.error ? (
                  <>
                    <h3 className="mb-2 font-display text-2xl">We couldn’t load cities</h3>
                    <p className="text-muted-foreground">Check your connection and try again.</p>
                    <button type="button" onClick={feed.retry} className="go mt-5 rounded-[14px] bg-forest px-6 py-3 font-semibold text-white">
                      Try again
                    </button>
                  </>
                ) : query.trim() ? (
                  <>
                    <Search className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
                    <h3 className="mb-2 font-display text-2xl">No cities match &ldquo;{query}&rdquo;</h3>
                    <p className="text-muted-foreground">Try a different name or clear the search</p>
                  </>
                ) : (
                  <>
                    <Cities className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                    <h3 className="mb-2 font-display text-2xl">No cities found</h3>
                    <p className="text-muted-foreground">Cities will appear here once added by admin</p>
                  </>
                )}
              </div>
            ) : (
              <>
                <p className="mb-5 text-[15px] text-muted-foreground" aria-live="polite">
                  {total} {total !== 1 ? "cities" : "city"}
                  {feed.items.length < total ? ` · showing ${feed.items.length}` : ""}
                </p>
                <Masonry
                  items={feed.items}
                  getKey={getKey}
                  getRatio={cityRatio}
                  renderItem={(city) => <CityPin city={city} counts={liveCounts[city.slug]} />}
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
                  endLabel="That’s every city for now."
                />
              </>
            )}
          </div>
        </section>
      </main>
      <Footer className="mt-16 lg:mt-24" />
      <FloatingAIAssistant />
    </div>
  )
}
