import { Badge } from "@/components/ui/badge"

/** Marks a paid place in the list, so visitors can tell it from our own recommendations. */
export function FeaturedBadge() {
  return (
    <Badge
      title="The provider paid to be shown first. We verified this listing."
      className="rounded-full bg-mint px-2.5 py-1 font-semibold text-forest"
    >
      Featured
    </Badge>
  )
}
