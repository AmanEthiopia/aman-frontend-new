"use client"

import { useCallback, useEffect, useMemo, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { FloatingAIAssistant } from "@/components/ai/floating-assistant"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Star, Users, Mountain, ChevronRight } from "lucide-react"
import { Search, MapPin, Languages, Shield, Camera, Car, Sparkles, User } from "@/components/brand/icons"
import {
  searchGuides,
  type GuideServiceType,
  type GuidePricingType,
  type GuidesSearchParams,
  SERVICE_TYPE_LABELS,
  PRICING_TYPE_LABELS,
} from "@/lib/api/guides"
import { getCities, type City } from "@/lib/api/content"
import { PageHero } from "@/components/shared/page-blocks"
import { FeedFooter, Masonry, MasonrySkeleton } from "@/components/shared/masonry"
import { PinCard, pinRatio, type Pin } from "@/components/shared/pin-card"
import { guidePin } from "@/components/shared/pins"
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value"
import { useInfiniteFeed } from "@/lib/hooks/use-infinite-feed"

const PAGE_SIZE = 20
const getKey = (p: Pin) => p.key

const SERVICE_CATEGORIES: {
  type: GuideServiceType | "all"
  label: string
  icon: React.ElementType
  description: string
  color: string
  bgColor: string
}[] = [
  {
    type: "all",
    label: "All Services",
    icon: MapPin,
    description: "Browse everything",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    type: "private_tour",
    label: "Private Tours",
    icon: User,
    description: "Exclusive guided tours",
    color: "text-primary",
    bgColor: "bg-accent",
  },
  {
    type: "group_tour",
    label: "Group Tours",
    icon: Users,
    description: "Meet other travelers",
    color: "text-primary",
    bgColor: "bg-accent",
  },
  {
    type: "driver",
    label: "Drivers",
    icon: Car,
    description: "Safe, local drivers",
    color: "text-primary",
    bgColor: "bg-accent",
  },
  {
    type: "hiking_guide",
    label: "Hiking Guides",
    icon: Mountain,
    description: "Trek & adventure",
    color: "text-primary",
    bgColor: "bg-accent",
  },
  {
    type: "photographer",
    label: "Photographers",
    icon: Camera,
    description: "Capture memories",
    color: "text-primary",
    bgColor: "bg-accent",
  },
  {
    type: "cultural_guide",
    label: "Cultural Guides",
    icon: Sparkles,
    description: "Immersive culture",
    color: "text-primary",
    bgColor: "bg-accent",
  },
  {
    type: "interpreter",
    label: "Interpreters",
    icon: Languages,
    description: "Language support",
    color: "text-primary",
    bgColor: "bg-accent",
  },
]

