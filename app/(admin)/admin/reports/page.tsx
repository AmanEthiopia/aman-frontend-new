"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "@/components/brand/bed-loader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { getStaffReports, saveStaffReport } from "@/lib/api/reports"
import type { ReportStatus, StaffReport } from "@/lib/api/reports"
import { getAdminConversation, getFlaggedConversations, resolveDispute } from "@/lib/api/messages"
import type { Conversation, ConversationDetail, Message } from "@/lib/api/messages"
import { AdminPageHeader } from "@/components/admin/page-header"

const STATUS: Record<ReportStatus, string> = {
  new: "New",
  investigating: "Looking into it",
  resolved: "Resolved",
  dismissed: "No action needed",
}

const when = (iso: string) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader className="mb-0 md:mb-0" eyebrow="Trust and safety" title="Reports and disputes">
        Reports about listings and bookings, and conversations a traveler asked us to look at. Safety reports come
        first: call the person if someone may be in danger.
      </AdminPageHeader>
      <Tabs defaultValue="reports">
        <TabsList>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="conversations">Flagged conversations</TabsTrigger>
        </TabsList>
        <TabsContent value="reports" className="mt-4">
          <Reports />
        </TabsContent>
        <TabsContent value="conversations" className="mt-4">
          <FlaggedConversations />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ─── Reports ──────────────────────────────────────────────────────────────────

function Reports() {
  const [openOnly, setOpenOnly] = useState(true)
  const [items, setItems] = useState<StaffReport[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setItems(null)
    try {
      setItems(await getStaffReports(openOnly))
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [openOnly])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button size="sm" variant={openOnly ? "default" : "outline"} onClick={() => setOpenOnly(true)}>Still open</Button>
        <Button size="sm" variant={openOnly ? "outline" : "default"} onClick={() => setOpenOnly(false)}>All</Button>
      </div>
      {failed && <Button variant="outline" onClick={load}>Couldn&apos;t load the reports. Try again</Button>}
      {!failed && !items && <Loader2 className="mx-auto h-8 w-8" />}
      {items?.length === 0 && <p className="text-muted-foreground">{openOnly ? "Nothing open." : "No reports so far."}</p>}
      {items?.map((report) => <ReportCard key={report.id} report={report} />)}
    </div>
  )
}

