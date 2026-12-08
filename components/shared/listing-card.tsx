"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { OfferBadges } from "@/components/shared/price"
import type { Offer } from "@/lib/api/pricing"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FeaturedBadge } from "@/components/shared/featured-badge"
import { Star, Clock, Navigation } from "lucide-react"
import { Shield, MapPin } from "@/components/brand/icons"
import { formatRating } from "@/lib/utils"
import { SafeCardImage } from "@/components/ui/safe-image"
import { WishlistButton } from "@/components/wishlist-button"
import type { WishlistItemType } from "@/lib/api/wishlists"
import { formatDistance } from "@/lib/utils/geo"

interface ListingCardProps {
  id: string
  slug?: string
  type: "hotel" | "restaurant" | "transport" | "experience" | "attraction" | "guide"
  name: string
  imageUrl: string
  location: string
  city: string
  description: string
  priceRange?: string // accepts any API value: budget, mid_range, fine_dining, upscale, etc.
  priceDisplay: ReactNode
  /** Discounts that are on now get a label */
  offers?: Offer[]
  rating: number
  reviewCount: number
  /** Leave out for kinds the API has no verification status for: no badge is shown. */
  isVerified?: boolean
  isFeatured?: boolean
  tags?: string[]
  safetyScore?: number
  distanceKm?: number | null
}

const priceRangeLabels: Record<string, string | undefined> = {
  budget: "Budget",
  "mid-range": "Mid-Range",
  mid_range: "Mid-Range",
  moderate: "Moderate",
  expensive: "Expensive",
  upscale: "Upscale",
  fine_dining: "Fine Dining",
  luxury: "Luxury",
}

export function ListingCard({
  id,
  slug,
  type,
  name,
  imageUrl,
  location,
  city,
  description,
  priceRange,
  priceDisplay,
  offers,
  rating,
  reviewCount,
  isVerified,
  isFeatured,
  tags,
  safetyScore,
  distanceKm,
}: ListingCardProps) {
  const priceInfo = priceRangeLabels[priceRange ?? ""]
  // Transport/driver detail + booking endpoints resolve by UUID (not slug), so link by id.
  const href = type === "transport" ? `/transports/${id}` : `/${type}s/${slug || id}`
  const distanceLabel = formatDistance(distanceKm)
  // Map listing type to wishlist item type
  const wishlistType: WishlistItemType =
    type === "transport" ? "driver" : (type as WishlistItemType)

  return (
    <Card className="lift group h-full gap-0 overflow-hidden py-0">
      <Link href={href}>
        <SafeCardImage
          src={imageUrl || "/placeholder.svg?height=300&width=400&query=travel destination"}
          alt={name}
          aspectRatio="aspect-[4/3]"
          enableHoverZoom={true}
          overlay={
            <>
              {/* Badges */}
              <div className="absolute left-3 top-3 flex gap-2">
                {isVerified ? (
                  <Badge className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-semibold text-forest">
                    <Shield className="size-3.5 text-[#2A8836]" />
                    Verified
                  </Badge>
                ) : isVerified === undefined ? null : (
                  <Badge variant="outline" className="flex items-center gap-1 border-muted-foreground/30 bg-background/80 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    Unverified
                  </Badge>
                )}
                {isFeatured && <FeaturedBadge />}
              </div>
              {/* Price Badge */}
              {priceInfo && (
                <div className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-forest">
                  {priceInfo}
                </div>
              )}
              {/* Distance (Near Me) */}
              {distanceLabel && (
                <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-background/90 px-2 py-1 text-xs font-medium text-foreground shadow-sm">
                  <Navigation className="h-3 w-3 text-primary" />
                  {distanceLabel}
                </div>
              )}
              {/* Safety Score */}
              {safetyScore && safetyScore >= 90 && (
                <div className="absolute bottom-3 left-3 rounded-full bg-alga px-2 py-1 text-xs font-medium text-white">
                  Safety: {safetyScore}%
                </div>
              )}
            </>
          }
        />
      </Link>
      <CardContent className="p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <Link href={href}>
            <h3 className="line-clamp-1 font-semibold text-foreground group-hover:text-primary">{name}</h3>
          </Link>
          <WishlistButton itemType={wishlistType} itemId={id} className="h-8 w-8" />
        </div>

        <div className="mb-2 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          <span>
            {location}, {city}
          </span>
        </div>

        {/* Rating */}
        <div className="mb-2 flex items-center gap-2">
          {reviewCount > 0 ? (
            <>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-primary text-primary" />
                <span className="text-sm font-medium">{formatRating(rating)}</span>
              </div>
              <span className="text-sm text-muted-foreground">
                ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
              </span>
            </>
          ) : (
            <span className="text-sm text-muted-foreground">No reviews yet</span>
          )}
        </div>

        <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{description}</p>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1">
            {tags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-md bg-muted px-2 py-0.5 text-xs">
                {tag}
              </span>
            ))}
            {tags.length > 3 && <span className="rounded-md bg-muted px-2 py-0.5 text-xs">+{tags.length - 3}</span>}
          </div>
        )}

        {/* Price */}
        <div className="space-y-2 border-t border-border pt-3">
          <OfferBadges offers={offers} />
          <p className="text-lg font-bold text-foreground">{priceDisplay}</p>
        </div>
      </CardContent>
    </Card>
  )
}