function GuidesContent() {
  const searchParams = useSearchParams()
  const [cities, setCities] = useState<City[]>([])

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "")
  const [serviceType, setServiceType] = useState<string>(searchParams.get("service_type") || "all")
  const [city, setCity] = useState(searchParams.get("city") || "all")
  const [pricingType, setPricingType] = useState(searchParams.get("pricing_type") || "all")
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "recommended")

  useEffect(() => {
    getCities()
      .then(setCities)
      .catch((error) => console.error("Failed to load cities:", error))
  }, [])

  const settledSearch = useDebouncedValue(searchQuery, 300)
  const fetchPage = useCallback(
    async (page: number) => {
      const res = await searchGuides({
        search: settledSearch || undefined,
        service_type: serviceType !== "all" ? (serviceType as GuideServiceType) : undefined,
        city: city !== "all" ? city : undefined,
        pricing_type: pricingType !== "all" ? (pricingType as GuidePricingType) : undefined,
        sort: sortBy as GuidesSearchParams["sort"],
        page,
        page_size: PAGE_SIZE,
      })
      return { results: (res.results ?? []).map(guidePin), next: res.next, count: res.count }
    },
    [settledSearch, serviceType, city, pricingType, sortBy],
  )
  const resetKey = useMemo(
    () => [settledSearch, serviceType, city, pricingType, sortBy].join("|"),
    [settledSearch, serviceType, city, pricingType, sortBy],
  )
  // A few pages on their own, then "Show more", so the section below stays reachable
  const feed = useInfiniteFeed(fetchPage, resetKey, { getKey, maxAutoPages: 4 })
  const loading = feed.loading
  const total = feed.total ?? feed.items.length

  const handleCategorySelect = (type: string) => {
    setServiceType(type)
  }

  const clearFilters = () => {
    setSearchQuery("")
    setServiceType("all")
    setCity("all")
    setPricingType("all")
    setSortBy("newest")
  }

  const hasActiveFilters =
    searchQuery || serviceType !== "all" || city !== "all" || pricingType !== "all"

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        compact
        eyebrow="Local experts"
        title="Find your Ethiopian guide"
        actions={
          <div className="relative w-full max-w-xl">
            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, skill, language..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search guides"
              className="h-12 rounded-full border-0 bg-card pl-11 text-base shadow-sm"
            />
          </div>
        }
      >
        <p className="text-muted-foreground">
          Explore with local guides, drivers, photographers, and cultural experts across Ethiopia.
        </p>
      </PageHero>

      {/* ─── Service Category Quick-Filters ─── */}
      <section className="pt-8 px-4 md:px-[5%]">
        <div>
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
            {SERVICE_CATEGORIES.map((cat) => {
              const Icon = cat.icon
              const isActive = serviceType === cat.type
              return (
                <button
                  key={cat.type}
                  onClick={() => handleCategorySelect(cat.type as string)}
                  className={`flex min-w-[110px] flex-col items-center gap-2 rounded-2xl p-3 transition-colors ${
                    isActive
                      ? "bg-forest text-white dark:bg-mint dark:text-forest"
                      : "bg-muted hover:bg-muted/70"
                  }`}
                >
                  <div className={`rounded-[12px] p-2.5 ${isActive ? "bg-white/15" : "bg-[#2A8836]"}`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-center text-xs font-medium leading-tight">
                    {cat.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── Filters & Results ─── */}
      <div className="px-4 py-8 md:px-[5%]">
        {/* Secondary Filters */}
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger className="w-[170px]">
              <MapPin className="mr-1.5 h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="City" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Cities</SelectItem>
              {cities.map((c) => (
                <SelectItem key={c.slug} value={c.slug}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={pricingType} onValueChange={setPricingType}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Pricing" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Pricing</SelectItem>
              {Object.entries(PRICING_TYPE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[175px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recommended">Recommended</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="rating_desc">Top Rated</SelectItem>
              <SelectItem value="price_asc">Price: Low → High</SelectItem>
              <SelectItem value="price_desc">Price: High → Low</SelectItem>
            </SelectContent>
          </Select>

          <div className="ml-auto flex items-center gap-2">
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
                Clear filters
              </Button>
            )}
            <span className="text-[15px] text-muted-foreground" aria-live="polite">
              {loading
                ? "Loading…"
                : `${total} guide${total !== 1 ? "s" : ""}${feed.items.length < total ? ` · showing ${feed.items.length}` : ""}`}
            </span>
          </div>
        </div>

        {/* Active category label */}
        {serviceType !== "all" && (
          <div className="mb-5 flex items-center gap-2">
            <h2 className="text-lg font-semibold">
              {SERVICE_TYPE_LABELS[serviceType as GuideServiceType]}
            </h2>
            <Badge variant="secondary">{total}</Badge>
          </div>
        )}

        {/* Results feed */}
        {loading ? (
          <MasonrySkeleton />
        ) : feed.items.length === 0 ? (
          <div className="rounded-3xl bg-paper p-12 text-center dark:bg-secondary">
            <h3 className="mb-2 font-display text-2xl">{feed.error ? "We couldn’t load guides" : "No guides found"}</h3>
            <p className="text-muted-foreground">
              {feed.error ? "Check your connection and try again." : "Try adjusting your filters or search for something else."}
            </p>
            {feed.error ? (
              <button type="button" onClick={feed.retry} className="go mt-5 rounded-[14px] bg-forest px-6 py-3 font-semibold text-white">
                Try again
              </button>
            ) : hasActiveFilters ? (
              <button type="button" onClick={clearFilters} className="go mt-5 rounded-[14px] bg-forest px-6 py-3 font-semibold text-white">
                Clear all filters
              </button>
            ) : null}
          </div>
        ) : (
          <>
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
              endLabel="That’s every guide for this search."
            />
          </>
        )}

        {/* Why Choose Section */}
        {!loading && feed.items.length > 0 && (
          <section className="mt-16 rounded-3xl bg-muted p-6 md:p-10">
            <h2 className="mb-8 text-3xl leading-tight md:text-4xl">Why book through Alga Alle?</h2>
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="flex flex-col gap-3">
                <div className="w-fit rounded-[14px] bg-[#2A8836] p-3">
                  <Shield className="size-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold">Reviewed by our team</h3>
                <p className="text-sm text-muted-foreground">
                  Our team reviews guides one by one. The Verified badge shows who has passed.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <div className="w-fit rounded-[14px] bg-[#2A8836] p-3">
                  <Languages className="size-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold">Multilingual Experts</h3>
                <p className="text-sm text-muted-foreground">
                  Guides fluent in English, Amharic, French, and many more languages.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <div className="w-fit rounded-[14px] bg-[#2A8836] p-3">
                  <Star className="size-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold">Rated & Reviewed</h3>
                <p className="text-sm text-muted-foreground">
                  Real ratings from real travelers who've experienced Ethiopia firsthand.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* CTA to explore cities */}
        {!loading && (
          <div className="mt-10 flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-center">
            <p className="text-muted-foreground">Not sure where to start?</p>
            <Link href="/cities">
              <Button variant="outline" className="gap-2">
                Browse Destinations
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}

export default function GuidesPage() {
  return (
    <>
      <Header />
      <Suspense
        fallback={
          <main className="min-h-screen bg-background">
            <div className="mx-4 mt-4 h-56 rounded-3xl bg-muted md:mx-[5%]" />
            <div className="px-4 py-8 md:px-[5%]">
              <MasonrySkeleton />
            </div>
          </main>
        }
      >
        <GuidesContent />
      </Suspense>
      <Footer className="mt-20 lg:mt-28" />
      <FloatingAIAssistant />
    </>
  )
}
