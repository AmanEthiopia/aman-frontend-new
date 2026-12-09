"use client"

import { useState } from "react"
import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { PageHero, PageSection } from "@/components/shared/page-blocks"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Mail, Phone } from "lucide-react"
import { MessageCircle } from "@/components/brand/icons"
import { Loader2 } from "@/components/brand/bed-loader"
import { submitInquiry } from "@/lib/api/inquiries"
import { friendlyError } from "@/lib/utils/errors"

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ name: "", email: "", message: "", company_website: "" })

  const handleSubmit = async () => {
    setError(null)
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email, and message.")
      return
    }
    setSubmitting(true)
    try {
      await submitInquiry({ ...form, inquiry_type: "general" })
      setSubmitted(true)
    } catch (err) {
      setError(friendlyError(err, "We couldn't send your message. Please try again or email us directly."))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero
          eyebrow="Contact"
          title="Talk to the Alga Alle team."
          aside={
            <div className="flex w-full flex-col justify-center gap-1 rounded-3xl bg-forest p-4 text-white md:p-6">
              <a href="tel:+251708029422" className="flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-white/10">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#2A8836]"><Phone className="size-5" /></span>
                <span><span className="block font-semibold">24/7 support</span><span className="text-mint-soft">+251 708 029 422</span></span>
              </a>
              <a href="mailto:team@yichalal.ai" className="flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-white/10">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#2A8836]"><Mail className="size-5" /></span>
                <span><span className="block font-semibold">Email</span><span className="text-mint-soft">team@yichalal.ai</span></span>
              </a>
              <a href="https://wa.me/251708029422" target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-white/10">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#2A8836]"><MessageCircle className="size-5" /></span>
                <span><span className="block font-semibold">WhatsApp</span><span className="text-mint-soft">+251 708 029 422</span></span>
              </a>
            </div>
          }
        >
          <p>Questions, feedback, or help with a booking: we respond within 24 hours.</p>
        </PageHero>

        <PageSection>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <div className="flex flex-col gap-3">
              <h2 className="text-3xl leading-tight md:text-4xl">Send us a message</h2>
              <p className="text-[17px] leading-relaxed text-muted-foreground">It lands directly in the founders&apos; inboxes.</p>
            </div>
            {/* Form */}
            <div className="space-y-4 rounded-3xl bg-muted p-6 md:p-8 [&_input]:bg-card [&_textarea]:bg-card">
                {submitted ? (
                  <div className="py-8 text-center">
                    <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-primary" />
                    <p className="text-lg font-semibold">Message sent!</p>
                    <p className="mt-1 text-sm text-muted-foreground">We&apos;ll get back to you within 24 hours.</p>
                  </div>
                ) : (
                  <>
                    {error && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}
                    {/* Honeypot */}
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="hidden"
                      value={form.company_website}
                      onChange={(e) => setForm((p) => ({ ...p, company_website: e.target.value }))}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                          id="name"
                          placeholder="Your name"
                          value={form.name}
                          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="message">Message</Label>
                      <Textarea
                        id="message"
                        placeholder="How can we help?"
                        className="min-h-[120px]"
                        value={form.message}
                        onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                      />
                    </div>
                    <Button className="w-full" size="lg" onClick={handleSubmit} disabled={submitting}>
                      {submitting ? (
                        <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Sending…</>
                      ) : (
                        <><Mail className="mr-2 h-5 w-5" /> Send Message</>
                      )}
                    </Button>
                  </>
                )}
            </div>
          </div>
        </PageSection>
      </main>
      <Footer className="mt-20 lg:mt-28" />
    </div>
  )
}
