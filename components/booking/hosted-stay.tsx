"use client"

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { confirmAheadPayment, getHostedStays, recordArrival, reportNoShow, type HostedStay } from "@/lib/api/stays"
import { formatBirr } from "@/lib/utils/money"
import { formatDay } from "@/lib/utils/offers"

const Stays = createContext<{ stays: HostedStay[] | null; change: (stay: HostedStay) => void }>({
  stays: null,
  change: () => {},
})

/** Loads the provider's confirmed bookings once for all cards. `reloadKey` loads them again. */
export function HostedStays({ children, reloadKey }: { children: ReactNode; reloadKey?: unknown }) {
  const [stays, setStays] = useState<HostedStay[] | null>(null)

  useEffect(() => {
    // An older server doesn't have this. The cards then look as they did before.
    getHostedStays().then(setStays).catch(() => {})
  }, [reloadKey])

  const change = useCallback(
    (stay: HostedStay) => setStays((all) => (all ?? []).map((s) => (s.booking_id === stay.booking_id ? stay : s))),
    [],
  )
  return <Stays.Provider value={{ stays, change }}>{children}</Stays.Provider>
}

export function HostedStayPanel({ id }: { id: string }) {
  const { stays, change } = useContext(Stays)
  const stay = stays?.find((s) => s.booking_id === id)
  return stay ? <StayReport key={id} stay={stay} onChange={change} /> : null
}

/**
 * Did the guest come? Only a no-show needs a report. `code` comes from the QR code on the
 * guest's confirmation.
 */
export function StayReport({ stay, code, onChange }: {
  stay: HostedStay
  code?: string
  onChange: (stay: HostedStay) => void
}) {
  const [asking, setAsking] = useState<"" | "paid" | "no_show">("")
  const [busy, setBusy] = useState(false)
  const ahead = stay.pay_ahead
  const unpaid = !!ahead && !ahead.received && stay.outcome === ""

  const run = async (action: () => Promise<HostedStay>, done: string) => {
    setBusy(true)
    try {
      onChange(await action())
      setAsking("")
      toast.success(done)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }
  const arrived = (paid_ahead?: boolean) => run(() => recordArrival(stay, { code, paid_ahead }), "Arrival recorded")
  const noShow = () => run(() => reportNoShow(stay), "Reported. You pay no commission for this booking.")

  if (!ahead && !stay.can_report && !stay.outcome) return null

  return (
    <div className="space-y-3 rounded-lg border p-3 text-sm">
      {ahead && stay.outcome === "" && (
        <div className="space-y-2">
          <p className="font-medium">
            {ahead.received
              ? `You received ${formatBirr(ahead.amount)} ahead.`
              : `The guest pays ${formatBirr(ahead.amount)} ahead, before ${formatDay(ahead.before)}.`}
          </p>
          {!ahead.received && (
            <>
              <p className="text-muted-foreground">
                {ahead.reference ? (
                  <>The guest says they paid. Reference: <strong className="break-all text-foreground">{ahead.reference}</strong></>
                ) : (
                  "The guest hasn't told us about a payment yet."
                )}
              </p>
              <Button size="sm" variant={ahead.reference ? "default" : "outline"} disabled={busy}
                onClick={() => run(() => confirmAheadPayment(stay), "Payment confirmed")}>
                The money arrived
              </Button>
            </>
          )}
        </div>
      )}

      {stay.outcome === "arrived" && (
        <p className="font-medium">{stay.decided_by === "time" ? "Counted as arrived." : "The guest came."}</p>
      )}
      {stay.outcome === "no_show" && (
        <p className="font-medium">The guest didn&apos;t come. You pay no commission for this booking.</p>
      )}
      {stay.in_question && (
        <p className="rounded-md bg-muted p-2">The guest told us something else. We are checking it and will tell you.</p>
      )}

      {stay.can_report && asking === "paid" && ahead && (
        <div className="space-y-2">
          <p className="font-medium">Did the {formatBirr(ahead.amount)} arrive before the guest did?</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={busy} onClick={() => arrived(true)}>Yes, it arrived</Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => arrived()}>
              No, they pay {formatBirr(ahead.on_arrival)} now
            </Button>
          </div>
        </div>
      )}
      {stay.can_report && asking === "no_show" && (
        <div className="space-y-2">
          <p>We tell the guest, and they can object. Report that they didn&apos;t come?</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="destructive" disabled={busy} onClick={noShow}>Yes, report it</Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => setAsking("")}>Cancel</Button>
          </div>
        </div>
      )}
      {stay.can_report && asking === "" && (
        <>
          <div className="flex flex-wrap gap-2">
            {(stay.outcome !== "arrived" || code) && (
              <Button size="sm" variant={code ? "default" : "outline"} disabled={busy} onClick={() => (unpaid ? setAsking("paid") : arrived())}>Guest arrived</Button>
            )}
            {stay.outcome !== "no_show" && (
              <Button size="sm" variant="outline" disabled={busy} onClick={() => setAsking("no_show")}>
                Guest didn&apos;t come
              </Button>
            )}
          </div>
          {stay.outcome === "" && (
            <p className="text-muted-foreground">
              You only need to report guests who didn&apos;t come, until {formatDay(stay.report_until)}. Without a report we
              count them as arrived.
            </p>
          )}
        </>
      )}
    </div>
  )
}
