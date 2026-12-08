"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, ShieldCheck } from "@/components/brand/icons"
import { BedPlaceholder } from "@/components/brand/bed-loader"
import { Skeleton } from "@/components/ui/skeleton"
import { searchHotels } from "@/lib/api/hotels"
import { getMediaUrl } from "@/lib/utils/media"

// Shape returned by the public /hotels/ list endpoint (snake_case).
interface ApiHotel {
  id: string
  slug?: string
  name: string
  area?: string
  city_name?: string
  cover_photo?: string
  images?: { url?: string; photo_url?: string }[]
  average_rating?: string | number
  review_count?: number
  is_verified?: boolean
  is_featured?: boolean
}

function HotelFeatureCard({ hotel }: { hotel: ApiHotel }) {
  const image =
    getMediaUrl(hotel.cover_photo) ||
    getMediaUrl(hotel.images?.[0]?.url) ||
    getMediaUrl(hotel.images?.[0]?.photo_url)
  const rating = Number(hotel.average_rating) || 0
  const meta = [hotel.city_name || hotel.area, rating > 0 ? `${rating.toFixed(1)} ★` : null].filter(Boolean).join(" · ")

  return (
    <Link href={`/hotels/${hotel.slug || hotel.id}`} className="lift flex flex-col gap-2.5">
      <span className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-[#DCDAD2] dark:bg-secondary">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = "/placeholder.svg"
            }}
          />
        ) : (
          <BedPlaceholder />
        )}
        {hotel.is_verified && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white px-[11px] py-[5px] text-[13px] font-semibold text-forest">
            <ShieldCheck className="size-3.5 text-[#2A8836]" />
            Verified
          </span>
        )}
      </span>
      <span className="text-[17px] font-semibold leading-snug">{hotel.name}</span>
      <span className="-mt-1.5 text-[15px] text-muted-foreground">{meta}</span>
    </Link>
  )
}

export function FeaturedHotelsSection() {
  const [hotels, setHotels] = useState<ApiHotel[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    searchHotels({ page_size: 8 })
      .then((res) => {
        // Sort: featured first, then verified, then rest
        const sorted = [...(res.results as unknown as ApiHotel[])].sort((a, b) => {
          if (a.is_featured && !b.is_featured) return -1
          if (!a.is_featured && b.is_featured) return 1
          if (a.is_verified && !b.is_verified) return -1
          if (!a.is_verified && b.is_verified) return 1
          return 0
        })
        setHotels(sorted.slice(0, 4))
      })
      .catch(() => {/* silent — section just stays hidden */})
      .finally(() => setLoading(false))
  }, [])

  // Don't render the section if there are no hotels
  if (!loading && hotels.length === 0) return null

  return (
    <section className="flex flex-col gap-7 px-4 pt-20 md:px-[5%] lg:pt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl md:text-[40px] md:leading-tight">Featured hotels</h2>
          <p className="text-[17px] text-muted-foreground">Places to stay across Ethiopia, from boutique lodges to resorts.</p>
        </div>
        <Link href="/hotels" className="flex items-center gap-2 font-semibold text-primary hover:underline">
          View all hotels
          <ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="flex aspect-[4/3] items-center justify-center rounded-xl">
                  <BedPlaceholder />
                </Skeleton>
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3.5 w-2/5" />
              </div>
            ))
          : hotels.map((hotel) => <HotelFeatureCard key={hotel.id} hotel={hotel} />)}
      </div>
    </section>
  )
}
