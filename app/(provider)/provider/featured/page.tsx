"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { Loader2 } from "@/components/brand/bed-loader"
import { FeaturedState } from "@/components/shared/featured-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getFeaturedOffer, requestFeatured, savePaymentReference, withdrawFeatured } from "@/lib/api/promotions"
import type { FeaturedOffer, FeaturedRequest } from "@/lib/api/promotions"
import { formatBirr } from "@/lib/utils/money"

const message = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong. Please try again.")

export default function ProviderFeaturedPage() {
  const [offer, setOffer] = useState<FeaturedOffer | null>(null)
  const [failed, setFailed] = useState(false)
  const [listing, setListing] = useState("")
  const [days, setDays] = useState("")
  const [reference, setReference] = useState("")
  const [sending, setSending] = useState(false)

  const load = useCallback(async () => {
    try {
      setOffer(await getFeaturedOffer())
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (failed) {
    return (
      <div className="space-y-4">
        <p>Featured listings aren&apos;t available right now.</p>
        <Button variant="outline" onClick={load}>Try again</Button>
      </div>
    )
  }
  if (!offer) return <Loader2 className="mx-auto mt-16 h-8 w-8" />

  const open = new Set(offer.requests.filter((r) => r.state === "pending").map((r) => r.listing_id))
  const ready = offer.listings.filter((l) => !l.problem && !open.has(l.id))
  const blocked = offer.listings.filter((l) => l.problem)

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    const chosen = ready.find((l) => l.id === listing)
    if (!chosen || !days) return toast.error("Choose a listing and a period first.")
    setSending(true)
    try {
      await requestFeatured({ kind: chosen.kind, listing_id: chosen.id, days: Number(days), payment_reference: reference })
      toast.success("Request sent. We'll check the payment and let you know.")
      setListing("")
      setDays("")
      setReference("")
      await load()
    } catch (err) {
      toast.error(message(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Get featured</h1>
        <p className="text-muted-foreground">
          Your listing is shown first to every visitor, new or returning, with a &ldquo;Featured&rdquo; label.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">New request</CardTitle>
          <CardDescription>The period starts when we approve it, not when you ask.</CardDescription>
        </CardHeader>
        <CardContent>
          {ready.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {offer.listings.length === 0 ? "Add a listing first." : "None of your listings can be requested right now."}
            </p>
          ) : (
            <form onSubmit={send} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="listing">Listing</Label>
                <Select value={listing} onValueChange={setListing}>
                  <SelectTrigger id="listing" className="w-full">
                    <SelectValue placeholder="Choose a listing" />
                  </SelectTrigger>
                  <SelectContent>
                    {ready.map((l) => (
                      <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Period</legend>
                <RadioGroup value={days} onValueChange={setDays} className="grid gap-3 sm:grid-cols-3">
                  {offer.plans.map((plan) => (
                    <Label
                      key={plan.days}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                    >
                      <RadioGroupItem value={String(plan.days)} />
                      <span>
                        <span className="block font-semibold">{plan.days} days</span>
                        <span className="block font-normal text-muted-foreground">{formatBirr(plan.price)}</span>
                      </span>
                    </Label>
                  ))}
                </RadioGroup>
              </fieldset>
              <div className="space-y-2">
                <Label htmlFor="reference">Payment reference (optional)</Label>
                <Input id="reference" value={reference} maxLength={100} onChange={(e) => setReference(e.target.value)} />
                <p className="whitespace-pre-line text-sm text-muted-foreground">{offer.payment_note}</p>
              </div>
              <Button type="submit" disabled={sending}>{sending ? "Sending…" : "Send request"}</Button>
            </form>
          )}
          {blocked.length > 0 && (
            <ul className="mt-5 space-y-1 border-t pt-4 text-sm text-muted-foreground">
              {blocked.map((l) => (
                <li key={l.id}><span className="font-medium text-foreground">{l.name}:</span> {l.problem}</li>
              ))}
              <li><Link href="/provider/verification" className="text-primary hover:underline">Go to verification</Link></li>
            </ul>
          )}
        </CardContent>
      </Card>

      {offer.requests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your requests</CardTitle>
          </CardHeader>
          <CardContent className="divide-y">
            {offer.requests.map((item) => <RequestRow key={item.id} item={item} onChange={load} />)}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function RequestRow({ item, onChange }: { item: FeaturedRequest; onChange: () => Promise<void> }) {
  const [reference, setReference] = useState(item.payment_reference)
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true)
    try {
      await action()
      toast.success(done)
      await onChange()
    } catch (err) {
      toast.error(message(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium">{item.listing_name}</p>
          <p className="text-sm text-muted-foreground">{item.days} days · {formatBirr(item.price)}</p>
        </div>
        <FeaturedState item={item} />
      </div>
      {item.note && <p className="text-sm">{item.note}</p>}
      {item.state === "pending" && (
        <div className="flex flex-wrap gap-2">
          <Input
            aria-label={`Payment reference for ${item.listing_name}`}
            placeholder="Payment reference"
            className="max-w-60"
            maxLength={100}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
          <Button
            variant="outline"
            disabled={busy || reference === item.payment_reference}
            onClick={() => run(() => savePaymentReference(item.id, reference), "Payment reference saved")}
          >
            Save
          </Button>
          <Button variant="ghost" disabled={busy} onClick={() => run(() => withdrawFeatured(item.id), "Request withdrawn")}>
            Withdraw
          </Button>
        </div>
      )}
    </div>
  )
}
