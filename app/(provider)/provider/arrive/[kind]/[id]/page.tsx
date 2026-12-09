"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "@/components/brand/bed-loader"
import { StayReport } from "@/components/booking/hosted-stay"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getHostedStays, type HostedStay } from "@/lib/api/stays"
import { formatDay } from "@/lib/utils/offers"

/** Opened by the QR code on a guest's booking confirmation: /provider/arrive/hotel/<id>#<code> */
export default function ArrivePage() {
  const { kind, id } = useParams<{ kind: string; id: string }>()
  const [stay, setStay] = useState<HostedStay | null>()
  const [code, setCode] = useState("")

  useEffect(() => {
    setCode(window.location.hash.slice(1))
    getHostedStays()
      .then((all) => setStay(all.find((s) => s.kind === kind && s.booking_id === id) ?? null))
      .catch(() => setStay(null))
  }, [kind, id])

  if (stay === undefined) return <Loader2 className="mx-auto mt-16 h-8 w-8" />
  return (
    <Card className="mx-auto max-w-md">
      {stay ? (
        <>
          <CardHeader>
            <CardTitle>{stay.listing_name}</CardTitle>
            <CardDescription>
              Booking {stay.number}, {formatDay(stay.starts_on)}
              {stay.ends_on !== stay.starts_on && ` to ${formatDay(stay.ends_on)}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <StayReport stay={stay} code={stay.decided_by === "code" ? undefined : code || undefined} onChange={setStay} />
            {!stay.can_report && !stay.outcome && (
              <p className="text-sm">You can record the arrival from {formatDay(stay.starts_on)}.</p>
            )}
            <Button variant="outline" asChild><Link href="/provider/bookings">All bookings</Link></Button>
          </CardContent>
        </>
      ) : (
        <CardContent className="space-y-4">
          <p>This isn&apos;t a confirmed booking for one of your listings.</p>
          <p className="text-sm text-muted-foreground">Check that you&apos;re signed in with the account that has the listing.</p>
          <Button variant="outline" asChild><Link href="/provider/bookings">All bookings</Link></Button>
        </CardContent>
      )}
    </Card>
  )
}
