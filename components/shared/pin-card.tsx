"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { Star } from "lucide-react"
import { BedPlaceholder } from "@/components/brand/bed-loader"
import { ArrowRight, ShieldCheck } from "@/components/brand/icons"
import { FeaturedBadge } from "@/components/shared/featured-badge"
import { OfferBadges } from "@/components/shared/price"
import { WishlistButton } from "@/components/wishlist-button"
import type { Offer } from "@/lib/api/pricing"
import type { WishlistItemType } from "@/lib/api/wishlists"
import { cn, formatRating } from "@/lib/utils"

/**
 * Photo shapes, as in the design's feed: portrait, square, tall, landscape.
 * Height ÷ width. A listing always gets the same shape (hashed from its id),
 * so the wall looks deliberate rather than random, and stays put on reload.
 */
const SHAPES = [4 / 3, 1, 5 / 4, 3 / 2, 3 / 4, 5 / 3, 1, 4 / 5]
/** Room under the photo (title, meta, price), as a share of the card width. */
const TEXT_RATIO = 0.42

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export interface Pin {
  key: string
  href: string
  title: string
  /** "Lalibela · Guesthouse" */
  meta?: string
  /** Pill on the photo: "Hotel", "Experience"… */
  typeLabel?: string
  imageUrl?: string | null
  /** Leave out for kinds the API has no verification status for. */
  isVerified?: boolean
  isFeatured?: boolean
  rating?: number
  reviewCount?: number
  price?: ReactNode
  offers?: Offer[]
  /** Small line under the photo, e.g. "2.4 km away" */
  note?: string | null
  wishlist?: { itemType: WishlistItemType; itemId: string }
  /** Background behind the photo while it loads, or when there is none. */
  tone?: string
}

export function pinShape(pin: Pick<Pin, "key">) {
  return SHAPES[hash(pin.key) % SHAPES.length]
}

/** Estimated height ÷ width, for the masonry to balance its columns. */
export function pinRatio(pin: Pin) {
  return pinShape(pin) + TEXT_RATIO + (pin.offers?.length ? 0.1 : 0)
}

