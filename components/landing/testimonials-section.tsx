"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { PageHero } from "@/components/shared/page-blocks"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Star, Quote, MessageSquarePlus, CheckCircle2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { getFeaturedReviews } from "@/lib/api/reviews"
import { submitInquiry } from "@/lib/api/inquiries"
import { friendlyError } from "@/lib/utils/errors"

interface Testimonial {
  name: string
  role: string
  content: string
  rating: number
}

export function TestimonialsSection() {
  const { toast } = useToast()
  const [testimonials, setTestimonials] = useState<Testimonial[] | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [form, setForm] = useState({ name: "", email: "", role: "", message: "" })

  // Load admin-featured real reviews.
  useEffect(() => {
    getFeaturedReviews(12).then((reviews) => {
      setTestimonials(
        reviews.map((r) => ({
          name: r.author?.name || "Traveler",
          role: r.is_verified_stay ? "Verified stay" : "Traveler",
          content: r.comment,
          rating: r.rating,
        }))
      )
    })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!rating) {
      toast({ title: "Please select a star rating", variant: "destructive" })
      return
    }
    setSubmitting(true)
    try {
      await submitInquiry({
        inquiry_type: "general",
        name: form.name,
        email: form.email,
        organization: form.role,
        message: `Testimonial (${rating}★ about Alga Alle):\n\n${form.message}`,
      })
      setSubmitted(true)
      toast({ title: "Thank you for sharing your experience!" })
    } catch (err) {
      toast({ title: friendlyError(err, "Couldn't submit right now. Please try again."), variant: "destructive" })
    } finally {
      setSubmitting(false)
    }
  }

  function resetForm() {
    setSubmitted(false)
    setForm({ name: "", email: "", role: "", message: "" })
    setRating(0)
    setHovered(0)
  }

  return (
    <>
      <PageHero eyebrow="Testimonials" title="What travelers say">
        <p className="text-muted-foreground">Reviews from people who traveled in Ethiopia with Alga Alle.</p>
      </PageHero>
    <section className="pt-12 px-4 md:px-[5%]">
      <div>
        {testimonials?.length === 0 && (
          <p className="max-w-md rounded-3xl bg-muted p-6 text-muted-foreground">
            No testimonials yet. If you have traveled with us, yours could be the first.
          </p>
        )}
        {testimonials && testimonials.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t, i) => (
              <Card key={i} className="gap-0 rounded-3xl border-0 bg-muted py-0 shadow-none">
                <CardContent className="p-6 md:p-8">
                  <Quote className="mb-3 h-7 w-7 text-primary/20" />
                  <p className="mb-4 leading-relaxed">{t.content}</p>
                  <div className="mb-3 flex gap-0.5" role="img" aria-label={`${t.rating} out of 5 stars`}>
                    {[...Array(5)].map((_, j) => (
                      <Star
                        key={j}
                        className={`h-4 w-4 ${j < t.rating ? "fill-adey text-adey" : "text-muted-foreground/30"}`}
                      />
                    ))}
                  </div>
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* ── Submission form ── */}
        <div className="mt-16 max-w-xl lg:mt-20">
          <div className="mb-6">
            <div className="mb-4 flex size-12 items-center justify-center rounded-[14px] bg-[#2A8836]">
              <MessageSquarePlus className="size-6 text-white" />
            </div>
            <h2 className="text-3xl leading-tight md:text-4xl">Share your experience</h2>
            <p className="mt-2 text-[17px] text-muted-foreground">
              Help other travelers discover Ethiopia with confidence
            </p>
          </div>

          {submitted ? (
            <Card className="rounded-3xl border-0 bg-muted shadow-none">
              <CardContent className="py-10 text-center">
                <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-primary" />
                <h4 className="mb-2 text-lg font-semibold">Thank you!</h4>
                <p className="text-sm text-muted-foreground">
                  Your testimonial has been received and our team will read it.
                </p>
                <Button variant="ghost" className="mt-4" onClick={resetForm}>
                  Write another
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="rounded-3xl border-0 bg-muted shadow-none [&_input]:bg-card [&_textarea]:bg-card">
              <CardContent className="pt-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Star rating */}
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium">Your rating <span className="text-destructive">*</span></p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          aria-label={`${s} star${s === 1 ? "" : "s"}`}
                          aria-pressed={rating === s}
                          onClick={() => setRating(s)}
                          onMouseEnter={() => setHovered(s)}
                          onMouseLeave={() => setHovered(0)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-8 w-8 transition-colors ${
                              s <= (hovered || rating)
                                ? "fill-adey text-adey"
                                : "text-muted-foreground/40"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">
                        Name <span className="text-destructive">*</span>
                      </label>
                      <Input
                        placeholder="Your name"
                        value={form.name}
                        onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">Location / Role</label>
                      <Input
                        placeholder="e.g. Solo Traveler, USA"
                        value={form.role}
                        onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="t-email" className="text-sm font-medium">
                      Email <span className="text-destructive">*</span>
                    </label>
                    <Input
                      id="t-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                      required
                    />
                    <p className="text-xs text-muted-foreground">Only our team sees this. It is never published.</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">
                      Your experience <span className="text-destructive">*</span>
                    </label>
                    <Textarea
                      placeholder="Tell us about your experience with Alga Alle..."
                      rows={4}
                      value={form.message}
                      onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                      required
                    />
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                    {submitting ? "Submitting…" : "Submit Testimonial"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
    </>
  )
}
