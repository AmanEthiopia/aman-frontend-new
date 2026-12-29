"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "@/components/brand/bed-loader"
import { PrivateGuests } from "@/components/admin/private-guests"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { getPrivateRequests, savePrivateRequest } from "@/lib/api/privacy"
import type { PrivateRequest, PrivateRequestStatus } from "@/lib/api/privacy"
import { AdminPageHeader } from "@/components/admin/page-header"

const STATUS: Record<PrivateRequestStatus, string> = {
  new: "New",
  quoted: "Price sent",
  arranged: "Arranged",
  closed: "Closed",
}

export default function AdminPrivateStaysPage() {
  const [requests, setRequests] = useState<PrivateRequest[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    try {
      setRequests(await getPrivateRequests())
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (failed) return <Button variant="outline" onClick={load}>Couldn&apos;t load the requests. Try again</Button>
  if (!requests) return <Loader2 className="mx-auto h-8 w-8" />

  return (
    <div className="space-y-6">
      <AdminPageHeader className="mb-0 md:mb-0" eyebrow="Privacy" title="Private stays">
        Look up private guests, and answer requests for a stay that your team arranges.
      </AdminPageHeader>
      <PrivateGuests />
      <div>
        <h2 className="text-lg font-semibold">Requests for our team</h2>
        <p className="text-sm text-muted-foreground">
          These guests want their whole stay kept private. Agree the plan and the price with them before you book
          anything, and share their name, place and dates only with people who need them.
        </p>
      </div>
      {requests.length === 0 && <p className="text-muted-foreground">No requests so far.</p>}
      {requests.map((request) => (
        <Request key={request.id} request={request} />
      ))}
    </div>
  )
}

function Request({ request }: { request: PrivateRequest }) {
  const [saved, setSaved] = useState(request)
  const [status, setStatus] = useState(request.status)
  const [price, setPrice] = useState(request.price ? String(Number(request.price)) : "")
  const [note, setNote] = useState(request.staff_note)
  const [busy, setBusy] = useState(false)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      setSaved(await savePrivateRequest(request.id, { status, price: price || null, staff_note: note }))
      toast.success("Saved")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save this. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const id = (field: string) => `${field}-${request.id}`
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {request.name}{request.organization && `, ${request.organization}`}
        </CardTitle>
        <CardDescription>
          {STATUS[saved.status]} · sent {new Date(request.created_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <a href={`mailto:${request.email}`} className="text-primary hover:underline">{request.email}</a>
          {request.phone && <a href={`tel:${request.phone}`} className="text-primary hover:underline">{request.phone}</a>}
        </p>
        {request.message && <p className="whitespace-pre-line break-words rounded-md bg-muted p-3">{request.message}</p>}
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={id("status")}>Status</Label>
              <select
                id={id("status")}
                value={status}
                onChange={(e) => setStatus(e.target.value as PrivateRequestStatus)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={id("price")}>Price in birr</Label>
              <Input id={id("price")} type="number" min={0} step="any" value={price} onChange={(e) => setPrice(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={id("note")}>Note for the team</Label>
            <Textarea id={id("note")} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <Button type="submit" size="sm" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
        </form>
      </CardContent>
    </Card>
  )
}
