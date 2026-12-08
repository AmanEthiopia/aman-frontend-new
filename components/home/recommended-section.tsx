"use client"

import { OfferBadges } from "@/components/shared/price"
import type { Offer } from "@/lib/api/pricing"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Star } from "lucide-react"
import { BedPlaceholder } from "@/components/brand/bed-loader"
import { FeaturedBadge } from "@/components/shared/featured-badge"
import { Card, CardContent } from "@/components/ui/card"
import { apiGet } from "@/lib/api/client"
import { getMediaUrl } from "@/lib/utils/media"

interface Pick {
  id: string
  href: string
  kind: string
  name: string
  city: string
  photo?: string
  rating: number
  reviews: number
  featured: boolean
  offers?: Offer[]
}

// The server already orders each list for this traveler: featured, then best rated,
// with a lift for cities they saved or booked.
const SOURCES = [
  { kind: "Stay", path: "/hotels/?page_size=3", href: (x: any) => `/hotels/${x.slug || x.id}` },
  { kind: "Restaurant", path: "/restaurants/?page_size=2", href: (x: any) => `/restaurants/${x.slug || x.id}` },
  { kind: "Experience", path: "/experiences/", href: (x: any) => `/experiences/${x.slug || x.id}` },
  { kind: "Guide", path: "/guides/?page_size=2", href: (x: any) => `/guides/${x.slug || x.id}` },
  { kind: "Driver", path: "/drivers/?page_size=2", href: (x: any) => `/transports/${x.id}` },
]

async function loadPicks(): Promise<Pick[]> {
  const lists = await Promise.all(
    SOURCES.map(async (source, i) => {
      try {
        const data = await apiGet<any>(source.path)
        const rows: any[] = Array.isArray(data) ? data : (data?.results ?? [])
        return rows.slice(0, i === 0 ? 3 : 2).map((x) => ({
          id: x.id,
          href: source.href(x),
          kind: source.kind,
          name: x.name || x.title,
          city: x.city_name || x.city?.name || x.cities?.[0]?.city?.name || "Ethiopia",
          photo: getMediaUrl(x.cover_photo || x.primary_photo?.photo_url || x.photos?.[0]?.photo_url) || undefined,
          rating: Number(x.average_rating) || 0,
          reviews: Number(x.review_count) || 0,
          featured: !!x.is_featured,
          offers: x.offers,
        }))
      } catch {
        return []
      }
    }),
  )
  // One of each kind first, then the runners-up; featured ones stay in front
  const mixed = [0, 1, 2].flatMap((n) => lists.map((list) => list[n]).filter(Boolean))
  return mixed.sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 8)
}

export function RecommendedSection() {
  const [picks, setPicks] = useState<Pick[]>([])

  useEffect(() => {
    loadPicks().then(setPicks)
  }, [])

  if (picks.length === 0) return null

  return (
    <section>
      <h2 className="text-lg font-semibold">Recommended for you</h2>
      <p className="mb-4 text-sm text-muted-foreground">Based on guest ratings and the cities you like</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {picks.map((pick) => (
          <Link key={pick.id} href={pick.href}>
            <Card className="h-full gap-0 overflow-hidden py-0 transition-colors hover:border-primary/50">
              <div className="relative flex h-28 items-center justify-center bg-muted sm:h-36">
                {pick.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={pick.photo} alt="" className="h-full w-full object-cover" />
                ) : (
                  <BedPlaceholder />
                )}
                {pick.featured && <span className="absolute left-2 top-2"><FeaturedBadge /></span>}
              </div>
              <CardContent className="px-3 py-3">
                <p className="text-xs text-muted-foreground">{pick.kind}</p>
                <h3 className="truncate font-medium">{pick.name}</h3>
                <p className="mt-1 flex items-center justify-between gap-2 text-sm text-muted-foreground">
                  <span className="truncate">{pick.city}</span>
                  {pick.reviews > 0 && (
                    <span className="flex shrink-0 items-center gap-1 text-foreground">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />
                      {pick.rating.toFixed(1)}
                    </span>
                  )}
                </p>
                <OfferBadges offers={pick.offers} className="mt-2" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  )
}
