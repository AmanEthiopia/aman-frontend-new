"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "@/components/brand/bed-loader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getStaffTestimonials, saveStaffTestimonial } from "@/lib/api/testimonials"
import type { StaffTestimonial, TestimonialStatus } from "@/lib/api/testimonials"
import { AdminPageHeader } from "@/components/admin/page-header"

const STATUS: Record<TestimonialStatus, string> = {
  pending: "Waiting for review",
  published: "Published",
  hidden: "Hidden",
}

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<StaffTestimonial[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    try {
      setItems(await getStaffTestimonials())
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (failed) return <Button variant="outline" onClick={load}>Couldn&apos;t load the testimonials. Try again</Button>
  if (!items) return <Loader2 className="mx-auto h-8 w-8" />

  return (
    <div className="space-y-6">
      <AdminPageHeader className="mb-0 md:mb-0" eyebrow="Business and Diplomats" title="Business testimonials">
        Organizations send these from the Business &amp; Diplomats page. Only published ones appear there. If in
        doubt, email the person to confirm before you publish.
      </AdminPageHeader>
      {items.length === 0 && <p className="text-muted-foreground">No testimonials so far.</p>}
      {items.map((item) => (
        <Item key={item.id} item={item} />
      ))}
    </div>
  )
}

function Item({ item }: { item: StaffTestimonial }) {
  const [saved, setSaved] = useState(item)
  const [busy, setBusy] = useState(false)

  const save = async (changes: Partial<Pick<StaffTestimonial, "status" | "show_organization">>) => {
    setBusy(true)
    try {
      setSaved(await saveStaffTestimonial(item.id, changes))
      toast.success("Saved")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save this. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          {item.organization}
          <Badge variant={saved.status === "published" ? "default" : "secondary"}>{STATUS[saved.status]}</Badge>
        </CardTitle>
        <CardDescription>
          {[item.name, item.job_title].filter(Boolean).join(", ")} · {item.rating}★ · sent{" "}
          {new Date(item.created_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <a href={`mailto:${item.email}`} className="text-primary hover:underline">{item.email}</a>
        <p className="whitespace-pre-line break-words rounded-md bg-muted p-3">{item.quote}</p>
        <p className="text-muted-foreground">
          {saved.show_organization
            ? "The page shows the organization's name."
            : "They asked us to leave the organization's name out."}
        </p>
        <div className="flex flex-wrap gap-2">
          {saved.status !== "published" && (
            <Button size="sm" disabled={busy} onClick={() => save({ status: "published" })}>Publish</Button>
          )}
          {saved.status !== "hidden" && (
            <Button size="sm" variant="outline" disabled={busy} onClick={() => save({ status: "hidden" })}>Hide</Button>
          )}
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => save({ show_organization: !saved.show_organization })}>
            {saved.show_organization ? "Leave the organization out" : "Show the organization"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
