"use client"

import { createContext, useCallback, useContext, useEffect, useId, useState, type ReactNode } from "react"
import { Download } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PayAheadPrivacyWarning } from "@/components/booking/private-stay"
import type { Offer } from "@/lib/api/pricing"
import type { StayKind } from "@/lib/api/privacy"
import { answerStay, getConfirmationLink, getMyStays, sendAheadReference, type GuestStay } from "@/lib/api/stays"
import { formatBirr } from "@/lib/utils/money"
import { formatDay, payAheadOffer } from "@/lib/utils/offers"

const message = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong. Please try again.")

// ─── Booking forms ────────────────────────────────────────────────────────────

/** The "pay ahead" choice of a booking form. Hidden when the provider doesn't offer it. */
export function usePayAhead(offers: Offer[] | null | undefined) {
  const [chosen, setChosen] = useState(false)
  const offer = payAheadOffer(offers)
  return { offer, value: (!!offer && chosen) || undefined, setChosen }
}

export function PayAheadOption({ offer, value, setChosen, isPrivate }: ReturnType<typeof usePayAhead> & { isPrivate?: boolean }) {
  if (!offer) return null
  return (
    <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-4">
      <Checkbox
        id="pay_ahead"
        className="mt-0.5"
        checked={!!value}
        onCheckedChange={(v) => setChosen(v === true)}
        aria-describedby="pay_ahead_help"
      />
      <div className="space-y-1">
        <Label htmlFor="pay_ahead">Pay before you arrive and save {-offer.percent}%</Label>
        <p id="pay_ahead_help" className="text-sm text-muted-foreground">
          You pay the provider directly, by telebirr or bank transfer. You see where to pay under My bookings, once the
          provider has confirmed. If you pay on arrival instead, you pay the price without this discount.
        </p>
        {value && isPrivate && <PayAheadPrivacyWarning />}
      </div>
    </div>
  )
}

// ─── The booking confirmation ─────────────────────────────────────────────────

