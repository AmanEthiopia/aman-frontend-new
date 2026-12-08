"use client"

import { useEffect, useState } from "react"
import { Lock } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useAuth } from "@/contexts/auth-context"
import { getStayPrivacy, openGuestIdentity, setStayPrivate } from "@/lib/api/privacy"
import type { GuestIdentity, StayKind, StayPrivacy } from "@/lib/api/privacy"

// ─── Premium: our team arranges the stay ──────────────────────────────────────

/** Opens in a new tab, so a half-filled booking form isn't lost. */
export function PrivateServiceLink({ children }: { children: React.ReactNode }) {
  return (
    <a
      href="/business?service=private-stay#contact"
      target="_blank"
      rel="noopener"
      className="font-medium text-primary underline underline-offset-4"
    >
      {children}
    </a>
  )
}

export function PrivateServiceOffer() {
  return (
    <p className="text-sm">
      Need more?{" "}
      <PrivateServiceLink>Ask the Alga Alle team to keep your whole stay private</PrivateServiceLink>. It&apos;s a
      premium service.
    </p>
  )
}

/** The provider learns the name of whoever sends them money. */
export function PayAheadPrivacyWarning() {
  return (
    <p className="rounded-md border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-900">
      A telebirr or bank transfer usually shows the provider your name. To stay private, pay on arrival or{" "}
      <PrivateServiceLink>ask our team to arrange your stay</PrivateServiceLink>.
    </p>
  )
}

// ─── Booking forms ────────────────────────────────────────────────────────────

/**
 * The "private stay" choice of a booking form. `value` stays undefined, and the
 * choice hidden, when the server can't keep the promise (it doesn't know the setting).
 */
export function usePrivateStay() {
  const always = useAuth().userProfile?.profile?.private_stays
  const [chosen, setChosen] = useState(false)
  return { always, value: always === undefined ? undefined : always || chosen, setChosen }
}

export function PrivateStayOption({ always, value, setChosen }: ReturnType<typeof usePrivateStay>) {
  if (value === undefined) return null
  return (
    <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-4">
      <Checkbox
        id="private_stay"
        className="mt-0.5"
        checked={value}
        disabled={always}
        onCheckedChange={(v) => setChosen(v === true)}
        aria-describedby="private_stay_help"
      />
      <div className="space-y-1">
        <Label htmlFor="private_stay" className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" aria-hidden />
          Keep my identity private
        </Label>
        <p id="private_stay_help" className="text-sm text-muted-foreground">
          The provider sees &ldquo;Private guest&rdquo; instead of your name, email and phone. They can open your name
          only around check-in, and we tell you when they do.
          {always && " This is on for all your bookings, in your privacy settings."}
        </p>
        {value && <PrivateServiceOffer />}
      </div>
    </div>
  )
}

export function PrivateBadge() {
  return (
    <Badge variant="outline" className="gap-1 border-primary/30 text-primary">
      <Lock className="h-3 w-3" aria-hidden />
      Private
    </Badge>
  )
}

// ─── Guest: an existing booking ───────────────────────────────────────────────

export function StayPrivacyPanel({ kind, id }: { kind: StayKind; id: string }) {
  const [privacy, setPrivacy] = useState<StayPrivacy | null>(null)
  const [failed, setFailed] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getStayPrivacy(kind, id).then(setPrivacy).catch(() => setFailed(true))
  }, [kind, id])

  if (failed) return <p className="text-sm text-muted-foreground">Couldn&apos;t load the privacy details. Please try again.</p>
  if (!privacy) return <p className="text-sm text-muted-foreground">Loading…</p>

  const change = async (next: boolean) => {
    setSaving(true)
    try {
      setPrivacy(await setStayPrivate(kind, id, next))
      toast.success(next ? "This booking is now private" : "The provider can now see your name")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't change this. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label htmlFor={`private-${id}`}>Keep my identity private</Label>
          <p className="mt-1 text-muted-foreground">
            The provider sees &ldquo;Private guest&rdquo; instead of your name, email and phone.
          </p>
        </div>
        <Switch id={`private-${id}`} checked={privacy.is_private} disabled={saving} onCheckedChange={change} />
      </div>
      <div>
        <p className="font-medium">Who opened your name</p>
        {privacy.opened.length === 0 ? (
          <p className="text-muted-foreground">{privacy.is_private ? "Nobody so far." : "We record this for private bookings."}</p>
        ) : (
          <ul className="mt-1 space-y-1">
            {privacy.opened.map((entry) => (
              <li key={entry.at} className="flex justify-between gap-4">
                <span>{entry.by}</span>
                <time dateTime={entry.at} className="text-muted-foreground">
                  {new Date(entry.at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/** Button on a booking card. Hidden when the server doesn't know private stays. */
export function StayPrivacyButton({ kind, booking }: { kind: StayKind; booking: { id: string; is_private?: boolean } }) {
  const [open, setOpen] = useState(false)
  if (booking.is_private === undefined) return null
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Lock className="mr-2 h-4 w-4" />
        Privacy
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Privacy of this booking</DialogTitle>
            <DialogDescription>Choose what the provider sees, and check who opened your name.</DialogDescription>
          </DialogHeader>
          {open && <StayPrivacyPanel kind={kind} id={booking.id} />}
        </DialogContent>
      </Dialog>
    </>
  )
}

// ─── Provider: checking a private guest in ────────────────────────────────────

export function PrivateGuestNotice({
  kind,
  booking,
}: {
  kind: StayKind
  booking: { id: string; is_private?: boolean; can_open_identity?: boolean }
}) {
  const [guest, setGuest] = useState<GuestIdentity | null>(null)
  const [asking, setAsking] = useState(false)
  const [loading, setLoading] = useState(false)
  if (!booking.is_private) return null

  const open = async () => {
    setLoading(true)
    try {
      setGuest(await openGuestIdentity(kind, booking.id))
      setAsking(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't open the name. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const companions = (guest?.guests_info ?? []).map((g) => `${g.first_name ?? ""} ${g.last_name ?? ""}`.trim()).filter(Boolean)

  return (
    <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
      <p className="flex items-center gap-1.5 font-medium">
        <Lock className="h-3.5 w-3.5" aria-hidden />
        This guest booked privately
      </p>
      {guest ? (
        <div>
          <p className="text-base font-semibold">{guest.guest_name}</p>
          {guest.guest_phone && <p>{guest.guest_phone}</p>}
          {companions.length > 0 && <p>With {companions.join(", ")}</p>}
          <p className="mt-1 text-muted-foreground">Use this for check-in only. Please don&apos;t share it.</p>
        </div>
      ) : asking ? (
        <>
          <p>We record this and tell the guest that you opened their name. Continue?</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={open} disabled={loading}>{loading ? "Opening…" : "Open name"}</Button>
            <Button size="sm" variant="outline" onClick={() => setAsking(false)} disabled={loading}>Not now</Button>
          </div>
        </>
      ) : booking.can_open_identity ? (
        <Button size="sm" variant="outline" onClick={() => setAsking(true)}>Open name for check-in</Button>
      ) : (
        <p className="text-muted-foreground">
          For a confirmed booking, you can open the name from the day before arrival to the day after departure. Until
          then, use messages to reach the guest.
        </p>
      )}
    </div>
  )
}
