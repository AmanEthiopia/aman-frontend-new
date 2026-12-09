import { Badge } from "@/components/ui/badge"
import type { FeaturedRequest } from "@/lib/api/promotions"

const day = (date: string | null) =>
  date ? new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : ""

export function FeaturedState({ item }: { item: FeaturedRequest }) {
  const label = {
    pending: "Waiting for approval",
    rejected: "Declined",
    scheduled: `Starts ${day(item.starts_at)}`,
    active: `Featured until ${day(item.ends_at)}`,
    ended: `Ended ${day(item.ends_at)}`,
  }[item.state]
  return (
    <Badge variant={item.state === "active" ? "default" : item.state === "rejected" ? "destructive" : "secondary"}>
      {label}
    </Badge>
  )
}
