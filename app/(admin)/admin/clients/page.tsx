"use client"

import { useCallback, useEffect, useState } from "react"
import { Search } from "lucide-react"
import { AdminPageHeader } from "@/components/admin/page-header"
import { ClientCard, Empty } from "@/components/admin/client-card"
import { useWho } from "@/components/admin/use-who"
import { Input } from "@/components/ui/input"
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value"
import { getClients, type ClientSummary } from "@/lib/api/team"

export default function ClientsPage() {
  const who = useWho()
  const partner = who === "partner"
  const [search, setSearch] = useState("")
  const query = useDebouncedValue(search, 300)
  const [items, setItems] = useState<ClientSummary[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      setItems(await getClients(partner ? "" : query))
    } catch {
      setFailed(true)
    }
  }, [partner, query])

  useEffect(() => {
    load()
  }, [load])

  return (
    <>
      <AdminPageHeader eyebrow={partner ? "Channel partner" : "Property owners"} title={partner ? "My clients" : "Clients"}>
        {partner
          ? "The property owners assigned to you. Open one to see their listings, bookings and reviews, or to message them."
          : "Every property owner on Alga Alle, newest first. Channel partners see only the owners assigned to them."}
      </AdminPageHeader>

      {!partner && (
        <div className="relative mb-5 max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by business, name or email"
            aria-label="Search owners"
            className="h-12 rounded-[14px] pl-11"
          />
        </div>
      )}

      {failed ? (
        <Empty title="We couldn’t load your clients" text="Check your connection and try again." onRetry={load} />
      ) : !items ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bed-skeleton h-44 rounded-3xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Empty
          title={partner ? "No clients yet" : query ? "No owners match" : "No property owners yet"}
          text={partner ? "When the Alga Alle team assigns property owners to you, they appear here." : "Try another search."}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((c) => (
            <ClientCard key={c.id} client={c} />
          ))}
        </div>
      )}
    </>
  )
}
