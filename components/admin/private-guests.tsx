"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { APIError } from "@/lib/api/client"
import { findPrivateBookings, openPrivateGuest } from "@/lib/api/privacy"
import type { PrivateBooking, PrivateGuestDetails } from "@/lib/api/privacy"
import { formatDay } from "@/lib/utils/offers"

/** Who the private guests are, for the few admins who may know. */
export function PrivateGuests() {
  const [bookings, setBookings] = useState<PrivateBooking[] | null>(null)
  const [problem, setProblem] = useState("")
  const [number, setNumber] = useState("")
  const [searched, setSearched] = useState("")

  const find = useCallback(async (wanted: string) => {
    try {
      setBookings(await findPrivateBookings(wanted))
      setSearched(wanted)
      setProblem("")
    } catch (err) {
      setProblem(
        err instanceof APIError && err.status === 403
          ? "You don't have access. A superuser can give it to you in the admin site: add \"private_guests\" to your admin flags."
          : "Couldn't load the bookings. Please try again.",
      )
    }
  }, [])

  useEffect(() => {
    find("")
  }, [find])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Private guests</CardTitle>
        <CardDescription>
          Private bookings that are still ahead. Show a guest only to help them: we record who looked, and the guest sees
          that the Alga Alle team opened their name.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            find(number.trim())
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="booking-number">Booking number, also for past stays</Label>
            <Input id="booking-number" value={number} onChange={(e) => setNumber(e.target.value)} />
          </div>
          <Button type="submit" variant="outline">Find</Button>
        </form>
        {problem && <p className="text-destructive">{problem}</p>}
        {bookings?.length === 0 && (
          <p className="text-muted-foreground">
            {searched ? `No private booking with the number ${searched}.` : "No private bookings ahead."}
          </p>
        )}
        <div className="divide-y">
          {bookings?.map((booking) => <Row key={booking.id} booking={booking} />)}
        </div>
      </CardContent>
    </Card>
  )
}

function Row({ booking }: { booking: PrivateBooking }) {
  const [guest, setGuest] = useState<PrivateGuestDetails | null>(null)
  const [busy, setBusy] = useState(false)

  const open = async () => {
    setBusy(true)
    try {
      setGuest(await openPrivateGuest(booking))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't open the guest. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const companions = (guest?.guests_info ?? []).map((g) => `${g.first_name ?? ""} ${g.last_name ?? ""}`.trim()).filter(Boolean)
  const contact = (...parts: string[]) => parts.filter(Boolean).join(" · ")
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="font-semibold">{booking.listing_name || "Deleted listing"} · {booking.number}</p>
        <p className="text-muted-foreground">
          {booking.starts_on === booking.ends_on
            ? formatDay(booking.starts_on)
            : `${formatDay(booking.starts_on)} to ${formatDay(booking.ends_on)}`}
          {" · "}{booking.status.replace("_", " ")}
        </p>
        {guest && (
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-md bg-muted p-3">
            <dt className="text-muted-foreground">Guest</dt>
            <dd className="break-words">{contact(guest.guest_name, guest.guest_email, guest.guest_phone)}</dd>
            {companions.length > 0 && (
              <>
                <dt className="text-muted-foreground">With</dt>
                <dd>{companions.join(", ")}</dd>
              </>
            )}
            <dt className="text-muted-foreground">Booked by</dt>
            <dd className="break-words">{contact(guest.booked_by.name, guest.booked_by.email, guest.booked_by.phone)}</dd>
            {guest.special_requests && (
              <>
                <dt className="text-muted-foreground">Requests</dt>
                <dd className="whitespace-pre-line break-words">{guest.special_requests}</dd>
              </>
            )}
          </dl>
        )}
      </div>
      {guest ? (
        <Button size="sm" variant="outline" onClick={() => setGuest(null)}>Hide</Button>
      ) : (
        <Button size="sm" variant="outline" disabled={busy} onClick={open}>{busy ? "Opening…" : "Show guest"}</Button>
      )}
    </div>
  )
}
