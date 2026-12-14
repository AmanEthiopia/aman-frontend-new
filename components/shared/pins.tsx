/**
 * API listing → feed pin. One mapper per kind, shared by the home feed and the
 * listing pages so a hotel looks the same wherever it shows up.
 *
 * "Verified" only when the API says `is_verified: true` (docs/BRAND.md §Claims).
 */
import { Price } from "@/components/shared/price"
import type { Pin } from "@/components/shared/pin-card"
import type { Money } from "@/lib/hooks/use-money"
import { mediaUrl } from "@/lib/api/client"
import { formatDistance } from "@/lib/utils/geo"

/* eslint-disable @typescript-eslint/no-explicit-any -- list endpoints aren't typed consistently */

const rating = (x: any) => (x?.average_rating ? parseFloat(x.average_rating) : Number(x?.rating) || 0)
const reviews = (x: any) => Number(x?.review_count ?? x?.reviewCount ?? 0)
const join = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(" · ")
const firstPhoto = (x: any) =>
  mediaUrl(x?.cover_photo) || mediaUrl(x?.images?.[0]?.url) || mediaUrl(x?.images?.[0]?.photo_url) || null

export function hotelPin(h: any): Pin {
  return {
    key: `hotel-${h.id}`,
    href: `/hotels/${h.slug || h.id}`,
    title: h.name,
    meta: join(h.city_name || h.city?.name, h.area),
    typeLabel: "Hotel",
    imageUrl: firstPhoto(h),
    isVerified: h.is_verified === true,
    isFeatured: !!h.is_featured,
    rating: rating(h),
    reviewCount: reviews(h),
    price: h.min_price ? (
      <>
        From <Price amount={h.min_price} offers={h.offers} /> a night
      </>
    ) : undefined,
    offers: h.offers,
    note: formatDistance(h.distance_km),
    wishlist: { itemType: "hotel", itemId: h.id },
    tone: "#E8DFD0",
  }
}

export function restaurantPin(r: any, money: Money): Pin {
  const cuisine = (r.cuisine_types || r.cuisineTypes || [])[0]
  return {
    key: `restaurant-${r.id}`,
    href: `/restaurants/${r.slug || r.id}`,
    title: r.name,
    meta: join(r.city_name || r.city?.name, typeof cuisine === "string" ? cuisine : cuisine?.name),
    typeLabel: "Restaurant",
    imageUrl: firstPhoto(r),
    isVerified: r.is_verified === true,
    isFeatured: !!r.is_featured,
    rating: rating(r),
    reviewCount: reviews(r),
    price: r.price_min ? `${money(r.price_min)}–${money(r.price_max || r.price_min)} a person` : undefined,
    offers: r.offers,
    note: formatDistance(r.distance_km),
    wishlist: { itemType: "restaurant", itemId: r.id },
    tone: "#EFE6D8",
  }
}

const EXPERIENCE_LABELS: Record<string, string> = {
  city_tour: "City tour",
  multi_city: "Multi-city",
  adventure: "Adventure",
  culture: "Culture",
  food: "Food",
  nature: "Nature",
  spiritual: "Spiritual",
  historical: "History",
}

export function experiencePin(e: any): Pin {
  const cities = (e.cities ?? []).map((c: any) => c?.city?.name).filter(Boolean)
  const days = Number(e.duration_days) || 0
  return {
    key: `experience-${e.id}`,
    href: `/experiences/${e.slug || e.id}`,
    title: e.title || e.name,
    meta: join(cities.join(" → "), days ? `${days} day${days === 1 ? "" : "s"}` : null),
    typeLabel: EXPERIENCE_LABELS[e.category] || "Experience",
    imageUrl: mediaUrl(e.primary_photo?.photo_url) || mediaUrl(e.photos?.[0]?.photo_url) || null,
    isFeatured: !!e.is_featured,
    rating: rating(e),
    reviewCount: reviews(e),
    price: e.price_per_person ? (
      <>
        <Price amount={e.price_per_person} offers={e.offers} /> a person
      </>
    ) : undefined,
    offers: e.offers,
    note:
      e.next_departure && e.next_departure.available_seats <= 3
        ? `${e.next_departure.available_seats} seats left on the next trip`
        : null,
    wishlist: { itemType: "experience", itemId: e.id },
    tone: "#E3ECE2",
  }
}

