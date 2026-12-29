"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Building2, CalendarCheck, Clock, Flag, Lock, MessageSquareWarning, Quote, UserPlus, Users } from "lucide-react"
import { Shield } from "@/components/brand/icons"
import { Loader2 } from "@/components/brand/bed-loader"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getAdminStats } from "@/lib/api/admin-stats"
import type { AdminStats, ListingKind, ScheduledJob } from "@/lib/api/admin-stats"
import { getVerificationRequests, getEntityTypeLabel } from "@/lib/api/verification"
import type { VerificationRequest } from "@/lib/api/verification"
import { AdminPageHeader } from "@/components/admin/page-header"

const LISTING_LABELS: Record<ListingKind, string> = {
  hotels: "Hotels & stays",
  restaurants: "Restaurants",
  experiences: "Experiences",
  guides: "Guides",
  transport: "Transport",
}

const number = (n: number) => n.toLocaleString("en-US")

function ago(iso: string | null) {
  if (!iso) return "never"
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 48) return `${hours} h ago`
  return `${Math.round(hours / 24)} days ago`
}

/** Is the scheduled job running? Red when it is late or the last run failed. */
function JobCard({ job }: { job: ScheduledJob }) {
  const trouble = job.late || !job.ok || job.backup_late
  const s = job.summary
  const expired = Object.values(s.requests_expired ?? {}).reduce((a, b) => a + b, 0)
  let headline = `Running. Last good run ${ago(job.last_ok_at)}.`
  if (!job.last_run_at) headline = "Has never run. Start the scheduler service on the server."
  else if (!job.ok) headline = `The last run failed (${ago(job.last_run_at)}).`
  else if (job.late) headline = `Late: the last good run was ${ago(job.last_ok_at)}. Check the scheduler service.`

  return (
    <Card className={trouble ? "border-destructive/60 bg-destructive/5" : undefined}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock className={trouble ? "h-5 w-5 text-destructive" : "h-5 w-5 text-primary"} />
          Scheduled job
        </CardTitle>
        <CardDescription>
          Every 30 minutes: closes finished stays, asks guests how it went, makes monthly statements and expires
          requests nobody answered.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p className={trouble ? "font-medium text-destructive" : "font-medium"}>{headline}</p>
        {job.last_run_at && job.ok && (
          <p className="text-muted-foreground">
            Last run: {s.stays_closed ?? 0} stays closed, {s.guests_asked ?? 0} guests asked,{" "}
            {s.statements_made ?? 0} statements made, {expired} requests expired.
          </p>
        )}
        {job.error && (
          <pre className="whitespace-pre-wrap rounded-md bg-muted p-3 text-xs">{job.error}</pre>
        )}
        {job.backup && (
          <p className={job.backup_late ? "font-medium text-destructive" : "text-muted-foreground"}>
            {job.backup.at
              ? `Last database backup ${ago(job.backup.at)} (${job.backup.size_mb} MB).`
              : "No database backup yet."}
            {job.backup_late && " Backups should run every night: check the backup service."}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [pending, setPending] = useState<VerificationRequest[]>([])
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    try {
      const [numbers, result] = await Promise.all([
        getAdminStats(),
        getVerificationRequests({ status: "pending" }).catch(() => null),
      ])
      setStats(numbers)
      const items: VerificationRequest[] = result?.data ?? (Array.isArray(result) ? (result as VerificationRequest[]) : [])
      setPending(items.slice(0, 5))
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (failed) return <Button variant="outline" onClick={load}>Couldn&apos;t load the dashboard. Try again</Button>
  if (!stats) return <Loader2 className="mx-auto h-8 w-8" />

  const waiting = [
    { label: "Open reports", value: stats.waiting.reports, href: "/admin/reports", icon: Flag },
    { label: "Flagged conversations", value: stats.waiting.flagged_conversations, href: "/admin/reports", icon: MessageSquareWarning },
    { label: "Verifications to review", value: stats.waiting.verifications, href: "/admin/verifications", icon: Shield },
    { label: "New private stay requests", value: stats.waiting.private_stay_requests, href: "/admin/private-stays", icon: Lock },
    { label: "Testimonials to review", value: stats.waiting.testimonials, href: "/admin/testimonials", icon: Quote },
  ]
  const totals = [
    { label: "People with an account", value: stats.users.total, icon: Users },
    { label: "New in the last 30 days", value: stats.users.new_last_30_days, icon: UserPlus },
    { label: "Providers", value: stats.users.providers, icon: Building2 },
    { label: "Bookings in the last 30 days", value: stats.bookings_last_30_days, icon: CalendarCheck },
  ]

  return (
    <div className="space-y-6">
      <AdminPageHeader className="mb-0 md:mb-0" eyebrow="Alga Alle admin" title="Dashboard">
        What needs your attention, and how Alga Alle is doing. Numbers are live.
      </AdminPageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {waiting.map((item) => (
          <Link key={item.label} href={item.href}>
            <Card className={item.value ? "border-primary/40 transition-shadow hover:shadow-md" : "transition-shadow hover:shadow-md"}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="rounded-lg bg-primary/10 p-2">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{number(item.value)}</p>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {stats.scheduled_job && <JobCard job={stats.scheduled_job} />}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {totals.map((item) => (
          <Card key={item.label}>
            <CardContent className="p-6">
              <item.icon className="h-5 w-5 text-muted-foreground" />
              <p className="mt-3 text-2xl font-bold">{number(item.value)}</p>
              <p className="text-sm text-muted-foreground">{item.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Listings</CardTitle>
            <CardDescription>Published on the site, and how many of those carry the Verified badge</CardDescription>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 text-right font-medium">Published</th>
                  <th className="pb-2 text-right font-medium">Verified</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(LISTING_LABELS) as ListingKind[]).map((kind) => (
                  <tr key={kind} className="border-t">
                    <td className="py-2">{LISTING_LABELS[kind]}</td>
                    <td className="py-2 text-right tabular-nums">{number(stats.listings[kind].published)}</td>
                    <td className="py-2 text-right tabular-nums">{number(stats.listings[kind].verified)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Waiting for verification</CardTitle>
              <CardDescription>The oldest requests are reviewed first</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/verifications">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {pending.length === 0 && <p className="text-sm text-muted-foreground">Nothing waiting.</p>}
            {pending.map((v) => (
              <Link
                key={v.id}
                href={`/admin/verifications/${v.id}`}
                className="flex items-center justify-between rounded-md border p-3 text-sm hover:bg-muted"
              >
                <span className="font-medium">{v.entity_name || getEntityTypeLabel(v.entity_type)}</span>
                <span className="text-muted-foreground">
                  {getEntityTypeLabel(v.entity_type)} ·{" "}
                  {new Date(v.created_at).toLocaleDateString("en-US", { dateStyle: "medium" })}
                </span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <p className="text-sm text-muted-foreground">
        Users, listings, content and settings are managed in the Django admin on the API server. Private guests
        are looked up here, on Private stays, so every look is recorded.
      </p>
    </div>
  )
}
