export type CityCounts = { hotels: number; restaurants: number; experiences: number; guides?: number }

/** "2 hotels · 1 restaurant"; kinds with nothing listed are left out. */
export function citySummary(c: CityCounts): string {
  const part = (n: number, one: string) => (n > 0 ? `${n} ${one}${n === 1 ? "" : "s"}` : null)
  const parts = [
    part(c.hotels, "hotel"),
    part(c.restaurants, "restaurant"),
    part(c.experiences, "experience"),
    part(c.guides ?? 0, "guide"),
  ].filter(Boolean)
  return parts.length ? parts.join(" · ") : "Listings coming soon"
}