function ReportCard({ report }: { report: StaffReport }) {
  const [saved, setSaved] = useState(report)
  const [status, setStatus] = useState(report.status)
  const [note, setNote] = useState(report.staff_note)
  const [busy, setBusy] = useState(false)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      setSaved(await saveStaffReport(report.id, { status, staff_note: note }))
      toast.success("Saved")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save this. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const urgent = report.reason === "unsafe" || report.reason === "harassment"
  const listingHref = report.listing_id
    ? `/${{ hotel: "hotels", restaurant: "restaurants", experience: "experiences", guide: "guides", transport: "transports" }[report.listing_type] ?? ""}/${report.listing_id}`
    : null
  return (
    <Card className={urgent && saved.status === "new" ? "border-destructive/50" : undefined}>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          {report.reason_label}
          <Badge variant={saved.status === "new" ? "destructive" : "secondary"}>{STATUS[saved.status]}</Badge>
        </CardTitle>
        <CardDescription>
          {report.listing_name && listingHref ? (
            <a href={listingHref} target="_blank" rel="noreferrer" className="text-primary hover:underline">{report.listing_name}</a>
          ) : (
            "No listing named"
          )}
          {report.booking_number && ` · booking ${report.booking_number}`} · sent {when(report.created_at)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {report.email && <a href={`mailto:${report.email}`} className="text-primary hover:underline">{report.email}</a>}
        <p className="whitespace-pre-line break-words rounded-md bg-muted p-3">{report.details}</p>
        <form onSubmit={save} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
            <div className="space-y-1.5">
              <Label htmlFor={`status-${report.id}`}>Status</Label>
              <select
                id={`status-${report.id}`}
                value={status}
                onChange={(e) => setStatus(e.target.value as ReportStatus)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`note-${report.id}`}>Note for the team</Label>
              <Textarea id={`note-${report.id}`} maxLength={5000} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="sm" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
            {saved.handled_by_email && (
              <span className="text-muted-foreground">Last handled by {saved.handled_by_email}, {when(saved.updated_at)}</span>
            )}
          </div>
          <p className="text-muted-foreground">
            Marking it resolved or &quot;no action needed&quot; tells the person, if they were signed in, that we looked
            into it.
          </p>
        </form>
      </CardContent>
    </Card>
  )
}

// ─── Flagged conversations ────────────────────────────────────────────────────

function FlaggedConversations() {
  const [showResolved, setShowResolved] = useState(false)
  const [items, setItems] = useState<Conversation[] | null>(null)
  const [opened, setOpened] = useState<string | null>(null)

  const load = useCallback(async () => {
    setItems(null)
    setItems((await getFlaggedConversations({ is_resolved: showResolved })).data)
  }, [showResolved])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button size="sm" variant={showResolved ? "outline" : "default"} onClick={() => setShowResolved(false)}>Still open</Button>
        <Button size="sm" variant={showResolved ? "default" : "outline"} onClick={() => setShowResolved(true)}>Resolved</Button>
      </div>
      {!items && <Loader2 className="mx-auto h-8 w-8" />}
      {items?.length === 0 && <p className="text-muted-foreground">Nothing here.</p>}
      {items?.map((conv) => (
        <Card key={conv.id}>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="text-base">{conv.subject || conv.property_name || "Conversation"}</CardTitle>
              <CardDescription>
                {conv.property_name && `${conv.property_name} · `}last message {when(conv.last_message_at || conv.created_at)}
              </CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={() => setOpened(opened === conv.id ? null : conv.id)}>
              {opened === conv.id ? "Close" : "Read"}
            </Button>
          </CardHeader>
          {opened === conv.id && (
            <CardContent>
              <ConversationThread id={conv.id} resolved={conv.is_resolved} onResolved={load} />
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  )
}

function ConversationThread({ id, resolved, onResolved }: { id: string; resolved: boolean; onResolved: () => void }) {
  const [conv, setConv] = useState<(ConversationDetail & { messages: Message[]; flag_reason?: string }) | null>(null)
  const [failed, setFailed] = useState(false)
  const [note, setNote] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getAdminConversation(id).then(setConv, () => setFailed(true))
  }, [id])

  const resolve = async () => {
    setBusy(true)
    try {
      await resolveDispute(id, note.trim())
      toast.success("Marked resolved. Both people see your note in the conversation.")
      onResolved()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save this. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  if (failed) return <p className="text-sm text-destructive">Couldn&apos;t open this conversation.</p>
  if (!conv) return <Loader2 className="mx-auto h-6 w-6" />

  return (
    <div className="space-y-4 text-sm">
      {conv.flag_reason && (
        <p className="rounded-md bg-destructive/10 p-3"><span className="font-semibold">Why they flagged it:</span> {conv.flag_reason}</p>
      )}
      <p className="text-muted-foreground">Between {conv.participants?.map((p) => p.name).join(" and ")}</p>
      <ol className="max-h-96 space-y-2 overflow-y-auto rounded-md border p-3">
        {conv.messages.map((m) => (
          <li key={m.id} className={m.is_system_message ? "text-center text-xs text-muted-foreground" : ""}>
            {!m.is_system_message && <span className="font-semibold">{m.sender?.name}: </span>}
            <span className="whitespace-pre-line break-words">{m.message_text}</span>
            <span className="ml-2 text-xs text-muted-foreground">{when(m.created_at)}</span>
          </li>
        ))}
      </ol>
      {!resolved && (
        <div className="space-y-2">
          <Label htmlFor={`resolve-${id}`}>Resolution note (both people see it in the conversation)</Label>
          <Textarea id={`resolve-${id}`} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
          <Button size="sm" disabled={busy} onClick={resolve}>{busy ? "Saving…" : "Mark resolved"}</Button>
        </div>
      )}
    </div>
  )
}
