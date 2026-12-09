"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, MessageSquarePlus, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { getBusinessTestimonials, sendBusinessTestimonial } from "@/lib/api/testimonials"
import type { BusinessTestimonial } from "@/lib/api/testimonials"
import { friendlyError } from "@/lib/utils/errors"
import { cn } from "@/lib/utils"

/** Published business testimonials, and a form for organizations to send theirs. */
export function BusinessTestimonials() {
  const [shown, setShown] = useState<BusinessTestimonial[] | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    getBusinessTestimonials().then(setShown, () => setShown([]))
  }, [])

  return (
    <div className="flex flex-col gap-4">
      {shown?.map((t) => (
        <figure key={t.id} className="rounded-3xl bg-muted p-6 md:p-8">
          <Stars value={t.rating} />
          <blockquote className="mt-3 whitespace-pre-line text-lg leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
          <figcaption className="mt-4">
            <p className="font-semibold">{t.name}</p>
            <p className="text-sm text-muted-foreground">{[t.job_title, t.organization].filter(Boolean).join(", ")}</p>
          </figcaption>
        </figure>
      ))}

      {shown?.length === 0 && !open && (
        <div className="rounded-3xl bg-muted p-6 md:p-8">
          <p className="text-lg font-semibold">We&apos;re just getting started.</p>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            When organizations we work with agree, we&apos;ll quote them here in their own words.
          </p>
        </div>
      )}

      {open ? (
        <TestimonialForm onClose={() => setOpen(false)} />
      ) : (
        shown && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex w-fit items-center gap-2 rounded-md border border-forest/30 px-[22px] py-3.5 font-semibold transition-colors hover:bg-forest hover:text-white dark:border-white/20"
          >
            <MessageSquarePlus className="size-5" />
            Worked with us? Share your experience
          </button>
        )
      )}
    </div>
  )
}

function Stars({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  return (
    <div className="flex gap-1" role={onChange ? "radiogroup" : "img"} aria-label={onChange ? "Rating" : `${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const star = <Star className={cn("size-5", n <= value ? "fill-adey text-adey" : "text-muted-foreground/40")} />
        return onChange ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => onChange(n)}
          >
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        )
      })}
    </div>
  )
}

function TestimonialForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({
    name: "",
    job_title: "",
    organization: "",
    email: "",
    quote: "",
    rating: 5,
    show_organization: true,
    consent: false,
    company_website: "",
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const field = (key: "name" | "job_title" | "organization" | "email" | "quote" | "company_website") =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!form.consent) {
      setError("Please agree that we may publish your words.")
      return
    }
    setBusy(true)
    try {
      await sendBusinessTestimonial(form)
      setSent(true)
    } catch (err) {
      setError(friendlyError(err, "We couldn't send this. Please try again or email us."))
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-3xl bg-muted p-6 md:p-8">
        <CheckCircle2 className="size-8 text-primary" />
        <p className="text-lg font-semibold">Thank you.</p>
        <p className="leading-relaxed text-muted-foreground">
          Our team reads every testimonial and may email you to confirm it before it appears here.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-3xl bg-muted p-6 md:p-8 [&_input]:bg-card [&_textarea]:bg-card">
      <div>
        <p className="text-lg font-semibold">Share your organization&apos;s experience</p>
        <p className="text-sm text-muted-foreground">Our team reads it before anything is published.</p>
      </div>
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.company_website} onChange={field("company_website")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="bt-name">Your name</Label>
          <Input id="bt-name" required maxLength={120} value={form.name} onChange={field("name")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bt-title">Your title</Label>
          <Input id="bt-title" maxLength={120} placeholder="Travel Coordinator" value={form.job_title} onChange={field("job_title")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bt-org">Organization</Label>
          <Input id="bt-org" required maxLength={200} value={form.organization} onChange={field("organization")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bt-email">Work email</Label>
          <Input id="bt-email" type="email" required value={form.email} onChange={field("email")} />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Your rating</Label>
        <Stars value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="bt-quote">What was it like working with Alga Alle?</Label>
        <Textarea id="bt-quote" required maxLength={1500} className="min-h-[110px]" value={form.quote} onChange={field("quote")} />
      </div>
      <label className="flex items-start gap-3 text-sm">
        <Checkbox
          checked={form.show_organization}
          onCheckedChange={(v) => setForm((f) => ({ ...f, show_organization: v === true }))}
          className="mt-0.5 bg-card"
        />
        Show my organization&apos;s name with the quote
      </label>
      <label className="flex items-start gap-3 text-sm">
        <Checkbox
          checked={form.consent}
          onCheckedChange={(v) => setForm((f) => ({ ...f, consent: v === true }))}
          className="mt-0.5 bg-card"
        />
        Alga Alle may publish my words with my name and title. Your email is never shown.
      </label>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy} className="bg-forest text-white hover:bg-forest/90 dark:bg-mint dark:text-forest">
          {busy ? "Sending…" : "Send testimonial"}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
