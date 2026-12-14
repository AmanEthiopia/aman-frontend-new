"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import Link from "next/link"
import { Trash2 } from "lucide-react"
import { Heart } from "@/components/brand/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Masonry, MasonrySkeleton } from "@/components/shared/masonry"
import { PinCard, pinRatio, type Pin } from "@/components/shared/pin-card"
import { cn, formatRating } from "@/lib/utils"
import {
  getWishlists,
  removeFromWishlist,
  WISHLIST_ITEM_TYPE_LABELS,
  type WishlistItem,
  type WishlistItemType,
} from "@/lib/api/wishlists"
import { toast } from "sonner"

type FilterTab = "all" | WishlistItemType

const TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "hotel", label: "Hotels" },
  { id: "restaurant", label: "Restaurants" },
  { id: "experience", label: "Experiences" },
  { id: "guide", label: "Guides" },
  { id: "driver", label: "Drivers" },
]

const TYPE_HREF: Record<WishlistItemType, string> = {
  hotel: "/hotels",
  restaurant: "/restaurants",
  experience: "/experiences",
  guide: "/guides",
  driver: "/transport",
}

const TYPE_LABEL: Record<WishlistItemType, string> = {
  hotel: "Hotel",
  restaurant: "Restaurant",
  experience: "Experience",
  guide: "Guide",
  driver: "Driver",
}

/** Saved items carry a short summary, not the full listing, so the pin is built from that. */
function savedPin(item: WishlistItem): Pin {
  const { item: detail, item_type } = item
  const rating = parseFloat(detail.average_rating || "0")
  return {
    key: item.id,
    href: `${TYPE_HREF[item_type]}/${detail.slug || detail.id}`,
    title: detail.title,
    meta: detail.city || undefined,
    typeLabel: TYPE_LABEL[item_type],
    imageUrl: detail.photo_url,
    note: rating > 0 ? `Rated ${formatRating(rating)}` : null,
  }
}

function SavedPin({ item, onRemove }: { item: WishlistItem; onRemove: (wishlistId: string) => void }) {
  const pin = useMemo(() => savedPin(item), [item])
  return (
    <div className="relative">
      <PinCard pin={pin} />
      {/* The page's own remove, so the card leaves the list straight away */}
      <button
        type="button"
        onClick={() => onRemove(item.id)}
        aria-label={`Remove ${item.item.title} from wishlist`}
        className="absolute right-1.5 top-1.5 flex size-10 items-center justify-center rounded-full bg-white text-forest transition-colors hover:text-destructive active:scale-90 sm:right-2 sm:top-2 sm:size-11"
      >
        <Trash2 className="size-[18px]" />
      </button>
    </div>
  )
}

const getKey = (i: WishlistItem) => i.id
const getRatio = (i: WishlistItem) => pinRatio(savedPin(i))

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [activeTab, setActiveTab] = useState<FilterTab>("all")

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const data = await getWishlists()
      setItems(data.filter((i) => i.item))
    } catch {
      setItems([])
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleRemove = async (wishlistItemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== wishlistItemId))
    try {
      await removeFromWishlist(wishlistItemId)
      toast.success("Removed from wishlist")
    } catch {
      toast.error("Failed to remove item")
      load() // re-fetch to restore
    }
  }

  const filtered =
    activeTab === "all" ? items : items.filter((i) => i.item_type === activeTab)

  // Tab counts
  const counts = items.reduce<Record<string, number>>(
    (acc, i) => ({ ...acc, [i.item_type]: (acc[i.item_type] ?? 0) + 1 }),
    {}
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">My Wishlist</h1>
        <p className="text-muted-foreground">
          {failed ? "" : items.length > 0 ? `${items.length} saved ${items.length === 1 ? "item" : "items"}` : "No saved items yet"}
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 overflow-x-auto rounded-lg border bg-muted/40 p-1">
        {TABS.map((tab) => {
          const count = tab.id === "all" ? items.length : counts[tab.id]
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex min-h-10 shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
              {count > 0 && (
                <Badge variant="secondary" className="h-4 min-w-4 px-1 text-[10px]">
                  {count}
                </Badge>
              )}
            </button>
          )
        })}
      </div>

      {/* Saved items */}
      {loading ? (
        <MasonrySkeleton count={8} />
      ) : failed ? (
        <div className="flex flex-col items-center justify-center rounded-lg border bg-background py-20 text-center">
          <h3 className="text-lg font-semibold">We couldn&apos;t load your wishlist</h3>
          <p className="mt-1 text-sm text-muted-foreground">Your saved items are safe. Please try again.</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border bg-background py-20 text-center">
          <Heart className="mb-4 h-12 w-12 text-muted-foreground/30" />
          <h3 className="text-lg font-semibold">No saved items</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeTab === "all"
              ? "Start exploring and save places you love"
              : `No ${WISHLIST_ITEM_TYPE_LABELS[activeTab as WishlistItemType]?.toLowerCase()} saved yet`}
          </p>
          <Link href="/home" className="mt-4">
            <Button>Explore Alga Alle</Button>
          </Link>
        </div>
      ) : (
        <Masonry
          items={filtered}
          getKey={getKey}
          getRatio={getRatio}
          renderItem={(item) => <SavedPin item={item} onRemove={handleRemove} />}
        />
      )}
    </div>
  )
}