function PinPhoto({ src, alt }: { src?: string | null; alt: string }) {
  const [state, setState] = useState<"loading" | "ok" | "failed">(src ? "loading" : "failed")
  if (!src || state === "failed") {
    return (
      <span className="absolute inset-0 flex items-center justify-center">
        <BedPlaceholder height={36} />
      </span>
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={() => setState("ok")}
      onError={() => setState("failed")}
      className={cn(
        "absolute inset-0 h-full w-full object-cover transition-opacity duration-500 motion-reduce:transition-none",
        state === "ok" ? "opacity-100" : "opacity-0",
      )}
    />
  )
}

export function PinCard({ pin, priority }: { pin: Pin; priority?: boolean }) {
  const ratio = pinShape(pin)
  const hasRating = (pin.reviewCount ?? 0) > 0 && (pin.rating ?? 0) > 0
  return (
    <article className="relative">
      <Link href={pin.href} className="pc group flex flex-col gap-2.5 rounded-[22px] outline-none" prefetch={priority ? undefined : false}>
        <span
          className={cn(
            "ph relative block overflow-hidden rounded-2xl sm:rounded-[22px]",
            !pin.tone && "bed-skeleton",
          )}
          style={{ aspectRatio: String(1 / ratio), background: pin.tone }}
        >
          <PinPhoto src={pin.imageUrl} alt={pin.title} />
          <span className="absolute left-2.5 top-2.5 flex max-w-[calc(100%-62px)] flex-wrap gap-1.5 sm:left-3 sm:top-3">
            {pin.typeLabel && (
              <span className="rounded-full bg-white px-2.5 py-[5px] text-[11px] font-semibold text-forest sm:px-[11px] sm:text-xs">
                {pin.typeLabel}
              </span>
            )}
            {pin.isVerified && (
              <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-[5px] text-[11px] font-semibold text-forest sm:text-xs">
                <ShieldCheck className="size-3 text-[#2A8836]" />
                Verified
              </span>
            )}
          </span>
          {pin.isFeatured && (
            <span className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3">
              <FeaturedBadge />
            </span>
          )}
        </span>
        <span className="flex flex-col gap-1 px-0.5">
          <span className="line-clamp-2 text-[15px] font-semibold leading-snug group-hover:text-primary sm:text-base">
            {pin.title}
          </span>
          {pin.meta && <span className="line-clamp-1 text-[13px] text-muted-foreground sm:text-sm">{pin.meta}</span>}
          {(pin.price || hasRating) && (
            <span className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-[13px] sm:text-sm">
              {pin.price && <span className="font-semibold text-foreground">{pin.price}</span>}
              {hasRating && (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Star className="size-3.5 fill-primary text-primary" aria-hidden />
                  <span className="font-medium text-foreground">{formatRating(pin.rating!)}</span>
                  <span>({pin.reviewCount})</span>
                </span>
              )}
            </span>
          )}
          {pin.note && <span className="text-[13px] text-muted-foreground">{pin.note}</span>}
          <OfferBadges offers={pin.offers} className="mt-0.5" />
        </span>
      </Link>
      {pin.wishlist && (
        <WishlistButton
          itemType={pin.wishlist.itemType}
          itemId={pin.wishlist.itemId}
          variant="default"
          iconClassName="text-primary"
          className="absolute right-1.5 top-1.5 size-10 rounded-full bg-white text-primary shadow-none hover:bg-white active:scale-90 sm:right-2 sm:top-2 sm:size-11 [&_svg]:size-5"
        />
      )}
    </article>
  )
}

/* ------------------------------------------------------------------------ */

const NOTE_TONES = {
  forest: "bg-forest text-white",
  adey: "bg-adey text-ink",
  paper: "bg-paper text-ink dark:bg-secondary dark:text-foreground",
  mint: "bg-[#CFE6D3] text-forest",
} as const

export interface Note {
  key: string
  title: string
  text: string
  cta: string
  href: string
  tone: keyof typeof NOTE_TONES
  /** Height ÷ width; the design uses ~1 to 1.15. */
  ratio?: number
}

/** An editorial card in the feed: a nudge to the planner, the concierge, a season. */
export function NotePin({ note }: { note: Note }) {
  return (
    <Link
      href={note.href}
      className={cn(
        "lift flex flex-col justify-between gap-3.5 rounded-2xl p-5 sm:rounded-[22px] sm:p-7",
        NOTE_TONES[note.tone],
      )}
      style={{ aspectRatio: String(1 / (note.ratio ?? 1.05)) }}
    >
      <span className="font-display text-[22px] leading-[1.1] sm:text-[30px]">{note.title}</span>
      <span className="text-[14px] leading-normal sm:text-[15px]">{note.text}</span>
      <span className="flex items-center gap-2 text-[14px] font-semibold sm:text-[15px]">
        {note.cta}
        <ArrowRight className="size-4" />
      </span>
    </Link>
  )
}

export type FeedEntry<T> = { kind: "item"; item: T; key: string } | { kind: "note"; note: Note; key: string }

/** Slips the notes into a feed: the first after a few cards, then one every `every`. */
export function withNotes<T>(items: T[], getKey: (t: T) => string, notes: Note[], first = 3, every = 11): FeedEntry<T>[] {
  const out: FeedEntry<T>[] = []
  let n = 0
  items.forEach((item, i) => {
    if (notes.length && n < notes.length && i === first + n * every) {
      out.push({ kind: "note", note: notes[n], key: `note-${notes[n].key}` })
      n++
    }
    out.push({ kind: "item", item, key: getKey(item) })
  })
  return out
}

export function entryRatio<T>(entry: FeedEntry<T>, itemRatio: (t: T) => number) {
  return entry.kind === "note" ? (entry.note.ratio ?? 1.05) : itemRatio(entry.item)
}
