"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { getCommission, sendCommissionReference, type Commission, type Statement } from "@/lib/api/stays"
import { formatBirr } from "@/lib/utils/money"
import { ethiopiaToday, formatDay } from "@/lib/utils/offers"

export const formatMonth = (month: string) =>
  new Date(`${month}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })

export function StatementState({ statement }: { statement: Statement }) {
  if (statement.state === "paid") return <Badge variant="outline">Paid</Badge>
  if (statement.payment_reference) return <Badge variant="secondary">We are checking your payment</Badge>
  return statement.state === "overdue" ? <Badge variant="destructive">Overdue</Badge> : <Badge>To pay</Badge>
}

/** What the provider owes Alga Alle. Hidden when the server doesn't keep statements. */
export function CommissionCard() {
  const [data, setData] = useState<Commission | null>(null)

  const load = useCallback(() => getCommission().then(setData).catch(() => {}), [])
  useEffect(() => {
    load()
  }, [load])

  if (!data) return null
  const charged = !!data.starts_on && data.starts_on <= ethiopiaToday()
  return (
    <Card>
      <CardHeader>
        <CardTitle>Commission for Alga Alle</CardTitle>
        <CardDescription>
          {charged
            ? `${data.percent}% of what guests pay for stays booked through us. Nothing for walk-ins and guests who didn't come.`
            : data.starts_on
              ? `You pay no commission for bookings made before ${formatDay(data.starts_on)}.`
              : "You pay no commission at the moment."}
          {charged && data.restaurant_per_guest > 0 && ` Restaurants pay ${formatBirr(data.restaurant_per_guest)} per guest.`}
        </CardDescription>
      </CardHeader>
      {(charged || data.paused || data.statements.length > 0) && (
        <CardContent className="space-y-4">
          {data.paused && (
            <p className="rounded-lg bg-destructive/10 p-3 text-sm font-medium text-destructive">
              Guests can&apos;t book you at the moment. Pay what is due, or contact us.
            </p>
          )}
          <p className="text-sm">
            Not on a statement yet: <strong>{formatBirr(data.next_amount)}</strong>. You get a statement at the start of each
            month.
          </p>
          {data.statements.map((s) => <StatementRow key={s.id} statement={s} howToPay={data.how_to_pay} onSent={load} />)}
        </CardContent>
      )}
    </Card>
  )
}

function StatementRow({ statement, howToPay, onSent }: { statement: Statement; howToPay: string; onSent: () => Promise<void> }) {
  const [reference, setReference] = useState("")
  const [busy, setBusy] = useState(false)
  const month = formatMonth(statement.month)
  const toPay = statement.state !== "paid" && Number(statement.amount) > 0

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await sendCommissionReference(statement.id, reference.trim())
      toast.success("Sent. We check that the money arrived.")
      setReference("")
      await onSent()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3 rounded-lg border p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{month}</p>
          {toPay && <p className="text-muted-foreground">Pay by {formatDay(statement.due_on)}</p>}
        </div>
        <div className="flex items-center gap-3">
          <StatementState statement={statement} />
          <p className="text-lg font-bold">{formatBirr(statement.amount)}</p>
        </div>
      </div>
      <details>
        <summary className="cursor-pointer text-primary">
          {statement.stays.length} booking{statement.stays.length === 1 ? "" : "s"}
        </summary>
        <ul className="mt-2 divide-y">
          {statement.stays.map((s) => (
            <li key={s.number} className="flex justify-between gap-3 py-2">
              <span>{s.number} · {s.listing_name} · {formatDay(s.ends_on)}</span>
              <span className="shrink-0">{formatBirr(s.commission)}</span>
            </li>
          ))}
        </ul>
      </details>
      {toPay && (
        <form onSubmit={send} className="space-y-2 border-t pt-3">
          {howToPay && <p className="whitespace-pre-line">{howToPay}</p>}
          <div className="flex flex-wrap gap-2">
            <Input
              aria-label={`Payment reference for ${month}`}
              placeholder={statement.payment_reference || "Payment reference"}
              required
              maxLength={100}
              className="max-w-60"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
            <Button type="submit" disabled={busy || !reference.trim()}>{busy ? "Sending…" : "I have paid"}</Button>
          </div>
        </form>
      )}
    </div>
  )
}
