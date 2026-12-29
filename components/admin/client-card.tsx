import type { ReactNode } from "react"
import Link from "next/link"
import { Star } from "lucide-react"
import type { ClientSummary } from "@/lib/api/team"

export function ClientCard({ client: c, action }: { client: ClientSummary; action?: ReactNode }) {
  return (
    <div className="group relative flex flex-col rounded-3xl bg-card p-5 ring-1 ring-border transition-shadow hover:shadow-lg">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-forest font-display text-lg text-white">
          {c.business_name.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <Link href={`/admin/clients/${c.id}`} className="block truncate text-lg font-semibold after:absolute after:inset-0">
            {c.business_name}
          </Link>
          <p className="truncate text-sm text-muted-foreground">{c.name !== c.business_name ? c.name : c.email}</p>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
        <Fact label="Listings" value={c.listings} hint={c.verified ? `${c.verified} verified` : undefined} />
        <Fact label="Bookings" value={c.bookings_last_30_days} hint="last 30 days" />
        <Fact
          label="Rating"
          value={
            c.rating.average ? (
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-current text-amber-500" />
                {c.rating.average}
              </span>
            ) : (
              "–"
            )
          }
          hint={c.rating.count ? `${c.rating.count} reviews` : "no reviews"}
        />
      </dl>
      {action && <div className="relative z-10 mt-4 border-t pt-4">{action}</div>}
    </div>
  )
}

function Fact({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl bg-muted px-2 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold">{value}</dd>
      {hint && <dd className="text-[11px] text-muted-foreground">{hint}</dd>}
    </div>
  )
}

export function Empty({ title, text, onRetry }: { title: string; text: string; onRetry?: () => void }) {
  return (
    <div className="rounded-3xl bg-muted p-12 text-center">
      <h3 className="mb-2 font-display text-2xl">{title}</h3>
      <p className="text-muted-foreground">{text}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="go mt-5 rounded-[14px] bg-forest px-6 py-3 font-semibold text-white">
          Try again
        </button>
      )}
    </div>
  )
}
