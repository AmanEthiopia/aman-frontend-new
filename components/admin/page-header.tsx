import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** The top of every admin page: a rounded Paper panel, as on the public pages. */
export function AdminPageHeader({
  eyebrow,
  title,
  children,
  actions,
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  /** The lead paragraph */
  children?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "mb-6 flex flex-col gap-4 rounded-3xl bg-muted p-6 md:mb-8 md:flex-row md:items-end md:justify-between md:p-8",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-primary">{eyebrow}</p>}
        <h1 className="text-balance text-[clamp(28px,3vw,40px)] leading-[1.08]">{title}</h1>
        {children && <div className="mt-2 max-w-[65ch] text-[15px] text-muted-foreground">{children}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </section>
  )
}

/** A Paper card for admin content */
export function AdminCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-3xl bg-card p-5 shadow-[0_1px_0_rgba(15,59,28,0.06)] ring-1 ring-border md:p-6", className)}>{children}</div>
}

/** A number with a label, for the top of a page */
export function AdminStat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="rounded-3xl bg-card p-5 ring-1 ring-border">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-3xl leading-none">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