export function transportPin(t: any, money: Money): Pin {
  const price = t.price_per_day ? (
    <>
      <Price amount={t.price_per_day} offers={t.offers} /> a day
    </>
  ) : t.price_per_hour ? (
    <>
      <Price amount={t.price_per_hour} offers={t.offers} /> an hour
    </>
  ) : t.pricePerTrip ? (
    `${money(t.pricePerTrip)} a trip`
  ) : t.pricePerDay ? (
    `${money(t.pricePerDay)} a day`
  ) : (
    "Ask for a price"
  )
  const vehicle = t.vehicle_type || t.type
  return {
    key: `transport-${t.id}`,
    // Driver detail and booking resolve by UUID, not slug
    href: `/transports/${t.id}`,
    title: t.name,
    meta: join(t.city_name || t.city?.name, typeof vehicle === "string" ? vehicle.replace(/_/g, " ") : null),
    typeLabel: "Transport",
    imageUrl: mediaUrl(t.cover_photo) || mediaUrl(t.images?.[0]?.url) || null,
    isVerified: t.is_verified === true,
    isFeatured: !!t.is_featured,
    rating: rating(t),
    reviewCount: reviews(t),
    price,
    offers: t.offers,
    wishlist: { itemType: "driver", itemId: t.id },
    tone: "#E6E4DC",
  }
}

export function attractionPin(a: any, money: Money): Pin {
  const category = typeof a.category === "string" ? a.category.replace(/_/g, " ") : null
  return {
    key: `attraction-${a.id}`,
    href: `/attractions/${a.slug || a.id}`,
    title: a.name,
    meta: join(a.city_name || (typeof a.city === "string" ? a.city : a.city?.name)),
    typeLabel: category ? category[0].toUpperCase() + category.slice(1) : "Attraction",
    imageUrl: mediaUrl(a.photo_url) || mediaUrl(a.cover_photo) || null,
    rating: Number(a.rating) || 0,
    reviewCount: reviews(a),
    price: a.entry_fee ? `Entry ${money(a.entry_fee)}` : "Free entry",
    note: formatDistance(a.distance_km),
    tone: "#F1E7CF",
  }
}

const GUIDE_PRICE_UNITS: Record<string, string> = {
  hourly: "an hour",
  daily: "a day",
  per_person: "a person",
  per_group: "a group",
}

export function guidePin(g: any): Pin {
  const cities = (g.cities ?? []).map((c: any) => c?.city?.name).filter(Boolean)
  const languages: string[] = Array.isArray(g.languages) ? g.languages : []
  const unit = GUIDE_PRICE_UNITS[g.pricing_type]
  return {
    key: `guide-${g.id}`,
    href: `/guides/${g.slug || g.id}`,
    title: g.title || g.name,
    meta: join(
      cities.slice(0, 2).join(", "),
      languages.length ? languages.slice(0, 3).join(", ") + (languages.length > 3 ? ` +${languages.length - 3}` : "") : null,
    ),
    typeLabel: "Guide",
    imageUrl: mediaUrl(g.primary_photo?.photo_url) || mediaUrl(g.photos?.[0]?.photo_url) || null,
    isVerified: g.is_verified === true,
    isFeatured: !!g.is_featured,
    rating: rating(g),
    reviewCount: reviews(g),
    price: Number(g.price) ? (
      <>
        <Price amount={g.price} offers={g.offers} />
        {unit ? ` ${unit}` : null}
      </>
    ) : undefined,
    offers: g.offers,
    wishlist: { itemType: "guide", itemId: g.id },
    tone: "#E4E9E3",
  }
}