export function ConfirmationButton({ kind, id, size, className }: {
  kind: StayKind
  id: string
  size?: "sm"
  className?: string
}) {
  const [busy, setBusy] = useState(false)

  const download = async () => {
    setBusy(true)
    try {
      // The server sends it as a file, so the page stays open
      window.location.assign((await getConfirmationLink(kind, id)).url)
    } catch (err) {
      toast.error(message(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button type="button" variant="outline" size={size} className={className} disabled={busy} onClick={download}>
      <Download className="mr-2 h-4 w-4" aria-hidden />
      {busy ? "Preparing…" : "Download PDF"}
    </Button>
  )
}

// ─── My bookings ──────────────────────────────────────────────────────────────

const Stays = createContext<{ stays: GuestStay[] | null; change: (stay: GuestStay) => void }>({ stays: null, change: () => {} })

/** Loads the guest's confirmed bookings once for all cards. `reloadKey` loads them again. */
export function GuestStays({ children, reloadKey }: { children: ReactNode; reloadKey?: unknown }) {
  const [stays, setStays] = useState<GuestStay[] | null>(null)

  useEffect(() => {
    // An older server doesn't have this. The cards then look as they did before.
    getMyStays().then(setStays).catch(() => {})
  }, [reloadKey])

  const change = useCallback(
    (stay: GuestStay) => setStays((all) => (all ?? []).map((s) => (s.booking_id === stay.booking_id ? stay : s))),
    [],
  )
  return <Stays.Provider value={{ stays, change }}>{children}</Stays.Provider>
}

const HAS_PDF = ["pending", "confirmed", "completed"]

export function BookingPdf({ kind, booking }: { kind: StayKind; booking: { id: string; status: string } }) {
  const { stays } = useContext(Stays)
  return stays && HAS_PDF.includes(booking.status) ? <ConfirmationButton kind={kind} id={booking.id} size="sm" /> : null
}

/** What the guest can do for a confirmed booking: pay ahead, find the code, tell us whether they went. */
export function GuestStayPanel({ booking }: { booking: { id: string; is_private?: boolean } }) {
  const { stays, change } = useContext(Stays)
  const stay = stays?.find((s) => s.booking_id === booking.id)
  if (!stay) return null

  const ahead = stay.pay_ahead
  const open = stay.outcome === ""
  return (
    <div className="mt-3 space-y-3 text-sm empty:hidden">
      {ahead && open && (ahead.received ? (
        <p className="rounded-lg bg-mint p-3 font-medium text-forest">
          {stay.listing_name} received your payment of {formatBirr(ahead.amount)}.
        </p>
      ) : (
        <PayNow stay={stay} ahead={ahead} isPrivate={booking.is_private} onChange={change} />
      ))}
      {stay.can_answer && <Question stay={stay} onChange={change} />}
      {stay.came && stay.outcome === "no_show" && (
        <p className="rounded-lg bg-muted p-3">
          {stay.listing_name} reported that you didn&apos;t come, and you told us you did. We are checking it.
        </p>
      )}
      {open && (
        <p className="text-muted-foreground">
          Arrival code{" "}
          <span className="font-mono font-semibold text-foreground">{stay.code.slice(0, 3)} {stay.code.slice(3)}</span>.
          It&apos;s in the PDF too.
        </p>
      )}
    </div>
  )
}

interface PanelProps {
  stay: GuestStay
  onChange: (stay: GuestStay) => void
}

function PayNow({ stay, ahead, isPrivate, onChange }: PanelProps & { ahead: NonNullable<GuestStay["pay_ahead"]>; isPrivate?: boolean }) {
  const id = useId()
  const [reference, setReference] = useState(ahead.reference)
  const [busy, setBusy] = useState(false)

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      onChange(await sendAheadReference(stay, reference.trim()))
      toast.success("Sent. The provider checks that the money arrived.")
    } catch (err) {
      toast.error(message(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={send} className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-3">
      <div>
        <p className="font-semibold">Pay {formatBirr(ahead.amount)} before {formatDay(ahead.before)}</p>
        <p className="text-muted-foreground">On arrival you pay {formatBirr(ahead.on_arrival)}.</p>
      </div>
      {isPrivate && !ahead.reference && <PayAheadPrivacyWarning />}
      <p className="whitespace-pre-line break-words rounded-md bg-background p-3">{ahead.details}</p>
      <p className="text-muted-foreground">
        Write {stay.number} in the note of your payment. The money goes to the provider, so Alga Alle can&apos;t refund it.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor={id}>Payment reference</Label>
        <div className="flex flex-wrap gap-2">
          <Input
            id={id}
            required
            maxLength={100}
            className="max-w-60 bg-background"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
          <Button type="submit" disabled={busy || !reference.trim() || reference.trim() === ahead.reference}>
            {busy ? "Sending…" : "I have paid"}
          </Button>
        </div>
        {ahead.reference && <p className="text-muted-foreground">Sent. Waiting for the provider to confirm.</p>}
      </div>
    </form>
  )
}

function Question({ stay, onChange }: PanelProps) {
  const id = useId()
  const [came, setCame] = useState(false)
  const [paid, setPaid] = useState("")
  const [busy, setBusy] = useState(false)

  const send = async (answer: boolean) => {
    setBusy(true)
    try {
      onChange(await answerStay(stay, { came: answer, paid: answer && paid ? Number(paid) : undefined }))
      toast.success("Thank you for telling us.")
    } catch (err) {
      toast.error(message(err))
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3 rounded-lg border p-3">
      <p className="font-semibold">
        {stay.outcome === "no_show"
          ? `${stay.listing_name} reported that you didn't come. Were you there?`
          : `Did you go to ${stay.listing_name}?`}
      </p>
      {came ? (
        <form
          className="space-y-1.5"
          onSubmit={(e) => {
            e.preventDefault()
            send(true)
          }}
        >
          <Label htmlFor={id}>What did you pay, in birr? (optional)</Label>
          <div className="flex flex-wrap gap-2">
            <Input
              id={id}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              className="w-36"
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
            />
            <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send"}</Button>
          </div>
          <p className="text-muted-foreground">Only Alga Alle sees this. It helps us keep prices honest.</p>
        </form>
      ) : (
        <div className="flex gap-2">
          <Button size="sm" disabled={busy} onClick={() => setCame(true)}>Yes, I went</Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => send(false)}>No</Button>
        </div>
      )}
    </div>
  )
}
