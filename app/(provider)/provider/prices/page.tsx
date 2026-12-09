"use client"

import { useCallback, useEffect, useId, useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "@/components/brand/bed-loader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { addPriceRule, changePriceRule, deletePriceRule, getPriceRules, savePaymentDetails } from "@/lib/api/pricing"
import type { PriceRule, PriceRules, PriceRuleType } from "@/lib/api/pricing"
import { Textarea } from "@/components/ui/textarea"
import { formatBirr } from "@/lib/utils/money"
import { ethiopiaToday, formatDay, OFFER_NAMES, offerName, priceFactor } from "@/lib/utils/offers"

const message = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong. Please try again.")

const TYPES: { type: PriceRuleType; title: string; help: string }[] = [
  { type: "alga_alle", title: OFFER_NAMES.alga_alle, help: "Only for guests who book through Alga Alle, not for walk-ins." },
  { type: "sale", title: OFFER_NAMES.sale, help: "For everyone who books while it is on. Start it now, stop it any time." },
  { type: "pay_ahead", title: "Paying ahead", help: "For guests who pay you before they arrive, by telebirr or bank." },
  { type: "season", title: "Season", help: "Higher or lower prices for stays on certain dates." },
]

// Suggestions only: the provider can change the dates, and nothing repeats by itself
const SEASONS = [
  { name: "Genna and Timkat", from: "01-05", to: "01-22", dearer: true },
  { name: "Rainy season", from: "07-01", to: "08-31", dearer: false },
  { name: "New Year and Meskel", from: "09-09", to: "09-30", dearer: true },
]

const STATES: Record<PriceRule["state"], { label: string; variant: "default" | "secondary" | "outline" }> = {
  active: { label: "On", variant: "default" },
  upcoming: { label: "Starts later", variant: "secondary" },
  paused: { label: "Stopped", variant: "outline" },
  ended: { label: "Ended", variant: "outline" },
}

const signed = (percent: number) => `${percent > 0 ? "+" : "−"}${Math.abs(percent)}%`

export default function ProviderPricesPage() {
  const [data, setData] = useState<PriceRules | null>(null)
  const [failed, setFailed] = useState(false)
  const [editing, setEditing] = useState<PriceRule | null>(null)

  const load = useCallback(async () => {
    try {
      setData(await getPriceRules())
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
        <p>Prices and discounts aren&apos;t available right now.</p>
        <Button variant="outline" onClick={load}>Try again</Button>
      </div>
    )
  }
  if (!data) return <Loader2 className="mx-auto mt-16 h-8 w-8" />

  const withRules = data.listings.filter((l) => data.rules.some((r) => r.listing_id === l.id))

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Prices and discounts</h1>
        <p className="text-muted-foreground">
          Your normal prices stay as they are. Guests see each change and its reason before they book.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">New price change</CardTitle>
          <CardDescription>It applies to new bookings. Bookings you already have keep their discounts.</CardDescription>
        </CardHeader>
        <CardContent>
          {data.listings.length === 0 ? (
            <p className="text-sm text-muted-foreground">Add a listing first.</p>
          ) : (
            <NewRule data={data} onSaved={load} />
          )}
        </CardContent>
      </Card>

      <PaymentDetails key={data.payment_details} saved={data.payment_details} onSaved={load} />

      {withRules.map((listing) => {
        const rules = data.rules.filter((r) => r.listing_id === listing.id)
        const today = Math.round(priceFactor(rules.filter((r) => r.state === "active")) * 1000 - 1000) / 10
        return (
          <Card key={listing.id}>
            <CardHeader>
              <CardTitle className="text-base">{listing.name}</CardTitle>
              <CardDescription>
                {today === 0
                  ? "A guest who books for today pays your normal price."
                  : `A guest who books for today pays ${Math.abs(today)}% ${today < 0 ? "less" : "more"} than your normal price.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y">
              {rules.map((rule) => <RuleRow key={rule.id} rule={rule} onChange={load} onEdit={() => setEditing(rule)} />)}
            </CardContent>
          </Card>
        )
      })}

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          {editing && <EditRule rule={editing} onClose={() => setEditing(null)} onSaved={load} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── The fields both forms share ──────────────────────────────────────────────

interface Draft {
  percent: string
  dearer: boolean
  name: string
  starts_on: string
  ends_on: string
}

const EMPTY: Draft = { percent: "", dearer: false, name: "", starts_on: "", ends_on: "" }

function toBody(type: PriceRuleType, draft: Draft) {
  const size = Math.round(Number(draft.percent))
  return {
    percent: type === "season" && draft.dearer ? size : -size,
    name: draft.name.trim(),
    starts_on: draft.starts_on || ethiopiaToday(),
    ends_on: draft.ends_on || null,
  }
}

function RuleFields({ type, onBill, draft, onChange }: {
  type: PriceRuleType
  onBill: boolean
  draft: Draft
  onChange: (draft: Draft) => void
}) {
  const set = (changes: Partial<Draft>) => onChange({ ...draft, ...changes })
  const id = useId() // the form and the dialog can be open together
  const season = type === "season"
  const dearer = season && draft.dearer
  const size = Number(draft.percent)

  const fillSeason = (s: (typeof SEASONS)[number]) => {
    const today = ethiopiaToday()
    let year = Number(today.slice(0, 4))
    if (`${year}-${s.to}` < today) year += 1
    set({ name: s.name, dearer: s.dearer, starts_on: `${year}-${s.from}`, ends_on: `${year}-${s.to}` })
  }

  return (
    <>
      {season && (
        <>
          <div className="space-y-2">
            <p className="text-sm font-medium">Common seasons</p>
            <div className="flex flex-wrap gap-2">
              {SEASONS.map((s) => (
                <Button key={s.name} type="button" size="sm" variant="outline" onClick={() => fillSeason(s)}>{s.name}</Button>
              ))}
            </div>
          </div>
          <RadioGroup
            aria-label="Higher or lower"
            value={draft.dearer ? "dearer" : "cheaper"}
            onValueChange={(v) => set({ dearer: v === "dearer" })}
            className="flex gap-6"
          >
            <Label className="flex items-center gap-2"><RadioGroupItem value="dearer" /> Higher prices</Label>
            <Label className="flex items-center gap-2"><RadioGroupItem value="cheaper" /> Lower prices</Label>
          </RadioGroup>
        </>
      )}
      <div className="space-y-2">
        <Label htmlFor={`${id}percent`}>{dearer ? "How much higher?" : "How much off?"}</Label>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-28">
            <Input
              id={`${id}percent`}
              type="number"
              inputMode="numeric"
              required
              min={1}
              max={dearer ? 200 : 90}
              step={1}
              className="pr-8"
              value={draft.percent}
              onChange={(e) => set({ percent: e.target.value })}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground" aria-hidden>%</span>
          </div>
          {[5, 10, 15, 20].map((n) => (
            <Button key={n} type="button" size="sm" variant="outline" onClick={() => set({ percent: String(n) })}>{n}%</Button>
          ))}
        </div>
        {size > 0 && (
          <p className="text-sm text-muted-foreground">
            {onBill ? "A bill of" : "A price of"} {formatBirr(1000)} becomes{" "}
            {formatBirr(Math.round(1000 * (1 + (dearer ? size : -size) / 100)))}.
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${id}name`}>{season ? "Name of the season" : "Name (optional)"}</Label>
        <Input
          id={`${id}name`}
          maxLength={60}
          required={season}
          value={draft.name}
          placeholder={season ? "Timkat" : "Opening week"}
          onChange={(e) => set({ name: e.target.value })}
        />
        <p className="text-sm text-muted-foreground">Guests see this name.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`${id}starts_on`}>First day</Label>
          <Input
            id={`${id}starts_on`}
            type="date"
            required={season}
            value={draft.starts_on}
            onChange={(e) => set({ starts_on: e.target.value })}
          />
          {!season && <p className="text-sm text-muted-foreground">Leave empty to start now.</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${id}ends_on`}>Last day</Label>
          <Input
            id={`${id}ends_on`}
            type="date"
            required={season}
            min={draft.starts_on || ethiopiaToday()}
            value={draft.ends_on}
            onChange={(e) => set({ ends_on: e.target.value })}
          />
          {!season && <p className="text-sm text-muted-foreground">Leave empty to keep it on until you stop it.</p>}
        </div>
      </div>
    </>
  )
}

// ─── Forms ────────────────────────────────────────────────────────────────────

const ALL = "all"

/** Where guests send the money when they pay ahead. Only guests with a confirmed booking see it. */
function PaymentDetails({ saved, onSaved }: { saved: string; onSaved: () => Promise<void> }) {
  const [details, setDetails] = useState(saved)
  const [sending, setSending] = useState(false)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      await savePaymentDetails(details.trim())
      toast.success("Saved")
      await onSaved()
    } catch (err) {
      toast.error(message(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <Card id="payment-details">
      <CardHeader>
        <CardTitle className="text-base">Where guests pay you ahead</CardTitle>
        <CardDescription>
          Only guests who chose to pay ahead see this, after you confirm their booking. You check that the money arrived.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} className="space-y-3">
          <Textarea
            aria-label="Where guests pay you ahead"
            rows={3}
            maxLength={500}
            placeholder={"telebirr 09…, name on the account\nBank, account number, name on the account"}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
          <Button type="submit" variant="outline" disabled={sending || details.trim() === saved}>
            {sending ? "Saving…" : "Save"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function NewRule({ data, onSaved }: { data: PriceRules; onSaved: () => Promise<void> }) {
  const { listings } = data
  const [type, setType] = useState<PriceRuleType>("alga_alle")
  const [listing, setListing] = useState(listings.length === 1 ? listings[0].id : "")
  const [draft, setDraft] = useState(EMPTY)
  const [sending, setSending] = useState(false)

  // Restaurants set seasonal prices in their menu, and their guests pay the bill there.
  // Money sent ahead can't be refunded by us, so only verified listings can ask for it.
  const possible = listings.filter((l) => {
    if (type === "season") return l.kind !== "restaurant"
    return type !== "pay_ahead" || (l.kind !== "restaurant" && l.is_verified)
  })
  const chosen = listing === ALL ? possible : possible.filter((l) => l.id === listing)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (chosen.length === 0) return toast.error("Choose a listing first.")
    setSending(true)
    const problems: string[] = []
    for (const l of chosen) {
      try {
        await addPriceRule({ kind: l.kind, listing_id: l.id, type, ...toBody(type, draft) })
      } catch (err) {
        problems.push(chosen.length > 1 ? `${l.name}: ${message(err)}` : message(err))
      }
    }
    if (problems.length < chosen.length) {
      toast.success("Saved. Guests see it from the first day you chose.")
      setDraft(EMPTY)
    }
    problems.forEach((p) => toast.error(p))
    await onSaved()
    setSending(false)
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <RadioGroup
        aria-label="Kind of price change"
        value={type}
        onValueChange={(v) => {
          setType(v as PriceRuleType)
          setDraft(EMPTY)
        }}
        className="grid gap-3 sm:grid-cols-2"
      >
        {TYPES.map((t) => (
          <Label
            key={t.type}
            className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
          >
            <RadioGroupItem value={t.type} className="mt-0.5" />
            <span className="space-y-1">
              <span className="block font-semibold">{t.title}</span>
              <span className="block text-sm font-normal text-muted-foreground">{t.help}</span>
            </span>
          </Label>
        ))}
      </RadioGroup>
      {possible.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {type === "season"
            ? "Restaurants set seasonal prices in their menu."
            : "Only verified listings can ask guests to pay ahead. Restaurants can't. Request verification on your listing first."}
        </p>
      ) : type === "pay_ahead" && !data.payment_details ? (
        <p className="text-sm">
          First save <a href="#payment-details" className="font-medium text-primary underline">where guests pay you</a>.
        </p>
      ) : (
        <>
          <div className="space-y-2">
            <Label htmlFor="listing">Listing</Label>
            <Select value={listing} onValueChange={setListing}>
              <SelectTrigger id="listing" className="w-full">
                <SelectValue placeholder="Choose a listing" />
              </SelectTrigger>
              <SelectContent>
                {possible.length > 1 && <SelectItem value={ALL}>All my listings</SelectItem>}
                {possible.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <RuleFields
            type={type}
            onBill={chosen.length > 0 && chosen.every((l) => l.kind === "restaurant")}
            draft={draft}
            onChange={setDraft}
          />
          <Button type="submit" disabled={sending}>{sending ? "Saving…" : "Save"}</Button>
        </>
      )}
    </form>
  )
}

function EditRule({ rule, onClose, onSaved }: { rule: PriceRule; onClose: () => void; onSaved: () => Promise<void> }) {
  const [draft, setDraft] = useState<Draft>({
    percent: String(Math.abs(rule.percent)),
    dearer: rule.percent > 0,
    name: rule.name,
    starts_on: rule.starts_on,
    ends_on: rule.ends_on ?? "",
  })
  const [sending, setSending] = useState(false)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      await changePriceRule(rule.id, toBody(rule.type, draft))
      toast.success("Saved. Bookings you already have keep their discounts.")
      onClose()
      await onSaved()
    } catch (err) {
      toast.error(message(err))
      setSending(false)
    }
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <DialogHeader>
        <DialogTitle>Change {offerName(rule)}</DialogTitle>
        <DialogDescription>It applies to new bookings.</DialogDescription>
      </DialogHeader>
      <RuleFields type={rule.type} onBill={rule.kind === "restaurant"} draft={draft} onChange={setDraft} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={sending}>{sending ? "Saving…" : "Save"}</Button>
      </DialogFooter>
    </form>
  )
}

function RuleRow({ rule, onChange, onEdit }: { rule: PriceRule; onChange: () => Promise<void>; onEdit: () => void }) {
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

  const state = STATES[rule.state]
  const about = `${offerName(rule)} ${signed(rule.percent)}`
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 font-medium">
          {about} <Badge variant={state.variant}>{state.label}</Badge>
        </p>
        <p className="text-sm text-muted-foreground">
          {rule.type === "season" && "Stays "}
          {rule.ends_on
            ? `${formatDay(rule.starts_on)} to ${formatDay(rule.ends_on)}`
            : `From ${formatDay(rule.starts_on)} until you stop it`}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(rule.state === "active" || rule.state === "upcoming") && (
          <Button size="sm" variant="outline" disabled={busy} aria-label={`Stop ${about}`}
            onClick={() => run(() => changePriceRule(rule.id, { is_active: false }), "Stopped")}>
            Stop
          </Button>
        )}
        {rule.state === "paused" && (
          <Button size="sm" variant="outline" disabled={busy} aria-label={`Start ${about}`}
            onClick={() => run(() => changePriceRule(rule.id, { is_active: true }), "It's on again")}>
            Start again
          </Button>
        )}
        <Button size="sm" variant="outline" disabled={busy} aria-label={`Change ${about}`} onClick={onEdit}>Change</Button>
        <Button size="sm" variant="ghost" disabled={busy} aria-label={`Delete ${about}`}
          onClick={() => run(() => deletePriceRule(rule.id), "Deleted")}>
          Delete
        </Button>
      </div>
    </div>
  )
}
