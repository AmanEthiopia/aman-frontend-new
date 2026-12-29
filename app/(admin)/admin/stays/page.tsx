"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "@/components/brand/bed-loader"
import { formatMonth } from "@/components/provider/commission-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { confirmCommission, getStaffStays, pauseProvider, settleStay } from "@/lib/api/stays"
import type { StaffStays, StayQuestion } from "@/lib/api/stays"
import { formatBirr } from "@/lib/utils/money"
import { formatDay } from "@/lib/utils/offers"
import { AdminPageHeader } from "@/components/admin/page-header"

const who = (p: { name: string; email: string }) => (p.name ? `${p.name} (${p.email})` : p.email)

function explain(q: StayQuestion): string {
  if (q.problem === "guest_says_came") return "The provider reported a no-show. The guest says they came."
  if (q.problem === "guest_says_not_came") return "The booking counts as arrived. The guest says they didn't go."
  return `The booking was ${formatBirr(q.amount)}. The guest says they paid ${formatBirr(q.guest_paid)}.`
}

export default function AdminStaysPage() {
  const [data, setData] = useState<StaffStays | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      setData(await getStaffStays())
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    try {
      await action()
      toast.success("Saved")
      await load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  if (failed) return <Button variant="outline" onClick={load}>Couldn&apos;t load the stays. Try again</Button>
  if (!data) return <Loader2 className="mx-auto h-8 w-8" />

  const row = "flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0"
  return (
    <div className="space-y-6">
      <AdminPageHeader className="mb-0 md:mb-0" eyebrow="Money" title="Stays and commission">
        {data.terms.starts_on
        ? `Commission is ${data.terms.percent}% for bookings made from ${formatDay(data.terms.starts_on)}.`
        : `Commission is off. To charge ${data.terms.percent}%, set a start date in the admin site, under Platform settings.`}
      </AdminPageHeader>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">To check</CardTitle>
          <CardDescription>The guest and the provider don&apos;t agree. If the guest says they didn&apos;t go, nothing is billed until you decide.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          {data.questions.length === 0 && <p className="text-sm text-muted-foreground">Nothing to check.</p>}
          {data.questions.map((q) => (
            <div key={q.id} className={row}>
              <div className="text-sm">
                <p className="font-semibold">{q.listing_name} · {q.number}</p>
                <p>{explain(q)}</p>
                <p className="text-muted-foreground">
                  {formatDay(q.starts_on)} to {formatDay(q.ends_on)} · commission {formatBirr(q.commission)} · {who(q.provider)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" disabled={busy} onClick={() => run(() => settleStay(q.id, "arrived"))}>
                  {q.problem === "price_differs" ? "Checked" : "Guest came"}
                </Button>
                {q.problem !== "price_differs" && (
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => run(() => settleStay(q.id, "no_show"))}>
                    Guest didn&apos;t come
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Unpaid commission</CardTitle>
          <CardDescription>Check your account first, then mark the payment as received.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          {data.statements.length === 0 && <p className="text-sm text-muted-foreground">Nothing is unpaid.</p>}
          {data.statements.map((s) => (
            <div key={s.id} className={row}>
              <div className="text-sm">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {formatBirr(s.amount)} for {formatMonth(s.month)}
                  {s.state === "overdue" && <Badge variant="destructive">Overdue</Badge>}
                </p>
                <p>Payment reference: <strong>{s.payment_reference || "none yet"}</strong></p>
                <p className="text-muted-foreground">
                  {s.stays.length} booking{s.stays.length === 1 ? "" : "s"} · due {formatDay(s.due_on)} · {who(s.provider)}
                </p>
              </div>
              <Button size="sm" disabled={busy} onClick={() => run(() => confirmCommission(s.id))}>Received</Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Providers</CardTitle>
          <CardDescription>
            Many no-shows or cancelled bookings can mean that a provider avoids commission. A paused provider gets no new
            bookings.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          {data.providers.length === 0 && <p className="text-sm text-muted-foreground">No stays yet.</p>}
          {data.providers.map((p) => (
            <div key={p.provider.id} className={row}>
              <div className="text-sm">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {who(p.provider)} {p.paused && <Badge variant="destructive">Paused</Badge>}
                </p>
                <p className="text-muted-foreground">
                  {p.came} came · {p.no_show} no-shows · {p.cancelled} cancelled · {p.questions} to check
                </p>
              </div>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => run(() => pauseProvider(p.provider.id, !p.paused))}>
                {p.paused ? "Allow bookings" : "Pause"}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
