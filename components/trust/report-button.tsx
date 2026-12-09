"use client"

import { useState } from "react"
import { CheckCircle2, Flag } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/contexts/auth-context"
import { REPORT_REASONS, sendReport } from "@/lib/api/reports"
import type { ReportListingType, ReportReason } from "@/lib/api/reports"
import { friendlyError } from "@/lib/utils/errors"
import { cn } from "@/lib/utils"

interface ReportButtonProps {
  /** What is being reported; leave both out for a general report */
  listingType?: ReportListingType
  listingId?: string
  listingName?: string
  bookingNumber?: string
  label?: string
  className?: string
}

/** "Report this listing": the report goes to our team, who look into it. */
export function ReportButton({
  listingType,
  listingId,
  listingName,
  bookingNumber,
  label = "Report this listing",
  className,
}: ReportButtonProps) {
  const { isAuthenticated } = useAuth()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<ReportReason | "">("")
  const [details, setDetails] = useState("")
  const [email, setEmail] = useState("")
  const [honeypot, setHoneypot] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const reset = () => {
    setReason("")
    setDetails("")
    setError(null)
    setSent(false)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reason) {
      setError("Please choose what happened.")
      return
    }
    setBusy(true)
    setError(null)
    try {
      await sendReport({
        reason,
        details: details.trim(),
        email: isAuthenticated ? undefined : email.trim(),
        listing_type: listingType,
        listing_id: listingId,
        booking_number: bookingNumber,
        company_website: honeypot,
      })
      setSent(true)
    } catch (err) {
      setError(friendlyError(err, "We couldn't send your report. Please email safety@algalle.com."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className={cn("gap-2 text-muted-foreground hover:text-foreground", className)}>
          <Flag className="size-4" />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {sent ? (
          <div className="flex flex-col items-start gap-3 py-2">
            <CheckCircle2 className="size-10 text-primary" />
            <DialogTitle>Thank you for telling us.</DialogTitle>
            <DialogDescription>
              Our team has your report and will look into it. We may email you for more details.
            </DialogDescription>
            <Button onClick={() => setOpen(false)}>Close</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{listingName ? `Report ${listingName}` : label}</DialogTitle>
              <DialogDescription>
                Only our team reads this. We don&apos;t tell the provider who reported them.
              </DialogDescription>
            </DialogHeader>
            <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              In danger right now? Call the police on <a href="tel:991" className="font-semibold underline">991</a> or our
              24/7 line <a href="tel:+251708029422" className="font-semibold underline">+251 708 029 422</a>.
            </p>
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium">What happened?</legend>
              {(Object.keys(REPORT_REASONS) as ReportReason[]).map((key) => (
                <label key={key} className="flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                  <input
                    type="radio"
                    name="report-reason"
                    value={key}
                    checked={reason === key}
                    onChange={() => setReason(key)}
                    className="accent-[#2A8836]"
                  />
                  {REPORT_REASONS[key]}
                </label>
              ))}
            </fieldset>
            <div className="space-y-2">
              <Label htmlFor="report-details">Tell us more</Label>
              <Textarea
                id="report-details"
                required
                maxLength={5000}
                className="min-h-[110px]"
                placeholder="What happened, when, and anything that helps us look into it"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
            </div>
            {!isAuthenticated && (
              <div className="space-y-2">
                <Label htmlFor="report-email">Your email</Label>
                <Input id="report-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Sending…" : "Send report"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
