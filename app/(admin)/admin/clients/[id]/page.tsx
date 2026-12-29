"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { toast } from "sonner"
import { ArrowLeft, ExternalLink, Lock, Mail, MessageCircle, Phone, Star } from "lucide-react"
import { AdminCard, AdminPageHeader, AdminStat } from "@/components/admin/page-header"
import { Empty } from "@/components/admin/client-card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { formatBirr } from "@/lib/utils/money"
import { getClient, KIND_LABEL, listingHref, messageClient, type ClientDetail } from "@/lib/api/team"

const day = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""

const STATUS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200",
  confirmed: "bg-mint-soft text-forest dark:bg-forest-raised dark:text-mint",
  completed: "bg-forest text-white",
  no_show: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200",
}

export default function ClientPage() {
  const { id } = useParams<{ id: string }>()
  const [client, setClient] = useState<ClientDetail | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      setClient(await getClient(id))
    } catch {
      setFailed(true)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const back = (
    <Link href="/admin/clients" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="h-4 w-4" /> All clients
    </Link>
  )

  if (failed) return <>{back}<Empty title="We couldn’t load this client" text="It may not be assigned to you, or the connection dropped." onRetry={load} /></>
  if (!client) return <>{back}<div className="bed-skeleton h-48 rounded-3xl" /></>

  const counts = client.booking_counts.by_status
  return (
    <>
      {back}
      <AdminPageHeader
        eyebrow={client.business_type ? client.business_type.replace(/_/g, " ") : "Property owner"}
        title={client.business_name}
        actions={<MessageBox client={client} />}
      >
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {client.name !== client.business_name && <span>{client.name}</span>}
          <a href={`mailto:${client.email}`} className="inline-flex items-center gap-1.5 hover:text-foreground">
            <Mail className="h-4 w-4" /> {client.email}
          </a>
          {client.phone && (
            <a href={`tel:${client.phone}`} className="inline-flex items-center gap-1.5 hover:text-foreground">
              <Phone className="h-4 w-4" /> {client.phone}
            </a>
          )}
          <span>On Alga Alle since {day(client.joined)}</span>
        </div>
        {client.business_address && <p className="mt-1">{client.business_address}</p>}
      </AdminPageHeader>

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <AdminStat label="Listings" value={client.listings} hint={`${client.verified} verified`} />
        <AdminStat label="Bookings, last 30 days" value={client.booking_counts.last_30_days} />
        <AdminStat
          label="Guests who came"
          value={counts.completed ?? 0}
          hint={`${counts.no_show ?? 0} didn’t come · ${counts.confirmed ?? 0} upcoming`}
        />
        <AdminStat
          label="Rating"
          value={client.rating.average ?? "–"}
          hint={client.rating.count ? `${client.rating.count} reviews` : "No reviews yet"}
        />
      </div>

      <h2 className="mb-3 text-2xl">Listings</h2>
      <AdminCard className="mb-8 p-0 md:p-0">
        {client.listings_detail.length === 0 ? (
          <p className="p-6 text-muted-foreground">No listings yet.</p>
        ) : (
          <ul className="divide-y">
            {client.listings_detail.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-3 px-5 py-4 md:px-6">
                <span className="w-24 shrink-0 text-sm text-muted-foreground">{KIND_LABEL[l.kind]}</span>
                <Link href={listingHref(l)} target="_blank" className="inline-flex min-w-0 flex-1 items-center gap-1.5 font-medium hover:underline">
                  <span className="truncate">{l.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </Link>
                <span className="flex items-center gap-2 text-sm">
                  {l.review_count > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-4 w-4 fill-current text-amber-500" /> {l.rating.toFixed(1)} ({l.review_count})
                    </span>
                  )}
                  <Chip on={l.is_published} yes="Published" no="Draft" />
                  <Chip on={l.is_verified} yes="Verified" no="Not verified" />
                </span>
              </li>
            ))}
          </ul>
        )}
      </AdminCard>

      <h2 className="mb-1 text-2xl">Bookings</h2>
      <p className="mb-3 text-sm text-muted-foreground">
        The latest 50 bookings made on Alga Alle. Guest names stay with the owner; private bookings show no number or dates.
      </p>
      <AdminCard className="mb-8 overflow-x-auto p-0 md:p-0">
        {client.bookings.length === 0 ? (
          <p className="p-6 text-muted-foreground">No bookings yet.</p>
        ) : (
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="px-5 py-3 font-medium md:px-6">Booking</th>
                <th className="px-3 py-3 font-medium">Listing</th>
                <th className="px-3 py-3 font-medium">Dates</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium md:px-6">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {client.bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3 md:px-6">
                    {b.is_private ? (
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <Lock className="h-3.5 w-3.5" /> Private booking
                      </span>
                    ) : (
                      <span className="font-mono">{b.number}</span>
                    )}
                    <span className="block text-xs text-muted-foreground">{KIND_LABEL[b.kind]} · made {day(b.created_at)}</span>
                  </td>
                  <td className="px-3 py-3">{b.listing}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {b.starts_on ? `${day(b.starts_on)}${b.ends_on && b.ends_on !== b.starts_on ? ` – ${day(b.ends_on)}` : ""}` : "–"}
                  </td>
                  <td className="px-3 py-3">
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium capitalize", STATUS[b.status] ?? "bg-muted text-muted-foreground")}>
                      {b.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-medium whitespace-nowrap md:px-6">{formatBirr(b.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </AdminCard>

      <h2 className="mb-3 text-2xl">Latest reviews</h2>
      {client.reviews.length === 0 ? (
        <AdminCard><p className="text-muted-foreground">No reviews yet.</p></AdminCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {client.reviews.map((r, i) => (
            <AdminCard key={i}>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <span className="font-medium">{r.listing}</span>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-current text-amber-500" /> {r.rating}
                </span>
              </div>
              {r.title && <p className="font-semibold">{r.title}</p>}
              <p className="text-[15px] text-muted-foreground">{r.comment}</p>
              <p className="mt-2 text-xs text-muted-foreground">{day(r.created_at)}</p>
            </AdminCard>
          ))}
        </div>
      )}
    </>
  )
}

function Chip({ on, yes, no }: { on: boolean; yes: string; no: string }) {
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", on ? "bg-mint-soft text-forest dark:bg-forest-raised dark:text-mint" : "bg-muted text-muted-foreground")}>
      {on ? yes : no}
    </span>
  )
}

function MessageBox({ client }: { client: ClientDetail }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [busy, setBusy] = useState(false)

  const send = async () => {
    setBusy(true)
    try {
      await messageClient(client.id, text.trim())
      toast.success("Message sent. Replies arrive in Messages.", {
        action: { label: "Open", onClick: () => (window.location.href = "/messages") },
      })
      setText("")
      setOpen(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn’t send. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} className="go h-12 gap-2 rounded-[14px] bg-forest px-5 text-white hover:bg-forest-raised">
        <MessageCircle className="h-4 w-4" /> Message {client.name.split(" ")[0] || "owner"}
      </Button>
    )
  }
  return (
    <div className="w-full min-w-[280px] space-y-2 md:w-80">
      <Textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`Write to ${client.business_name}`}
        aria-label="Message"
        rows={3}
        className="rounded-[14px] bg-background"
      />
      <div className="flex gap-2">
        <Button disabled={busy || !text.trim()} onClick={send} className="rounded-[14px] bg-forest text-white hover:bg-forest-raised">
          Send
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)} className="rounded-[14px]">
          Cancel
        </Button>
      </div>
    </div>
  )
}
