"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "@/components/brand/bed-loader"
import { FeaturedState } from "@/components/shared/featured-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { getFeaturedRequests, reviewFeatured } from "@/lib/api/promotions"
import type { FeaturedRequest } from "@/lib/api/promotions"
import { formatBirr } from "@/lib/utils/money"
import { AdminPageHeader } from "@/components/admin/page-header"

export default function AdminFeaturedPage() {
  const [items, setItems] = useState<FeaturedRequest[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    try {
      setItems(await getFeaturedRequests())
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="space-y-6">
      <AdminPageHeader className="mb-0 md:mb-0" eyebrow="Promotions" title="Featured listings">
        Check that the payment arrived, then approve. Periods and prices are in the admin site, under Platform settings.
      </AdminPageHeader>
      {failed ? (
        <Button variant="outline" onClick={load}>Couldn&apos;t load the requests. Try again</Button>
      ) : !items ? (
        <Loader2 className="mx-auto h-8 w-8" />
      ) : items.length === 0 ? (
        <p className="text-muted-foreground">No requests yet.</p>
      ) : (
        items.map((item) => <RequestCard key={item.id} item={item} onChange={load} />)
      )}
    </div>
  )
}

function RequestCard({ item, onChange }: { item: FeaturedRequest; onChange: () => Promise<void> }) {
  const [note, setNote] = useState("")
  const [busy, setBusy] = useState(false)

  const review = async (decision: "approve" | "reject") => {
    setBusy(true)
    try {
      await reviewFeatured(item.id, decision, note)
      toast.success(decision === "approve" ? `${item.listing_name} is featured` : "Request declined")
      await onChange()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="text-sm">
            <p className="text-base font-semibold">{item.listing_name}</p>
            <p className="capitalize text-muted-foreground">{item.kind} · {item.days} days · {formatBirr(item.price)}</p>
            <p className="mt-2">Payment reference: <strong>{item.payment_reference || "none yet"}</strong></p>
            <p className="text-muted-foreground">
              {[item.provider?.name, item.provider?.email, item.provider?.phone].filter(Boolean).join(" · ")}
            </p>
            {item.note && <p className="mt-2">Note: {item.note}</p>}
          </div>
          <FeaturedState item={item} />
        </div>
        {item.state === "pending" && (
          <div className="flex flex-wrap gap-2 border-t pt-4">
            <Button disabled={busy} onClick={() => review("approve")}>Payment received, feature it</Button>
            <Input
              aria-label="Reason, shown to the provider"
              placeholder="Reason, shown to the provider"
              className="max-w-72"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <Button variant="outline" disabled={busy || !note.trim()} onClick={() => review("reject")}>Decline</Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
