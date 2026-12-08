import Link from "next/link"
import { CityArt, getCityIdentity } from "@/components/brand/city-identity"
import type { City } from "@/lib/api/content"
import { getMediaUrl } from "@/lib/utils/media"

/** City card: brand identity where the city has one, its photo otherwise. */
export function CityCard({ city, summary }: { city: City; summary: string | null }) {
  const identity = getCityIdentity(city.slug)
  const amharic = identity?.amharic ?? city.nickname
  const name = identity?.name ?? city.name.replace(/:\s*$/, "")
  return (
    <Link href={`/cities/${city.slug}`} className="lift flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card">
      {identity ? (
        <CityArt identity={identity} className="aspect-[4/3]" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={getMediaUrl(city.cover_photo_url) || "/placeholder.svg"}
          alt=""
          loading="lazy"
          className="aspect-[4/3] w-full object-cover"
        />
      )}
      <span className="flex flex-col gap-1 px-5 pb-5 pt-[18px]">
        <span className="flex items-baseline justify-between gap-3">
          {amharic && (
            <span lang="am" translate="no" className="text-[26px] font-extrabold leading-tight">
              {amharic}
            </span>
          )}
          <span className="font-display text-xl font-bold">{name}</span>
        </span>
        <span className="text-sm text-muted-foreground">{summary ?? "Counting what’s here…"}</span>
      </span>
    </Link>
  )
}
